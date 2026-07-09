"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  Plus, 
  Search,
  Bell,
  Sun,
  Moon,
  Calendar,
  ArrowRight,
  Trash2,
  ExternalLink
} from "lucide-react";
import { getProposals, Proposal, formatFCFA, deleteProposal } from "@/lib/storage";

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setProposals(getProposals());
      setMounted(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const handleDelete = (id: string) => {
    if (confirm("Supprimer cette proposition ?")) {
      const updated = deleteProposal(id);
      setProposals(updated);
    }
  };

  // Calcul dynamique des KPIs sur les vraies propositions stockées
  const kpis = useMemo(() => {
    const total = proposals.length;
    const pending = proposals.filter((p) => p.status === "En attente").length;
    const accepted = proposals.filter((p) => p.status === "Acceptée").length;
    const pipelineValue = proposals.reduce((acc, p) => acc + (p.budget || 0), 0);
    const winRate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    
    return { total, pending, accepted, pipelineValue, winRate };
  }, [proposals]);

  // Filtrage dynamique selon la recherche
  const filteredProposals = useMemo(() => {
    if (!searchQuery.trim()) return proposals.slice(0, 5);
    const q = searchQuery.toLowerCase();
    return proposals.filter(
      (p) =>
        p.client.toLowerCase().includes(q) ||
        p.offerType.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [proposals, searchQuery]);

  // Répartition par type d'offre calculée
  const distribution = useMemo(() => {
    const map: { [key: string]: number } = {};
    proposals.forEach((p) => {
      const key = p.offerType || "Autre";
      map[key] = (map[key] || 0) + (p.budget || 0);
    });
    const totalVal = kpis.pipelineValue || 1;
    return Object.entries(map).map(([name, val]) => ({
      name,
      value: val,
      percent: Math.round((val / totalVal) * 100),
    }));
  }, [proposals, kpis.pipelineValue]);

  if (!mounted) {
    return <div className="min-h-screen bg-white p-8 font-sans text-neutral-950">Chargement de l'espace...</div>;
  }

  return (
    <div className="w-full bg-white font-sans text-neutral-950">
      
      {/* ── 1. En-tête Minimaliste Suisse (Bordure fine, Zéro fioriture) ── */}
      <header className="bg-white sticky top-0 z-40 border-b border-neutral-200 px-6 sm:px-8 h-16 flex items-center justify-between gap-6">
        
        {/* Recherche Épurée & Fonctionnelle */}
        <div className="flex items-center flex-1 max-w-sm">
          <div className="relative w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Rechercher par client, type d'offre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-10 py-1.5 bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-lg text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 transition-all outline-none focus:border-neutral-950"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-500 bg-neutral-200 px-1 py-0.5 rounded hover:bg-neutral-300 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Actions Droite */}
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 flex items-center justify-center transition-all"
            aria-label="Basculer le thème"
          >
            {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
          </button>
          
          <button className="relative w-9 h-9 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 flex items-center justify-center transition-all">
            <Bell size={15} />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-neutral-950 rounded-full" />
          </button>

          <div className="h-4 w-[1px] bg-neutral-200 hidden sm:block" />

          <Link 
            href="/settings"
            className="hidden sm:flex items-center gap-2.5 pl-1 no-underline group"
          >
            <div className="w-6 h-6 rounded bg-neutral-950 text-white font-bold text-[11px] flex items-center justify-center">
              PS
            </div>
            <span className="text-xs font-semibold text-neutral-700 group-hover:text-neutral-950 transition-colors">
              Proposal Studio CI
            </span>
          </Link>
        </div>
      </header>

      {/* ── 2. Contenu Principal Minimaliste (Fond blanc, Marges nettes) ── */}
      <main className="w-full p-6 sm:p-8 lg:p-10 max-w-[1360px] mx-auto space-y-10">
        
        {/* En-tête de section */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-4 border-b border-neutral-100">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
              Tableau de bord
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
              Suivi éditorial en direct de vos {kpis.total} propositions commerciales et recommandations en FCFA.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-neutral-200 rounded-lg text-xs font-medium text-neutral-600 bg-white">
              <Calendar size={14} className="text-neutral-400" />
              <span>Année 2026</span>
            </div>

            <Link 
              href="/proposals/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-2xs"
            >
              <Plus size={15} />
              <span>Nouvelle offre</span>
            </Link>
          </div>
        </div>

        {/* ── 3. Ligne de 4 Cartes KPI (Strictes, Dynamiques sur localStorage) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* KPI 1 */}
          <div className="border border-neutral-200 rounded-xl p-6 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between">
            <span className="text-xs font-medium text-neutral-500">Propositions créées</span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-semibold tracking-tight text-neutral-950">{kpis.total}</span>
              <span className="text-xs font-medium text-neutral-500">En base active</span>
            </div>
          </div>

          {/* KPI 2 */}
          <div className="border border-neutral-200 rounded-xl p-6 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between">
            <span className="text-xs font-medium text-neutral-500">En attente client</span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-semibold tracking-tight text-neutral-950">{kpis.pending}</span>
              <span className="text-xs font-medium text-neutral-500">En cours d'étude</span>
            </div>
          </div>

          {/* KPI 3 */}
          <div className="border border-neutral-200 rounded-xl p-6 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between">
            <span className="text-xs font-medium text-neutral-500">Offres acceptées</span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-semibold tracking-tight text-neutral-950">{kpis.accepted}</span>
              <span className="text-xs font-medium text-neutral-500">{kpis.winRate}% de taux</span>
            </div>
          </div>

          {/* KPI 4 */}
          <div className="border border-neutral-200 rounded-xl p-6 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between">
            <span className="text-xs font-medium text-neutral-500">Valeur Pipeline</span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-950 font-mono">
                {new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(kpis.pipelineValue)} FCFA
              </span>
              <span className="text-xs font-medium text-neutral-500">Cumulé</span>
            </div>
          </div>

        </div>

        {/* ── 4. Grille Principale 2 Colonnes + 1 Colonne (Aérée et Élégante) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Colonne Gauche (2 cols) */}
          <div className="lg:col-span-2 space-y-8 min-w-0">
            
            {/* Graphique Évolution minimaliste */}
            <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-neutral-100 pb-6">
                <div>
                  <span className="text-xs font-medium text-neutral-500">
                    Évolution du chiffre d'affaires potentiel
                  </span>
                  <div className="text-2xl sm:text-3xl font-semibold text-neutral-950 mt-1 font-mono">
                    {formatFCFA(kpis.pipelineValue)}
                  </div>
                </div>
                
                <span className="text-xs font-medium text-neutral-500">
                  Tendance positive active
                </span>
              </div>

              {/* Graphique SVG monochrome suisse */}
              <div className="pt-4 pb-2">
                <div className="h-[200px] w-full relative flex items-end">
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[11px] font-mono text-neutral-300">
                    <div className="border-b border-neutral-100 pb-1">15M</div>
                    <div className="border-b border-neutral-100 pb-1">10M</div>
                    <div className="border-b border-neutral-100 pb-1">5M</div>
                    <div className="border-b border-neutral-100 pb-1">0</div>
                  </div>

                  <svg className="w-full h-full overflow-visible z-10" viewBox="0 0 600 160" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="monoGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0a0a0a" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#0a0a0a" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 130 Q 100 120, 200 100 T 400 70 T 600 30 L 600 160 L 0 160 Z"
                      fill="url(#monoGrad)"
                    />
                    <path
                      d="M 0 130 Q 100 120, 200 100 T 400 70 T 600 30"
                      fill="none"
                      stroke="#0a0a0a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="200" cy="100" r="4" fill="#ffffff" stroke="#0a0a0a" strokeWidth="2.5" />
                    <circle cx="400" cy="70" r="4" fill="#ffffff" stroke="#0a0a0a" strokeWidth="2.5" />
                    <circle cx="600" cy="30" r="4.5" fill="#0a0a0a" stroke="#ffffff" strokeWidth="2" />
                  </svg>
                </div>

                <div className="flex justify-between text-xs font-medium text-neutral-400 mt-4 px-1">
                  <span>Semaine 1</span>
                  <span>Semaine 2</span>
                  <span>Semaine 3</span>
                  <span>Semaine 4</span>
                </div>
              </div>
            </div>

            {/* Tableau Propositions Récentes Dynamique */}
            <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
              <div className="flex items-baseline justify-between border-b border-neutral-100 pb-4">
                <div>
                  <h3 className="text-base font-semibold text-neutral-950 tracking-tight">
                    Propositions commerciales en cours
                  </h3>
                  {searchQuery && <p className="text-xs text-neutral-500 mt-0.5">Filtre actif : &quot;{searchQuery}&quot;</p>}
                </div>
                <Link 
                  href="/proposals" 
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-950 transition-colors"
                >
                  Tout voir ({proposals.length}) →
                </Link>
              </div>

              {filteredProposals.length === 0 ? (
                <div className="py-12 text-center text-neutral-400 text-sm">
                  Aucune proposition trouvée pour cette recherche.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                        <th className="pb-3">Client</th>
                        <th className="pb-3">Type d'offre</th>
                        <th className="pb-3">Budget</th>
                        <th className="pb-3">Statut</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-sm">
                      {filteredProposals.map((row) => (
                        <tr key={row.id} className="hover:bg-neutral-50/50 transition-colors group">
                          <td className="py-3.5 font-medium text-neutral-900">
                            <Link href={`/proposals/${row.id}`} className="hover:underline text-neutral-950 font-semibold">
                              {row.client}
                            </Link>
                          </td>
                          <td className="py-3.5 text-neutral-600 text-xs sm:text-sm">{row.offerType}</td>
                          <td className="py-3.5 font-mono font-medium text-neutral-950 text-xs sm:text-sm">{formatFCFA(row.budget || 0)}</td>
                          <td className="py-3.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                              row.status === "Acceptée" ? "bg-neutral-900 text-white" :
                              row.status === "En attente" ? "bg-neutral-100 text-neutral-800 border border-neutral-300" :
                              "bg-neutral-100 text-neutral-600"
                            }`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right flex items-center justify-end gap-2">
                            <Link 
                              href={`/proposals/${row.id}`} 
                              className="inline-flex items-center justify-center px-2.5 py-1 rounded border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 transition-all"
                              title="Voir les détails"
                            >
                              <ExternalLink size={13} />
                            </Link>
                            <button
                              onClick={() => handleDelete(row.id)}
                              className="inline-flex items-center justify-center px-2 py-1 rounded border border-transparent text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-all opacity-0 group-hover:opacity-100"
                              title="Supprimer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

          {/* Colonne Droite (1 col) */}
          <div className="space-y-8 min-w-0">
            
            {/* Répartition par Type d'Offre Dynamique */}
            <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
              <div>
                <h3 className="text-base font-semibold text-neutral-950 tracking-tight">
                  Répartition par type d'offre
                </h3>
                <p className="text-xs text-neutral-500 font-normal mt-0.5">
                  Volume en FCFA par catégorie
                </p>
              </div>

              <div className="space-y-5 pt-2">
                {distribution.length === 0 ? (
                  <div className="text-xs text-neutral-400">Aucune donnée disponible.</div>
                ) : (
                  distribution.map((item, idx) => {
                    const colors = ["bg-neutral-950", "bg-neutral-600", "bg-neutral-400", "bg-neutral-300"];
                    const barColor = colors[idx % colors.length];
                    return (
                      <div key={item.name} className="space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-neutral-700 truncate max-w-[150px]" title={item.name}>{item.name}</span>
                          <span className="text-neutral-950 font-mono text-[11px]">
                            {new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(item.value)} ({item.percent}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div className={`h-full ${barColor} rounded-full`} style={{ width: `${Math.max(5, item.percent)}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bloc Assistant IA Minimaliste */}
            <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-neutral-50/50 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                  IA Commerciale
                </span>
                <span className="w-2 h-2 rounded-full bg-neutral-950" />
              </div>

              <div>
                <h3 className="text-base font-semibold tracking-tight text-neutral-950">
                  Générateur de propositions
                </h3>
                <p className="text-xs text-neutral-600 font-normal leading-relaxed mt-1.5">
                  Transformez des notes brutes ou un fichier prospect en brief commercial et recommandation structurée en FCFA.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/proposals/new"
                  className="w-full py-2.5 px-4 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white font-medium text-xs shadow-2xs transition-all flex items-center justify-center gap-2"
                >
                  <span>Créer une proposition</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
