"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Save, 
  RefreshCw, 
  Check, 
  Database, 
  Settings as SettingsIcon, 
  Sliders,
  ShieldCheck
} from "lucide-react";

export default function SettingsPage() {
  const [agencyName, setAgencyName] = useState("Proposal Studio CI");
  const [consultantName, setConsultantName] = useState("Ange Marius");
  const [currency, setCurrency] = useState("FCFA (UEMOA - XOF)");
  const [aiModel, setAiModel] = useState("IA Évoluée (OpenAI Compatible)");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleResetData = () => {
    if (confirm("Réinitialiser toutes les propositions avec les données de démonstration par défaut ?")) {
      localStorage.removeItem("proposal_studio_data_v1");
      window.location.href = "/proposals";
    }
  };

  return (
    <div className="w-full bg-white font-sans text-neutral-950 p-6 sm:p-8 lg:p-10 max-w-[1000px] mx-auto space-y-8">
      
      {/* Retour */}
      <div className="border-b border-neutral-100 pb-4">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 hover:text-neutral-950 transition-colors no-underline">
          <ArrowLeft size={14} />
          <span>Retour au tableau de bord</span>
        </Link>
      </div>

      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Paramètres du Studio
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Gérez l'identité de votre agence, vos devises de chiffrage et vos configurations IA.
          </p>
        </div>
      </div>

      {/* Formulaire de Paramètres */}
      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Section Identité */}
        <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
          <div className="border-b border-neutral-100 pb-4">
            <h3 className="text-base font-semibold text-neutral-950 tracking-tight">
              Identité de l'agence & Consultant
            </h3>
            <p className="text-xs text-neutral-500 font-normal mt-0.5">
              Ces informations apparaîtront sur vos livrables, briefs et recommandations PDF.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                Nom de l'agence / Entreprise
              </label>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full px-3.5 py-2 bg-neutral-50 focus:bg-white border border-neutral-200 rounded-lg text-sm text-neutral-900 outline-none focus:border-neutral-950 transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                Nom du consultant principal
              </label>
              <input
                type="text"
                value={consultantName}
                onChange={(e) => setConsultantName(e.target.value)}
                className="w-full px-3.5 py-2 bg-neutral-50 focus:bg-white border border-neutral-200 rounded-lg text-sm text-neutral-900 outline-none focus:border-neutral-950 transition-all"
                required
              />
            </div>
          </div>
        </div>

        {/* Section Marché & Devise */}
        <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
          <div className="border-b border-neutral-100 pb-4">
            <h3 className="text-base font-semibold text-neutral-950 tracking-tight">
              Marché & Chiffrage
            </h3>
            <p className="text-xs text-neutral-500 font-normal mt-0.5">
              Configuration de la monnaie de référence pour la génération des options tarifaires.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                Devise par défaut
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2 bg-neutral-50 focus:bg-white border border-neutral-200 rounded-lg text-sm text-neutral-900 outline-none focus:border-neutral-950 transition-all cursor-pointer"
              >
                <option value="FCFA (UEMOA - XOF)">FCFA (UEMOA - XOF) · Côte d'Ivoire / Sénégal</option>
                <option value="FCFA (CEMAC - XAF)">FCFA (CEMAC - XAF) · Cameroun / Gabon</option>
                <option value="EUR (€)">EUR (€) · Europe</option>
                <option value="USD ($)">USD ($) · International</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                Moteur d'analyse IA
              </label>
              <input
                type="text"
                value={aiModel}
                disabled
                className="w-full px-3.5 py-2 bg-neutral-100 border border-neutral-200 rounded-lg text-sm text-neutral-500 cursor-not-allowed font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section Actions / Sauvegarder */}
        <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
          <button
            type="button"
            onClick={handleResetData}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-200 rounded-lg text-xs font-medium text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 transition-all"
          >
            <RefreshCw size={14} />
            <span>Réinitialiser les données de démo</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-2xs"
          >
            {saved ? <Check size={16} className="text-emerald-400" /> : <Save size={16} />}
            <span>{saved ? "Modifications enregistrées" : "Enregistrer les paramètres"}</span>
          </button>
        </div>

      </form>
    </div>
  );
}
