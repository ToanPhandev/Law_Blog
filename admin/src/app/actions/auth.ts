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

  redirect("/login?registered=true");
}
