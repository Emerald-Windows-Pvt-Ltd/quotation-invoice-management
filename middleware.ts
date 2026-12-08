import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_VALUE } from "./lib/session";

export function middleware(request: NextRequest) {
  const authenticated =
    request.cookies.get(SESSION_COOKIE)?.value === SESSION_VALUE;

  if (authenticated) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/quotations/new", "/quotations/:id/edit"],
};
