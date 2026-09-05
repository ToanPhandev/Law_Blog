import { auth, signOut } from "@/auth";
import ClientLayout from "./ClientLayout";
import { redirect } from "next/navigation";
import { prisma } from "@law-blog/database";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  // Phương án 2: Chốt chặn kiểm tra trạng thái trên Database
  const dbUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { status: true }
  });

  // Nếu tài khoản không tồn tại, bị khóa hoặc bị cấm, ép buộc đăng xuất
  if (!dbUser || dbUser.status === "LOCKED" || dbUser.status === "BANNED") {
    await signOut({ redirectTo: "/" });
  }
  
  const role = (session.user as any)?.role;

  return (
    <ClientLayout role={role}>
      {children}
    </ClientLayout>
  );
}
