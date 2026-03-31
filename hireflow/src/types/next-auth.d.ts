import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role?: "SUPER_ADMIN" | "ADMIN" | "USER";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    email?: string;
    name?: string | null;
    role?: "SUPER_ADMIN" | "ADMIN" | "USER";
  }
}
