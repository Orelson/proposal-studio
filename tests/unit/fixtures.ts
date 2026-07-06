import type { CommercialBrief } from "../../src/lib/schemas/commercial-brief-schema";
import type { CommercialOffer } from "../../src/lib/schemas/commercial-offer-schema";
import type { ProposalDraft } from "../../src/lib/schemas/proposal-draft-schema";
import type { ProposalReview } from "../../src/lib/schemas/proposal-review-schema";

export const validBrief: CommercialBrief = {
  prospect: {
    nom: "Awa Kouamé",
    entreprise: "Belle Peau CI",
    email: "awa.kouame@bellepeau.ci",
    telephone: "+225 07 00 00 00 00",
    secteur: "Cosmétique et soins naturels",
    localisation: "Abidjan, Cocody",
  },
  contexte: "Belle Peau CI prépare le lancement d'une gamme visage à base de karité et moringa.",
  resume_reunion: "La marque veut renforcer Instagram, WhatsApp et Meta Ads avant le lancement.",
  objectifs: ["Lancer la gamme visage", "Augmenter les demandes qualifiées"],
  problemes_identifies: ["Communication irrégulière", "Budget média à cadrer"],
  besoins_prioritaires: ["Calendrier éditorial", "Budget publicitaire séparé"],
  opportunites: ["Demande locale pour les soins naturels"],
  risques_si_rien_n_est_fait: ["Lancement peu visible"],
  budget: {
    montant_detecte: "1 200 000 FCFA hors budget publicitaire",
    budget_publicitaire_inclus: "non",
    commentaire: "Le budget publicitaire doit être validé séparément.",
  },
  delai: {
    delai_detecte: "6 semaines",
    niveau_urgence: "urgent",
    commentaire: "Le lancement approche.",
  },
  niveau_maturite_digitale: "intermédiaire",
  prestations_recommandees: ["Stratégie social media", "Meta Ads"],
  livrables_potentiels: ["Plan de lancement", "Reporting"],
  objections_probables: ["Crainte de dépasser le budget"],
  informations_manquantes: ["Stock exact"],
  angle_commercial_recommande: "Lancement digital maîtrisé à Abidjan.",
  positionnement_recommande: "Marque cosmétique locale premium accessible.",
  score_qualite_des_notes: 88,
  commentaire_interne: "Brief exploitable.",
};

export const validOffer: CommercialOffer = {
  offre_recommandee: {
    nom: "Lancement Croissance Belle Peau",
    resume: "Accompagnement 6 semaines pour Instagram, WhatsApp et Meta Ads.",
    niveau: "croissance",
    raison_du_choix: "Répond aux priorités sans inclure le budget publicitaire.",
  },
  positionnement: {
    angle_principal: "Lancement digital maîtrisé",
    promesse_commerciale_sans_garantie: "Améliorer la visibilité sans garantir de ventes.",
    message_central: "Structurer un lancement clair et crédible.",
  },
  prestations: {
    incluses: ["Audit Instagram", "Calendrier éditorial", "Meta Ads"],
    exclues: ["Budget publicitaire", "Garantie de ventes"],
    optionnelles: ["Shooting produit"],
  },
  livrables: ["Plan de lancement", "12 contenus", "Reporting"],
  planning: [
    { phase: "Cadrage", duree_estimee: "1 semaine", actions: ["Valider objectifs"] },
    { phase: "Déploiement", duree_estimee: "4 semaines", actions: ["Publier contenus"] },
  ],
  options_tarifaires: [
    {
      nom: "Starter",
      prix: "750 000 FCFA",
      pour_qui: "Pré-lancement léger",
      description: "Structuration minimale.",
      inclus: ["Audit"],
      limites: ["Pas de pilotage ads"],
    },
    {
      nom: "Croissance recommandée",
      prix: "1 200 000 FCFA",
      pour_qui: "Lancement complet",
      description: "Accompagnement recommandé.",
      inclus: ["Calendrier", "Meta Ads"],
      limites: ["Budget média séparé"],
    },
    {
      nom: "Premium",
      prix: "1 850 000 FCFA",
      pour_qui: "Lancement renforcé",
      description: "Renfort de création.",
      inclus: ["Pack croissance", "Shooting"],
      limites: ["Budget média séparé"],
    },
  ],
  conditions_commerciales_recommandees: {
    paiement: "60% au démarrage, 40% avant la semaine 4.",
    budget_publicitaire: "Budget Meta Ads séparé des honoraires.",
    duree_validite_proposition: "15 jours",
    conditions_importantes: ["Aucune garantie de chiffre d'affaires"],
  },
  objections_probables: [
    {
      objection: "Le budget est-il suffisant ?",
      reponse_recommandee: "Prioriser les actions à impact immédiat.",
    },
  ],
  points_a_clarifier: ["Stock par référence"],
  risques_commerciaux: ["Retards de validation"],
  recommandation_interne: "Vendre l'option Croissance recommandée.",
};

const requiredSectionTitles = [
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

export const validProposal: ProposalDraft = {
  titre_document: "Proposition commerciale Belle Peau CI",
  sous_titre: "Lancement digital de la gamme visage karité et moringa",
  destinataire: {
    nom: "Awa Kouamé",
    entreprise: "Belle Peau CI",
    secteur: "Cosmétique et soins naturels",
  },
  sections: requiredSectionTitles.map((titre, index) => ({
    id: `section-${index + 1}`,
    titre,
    contenu: `${titre} pour Belle Peau CI, avec Instagram, WhatsApp, Meta Ads et budget publicitaire séparé.`,
  })),
  options_tarifaires: [
    {
      nom: "Starter",
      prix: "750 000 FCFA",
      description: "Pré-lancement léger.",
      details: ["Audit Instagram", "Budget média séparé"],
    },
    {
      nom: "Croissance recommandée",
      prix: "1 200 000 FCFA",
      description: "Lancement complet.",
      details: ["Plan 6 semaines", "Meta Ads", "WhatsApp"],
    },
    {
      nom: "Premium",
      prix: "1 850 000 FCFA",
      description: "Lancement renforcé.",
      details: ["Shooting produit", "Influence locale"],
    },
  ],
  conditions: {
    paiement: "60% au démarrage, 40% avant la semaine 4.",
    budget_publicitaire: "Le budget Meta Ads reste séparé des honoraires.",
    validite: "Offre valable 15 jours.",
    notes_importantes: ["Aucune garantie de chiffre d'affaires"],
  },
  prochaines_etapes: ["Valider l'option Croissance recommandée", "Démarrer le cadrage"],
  message_conclusion: "Belle Peau CI dispose d'un cadre concret pour lancer sa gamme.",
  email_accompagnement: {
    objet: "Proposition Belle Peau CI",
    corps: "Bonjour Awa,\n\nVoici la proposition pour Belle Peau CI.",
  },
};

export const validReview: ProposalReview = {
  score_global: 94,
  decision: "valider",
  resume_evaluation: "Proposition personnalisée et exploitable.",
  points_forts: ["Ancrage Belle Peau CI", "Prix en FCFA"],
  points_faibles: [],
  risques_commerciaux: ["Validation tardive"],
  promesses_a_corriger: [],
  zones_floues: [],
  informations_manquantes: ["Stock final"],
  ameliorations_recommandees: [],
  verification_tarifaire: {
    prix_en_fcfa: "oui",
    budget_publicitaire_separe: "oui",
    commentaire: "Tous les prix sont en FCFA et le média est séparé.",
  },
  verification_promesses: {
    garantie_chiffre_affaires: "non",
    garantie_roas: "non",
    garantie_nombre_ventes: "non",
    commentaire: "Aucune garantie interdite.",
  },
  niveau_personnalisation: {
    score: 95,
    commentaire: "Chaque section reprend le brief.",
  },
  recommandation_finale: "Valider.",
};
