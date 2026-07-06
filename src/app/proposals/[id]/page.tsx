import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CommercialBriefView from "@/components/proposals/CommercialBriefView";
import CommercialOfferView from "@/components/proposals/CommercialOfferView";
import ProposalQualityReview from "@/components/ProposalQualityReview";
import ProposalStatusBadge from "@/components/ProposalStatusBadge";
import ProposalDetailActions from "@/components/ProposalDetailActions";
import { getProposalById } from "@/lib/repositories/proposals-repository";
import { isValidCommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { isValidCommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { isValidProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import { isValidProposalReview } from "@/lib/schemas/proposal-review-schema";

export const dynamic = "force-dynamic";

function formatDate(value: string | null): string {
  if (!value) return "Non précisé";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saved = getProposalById(id);

  if (!saved) {
    return (
      <div className="w-full p-8 max-w-[960px] mx-auto space-y-5">
        <Link href="/proposals" className="btn btn-ghost w-fit">
          <ArrowLeft size={15} />
          <span>Retour à l&apos;historique</span>
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-700">
          Proposition introuvable.
        </div>
      </div>
    );
  }

  const brief = isValidCommercialBrief(saved.brief) ? saved.brief : null;
  const offer = isValidCommercialOffer(saved.offer) ? saved.offer : null;
  const proposal = isValidProposalDraft(saved.proposal) ? saved.proposal : null;
  const review = isValidProposalReview(saved.review) ? saved.review : null;

  return (
    <div className="w-full p-6 sm:p-8 lg:p-10 max-w-[1180px] mx-auto space-y-8">
      <Link href="/proposals" className="btn btn-ghost w-fit">
        <ArrowLeft size={15} />
        <span>Retour à l&apos;historique</span>
      </Link>

      <section className="surface overflow-hidden">
        <div className="bg-[var(--color-navy)] p-6 sm:p-8 text-white">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight break-words">{saved.companyName}</h1>
              <p className="mt-2 text-sm sm:text-base text-slate-200 break-words">{saved.title}</p>
            </div>
            <ProposalStatusBadge status={saved.status} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-5 sm:p-6 bg-white">
          <Meta label="Prospect" value={saved.prospectName} />
          <Meta label="Secteur" value={saved.sector} />
          <Meta label="Création" value={formatDate(saved.createdAt)} />
          <Meta label="Score qualité" value={saved.qualityScore === null ? "Non noté" : `${Math.round(saved.qualityScore)}/100`} />
        </div>
      </section>

      <ProposalDetailActions
        id={saved.id}
        status={saved.status}
        brief={brief}
        offer={offer}
        proposal={proposal}
        review={review}
        pdfFileName={saved.pdfFileName}
      />

      <section className="surface p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-950">Notes sources</h2>
        <p className="mt-1 text-xs font-semibold text-slate-500">{saved.sourceName}</p>
        <pre className="mt-4 max-h-[260px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 whitespace-pre-wrap break-words">
          {saved.rawText || "Aucune note brute sauvegardée."}
        </pre>
      </section>

      {brief && <CommercialBriefView brief={brief} />}
      {offer && <CommercialOfferView offer={offer} />}

      {proposal && (
        <section className="surface p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-950">{proposal.titre_document}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{proposal.sous_titre}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {proposal.sections.map((section) => (
              <article key={section.id || section.titre} className="rounded-xl border border-slate-200 bg-slate-50 p-4 break-words">
                <h3 className="text-base font-bold text-slate-950">{section.titre}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{section.contenu}</p>
              </article>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--color-navy-border)] bg-white p-4">
            <h3 className="text-base font-bold text-slate-950">Email d&apos;accompagnement</h3>
            <div className="mt-3 text-sm font-semibold text-slate-900">{proposal.email_accompagnement.objet}</div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{proposal.email_accompagnement.corps}</p>
          </div>
        </section>
      )}

      {review && <ProposalQualityReview review={review} />}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 min-w-0">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-1 text-sm font-bold text-slate-950 break-words">{value}</div>
    </div>
  );
}
