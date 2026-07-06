"use client";

import { Mail, PenLine, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import EditableProposalSection from "@/components/EditableProposalSection";
import type { ProposalDraft } from "@/lib/schemas/proposal-draft-schema";

interface ProposalPreviewProps {
  proposal: ProposalDraft;
  modelUsed?: string;
  onChange: (proposal: ProposalDraft) => void;
}

export default function ProposalPreview({ proposal, modelUsed, onChange }: ProposalPreviewProps) {
  const updateProposal = (patch: Partial<ProposalDraft>) => {
    onChange({ ...proposal, ...patch });
  };

  const updateRecipient = (field: keyof ProposalDraft["destinataire"], value: string) => {
    updateProposal({
      destinataire: {
        ...proposal.destinataire,
        [field]: value,
      },
    });
  };

  const updateSection = (index: number, patch: Partial<ProposalDraft["sections"][number]>) => {
    updateProposal({
      sections: proposal.sections.map((section, currentIndex) =>
        currentIndex === index ? { ...section, ...patch } : section
      ),
    });
  };

  const updateOption = (index: number, patch: Partial<ProposalDraft["options_tarifaires"][number]>) => {
    updateProposal({
      options_tarifaires: proposal.options_tarifaires.map((option, currentIndex) =>
        currentIndex === index ? { ...option, ...patch } : option
      ),
    });
  };

  const updateConditions = (patch: Partial<ProposalDraft["conditions"]>) => {
    updateProposal({
      conditions: {
        ...proposal.conditions,
        ...patch,
      },
    });
  };

  const updateEmail = (field: keyof ProposalDraft["email_accompagnement"], value: string) => {
    updateProposal({
      email_accompagnement: {
        ...proposal.email_accompagnement,
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-8 min-w-0">
      <div className="surface overflow-hidden">
        <div className="bg-[var(--color-navy)] text-white p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <Sparkles size={14} />
                <span>Proposition commerciale éditable</span>
              </div>

              <div className="space-y-3">
                <input
                  value={proposal.titre_document}
                  onChange={(event) => updateProposal({ titre_document: event.target.value })}
                  className="w-full border-0 bg-transparent p-0 text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-white shadow-none focus:shadow-none focus:outline-none"
                  aria-label="Titre du document"
                />
                <textarea
                  value={proposal.sous_titre}
                  onChange={(event) => updateProposal({ sous_titre: event.target.value })}
                  className="w-full min-h-[72px] resize-y border border-white/15 bg-white/10 p-3 text-sm sm:text-base leading-relaxed text-slate-100"
                  aria-label="Sous-titre du document"
                />
              </div>
            </div>

            <div className="w-full lg:w-80 rounded-xl bg-white/10 border border-white/15 p-4 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Destinataire
              </div>
              <input
                value={proposal.destinataire.entreprise}
                onChange={(event) => updateRecipient("entreprise", event.target.value)}
                className="w-full border-white/15 bg-white/95 px-3 py-2 text-sm font-bold text-slate-950"
                aria-label="Entreprise destinataire"
              />
              <input
                value={proposal.destinataire.nom}
                onChange={(event) => updateRecipient("nom", event.target.value)}
                className="w-full border-white/15 bg-white/95 px-3 py-2 text-sm text-slate-800"
                aria-label="Nom du destinataire"
              />
              <input
                value={proposal.destinataire.secteur}
                onChange={(event) => updateRecipient("secteur", event.target.value)}
                className="w-full border-white/15 bg-white/95 px-3 py-2 text-sm text-slate-800"
                aria-label="Secteur du destinataire"
              />
              {modelUsed && (
                <div className="pt-2 text-[11px] text-slate-300">
                  Rédaction IA : <span className="font-mono">{modelUsed}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <div className="space-y-5 min-w-0">
          {proposal.sections.map((section, index) => (
            <EditableProposalSection
              key={section.id || `${section.titre}-${index}`}
              index={index}
              title={section.titre}
              content={section.contenu}
              onTitleChange={(value) => updateSection(index, { titre: value })}
              onContentChange={(value) => updateSection(index, { contenu: value })}
            />
          ))}
        </div>

        <aside className="space-y-5 xl:sticky xl:top-20 min-w-0">
          <div className="surface p-5 space-y-4">
            <div className="flex items-center gap-2">
              <WalletCards size={18} className="text-[var(--color-navy)]" />
              <h3 className="text-base font-bold text-slate-950">Options tarifaires</h3>
            </div>

            <div className="space-y-4">
              {proposal.options_tarifaires.map((option, index) => (
                <div key={`${option.nom}-${index}`} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                  <input
                    value={option.nom}
                    onChange={(event) => updateOption(index, { nom: event.target.value })}
                    className="w-full border-0 bg-transparent p-0 text-sm font-bold text-slate-950 shadow-none focus:shadow-none"
                    aria-label={`Nom option ${index + 1}`}
                  />
                  <input
                    value={option.prix}
                    onChange={(event) => updateOption(index, { prix: event.target.value })}
                    className="w-full border-0 bg-transparent p-0 font-mono text-lg font-bold text-[var(--color-navy)] shadow-none focus:shadow-none"
                    aria-label={`Prix option ${index + 1}`}
                  />
                  <textarea
                    value={option.description}
                    onChange={(event) => updateOption(index, { description: event.target.value })}
                    className="w-full min-h-[92px] resize-y p-3 text-xs leading-relaxed text-slate-700"
                    aria-label={`Description option ${index + 1}`}
                  />
                  <textarea
                    value={option.details.join("\n")}
                    onChange={(event) =>
                      updateOption(index, {
                        details: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean),
                      })
                    }
                    className="w-full min-h-[110px] resize-y p-3 text-xs leading-relaxed text-slate-700"
                    aria-label={`Détails option ${index + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="surface p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[var(--color-navy)]" />
              <h3 className="text-base font-bold text-slate-950">Conditions</h3>
            </div>
            <textarea
              value={proposal.conditions.paiement}
              onChange={(event) => updateConditions({ paiement: event.target.value })}
              className="w-full min-h-[84px] resize-y p-3 text-xs leading-relaxed text-slate-700"
              aria-label="Conditions de paiement"
            />
            <textarea
              value={proposal.conditions.budget_publicitaire}
              onChange={(event) => updateConditions({ budget_publicitaire: event.target.value })}
              className="w-full min-h-[84px] resize-y p-3 text-xs leading-relaxed text-slate-700"
              aria-label="Budget publicitaire"
            />
            <input
              value={proposal.conditions.validite}
              onChange={(event) => updateConditions({ validite: event.target.value })}
              className="w-full px-3 py-2 text-xs font-semibold text-slate-700"
              aria-label="Validité de la proposition"
            />
            <textarea
              value={proposal.conditions.notes_importantes.join("\n")}
              onChange={(event) =>
                updateConditions({
                  notes_importantes: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean),
                })
              }
              className="w-full min-h-[110px] resize-y p-3 text-xs leading-relaxed text-slate-700"
              aria-label="Notes importantes"
            />
          </div>
        </aside>
      </div>

      <div className="surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <PenLine size={18} className="text-[var(--color-navy)]" />
          <h3 className="text-base font-bold text-slate-950">Prochaines étapes et conclusion</h3>
        </div>
        <textarea
          value={proposal.prochaines_etapes.join("\n")}
          onChange={(event) =>
            updateProposal({
              prochaines_etapes: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean),
            })
          }
          className="w-full min-h-[120px] resize-y p-4 text-sm leading-relaxed text-slate-700"
          aria-label="Prochaines étapes"
        />
        <textarea
          value={proposal.message_conclusion}
          onChange={(event) => updateProposal({ message_conclusion: event.target.value })}
          className="w-full min-h-[120px] resize-y p-4 text-sm leading-relaxed text-slate-700"
          aria-label="Message de conclusion"
        />
      </div>

      <div className="surface p-5 sm:p-6 space-y-4 border border-[var(--color-navy-border)]">
        <div className="flex items-center gap-2">
          <Mail size={18} className="text-[var(--color-navy)]" />
          <h3 className="text-base font-bold text-slate-950">Email d’accompagnement</h3>
        </div>
        <input
          value={proposal.email_accompagnement.objet}
          onChange={(event) => updateEmail("objet", event.target.value)}
          className="w-full px-3 py-2 text-sm font-semibold text-slate-900"
          aria-label="Objet de l'email"
        />
        <textarea
          value={proposal.email_accompagnement.corps}
          onChange={(event) => updateEmail("corps", event.target.value)}
          className="w-full min-h-[220px] resize-y p-4 text-sm leading-relaxed text-slate-700"
          aria-label="Corps de l'email"
        />
      </div>
    </div>
  );
}
