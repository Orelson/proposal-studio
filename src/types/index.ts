/**
 * Types partagés pour Proposal Studio
 * Marché : Côte d'Ivoire / Afrique francophone — Prix en FCFA
 */

// ─── Statuts d'une proposition ────────────────────────────────────────────
export type ProposalStatus =
  | "draft"       // Brouillon
  | "reviewing"   // En cours de révision
  | "ready"       // Prête à envoyer
  | "sent"        // Envoyée au client
  | "accepted"    // Acceptée
  | "rejected";   // Refusée

// ─── Informations Prospect ────────────────────────────────────────────────
export interface ProspectInfo {
  companyName: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  sector: string;         // Ex: e-commerce, restauration, immobilier...
  city: string;           // Ex: Abidjan, Dakar, Douala...
  country: string;        // Ex: Côte d'Ivoire
  meetingDate: string;    // ISO date string
  meetingNotes: string;   // Notes brutes de la réunion
}

// ─── Brief Structuré (extrait des notes par l'IA) ────────────────────────
export interface ProspectBrief {
  mainChallenge: string;         // Problème principal identifié
  currentSituation: string;      // Situation actuelle du prospect
  goals: string[];               // Objectifs à atteindre
  budget?: {
    min?: number;                // Budget minimum en FCFA
    max?: number;                // Budget maximum en FCFA
    mentioned: boolean;          // Est-ce que le budget a été mentionné ?
  };
  timeline?: string;             // Délai souhaité
  decisionMakers: string[];      // Décideurs impliqués
  painPoints: string[];          // Points de douleur identifiés
  competitors?: string[];        // Concurrents mentionnés
}

// ─── Service Proposé ─────────────────────────────────────────────────────
export interface ServiceItem {
  id: string;
  name: string;              // Ex: "Gestion des réseaux sociaux"
  description: string;       // Description détaillée
  priceFcfa: number;         // Prix en FCFA
  duration?: string;         // Ex: "3 mois", "6 mois", "1 an"
  deliverables: string[];    // Livrables inclus
}

// ─── Proposition Commerciale ─────────────────────────────────────────────
export interface Proposal {
  id: string;
  createdAt: string;          // ISO date string
  updatedAt: string;          // ISO date string
  status: ProposalStatus;

  // Données prospect
  prospect: ProspectInfo;
  brief?: ProspectBrief;      // Brief structuré (après extraction IA)

  // Contenu de la proposition
  title: string;
  executiveSummary?: string;  // Résumé exécutif
  context?: string;           // Contexte et analyse
  services: ServiceItem[];    // Services recommandés
  totalFcfa: number;          // Montant total en FCFA

  // Qualité
  qualityScore?: number;      // Score sur 100
  qualityFeedback?: string[]; // Suggestions d'amélioration

  // Email de présentation
  coverEmail?: string;        // Email prêt à envoyer

  // Métadonnées
  pdfUrl?: string;            // Chemin vers le PDF exporté
  version: number;            // Numéro de version
}

// ─── Payload pour créer une proposition ──────────────────────────────────
export type CreateProposalPayload = Pick<Proposal, "prospect">;

// ─── Résultat du score qualité ────────────────────────────────────────────
export interface QualityCheckResult {
  score: number;              // 0-100
  strengths: string[];        // Points forts
  improvements: string[];     // Améliorations suggérées
  isReadyToSend: boolean;     // Score >= 75
}
