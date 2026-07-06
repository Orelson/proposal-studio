"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, LogIn, ShieldCheck } from "lucide-react";

function nextPathFromLocation(): string {
  if (typeof window === "undefined") return "/";

  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";

  return next;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Connexion refusée.");
      }

      router.replace(nextPathFromLocation());
      router.refresh();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Connexion impossible.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f7f8fa] text-[#17202a]">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-5 py-10">
        <section className="grid w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_22px_70px_rgba(17,42,66,0.12)] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="hidden bg-[#112A42] p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D7A24A] text-sm font-black text-[#112A42]">
                PS
              </div>
              <div>
                <p className="text-sm font-bold">Proposal Studio</p>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#82C1FF]">Console privée</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-[#D7A24A]">
                <ShieldCheck size={15} />
                <span>Accès protégé</span>
              </div>
              <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight">
                Connectez-vous pour accéder aux propositions commerciales.
              </h1>
              <p className="max-w-md text-sm leading-7 text-slate-300">
                Les briefs, offres, exports PDF et données SQLite restent protégés par une session locale signée.
              </p>
            </div>

            <p className="text-xs text-slate-400">Cookie HTTP-only · Session signée · Usage privé</p>
          </div>

          <div className="p-6 sm:p-9 lg:p-12">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#112A42] text-sm font-black text-white">
                PS
              </div>
              <div>
                <p className="text-sm font-bold">Proposal Studio</p>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Console privée</p>
              </div>
            </div>

            <div className="mb-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D7A24A]">
                <LockKeyhole size={15} />
                <span>Authentification</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Connexion</h2>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Utilisez les identifiants configurés dans les variables d&apos;environnement du serveur.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">Utilisateur</span>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 outline-none transition focus:border-[#112A42] focus:ring-4 focus:ring-[#82C1FF]/20"
                  required
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-800">Mot de passe</span>
                <input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  autoComplete="current-password"
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 outline-none transition focus:border-[#112A42] focus:ring-4 focus:ring-[#82C1FF]/20"
                  required
                />
              </label>

              {status === "error" && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#112A42] px-5 text-sm font-bold text-white transition hover:bg-[#0b1d30] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn size={17} />
                <span>{status === "loading" ? "Connexion..." : "Se connecter"}</span>
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
