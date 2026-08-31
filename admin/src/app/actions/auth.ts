"use server"

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

const prisma = new PrismaClient();

export async function registerAction(prevState: any, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    return { error: "Vui lòng nhập đầy đủ thông tin" };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return { error: "Email này đã được sử dụng" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        // status is PENDING by default
        // role is AUTHOR by default
      }
    });
  } catch (error) {
    return { error: "Đã có lỗi xảy ra. Vui lòng thử lại sau." };
  }
  return { success: true };
}

import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export async function loginAction(prevState: any, formData: FormData) {
  try {
    await signIn("credentials", {
      ...Object.fromEntries(formData),
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      const cause = error.cause as any;
      const originalMsg = cause?.err?.message || error.type;
      
      switch (originalMsg) {
        case "PENDING_APPROVAL":
          return { error: "PENDING_APPROVAL" };
        case "INVALID_CREDENTIALS":
          return { error: "INVALID_CREDENTIALS" };
        case "INCOMPLETE_DATA":
          return { error: "INCOMPLETE_DATA" };
        case "ACCESS_DENIED":
          return { error: "ACCESS_DENIED" };
        default:
          return { error: "INVALID_CREDENTIALS" };
      }
    }
    // Next.js redirects (e.g. if redirect: false didn't prevent it) are thrown as well,
    // so we must re-throw them if they are not AuthErrors.
    throw error;
  }
}

import crypto from "crypto";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function requestPasswordResetAction(email: string) {
  if (!email) return { error: "Email không hợp lệ" };

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    // We return success even if user doesn't exist to prevent email enumeration
    if (!user) {
      return { success: true };
    }

    // Generate a secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour from now

    // Delete existing token if any
    await prisma.passwordResetToken.deleteMany({
      where: { email }
    });

    // Save new token
    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expires,
      }
    });

    // Send the email
    const mailRes = await sendPasswordResetEmail(email, token);
    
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
    await prisma.user.update({
      where: { email: resetToken.email },
      data: { password: hashedPassword }
    });

    // Delete used token
    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "Đã có lỗi hệ thống xảy ra khi đổi mật khẩu." };
  }
}
