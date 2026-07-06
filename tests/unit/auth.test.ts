import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import {
  AUTH_COOKIE_NAME,
  AUTH_SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getAuthConfig,
  getAuthCookieOptions,
  verifyCredentials,
  verifySessionToken,
} from "../../src/lib/auth";

const originalEnv = { ...process.env };

function restoreEnv() {
  process.env = { ...originalEnv };
}

function configureAuth() {
  process.env.AUTH_USERNAME = "admin";
  process.env.AUTH_PASSWORD = "correct horse battery staple";
  process.env.AUTH_SECRET = "test-secret-with-enough-entropy";
}

describe("Auth configuration", () => {
  beforeEach(() => {
    restoreEnv();
    configureAuth();
  });
  afterEach(restoreEnv);

  test("loads credentials from server-only environment variables", () => {
    assert.deepEqual(getAuthConfig(), {
      username: "admin",
      password: "correct horse battery staple",
      secret: "test-secret-with-enough-entropy",
    });
  });

  test("rejects missing or placeholder passwords", () => {
    process.env.AUTH_PASSWORD = "change_me";

    assert.throws(
      () => getAuthConfig(),
      /Authentification non configurée/,
    );
  });

  test("verifies only the configured username and password", () => {
    assert.equal(verifyCredentials("admin", "correct horse battery staple"), true);
    assert.equal(verifyCredentials("admin", "wrong password"), false);
    assert.equal(verifyCredentials("operator", "correct horse battery staple"), false);
  });
});

describe("Signed auth sessions", () => {
  beforeEach(() => {
    restoreEnv();
    configureAuth();
  });
  afterEach(restoreEnv);

  test("creates and verifies a signed session token", () => {
    const now = new Date("2026-07-06T12:00:00.000Z").getTime();
    const token = createSessionToken("admin", now);
    const session = verifySessionToken(token, now);

    assert.equal(session?.sub, "admin");
    assert.equal(session?.iat, Math.floor(now / 1000));
    assert.equal(session?.exp, Math.floor(now / 1000) + AUTH_SESSION_MAX_AGE_SECONDS);
    assert.equal(typeof session?.nonce, "string");
  });

  test("rejects tampered session tokens", () => {
    const token = createSessionToken("admin");
    const [payload, signature] = token.split(".");

    assert.equal(verifySessionToken(`${payload}x.${signature}`), null);
    assert.equal(verifySessionToken(`${payload}.${signature}x`), null);
  });

  test("rejects expired sessions", () => {
    const now = new Date("2026-07-06T12:00:00.000Z").getTime();
    const token = createSessionToken("admin", now);
    const expiredAt = now + (AUTH_SESSION_MAX_AGE_SECONDS + 1) * 1000;

    assert.equal(verifySessionToken(token, expiredAt), null);
  });

  test("sets hardened cookie defaults", () => {
    assert.deepEqual(getAuthCookieOptions(true), {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: AUTH_SESSION_MAX_AGE_SECONDS,
    });

    assert.equal(AUTH_COOKIE_NAME, "proposal_studio_session");
  });
});
