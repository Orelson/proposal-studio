/**
 * lib/schemas/commercial-offer-schema.ts
 * Types TypeScript et schéma JSON Structured Output pour la recommandation commerciale.
 */

export type NiveauOffre = "starter" | "croissance" | "premium" | "sur_mesure";

export interface OffreRecommandee {
  nom: string;
  resume: string;
  niveau: NiveauOffre;
  raison_du_choix: string;
}

export interface PositionnementOffre {
  angle_principal: string;
  promesse_commerciale_sans_garantie: string;
  message_central: string;
}

export interface PrestationsOffre {
  incluses: string[];
  exclues: string[];
  optionnelles: string[];
}

export interface PlanningPhase {
  phase: string;
  duree_estimee: string;
  actions: string[];
}

export interface OptionTarifaire {
  nom: string;
  prix: string;
  pour_qui: string;
  description: string;
  inclus: string[];
  limites: string[];
}

export interface ConditionsCommerciales {
  paiement: string;
  budget_publicitaire: string;
  duree_validite_proposition: string;
  conditions_importantes: string[];
}

export interface ObjectionReponse {
  objection: string;
  reponse_recommandee: string;
}

export interface CommercialOffer {
  offre_recommandee: OffreRecommandee;
  positionnement: PositionnementOffre;
  prestations: PrestationsOffre;
  livrables: string[];
  planning: PlanningPhase[];
  options_tarifaires: OptionTarifaire[];
  conditions_commerciales_recommandees: ConditionsCommerciales;
  objections_probables: ObjectionReponse[];
  points_a_clarifier: string[];
  risques_commerciaux: string[];
  recommandation_interne: string;
}

/**
 * Valide qu'un objet ressemble à une offre commerciale complète.
 */
export function isValidCommercialOffer(data: unknown): data is CommercialOffer {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;

  if (!obj.offre_recommandee || typeof obj.offre_recommandee !== "object") return false;
  if (!obj.positionnement || typeof obj.positionnement !== "object") return false;
  if (!obj.prestations || typeof obj.prestations !== "object") return false;
  if (!Array.isArray(obj.livrables)) return false;
  if (!Array.isArray(obj.planning)) return false;
  if (!Array.isArray(obj.options_tarifaires)) return false;
  if (obj.options_tarifaires.length !== 3) return false;
  if (!obj.conditions_commerciales_recommandees || typeof obj.conditions_commerciales_recommandees !== "object") return false;
  if (!Array.isArray(obj.objections_probables)) return false;
  if (!Array.isArray(obj.points_a_clarifier)) return false;
  if (!Array.isArray(obj.risques_commerciaux)) return false;
  if (typeof obj.recommandation_interne !== "string") return false;

  return true;
}

/**
 * Schéma JSON strict compatible avec l'API OpenAI Structured Outputs.
 */
export const COMMERCIAL_OFFER_JSON_SCHEMA = {
  name: "CommercialOffer",
  strict: true,
  schema: {
    type: "object",
    properties: {
      offre_recommandee: {
        type: "object",
        properties: {
          nom: { type: "string" },
          resume: { type: "string" },
          niveau: {
            type: "string",
            enum: ["starter", "croissance", "premium", "sur_mesure"],
          },
          raison_du_choix: { type: "string" },
        },
        required: ["nom", "resume", "niveau", "raison_du_choix"],
        additionalProperties: false,
      },
      positionnement: {
        type: "object",
        properties: {
          angle_principal: { type: "string" },
          promesse_commerciale_sans_garantie: { type: "string" },
          message_central: { type: "string" },
        },
        required: ["angle_principal", "promesse_commerciale_sans_garantie", "message_central"],
        additionalProperties: false,
      },
      prestations: {
        type: "object",
        properties: {
          incluses: {
            type: "array",
            items: { type: "string" },
          },
          exclues: {
            type: "array",
            items: { type: "string" },
          },
          optionnelles: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["incluses", "exclues", "optionnelles"],
        additionalProperties: false,
      },
      livrables: {
        type: "array",
        items: { type: "string" },
      },
      planning: {
        type: "array",
        items: {
          type: "object",
          properties: {
            phase: { type: "string" },
            duree_estimee: { type: "string" },
            actions: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["phase", "duree_estimee", "actions"],
          additionalProperties: false,
        },
      },
      options_tarifaires: {
        type: "array",
        items: {
          type: "object",
          properties: {
            nom: { type: "string" },
            prix: { type: "string" },
            pour_qui: { type: "string" },
            description: { type: "string" },
            inclus: {
              type: "array",
              items: { type: "string" },
            },
            limites: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["nom", "prix", "pour_qui", "description", "inclus", "limites"],
          additionalProperties: false,
        },
      },
      conditions_commerciales_recommandees: {
        type: "object",
        properties: {
          paiement: { type: "string" },
          budget_publicitaire: { type: "string" },
          duree_validite_proposition: { type: "string" },
          conditions_importantes: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["paiement", "budget_publicitaire", "duree_validite_proposition", "conditions_importantes"],
        additionalProperties: false,
      },
      objections_probables: {
        type: "array",
        items: {
          type: "object",
          properties: {
            objection: { type: "string" },
            reponse_recommandee: { type: "string" },
          },
          required: ["objection", "reponse_recommandee"],
          additionalProperties: false,
        },
      },
      points_a_clarifier: {
        type: "array",
        items: { type: "string" },
      },
      risques_commerciaux: {
        type: "array",
        items: { type: "string" },
      },
      recommandation_interne: { type: "string" },
    },
    required: [
      "offre_recommandee",
      "positionnement",
      "prestations",
      "livrables",
      "planning",
      "options_tarifaires",
      "conditions_commerciales_recommandees",
      "objections_probables",
      "points_a_clarifier",
      "risques_commerciaux",
      "recommandation_interne",
    ],
    additionalProperties: false,
  },
} as const;
