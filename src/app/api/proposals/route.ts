/**
 * app/api/proposals/route.ts
 * API locale SQLite pour sauvegarder et lister les propositions.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  isProposalStatus,
  listProposals,
  saveProposal,
  type ProposalStatus,
} from "@/lib/repositories/proposals-repository";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

export interface SaveProposalRequest {
  id?: string;
  title: string;
  prospectName: string;
  companyName: string;
  sector: string;
  sourceName: string;
  status: ProposalStatus;
  rawText: string;
  brief?: unknown;
  offer?: unknown;
  proposal?: unknown;
  review?: unknown;
  pdfFileName?: string | null;
  pdfGeneratedAt?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function hasBoundedString(value: unknown, maxLength: number): value is string {
  return hasString(value) && value.length <= maxLength;
}

function isSafeOptionalId(value: unknown): value is string | undefined {
  return value === undefined || (typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value));
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

function validateSavePayload(body: unknown): SaveProposalRequest | null {
  if (!isRecord(body)) return null;
  if (!isSafeOptionalId(body.id)) return null;
  if (!hasBoundedString(body.title, 220)) return null;
  if (!hasBoundedString(body.prospectName, 180)) return null;
  if (!hasBoundedString(body.companyName, 180)) return null;
  if (!hasBoundedString(body.sector, 180)) return null;
  if (!hasBoundedString(body.sourceName, 220)) return null;
  if (!isProposalStatus(body.status)) return null;
  if (typeof body.rawText !== "string" || body.rawText.length > 100_000) return null;
  if (body.pdfFileName !== undefined && body.pdfFileName !== null && !hasBoundedString(body.pdfFileName, 220)) return null;
  if (body.pdfGeneratedAt !== undefined && body.pdfGeneratedAt !== null && !hasBoundedString(body.pdfGeneratedAt, 80)) return null;

  return {
    id: body.id,
    title: body.title,
    prospectName: body.prospectName,
    companyName: body.companyName,
    sector: body.sector,
    sourceName: body.sourceName,
    status: body.status,
    rawText: body.rawText,
    brief: body.brief,
    offer: body.offer,
    proposal: body.proposal,
    review: body.review,
    pdfFileName: body.pdfFileName ?? null,
    pdfGeneratedAt: body.pdfGeneratedAt ?? null,
  };
}

export async function GET(request: NextRequest) {
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  try {
    return NextResponse.json({
      ok: true,
      proposals: listProposals(),
    });
  } catch (err) {
    console.error("Erreur liste propositions :", err);
    return jsonError("Impossible de lire la base locale des propositions.", 500);
  }
}

export async function POST(request: NextRequest) {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError("Corps de requête invalide (JSON attendu).", 400);
  }

  const payload = validateSavePayload(body);
  if (!payload) {
    return jsonError("Payload invalide : vérifiez les champs requis et le statut de la proposition.", 400);
  }

  try {
    const { id } = saveProposal(payload);
    return NextResponse.json({
      ok: true,
      id,
      message: "proposition sauvegardée avec succès",
    });
  } catch (err) {
    console.error("Erreur sauvegarde proposition :", err);
    return jsonError("Impossible de sauvegarder la proposition dans la base locale.", 500);
  }
}
