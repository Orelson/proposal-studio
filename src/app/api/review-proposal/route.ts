/**
 * app/api/review-proposal/route.ts
 * Route Handler POST — Contrôle qualité IA de la proposition commerciale.
 */

import { NextRequest, NextResponse } from "next/server";
import { getDeepSeekClient, getDeepSeekMessageContent, getDeepSeekReviewModel, withDeepSeekJsonMode } from "@/lib/deepseek";
import { isValidCommercialBrief, type CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { isValidCommercialOffer, type CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { isValidProposalDraft, type ProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import {
  enforceProposalReviewDecision,
  isValidProposalReview,
  type ProposalReview,
} from "@/lib/schemas/proposal-review-schema";
import { SYSTEM_PROMPT_PROPOSAL_REVIEW, buildProposalReviewUserPrompt } from "@/lib/prompts/proposal-review-prompt";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

export interface ReviewProposalRequest {
  brief: CommercialBrief;
  offer: CommercialOffer;
  proposal: ProposalDraft;
}

export interface ReviewProposalSuccess {
  ok: true;
  review: ProposalReview;
  modelUsed: string;
}

export interface ReviewProposalError {
  ok: false;
  error: string;
}

export type ReviewProposalResponse = ReviewProposalSuccess | ReviewProposalError;

export async function POST(request: NextRequest): Promise<NextResponse<ReviewProposalResponse>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  let body: Partial<ReviewProposalRequest>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corps de requête invalide (JSON attendu)." },
      { status: 400 }
    );
  }

  const { brief, offer, proposal } = body;

  if (!isValidCommercialBrief(brief)) {
    return NextResponse.json(
      { ok: false, error: "Le champ 'brief' est requis et doit contenir un brief commercial structuré valide." },
      { status: 400 }
    );
  }

  if (!isValidCommercialOffer(offer)) {
    return NextResponse.json(
      { ok: false, error: "Le champ 'offer' est requis et doit contenir une offre recommandée valide avec 3 options tarifaires." },
      { status: 400 }
    );
  }

  if (!isValidProposalDraft(proposal)) {
    return NextResponse.json(
      { ok: false, error: "Le champ 'proposal' est requis et doit contenir une proposition commerciale complète valide." },
      { status: 400 }
    );
  }

  let deepseek;
  try {
    deepseek = getDeepSeekClient();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur de configuration DeepSeek.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  const model = getDeepSeekReviewModel();

  try {
    const completion = await deepseek.chat.completions.create(withDeepSeekJsonMode({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_PROPOSAL_REVIEW },
        { role: "user", content: buildProposalReviewUserPrompt(brief, offer, proposal) },
      ],
      max_tokens: 6144,
      temperature: 0.15,
    }));

    const content = getDeepSeekMessageContent(completion);

    if (!content) {
      return NextResponse.json(
        { ok: false, error: "DeepSeek a retourné une réponse vide pour le contrôle qualité. Relance la vérification." },
        { status: 502 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { ok: false, error: "La réponse IA n'est pas un JSON valide pour le contrôle qualité." },
        { status: 502 }
      );
    }

    if (!isValidProposalReview(parsed)) {
      return NextResponse.json(
        { ok: false, error: "Le contrôle qualité généré est incomplet ou ne respecte pas le schéma attendu." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      review: enforceProposalReviewDecision(parsed),
      modelUsed: completion.model || model,
    });
  } catch (err: unknown) {
    console.error("Erreur DeepSeek contrôle qualité :", err);

    let errorMessage = "Erreur lors de l'appel à l'API DeepSeek pour le contrôle qualité.";
    if (err instanceof Error) {
      if (err.message.includes("401") || err.message.toLowerCase().includes("api key") || err.message.toLowerCase().includes("auth")) {
        errorMessage = "Erreur d'authentification DeepSeek : vérifiez la validité de votre DEEPSEEK_API_KEY dans le fichier .env.local.";
      } else if (err.message.includes("429") || err.message.toLowerCase().includes("quota") || err.message.toLowerCase().includes("rate limit")) {
        errorMessage = "Quota DeepSeek dépassé ou limite de débit atteinte. Veuillez vérifier votre solde DeepSeek.";
      } else {
        errorMessage = `Erreur DeepSeek : ${err.message}`;
      }
    }

    return NextResponse.json(
      { ok: false, error: errorMessage },
      { status: 502 }
    );
  }
}
