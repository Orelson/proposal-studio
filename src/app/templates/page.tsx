"use client";

import React from "react";
import Link from "next/link";
import { 
  FolderKanban, 
  Plus, 
  ArrowRight, 
  CheckCircle, 
  Sparkles,
  FileText,
  DollarSign
} from "lucide-react";

const TEMPLATES = [
  {
    id: "tpl-social",
    title: "Stratégie & Social Media (360°)",
    category: "Communication Digitale",
    defaultBudget: "4 500 000 FCFA",
    description: "Pack complet pour marques en Côte d'Ivoire : audit de présence, ligne éditoriale, production de contenus visuels & vidéos reels, gestion publicitaire.",
    deliverables: ["Charte éditoriale complète", "12 visuels + 4 Reels / mois", "Reporting mensuel d'impact"]
  },
  {
    id: "tpl-web",
    title: "Refonte de Site Web & SEO Local",
    category: "Développement Web",
    defaultBudget: "2 800 000 FCFA",
    description: "Création de vitrine web ultra-rapide optimisée pour mobile et référencée sur Abidjan et la sous-région.",
    deliverables: ["Maquettes Figma sur-mesure", "Développement Next.js / React", "Optimisation SEO Google"]
  },
  {
    id: "tpl-audit",
    title: "Audit & Transformation IA",
    category: "Consulting Stratégique",
    defaultBudget: "6 200 000 FCFA",
    description: "Analyse des processus opérationnels et intégration d'outils IA générative (LLM, automatisation) pour accroître la productivité.",
    deliverables: ["Rapport d'audit de maturité", "Poc / Prototype automatisé", "Formation équipes de 2 jours"]
  },
  {
    id: "tpl-branding",
    title: "Branding Premium & Production Vidéo",
    category: "Création Visuelle",
    defaultBudget: "5 000 000 FCFA",
    description: "Refonte d'identité de marque (Brand Book) et tournage vidéo institutionnel 4K pour corporate et hôtellerie.",
    deliverables: ["Logotype & Brand Book 50 pages", "Film institutionnel 2 min", "Déclinaisons réseaux sociaux"]
  }
];

export default function TemplatesPage() {
  return (
    <div className="w-full bg-white font-sans text-neutral-950 p-6 sm:p-8 lg:p-10 max-w-[1360px] mx-auto space-y-8">
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Bibliothèque d'Offres & Modèles
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Modèles commerciaux chiffrés et éprouvés pour le marché ouest-africain (FCFA).
          </p>
        </div>

        <Link 
          href="/proposals/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-2xs"
        >
          <Plus size={15} />
          <span>Créer un modèle personnalisé</span>
        </Link>
      </div>

      {/* Grille des Modèles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TEMPLATES.map((tpl) => (
          <div 
            key={tpl.id}
            className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded">
                  {tpl.category}
                </span>
                <span className="font-mono text-sm font-bold text-neutral-950">
                  ~ {tpl.defaultBudget}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-neutral-950 tracking-tight">
                  {tpl.title}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed mt-1.5 font-normal">
                  {tpl.description}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-neutral-100">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Livrables clés inclus</span>
                <ul className="text-xs text-neutral-700 space-y-1">
                  {tpl.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-950 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex items-center justify-end">
              <Link
                href="/proposals/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-all shadow-2xs"
              >
                <span>Utiliser ce modèle IA</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
