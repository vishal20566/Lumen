import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig from "@/auth.config";

const { auth } = NextAuth(authConfig);

const authPaths = new Set(["/login", "/register"]);

export default auth((req) => {
  const { pathname } = req.nextUrl;

  const isLoggedIn = Boolean(req.auth);
  const isAuthPage = authPaths.has(pathname);
  const isPublic = pathname === "/" || isAuthPage;

  if (!isLoggedIn && !isPublic) {
    const login = new URL("/login", req.nextUrl);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
