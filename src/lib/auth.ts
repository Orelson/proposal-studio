/**
 * lib/auth.ts
 * Authentification locale mono-utilisateur avec session signée.
 */

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE_NAME = "proposal_studio_session";
export const AUTH_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

interface AuthConfig {
  username: string;
  password: string;
  secret: string;
}

export interface AuthSession {
  sub: string;
  iat: number;
  exp: number;
  nonce: string;
}

const PASSWORD_PLACEHOLDERS = new Set([
  "",
  "change_me",
  "changeme",
  "your_password_here",
  "votre_mot_de_passe_ici",
]);

function base64UrlEncode(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function hmac(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

function digest(value: string): string {
  return createHmac("sha256", "proposal-studio-auth-compare").update(value).digest("hex");
}

function cleanEnv(value: string | undefined): string {
  return value?.trim() || "";
}

export function getAuthConfig(): AuthConfig {
  const username = cleanEnv(process.env.AUTH_USERNAME) || "admin";
  const password = cleanEnv(process.env.AUTH_PASSWORD);

  if (PASSWORD_PLACEHOLDERS.has(password.toLowerCase())) {
    throw new Error(
      "Authentification non configurée. Ajoutez AUTH_PASSWORD dans .env.local avant d'utiliser l'application.",
    );
  }

  const secret = cleanEnv(process.env.AUTH_SECRET) || password;

  return {
    username,
    password,
    secret,
  };
}

export function verifyCredentials(username: string, password: string): boolean {
  const config = getAuthConfig();
  const usernameOk = constantTimeEqual(digest(username.trim()), digest(config.username));
  const passwordOk = constantTimeEqual(digest(password), digest(config.password));

  return usernameOk && passwordOk;
}

export function createSessionToken(username: string, now = Date.now()): string {
  const config = getAuthConfig();
  const iat = Math.floor(now / 1000);
  const session: AuthSession = {
    sub: username,
    iat,
    exp: iat + AUTH_SESSION_MAX_AGE_SECONDS,
    nonce: randomBytes(16).toString("base64url"),
  };
  const payload = base64UrlEncode(JSON.stringify(session));
  const signature = hmac(payload, config.secret);

  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): AuthSession | null {
  if (!token || typeof token !== "string") return null;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const config = getAuthConfig();
  const expectedSignature = hmac(payload, config.secret);
  if (!constantTimeEqual(signature, expectedSignature)) return null;

  let session: AuthSession;
  try {
    session = JSON.parse(base64UrlDecode(payload)) as AuthSession;
  } catch {
    return null;
  }

  const nowSeconds = Math.floor(now / 1000);
  if (session.sub !== config.username) return null;
  if (!Number.isFinite(session.iat) || !Number.isFinite(session.exp)) return null;
  if (session.exp <= nowSeconds) return null;
  if (session.iat > nowSeconds + 60) return null;

  return session;
}

export function getAuthCookieOptions(secure = process.env.NODE_ENV === "production") {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: AUTH_SESSION_MAX_AGE_SECONDS,
  };
}
