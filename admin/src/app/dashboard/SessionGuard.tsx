"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { checkUserStatus } from "@/app/actions/session";

export default function SessionGuard() {
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;

    async function verify() {
      const result = await checkUserStatus();
      if (!isMounted) return;

      if (
        result.status === "LOCKED" || 
        result.status === "BANNED" || 
        result.status === "NOT_FOUND" || 
        result.status === "UNAUTHENTICATED"
      ) {
        // Xóa cookie thông qua NextAuth React và đá về trang chủ
        await signOut({ callbackUrl: "/" });
      }
    }

    verify();

    return () => {
      isMounted = false;
    };
  }, [pathname]); // Hook này chạy lại mỗi khi URL thay đổi (người dùng chuyển trang)

  return null; // Component tàng hình
}
