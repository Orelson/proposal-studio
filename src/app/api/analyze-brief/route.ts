/**
 * app/api/analyze-brief/route.ts
 * Route Handler POST — Analyse IA des notes pour générer le brief commercial structuré (via DeepSeek API).
 */

import { NextRequest, NextResponse } from "next/server";
import { getDeepSeekClient, getDeepSeekFastModel, getDeepSeekMessageContent, withDeepSeekJsonMode } from "@/lib/deepseek";
import { isValidCommercialBrief, type CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { SYSTEM_PROMPT_COMMERCIAL_BRIEF, buildUserPrompt } from "@/lib/prompts/commercial-brief-prompt";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

// ── Types de requête et réponse ──────────────────────────────────────────────

export interface AnalyzeBriefRequest {
  rawText: string;
  sourceName?: string;
}

export interface AnalyzeBriefSuccess {
  ok: true;
  brief: CommercialBrief;
  modelUsed: string;
}

export interface AnalyzeBriefError {
  ok: false;
  error: string;
}

export type AnalyzeBriefResponse = AnalyzeBriefSuccess | AnalyzeBriefError;

// ── Handler POST ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeBriefResponse>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  // 1. Lire et valider le corps JSON
  let body: Partial<AnalyzeBriefRequest>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corps de requête invalide (JSON attendu)." },
      { status: 400 }
    );
  }

  const { rawText, sourceName } = body;

  if (!rawText || typeof rawText !== "string") {
    return NextResponse.json(
      { ok: false, error: "Le champ 'rawText' est requis et doit être une chaîne de caractères." },
      { status: 400 }
    );
  }

  const trimmedText = rawText.trim();

  // 2. Validation de la longueur (min 100 car.)
  if (trimmedText.length < 100) {
    return NextResponse.json(
      {
        ok: false,
        error: `Le texte est trop court (${trimmedText.length} car.). Veuillez fournir au moins 100 caractères de notes pour permettre une analyse commerciale pertinente.`,
      },
      { status: 422 }
    );
  }

  // 3. Validation de la longueur maximale (max 50 000 car. pour éviter les abus)
  const MAX_CHAR_LIMIT = 50_000;
  if (trimmedText.length > MAX_CHAR_LIMIT) {
    return NextResponse.json(
      {
        ok: false,
        error: `Le document est trop long (${trimmedText.length.toLocaleString("fr-FR")} car.). La limite maximale est fixée à ${MAX_CHAR_LIMIT.toLocaleString("fr-FR")} caractères.`,
      },
      { status: 413 }
    );
  }

  // 4. Initialisation du client DeepSeek
  let deepseek;
  try {
    deepseek = getDeepSeekClient();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur de configuration DeepSeek.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  const model = getDeepSeekFastModel();

  // 5. Appel à DeepSeek avec mode JSON ("json_object")
  try {
    const completion = await deepseek.chat.completions.create(withDeepSeekJsonMode({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_COMMERCIAL_BRIEF },
        { role: "user", content: buildUserPrompt(trimmedText, sourceName) },
      ],
      max_tokens: 4096,
      temperature: 0.2, // Température basse pour maximiser la rigueur analytique et le strict respect des instructions
    }));

    const content = getDeepSeekMessageContent(completion);

    // Vérification de réponse vide
    if (!content) {
      return NextResponse.json(
        { ok: false, error: "DeepSeek a retourné une réponse vide. Relance l'analyse ou réduis le texte source." },
        { status: 502 }
      );
    }

    // 6. Parsing du JSON
    let parsedData: unknown;
    try {
      parsedData = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { ok: false, error: "La réponse IA n'est pas un JSON valide." },
        { status: 502 }
      );
    }

    // 7. Validation de la structure (champs requis du brief commercial)
    if (!isValidCommercialBrief(parsedData)) {
      return NextResponse.json(
        { ok: false, error: "La réponse IA n'est pas un JSON valide ou est incomplète par rapport au schéma attendu." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      brief: parsedData,
      modelUsed: completion.model || model,
    });
  } catch (err: unknown) {
    console.error("Erreur DeepSeek analyse brief :", err);

    let errorMessage = "Erreur lors de l'appel à l'API DeepSeek.";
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
