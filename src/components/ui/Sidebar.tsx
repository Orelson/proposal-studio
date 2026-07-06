"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Settings, 
  HelpCircle,
  Users,
  FolderKanban,
  History,
  ArrowRight,
  LogOut
} from "lucide-react";

const mainNavItems = [
  { href: "/", icon: LayoutDashboard, label: "Tableau de bord", shortLabel: "Accueil" },
  { href: "/proposals", icon: FileText, label: "Propositions", shortLabel: "Propos." },
  { href: "/proposals/new", icon: PlusCircle, label: "Nouvelle proposition", shortLabel: "Nouveau" },
];

const secondaryNavItems = [
  { href: "/clients", icon: Users, label: "Clients & Prospects", shortLabel: "Clients" },
  { href: "/templates", icon: FolderKanban, label: "Bibliothèque", shortLabel: "Offres" },
  { href: "/history", icon: History, label: "Historique IA", shortLabel: "IA" },
];

const bottomNavItems = [
  { href: "/settings", icon: Settings, label: "Paramètres", shortLabel: "Param." },
  { href: "/help", icon: HelpCircle, label: "Assistance", shortLabel: "Aide" },
];

export default function Sidebar() {
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || (href !== "/" && pathname.startsWith(href));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
    });
    window.location.href = "/login";
  };

  return (
    <aside className="fixed bottom-0 left-0 right-0 z-50 flex h-16 w-full items-center justify-around border-t border-slate-200 bg-white/95 px-3 backdrop-blur-md md:sticky md:top-0 md:bottom-auto md:left-auto md:right-auto md:h-screen md:w-[260px] md:flex-col md:items-stretch md:justify-start md:border-r md:border-t-0 md:bg-white/90 md:px-0 md:py-6 md:shadow-[1px_0_0_rgba(15,23,42,0.03)]" aria-label="Navigation principale">
      
      {/* Logo */}
      <div className="hidden md:flex items-center justify-between px-6 pb-6 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-3 no-underline group">
          <div className="w-9 h-9 rounded-lg bg-[var(--color-navy)] text-white flex items-center justify-center font-bold text-xs tracking-tight transition-transform group-hover:scale-[1.03] flex-shrink-0 shadow-sm">
            PS
          </div>
          <div>
            <span className="text-sm font-semibold text-slate-950 block leading-tight">
              Proposal Studio
            </span>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest block mt-0.5">
              Console commerciale
            </span>
          </div>
        </Link>
      </div>

      {/* Conteneur Navigation */}
      <div className="flex w-full max-w-md items-center justify-around md:max-w-none md:flex-1 md:flex-col md:justify-between md:overflow-y-auto md:px-3 md:py-6">
        
        <div className="flex w-full justify-around md:flex-col md:space-y-8">
          {/* Section Principal */}
          <div className="w-full">
            <div className="hidden md:block px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Principal
            </div>
            <nav className="flex w-full justify-around md:flex-col md:space-y-1">
              {mainNavItems.map((item) => {
                const IconComponent = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex flex-col md:flex-row items-center justify-center md:justify-between px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-[13px] transition-all duration-150 ${
                      active
                        ? "bg-[var(--color-navy)] text-white font-semibold md:bg-[var(--color-navy-light)] md:text-[var(--color-navy)]"
                        : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-950"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent
                        size={18}
                        className={`flex-shrink-0 transition-transform group-hover:scale-105 ${
                          active ? "text-white md:text-[var(--color-navy)]" : "text-slate-400 group-hover:text-slate-800"
                        }`}
                      />
                      <span className="hidden md:inline truncate">{item.label}</span>
                    </div>
                    <span className="md:hidden text-[10px] font-medium mt-1 truncate">
                      {item.shortLabel}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Section Outils (Desktop) */}
          <div className="hidden md:block">
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Ressources
            </div>
            <nav className="flex flex-col space-y-1">
              {secondaryNavItems.map((item) => {
                const IconComponent = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-all ${
                      active
                        ? "bg-[var(--color-navy-light)] text-[var(--color-navy)] font-semibold"
                        : "font-normal text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                    }`}
                  >
                    <IconComponent size={18} className={`${active ? "text-[var(--color-navy)]" : "text-slate-400 group-hover:text-slate-800"} transition-transform group-hover:scale-105 flex-shrink-0`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Section Paramètres (Desktop) */}
          <div className="hidden md:block">
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Système
            </div>
            <nav className="flex flex-col space-y-1">
              {bottomNavItems.map((item) => {
                const IconComponent = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-all ${
                      active
                        ? "bg-[var(--color-navy-light)] text-[var(--color-navy)] font-semibold"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                    }`}
                  >
                    <IconComponent size={18} className={`flex-shrink-0 ${active ? "text-[var(--color-navy)]" : "text-slate-400 group-hover:text-slate-800"}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bloc IA Éditorial (Desktop uniquement) */}
        <div className="hidden md:block mt-6 p-4 rounded-xl bg-slate-950 text-white border border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
              Assistant IA
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            Transformez vos notes client en offre structurée et chiffrée.
          </p>
          <Link
            href="/proposals/new"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-950 text-xs font-semibold transition-all"
          >
            <span>Créer une offre</span>
            <ArrowRight size={13} />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition-all hover:bg-white/10 hover:text-white"
          >
            <LogOut size={13} />
            <span>Déconnexion</span>
          </button>
        </div>

      </div>
    </aside>
  );
}
