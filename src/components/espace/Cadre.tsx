"use client";

// Le cadre de l'espace : 4 onglets en bas sur téléphone, barre latérale sur ordinateur.

import { Clapperboard, Megaphone, MessageCircle, Store, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@brand/Logo";
import { useDossier, useMonte } from "@/lib/dossier";
import { useParcours } from "@/lib/parcours-store";
import { demarrerSauvegarde, reprendre, repriseAVenir, useReprise } from "@/lib/sauvegarde";

function onglets(voie: "pub" | "contenu"): { href: string; label: string; icone: LucideIcon }[] {
  return [
    { href: "/espace", label: "Aujourd’hui", icone: Sun },
    { href: "/espace/boutique", label: "Ma boutique", icone: Store },
    voie === "pub" ? { href: "/espace/pub", label: "Ma pub", icone: Megaphone } : { href: "/espace/pub", label: "Mes vidéos", icone: Clapperboard },
    { href: "/espace/coach", label: "Coach", icone: MessageCircle },
  ];
}

function actif(chemin: string, href: string) {
  return href === "/espace" ? chemin === "/espace" : chemin.startsWith(href);
}

/** L'espace est réservé aux boutiques payées. Sinon : on le renvoie vers sa boutique ou vers l'accueil. */
function Porte({ titre, texte, lien, action }: { titre: string; texte: string; lien: string; action: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <Logo />
      <h1 className="m-0 max-w-[460px] text-[clamp(26px,6vw,34px)] leading-tight font-bold">{titre}</h1>
      <p className="m-0 max-w-[420px] text-[17px] leading-normal text-brume">{texte}</p>
      <Link href={lien} className="flex h-[56px] items-center rounded-full bg-white px-7 text-[17px] font-semibold text-nuit no-underline">
        {action}
      </Link>
    </div>
  );
}

export function Cadre({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const monte = useMonte();
  const d = useDossier();
  const parcoursFait = useParcours();
  const reprise = useReprise();
  const ONGLETS = onglets(d.p.voie);

  // Nouvel onglet : on reprend sa boutique sauvegardée (sinon, le profil d'exemple s'affiche).
  useEffect(() => {
    demarrerSauvegarde();
    reprendre();
  }, []);

  if (!monte) return <div className="min-h-dvh" />;
  if (reprise || repriseAVenir())
    return (
      <p role="status" className="flex min-h-dvh items-center justify-center text-[17px] text-brume">
        On retrouve ta boutique…
      </p>
    );
  if (d.exemple)
    return (
      <Porte
        titre="Ta boutique n’est pas sur cet appareil"
        texte="Crée ta boutique en quelques minutes. Si tu l’as déjà créée, ouvre FirstShop sur l’appareil où tu l’as faite."
        lien="/"
        action="Créer ma boutique"
      />
    );
  if (!parcoursFait.payee)
    return (
      <Porte
        titre={`${d.p.nomBoutique} t’attend`}
        texte="Ton espace s’ouvre dès que ta boutique est mise en ligne."
        lien="/parcours"
        action="Mettre ma boutique en ligne"
      />
    );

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
