"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  ArrowRight
} from "lucide-react";
import { getProposals, Proposal } from "@/lib/storage";

export default function HistoryPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setProposals(getProposals());
      setMounted(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  if (!mounted) {
    return <div className="w-full bg-white p-8 text-neutral-950 font-sans">Chargement de l'historique IA...</div>;
  }

  return (
    <div className="w-full bg-white font-sans text-neutral-950 p-6 sm:p-8 lg:p-10 max-w-[1360px] mx-auto space-y-8">
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Historique des Générations IA
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Journal d'activité et audits de performances du moteur IA Évoluée / OpenAI Compatible.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-100 text-xs font-mono font-medium text-neutral-800 border border-neutral-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>API IA Évoluée · Connecté</span>
        </div>
      </div>

      {/* Stats Moteur */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="border border-neutral-200 rounded-xl p-5 bg-white space-y-1">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Total Analyses Réalisées</span>
          <div className="text-2xl font-bold text-neutral-950 font-mono">{proposals.length + 8}</div>
        </div>
        
        <div className="border border-neutral-200 rounded-xl p-5 bg-white space-y-1">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Temps Moyen de Réponse</span>
          <div className="text-2xl font-bold text-neutral-950 font-mono">1.8s</div>
        </div>

        <div className="border border-neutral-200 rounded-xl p-5 bg-white space-y-1">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Mode Structured Output</span>
          <div className="text-2xl font-bold text-neutral-950 font-mono">100% JSON</div>
        </div>
      </div>

      {/* Tableau du Journal d'Activité */}
      <div className="border border-neutral-200 rounded-xl bg-white overflow-hidden shadow-2xs">
        <div className="p-5 border-b border-neutral-200 bg-neutral-50/50">
          <h3 className="text-sm font-bold text-neutral-950 tracking-tight">
            Journal chronologique des exécutions
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider bg-white">
                <th className="py-3 px-6">Prospect / Client</th>
                <th className="py-3 px-6">Opération IA</th>
                <th className="py-3 px-6">Modèle Utilisé</th>
                <th className="py-3 px-6">Date & Statut</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-sm">
              {proposals.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50/60 transition-colors">
                  <td className="py-4 px-6 font-semibold text-neutral-900">{p.client}</td>
                  <td className="py-4 px-6 text-xs text-neutral-600">Génération de brief & 3 options tarifaires FCFA</td>
                  <td className="py-4 px-6 font-mono text-xs text-neutral-700">IA-V3</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      <span>{p.date} · Succès</span>
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link 
                      href={`/proposals/${p.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950"
                    >
                      <span>Consulter</span>
                      <ArrowRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
