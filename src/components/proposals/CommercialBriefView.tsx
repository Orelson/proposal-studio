"use client";

import type { CommercialBrief } from "@/lib/schemas/commercial-brief-schema";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Lightbulb, 
  ClipboardList, 
  Target, 
  Flame, 
  AlertTriangle, 
  Zap, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Rocket, 
  Key, 
  ShieldCheck, 
  Wrench, 
  Package, 
  HelpCircle, 
  ChevronRight, 
  Sparkles,
  Award,
  Building2
} from "lucide-react";
import type { ReactNode } from "react";

interface CommercialBriefViewProps {
  brief: CommercialBrief;
  modelUsed?: string;
}

export default function CommercialBriefView({ brief, modelUsed }: CommercialBriefViewProps) {
  const {
    prospect,
    contexte,
    resume_reunion,
    objectifs,
    problemes_identifies,
    besoins_prioritaires,
    opportunites,
    risques_si_rien_n_est_fait,
    budget,
    delai,
    niveau_maturite_digitale,
    prestations_recommandees,
    livrables_potentiels,
    objections_probables,
    informations_manquantes,
    angle_commercial_recommande,
    positionnement_recommande,
    score_qualite_des_notes,
    commentaire_interne,
  } = brief;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "#10b981"; // Emerald green
    if (score >= 60) return "#f59e0b"; // Amber gold
    return "#ef4444"; // Red
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return "Dossier Optimal";
    if (score >= 60) return "Satisfaisant";
    return "À Compléter";
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      
      {/* ── En-tête : Dossier Prospect & Score Qualité ── */}
      <div className="glass glass-navy p-6 sm:p-8 rounded-2xl relative overflow-hidden shadow-xl border border-white/15">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          
          {/* Info Prospect */}
          <div className="flex-1 min-w-0 w-full space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#c9973a] text-xs font-bold uppercase tracking-wider">
              <Building2 size={14} className="text-[#c9973a]" />
              <span>Fiche Client · Analyse IA</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight break-words">
              {prospect.entreprise || "Entreprise non précisée"}
            </h2>
            
            <div className="text-sm sm:text-base text-[#c9973a] font-bold">
              {prospect.nom || "Contact non spécisé"} {prospect.secteur !== "non précisé" ? `· ${prospect.secteur}` : ""}
            </div>

            {/* Contacts */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-6 pt-2 text-xs sm:text-sm text-slate-200">
              {prospect.email && prospect.email !== "non précisé" && (
                <div className="flex items-center gap-2 truncate">
                  <Mail size={16} className="text-[#c9973a] flex-shrink-0" />
                  <span className="mono font-medium truncate">{prospect.email}</span>
                </div>
              )}
              {prospect.telephone && prospect.telephone !== "non précisé" && (
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-[#c9973a] flex-shrink-0" />
                  <span className="mono font-medium">{prospect.telephone}</span>
                </div>
              )}
              {prospect.localisation && prospect.localisation !== "non précisé" && (
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#c9973a] flex-shrink-0" />
                  <span className="font-medium">{prospect.localisation}</span>
                </div>
              )}
            </div>
          </div>

          {/* Jauge de Score */}
          <div className="w-full md:w-auto bg-slate-900/80 backdrop-blur-md border border-white/15 rounded-2xl p-5 text-center min-w-[180px] shadow-lg flex-shrink-0 flex flex-col justify-center">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-extrabold">
              Score Qualité Notes
            </div>
            <div
              className="text-4xl sm:text-5xl font-black leading-tight mt-2 font-mono"
              style={{ color: getScoreColor(score_qualite_des_notes) }}
            >
              {score_qualite_des_notes}<span className="text-lg sm:text-xl text-slate-500 font-normal">/100</span>
            </div>
            <div
              className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white mt-3 shadow-sm mx-auto"
              style={{ background: getScoreColor(score_qualite_des_notes) }}
            >
              {getScoreBadge(score_qualite_des_notes)}
            </div>
          </div>

        </div>

        {/* Commentaire Interne Consultant */}
        {commentaire_interne && (
          <div className="mt-6 pt-5 border-t border-white/15 text-xs sm:text-sm text-slate-200 leading-relaxed flex gap-3 items-start bg-white/[0.04] p-4 rounded-xl">
            <Lightbulb size={20} className="text-[#c9973a] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-white font-bold">Avis de l&apos;IA pour le consultant : </strong>
              <span>{commentaire_interne}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── 1. Synthèse de la Réunion & Contexte ── */}
      <div className="glass glass-hover p-6 sm:p-8 flex flex-col h-full bg-white/80">
        <SectionHeader icon={<ClipboardList size={22} className="text-slate-800" />} title="Synthèse & Résumé de la Réunion" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="flex flex-col h-full">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Contexte client</div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed bg-white p-4 rounded-xl border border-black/[0.05] flex-1 shadow-2xs">
              {contexte || "Aucun contexte précisé."}
            </p>
          </div>
          <div className="flex flex-col h-full">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Résumé des échanges</div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed bg-white p-4 rounded-xl border border-black/[0.05] flex-1 shadow-2xs">
              {resume_reunion || "Aucun résumé disponible."}
            </p>
          </div>
        </div>
      </div>

      {/* ── 2. Objectifs & Besoins Prioritaires ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80">
          <SectionHeader icon={<Target size={22} className="text-blue-700" />} title="Objectifs Exprimés" />
          <div className="flex-1 mt-3">
            <ListItems items={objectifs} emptyMsg="Aucun objectif spécifié." icon={<Sparkles size={16} />} badgeColor="var(--color-navy)" />
          </div>
        </div>

        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80">
          <SectionHeader icon={<Flame size={22} className="text-amber-600" />} title="Besoins Prioritaires" />
          <div className="flex-1 mt-3">
            <ListItems items={besoins_prioritaires} emptyMsg="Aucun besoin prioritaire identifié." icon={<Sparkles size={16} />} badgeColor="var(--color-gold)" />
          </div>
        </div>
      </div>

      {/* ── 3. Problèmes Identifiés & Opportunités / Risques ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full border-l-4 border-l-[#ef4444] bg-white/80">
          <SectionHeader icon={<AlertTriangle size={22} className="text-red-600" />} title="Problèmes Identifiés" />
          <div className="flex-1 mt-3">
            <ListItems items={problemes_identifies} emptyMsg="Aucun problème soulevé." icon={<AlertTriangle size={16} />} badgeColor="#ef4444" />
          </div>
        </div>

        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full border-l-4 border-l-[#c9973a] bg-white/80">
          <SectionHeader icon={<Zap size={22} className="text-amber-600" />} title="Opportunités & Risques si inaction" />
          <div className="mt-3 flex-1 flex flex-col gap-5">
            <div>
              <div className="text-xs font-extrabold text-gray-700 mb-2.5 flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-600 flex-shrink-0" />
                <span>Opportunités détectées :</span>
              </div>
              <ListItems items={opportunites} emptyMsg="Aucune opportunité listée." icon={<Sparkles size={16} />} badgeColor="#10b981" />
            </div>
            
            <div className="pt-4 border-t border-black/[0.06]">
              <div className="text-xs font-extrabold text-[#c0392b] mb-2.5 flex items-center gap-2">
                <AlertTriangle size={16} className="text-red-600 flex-shrink-0" />
                <span>Risques encourus en cas d&apos;inaction :</span>
              </div>
              <ListItems items={risques_si_rien_n_est_fait} emptyMsg="Aucun risque identifié." icon={<AlertTriangle size={16} />} badgeColor="#ef4444" />
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Paramètres Clés : Budget & Délai & Maturité Digitale ── */}
      <div className="glass p-6 sm:p-8 bg-slate-900/[0.03] border border-black/[0.08]">
        <SectionHeader icon={<DollarSign size={22} className="text-emerald-700" />} title="Paramètres Commercialement Détectés (FCFA)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
          
          {/* Budget */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign size={16} className="text-emerald-600 flex-shrink-0" />
                <span>Budget Détecté</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-[#0f172a] mt-2 break-words">
                {budget.montant_detecte || "Non précisé"}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-black/[0.06]">
              <div className="text-xs text-gray-600 flex gap-2 items-center">
                <span className="font-semibold">Pub incluse :</span>
                <span className="badge font-bold" style={{ background: budget.budget_publicitaire_inclus === "oui" ? "#dcfce7" : "#f1f5f9", color: budget.budget_publicitaire_inclus === "oui" ? "#15803d" : "#475569" }}>
                  {budget.budget_publicitaire_inclus}
                </span>
              </div>
              {budget.commentaire && budget.commentaire !== "non précisé" && (
                <p className="text-xs text-gray-500 mt-2.5 leading-relaxed italic">
                  &ldquo;{budget.commentaire}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Délai */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={16} className="text-blue-600 flex-shrink-0" />
                <span>Délai & Urgence</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-[#0f172a] mt-2 break-words">
                {delai.delai_detecte || "Non précisé"}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-black/[0.06]">
              <div className="text-xs text-gray-600 flex gap-2 items-center">
                <span className="font-semibold">Niveau d&apos;urgence :</span>
                <span className="badge font-bold" style={{
                  background: delai.niveau_urgence === "urgent" ? "#fee2e2" : delai.niveau_urgence === "normal" ? "#e0f2fe" : "#f1f5f9",
                  color: delai.niveau_urgence === "urgent" ? "#b91c1c" : "#0369a1",
                }}>
                  {delai.niveau_urgence}
                </span>
              </div>
              {delai.commentaire && delai.commentaire !== "non précisé" && (
                <p className="text-xs text-gray-500 mt-2.5 leading-relaxed italic">
                  &ldquo;{delai.commentaire}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Maturité Digitale */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between sm:col-span-2 lg:col-span-1">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp size={16} className="text-amber-600 flex-shrink-0" />
                <span>Maturité Digitale</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-[#c9973a] mt-2 capitalize">
                {niveau_maturite_digitale || "Non précisé"}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4 leading-relaxed pt-3 border-t border-black/[0.06]">
              Détermine la technicité du vocabulaire à employer et le niveau d&apos;accompagnement pédagogique à recommander.
            </p>
          </div>

        </div>
      </div>

      {/* ── 5. Angle & Positionnement Commercial Recommandés ── */}
      <div className="glass glass-gold p-6 sm:p-8 rounded-2xl">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#c9973a] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Rocket size={22} />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black text-[#0f172a] m-0 tracking-tight">
              Angle & Positionnement Commercial Recommandés
            </h3>
            <span className="text-xs text-[#8a651f] font-medium">Stratégie pour maximiser l&apos;impact et le closing en Afrique francophone</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="bg-white/95 p-5 rounded-xl border border-[#c9973a]/30 shadow-sm flex flex-col h-full">
            <div className="text-xs font-extrabold text-[#0f172a] mb-3 uppercase flex items-center gap-2">
              <Key size={16} className="text-amber-600 flex-shrink-0" />
              <span>Angle Commercial Prioritaire</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 flex-1">
              {angle_commercial_recommande || "Non précisé"}
            </p>
          </div>
          
          <div className="bg-white/95 p-5 rounded-xl border border-[#c9973a]/30 shadow-sm flex flex-col h-full">
            <div className="text-xs font-extrabold text-[#0f172a] mb-3 uppercase flex items-center gap-2">
              <ShieldCheck size={16} className="text-amber-600 flex-shrink-0" />
              <span>Positionnement Recommandé</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 flex-1">
              {positionnement_recommande || "Non précisé"}
            </p>
          </div>
        </div>
      </div>

      {/* ── 6. Prestations & Livrables potentiels ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80">
          <SectionHeader icon={<Wrench size={22} className="text-slate-800" />} title="Prestations Recommandées" />
          <div className="flex-1 mt-3">
            <ListItems items={prestations_recommandees} emptyMsg="Aucune prestation spécifique." icon={<ChevronRight size={16} />} badgeColor="var(--color-navy)" />
          </div>
        </div>

        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80">
          <SectionHeader icon={<Package size={22} className="text-amber-600" />} title="Livrables Potentiels" />
          <div className="flex-1 mt-3">
            <ListItems items={livrables_potentiels} emptyMsg="Aucun livrable défini." icon={<Sparkles size={16} />} badgeColor="var(--color-gold)" />
          </div>
        </div>
      </div>

      {/* ── 7. Points d'attention : Objections & Infos Manquantes ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-red-500/[0.03] border border-red-500/15">
          <SectionHeader icon={<ShieldCheck size={22} className="text-red-600" />} title="Objections Probables" subtitle="Anticipation des freins à la signature" />
          <div className="flex-1 mt-3">
            <ListItems items={objections_probables} emptyMsg="Aucune objection majeure anticipée." icon={<AlertTriangle size={16} />} badgeColor="#ef4444" />
          </div>
        </div>

        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-amber-500/[0.03] border border-amber-500/15">
          <SectionHeader icon={<HelpCircle size={22} className="text-amber-600" />} title="Informations Manquantes à Clarifier" subtitle="Questions complémentaires à poser au prospect" />
          <div className="flex-1 mt-3">
            <ListItems items={informations_manquantes} emptyMsg="Le brief semble complet !" icon={<ChevronRight size={16} />} badgeColor="var(--color-gold)" />
          </div>
        </div>
      </div>

      {/* Footer Meta */}
      {modelUsed && (
        <div className="text-right text-xs text-gray-400 font-mono pr-2 pt-2">
          Généré par IA Évoluée (Mode JSON) ({modelUsed})
        </div>
      )}
    </div>
  );
}

// ── Sous-composants utilitaires ──────────────────────────────────────────────

function SectionHeader({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3.5 mb-3 border-b border-black/[0.06] pb-3.5">
      <div className="flex-shrink-0">{icon}</div>
      <div>
        <h3 className="text-base sm:text-lg font-black text-[#0f172a] m-0 tracking-tight">{title}</h3>
        {subtitle && <div className="text-xs text-gray-500 mt-0.5">{subtitle}</div>}
      </div>
    </div>
  );
}

function ListItems({ items, emptyMsg, icon, badgeColor }: { items: string[]; emptyMsg: string; icon?: ReactNode; badgeColor?: string }) {
  const validItems = items.filter((i) => i && i !== "non précisé");

  if (validItems.length === 0) {
    return <div className="text-xs sm:text-sm text-gray-400 italic py-4 bg-white/50 rounded-xl text-center border border-dashed border-black/[0.06]">{emptyMsg}</div>;
  }

  return (
    <ul className="list-none p-0 m-0 flex flex-col gap-3">
      {validItems.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-3 text-xs sm:text-sm text-gray-800 leading-relaxed bg-white p-3.5 rounded-xl border border-black/[0.05] shadow-2xs hover:border-black/[0.1] transition-colors"
        >
          <span style={{ color: badgeColor || "var(--color-gold)" }} className="flex-shrink-0 mt-0.5 flex items-center">
            {icon || <ChevronRight size={16} />}
          </span>
          <span className="break-words flex-1">{item}</span>
        </li>
      ))}
    </ul>
  );
}
