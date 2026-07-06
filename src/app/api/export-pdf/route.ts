/**
 * app/api/export-pdf/route.ts
 * Route Handler POST — Export PDF A4 de la proposition commerciale validée.
 */

import { NextRequest, NextResponse } from "next/server";
import { isValidCommercialBrief, type CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { isValidCommercialOffer, type CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { isValidProposalDraft, type ProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import {
  isValidProposalReview,
  reviewRequiresCorrection,
  type ProposalReview,
} from "@/lib/schemas/proposal-review-schema";
import { buildProposalPdfHtml } from "@/lib/pdf/proposal-html-template";
import { renderHtmlToPdf, sanitizePdfFilename } from "@/lib/pdf/pdf-utils";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

export interface ExportPdfRequest {
  brief: CommercialBrief;
  offer: CommercialOffer;
  proposal: ProposalDraft;
  review: ProposalReview;
}

interface ExportPdfError {
  ok: false;
  error: string;
}

function jsonError(error: string, status: number): NextResponse<ExportPdfError> {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: NextRequest): Promise<Response | NextResponse<ExportPdfError>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  let body: Partial<ExportPdfRequest>;

  try {
    body = await request.json();
  } catch {
    return jsonError("Corps de requête invalide (JSON attendu).", 400);
  }

  const { brief, offer, proposal, review } = body;

  if (!isValidCommercialBrief(brief)) {
    return jsonError("Le champ 'brief' est requis et doit contenir un brief commercial structuré valide.", 400);
  }

  if (!isValidCommercialOffer(offer)) {
    return jsonError("Le champ 'offer' est requis et doit contenir une offre recommandée valide.", 400);
  }

  if (!isValidProposalDraft(proposal)) {
    return jsonError("Le champ 'proposal' est requis et doit contenir une proposition commerciale complète valide.", 400);
  }

  if (!isValidProposalReview(review)) {
    return jsonError("Le champ 'review' est requis et doit contenir un contrôle qualité valide.", 400);
  }

  if (review.decision !== "valider" || reviewRequiresCorrection(review)) {
    return jsonError("La proposition doit être corrigée avant export PDF.", 403);
  }

  const dateLabel = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  try {
    const html = buildProposalPdfHtml({
      brief,
      offer,
      proposal,
      review,
      dateLabel,
    });
    const pdf = await renderHtmlToPdf(html);
    const companyName = proposal.destinataire.entreprise || brief.prospect.entreprise || "prospect";
    const filename = `proposition-commerciale-${sanitizePdfFilename(companyName)}.pdf`;

    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdf.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Erreur export PDF :", err);
    const message = err instanceof Error ? err.message : "Erreur inconnue";
    return jsonError(`Impossible de générer le PDF : ${message}`, 500);
  }
}
