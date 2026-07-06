"use client";

import { FileText } from "lucide-react";

interface EditableProposalSectionProps {
  index: number;
  title: string;
  content: string;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
}

export default function EditableProposalSection({
  index,
  title,
  content,
  onTitleChange,
  onContentChange,
}: EditableProposalSectionProps) {
  return (
    <section className="surface p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-navy-light)] text-[var(--color-navy)] flex items-center justify-center flex-shrink-0">
          <FileText size={16} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Section {index + 1}
          </div>
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            className="w-full border-0 bg-transparent p-0 text-base sm:text-lg font-bold text-slate-950 shadow-none focus:shadow-none focus:outline-none"
            aria-label={`Titre de la section ${index + 1}`}
          />
        </div>
      </div>

      <textarea
        value={content}
        onChange={(event) => onContentChange(event.target.value)}
        className="w-full min-h-[150px] resize-y rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm"
        aria-label={`Contenu de la section ${title}`}
      />
    </section>
  );
}
