import type { NextAuthConfig } from "next-auth";

export function getAuthSecret(): string | undefined {
  const envSecret = (
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  )?.trim();
  if (envSecret) return envSecret;
  return process.env.NODE_ENV === "production"
    ? undefined
    : "dev-only-local-secret";
}

export const authConfig = {
  pages: {
    signIn: "/",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAuthRoute = nextUrl.pathname === "/login" || nextUrl.pathname === "/register";
      const isResetPasswordRoute = nextUrl.pathname === "/reset-password";
      const isLockAccountRoute = nextUrl.pathname === "/lock-account";
      const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");

      if (isApiAuthRoute) return true;

      // Cho phép truy cập trang khóa tài khoản khẩn cấp
      if (isLockAccountRoute) return true;

      // Cho phép truy cập trang chủ (trang đích của Admin)
      if (nextUrl.pathname === "/") {
        if (isLoggedIn) return Response.redirect(new URL("/dashboard", nextUrl));
        return true;
      }

      if (isAuthRoute || isResetPasswordRoute) {
        if (isLoggedIn) return Response.redirect(new URL("/dashboard", nextUrl));
        return true;
      }

      if (!isLoggedIn) return Response.redirect(new URL("/", nextUrl));
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id as string;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as any;
        session.user.id = token.id as string;
      }
      return session;
    }
  },
  providers: [],
  session: { strategy: "jwt" },
  trustHost: true,
  secret: getAuthSecret(),
} satisfies NextAuthConfig;
