"use server"

import { prisma, Status, Role } from "@law-blog/database";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

function getRootSuperAdminEmail(): string {
  return (
    process.env.ROOT_SUPERADMIN_EMAIL ||
    process.env.INITIAL_SUPERADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();
}

export async function updateUserStatus(userId: string, newStatus: Status) {
  const session = await auth();
  
  if ((session?.user as any)?.role !== "SUPERADMIN") {
    return { error: "Bạn không có quyền thực hiện thao tác này." };
  }

  try {
    const oldUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!oldUser) return { error: "Không tìm thấy người dùng" };

    const rootSuperAdminEmail = getRootSuperAdminEmail();
    if (
      rootSuperAdminEmail &&
      oldUser.email.toLowerCase() === rootSuperAdminEmail &&
      (newStatus === "LOCKED" || newStatus === "BANNED")
    ) {
      return { error: "Không thể khóa tài khoản Quản trị viên tối cao." };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus }
    });

    revalidatePath("/dashboard", "layout");
    revalidatePath("/dashboard/users");

    // NOTIFICATION LOGIC (Change Tracker)
    if (oldUser.status !== newStatus && newStatus === "APPROVED") {
      import("@/lib/mail").then(({ sendAccountApprovalNotification }) => {
        sendAccountApprovalNotification({
          name: updatedUser.name || "Người dùng",
          email: updatedUser.email
        }).catch(err => console.error("Lỗi gửi mail duyệt tài khoản:", err));
      });
    }

    return { success: true };
  } catch (error) {
    return { error: "Lỗi hệ thống khi cập nhật." };
  }
}

export async function updateUserRole(userId: string, newRole: Role) {
  const session = await auth();
  const sessionUser = session?.user as any;
  
  if (sessionUser?.role !== "SUPERADMIN") {
    return { error: "Bạn không có quyền thực hiện thao tác này." };
  }

  if (sessionUser?.id === userId) {
    return { error: "Không thể tự thay đổi quyền hạn của chính mình." };
  }

  try {
    const oldUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!oldUser) return { error: "Không tìm thấy người dùng" };

    const rootSuperAdminEmail = getRootSuperAdminEmail();
    if (rootSuperAdminEmail && oldUser.email.toLowerCase() === rootSuperAdminEmail) {
      return { error: "Không thể thay đổi quyền của Quản trị viên tối cao." };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: newRole }
    });

    revalidatePath("/dashboard", "layout");
    revalidatePath("/dashboard/users");

    // NOTIFICATION LOGIC (Change Tracker)
    if (oldUser.role !== newRole) {
      prisma.user.findMany({ where: { role: "SUPERADMIN" }, select: { email: true } })
        .then(admins => {
          const adminEmails = admins.map(a => a.email);
          import("@/lib/mail").then(({ sendRoleChangeNotification }) => {
            sendRoleChangeNotification(
              { name: updatedUser.name || "Người dùng", email: updatedUser.email },
              oldUser.role,
              newRole,
              adminEmails,
              sessionUser.name || sessionUser.email
            ).catch(err => console.error("Lỗi gửi mail phân quyền:", err));
          });
        }).catch(err => console.error("Lỗi tìm superadmin:", err));
    }

    return { success: true };
  } catch (error) {
    return { error: "Lỗi hệ thống khi cập nhật." };
  }
}

export async function emergencyLockAccountAction(token: string) {
  if (!token) return { error: "Token không hợp lệ." };

  try {
    const lockToken = await prisma.emergencyLockToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!lockToken) {
      return { error: "Mã khẩn cấp không tồn tại hoặc đã được sử dụng." };
    }

    if (lockToken.expires < new Date()) {
      await prisma.emergencyLockToken.delete({ where: { id: lockToken.id } });
      return { error: "Mã khẩn cấp đã hết hạn." };
    }

    // Lock user account and delete token
    await prisma.$transaction([
      prisma.user.update({
        where: { id: lockToken.userId },
        data: { status: "LOCKED" as Status } // Use LOCKED
      }),
      prisma.emergencyLockToken.delete({ where: { id: lockToken.id } })
    ]);

    // Send Notification to User & Audit Log to SUPERADMINS
    prisma.user.findMany({ where: { role: "SUPERADMIN" }, select: { email: true } })
      .then(admins => {
        const adminEmails = admins.map(a => a.email);
        import("@/lib/mail").then(({ sendAccountLockedNotification, sendRoleChangeNotification }) => {
          // Gửi thông báo khóa tài khoản riêng cho người dùng
          sendAccountLockedNotification({
            name: lockToken.user.name || "Người dùng",
            email: lockToken.user.email
          }).catch(e => console.error("Lỗi gửi email khóa tài khoản:", e));

          // Gửi Nhật ký kiểm toán cho toàn bộ Superadmin
          sendRoleChangeNotification(
            { name: lockToken.user.name || "Người dùng", email: lockToken.user.email },
            "BÌNH THƯỜNG",
            "ĐÃ KHÓA KHẨN CẤP (Bị Hack)",
            adminEmails,
            "Tự động (Bấm nút Khóa)",
            false // Không gửi trùng thư đổi vai trò cho user
          ).catch(e => console.error("Lỗi gửi audit log:", e));
        });
      });

    return { success: true };
  } catch (error) {
    console.error("Lock account error:", error);
    return { error: "Lỗi hệ thống khi khóa tài khoản." };
  }
}
