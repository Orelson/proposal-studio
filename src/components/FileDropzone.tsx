"use client";

import { useRef, useState, useCallback, DragEvent, ChangeEvent } from "react";
import {
  ACCEPTED_FILE_TYPES,
  ACCEPT_ATTRIBUTE,
  validateFile,
  formatFileSize,
  getFileTypeMeta,
  readFileAsText,
  type FileValidationResult,
} from "@/lib/file-utils";
import { 
  UploadCloud, 
  FolderOpen, 
  FileText, 
  FileCode, 
  File as FileIcon, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  HelpCircle 
} from "lucide-react";

// ── Types ───────────────────────────────────────────────────────────────────

export interface SelectedFile {
  file: File;
  name: string;
  size: string;
  icon: "txt" | "md" | "pdf" | "docx" | "file";
  label: string;
  textContent: string | null;
}

interface FileDropzoneProps {
  onFileReady: (selected: SelectedFile) => void;
  onFileCleared: () => void;
}

// ── Rendu icône par format ──────────────────────────────────────────────────

function renderFileIcon(type: "txt" | "md" | "pdf" | "docx" | "file", size = 22) {
  switch (type) {
    case "txt":
      return <FileText size={size} className="text-[var(--color-navy)] flex-shrink-0" />;
    case "md":
      return <FileCode size={size} className="text-[var(--color-gold)] flex-shrink-0" />;
    case "pdf":
      return <FileIcon size={size} className="text-red-700 flex-shrink-0" />;
    case "docx":
      return <FileIcon size={size} className="text-[var(--color-navy)] flex-shrink-0" />;
    default:
      return <FileIcon size={size} className="text-gray-600 flex-shrink-0" />;
  }
}

// ── Composant principal ─────────────────────────────────────────────────────

export default function FileDropzone({ onFileReady, onFileCleared }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedFile | null>(null);
  const [loading, setLoading] = useState(false);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setLoading(true);

    const result: FileValidationResult = validateFile(file);

    if (!result.valid) {
      setError(result.error ?? "Fichier invalide.");
      setSelected(null);
      onFileCleared();
      setLoading(false);
      return;
    }

    const { icon, label } = getFileTypeMeta(file);

    let textContent: string | null = null;
    try {
      textContent = await readFileAsText(file);
    } catch {
      // PDF/DOCX lisisbles côté serveur
    }

    const selectedFile: SelectedFile = {
      file,
      name: file.name,
      size: formatFileSize(file.size),
      icon,
      label,
      textContent,
    };

    setSelected(selectedFile);
    onFileReady(selectedFile);
    setLoading(false);
  }, [onFileReady, onFileCleared]);

  const clearFile = () => {
    setSelected(null);
    setError(null);
    onFileCleared();
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4 w-full min-w-0">

      {/* ── Zone principale de drop Responsive (4 breakpoints : <640, 640-1024, >1024, >1280) ── */}
      <div
        id="file-dropzone"
        role="button"
        tabIndex={0}
        aria-label="Zone de glisser-déposer un fichier"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => !selected && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !selected && inputRef.current?.click()}
        className="min-h-[180px] sm:min-h-[220px] lg:min-h-[240px] xl:min-h-[260px] rounded-xl flex flex-col items-center justify-center gap-3.5 sm:gap-4 p-4 sm:p-6 lg:p-7 xl:p-8 transition-all duration-200 relative outline-none w-full min-w-0"
        style={{
          border: `2px dashed ${
            dragging
              ? "var(--color-navy)"
              : error
              ? "#ef4444"
              : selected
              ? "var(--color-navy)"
              : "rgba(15, 23, 42, 0.16)"
          }`,
          background: dragging
            ? "var(--color-navy-light)"
            : error
            ? "rgba(239, 68, 68, 0.04)"
            : selected
            ? "var(--color-navy-light)"
            : "rgba(255, 255, 255, 0.6)",
          backdropFilter: "blur(12px)",
          cursor: selected ? "default" : "pointer",
          boxShadow: dragging ? "0 12px 28px rgba(23,52,95,0.12)" : "inset 0 1px 2px rgba(15,23,42,0.03)",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          onChange={handleInputChange}
          className="hidden"
          aria-hidden="true"
        />

        {loading ? (
          <div className="flex flex-col items-center gap-3 text-center p-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-3 border-black/10 border-t-[var(--color-navy)] animate-spin" />
            <span className="text-xs sm:text-[13.5px] text-gray-700 font-semibold break-words">Analyse et lecture du fichier…</span>
          </div>
        ) : selected ? (
          <SelectedFileView selected={selected} onClear={clearFile} />
        ) : (
          <DefaultDropzoneContent dragging={dragging} />
        )}
      </div>

      {/* Message d'erreur */}
      {error && (
        <div
          role="alert"
          id="dropzone-error"
          className="flex items-start gap-3 p-3.5 sm:p-4 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-[13.5px] text-[#c0392b]"
        >
          <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-red-600" />
          <span className="font-semibold break-words flex-1">{error}</span>
        </div>
      )}

      {/* Types acceptés Responsive */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold tracking-wider uppercase">
          Formats autorisés :
        </span>
        {ACCEPTED_FILE_TYPES.map((type) => (
          <span
            key={type.extension}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-white border border-slate-200 rounded-full text-[11px] sm:text-xs font-semibold text-slate-700 shadow-sm"
          >
            {renderFileIcon(type.icon, 14)}
            <span className="font-mono font-bold text-slate-950">{type.extension}</span>
            <span className="text-gray-400 font-normal hidden sm:inline">— {type.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Sous-composants ─────────────────────────────────────────────────────────

function DefaultDropzoneContent({ dragging }: { dragging: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 sm:gap-3.5 text-center p-2 min-w-0 w-full">
      <div
        className="w-12 h-12 sm:w-14 sm:h-14 xl:w-16 xl:h-16 rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm flex-shrink-0"
        style={{
          background: dragging ? "var(--color-navy-light)" : "rgba(15,31,61,0.05)",
          border: `1px solid ${dragging ? "var(--color-navy-border)" : "rgba(15,31,61,0.12)"}`,
          color: dragging ? "var(--color-navy)" : "#475569",
        }}
      >
        {dragging ? <FolderOpen size={28} className="xl:w-8 xl:h-8" /> : <UploadCloud size={28} className="xl:w-8 xl:h-8" />}
      </div>

      <div className="min-w-0 max-w-full">
        <div className="text-sm sm:text-base xl:text-lg font-bold text-slate-950 break-words">
          {dragging ? "Relâchez le document ici" : "Glissez-déposez vos notes ou documents"}
        </div>
        {!dragging && (
          <div className="text-xs sm:text-[13.5px] text-gray-600 mt-1 break-words">
            ou{" "}
            <span className="text-[var(--color-navy)] font-bold underline underline-offset-4">
              cliquez pour parcourir sur votre appareil
            </span>
          </div>
        )}
      </div>

      {!dragging && (
        <span className="text-[11px] sm:text-xs text-gray-400 font-medium break-words">
          Max : 10 Mo · Formats : .txt, .md, .pdf, .docx
        </span>
      )}
    </div>
  );
}

function SelectedFileView({
  selected,
  onClear,
}: {
  selected: SelectedFile;
  onClear: () => void;
}) {
  return (
    <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-2 min-w-0">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[var(--color-navy-light)] border border-[var(--color-navy-border)] flex items-center justify-center flex-shrink-0">
          {renderFileIcon(selected.icon, 26)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-sm sm:text-base font-bold text-slate-950 truncate">
            {selected.name}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs text-gray-600 font-semibold">{selected.label}</span>
            <span className="text-xs text-gray-300">·</span>
            <span className="text-xs text-gray-500 font-mono font-semibold">{selected.size}</span>
          </div>
          {selected.textContent !== null ? (
            <div className="mt-1.5 text-[11px] sm:text-xs text-emerald-700 font-bold flex items-center gap-1.5">
              <CheckCircle2 size={13} className="flex-shrink-0" />
              <span>Contenu lisible côté client</span>
            </div>
          ) : (
            <div className="mt-1.5 text-[11px] sm:text-xs text-gray-500 flex items-center gap-1.5">
              <HelpCircle size={13} className="flex-shrink-0" />
              <span>Extraction côté serveur requise</span>
            </div>
          )}
        </div>
      </div>

      <button
        id="dropzone-clear-btn"
        onClick={(e) => { e.stopPropagation(); onClear(); }}
        aria-label="Supprimer le fichier sélectionné"
        className="self-end sm:self-center w-10 h-10 rounded-full bg-black/5 hover:bg-red-500/10 border border-black/10 hover:border-red-500/30 flex items-center justify-center text-gray-600 hover:text-[#c0392b] transition-all duration-150 flex-shrink-0 min-h-[40px]"
      >
        <X size={18} />
      </button>
    </div>
  );
}
