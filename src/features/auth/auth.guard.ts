import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/features/auth/auth.session";

export function middleware(request: NextRequest) {
  const session = getSessionFromRequest(request);

  if (!session && !request.nextUrl.pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (session && request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/cases", request.url));
  }

  return NextResponse.next();
}
