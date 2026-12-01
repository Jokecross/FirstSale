"use client";

// Page « /tarifs » : les trois formules, ce qu'elles contiennent, et les garanties de remboursement.
// (Socle commun, coûts en plus et questions fréquentes : retirés à la demande de Martin le 30/11 ;
// les coûts en plus restent annoncés avant le paiement, à l'écran de l'offre.) Mêmes prix et mêmes contenus que l'écran de l'offre (src/lib/a-fixer.ts).
// On ne paie pas ici : le paiement se fait à la fin du parcours, après avoir vu sa boutique.

import { motion } from "motion/react";
import { ArrowRight, Check, Eye, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { Logo } from "@brand/Logo";
import { PiedDePage } from "@/components/PiedDePage";
import { AFixer, PointRapproche } from "@/components/parcours/ui";
import { FORMULE_RECOMMANDEE, FORMULES, GARANTIE, GARANTIE_DETAIL } from "@/lib/a-fixer";
import { PastilleGarantie } from "@/components/Garantie";
import { parcours } from "@/lib/parcours-store";
import "@/components/accueil/saisie.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;
const monter = (delai: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, ease: COURBE, delay: delai },
});

function Titre({ sur, children, sous }: { sur: string; children: string; sous?: string }) {
  return (
    <motion.div {...monter(0)} className="flex flex-col gap-2.5">
      <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">{sur}</p>
      <h2 className="m-0 text-balance text-[clamp(26px,5.5vw,40px)] font-bold leading-[1.1] tracking-[-0.03em]">
        <PointRapproche texte={children} />
      </h2>
      {sous && <p className="m-0 text-[17px] leading-normal text-brume">{sous}</p>}
    </motion.div>
  );
}

export function Tarifs() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre du haut, comme sur l'accueil */}
      <header className="px-3 pt-[max(12px,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
        <div className="barre-verre mx-auto flex max-w-[1120px] items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-3.5 sm:pl-4">
          <Link href="/" aria-label="FirstSale, accueil" className="flex min-h-11 items-center no-underline">
            <Logo />
          </Link>
          <nav className="flex items-center gap-0.5 text-[15px] font-medium sm:gap-1">
            <Link
              href="/connexion"
              aria-label="Connexion"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-brume no-underline transition-colors hover:bg-white/[.07] hover:text-white sm:px-4"
            >
              {/* Sur téléphone, une icône ; sur ordinateur, le mot (comme sur l'accueil) */}
              <UserRound aria-hidden="true" size={20} strokeWidth={1.9} className="sm:hidden" />
              <span className="hidden sm:inline">Connexion</span>
            </Link>
            <Link
              href="/parcours"
              className="bouton-halo ml-1 flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4.5 font-semibold text-nuit no-underline transition-transform duration-200 hover:-translate-y-px"
            >
              Commencer
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-20 px-5 pt-12 pb-24 sm:px-6 sm:pt-16 lg:gap-28">
        {/* En-tête */}
        <motion.div {...monter(0)} className="mx-auto flex max-w-[720px] flex-col items-center gap-4 text-center">
          <h1 className="m-0 text-balance text-[clamp(32px,7.6vw,60px)] font-bold leading-[1.06] tracking-[-0.035em]">
            Un prix clair, jusqu’à ta première vente<span className="-ml-[0.06em]">.</span>
          </h1>
          <p className="m-0 max-w-[560px] text-[17px] leading-normal text-brume sm:text-[19px]">
            Ta boutique, ton parcours et ton coach. Tu choisis la durée, et tu ne paies qu’après avoir vu ta boutique.
          </p>
          <PastilleGarantie className="mt-1" />
        </motion.div>

        {/* Les trois formules */}
        <section aria-label="Formules" className="-mt-6 flex flex-col gap-6 lg:-mt-12">
          <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch lg:gap-5">
            {FORMULES.map((f, i) => {
              const vedette = i === FORMULE_RECOMMANDEE;
              const lignes = [f.plus.produits, f.plus.photos, f.plus.resume];
              return (
                <motion.div
                  key={f.id}
                  {...monter(0.05 + i * 0.08)}
                  className={`relative flex rounded-[28px] p-[1.5px] ${vedette ? "order-first bg-[linear-gradient(140deg,#FFE9CF,#FF9A4D_50%,#FF5FA8)] shadow-[0_30px_80px_-30px_rgba(255,120,90,.65)] lg:order-none lg:-my-4" : ""}`}
                >
                  {vedette && (
                    <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,#FFE9CF,#FF9A4D)] px-3.5 py-1 text-[13px] font-bold whitespace-nowrap text-nuit">
                      Recommandée
                    </span>
                  )}
                  <div
                    className={`flex w-full flex-col gap-6 rounded-[27px] p-6 sm:p-7 ${
                      vedette ? "bg-[linear-gradient(170deg,#1d1a28_0%,#111219_55%)] lg:py-10" : "border border-[var(--trait)] bg-white/[.03]"
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      <p className="m-0 text-[22px] font-bold tracking-[-0.02em]">{f.nom}</p>
                      <p className="m-0 text-[15px] text-brume">{f.detail}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="m-0 flex items-baseline gap-1.5">
                        <span className={`font-bold tracking-[-0.03em] ${vedette ? "text-[48px]" : "text-[40px]"}`}>
                          <AFixer>{f.prixParJour}</AFixer>
                        </span>
                        <span className="text-[16px] font-medium text-brume">/ jour</span>
                      </p>
                      <p className="m-0 text-[15px] text-brume">
                        <AFixer>{f.total}</AFixer>
                        {f.parMois ? ` au total, soit ${f.parMois} par mois` : " pour le mois"}
                      </p>
                    </div>
                    <Link
                      href="/parcours"
                      onClick={() => parcours.choisir("formule", i)}
                      className={`group flex h-14 items-center justify-center gap-2 rounded-full text-[16px] font-semibold no-underline transition-[transform,background-color] duration-200 hover:-translate-y-px ${
                        vedette ? "bg-white text-nuit" : "border border-white/25 text-white hover:bg-white/[.07]"
                      }`}
                    >
                      Créer ma boutique
                      <ArrowRight aria-hidden="true" size={18} strokeWidth={2.4} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                    <ul className="m-0 flex list-none flex-col gap-3 border-t border-white/10 p-0 pt-6">
                      <li className="flex items-start gap-3 text-[15px] leading-snug font-semibold">
                        <Check aria-hidden="true" size={18} strokeWidth={2.6} className="mt-px flex-none text-white" />
                        Ta boutique, ton parcours et ton coach
                      </li>
                      {lignes.map((l) => (
                        <li key={l} className={`flex items-start gap-3 text-[15px] leading-snug ${vedette ? "text-white" : "text-brume"}`}>
                          <Check aria-hidden="true" size={18} strokeWidth={2.6} className={`mt-px flex-none ${vedette ? "text-orange" : "text-white/45"}`} />
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Garanties de remboursement : la seule question qu'on traite ici, en clair et en taille normale */}
        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
          <Titre sur="Remboursement" sous="Les conditions tiennent en une phrase, sans petits caractères.">
            Quelles sont les garanties de remboursement ?
          </Titre>
          <motion.div
            {...monter(0.08)}
            className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[linear-gradient(160deg,#1c1828_0%,#101119_65%)] p-6 sm:p-8"
          >
            <span aria-hidden="true" className="absolute -top-20 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(255,154,77,.25),transparent_70%)]" />
            <div className="relative flex flex-col gap-6">
              <div className="flex items-start gap-4">
                <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-white text-nuit">
                  <ShieldCheck aria-hidden="true" size={24} strokeWidth={1.9} />
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold tracking-[0.06em] text-orange uppercase">Garantie FirstSale</span>
                  <span className="text-[21px] leading-snug font-bold tracking-[-0.01em]">{GARANTIE}</span>
                  <span className="text-[16px] leading-normal text-brume">{GARANTIE_DETAIL}</span>
                </span>
              </div>
              <div className="flex items-start gap-4 border-t border-white/10 pt-6">
                <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-white/[.08] text-white">
                  <Eye aria-hidden="true" size={22} strokeWidth={1.9} />
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="text-[19px] font-bold">Tu paies après avoir vu ta boutique</span>
                  <span className="text-[17px] leading-normal text-brume">
                    Tu la construis d’abord, gratuitement. Le paiement n’arrive qu’à la fin, si elle te plaît.
                  </span>
                </span>
              </div>
              <p className="m-0 border-t border-white/10 pt-5 text-[15px] leading-normal text-brume">
                Les conditions complètes sont dans nos{" "}
                <a href="#cgv" className="text-white underline underline-offset-2">
                  conditions de vente
                </a>
                .
              </p>
            </div>
          </motion.div>
        </section>
      </main>

      <PiedDePage />
    </div>
  );
}
