"use client";

import React from "react";
import Link from "next/link";
import { 
  HelpCircle, 
  BookOpen, 
  MessageSquare, 
  FileText, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Zap
} from "lucide-react";

export default function HelpPage() {
  return (
    <div className="w-full bg-white font-sans text-neutral-950 p-6 sm:p-8 lg:p-10 max-w-[1000px] mx-auto space-y-10">
      
      {/* En-tête */}
      <div className="border-b border-neutral-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
          Assistance & Guide d'Utilisation
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1">
          Tout savoir pour piloter vos propositions commerciales et exploiter le moteur IA Évoluée / OpenAI en Côte d'Ivoire.
        </p>
      </div>

      {/* Cartes d'Aide Rapide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="border border-neutral-200 rounded-xl p-6 bg-white space-y-3">
          <div className="w-9 h-9 rounded-lg bg-neutral-950 text-white flex items-center justify-center">
            <Zap size={18} />
          </div>
          <h3 className="text-base font-bold text-neutral-950">Comment fonctionne le générateur IA ?</h3>
          <p className="text-xs text-neutral-600 leading-relaxed font-normal">
            Rendez-vous dans <strong className="text-neutral-900">Nouvelle proposition</strong>. Déposez vos notes brutes ou un fichier prospect (.txt, .md, .pdf). L'IA extrait automatiquement un brief structuré et formule 3 options tarifaires progressives chiffrées en FCFA.
          </p>
          <Link href="/proposals/new" className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-950 hover:underline pt-1">
            <span>Créer une offre maintenant</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="border border-neutral-200 rounded-xl p-6 bg-white space-y-3">
          <div className="w-9 h-9 rounded-lg bg-neutral-950 text-white flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>
          <h3 className="text-base font-bold text-neutral-950">Confidentialité & Sécurité API</h3>
          <p className="text-xs text-neutral-600 leading-relaxed font-normal">
            Vos requêtes sont traitées de manière sécurisée côté serveur via les API Routes de Next.js. Votre clé <code className="bg-neutral-100 px-1 py-0.5 rounded text-[11px] font-mono">API_KEY_SECRET</code> n'est jamais exposée dans le navigateur client.
          </p>
          <Link href="/settings" className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-950 hover:underline pt-1">
            <span>Vérifier vos paramètres</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* FAQ */}
      <div className="border border-neutral-200 rounded-xl p-6 sm:p-8 bg-white space-y-6">
        <h3 className="text-base font-bold text-neutral-950 tracking-tight border-b border-neutral-100 pb-3">
          Foire Aux Questions (FAQ)
        </h3>

        <div className="space-y-6">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-neutral-950">Comment modifier le montant ou la devise d'une proposition ?</h4>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Lors de la création dans le générateur IA, l'option tarifaire recommandée détermine le budget initial. Vous pouvez configurer la devise par défaut (XOF, XAF, EUR) dans la section <Link href="/settings" className="underline">Paramètres</Link>.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-neutral-950">Où sont sauvegardées mes données ?</h4>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Vos propositions et clients sont sauvegardés localement dans votre navigateur via le stockage persistant <code className="bg-neutral-100 px-1 py-0.5 rounded font-mono text-[11px]">localStorage</code>. Vous pouvez réinitialiser ou vider ce cache à tout moment dans les Paramètres.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-neutral-950">Comment exporter mes propositions en PDF ?</h4>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Dans la fiche détaillée d'une proposition, cliquez sur le bouton <strong className="text-neutral-900">Exporter en PDF</strong> pour générer un document propre et prêt à être envoyé à votre client en Côte d'Ivoire.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
