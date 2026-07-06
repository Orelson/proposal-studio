"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FileDropzone, { type SelectedFile } from "@/components/FileDropzone";
import type { ExtractTextResponse } from "@/app/api/extract-text/route";
import { formatFileSize } from "@/lib/file-utils";
import type { CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import CommercialBriefView from "@/components/proposals/CommercialBriefView";
import type { CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import CommercialOfferView from "@/components/proposals/CommercialOfferView";
import type { ProposalDraft } from "@/lib/schemas/proposal-draft-schema";
import type { GenerateProposalResponse } from "@/app/api/generate-proposal/route";
import ProposalPreview from "@/components/ProposalPreview";
import type { ProposalReview } from "@/lib/schemas/proposal-review-schema";
import { reviewRequiresCorrection } from "@/lib/schemas/proposal-review-schema";
import type { ReviewProposalResponse } from "@/app/api/review-proposal/route";
import ProposalQualityReview from "@/components/ProposalQualityReview";
import ProposalExportActions, { type ProposalExportStatus } from "@/components/ProposalExportActions";
import type { ProposalStatus } from "@/lib/repositories/proposals-repository";
import { 
  ArrowLeft, 
  FolderUp, 
  PenTool, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  BrainCircuit, 
  BarChart3, 
  RefreshCw, 
  FileText,
  UploadCloud,
  Award,
  ShieldCheck,
  Save
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

type InputMode = "file" | "paste";
type WorkflowStep = "source" | "analysis" | "brief" | "offer" | "proposal" | "review";

type AnalysisState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; filename?: string; extension?: string; text: string; charCount: number; wordCount: number; warning?: string }
  | { status: "error"; message: string };

type BriefState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; brief: CommercialBrief; modelUsed: string }
  | { status: "error"; message: string };

type OfferState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; offer: CommercialOffer; modelUsed: string }
  | { status: "error"; message: string };

type ProposalDraftState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; proposal: ProposalDraft; modelUsed: string }
  | { status: "error"; message: string };

type ProposalReviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; review: ProposalReview; modelUsed: string }
  | { status: "error"; message: string };

type ProposalExportState =
  | { status: Exclude<ProposalExportStatus, "error">; fileName?: string }
  | { status: "error"; message: string };

type ProposalSaveState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

// ── Page ─────────────────────────────────────────────────────────────────────

export default function NewProposalPage() {
  const [inputMode, setInputMode] = useState<InputMode>("file");
  const [activeStep, setActiveStep] = useState<WorkflowStep>("source");
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisState>({ status: "idle" });
  const [brief, setBrief] = useState<BriefState>({ status: "idle" });
  const [offer, setOffer] = useState<OfferState>({ status: "idle" });
  const [proposalDraft, setProposalDraft] = useState<ProposalDraftState>({ status: "idle" });
  const [proposalReview, setProposalReview] = useState<ProposalReviewState>({ status: "idle" });
  const [proposalExport, setProposalExport] = useState<ProposalExportState>({ status: "idle" });
  const [proposalSave, setProposalSave] = useState<ProposalSaveState>({ status: "idle" });
  const [savedProposalId, setSavedProposalId] = useState<string | null>(null);
  const [lastPdf, setLastPdf] = useState<{ fileName: string; generatedAt: string } | null>(null);

  const canAnalyze =
    (inputMode === "file" && selectedFile !== null) ||
    (inputMode === "paste" && pastedText.trim().length > 0);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [activeStep]);

  const resetSavedProposal = () => {
    setSavedProposalId(null);
    setProposalSave({ status: "idle" });
    setLastPdf(null);
  };

  const markProposalUnsaved = () => {
    setProposalSave({ status: "idle" });
  };

  const handleFileReady = (file: SelectedFile) => {
    setSelectedFile(file);
    setAnalysis({ status: "idle" });
    setBrief({ status: "idle" });
    setOffer({ status: "idle" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });
    setLastPdf(null);
    markProposalUnsaved();
    resetSavedProposal();
    setActiveStep("source");
  };

  const handleFileCleared = () => {
    setSelectedFile(null);
    setAnalysis({ status: "idle" });
    setBrief({ status: "idle" });
    setOffer({ status: "idle" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });
    setLastPdf(null);
    markProposalUnsaved();
    resetSavedProposal();
    setActiveStep("source");
  };

  const switchMode = (mode: InputMode) => {
    setInputMode(mode);
    setAnalysis({ status: "idle" });
    setBrief({ status: "idle" });
    setOffer({ status: "idle" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });
    setLastPdf(null);
    markProposalUnsaved();
    resetSavedProposal();
    setActiveStep("source");
  };

  const handleAnalyze = async () => {
    setAnalysis({ status: "loading" });
    setBrief({ status: "idle" });
    setOffer({ status: "idle" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });
    resetSavedProposal();

    try {
      if (inputMode === "paste") {
        const text = pastedText.trim();
        if (!text) {
          setAnalysis({ status: "error", message: "La zone de texte est vide." });
          return;
        }
        setAnalysis({
          status: "success",
          text,
          charCount: text.length,
          wordCount: text.split(/\s+/).filter(Boolean).length,
        });
        setActiveStep("analysis");
        return;
      }

      if (!selectedFile) {
        setAnalysis({ status: "error", message: "Aucun fichier sélectionné." });
        return;
      }

      const formData = new FormData();
      formData.append("file", selectedFile.file);

      const response = await fetch("/api/extract-text", {
        method: "POST",
        body: formData,
      });

      const data: ExtractTextResponse = await response.json();

      if (!data.ok) {
        setAnalysis({ status: "error", message: data.error });
        return;
      }

      setAnalysis({
        status: "success",
        filename: data.filename,
        extension: data.extension,
        text: data.text,
        charCount: data.charCount,
        wordCount: data.wordCount,
        warning: data.warning,
      });
      setActiveStep("analysis");
    } catch {
      setAnalysis({
        status: "error",
        message: "Impossible de contacter le serveur. Vérifiez que l'application est démarrée.",
      });
    }
  };

  const handleGenerateBrief = async () => {
    if (analysis.status !== "success") return;
    setBrief({ status: "loading" });
    setOffer({ status: "idle" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });

    try {
      const response = await fetch("/api/analyze-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: analysis.text,
          sourceName: analysis.filename || "Notes de réunion collées",
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        setBrief({ status: "error", message: data.error });
        return;
      }

      setBrief({ status: "success", brief: data.brief, modelUsed: data.modelUsed });
      setActiveStep("brief");
    } catch {
      setBrief({
        status: "error",
        message: "Impossible de contacter le serveur d'analyse IA. Vérifiez que votre application est démarrée.",
      });
    }
  };

  const handleGenerateOffer = async () => {
    if (brief.status !== "success") return;
    setOffer({ status: "loading" });
    setProposalDraft({ status: "idle" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });

    try {
      const response = await fetch("/api/recommend-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: brief.brief,
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        setOffer({ status: "error", message: data.error });
        return;
      }

      setOffer({ status: "success", offer: data.offer, modelUsed: data.modelUsed });
      setActiveStep("offer");
    } catch {
      setOffer({
        status: "error",
        message: "Impossible de contacter le serveur de génération d'offre IA. Vérifiez que votre application est démarrée.",
      });
    }
  };

  const handleGenerateProposalDraft = async () => {
    if (brief.status !== "success" || offer.status !== "success") return;
    setProposalDraft({ status: "loading" });
    setProposalReview({ status: "idle" });
    setProposalExport({ status: "idle" });

    try {
      const response = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: brief.brief,
          offer: offer.offer,
        }),
      });

      const data: GenerateProposalResponse = await response.json();

      if (!data.ok) {
        setProposalDraft({ status: "error", message: data.error });
        return;
      }

      setProposalDraft({ status: "success", proposal: data.proposal, modelUsed: data.modelUsed });
      setActiveStep("proposal");
    } catch {
      setProposalDraft({
        status: "error",
        message: "Impossible de contacter le serveur de rédaction IA. Vérifiez que votre application est démarrée.",
      });
    }
  };

  const handleReviewProposal = async () => {
    if (brief.status !== "success" || offer.status !== "success" || proposalDraft.status !== "success") return;
    setProposalReview({ status: "loading" });
    setProposalExport({ status: "idle" });
    setLastPdf(null);
    markProposalUnsaved();

    try {
      const response = await fetch("/api/review-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: brief.brief,
          offer: offer.offer,
          proposal: proposalDraft.proposal,
        }),
      });

      const data: ReviewProposalResponse = await response.json();

      if (!data.ok) {
        setProposalReview({ status: "error", message: data.error });
        return;
      }

      setProposalReview({ status: "success", review: data.review, modelUsed: data.modelUsed });
      setActiveStep("review");
    } catch {
      setProposalReview({
        status: "error",
        message: "Impossible de contacter le serveur de contrôle qualité IA. Vérifiez que votre application est démarrée.",
      });
    }
  };

  const getCurrentProposalStatus = (): ProposalStatus => {
    if (lastPdf) return "pdf généré";
    if (proposalReview.status === "success") {
      return proposalReview.review.decision === "valider" && !reviewRequiresCorrection(proposalReview.review)
        ? "contrôle validé"
        : "contrôle à corriger";
    }
    if (proposalDraft.status === "success") return "proposition générée";
    if (offer.status === "success") return "offre générée";
    if (brief.status === "success") return "brief généré";
    return "brouillon";
  };

  const handleSaveProposal = async (
    statusOverride?: ProposalStatus,
    pdfOverride?: { fileName: string; generatedAt: string }
  ) => {
    if (analysis.status !== "success" || brief.status !== "success") {
      setProposalSave({
        status: "error",
        message: "Générez au moins le brief commercial avant de sauvegarder la proposition.",
      });
      return null;
    }

    const currentProposal = proposalDraft.status === "success" ? proposalDraft.proposal : null;
    const currentOffer = offer.status === "success" ? offer.offer : null;
    const currentReview = proposalReview.status === "success" ? proposalReview.review : null;
    const pdfData = pdfOverride || lastPdf;
    const companyName = currentProposal?.destinataire.entreprise || brief.brief.prospect.entreprise || "Non précisé";
    const prospectName = currentProposal?.destinataire.nom || brief.brief.prospect.nom || "Non précisé";
    const sector = currentProposal?.destinataire.secteur || brief.brief.prospect.secteur || "Non précisé";
    const title = currentProposal?.titre_document || `Proposition commerciale ${companyName}`;

    setProposalSave({ status: "loading" });

    try {
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: savedProposalId || undefined,
          title,
          prospectName,
          companyName,
          sector,
          sourceName: analysis.filename || "Notes de réunion collées",
          status: statusOverride || getCurrentProposalStatus(),
          rawText: analysis.text,
          brief: brief.brief,
          offer: currentOffer,
          proposal: currentProposal,
          review: currentReview,
          pdfFileName: pdfData?.fileName || null,
          pdfGeneratedAt: pdfData?.generatedAt || null,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || "La sauvegarde a échoué.");
      }

      setSavedProposalId(data.id);
      setProposalSave({ status: "success", message: data.message || "proposition sauvegardée avec succès" });
      return data.id as string;
    } catch (err) {
      setProposalSave({
        status: "error",
        message: err instanceof Error ? err.message : "La sauvegarde a échoué.",
      });
      return null;
    }
  };

  const handleExportPdf = async () => {
    if (brief.status !== "success" || offer.status !== "success" || proposalDraft.status !== "success" || proposalReview.status !== "success") {
      setProposalExport({ status: "error", message: "Le contrôle qualité doit être validé avant export PDF." });
      return;
    }

    if (proposalReview.review.decision !== "valider" || reviewRequiresCorrection(proposalReview.review)) {
      setProposalExport({ status: "error", message: "La proposition doit être corrigée avant export PDF." });
      return;
    }

    setProposalExport({ status: "loading" });

    try {
      const response = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: brief.brief,
          offer: offer.offer,
          proposal: proposalDraft.proposal,
          review: proposalReview.review,
        }),
      });

      if (!response.ok) {
        let message = "La génération PDF a échoué.";
        try {
          const data = await response.json();
          if (typeof data.error === "string") message = data.error;
        } catch {
          message = `La génération PDF a échoué (HTTP ${response.status}).`;
        }
        setProposalExport({ status: "error", message });
        return;
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] || "proposition-commerciale.pdf";
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);

      const generatedAt = new Date().toISOString();
      const pdfData = { fileName: filename, generatedAt };
      setLastPdf(pdfData);
      setProposalExport({ status: "success", fileName: filename });
      await handleSaveProposal("pdf généré", pdfData);
    } catch {
      setProposalExport({
        status: "error",
        message: "Impossible de contacter le serveur d'export PDF. Vérifiez que votre application est démarrée.",
      });
    }
  };

  const analysisSuccess = analysis.status === "success" ? analysis : null;
  const briefSuccess = brief.status === "success" ? brief : null;
  const offerSuccess = offer.status === "success" ? offer : null;
  const proposalDraftSuccess = proposalDraft.status === "success" ? proposalDraft : null;
  const proposalReviewSuccess = proposalReview.status === "success" ? proposalReview : null;
  const canExportPdf = Boolean(proposalReviewSuccess && proposalReviewSuccess.review.decision === "valider" && !reviewRequiresCorrection(proposalReviewSuccess.review));
  const exportDisabledReason = canExportPdf ? undefined : "La proposition doit être corrigée avant export PDF.";
  const canSaveProposal = analysis.status === "success" && brief.status === "success";
  const currentSaveStatus = getCurrentProposalStatus();
  const workflowSteps: Array<{ key: WorkflowStep; label: string; available: boolean; complete: boolean }> = [
    { key: "source", label: "Source", available: true, complete: analysis.status === "success" },
    { key: "analysis", label: "Extraction", available: analysis.status === "success", complete: brief.status === "success" },
    { key: "brief", label: "Brief", available: brief.status === "success", complete: offer.status === "success" },
    { key: "offer", label: "Offre", available: offer.status === "success", complete: proposalDraft.status === "success" },
    { key: "proposal", label: "Proposition", available: proposalDraft.status === "success", complete: proposalReview.status === "success" },
    { key: "review", label: "Validation", available: proposalReview.status === "success", complete: Boolean(lastPdf) },
  ];
  const activeStepIndex = workflowSteps.findIndex((step) => step.key === activeStep);
  const previousWorkflowStep = activeStepIndex > 0 ? workflowSteps[activeStepIndex - 1] : undefined;

  const handlePreviousStep = () => {
    if (previousWorkflowStep?.available) {
      setActiveStep(previousWorkflowStep.key);
    }
  };

  return (
    <>
      {/* ── Topbar Minimaliste Responsive ── */}
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link 
            href="/" 
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 transition-all flex-shrink-0 min-h-[36px] shadow-sm" 
            aria-label="Retour"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg xl:text-xl font-bold text-neutral-950 tracking-tight truncate">
              Nouvelle proposition
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--color-navy-light)] text-[var(--color-navy)] border border-[var(--color-navy-border)]">Brouillon IA</span>
        </div>
      </header>

      {/* ── Page Workspace Minimaliste ── */}
      <div className="w-full p-6 sm:p-8 lg:p-10 max-w-[1280px] mx-auto space-y-8">

        {/* ── En-tête de section ── */}
        <div className="anim-fade-up surface p-5 sm:p-6 lg:p-7 xl:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[var(--color-navy)] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <UploadCloud size={24} className="sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg sm:text-xl md:text-2xl xl:text-3xl font-bold text-slate-950 tracking-tight break-words">
                Import du document et recommandation commerciale
              </h2>
              <p className="text-xs sm:text-sm xl:text-base text-slate-600 mt-1.5 max-w-[780px] leading-relaxed break-words">
                Déposez vos notes prospect ou collez un compte rendu. L&apos;IA structure le brief, identifie les enjeux et prépare trois options tarifaires en FCFA.
              </p>
            </div>
          </div>
        </div>

        <div className="surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handlePreviousStep}
              disabled={!previousWorkflowStep?.available}
              className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all sm:w-auto ${
                previousWorkflowStep?.available
                  ? "border-slate-200 bg-white text-slate-800 hover:border-[var(--color-navy-border)] hover:bg-slate-50"
                  : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400"
              }`}
            >
              <ArrowLeft size={14} />
              <span>Étape précédente</span>
            </button>

            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Étape {activeStepIndex + 1} sur {workflowSteps.length}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {workflowSteps.map((step, index) => (
              <button
                key={step.key}
                type="button"
                onClick={() => step.available && setActiveStep(step.key)}
                disabled={!step.available}
                className={`flex min-h-[52px] items-center gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
                  activeStep === step.key
                    ? "border-[var(--color-navy)] bg-[var(--color-navy)] text-white shadow-sm"
                    : step.available
                    ? "border-slate-200 bg-white text-slate-800 hover:border-[var(--color-navy-border)] hover:bg-slate-50"
                    : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400"
                }`}
              >
                <span
                  className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-black ${
                    activeStep === step.key
                      ? "bg-white text-[var(--color-navy)]"
                      : step.complete
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {step.complete ? <CheckCircle2 size={14} /> : index + 1}
                </span>
                <span className="min-w-0 text-xs font-bold uppercase tracking-wider">{step.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div key={activeStep} className="proposal-step-page space-y-8">

        {/* ── Carte 1 : Source du document (Étape 1) ── */}
        {activeStep === "source" && (
        <div className="surface overflow-hidden min-w-0">
          {/* En-tête / Onglets Responsive */}
          <div className="p-4 sm:p-5 lg:p-6 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="text-xs sm:text-sm xl:text-base font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[var(--color-navy)] text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">1</span>
              <span className="truncate">Source de données</span>
            </div>
            
            {/* Onglets Tactiles */}
            <div className="flex gap-1.5 p-1 bg-white rounded-lg border border-slate-200 shadow-sm w-full sm:w-fit">
              {(["file", "paste"] as const).map((mode) => (
                <button
                  key={mode}
                  id={`tab-${mode}`}
                  onClick={() => switchMode(mode)}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-[13px] font-bold cursor-pointer border-none transition-all duration-180 min-h-[40px] sm:min-h-[36px] ${
                    inputMode === mode
                      ? "bg-[var(--color-navy)] text-white shadow-sm"
                      : "bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {mode === "file" ? (
                    <>
                      <FolderUp size={15} className="flex-shrink-0" />
                      <span>Importer un fichier</span>
                    </>
                  ) : (
                    <>
                      <PenTool size={15} className="flex-shrink-0" />
                      <span>Coller mes notes</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Corps de carte */}
          <div className="p-4 sm:p-6 lg:p-7 xl:p-8 flex flex-col gap-5 sm:gap-6 bg-white min-w-0">
            {/* Mode fichier */}
            {inputMode === "file" && (
              <FileDropzone onFileReady={handleFileReady} onFileCleared={handleFileCleared} />
            )}

            {/* Mode texte collé */}
            {inputMode === "paste" && (
              <div className="flex flex-col gap-3 min-w-0">
                <div className="flex justify-between items-baseline flex-wrap gap-2">
                  <label htmlFor="paste-textarea" className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileText size={16} className="text-[var(--color-navy)] flex-shrink-0" />
                    <span>Saisissez ou collez vos notes brutes de réunion</span>
                  </label>
                  <span className="text-[11px] sm:text-xs text-gray-500 font-semibold px-2.5 py-1 bg-white rounded-full border border-black/[0.06]">
                    {pastedText.length > 0 ? `${pastedText.length.toLocaleString("fr-FR")} car. · ${pastedText.split(/\s+/).filter(Boolean).length} mots` : "Zone vide"}
                  </span>
                </div>
                <textarea
                  id="paste-textarea"
                  className="form-textarea w-full min-h-[220px] sm:min-h-[240px] xl:min-h-[280px] text-xs sm:text-sm xl:text-base leading-relaxed bg-white p-4 shadow-sm"
                  value={pastedText}
                  onChange={(e) => { setPastedText(e.target.value); setAnalysis({ status: "idle" }); setBrief({ status: "idle" }); setOffer({ status: "idle" }); setProposalDraft({ status: "idle" }); setProposalReview({ status: "idle" }); setProposalExport({ status: "idle" }); resetSavedProposal(); }}
                  placeholder="Ex : Prospect basé à Cocody, budget envisagé entre 3 et 5 millions FCFA. Objectif : refonte du site web et stratégie d'acquisition sur 3 mois. Interlocuteur principal : M. Koné (Directeur Général)..."
                  rows={10}
                />
              </div>
            )}

            {/* Barre d'action Responsive */}
            <div className="pt-4 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <AnalysisStatusLine analysis={analysis} selectedFile={selectedFile} inputMode={inputMode} pastedText={pastedText} canAnalyze={canAnalyze} />
              <button
                id="btn-analyze"
                onClick={handleAnalyze}
                disabled={!canAnalyze || analysis.status === "loading"}
                className={`btn w-full sm:w-auto justify-center px-7 shadow-md flex-shrink-0 min-h-[44px] ${
                  canAnalyze && analysis.status !== "loading"
                    ? "btn-black"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none border-transparent"
                }`}
              >
                {analysis.status === "loading" ? (
                  <>
                    <Spinner />
                    <span>Extraction en cours…</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} style={{ color: "var(--color-gold)" }} />
                    <span>Analyser le document</span>
                  </>
                )}
              </button>
            </div>

            {/* Message d'erreur */}
            {analysis.status === "error" && (
              <div
                id="analysis-error"
                role="alert"
                className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-sm text-[#c0392b]"
              >
                <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-red-600" />
                <span className="font-semibold break-words flex-1">{analysis.message}</span>
              </div>
            )}
          </div>
        </div>
        )}

        {/* ── Carte 2 : Synthèse & Extraction (Étape 2) Responsive ── */}
        {activeStep === "analysis" && analysisSuccess && (
          <div className="surface overflow-hidden border border-emerald-200 bg-white min-w-0">

            {/* En-tête extraction */}
            <div className="p-4 sm:p-5 lg:p-6 bg-emerald-50/70 border-b border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <CheckCircle2 size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm sm:text-base font-bold text-slate-950 truncate">
                    Texte extrait avec succès
                  </div>
                  <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                    {analysisSuccess.filename || "Notes de réunion collées"}
                  </div>
                </div>
              </div>

              {/* Métriques Responsive */}
              <div className="flex items-center justify-between sm:justify-end gap-5 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-black/[0.06] flex-wrap">
                <Metric label="Caractères" value={analysisSuccess.charCount.toLocaleString("fr-FR")} />
                <Metric label="Mots" value={analysisSuccess.wordCount.toLocaleString("fr-FR")} />
                {analysisSuccess.extension ? (
                  <Metric label="Format" value={`.${analysisSuccess.extension.toUpperCase()}`} />
                ) : (
                  <Metric label="Source" value="Texte collé" />
                )}
              </div>
            </div>

            {/* Avertissement */}
            {analysisSuccess.warning && (
              <div className="p-3.5 bg-amber-500/10 border-b border-amber-500/20 text-xs sm:text-[13px] text-amber-900 flex gap-2.5 items-start">
                <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-amber-600" />
                <span className="font-semibold break-words flex-1">{analysisSuccess.warning}</span>
              </div>
            )}

            {/* Prévisualisation avec défilement propre */}
            <div className="p-4 sm:p-5 lg:p-6 bg-white min-w-0">
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">
                  Contenu brut extrait (Prévisualisation)
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  {analysisSuccess.text.length > 3000 ? "Tronqué à 3 000 car." : `${analysisSuccess.text.length.toLocaleString("fr-FR")} car.`}
                </span>
              </div>
              <pre
                id="raw-content-preview"
                className="p-3.5 sm:p-4 bg-slate-900/95 text-slate-100 rounded-xl font-mono text-xs leading-relaxed whitespace-pre-wrap break-words max-h-[260px] sm:max-h-[300px] xl:max-h-[360px] overflow-y-auto overflow-x-auto border border-slate-800 shadow-inner w-full"
              >
                {analysisSuccess.text.length > 3000
                  ? analysisSuccess.text.slice(0, 3000) + "\n\n[… tronqué à 3 000 caractères pour la lecture]"
                  : analysisSuccess.text}
              </pre>
            </div>
          </div>
        )}

        {/* ── Section Génération du Brief Commercial IA Responsive ── */}
        {activeStep === "analysis" && analysisSuccess && !briefSuccess && (
          <div className="glass text-white p-5 sm:p-7 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6 min-w-0">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                <BrainCircuit size={14} />
                <span>Étape 2 : Analyse Stratégique par l&apos;IA</span>
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-white tracking-tight break-words">
                Générer le Brief Commercial Structuré
              </h3>
              <p className="text-xs sm:text-sm xl:text-base text-slate-300 max-w-[640px] leading-relaxed break-words">
                L&apos;IA va analyser ce contenu pour extraire le budget en FCFA, évaluer la maturité digitale, identifier les risques et recommander un positionnement commercial sur mesure.
              </p>
            </div>
            <button
              id="btn-generate-brief"
              onClick={handleGenerateBrief}
              disabled={brief.status === "loading"}
              className={`btn w-full sm:w-auto justify-center py-3.5 px-8 font-bold shadow-lg flex-shrink-0 min-h-[48px] ${
                brief.status === "loading"
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed border-transparent shadow-none"
                  : "bg-white text-[var(--color-navy)] hover:bg-slate-100 border border-white"
              }`}
            >
              {brief.status === "loading" ? (
                <>
                  <Spinner />
                  <span>Analyse IA en cours…</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} className="text-[var(--color-navy)]" />
                  <span>Générer le brief stratégique</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* ── Erreur Brief IA ── */}
        {activeStep === "analysis" && brief.status === "error" && (
          <div
            id="brief-error"
            role="alert"
            className="flex items-start gap-3.5 p-5 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-[#c0392b] shadow-sm"
          >
            <AlertTriangle size={20} className="flex-shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 break-words">
              <strong className="block font-bold mb-1">Échec de l&apos;analyse commerciale :</strong>
              <span>{brief.message}</span>
            </div>
          </div>
        )}

        {/* ── Carte 3 : Brief Commercial Structuré (Étape 3) Responsive ── */}
        {activeStep === "brief" && briefSuccess && (
          <div className="space-y-6 pt-2 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 surface p-4 sm:p-5 lg:p-6">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-navy-light)] text-[var(--color-navy)] flex items-center justify-center flex-shrink-0">
                  <BarChart3 size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl xl:text-2xl font-bold text-slate-950 tracking-tight truncate">
                    Brief Commercial Structuré
                  </h3>
                  <div className="text-xs sm:text-[13px] text-gray-500 font-medium truncate">
                    Analyse générée par IA Évoluée ({briefSuccess.modelUsed})
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleGenerateBrief}
                className="btn btn-ghost btn-sm text-xs px-4 w-full sm:w-auto justify-center min-h-[40px]"
              >
                <RefreshCw size={14} />
                <span>Régénérer l&apos;analyse</span>
              </button>
            </div>
            
            <CommercialBriefView brief={briefSuccess.brief} modelUsed={briefSuccess.modelUsed} />
          </div>
        )}

        {/* ── Section Génération de la Recommandation Commerciale IA (Étape 4) ── */}
        {activeStep === "brief" && briefSuccess && !offerSuccess && (
          <div className="glass text-white p-5 sm:p-7 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6 min-w-0 mt-6">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                <Award size={14} />
                <span>Étape 3 : Conception de l&apos;Offre Commerciale</span>
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-white tracking-tight break-words">
                Générer la Recommandation & les 3 Options Tarifaires (FCFA)
              </h3>
              <p className="text-xs sm:text-sm xl:text-base text-slate-200 max-w-[660px] leading-relaxed break-words">
                L&apos;IA va concevoir l&apos;offre recommandée, formuler une promesse sécurisée (sans garantie illusoire de CA/ROAS), définir les livrables et construire exactement 3 options tarifaires progressives en Francs CFA.
              </p>
            </div>
            <button
              id="btn-generate-offer"
              onClick={handleGenerateOffer}
              disabled={offer.status === "loading"}
              className={`btn w-full sm:w-auto justify-center py-4 px-8 font-extrabold shadow-xl flex-shrink-0 min-h-[52px] text-base ${
                offer.status === "loading"
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed border-transparent shadow-none"
                  : "bg-white text-[var(--color-navy)] hover:bg-slate-100 border border-white"
              }`}
            >
              {offer.status === "loading" ? (
                <>
                  <Spinner />
                  <span>Construction de l&apos;offre commerciale…</span>
                </>
              ) : (
                <>
                  <Sparkles size={20} className="text-[var(--color-navy)]" />
                  <span>Générer l&apos;offre recommandée</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* ── Erreur Offre IA ── */}
        {activeStep === "brief" && offer.status === "error" && (
          <div
            id="offer-error"
            role="alert"
            className="flex items-start gap-3.5 p-5 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-[#c0392b] shadow-sm mt-4"
          >
            <AlertTriangle size={20} className="flex-shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 break-words">
              <strong className="block font-bold mb-1">Échec de la génération de l&apos;offre :</strong>
              <span>{offer.message}</span>
            </div>
          </div>
        )}

        {/* ── Carte 4 : Recommandation Commerciale Structurée (Étape 4) Responsive ── */}
        {activeStep === "offer" && offerSuccess && (
          <div className="space-y-6 pt-6 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 surface p-4 sm:p-5 lg:p-6 border border-[var(--color-navy-border)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-navy)] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Award size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl xl:text-2xl font-bold text-slate-950 tracking-tight truncate">
                    Recommandation Commerciale & Options (FCFA)
                  </h3>
                  <div className="text-xs sm:text-[13px] text-gray-500 font-medium truncate">
                    Offre générée par IA Évoluée ({offerSuccess.modelUsed})
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleGenerateOffer}
                className="btn btn-ghost btn-sm text-xs px-4 w-full sm:w-auto justify-center min-h-[40px]"
              >
                <RefreshCw size={14} />
                <span>Régénérer l&apos;offre</span>
              </button>
            </div>
            
            <CommercialOfferView offer={offerSuccess.offer} modelUsed={offerSuccess.modelUsed} />
          </div>
        )}

        {/* ── Action de rédaction de la proposition complète ── */}
        {activeStep === "offer" && offerSuccess && !proposalDraftSuccess && (
          <div className="surface p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mt-6">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-navy)]">
                <CheckCircle2 size={15} />
                <span>Brief et offre validés</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                Rédiger la proposition commerciale complète
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-[680px] leading-relaxed">
                L&apos;IA va transformer le brief et l&apos;offre en document complet, éditable et prêt pour une relecture commerciale avant export PDF.
              </p>
            </div>

            <button
              id="btn-generate-proposal-draft"
              onClick={handleGenerateProposalDraft}
              disabled={proposalDraft.status === "loading"}
              className={`btn w-full sm:w-auto justify-center px-6 py-3 min-h-[46px] ${
                proposalDraft.status === "loading"
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed border-transparent shadow-none"
                  : "btn-black"
              }`}
            >
              {proposalDraft.status === "loading" ? (
                <>
                  <Spinner />
                  <span>Rédaction de la proposition commerciale…</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Rédiger la proposition commerciale</span>
                </>
              )}
            </button>
          </div>
        )}

        {activeStep === "offer" && proposalDraft.status === "error" && (
          <div
            id="proposal-draft-error"
            role="alert"
            className="flex items-start gap-3.5 p-5 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-[#c0392b] shadow-sm mt-4"
          >
            <AlertTriangle size={20} className="flex-shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 break-words">
              <strong className="block font-bold mb-1">Échec de la rédaction de la proposition :</strong>
              <span>{proposalDraft.message}</span>
            </div>
          </div>
        )}

        {activeStep === "proposal" && proposalDraftSuccess && (
          <div className="space-y-6 pt-8">
            <ProposalPreview
              proposal={proposalDraftSuccess.proposal}
              modelUsed={proposalDraftSuccess.modelUsed}
              onChange={(proposal) => {
                setProposalDraft({
                  status: "success",
                  proposal,
                  modelUsed: proposalDraftSuccess.modelUsed,
                });
                setProposalReview({ status: "idle" });
                setProposalExport({ status: "idle" });
                setLastPdf(null);
                markProposalUnsaved();
              }}
            />

            <div className="space-y-4 pt-6 pb-4 border-t border-slate-200">
              {proposalReview.status !== "success" && (
                <div className="surface p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border border-[var(--color-navy-border)]">
                  <div className="min-w-0 space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-navy)]">
                      <ShieldCheck size={15} />
                      <span>Étape 5 : contrôle qualité</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                      Relire la proposition avant export PDF
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-[720px] leading-relaxed">
                      Le contrôle vérifie les promesses risquées, les prix en FCFA, la séparation du budget publicitaire et le niveau de personnalisation par rapport au brief.
                    </p>
                  </div>

                  <button
                    id="btn-quality-control"
                    onClick={handleReviewProposal}
                    disabled={proposalReview.status === "loading"}
                    className={`btn w-full lg:w-auto justify-center px-6 py-3 min-h-[46px] ${
                      proposalReview.status === "loading"
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed border-transparent shadow-none"
                        : "btn-black"
                    }`}
                  >
                    {proposalReview.status === "loading" ? (
                      <>
                        <Spinner />
                        <span>contrôle qualité en cours…</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Lancer le contrôle qualité</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {proposalReview.status === "error" && (
                <div
                  id="proposal-review-error"
                  role="alert"
                  className="flex items-start gap-3.5 p-5 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-[#c0392b] shadow-sm"
                >
                  <AlertTriangle size={20} className="flex-shrink-0 mt-0.5 text-red-600" />
                  <div className="flex-1 break-words">
                    <strong className="block font-bold mb-1">Échec du contrôle qualité :</strong>
                    <span>{proposalReview.message}</span>
                  </div>
                </div>
              )}

              <div className="pb-16">
                <span className="text-xs sm:text-sm text-emerald-700 font-bold flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
                  <span>Proposition complète générée. Vous pouvez éditer chaque section avant la suite.</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {activeStep === "review" && proposalReviewSuccess && (
          <div className="space-y-6 pt-6">
            <ProposalQualityReview
              review={proposalReviewSuccess.review}
              modelUsed={proposalReviewSuccess.modelUsed}
              onContinueToPdf={() => {
                document.getElementById("proposal-export-final")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />

            <div id="proposal-export-final" className="scroll-mt-24">
              <ProposalExportActions
                canExport={canExportPdf}
                disabledReason={exportDisabledReason}
                status={proposalExport.status}
                errorMessage={proposalExport.status === "error" ? proposalExport.message : undefined}
                fileName={proposalExport.status === "success" ? proposalExport.fileName : lastPdf?.fileName}
                onExport={handleExportPdf}
              />
            </div>
          </div>
        )}

        {briefSuccess && activeStep !== "source" && activeStep !== "analysis" && (
          <section className="surface p-5 sm:p-6 lg:p-7 border border-[var(--color-navy-border)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="min-w-0 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-gold)]">
                  <Save size={15} />
                  <span>Sauvegarde locale</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                  Sauvegarder la proposition
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-[720px] leading-relaxed">
                  Enregistre le dossier dans SQLite avec le statut actuel : <span className="font-bold text-[var(--color-navy)]">{currentSaveStatus}</span>.
                </p>
              </div>

              <button
                id="btn-save-proposal"
                type="button"
                onClick={() => void handleSaveProposal()}
                disabled={!canSaveProposal || proposalSave.status === "loading"}
                className={`btn w-full lg:w-auto justify-center px-6 py-3 min-h-[46px] ${
                  canSaveProposal && proposalSave.status !== "loading"
                    ? "btn-black"
                    : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 shadow-none"
                }`}
              >
                {proposalSave.status === "loading" ? (
                  <>
                    <Spinner />
                    <span>sauvegarde en cours…</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Sauvegarder la proposition</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4">
              {proposalSave.status === "success" && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <span className="font-bold">{proposalSave.message}</span>
                  {savedProposalId && (
                    <Link href={`/proposals/${savedProposalId}`} className="btn btn-ghost btn-sm bg-white">
                      <span>Voir dans l&apos;historique</span>
                    </Link>
                  )}
                </div>
              )}

              {proposalSave.status === "error" && (
                <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" />
                  <span className="font-semibold">{proposalSave.message}</span>
                </div>
              )}

              {proposalSave.status === "idle" && (
                <div className="text-xs sm:text-sm text-slate-500 font-semibold">
                  La sauvegarde est locale et ne bloque pas la génération si elle échoue.
                </div>
              )}
            </div>
          </section>
        )}

        </div>
      </div>
    </>
  );
}

// ── Sous-composants utilitaires ───────────────────────────────────────────────

function AnalysisStatusLine({
  analysis, selectedFile, inputMode, pastedText, canAnalyze
}: {
  analysis: AnalysisState;
  selectedFile: SelectedFile | null;
  inputMode: InputMode;
  pastedText: string;
  canAnalyze: boolean;
}) {
  if (analysis.status === "loading") return (
    <span className="text-xs sm:text-[13.5px] text-[#0f1f3d] font-bold inline-flex items-center gap-2">
      <Spinner />
      <span>Extraction et lecture en cours…</span>
    </span>
  );
  if (analysis.status === "success") return (
    <span className="text-xs sm:text-[13.5px] text-emerald-700 font-bold inline-flex items-center gap-2">
      <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
      <span>Fichier prêt ({analysis.charCount.toLocaleString("fr-FR")} caractères)</span>
    </span>
  );
  if (!canAnalyze) return (
    <span className="text-xs sm:text-[13px] text-gray-500 font-medium">
      Veuillez sélectionner un document ou coller du texte pour continuer
    </span>
  );
  if (inputMode === "file" && selectedFile) return (
    <span className="text-xs sm:text-[13.5px] text-gray-700 truncate min-w-0">
      Sélection : <strong className="text-[#0f172a]">{selectedFile.name}</strong> ({formatFileSize(selectedFile.file.size)})
    </span>
  );
  if (inputMode === "paste") return (
    <span className="text-xs sm:text-[13.5px] text-gray-700">
      <strong className="text-[#0f172a]">{pastedText.split(/\s+/).filter(Boolean).length} mots</strong> prêts pour l&apos;analyse
    </span>
  );
  return null;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center sm:text-right min-w-0">
      <div className="text-sm sm:text-base xl:text-lg font-extrabold text-[#0f172a] tracking-tight truncate">{value}</div>
      <div className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mt-0.5">{label}</div>
    </div>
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
