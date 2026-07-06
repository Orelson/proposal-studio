"use client";

import Link from "next/link";
import { ArrowRight, Gauge } from "lucide-react";
import ProposalStatusBadge from "@/components/ProposalStatusBadge";
import type { ProposalListItem } from "@/lib/repositories/proposals-repository";

interface ProposalHistoryTableProps {
  proposals: ProposalListItem[];
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function QualityScore({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-xs font-semibold text-slate-400">Non noté</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
      <Gauge size={14} className="text-[var(--color-gold)]" />
      {Math.round(score)}/100
    </span>
  );
}

export default function ProposalHistoryTable({ proposals }: ProposalHistoryTableProps) {
  if (proposals.length === 0) {
    return (
      <div className="surface p-10 text-center">
        <p className="text-sm font-semibold text-slate-600">Aucune proposition ne correspond à vos critères.</p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden lg:block surface overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Entreprise</th>
              <th className="px-5 py-3">Prospect</th>
              <th className="px-5 py-3">Secteur</th>
              <th className="px-5 py-3">Statut</th>
              <th className="px-5 py-3">Score qualité</th>
              <th className="px-5 py-3">Création</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {proposals.map((proposal) => (
              <tr key={proposal.id} className="bg-white hover:bg-slate-50">
                <td className="px-5 py-4">
                  <div className="font-bold text-slate-950">{proposal.companyName}</div>
                  <div className="mt-1 max-w-[260px] truncate text-xs text-slate-500">{proposal.title}</div>
                </td>
                <td className="px-5 py-4 text-sm text-slate-700">{proposal.prospectName}</td>
                <td className="px-5 py-4 text-sm text-slate-600">{proposal.sector}</td>
                <td className="px-5 py-4"><ProposalStatusBadge status={proposal.status} /></td>
                <td className="px-5 py-4"><QualityScore score={proposal.qualityScore} /></td>
                <td className="px-5 py-4 text-xs font-semibold text-slate-500">{formatDate(proposal.createdAt)}</td>
                <td className="px-5 py-4 text-right">
                  <Link href={`/proposals/${proposal.id}`} className="btn btn-ghost btn-sm">
                    <span>Ouvrir</span>
                    <ArrowRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {proposals.map((proposal) => (
          <article key={proposal.id} className="surface p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-950 break-words">{proposal.companyName}</h3>
                <p className="mt-1 text-xs text-slate-500 break-words">{proposal.title}</p>
              </div>
              <ProposalStatusBadge status={proposal.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="font-bold uppercase tracking-wider text-slate-400">Prospect</div>
                <div className="mt-1 font-semibold text-slate-800 break-words">{proposal.prospectName}</div>
              </div>
              <div>
                <div className="font-bold uppercase tracking-wider text-slate-400">Score</div>
                <div className="mt-1"><QualityScore score={proposal.qualityScore} /></div>
              </div>
              <div className="col-span-2">
                <div className="font-bold uppercase tracking-wider text-slate-400">Secteur</div>
                <div className="mt-1 font-semibold text-slate-800 break-words">{proposal.sector}</div>
              </div>
              <div className="col-span-2">
                <div className="font-bold uppercase tracking-wider text-slate-400">Création</div>
                <div className="mt-1 font-semibold text-slate-800">{formatDate(proposal.createdAt)}</div>
              </div>
            </div>

            <Link href={`/proposals/${proposal.id}`} className="btn btn-black w-full">
              <span>Ouvrir</span>
              <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
