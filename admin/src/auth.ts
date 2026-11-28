import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@law-blog/database";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email.trim() : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          throw new Error("INCOMPLETE_DATA");
        }

        const user = await prisma.user.findFirst({
          where: {
            email: {
              equals: email,
              mode: "insensitive",
            },
          },
        });

        if (!user) {
          throw new Error("INVALID_CREDENTIALS");
        }

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
          throw new Error("INVALID_CREDENTIALS");
        }

        if (user.status === "PENDING") {
          throw new Error("PENDING_APPROVAL");
        }

        if (user.status === "LOCKED") {
          throw new Error("ACCOUNT_LOCKED");
        }

        if (user.status === "BANNED") {
          throw new Error("ACCOUNT_BANNED");
        }

        if (user.role !== "SUPERADMIN" && user.role !== "AUTHOR") {
          throw new Error("ACCESS_DENIED");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    ...authConfig.callbacks,
    async session({ session, token }) {
      if (session?.user && token?.id) {
        session.user.id = token.id as string;
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, status: true }
          });
          if (dbUser) {
            session.user.role = dbUser.role;
            session.user.status = dbUser.status;
          } else {
            session.user.role = token.role;
          }
        } catch {
          session.user.role = token.role;
        }
      }
      return session;
    }
  }
});
