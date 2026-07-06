"use client";

import { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import type { CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import type { CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import type { ProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import type { ProposalReview } from "@/lib/schemas/proposal-review-schema";
import { reviewRequiresCorrection } from "@/lib/schemas/proposal-review-schema";
import type { ProposalStatus } from "@/lib/repositories/proposals-repository";

const DETAIL_STATUSES: ProposalStatus[] = [
  "brouillon",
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

interface ProposalDetailActionsProps {
  id: string;
  status: ProposalStatus;
  brief: CommercialBrief | null;
  offer: CommercialOffer | null;
  proposal: ProposalDraft | null;
  review: ProposalReview | null;
  pdfFileName: string | null;
}

export default function ProposalDetailActions({
  id,
  status,
  brief,
  offer,
  proposal,
  review,
  pdfFileName,
}: ProposalDetailActionsProps) {
  const [currentStatus, setCurrentStatus] = useState(status);
  const [savingStatus, setSavingStatus] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const canDownloadPdf = Boolean(pdfFileName && brief && offer && proposal && review && review.decision === "valider" && !reviewRequiresCorrection(review));

  const updateStatus = async (nextStatus: ProposalStatus) => {
    setSavingStatus(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/proposals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Impossible de modifier le statut.");
      }

      setCurrentStatus(nextStatus);
      setMessage("Statut mis à jour.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Impossible de modifier le statut.");
    } finally {
      setSavingStatus(false);
    }
  };

  const downloadPdf = async () => {
    if (!brief || !offer || !proposal || !review) return;
    setDownloading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, offer, proposal, review }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Impossible de télécharger le PDF.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const filename = disposition.match(/filename="([^"]+)"/)?.[1] || pdfFileName || "proposition-commerciale.pdf";
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
      setMessage("PDF téléchargé avec succès.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Impossible de télécharger le PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="surface p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-950">Suivi commercial</h2>
        <p className="mt-1 text-sm text-slate-600">Modifiez le statut ou régénérez le PDF sauvegardé.</p>
        {message && <p className="mt-2 text-xs font-bold text-[var(--color-navy)]">{message}</p>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
        <select
          value={currentStatus}
          disabled={savingStatus}
          onChange={(event) => void updateStatus(event.target.value as ProposalStatus)}
          className="w-full sm:w-72 px-3 py-2 text-sm font-semibold"
        >
          {DETAIL_STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={downloadPdf}
          disabled={!canDownloadPdf || downloading}
          className={`btn w-full sm:w-auto ${canDownloadPdf ? "btn-black" : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 shadow-none"}`}
        >
          {downloading ? <RefreshCw size={16} className="animate-spin" /> : <Download size={16} />}
          <span>Télécharger le PDF</span>
        </button>
      </div>
    </section>
  );
}
