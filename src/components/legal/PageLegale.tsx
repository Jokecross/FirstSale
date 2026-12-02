// Gabarit des pages légales de FirstShop : titre, date, sections courtes, liens entre pages.
// Les informations de société viennent de SOCIETE (a-fixer.ts) et s'affichent entre crochets tant qu'elles manquent.

import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@brand/Logo";
import { AFixer } from "@/components/parcours/ui";

export type Section = { titre: string; contenu: ReactNode; id?: string };

export const S = ({ children }: { children: string }) => <AFixer>{children}</AFixer>;

export function PageLegale({ titre, maj, sections }: { titre: string; maj: string; sections: Section[] }) {
  return (
    <div className="min-h-dvh bg-nuit">
      <div className="mx-auto flex max-w-[760px] flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
        <Link href="/" aria-label="FirstShop, accueil" className="flex min-h-11 w-fit items-center no-underline">
          <Logo />
        </Link>
        <header className="flex flex-col gap-2">
          <h1 className="m-0 text-[clamp(30px,7vw,44px)] leading-tight font-bold tracking-[-0.03em]">{titre}</h1>
          <p className="m-0 text-[15px] text-brume">Mise à jour le {maj}</p>
        </header>
        <div className="flex flex-col gap-7">
          {sections.map((s) => (
            <section key={s.titre} id={s.id} className="flex scroll-mt-6 flex-col gap-2.5">
              <h2 className="m-0 text-[20px] font-bold text-white">{s.titre}</h2>
              <div className="flex flex-col gap-2.5 text-[16px] leading-relaxed text-white/85 [&_li]:ml-5 [&_li]:list-disc [&_p]:m-0 [&_ul]:m-0 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:p-0">
                {s.contenu}
              </div>
            </section>
          ))}
        </div>
        <nav aria-label="Pages légales" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-6 text-[15px]">
          <Link href="/mentions-legales" className="min-h-11 content-center text-brume hover:text-white">Mentions légales</Link>
          <Link href="/cgv" className="min-h-11 content-center text-brume hover:text-white">Conditions générales de vente</Link>
          <Link href="/confidentialite" className="min-h-11 content-center text-brume hover:text-white">Confidentialité</Link>
        </nav>
      </div>
    </div>
  );
}
