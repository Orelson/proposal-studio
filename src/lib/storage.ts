"use client";

export interface Proposal {
  id: string;
  client: string;
  offerType: string;
  budget: number;
  currency: string;
  status: "Acceptée" | "En attente" | "Brouillon IA" | "Refusée";
  date: string;
  notes?: string;
  brief?: unknown;
  recommendation?: unknown;
}

const STORAGE_KEY = "proposal_studio_data_v1";

const DEFAULT_PROPOSALS: Proposal[] = [
  {
    id: "prop-101",
    client: "Belle Peau CI",
    offerType: "Stratégie & Social Media",
    budget: 4500000,
    currency: "FCFA",
    status: "Acceptée",
    date: "2026-01-12",
    notes: "Campagne digitale annuelle pour la gamme cosmétique bio en Côte d'Ivoire."
  },
  {
    id: "prop-102",
    client: "Immo Prestige Abidjan",
    offerType: "Refonte Web & SEO",
    budget: 2800000,
    currency: "FCFA",
    status: "En attente",
    date: "2026-01-14",
    notes: "Création de plateforme immobilière avec visite virtuelle et catalogue de biens."
  },
  {
    id: "prop-103",
    client: "Agro-Ivoire Export",
    offerType: "Audit & Consulting IA",
    budget: 6200000,
    currency: "FCFA",
    status: "Acceptée",
    date: "2026-01-18",
    notes: "Optimisation de la logistique d'exportation de cacao et anacarde par intelligence artificielle."
  },
  {
    id: "prop-104",
    client: "FinTech Solidaire",
    offerType: "Stratégie Commerciale",
    budget: 3500000,
    currency: "FCFA",
    status: "Brouillon IA",
    date: "2026-01-20",
    notes: "Lancement d'une solution de micro-crédit mobile via Mobile Money à Abidjan et Bouaké."
  },
  {
    id: "prop-105",
    client: "Hôtel Ivoire Palace",
    offerType: "Branding & Production",
    budget: 5000000,
    currency: "FCFA",
    status: "En attente",
    date: "2026-01-22",
    notes: "Création d'identité visuelle et production vidéo pour le nouveau centre de conférence."
  }
];

export function getProposals(): Proposal[] {
  if (typeof window === "undefined") return DEFAULT_PROPOSALS;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROPOSALS));
      return DEFAULT_PROPOSALS;
    }
    return JSON.parse(stored);
  } catch (error) {
    console.error("Erreur lors de la lecture du localStorage:", error);
    return DEFAULT_PROPOSALS;
  }
}

export function saveProposal(newProp: Omit<Proposal, "id" | "date"> & { id?: string; date?: string }): Proposal {
  const proposals = getProposals();
  const proposal: Proposal = {
    ...newProp,
    id: newProp.id || `prop-${Date.now()}`,
    date: newProp.date || new Date().toISOString().split("T")[0],
  };

  const existingIdx = proposals.findIndex((p) => p.id === proposal.id);
  if (existingIdx >= 0) {
    proposals[existingIdx] = proposal;
  } else {
    proposals.unshift(proposal);
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proposals));
  }

  return proposal;
}

export function deleteProposal(id: string): Proposal[] {
  const proposals = getProposals().filter((p) => p.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proposals));
  }
  return proposals;
}

export function formatFCFA(amount: number): string {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}
