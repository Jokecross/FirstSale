"use client";

// Le cadre de l'espace : 4 onglets en bas sur téléphone, barre latérale sur ordinateur.

import { MessageCircle, ShoppingBag, Store, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@brand/Logo";
import { espace } from "@/lib/espace-store";
import { useDossier, useMonte } from "@/lib/dossier";
import { demarrerSauvegarde, reprendre } from "@/lib/sauvegarde";

const ONGLETS: { href: string; label: string; icone: LucideIcon }[] = [
  { href: "/espace", label: "Aujourd’hui", icone: Sun },
  { href: "/espace/boutique", label: "Ma boutique", icone: Store },
  { href: "/espace/ventes", label: "Mes ventes", icone: ShoppingBag },
  { href: "/espace/coach", label: "Coach", icone: MessageCircle },
];

function actif(chemin: string, href: string) {
  return href === "/espace" ? chemin === "/espace" : chemin.startsWith(href);
}

/** Prototype : bandeau discret pour basculer de voie et repérer le profil d'exemple. */
function BandeauPrototype() {
  const d = useDossier();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-white/20 px-3 py-2 text-[13px] text-[#8f95ad]">
      <span>Prototype{d.exemple ? " · profil d’exemple" : ""} · voie :</span>
      {(["contenu", "pub"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => espace.forcerVoie(v)}
          className={`min-h-8 cursor-pointer rounded-full border px-2.5 text-[13px] font-semibold ${
            d.p.voie === v ? "border-white bg-white text-nuit" : "border-white/20 bg-transparent text-brume"
          }`}
        >
          {v === "pub" ? "Publicité" : "Contenu"}
        </button>
      ))}
    </div>
  );
}

export function Cadre({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const monte = useMonte();
  const d = useDossier();

  // Nouvel onglet : on reprend sa boutique sauvegardée (sinon, le profil d'exemple s'affiche).
  useEffect(() => {
    demarrerSauvegarde();
    reprendre();
  }, []);

  return (
    <div className="flex min-h-dvh">
      {/* Ordinateur : barre latérale */}
      <aside className="sticky top-0 hidden h-dvh w-[260px] flex-none flex-col gap-8 border-r border-white/[.08] bg-[rgba(10,11,18,.6)] px-4 py-6 backdrop-blur-xl lg:flex">
        <Link href="/" aria-label="FirstShop, accueil" className="flex min-h-11 items-center px-2 no-underline">
          <Logo />
        </Link>
        <nav aria-label="Espace" className="flex flex-col gap-1">
          {ONGLETS.map((o) => {
            const on = actif(chemin, o.href);
            const Icone = o.icone;
            return (
              <Link
                key={o.href}
                href={o.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-[16px] font-semibold no-underline transition-colors ${
                  on ? "bg-white text-nuit" : "text-brume hover:bg-white/[.06] hover:text-white"
                }`}
              >
                <Icone aria-hidden="true" size={20} strokeWidth={on ? 2.3 : 1.9} />
                {o.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          {monte && <BandeauPrototype />}
          {monte && (
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-3">
              <span className="flex size-10 flex-none items-center justify-center rounded-full bg-[#FFE9CF] text-[16px] font-bold text-nuit">
                {(d.p.prenom || "?").charAt(0)}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[15px] font-semibold">{d.p.prenom || "Toi"}</span>
                <span className="truncate text-sm text-brume">{d.p.nomBoutique}</span>
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Téléphone : barre du haut */}
        <header className="flex items-center justify-between px-4 pt-[max(12px,env(safe-area-inset-top))] pb-2 lg:hidden">
          <Link href="/" aria-label="FirstShop, accueil" className="flex min-h-11 items-center no-underline">
            <Logo />
          </Link>
          {monte && (
            <span
              aria-label={d.p.prenom || "Profil"}
              className="flex size-10 items-center justify-center rounded-full bg-[#FFE9CF] text-[16px] font-bold text-nuit"
            >
              {(d.p.prenom || "?").charAt(0)}
            </span>
          )}
        </header>

        <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col px-4 pt-3 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-6 lg:max-w-[1320px] lg:px-10 lg:pt-10 lg:pb-12 xl:px-14">
          {children}
          {monte && !chemin.startsWith("/espace/coach") && (
            <div className="mt-10 lg:hidden">
              <BandeauPrototype />
            </div>
          )}
        </main>

        {/* Téléphone : 4 onglets en bas */}
        <nav
          aria-label="Espace"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-white/[.08] bg-[rgba(10,11,18,.85)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto grid max-w-[520px] grid-cols-4">
            {ONGLETS.map((o) => {
              const on = actif(chemin, o.href);
              const Icone = o.icone;
              return (
                <Link
                  key={o.href}
                  href={o.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-[12px] font-semibold no-underline transition-colors ${
                    on ? "text-white" : "text-[#8f95ad]"
                  }`}
                >
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${on ? "bg-white text-nuit" : ""}`}>
                    <Icone aria-hidden="true" size={19} strokeWidth={on ? 2.3 : 1.9} />
                  </span>
                  {o.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
