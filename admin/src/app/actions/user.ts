"use server"

import { PrismaClient, Status, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

const prisma = new PrismaClient();

export async function updateUserStatus(userId: string, newStatus: Status) {
  const session = await auth();
  
  // Chỉ SUPERADMIN mới được đổi trạng thái
  if ((session?.user as any)?.role !== "SUPERADMIN") {
    return { error: "Bạn không có quyền thực hiện thao tác này." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus }
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return { error: "Lỗi hệ thống khi cập nhật." };
  }
}

export async function updateUserRole(userId: string, newRole: Role) {
  const session = await auth();
  
  if ((session?.user as any)?.role !== "SUPERADMIN") {
    return { error: "Bạn không có quyền thực hiện thao tác này." };
  }

  // Không cho phép tự đổi quyền của chính mình để tránh lỗi mất Superadmin duy nhất
  if ((session?.user as any)?.id === userId) {
    return { error: "Không thể tự thay đổi quyền hạn của chính mình." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole }
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return { error: "Lỗi hệ thống khi cập nhật." };
  }
}
