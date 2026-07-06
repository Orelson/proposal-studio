"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Gauge,
  ListChecks,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { ProposalReview } from "@/lib/schemas/proposal-review-schema";

interface ProposalQualityReviewProps {
  review: ProposalReview;
  modelUsed?: string;
  onContinueToPdf?: () => void;
}

export default function ProposalQualityReview({
  review,
  modelUsed,
  onContinueToPdf,
}: ProposalQualityReviewProps) {
  const isValidated = review.decision === "valider";

  return (
    <section className="surface overflow-hidden border border-[var(--color-navy-border)] bg-white">
      <div className="bg-[var(--color-navy)] text-white p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0 space-y-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck size={14} />
              <span>Contrôle qualité</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">
                Relecture commerciale avant export
              </h3>
              <p className="max-w-[760px] text-sm leading-relaxed text-slate-200">
                {review.resume_evaluation}
              </p>
            </div>
            {modelUsed && (
              <div className="text-[11px] text-slate-300">
                Contrôle IA : <span className="font-mono">{modelUsed}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:items-stretch">
            <ScoreBlock label="Score global" value={review.score_global} />
            <ScoreBlock label="Personnalisation" value={review.niveau_personnalisation.score} />
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 lg:p-6 space-y-5">
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 ${
            isValidated
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-amber-200 bg-amber-50 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            {isValidated ? (
              <CheckCircle2 size={22} className="mt-0.5 flex-shrink-0 text-emerald-700" />
            ) : (
              <AlertTriangle size={22} className="mt-0.5 flex-shrink-0 text-amber-700" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-extrabold uppercase tracking-wider">
                Décision : {isValidated ? "valider" : "corriger"}
              </div>
              <p className="mt-1 text-sm leading-relaxed">
                {isValidated
                  ? "La proposition peut passer à l'étape d'export PDF."
                  : "corrige la proposition avant de continuer vers l’export PDF"}
              </p>
            </div>
          </div>

          <button
            id="btn-export-gate"
            onClick={onContinueToPdf}
            disabled={!isValidated}
            className={`btn w-full sm:w-auto justify-center px-5 py-3 ${
              isValidated
                ? "btn-black"
                : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 shadow-none"
            }`}
          >
            <span>{isValidated ? "Voir l'export final" : "Continuer vers l'export PDF"}</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ReviewList
            title="Points forts"
            icon={<Sparkles size={17} />}
            items={review.points_forts}
            tone="success"
          />
          <ReviewList
            title="Points faibles"
            icon={<AlertTriangle size={17} />}
            items={review.points_faibles}
            tone="warning"
          />
          <ReviewList
            title="Risques commerciaux"
            icon={<ShieldCheck size={17} />}
            items={review.risques_commerciaux}
            tone="warning"
          />
          <ReviewList
            title="Promesses à corriger"
            icon={<Gauge size={17} />}
            items={review.promesses_a_corriger}
            tone="danger"
          />
          <ReviewList
            title="Zones floues"
            icon={<ListChecks size={17} />}
            items={review.zones_floues}
            tone="neutral"
          />
          <ReviewList
            title="Informations manquantes"
            icon={<ListChecks size={17} />}
            items={review.informations_manquantes}
            tone="neutral"
          />
        </div>

        <div className="surface p-4 sm:p-5 border border-[var(--color-navy-border)]">
          <div className="flex items-center gap-2 text-[var(--color-navy)]">
            <ListChecks size={18} />
            <h4 className="text-base font-bold text-slate-950">Améliorations recommandées</h4>
          </div>
          <div className="mt-4 space-y-3">
            {review.ameliorations_recommandees.length > 0 ? (
              review.ameliorations_recommandees.map((item, index) => (
                <div key={`${item.section}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-bold text-slate-950 break-words">{item.section}</div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 break-words">
                    <span className="font-semibold text-slate-950">Problème : </span>
                    {item.probleme}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 break-words">
                    <span className="font-semibold text-slate-950">Correction : </span>
                    {item.correction_recommandee}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-600">Aucune amélioration prioritaire détectée.</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <VerificationPanel
            icon={<WalletCards size={18} />}
            title="Vérification tarifaire"
            lines={[
              ["Prix en FCFA", review.verification_tarifaire.prix_en_fcfa],
              ["Budget publicitaire séparé", review.verification_tarifaire.budget_publicitaire_separe],
            ]}
            comment={review.verification_tarifaire.commentaire}
          />
          <VerificationPanel
            icon={<ShieldCheck size={18} />}
            title="Vérification des promesses"
            lines={[
              ["Garantie chiffre d'affaires", review.verification_promesses.garantie_chiffre_affaires],
              ["Garantie ROAS", review.verification_promesses.garantie_roas],
              ["Garantie nombre de ventes", review.verification_promesses.garantie_nombre_ventes],
            ]}
            comment={review.verification_promesses.commentaire}
          />
          <VerificationPanel
            icon={<Gauge size={18} />}
            title="Personnalisation"
            lines={[["Score", `${review.niveau_personnalisation.score}/100`]]}
            comment={review.niveau_personnalisation.commentaire}
          />
        </div>

        <div className="rounded-xl border border-[var(--color-gold)] bg-[var(--color-gold-light)] p-4 sm:p-5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-gold)]">
            Recommandation finale
          </div>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-900 break-words">
            {review.recommandation_finale}
          </p>
        </div>
      </div>
    </section>
  );
}

function ScoreBlock({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center min-w-[132px]">
      <div className="text-3xl sm:text-4xl font-black leading-none">{Math.round(value)}</div>
      <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-300">{label}</div>
    </div>
  );
}

function ReviewList({
  title,
  icon,
  items,
  tone,
}: {
  title: string;
  icon: ReactNode;
  items: string[];
  tone: "success" | "warning" | "danger" | "neutral";
}) {
  const toneClasses = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    danger: "border-red-200 bg-red-50 text-red-800",
    neutral: "border-slate-200 bg-slate-50 text-[var(--color-navy)]",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 min-w-0">
      <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${toneClasses[tone]}`}>
        {icon}
        <span>{title}</span>
      </div>
      <ul className="mt-3 space-y-2">
        {items.length > 0 ? (
          items.map((item, index) => (
            <li key={`${title}-${index}`} className="text-sm leading-relaxed text-slate-700 break-words">
              {item}
            </li>
          ))
        ) : (
          <li className="text-sm text-slate-500">Aucun élément signalé.</li>
        )}
      </ul>
    </div>
  );
}

function VerificationPanel({
  icon,
  title,
  lines,
  comment,
}: {
  icon: ReactNode;
  title: string;
  lines: Array<[string, string]>;
  comment: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 min-w-0">
      <div className="flex items-center gap-2 text-[var(--color-navy)]">
        {icon}
        <h4 className="text-sm font-bold text-slate-950">{title}</h4>
      </div>
      <div className="mt-3 space-y-2">
        {lines.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
            <span className="text-xs font-semibold text-slate-500">{label}</span>
            <span className="text-right text-xs font-extrabold uppercase text-slate-900 break-words">{value}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-700 break-words">{comment}</p>
    </div>
  );
}
