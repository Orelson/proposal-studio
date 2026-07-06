/**
 * app/api/proposals/[id]/route.ts
 * API locale SQLite pour lire et mettre à jour une proposition.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getProposalById,
  isProposalStatus,
  updateProposal,
  type UpdateProposalInput,
} from "@/lib/repositories/proposals-repository";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

function isSafeId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{1,100}$/.test(value);
}

function isBoundedOptionalString(value: unknown, maxLength: number): value is string | null | undefined {
  return value === undefined || value === null || (typeof value === "string" && value.trim().length > 0 && value.length <= maxLength);
}

function validatePatchPayload(body: unknown): UpdateProposalInput | null {
  if (!isRecord(body)) return null;

  if (body.status !== undefined && !isProposalStatus(body.status)) return null;
  if (!isBoundedOptionalString(body.pdfFileName, 220)) return null;
  if (!isBoundedOptionalString(body.pdfGeneratedAt, 80)) return null;

  return {
    status: body.status,
    proposal: body.proposal,
    review: body.review,
    pdfFileName: body.pdfFileName === undefined ? undefined : body.pdfFileName,
    pdfGeneratedAt: body.pdfGeneratedAt === undefined ? undefined : body.pdfGeneratedAt,
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  const { id } = await params;
  if (!isSafeId(id)) {
    return jsonError("Identifiant invalide.", 400);
  }

  try {
    const proposal = getProposalById(id);
    if (!proposal) {
      return jsonError("Proposition introuvable.", 404);
    }

    return NextResponse.json({
      ok: true,
      proposal,
    });
  } catch (err) {
    console.error("Erreur détail proposition :", err);
    return jsonError("Impossible de lire cette proposition dans la base locale.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  const { id } = await params;
  if (!isSafeId(id)) {
    return jsonError("Identifiant invalide.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Corps de requête invalide (JSON attendu).", 400);
  }

  const payload = validatePatchPayload(body);
  if (!payload) {
    return jsonError("Payload invalide : seuls status, proposal, review, pdfFileName et pdfGeneratedAt peuvent être mis à jour.", 400);
  }

  try {
    const proposal = updateProposal(id, payload);
    if (!proposal) {
      return jsonError("Proposition introuvable.", 404);
    }

    return NextResponse.json({
      ok: true,
      proposal,
      message: "proposition mise à jour avec succès",
    });
  } catch (err) {
    console.error("Erreur mise à jour proposition :", err);
    return jsonError("Impossible de mettre à jour cette proposition dans la base locale.", 500);
  }
}
