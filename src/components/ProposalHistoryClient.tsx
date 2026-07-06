"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import ProposalHistoryTable from "@/components/ProposalHistoryTable";
import type { ProposalListItem, ProposalStatus } from "@/lib/repositories/proposals-repository";

const STATUS_FILTERS: Array<"tous" | ProposalStatus> = [
  "tous",
  "brief généré",
  "offre générée",
  "proposition générée",
  "contrôle validé",
  "contrôle à corriger",
  "pdf généré",
  "envoyé",
  "gagné",
  "perdu",
  "archivé",
];

export default function ProposalHistoryClient({ initialProposals }: { initialProposals: ProposalListItem[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"tous" | ProposalStatus>("tous");

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return initialProposals.filter((proposal) => {
      const matchesStatus = statusFilter === "tous" || proposal.status === statusFilter;
      const matchesSearch =
        query.length === 0 ||
        proposal.companyName.toLowerCase().includes(query) ||
        proposal.prospectName.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [initialProposals, searchQuery, statusFilter]);

  return (
    <div className="w-full p-6 sm:p-8 lg:p-10 max-w-[1360px] mx-auto space-y-8">
      <div className="surface p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Historique des propositions
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 max-w-[760px] leading-relaxed">
              Retrouvez les propositions sauvegardées localement, leur statut, leur score qualité et les dossiers prêts à exporter.
            </p>
          </div>

          <Link href="/proposals/new" className="btn btn-black w-full lg:w-auto">
            <Plus size={16} />
            <span>Nouvelle proposition</span>
          </Link>
        </div>
      </div>

      <div className="surface p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="relative w-full xl:max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Rechercher par entreprise ou prospect"
            className="w-full pl-9 pr-3 py-2.5 text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 xl:pb-0">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                statusFilter === status
                  ? "border-[var(--color-navy)] bg-[var(--color-navy)] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <ProposalHistoryTable proposals={filtered} />
    </div>
  );
}
