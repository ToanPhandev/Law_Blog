import { Role, Status } from "@law-blog/database";
import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status?: Status;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: Role;
    status?: Status;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    status?: Status;
  }
}
