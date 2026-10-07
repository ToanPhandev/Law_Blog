"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { checkUserStatus } from "@/app/actions/session";

export default function SessionGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const lastRoleRef = useRef<string | null>(null);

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
        return;
      }

      // Tự động làm mới khi phát hiện quyền hạn thay đổi trong phiên làm việc
      if (result.role) {
        if (lastRoleRef.current && lastRoleRef.current !== result.role) {
          router.refresh();
        }
        lastRoleRef.current = result.role;
      }
    }

    verify();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]); // Hook này chạy lại mỗi khi URL thay đổi (người dùng chuyển trang)

  return null; // Component tàng hình
}
