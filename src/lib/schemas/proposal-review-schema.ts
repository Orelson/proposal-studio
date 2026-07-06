/**
 * lib/schemas/proposal-review-schema.ts
 * Types et validateur pour le contrôle qualité d'une proposition commerciale.
 */

export type ProposalReviewDecision = "valider" | "corriger";
export type ReviewYesNo = "oui" | "non";
export type ReviewYesNoPartial = "oui" | "non" | "partiel";
export type ReviewYesNoNotConcerned = "oui" | "non" | "non concerné";

export interface ProposalReviewImprovement {
  section: string;
  probleme: string;
  correction_recommandee: string;
}

export interface ProposalReview {
  score_global: number;
  decision: ProposalReviewDecision;
  resume_evaluation: string;
  points_forts: string[];
  points_faibles: string[];
  risques_commerciaux: string[];
  promesses_a_corriger: string[];
  zones_floues: string[];
  informations_manquantes: string[];
  ameliorations_recommandees: ProposalReviewImprovement[];
  verification_tarifaire: {
    prix_en_fcfa: ReviewYesNoPartial;
    budget_publicitaire_separe: ReviewYesNoNotConcerned;
    commentaire: string;
  };
  verification_promesses: {
    garantie_chiffre_affaires: ReviewYesNo;
    garantie_roas: ReviewYesNo;
    garantie_nombre_ventes: ReviewYesNo;
    commentaire: string;
  };
  niveau_personnalisation: {
    score: number;
    commentaire: string;
  };
  recommandation_finale: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isNumberBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function isEnum<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

function isImprovement(value: unknown): value is ProposalReviewImprovement {
  if (!isRecord(value)) return false;
  return isString(value.section) && isString(value.probleme) && isString(value.correction_recommandee);
}

/**
 * Valide qu'une réponse IA respecte la structure stricte du contrôle qualité.
 */
export function isValidProposalReview(data: unknown): data is ProposalReview {
  if (!isRecord(data)) return false;

  if (!isNumberBetween(data.score_global, 0, 100)) return false;
  if (!isEnum(data.decision, ["valider", "corriger"] as const)) return false;
  if (!isString(data.resume_evaluation)) return false;
  if (!isStringArray(data.points_forts)) return false;
  if (!isStringArray(data.points_faibles)) return false;
  if (!isStringArray(data.risques_commerciaux)) return false;
  if (!isStringArray(data.promesses_a_corriger)) return false;
  if (!isStringArray(data.zones_floues)) return false;
  if (!isStringArray(data.informations_manquantes)) return false;
  if (!Array.isArray(data.ameliorations_recommandees) || !data.ameliorations_recommandees.every(isImprovement)) return false;

  if (!isRecord(data.verification_tarifaire)) return false;
  if (!isEnum(data.verification_tarifaire.prix_en_fcfa, ["oui", "non", "partiel"] as const)) return false;
  if (!isEnum(data.verification_tarifaire.budget_publicitaire_separe, ["oui", "non", "non concerné"] as const)) return false;
  if (!isString(data.verification_tarifaire.commentaire)) return false;

  if (!isRecord(data.verification_promesses)) return false;
  if (!isEnum(data.verification_promesses.garantie_chiffre_affaires, ["oui", "non"] as const)) return false;
  if (!isEnum(data.verification_promesses.garantie_roas, ["oui", "non"] as const)) return false;
  if (!isEnum(data.verification_promesses.garantie_nombre_ventes, ["oui", "non"] as const)) return false;
  if (!isString(data.verification_promesses.commentaire)) return false;

  if (!isRecord(data.niveau_personnalisation)) return false;
  if (!isNumberBetween(data.niveau_personnalisation.score, 0, 100)) return false;
  if (!isString(data.niveau_personnalisation.commentaire)) return false;

  if (!isString(data.recommandation_finale)) return false;

  return true;
}

export function reviewRequiresCorrection(review: ProposalReview): boolean {
  return (
    review.score_global < 80 ||
    review.niveau_personnalisation.score < 80 ||
    review.verification_promesses.garantie_chiffre_affaires === "oui" ||
    review.verification_promesses.garantie_roas === "oui" ||
    review.verification_promesses.garantie_nombre_ventes === "oui" ||
    review.verification_tarifaire.prix_en_fcfa !== "oui" ||
    review.verification_tarifaire.budget_publicitaire_separe === "non"
  );
}

export function enforceProposalReviewDecision(review: ProposalReview): ProposalReview {
  if (!reviewRequiresCorrection(review) || review.decision === "corriger") {
    return review;
  }

  return {
    ...review,
    decision: "corriger",
    recommandation_finale: `${review.recommandation_finale} Décision ajustée automatiquement : la proposition doit être corrigée car au moins une règle bloquante est déclenchée.`,
  };
}
