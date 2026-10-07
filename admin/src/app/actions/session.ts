"use server";

import { auth } from "@/auth";
import { prisma } from "@law-blog/database";

export async function checkUserStatus() {
  try {
    const session = await auth();
    if (!session?.user?.email) return { status: "UNAUTHENTICATED" };
    
    const dbUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { status: true, role: true }
    });

    if (!dbUser) return { status: "NOT_FOUND" };
    
    return { 
      status: dbUser.status,
      role: dbUser.role 
    };
  } catch (error) {
    console.error("Lỗi khi kiểm tra trạng thái user:", error);
    return { status: "ERROR" };
  }
}
