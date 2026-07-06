/**
 * app/api/auth/login/route.ts
 * Connexion locale Proposal Studio.
 */

import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, createSessionToken, getAuthCookieOptions, verifyCredentials } from "@/lib/auth";
import { JSON_BODY_LIMIT_BYTES, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

interface LoginBody {
  username?: unknown;
  password?: unknown;
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: NextRequest) {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;

  let body: LoginBody;
  try {
    body = await request.json();
  } catch {
    return jsonError("Corps de requête invalide (JSON attendu).", 400);
  }

  if (typeof body.username !== "string" || typeof body.password !== "string") {
    return jsonError("Identifiants invalides.", 400);
  }

  let validCredentials = false;
  try {
    validCredentials = verifyCredentials(body.username, body.password);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentification non configurée.";
    return jsonError(message, 500);
  }

  if (!validCredentials) {
    return jsonError("Identifiants incorrects.", 401);
  }

  const response = NextResponse.json({
    ok: true,
    message: "connexion réussie",
  });

  response.cookies.set(
    AUTH_COOKIE_NAME,
    createSessionToken(body.username.trim()),
    getAuthCookieOptions(request.nextUrl.protocol === "https:"),
  );

  return response;
}
