"use client";

import type { CommercialOffer } from "@/lib/schemas/commercial-offer-schema";
import { 
  Award, 
  Target, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Package, 
  Calendar, 
  DollarSign, 
  ShieldCheck, 
  AlertTriangle, 
  Lightbulb, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Layers, 
  ChevronRight, 
  Lock, 
  FileText 
} from "lucide-react";
import type { ReactNode } from "react";

interface CommercialOfferViewProps {
  offer: CommercialOffer;
  modelUsed?: string;
}

export default function CommercialOfferView({ offer, modelUsed }: CommercialOfferViewProps) {
  const {
    offre_recommandee,
    positionnement,
    prestations,
    livrables,
    planning,
    options_tarifaires,
    conditions_commerciales_recommandees,
    objections_probables,
    points_a_clarifier,
    risques_commerciaux,
    recommandation_interne,
  } = offer;

  const getNiveauBadgeColor = (niveau: string) => {
    switch (niveau) {
      case "starter": return { bg: "#e0f2fe", color: "#0369a1", border: "#bae6fd" };
      case "croissance": return { bg: "#fef3c7", color: "#b45309", border: "#fde68a" };
      case "premium": return { bg: "#dcfce7", color: "#15803d", border: "#bbf7d0" };
      case "sur_mesure": return { bg: "#f3e8ff", color: "#6b21a8", border: "#e9d5ff" };
      default: return { bg: "#f1f5f9", color: "#334155", border: "#cbd5e1" };
    }
  };

  const niveauStyle = getNiveauBadgeColor(offre_recommandee.niveau);

  return (
    <div className="flex flex-col gap-6 w-full min-w-0">

      {/* ── 1. En-tête : Offre Recommandée & Raison Stratégique ── */}
      <div className="glass glass-navy p-6 sm:p-8 rounded-2xl relative overflow-hidden shadow-xl border border-white/15 min-w-0">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
          <div className="flex-1 min-w-0 w-full space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#c9973a] text-xs font-bold uppercase tracking-wider">
              <Award size={14} className="text-[#c9973a] flex-shrink-0" />
              <span>Recommandation Stratégique IA</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight break-words">
              {offre_recommandee.nom || "Offre sur mesure"}
            </h2>

            <p className="text-xs sm:text-sm xl:text-base text-slate-200 leading-relaxed break-words max-w-[840px]">
              {offre_recommandee.resume}
            </p>

            <div className="pt-2 flex items-center gap-3 flex-wrap">
              <span 
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider"
                style={{ background: niveauStyle.bg, color: niveauStyle.color, border: `1px solid ${niveauStyle.border}` }}
              >
                <Sparkles size={13} />
                <span>Niveau recommandé : {offre_recommandee.niveau}</span>
              </span>
            </div>
          </div>

          {/* Raison du choix */}
          <div className="w-full lg:w-80 xl:w-96 bg-slate-900/80 backdrop-blur-md border border-white/15 rounded-2xl p-5 text-slate-200 shadow-lg flex-shrink-0 min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-[#c9973a] font-extrabold mb-2 flex items-center gap-1.5">
              <Lightbulb size={15} />
              <span>Pourquoi cette offre ?</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed m-0 break-words font-medium">
              {offre_recommandee.raison_du_choix}
            </p>
          </div>
        </div>

        {/* Recommandation Interne Consultant */}
        {recommandation_interne && (
          <div className="mt-6 pt-5 border-t border-white/15 text-xs sm:text-sm text-slate-200 leading-relaxed flex gap-3 items-start bg-white/[0.04] p-4 rounded-xl min-w-0">
            <Lock size={18} className="text-[#c9973a] flex-shrink-0 mt-0.5" />
            <div className="flex-1 break-words">
              <strong className="text-white font-bold">Conseil confidentiel (Consultant à Consultant) : </strong>
              <span>{recommandation_interne}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── 2. Positionnement & Message Central ── */}
      <div className="glass glass-gold p-6 sm:p-8 rounded-2xl min-w-0">
        <div className="flex items-center gap-3.5 mb-5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#c9973a] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Target size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-black text-[#0f172a] m-0 tracking-tight truncate">
              Positionnement & Message Commercial
            </h3>
            <span className="text-xs text-[#8a651f] font-medium block truncate">
              Angle de vente et promesse sécurisée (sans engagement de résultat intenable)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          <div className="bg-white/95 p-5 rounded-xl border border-[#c9973a]/30 shadow-sm flex flex-col h-full min-w-0">
            <div className="text-xs font-extrabold text-[#0f172a] mb-2 uppercase flex items-center gap-2">
              <TrendingUp size={16} className="text-amber-600 flex-shrink-0" />
              <span>Angle Principal</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 flex-1 break-words">
              {positionnement.angle_principal}
            </p>
          </div>

          <div className="bg-white/95 p-5 rounded-xl border border-[#c9973a]/30 shadow-sm flex flex-col h-full min-w-0">
            <div className="text-xs font-extrabold text-emerald-800 mb-2 uppercase flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600 flex-shrink-0" />
              <span>Promesse Sécurisée</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 flex-1 break-words">
              {positionnement.promesse_commerciale_sans_garantie}
            </p>
          </div>

          <div className="bg-white/95 p-5 rounded-xl border border-[#c9973a]/30 shadow-sm flex flex-col h-full min-w-0">
            <div className="text-xs font-extrabold text-[#0f1f3d] mb-2 uppercase flex items-center gap-2">
              <Sparkles size={16} className="text-[#0f1f3d] flex-shrink-0" />
              <span>Message Central</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 flex-1 break-words">
              {positionnement.message_central}
            </p>
          </div>
        </div>
      </div>

      {/* ── 3. Les 3 Options Tarifaires (Progressives en FCFA) Responsive ── */}
      <div className="space-y-4 pt-2 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/70 p-5 rounded-2xl border border-black/[0.06]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0f1f3d] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <DollarSign size={22} className="text-[#c9973a]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl xl:text-2xl font-black text-[#0f172a] tracking-tight truncate">
                3 Options Tarifaires Progressives (FCFA)
              </h3>
              <p className="text-xs text-gray-500 font-medium truncate">
                Tarifs adaptés à l&apos;Afrique francophone · Budget média/publicitaire non inclus
              </p>
            </div>
          </div>
          <span className="badge font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 self-start sm:self-center">
            Tarif en FCFA
          </span>
        </div>

        {/* Grille 3 options (1 col sur mobile, 3 col sur desktop lg:) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch min-w-0">
          {options_tarifaires.map((opt, idx) => {
            // Déterminer l'option recommandée (soit par correspondance de nom/niveau, soit par défaut l'option 2 / index 1)
            const isRecommended = 
              idx === 1 || 
              opt.nom.toLowerCase().includes(offre_recommandee.niveau.replace("_", " ")) ||
              opt.nom.toLowerCase().includes("recommandé") ||
              opt.nom.toLowerCase().includes("croissance");

            return (
              <div
                key={opt.nom + idx}
                className={`flex flex-col justify-between rounded-2xl p-6 sm:p-7 relative transition-all duration-200 min-w-0 ${
                  isRecommended
                    ? "bg-white border-2 border-[#c9973a] shadow-xl z-10 transform lg:-translate-y-1"
                    : "bg-white/80 border border-black/[0.08] shadow-sm hover:border-black/[0.15]"
                }`}
              >
                {/* Badge Recommandée */}
                {isRecommended && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#0f1f3d] to-[#162a52] text-[#c9973a] px-4 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-md border border-[#c9973a]/50 flex items-center gap-1.5 whitespace-nowrap">
                    <Sparkles size={12} />
                    <span>Option Recommandée</span>
                  </div>
                )}

                <div className="space-y-4 min-w-0">
                  {/* En-tête de carte option */}
                  <div className="border-b border-black/[0.06] pb-4 min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Option {idx + 1} · {opt.pour_qui}
                    </div>
                    <h4 className="text-lg sm:text-xl font-black text-[#0f172a] mt-1 break-words">
                      {opt.nom}
                    </h4>
                    <div className="text-2xl sm:text-3xl font-black text-[#0f1f3d] mt-2 font-mono break-words">
                      {opt.prix}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed m-0 break-words font-medium">
                    {opt.description}
                  </p>

                  {/* Inclus */}
                  <div className="space-y-2 pt-2 min-w-0">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f172a] flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" />
                      <span>Inclus dans cette option :</span>
                    </div>
                    <ul className="list-none p-0 m-0 space-y-1.5 min-w-0">
                      {opt.inclus.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700 leading-snug break-words">
                          <span className="text-emerald-600 font-bold flex-shrink-0 mt-0.5">•</span>
                          <span className="flex-1 break-words">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Exclusions / Limites */}
                <div className="mt-6 pt-4 border-t border-black/[0.06] min-w-0 bg-slate-50 -mx-6 -mb-6 p-5 rounded-b-2xl">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1.5">
                    <XCircle size={14} className="text-amber-600 flex-shrink-0" />
                    <span>Limites / Exclusions :</span>
                  </div>
                  <ul className="list-none p-0 m-0 space-y-1 min-w-0">
                    {opt.limites && opt.limites.length > 0 ? (
                      opt.limites.map((lim, i) => (
                        <li key={i} className="flex items-start gap-2 text-[11.5px] text-gray-500 leading-snug break-words">
                          <span className="text-amber-600 flex-shrink-0 mt-0.5">-</span>
                          <span className="flex-1 break-words">{lim}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-[11.5px] text-gray-400 italic">Aucune limite spécifique listée.</li>
                    )}
                  </ul>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* ── 4. Prestations Incluses, Exclues & Optionnelles ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch min-w-0">
        <div className="glass glass-hover p-6 flex flex-col h-full bg-white/80 border-l-4 border-l-emerald-500 min-w-0">
          <SectionHeader icon={<CheckCircle2 size={20} className="text-emerald-600" />} title="Prestations Incluses" subtitle="Périmètre de base recommandé" />
          <div className="flex-1 mt-3">
            <ListItems items={prestations.incluses} emptyMsg="Aucune prestation incluse." icon={<CheckCircle2 size={15} />} badgeColor="#10b981" />
          </div>
        </div>

        <div className="glass glass-hover p-6 flex flex-col h-full bg-white/80 border-l-4 border-l-red-500 min-w-0">
          <SectionHeader icon={<XCircle size={20} className="text-red-600" />} title="Prestations Exclues" subtitle="Hors périmètre pour éviter le scope creep" />
          <div className="flex-1 mt-3">
            <ListItems items={prestations.exclues} emptyMsg="Aucune exclusion spécifiée." icon={<XCircle size={15} />} badgeColor="#ef4444" />
          </div>
        </div>

        <div className="glass glass-hover p-6 flex flex-col h-full bg-white/80 border-l-4 border-l-[#c9973a] min-w-0">
          <SectionHeader icon={<Layers size={20} className="text-amber-600" />} title="Prestations Optionnelles" subtitle="Add-ons pour le futur ou l'upsell" />
          <div className="flex-1 mt-3">
            <ListItems items={prestations.optionnelles} emptyMsg="Aucune option complémentaire." icon={<Sparkles size={15} />} badgeColor="#c9973a" />
          </div>
        </div>
      </div>

      {/* ── 5. Livrables & Planning Prévisionnel ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch min-w-0">
        
        {/* Livrables (5 col) */}
        <div className="md:col-span-5 glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80 min-w-0">
          <SectionHeader icon={<Package size={22} className="text-blue-700" />} title="Livrables Tangibles" subtitle="Documents, setups et rapports remis au client" />
          <div className="flex-1 mt-3">
            <ListItems items={livrables} emptyMsg="Aucun livrable listé." icon={<FileText size={15} />} badgeColor="var(--color-navy)" />
          </div>
        </div>

        {/* Planning (7 col) */}
        <div className="md:col-span-7 glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-white/80 min-w-0">
          <SectionHeader icon={<Calendar size={22} className="text-slate-800" />} title="Planning Prévisionnel par Phase" subtitle="Feuille de route et chronologie d'exécution" />
          <div className="flex-1 mt-4 space-y-3.5 min-w-0">
            {planning && planning.length > 0 ? (
              planning.map((ph, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-black/[0.06] shadow-2xs space-y-2 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-black/[0.04] pb-2 min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#0f172a] flex items-center gap-2 truncate">
                      <span className="w-6 h-6 rounded-lg bg-[#0f1f3d] text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{ph.phase}</span>
                    </div>
                    <span className="badge bg-slate-100 text-slate-700 font-bold self-start sm:self-center flex-shrink-0">
                      <Clock size={12} />
                      <span>{ph.duree_estimee}</span>
                    </span>
                  </div>
                  <ul className="list-none p-0 m-0 space-y-1 pt-1 min-w-0">
                    {ph.actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700 leading-snug break-words">
                        <span className="text-[#c9973a] font-bold flex-shrink-0 mt-0.5">✓</span>
                        <span className="flex-1 break-words">{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <div className="text-xs text-gray-400 italic py-6 text-center">Aucune phase de planning définie.</div>
            )}
          </div>
        </div>

      </div>

      {/* ── 6. Conditions Commerciales Recommandées ── */}
      <div className="glass p-6 sm:p-8 bg-slate-900/[0.03] border border-black/[0.08] min-w-0">
        <SectionHeader icon={<DollarSign size={22} className="text-emerald-700" />} title="Conditions Commerciales Recommandées" subtitle="Cadre contractuel et financier pour la Côte d'Ivoire / Afrique francophone" />
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5 min-w-0">
          
          {/* Modalités de paiement */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign size={16} className="text-emerald-600 flex-shrink-0" />
                <span>Modalités de Paiement</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-[#0f172a] mt-2 break-words">
                {conditions_commerciales_recommandees.paiement || "Non précisé"}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-black/[0.06] text-xs text-gray-500">
              Recommandé pour sécuriser la trésorerie et le démarrage.
            </div>
          </div>

          {/* Budget publicitaire */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp size={16} className="text-amber-600 flex-shrink-0" />
                <span>Budget Publicitaire (Média)</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-[#c9973a] mt-2 break-words">
                {conditions_commerciales_recommandees.budget_publicitaire || "Non précisé"}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-black/[0.06] text-xs text-gray-500">
              Strictement séparé des honoraires du consultant.
            </div>
          </div>

          {/* Durée de validité */}
          <div className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={16} className="text-blue-600 flex-shrink-0" />
                <span>Validité de l&apos;Offre</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-[#0f172a] mt-2 break-words">
                {conditions_commerciales_recommandees.duree_validite_proposition || "30 jours"}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-black/[0.06] text-xs text-gray-500">
              Encourage une prise de décision rapide du prospect.
            </div>
          </div>
        </div>

        {/* Conditions importantes */}
        {conditions_commerciales_recommandees.conditions_importantes && conditions_commerciales_recommandees.conditions_importantes.length > 0 && (
          <div className="mt-5 bg-white/80 p-4 rounded-xl border border-black/[0.06] min-w-0">
            <div className="text-xs font-extrabold text-[#0f172a] mb-2 flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#0f1f3d]" />
              <span>Conditions particulières à insérer :</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 m-0">
              {conditions_commerciales_recommandees.conditions_importantes.map((cond, i) => (
                <li key={i} className="text-xs sm:text-[13px] text-gray-700 leading-relaxed break-words">
                  {cond}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ── 7. Objections Probables & Réponses Stratégiques ── */}
      <div className="glass glass-hover p-6 sm:p-8 bg-white/80 min-w-0">
        <SectionHeader icon={<ShieldCheck size={22} className="text-amber-600" />} title="Anticipation des Objections & Réponses Recommandées" subtitle="Comment défendre le tarif et rassurer le prospect en entretien" />
        
        <div className="space-y-4 mt-4 min-w-0">
          {objections_probables && objections_probables.length > 0 ? (
            objections_probables.map((obj, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-black/[0.06] shadow-sm space-y-3 min-w-0">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5">
                    ?
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                      Objection probable {i + 1}
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-[#0f172a] mt-0.5 break-words">
                      &ldquo;{obj.objection}&rdquo;
                    </div>
                  </div>
                </div>

                <div className="pl-9 pt-2 border-t border-black/[0.04] min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0" />
                    <span>Réponse argumentée à apporter :</span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-800 leading-relaxed m-0 break-words font-medium bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200/40">
                    {obj.reponse_recommandee}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 italic py-4 text-center">Aucune objection anticipée.</div>
          )}
        </div>
      </div>

      {/* ── 8. Points à Clarifier & Risques Commerciaux ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch min-w-0">
        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-amber-500/[0.03] border border-amber-500/20 min-w-0">
          <SectionHeader icon={<HelpCircle size={22} className="text-amber-600" />} title="Points à Clarifier Avant Closing" subtitle="Questions indispensables à valider avec le prospect" />
          <div className="flex-1 mt-3">
            <ListItems items={points_a_clarifier} emptyMsg="Aucune zone d'ombre à lever." icon={<ChevronRight size={16} />} badgeColor="var(--color-gold)" />
          </div>
        </div>

        <div className="glass glass-hover p-6 sm:p-7 flex flex-col h-full bg-red-500/[0.03] border border-red-500/20 min-w-0">
          <SectionHeader icon={<AlertTriangle size={22} className="text-red-600" />} title="Risques Commerciaux à Surveiller" subtitle="Vigilance sur le déroulement de la mission" />
          <div className="flex-1 mt-3">
            <ListItems items={risques_commerciaux} emptyMsg="Aucun risque majeur détecté." icon={<AlertTriangle size={16} />} badgeColor="#ef4444" />
          </div>
        </div>
      </div>

      {/* Footer Meta */}
      {modelUsed && (
        <div className="text-right text-xs text-gray-400 font-mono pr-2 pt-2">
          Recommandation commerciale générée par IA Évoluée ({modelUsed})
        </div>
      )}

    </div>
  );
}

// ── Sous-composants utilitaires ──────────────────────────────────────────────

function SectionHeader({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3.5 mb-3 border-b border-black/[0.06] pb-3.5 min-w-0">
      <div className="flex-shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <h3 className="text-base sm:text-lg font-black text-[#0f172a] m-0 tracking-tight truncate">{title}</h3>
        {subtitle && <div className="text-xs text-gray-500 mt-0.5 truncate">{subtitle}</div>}
      </div>
    </div>
  );
}

function ListItems({ items, emptyMsg, icon, badgeColor }: { items: string[]; emptyMsg: string; icon?: ReactNode; badgeColor?: string }) {
  const validItems = items?.filter((i) => i && i !== "non précisé") || [];

  if (validItems.length === 0) {
    return <div className="text-xs sm:text-sm text-gray-400 italic py-4 bg-white/50 rounded-xl text-center border border-dashed border-black/[0.06]">{emptyMsg}</div>;
  }

  return (
    <ul className="list-none p-0 m-0 flex flex-col gap-3 min-w-0">
      {validItems.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-3 text-xs sm:text-sm text-gray-800 leading-relaxed bg-white p-3.5 rounded-xl border border-black/[0.05] shadow-2xs hover:border-black/[0.1] transition-colors min-w-0"
        >
          <span style={{ color: badgeColor || "var(--color-gold)" }} className="flex-shrink-0 mt-0.5 flex items-center">
            {icon || <ChevronRight size={16} />}
          </span>
          <span className="break-words flex-1 min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}
