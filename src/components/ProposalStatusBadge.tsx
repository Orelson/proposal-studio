import type { ProposalStatus } from "@/lib/repositories/proposals-repository";

const STATUS_STYLES: Record<ProposalStatus, string> = {
  "brouillon": "border-slate-200 bg-slate-50 text-slate-700",
  "brief généré": "border-blue-200 bg-blue-50 text-blue-800",
  "offre générée": "border-sky-200 bg-sky-50 text-sky-800",
  "proposition générée": "border-indigo-200 bg-indigo-50 text-indigo-800",
  "contrôle validé": "border-emerald-200 bg-emerald-50 text-emerald-800",
  "contrôle à corriger": "border-amber-200 bg-amber-50 text-amber-900",
  "pdf généré": "border-[var(--color-gold)] bg-[var(--color-gold-light)] text-[var(--color-gold)]",
  "envoyé": "border-violet-200 bg-violet-50 text-violet-800",
  "gagné": "border-emerald-300 bg-emerald-100 text-emerald-900",
  "perdu": "border-red-200 bg-red-50 text-red-800",
  "archivé": "border-slate-200 bg-slate-100 text-slate-500",
};

export default function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
