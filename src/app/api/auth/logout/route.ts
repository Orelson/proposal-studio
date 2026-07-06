/**
 * app/api/auth/logout/route.ts
 * Déconnexion locale Proposal Studio.
 */

import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth";
import { validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const securityError = validateApiRequest(request);
  if (securityError) return securityError;

  const response = NextResponse.json({
    ok: true,
    message: "déconnexion réussie",
  });

  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 0,
  });

  return response;
}
