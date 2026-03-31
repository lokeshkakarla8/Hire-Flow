import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const loggedIn = !!req.auth;
  const role = (req.auth?.user as { role?: string } | undefined)?.role ?? "USER";

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminArea = pathname.startsWith("/admin");

  if (loggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (!loggedIn && pathname.startsWith("/dashboard")) {
    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (!loggedIn && isAdminArea) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (loggedIn && isAdminArea && role !== "SUPER_ADMIN" && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
