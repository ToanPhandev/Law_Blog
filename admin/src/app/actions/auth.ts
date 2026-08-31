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
