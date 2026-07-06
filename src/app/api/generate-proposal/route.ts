/**
 * app/api/generate-proposal/route.ts
 * Route Handler POST — Rédaction IA de la proposition commerciale complète éditable.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getDeepSeekClient,
  getDeepSeekMessageContent,
  getDeepSeekWritingModel,
  withDeepSeekJsonMode,
} from "@/lib/deepseek";
import { isValidCommercialBrief, type CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { isValidCommercialOffer, type CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { isValidProposalDraft, type ProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import { SYSTEM_PROMPT_PROPOSAL_DRAFT, buildProposalDraftUserPrompt } from "@/lib/prompts/proposal-draft-prompt";
import { JSON_BODY_LIMIT_BYTES, requireAuthenticatedRequest, validateApiRequest } from "@/lib/security";

export const runtime = "nodejs";

const STOPWORDS = new Set([
  "avec",
  "afin",
  "ainsi",
  "alors",
  "aussi",
  "autre",
  "avant",
  "avoir",
  "base",
  "bien",
  "cette",
  "ceux",
  "chez",
  "client",
  "clients",
  "comme",
  "dans",
  "debut",
  "demande",
  "depuis",
  "deux",
  "doit",
  "dont",
  "elle",
  "elles",
  "entre",
  "faire",
  "fait",
  "fort",
  "grace",
  "leur",
  "leurs",
  "mais",
  "mise",
  "mois",
  "nous",
  "offre",
  "offres",
  "pour",
  "prise",
  "projet",
  "sans",
  "sera",
  "sont",
  "sous",
  "suivi",
  "tout",
  "tous",
  "tres",
  "une",
  "votre",
  "vous",
]);

const GENERIC_SOURCE_TERMS = new Set([
  "accompagnement",
  "action",
  "actions",
  "analyse",
  "approche",
  "besoin",
  "besoins",
  "budget",
  "collaboration",
  "commercial",
  "commerciale",
  "communication",
  "conditions",
  "contenu",
  "contenus",
  "conversion",
  "digital",
  "digitale",
  "equipe",
  "etapes",
  "execution",
  "livrables",
  "marketing",
  "objectif",
  "objectifs",
  "options",
  "paiement",
  "performance",
  "planning",
  "positionnement",
  "premium",
  "proposition",
  "recommande",
  "recommandee",
  "resultats",
  "strategie",
  "tarifaire",
  "travail",
  "valeur",
]);

export interface GenerateProposalRequest {
  brief: CommercialBrief;
  offer: CommercialOffer;
}

export interface GenerateProposalSuccess {
  ok: true;
  proposal: ProposalDraft;
  modelUsed: string;
}

export interface GenerateProposalError {
  ok: false;
  error: string;
}

export type GenerateProposalResponse = GenerateProposalSuccess | GenerateProposalError;

type DeepSeekClient = ReturnType<typeof getDeepSeekClient>;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .toLowerCase();
}

function collectStrings(value: unknown, output: string[] = []): string[] {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed) output.push(trimmed);
    return output;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, output));
    return output;
  }

  if (value && typeof value === "object") {
    Object.values(value as Record<string, unknown>).forEach((item) => collectStrings(item, output));
  }

  return output;
}

function buildConcreteAnchors(brief: CommercialBrief, offer: CommercialOffer) {
  const sourceStrings = collectStrings({
    prospect: brief.prospect,
    contexte: brief.contexte,
    objectifs: brief.objectifs,
    problemes_identifies: brief.problemes_identifies,
    besoins_prioritaires: brief.besoins_prioritaires,
    budget: brief.budget,
    delai: brief.delai,
    prestations_recommandees: brief.prestations_recommandees,
    livrables_potentiels: brief.livrables_potentiels,
    informations_manquantes: brief.informations_manquantes,
    offre_recommandee: offer.offre_recommandee,
    prestations: offer.prestations,
    livrables: offer.livrables,
    planning: offer.planning,
    options_tarifaires: offer.options_tarifaires,
    conditions: offer.conditions_commerciales_recommandees,
    points_a_clarifier: offer.points_a_clarifier,
  });

  const phrases = new Set<string>();
  const tokens = new Set<string>();

  sourceStrings.forEach((source) => {
    const normalized = normalizeText(source);

    normalized
      .split(/[.;:!?()\[\]{}|"“”\n\r]+/g)
      .map((part) => part.trim())
      .filter((part) => part.length >= 4 && part.length <= 90)
      .forEach((part) => phrases.add(part));

    const amountMatches = normalized.match(/\b\d[\d\s.,]*(?:fcfa|f cfa|xof|mois|semaines?|jours?|heures?|%)?\b/g) || [];
    amountMatches
      .map((part) => part.trim())
      .filter((part) => part.length >= 2)
      .forEach((part) => tokens.add(part));

    normalized
      .split(/[^a-z0-9+@._-]+/g)
      .map((part) => part.trim())
      .filter((part) => part.length >= 4)
      .filter((part) => !STOPWORDS.has(part))
      .filter((part) => !GENERIC_SOURCE_TERMS.has(part))
      .forEach((part) => tokens.add(part));
  });

  return {
    phrases: Array.from(phrases),
    tokens: Array.from(tokens),
  };
}

function validateConcreteSectionAnchors(proposal: ProposalDraft, brief: CommercialBrief, offer: CommercialOffer) {
  const anchors = buildConcreteAnchors(brief, offer);
  const missingSectionTitles: string[] = [];

  proposal.sections.forEach((section) => {
    const content = normalizeText(section.contenu);
    const hasPhrase = anchors.phrases.some((phrase) => phrase.length >= 8 && content.includes(phrase));
    const matchedTokenCount = anchors.tokens.reduce((count, token) => (
      content.includes(token) ? count + 1 : count
    ), 0);

    if (!hasPhrase && matchedTokenCount < 1) {
      missingSectionTitles.push(section.titre);
    }
  });

  return {
    ok: missingSectionTitles.length === 0,
    missingSectionTitles,
  };
}

async function createProposalCompletion(
  deepseek: DeepSeekClient,
  model: string,
  brief: CommercialBrief,
  offer: CommercialOffer,
  attempt: number,
) {
  const retryInstruction = attempt > 1
    ? "\n\nIMPORTANT : la tentative précédente a retourné un message vide. Réponds maintenant uniquement avec un objet JSON complet conforme au schéma demandé, sans texte avant ni après."
    : "";

  return deepseek.chat.completions.create(withDeepSeekJsonMode({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT_PROPOSAL_DRAFT },
      { role: "user", content: `${buildProposalDraftUserPrompt(brief, offer)}${retryInstruction}` },
    ],
    max_tokens: 8192,
    temperature: attempt > 1 ? 0.2 : 0.35,
  }));
}

export async function POST(request: NextRequest): Promise<NextResponse<GenerateProposalResponse>> {
  const securityError = validateApiRequest(request, {
    maxContentLengthBytes: JSON_BODY_LIMIT_BYTES,
  });
  if (securityError) return securityError;
  const authError = requireAuthenticatedRequest(request);
  if (authError) return authError;

  let body: Partial<GenerateProposalRequest>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corps de requête invalide (JSON attendu)." },
      { status: 400 }
    );
  }

  const { brief, offer } = body;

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

  let deepseek;
  try {
    deepseek = getDeepSeekClient();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur de configuration DeepSeek.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  const model = getDeepSeekWritingModel();

  try {
    let completion = await createProposalCompletion(deepseek, model, brief, offer, 1);
    let content = getDeepSeekMessageContent(completion);

    if (!content) {
      completion = await createProposalCompletion(deepseek, model, brief, offer, 2);
      content = getDeepSeekMessageContent(completion);
    }

    if (!content) {
      return NextResponse.json(
        { ok: false, error: "DeepSeek a retourné une réponse vide pour la proposition commerciale après une relance automatique. Réessaie dans quelques instants ou réduis légèrement le brief." },
        { status: 502 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { ok: false, error: "La réponse IA n'est pas un JSON valide pour la proposition commerciale." },
        { status: 502 }
      );
    }

    if (!isValidProposalDraft(parsed)) {
      return NextResponse.json(
        { ok: false, error: "La proposition générée est incomplète ou ne respecte pas le schéma attendu." },
        { status: 502 }
      );
    }

    const anchorValidation = validateConcreteSectionAnchors(parsed, brief, offer);
    if (!anchorValidation.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `La proposition générée semble trop générique. Les sections suivantes doivent reprendre au moins un élément concret du brief ou de l'offre : ${anchorValidation.missingSectionTitles.join(", ")}.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      proposal: parsed,
      modelUsed: completion.model || model,
    });
  } catch (err: unknown) {
    console.error("Erreur DeepSeek rédaction proposition :", err);

    let errorMessage = "Erreur lors de l'appel à l'API DeepSeek pour la rédaction de la proposition.";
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
