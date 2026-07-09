"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  Search, 
  Plus, 
  Mail, 
  MapPin, 
  ExternalLink
} from "lucide-react";
import { getProposals, Proposal, formatFCFA } from "@/lib/storage";

interface ClientSummary {
  name: string;
  totalProposals: number;
  totalBudget: number;
  lastOffer: string;
  lastDate: string;
  status: string;
}

export default function ClientsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setProposals(getProposals());
      setMounted(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  const clients = useMemo(() => {
    const map: { [key: string]: ClientSummary } = {};
    proposals.forEach((p) => {
      const c = p.client;
      if (!map[c]) {
        map[c] = {
          name: c,
          totalProposals: 0,
          totalBudget: 0,
          lastOffer: p.offerType,
          lastDate: p.date,
          status: p.status,
        };
      }
      map[c].totalProposals += 1;
      map[c].totalBudget += p.budget || 0;
      if (p.date > map[c].lastDate) {
        map[c].lastDate = p.date;
        map[c].lastOffer = p.offerType;
        map[c].status = p.status;
      }
    });
    return Object.values(map);
  }, [proposals]);

  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clients;
    const q = searchQuery.toLowerCase();
    return clients.filter((c) => c.name.toLowerCase().includes(q) || c.lastOffer.toLowerCase().includes(q));
  }, [clients, searchQuery]);

  if (!mounted) {
    return <div className="w-full bg-white p-8 text-neutral-950 font-sans">Chargement du répertoire clients...</div>;
  }

  return (
    <div className="w-full bg-white font-sans text-neutral-950 p-6 sm:p-8 lg:p-10 max-w-[1360px] mx-auto space-y-8">
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Clients & Prospects
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
            Répertoire des entreprises et décideurs en Côte d'Ivoire et Afrique de l'Ouest.
          </p>
        </div>

        <Link 
          href="/proposals/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-2xs"
        >
          <Plus size={15} />
          <span>Nouveau prospect (via IA)</span>
        </Link>
      </div>

      {/* Recherche */}
      <div className="flex items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Rechercher par nom d'entreprise, secteur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-1.5 bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-lg text-xs text-neutral-900 placeholder-neutral-400 transition-all outline-none focus:border-neutral-950"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-500 bg-neutral-200 px-1 py-0.5 rounded"
            >
              ✕
            </button>
          )}
        </div>
        
        <span className="text-xs font-medium text-neutral-400">
          {filteredClients.length} entreprise(s) active(s)
        </span>
      </div>

      {/* Grille des Clients */}
      {filteredClients.length === 0 ? (
        <div className="py-16 text-center text-neutral-400 text-sm border border-neutral-200 rounded-xl">
          Aucun client trouvé.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <div 
              key={client.name}
              className="border border-neutral-200 rounded-xl p-6 bg-white hover:border-neutral-300 transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-lg bg-neutral-950 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {client.name.substring(0, 2).toUpperCase()}
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                    client.status === "Acceptée" ? "bg-neutral-950 text-white" :
                    client.status === "En attente" ? "bg-neutral-100 text-neutral-800 border border-neutral-300" :
                    "bg-neutral-100 text-neutral-600"
                  }`}>
                    {client.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-neutral-950 tracking-tight">
                    {client.name}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Dernière offre : <span className="text-neutral-800 font-medium">{client.lastOffer}</span>
                  </p>
                </div>

                <div className="pt-2 flex flex-col gap-1.5 text-xs text-neutral-500 border-t border-neutral-100">
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="text-neutral-400" />
                    <span>Abidjan, Côte d'Ivoire</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-neutral-400" />
                    <span>contact@{client.name.toLowerCase().replace(/[^a-z]/g, "")}.ci</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block">Volume cumule</span>
                  <span className="text-sm font-bold text-neutral-950 font-mono">{formatFCFA(client.totalBudget)}</span>
                </div>

                <Link
                  href={`/proposals?search=${encodeURIComponent(client.name)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:text-neutral-950 transition-colors"
                >
                  <span>{client.totalProposals} offre(s)</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
