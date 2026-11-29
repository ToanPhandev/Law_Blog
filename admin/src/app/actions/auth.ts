"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { cookies } from "next/headers";
import { prisma } from "@law-blog/database";
import { signIn } from "@/auth";
import { getAuthSecret } from "@/auth.config";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function registerAction(prevState: any, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "Vui lòng nhập đầy đủ thông tin" };
  }

  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      return { error: "Email này đã được sử dụng" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        // status is PENDING by default
        // role is AUTHOR by default
      }
    });

    // Notify superadmins about the new user registration
    try {
      const admins = await prisma.user.findMany({
        where: { role: "SUPERADMIN" },
        select: { email: true }
      });
      
      if (admins.length > 0) {
        const adminEmails = admins.map(a => a.email);
        const { sendNewUserNotification } = await import("@/lib/mail");
        await sendNewUserNotification(adminEmails, { 
          name: newUser.name || "Chưa cập nhật", 
          email: newUser.email 
        });
      }
    } catch (mailError) {
      console.error("Lỗi khi gửi email thông báo admin:", mailError);
      // Fail silently for emails so user registration still succeeds
    }

  } catch (error) {
    return { error: "Đã có lỗi xảy ra. Vui lòng thử lại sau." };
  }
  return { success: true };
}

function isLocalhostUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const { hostname } = new URL(rawUrl.trim());
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    );
  } catch {
    return false;
  }
}

function hasFreshSessionCookie(
  allCookies: Array<{
    name: string;
    value: string;
    httpOnly?: boolean;
    expires?: Date | number;
    maxAge?: number;
  }>
): boolean {
  const now = Date.now();
  return allCookies.some((c) => {
    const isSessionCookie =
      c.name === "authjs.session-token" ||
      c.name === "__Secure-authjs.session-token" ||
      c.name.startsWith("authjs.session-token.") ||
      c.name.startsWith("__Secure-authjs.session-token.");
    if (!isSessionCookie || !c.value || c.maxAge === 0) return false;
    const expiresMs =
      c.expires instanceof Date
        ? c.expires.getTime()
        : typeof c.expires === "number"
          ? c.expires
          : undefined;
    if (expiresMs !== undefined && expiresMs <= now) return false;
    return c.httpOnly === true || expiresMs !== undefined;
  });
}

export async function loginAction(prevState: any, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!getAuthSecret()) {
    console.error(
      "[loginAction] Missing AUTH_SECRET / NEXTAUTH_SECRET in production environment."
    );
    return { error: "MISSING_AUTH_SECRET" };
  }

  if (process.env.NODE_ENV === "production") {
    if (isLocalhostUrl(process.env.AUTH_URL)) {
      console.warn(
        "[loginAction] Ignoring localhost AUTH_URL in production environment."
      );
      delete process.env.AUTH_URL;
    }
    if (isLocalhostUrl(process.env.NEXTAUTH_URL)) {
      console.warn(
        "[loginAction] Ignoring localhost NEXTAUTH_URL in production environment."
      );
      delete process.env.NEXTAUTH_URL;
    }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    const cookieStore = await cookies();
    if (!hasFreshSessionCookie(cookieStore.getAll())) {
      console.error(
        "[loginAction] signIn finished without writing a session cookie. Check AUTH_SECRET and AUTH_URL/NEXTAUTH_URL."
      );
      return { error: "SERVER_CONFIG_ERROR" };
    }
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      const cause = error.cause as { err?: { message?: string } } | undefined;
      const originalMsg = cause?.err?.message || error.type;

      switch (originalMsg) {
        case "PENDING_APPROVAL":
          return { error: "PENDING_APPROVAL" };
        case "ACCOUNT_LOCKED":
          return { error: "ACCOUNT_LOCKED" };
        case "ACCOUNT_BANNED":
          return { error: "ACCOUNT_BANNED" };
        case "INVALID_CREDENTIALS":
        case "CredentialsSignin":
          return { error: "INVALID_CREDENTIALS" };
        case "INCOMPLETE_DATA":
          return { error: "INCOMPLETE_DATA" };
        case "ACCESS_DENIED":
          return { error: "ACCESS_DENIED" };
        default:
          console.error(
            "[loginAction] AuthError:",
            error.type,
            cause?.err?.message || error.message
          );
          return { error: "SERVER_CONFIG_ERROR" };
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }

    console.error("[loginAction] Unexpected error:", error);
    return { error: "SERVER_CONFIG_ERROR" };
  }
}

export async function requestPasswordResetAction(email: string) {
  const normalizedEmail = email.trim();
  if (!normalizedEmail) return { error: "Email không hợp lệ" };

  try {
    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: normalizedEmail,
          mode: "insensitive",
        },
      },
    });
    
    // We return success even if user doesn't exist to prevent email enumeration
    if (!user) {
      return { success: true };
    }

    // Generate a secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour from now

    // Delete existing token if any
    await prisma.passwordResetToken.deleteMany({
      where: { email: user.email }
    });

    // Save new token
    await prisma.passwordResetToken.create({
      data: {
        email: user.email,
        token,
        expires,
      }
    });

    // Send the email
    const mailRes = await sendPasswordResetEmail(user.email, token);
    
    if (!mailRes.success) {
      return { error: "Không thể gửi email, vui lòng thử lại sau." };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Password reset request error:", error);
    return { error: `Đã có lỗi hệ thống xảy ra: ${error.message}` };
  }
}

export async function resetPasswordAction(token: string, newPassword: string) {
  if (!token || !newPassword) return { error: "Dữ liệu không hợp lệ." };

  try {
    // Verify token
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!resetToken) {
      return { error: "Mã khôi phục không tồn tại hoặc không hợp lệ." };
    }

    if (resetToken.expires < new Date()) {
      // Delete expired token
      await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });
      return { error: "Mã khôi phục đã hết hạn. Vui lòng yêu cầu lại." };
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user's password
    const updatedUser = await prisma.user.update({
      where: { email: resetToken.email },
      data: { password: hashedPassword }
    });

    // Delete used token
    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });

    // CREATE EMERGENCY LOCK TOKEN AND SEND ALERT EMAIL (Asynchronously)
    try {
      const lockToken = crypto.randomBytes(24).toString("hex");
      await prisma.emergencyLockToken.create({
        data: {
          userId: updatedUser.id,
          token: lockToken,
          expires: new Date(Date.now() + 24 * 3600 * 1000) // 24 hours valid
        }
      });
      
      const { sendSecurityAlertEmail } = await import("@/lib/mail");
      sendSecurityAlertEmail(
        { name: updatedUser.name || "Người dùng", email: updatedUser.email }, 
        "Mật khẩu", 
        lockToken
      ).catch(err => console.error("Failed to send security alert:", err));
      
    } catch (e) {
      console.error("Lỗi tạo cảnh báo bảo mật:", e);
    }

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "Đã có lỗi hệ thống xảy ra khi đổi mật khẩu." };
  }
}
