/**
 * lib/security.ts
 * Petits garde-fous serveur pour les routes API locales.
 */

import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifySessionToken } from "./auth";

export const JSON_BODY_LIMIT_BYTES = 5 * 1024 * 1024;
export const FILE_UPLOAD_BODY_LIMIT_BYTES = 12 * 1024 * 1024;

interface ApiSecurityOptions {
  maxContentLengthBytes?: number;
}

function parseOrigin(value: string | null): URL | null {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function requestOrigin(request: NextRequest): string {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");

  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return request.nextUrl.origin;
}

export function isAllowedSameOriginRequest(request: NextRequest): boolean {
  const origin = parseOrigin(request.headers.get("origin"));
  const referer = parseOrigin(request.headers.get("referer"));
  const expectedOrigin = requestOrigin(request);

  if (origin) {
    return origin.origin === expectedOrigin;
  }

  if (referer) {
    return referer.origin === expectedOrigin;
  }

  return true;
}

function contentLengthExceeds(request: NextRequest, maxBytes: number): boolean {
  const header = request.headers.get("content-length");
  if (!header) return false;

  const value = Number(header);
  return Number.isFinite(value) && value > maxBytes;
}

export function validateApiRequest(
  request: NextRequest,
  options: ApiSecurityOptions = {},
): NextResponse<{ ok: false; error: string }> | null {
  if (!isAllowedSameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, error: "Requête refusée : origine non autorisée." },
      { status: 403 },
    );
  }

  if (options.maxContentLengthBytes && contentLengthExceeds(request, options.maxContentLengthBytes)) {
    return NextResponse.json(
      { ok: false, error: "Requête refusée : taille maximale dépassée." },
      { status: 413 },
    );
  }

  return null;
}

export function requireAuthenticatedRequest(
  request: NextRequest,
): NextResponse<{ ok: false; error: string }> | null {
  try {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (verifySessionToken(token)) return null;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Authentification non configurée côté serveur." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { ok: false, error: "Authentification requise." },
    { status: 401 },
  );
}
