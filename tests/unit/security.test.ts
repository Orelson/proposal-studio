import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { NextRequest } from "next/server";
import nextConfig from "../../next.config";
import { validateFile } from "../../src/lib/file-utils";
import {
  AUTH_COOKIE_NAME,
  createSessionToken,
} from "../../src/lib/auth";
import {
  FILE_UPLOAD_BODY_LIMIT_BYTES,
  isAllowedSameOriginRequest,
  requireAuthenticatedRequest,
  validateApiRequest,
} from "../../src/lib/security";

const originalEnv = { ...process.env };

function requestWithHeaders(headers: Record<string, string>) {
  return new NextRequest("http://localhost:3000/api/analyze-brief", {
    method: "POST",
    headers,
  });
}

function restoreEnv() {
  process.env = { ...originalEnv };
}

function configureAuth() {
  process.env.AUTH_USERNAME = "admin";
  process.env.AUTH_PASSWORD = "correct horse battery staple";
  process.env.AUTH_SECRET = "test-secret-with-enough-entropy";
}

describe("API security guards", () => {
  afterEach(restoreEnv);

  test("allows same-origin API requests", () => {
    const request = requestWithHeaders({
      origin: "http://localhost:3000",
    });

    assert.equal(isAllowedSameOriginRequest(request), true);
    assert.equal(validateApiRequest(request), null);
  });

  test("rejects cross-origin API requests", async () => {
    const request = requestWithHeaders({
      origin: "https://attacker.example",
    });

    const response = validateApiRequest(request);
    assert.equal(isAllowedSameOriginRequest(request), false);
    assert.equal(response?.status, 403);
    assert.deepEqual(await response?.json(), {
      ok: false,
      error: "Requête refusée : origine non autorisée.",
    });
  });

  test("rejects requests above configured content-length", async () => {
    const request = requestWithHeaders({
      origin: "http://localhost:3000",
      "content-length": String(FILE_UPLOAD_BODY_LIMIT_BYTES + 1),
    });

    const response = validateApiRequest(request, {
      maxContentLengthBytes: FILE_UPLOAD_BODY_LIMIT_BYTES,
    });

    assert.equal(response?.status, 413);
    assert.deepEqual(await response?.json(), {
      ok: false,
      error: "Requête refusée : taille maximale dépassée.",
    });
  });

  test("requires a valid session cookie for protected API routes", async () => {
    configureAuth();
    const request = requestWithHeaders({
      origin: "http://localhost:3000",
    });

    const response = requireAuthenticatedRequest(request);

    assert.equal(response?.status, 401);
    assert.deepEqual(await response?.json(), {
      ok: false,
      error: "Authentification requise.",
    });
  });

  test("allows protected API routes with a valid session cookie", () => {
    configureAuth();
    const token = createSessionToken("admin");
    const request = requestWithHeaders({
      origin: "http://localhost:3000",
      cookie: `${AUTH_COOKIE_NAME}=${token}`,
    });

    assert.equal(requireAuthenticatedRequest(request), null);
  });
});

describe("Upload validation", () => {
  test("accepts a normal text file", () => {
    const file = new File(["notes"], "notes-belle-peau.txt", { type: "text/plain" });

    assert.equal(validateFile(file).valid, true);
  });

  test("rejects path-like filenames", () => {
    const file = new File(["notes"], "../secret.txt", { type: "text/plain" });

    assert.equal(validateFile(file).valid, false);
  });

  test("rejects MIME types that do not match the accepted extension", () => {
    const file = new File(["%PDF"], "brief.pdf", { type: "text/plain" });

    assert.equal(validateFile(file).valid, false);
  });
});

describe("Security headers", () => {
  test("configures baseline browser security headers", async () => {
    const headersFn = nextConfig.headers;
    assert.equal(typeof headersFn, "function");
    if (!headersFn) throw new Error("nextConfig.headers is not configured");

    const rules = await headersFn();
    const headers = new Map(rules[0].headers.map((header) => [header.key, header.value]));

    assert.equal(headers.get("X-Frame-Options"), "DENY");
    assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
    assert.equal(headers.get("Permissions-Policy"), "camera=(), microphone=(), geolocation=()");
  });
});
