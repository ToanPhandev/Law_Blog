import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { authConfig } from "./auth.config";

const authMiddleware = NextAuth(authConfig).auth;

const PUBLIC_ACTION_PATHS = new Set([
  "/",
  "/login",
  "/register",
  "/reset-password",
  "/lock-account",
]);

const SESSION_COOKIE_NAMES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
] as const;

const LEGACY_COOKIE_NAMES = [
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
] as const;

function expireCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
    secure: name.startsWith("__Secure-"),
  });
}

export default async function middleware(
  request: NextRequest,
  event: NextFetchEvent
) {
  const { pathname } = request.nextUrl;

  // Không để middleware kiểm tra/xóa cookie đè lên Set-Cookie của Server Action đăng nhập/đăng ký
  if (
    request.method === "POST" &&
    request.headers.has("next-action") &&
    PUBLIC_ACTION_PATHS.has(pathname)
  ) {
    return NextResponse.next();
  }

  const response = await (
    authMiddleware as unknown as (
      req: NextRequest,
      ev: NextFetchEvent
    ) => Promise<Response | undefined>
  )(request, event);

  const finalResponse = response
    ? new NextResponse(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers(response.headers),
      })
    : NextResponse.next();

  if (finalResponse.status >= 300 && finalResponse.status < 400) {
    finalResponse.headers.set("Cache-Control", "no-store, must-revalidate");
  }

  const setCookies = finalResponse.headers.getSetCookie();
  const clearedBrokenSession = setCookies.some(
    (c) => c.includes("Max-Age=0") || c.includes("Expires=Thu, 01 Jan 1970")
  );

  if (clearedBrokenSession) {
    for (const name of SESSION_COOKIE_NAMES) {
      if (request.cookies.has(name)) {
        expireCookie(finalResponse, name);
      }
    }
  }

  for (const name of LEGACY_COOKIE_NAMES) {
    if (request.cookies.has(name)) {
      expireCookie(finalResponse, name);
    }
  }

  return finalResponse;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
