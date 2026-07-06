/**
 * app/api/auth/me/route.ts
 * Vérification de session locale.
 */

import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = verifySessionToken(request.cookies.get(AUTH_COOKIE_NAME)?.value);

    if (!session) {
      return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      authenticated: true,
      user: {
        username: session.sub,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, authenticated: false, error: "Authentification non configurée côté serveur." },
      { status: 500 },
    );
  }
}
