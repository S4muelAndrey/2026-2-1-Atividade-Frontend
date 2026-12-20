import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Mantido em sincronia com AUTH_COOKIE_NAME em src/lib/auth.ts
const AUTH_COOKIE_NAME = "auth_session";

export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (!hasSession) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
