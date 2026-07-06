/**
 * lib/schemas/commercial-brief-schema.ts
 * Types TypeScript, schéma JSON et validateur de structure pour le brief commercial.
 */

export interface ProspectInfo {
  nom: string;
  entreprise: string;
  email: string;
  telephone: string;
  secteur: string;
  localisation: string;
}

export interface BudgetInfo {
  montant_detecte: string;
  budget_publicitaire_inclus: "oui" | "non" | "non précisé";
  commentaire: string;
}

export interface DelaiInfo {
  delai_detecte: string;
  niveau_urgence: "faible" | "normal" | "urgent" | "non précisé";
  commentaire: string;
}

export type NiveauMaturiteDigitale = "débutant" | "intermédiaire" | "avancé" | "non précisé";

export interface CommercialBrief {
  prospect: ProspectInfo;
  contexte: string;
  resume_reunion: string;
  objectifs: string[];
  problemes_identifies: string[];
  besoins_prioritaires: string[];
  opportunites: string[];
  risques_si_rien_n_est_fait: string[];
  budget: BudgetInfo;
  delai: DelaiInfo;
  niveau_maturite_digitale: NiveauMaturiteDigitale;
  prestations_recommandees: string[];
  livrables_potentiels: string[];
  objections_probables: string[];
  informations_manquantes: string[];
  angle_commercial_recommande: string;
  positionnement_recommande: string;
  score_qualite_des_notes: number;
  commentaire_interne: string;
}

/**
 * Valide qu'un objet est un brief commercial complet et de structure valide.
 */
export function isValidCommercialBrief(data: unknown): data is CommercialBrief {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;

  if (!obj.prospect || typeof obj.prospect !== "object") return false;
  if (typeof obj.contexte !== "string") return false;
  if (typeof obj.resume_reunion !== "string") return false;
  if (!Array.isArray(obj.objectifs)) return false;
  if (!Array.isArray(obj.problemes_identifies)) return false;
  if (!Array.isArray(obj.besoins_prioritaires)) return false;
  if (!Array.isArray(obj.opportunites)) return false;
  if (!Array.isArray(obj.risques_si_rien_n_est_fait)) return false;
  if (!obj.budget || typeof obj.budget !== "object") return false;
  if (!obj.delai || typeof obj.delai !== "object") return false;
  if (typeof obj.niveau_maturite_digitale !== "string") return false;
  if (!Array.isArray(obj.prestations_recommandees)) return false;
  if (!Array.isArray(obj.livrables_potentiels)) return false;
  if (!Array.isArray(obj.objections_probables)) return false;
  if (!Array.isArray(obj.informations_manquantes)) return false;
  if (typeof obj.angle_commercial_recommande !== "string") return false;
  if (typeof obj.positionnement_recommande !== "string") return false;
  if (typeof obj.score_qualite_des_notes !== "number") return false;
  if (typeof obj.commentaire_interne !== "string") return false;

  return true;
}

/**
 * Schéma JSON strict compatible avec l'API OpenAI Structured Outputs / schémas de documentation.
 */
export const COMMERCIAL_BRIEF_JSON_SCHEMA = {
  name: "CommercialBrief",
  strict: true,
  schema: {
    type: "object",
    properties: {
      prospect: {
        type: "object",
        properties: {
          nom: { type: "string" },
          entreprise: { type: "string" },
          email: { type: "string" },
          telephone: { type: "string" },
          secteur: { type: "string" },
          localisation: { type: "string" },
        },
        required: ["nom", "entreprise", "email", "telephone", "secteur", "localisation"],
        additionalProperties: false,
      },
      contexte: { type: "string" },
      resume_reunion: { type: "string" },
      objectifs: {
        type: "array",
        items: { type: "string" },
      },
      problemes_identifies: {
        type: "array",
        items: { type: "string" },
      },
      besoins_prioritaires: {
        type: "array",
        items: { type: "string" },
      },
      opportunites: {
        type: "array",
        items: { type: "string" },
      },
      risques_si_rien_n_est_fait: {
        type: "array",
        items: { type: "string" },
      },
      budget: {
        type: "object",
        properties: {
          montant_detecte: { type: "string" },
          budget_publicitaire_inclus: {
            type: "string",
            enum: ["oui", "non", "non précisé"],
          },
          commentaire: { type: "string" },
        },
        required: ["montant_detecte", "budget_publicitaire_inclus", "commentaire"],
        additionalProperties: false,
      },
      delai: {
        type: "object",
        properties: {
          delai_detecte: { type: "string" },
          niveau_urgence: {
            type: "string",
            enum: ["faible", "normal", "urgent", "non précisé"],
          },
          commentaire: { type: "string" },
        },
        required: ["delai_detecte", "niveau_urgence", "commentaire"],
        additionalProperties: false,
      },
      niveau_maturite_digitale: {
        type: "string",
        enum: ["débutant", "intermédiaire", "avancé", "non précisé"],
      },
      prestations_recommandees: {
        type: "array",
        items: { type: "string" },
      },
      livrables_potentiels: {
        type: "array",
        items: { type: "string" },
      },
      objections_probables: {
        type: "array",
        items: { type: "string" },
      },
      informations_manquantes: {
        type: "array",
        items: { type: "string" },
      },
      angle_commercial_recommande: { type: "string" },
      positionnement_recommande: { type: "string" },
      score_qualite_des_notes: { type: "number" },
      commentaire_interne: { type: "string" },
    },
    required: [
      "prospect",
      "contexte",
      "resume_reunion",
      "objectifs",
      "problemes_identifies",
      "besoins_prioritaires",
      "opportunites",
      "risques_si_rien_n_est_fait",
      "budget",
      "delai",
      "niveau_maturite_digitale",
      "prestations_recommandees",
      "livrables_potentiels",
      "objections_probables",
      "informations_manquantes",
      "angle_commercial_recommande",
      "positionnement_recommande",
      "score_qualite_des_notes",
      "commentaire_interne",
    ],
    additionalProperties: false,
  },
} as const;
