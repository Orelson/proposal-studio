"use client";

import { AlertTriangle, CheckCircle2, Download, FileDown, LockKeyhole } from "lucide-react";

export type ProposalExportStatus = "idle" | "loading" | "success" | "error";

interface ProposalExportActionsProps {
  canExport: boolean;
  disabledReason?: string;
  status: ProposalExportStatus;
  errorMessage?: string;
  fileName?: string;
  onExport: () => void;
}

export default function ProposalExportActions({
  canExport,
  disabledReason,
  status,
  errorMessage,
  fileName,
  onExport,
}: ProposalExportActionsProps) {
  const isLoading = status === "loading";

  return (
    <section className="surface overflow-hidden border border-[var(--color-navy-border)] bg-white">
      <div className="p-5 sm:p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="min-w-0 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-gold)]">
            <FileDown size={15} />
            <span>Export final</span>
          </div>
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-950">
            Télécharger la proposition commerciale PDF
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-[720px] leading-relaxed">
            Génère un document A4 premium prêt à envoyer, avec les prix en FCFA, les honoraires séparés du budget publicitaire et les sections éditées à jour.
          </p>
        </div>

        <button
          id="btn-export-pdf"
          type="button"
          onClick={onExport}
          disabled={!canExport || isLoading}
          className={`btn w-full lg:w-auto justify-center px-6 py-3 min-h-[48px] ${
            canExport && !isLoading
              ? "btn-black"
              : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 shadow-none"
          }`}
        >
          {isLoading ? (
            <>
              <Spinner />
              <span>génération du PDF…</span>
            </>
          ) : canExport ? (
            <>
              <Download size={17} />
              <span>Télécharger le PDF</span>
            </>
          ) : (
            <>
              <LockKeyhole size={17} />
              <span>Export PDF verrouillé</span>
            </>
          )}
        </button>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
        {!canExport && (
          <div className="flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-amber-700" />
            <span className="font-semibold break-words">
              {disabledReason || "La proposition doit être corrigée avant export PDF."}
            </span>
          </div>
        )}

        {status === "success" && (
          <div className="flex items-start gap-3 text-sm text-emerald-800">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-emerald-700" />
            <span className="font-semibold">
              PDF généré avec succès
              {fileName ? <span className="block break-words text-emerald-900/80">{fileName}</span> : null}
            </span>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-600" />
            <span className="font-semibold break-words">
              {errorMessage || "La génération PDF a échoué."}
            </span>
          </div>
        )}

        {canExport && status === "idle" && (
          <div className="flex items-start gap-3 text-sm text-slate-600">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-emerald-700" />
            <span className="font-semibold">Contrôle qualité validé. Le PDF peut être généré.</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Spinner() {
  return (
    <>
      <span className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin flex-shrink-0 opacity-75" />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
