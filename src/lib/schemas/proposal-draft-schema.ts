/**
 * lib/schemas/proposal-draft-schema.ts
 * Types et validateur pour la proposition commerciale complète éditable.
 */

export interface ProposalDraftRecipient {
  nom: string;
  entreprise: string;
  secteur: string;
}

export interface ProposalDraftSection {
  id: string;
  titre: string;
  contenu: string;
}

export interface ProposalDraftPricingOption {
  nom: string;
  prix: string;
  description: string;
  details: string[];
}

export interface ProposalDraftConditions {
  paiement: string;
  budget_publicitaire: string;
  validite: string;
  notes_importantes: string[];
}

export interface ProposalDraftEmail {
  objet: string;
  corps: string;
}

export interface ProposalDraft {
  titre_document: string;
  sous_titre: string;
  destinataire: ProposalDraftRecipient;
  sections: ProposalDraftSection[];
  options_tarifaires: ProposalDraftPricingOption[];
  conditions: ProposalDraftConditions;
  prochaines_etapes: string[];
  message_conclusion: string;
  email_accompagnement: ProposalDraftEmail;
}

export const REQUIRED_PROPOSAL_SECTION_TITLES = [
  "Résumé exécutif",
  "Compréhension du besoin",
  "Objectifs de la collaboration",
  "Enjeux identifiés",
  "Approche recommandée",
  "Plan d’action",
  "Livrables",
  "Planning prévisionnel",
  "Options d’accompagnement",
  "Modalités de collaboration",
  "Conditions de paiement",
  "Prochaines étapes",
  "Conclusion",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isDraftSection(value: unknown): value is ProposalDraftSection {
  if (!isRecord(value)) return false;
  return hasString(value.id) && hasString(value.titre) && hasString(value.contenu);
}

function isPricingOption(value: unknown): value is ProposalDraftPricingOption {
  if (!isRecord(value)) return false;
  return hasString(value.nom) && hasString(value.prix) && value.prix.toUpperCase().includes("FCFA") && hasString(value.description) && isStringArray(value.details);
}

function normalizeSectionTitle(title: string): string {
  return title.trim().toLowerCase().replace(/[’']/g, "'");
}

/**
 * Valide qu'une réponse IA respecte la structure minimale de la proposition complète.
 */
export function isValidProposalDraft(data: unknown): data is ProposalDraft {
  if (!isRecord(data)) return false;

  if (!hasString(data.titre_document)) return false;
  if (!hasString(data.sous_titre)) return false;

  if (!isRecord(data.destinataire)) return false;
  if (!hasString(data.destinataire.nom)) return false;
  if (!hasString(data.destinataire.entreprise)) return false;
  if (!hasString(data.destinataire.secteur)) return false;

  if (!Array.isArray(data.sections) || !data.sections.every(isDraftSection)) return false;
  if (data.sections.length < REQUIRED_PROPOSAL_SECTION_TITLES.length) return false;

  const normalizedTitles = new Set(
    data.sections.map((section) => normalizeSectionTitle(section.titre))
  );
  const hasAllRequiredSections = REQUIRED_PROPOSAL_SECTION_TITLES.every((title) =>
    normalizedTitles.has(normalizeSectionTitle(title))
  );
  if (!hasAllRequiredSections) return false;

  if (!Array.isArray(data.options_tarifaires) || !data.options_tarifaires.every(isPricingOption)) return false;
  if (data.options_tarifaires.length !== 3) return false;

  if (!isRecord(data.conditions)) return false;
  if (!hasString(data.conditions.paiement)) return false;
  if (!hasString(data.conditions.budget_publicitaire)) return false;
  if (!hasString(data.conditions.validite)) return false;
  if (!isStringArray(data.conditions.notes_importantes)) return false;

  if (!isStringArray(data.prochaines_etapes)) return false;
  if (!hasString(data.message_conclusion)) return false;

  if (!isRecord(data.email_accompagnement)) return false;
  if (!hasString(data.email_accompagnement.objet)) return false;
  if (!hasString(data.email_accompagnement.corps)) return false;

  return true;
}
