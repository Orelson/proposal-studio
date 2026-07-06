/**
 * app/api/recommend-offer/route.ts
 * Route Handler POST — Génération de la recommandation commerciale par l'IA à partir du brief (via DeepSeek API).
 */

import { NextRequest, NextResponse } from "next/server";
import { getDeepSeekClient, getDeepSeekFastModel, getDeepSeekMessageContent, withDeepSeekJsonMode } from "@/lib/deepseek";
import type { CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import type { CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { SYSTEM_PROMPT_COMMERCIAL_OFFER, buildOfferUserPrompt } from "@/lib/prompts/commercial-offer-prompt";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

// ── Types de requête et réponse ──────────────────────────────────────────────

export interface RecommendOfferRequest {
  brief: CommercialBrief;
}

export interface RecommendOfferSuccess {
  ok: true;
  offer: CommercialOffer;
  modelUsed: string;
}

export interface RecommendOfferError {
  ok: false;
  error: string;
}

export type RecommendOfferResponse = RecommendOfferSuccess | RecommendOfferError;

// ── Handler POST ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse<RecommendOfferResponse>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  // 1. Lire et valider le corps JSON
  let body: Partial<RecommendOfferRequest>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corps de requête invalide (JSON attendu)." },
      { status: 400 }
    );
  }

  const { brief } = body;

  if (!brief || typeof brief !== "object" || !("prospect" in brief)) {
    return NextResponse.json(
      { ok: false, error: "Le champ 'brief' est requis et doit contenir un brief commercial structuré valide." },
      { status: 400 }
    );
  }

  // 2. Initialisation du client DeepSeek
  let deepseek;
  try {
    deepseek = getDeepSeekClient();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur de configuration DeepSeek.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  const model = getDeepSeekFastModel();

  // 3. Appel à DeepSeek avec mode JSON ("json_object")
  try {
    const completion = await deepseek.chat.completions.create(withDeepSeekJsonMode({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_COMMERCIAL_OFFER },
        { role: "user", content: buildOfferUserPrompt(brief as CommercialBrief) },
      ],
      max_tokens: 4096,
      temperature: 0.3, // Température équilibrée pour un positionnement marketing créatif mais rigoureux
    }));

    const content = getDeepSeekMessageContent(completion);

    if (!content) {
      return NextResponse.json(
        { ok: false, error: "DeepSeek a retourné une réponse vide pour l'offre. Relance la génération." },
        { status: 502 }
      );
    }

    // 4. Parsing du JSON
    let offer: CommercialOffer;
    try {
      offer = JSON.parse(content) as CommercialOffer;
    } catch {
      return NextResponse.json(
        { ok: false, error: "La réponse IA n'est pas un JSON valide pour l'offre commerciale." },
        { status: 502 }
      );
    }

    // Validation post-parsing de sécurité métier
    if (!offer || !offer.offre_recommandee || !Array.isArray(offer.options_tarifaires)) {
      return NextResponse.json(
        { ok: false, error: "La réponse IA est incomplète par rapport à la structure attendue de l'offre commerciale." },
        { status: 502 }
      );
    }

    if (offer.options_tarifaires.length !== 3) {
      console.warn(`DeepSeek a généré ${offer?.options_tarifaires?.length} options tarifaires au lieu de 3.`);
    }

    return NextResponse.json({
      ok: true,
      offer,
      modelUsed: completion.model || model,
    });
  } catch (err: unknown) {
    console.error("Erreur DeepSeek génération offre :", err);

    let errorMessage = "Erreur lors de l'appel à l'API DeepSeek pour la recommandation commerciale.";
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
