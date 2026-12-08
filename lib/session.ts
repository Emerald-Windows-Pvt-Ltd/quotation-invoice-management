import type { NextRequest } from "next/server";

export const SESSION_COOKIE = "ew_demo_session";
export const SESSION_VALUE = "emerald-windows-demo-session";
export const SESSION_MAX_AGE = 60 * 60 * 8;

export const DEMO_EMAIL = "sales@emeraldwindows.com";
export const DEMO_PASSWORD = "emerald123";

export function isAuthenticatedRequest(request: NextRequest): boolean {
  return request.cookies.get(SESSION_COOKIE)?.value === SESSION_VALUE;
}

export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
