"use client";

// Une boutique ouverte en grand, comme dans un vrai navigateur : vue téléphone ou vue ordinateur (1280 px réduite).
// Sert à se projeter sur un modèle (boutique d'exemple) et à voir sa propre boutique.

import { AnimatePresence, motion } from "motion/react";
import { Check, Lock, Monitor, Smartphone, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { slug, type Niche, type Produit, type Style, type TextesBoutique } from "@/lib/catalogue";
import { DOMAINE_BOUTIQUES } from "@/lib/a-fixer";
import { ApercuBoutique } from "./ApercuBoutique";
import { Telephone } from "./Cadres";

const COURBE = [0.2, 0.7, 0.2, 1] as const;
const LARGEUR_PC = 1280;

type Boutique = { style: Style; nom: string; niche: Niche; produit: Produit; textes?: TextesBoutique };

function VueOrdinateur({ b }: { b: Boutique }) {
  const cadre = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setLargeur(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={cadre} className="sans-barre h-full overflow-y-auto overscroll-contain" style={{ background: b.style.fond }}>
      {largeur > 0 && (
        <div style={{ width: LARGEUR_PC, zoom: largeur / LARGEUR_PC }}>
          <ApercuBoutique style={b.style} nom={b.nom} niche={b.niche} vedette={b.produit} textes={b.textes} variante="complet" echelle="14px" />
        </div>
      )}
    </div>
  );
}

export function PleinEcran({
  ouvert,
  fermer,
  boutique,
  titre,
  etiquette,
  action,
}: {
  ouvert: boolean;
  fermer: () => void;
  boutique: Boutique;
  titre: string;
  /** Petit texte à côté du titre, ex. « Exemple de boutique ». */
  etiquette?: string;
  /** Bouton d'action en haut à droite (ex. « Choisir ce modèle »). */
  action?: ReactNode;
}) {
  // Sur ordinateur, on ouvre en vue ordinateur ; sur téléphone, en vue téléphone.
  const [vue, setVue] = useState<"tel" | "pc">(() => (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches ? "pc" : "tel"));

  useEffect(() => {
    if (!ouvert) return;
    const echap = (ev: KeyboardEvent) => ev.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", echap);
      document.body.style.overflow = "";
    };
  }, [ouvert, fermer]);

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={titre}
          className="fixed inset-0 z-[60] flex flex-col bg-[#07080d]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Barre du haut */}
          <div className="flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/10 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button type="button" aria-label="Fermer" onClick={fermer} className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-white/15 bg-transparent text-white hover:border-white/40">
                <X aria-hidden="true" size={18} strokeWidth={2.2} />
              </button>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[16px] font-semibold text-white">{titre}</span>
                {etiquette && <span className="truncate text-[13px] text-brume">{etiquette}</span>}
              </span>
            </div>
            <div className="order-3 flex w-full items-center justify-between gap-3 sm:order-none sm:w-auto">
              <div role="radiogroup" aria-label="Voir sur" className="flex rounded-full border border-white/15 bg-white/[.05] p-1">
                {(
                  [
                    { v: "tel", l: "Téléphone", I: Smartphone },
                    { v: "pc", l: "Ordinateur", I: Monitor },
                  ] as const
                ).map(({ v, l, I }) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={vue === v}
                    onClick={() => setVue(v)}
                    className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-0 px-3.5 text-[15px] font-semibold transition-colors ${vue === v ? "bg-white text-nuit" : "bg-transparent text-brume hover:text-white"}`}
                  >
                    <I aria-hidden="true" size={16} strokeWidth={2} />
                    {l}
                  </button>
                ))}
              </div>
              <span className="sm:hidden">{action}</span>
            </div>
            <span className="hidden sm:block">{action}</span>
          </div>

          {/* La boutique */}
          <div className="relative min-h-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={vue} className="absolute inset-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: COURBE }}>
                {vue === "tel" ? (
                  <div className="flex h-full items-center justify-center p-4">
                    <div className="h-full max-h-[820px]" style={{ aspectRatio: "9.6/19.4" }}>
                      <Telephone fond={boutique.style.fond} texte={boutique.style.texte} rapport="auto" defile className="h-full">
                        <ApercuBoutique style={boutique.style} nom={boutique.nom} niche={boutique.niche} vedette={boutique.produit} textes={boutique.textes} variante="complet" />
                      </Telephone>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col p-3 sm:p-5">
                    <div className="flex h-full flex-col overflow-hidden rounded-[14px] border border-white/15 bg-[#12131a]">
                      <div className="flex flex-none items-center gap-3 border-b border-white/10 px-4 py-2">
                        <span className="flex gap-1.5" aria-hidden="true">
                          <span className="size-2.5 rounded-full bg-white/20" />
                          <span className="size-2.5 rounded-full bg-white/20" />
                          <span className="size-2.5 rounded-full bg-white/20" />
                        </span>
                        <span className="mx-auto flex max-w-[70%] items-center gap-1.5 truncate rounded-full bg-white/[.07] px-3.5 py-1 text-[13px] text-brume">
                          <Lock aria-hidden="true" size={11} strokeWidth={2.4} className="flex-none" />
                          <span className="truncate">
                            {slug(boutique.nom)}.{DOMAINE_BOUTIQUES}
                          </span>
                        </span>
                        <span className="w-[42px]" aria-hidden="true" />
                      </div>
                      <div className="min-h-0 flex-1">
                        <VueOrdinateur b={boutique} />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Bouton « Choisir ce modèle » pour la barre du haut. */
export function BoutonChoisir({ choisi, onClick, label = "Choisir ce modèle" }: { choisi: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-0 px-5 text-[15px] font-semibold whitespace-nowrap transition-colors ${choisi ? "bg-orange text-nuit" : "bg-white text-nuit"}`}
    >
      {choisi && <Check aria-hidden="true" size={16} strokeWidth={3} />}
      {choisi ? (
        "Choisi"
      ) : (
        <>
          <span className="sm:hidden">Choisir</span>
          <span className="hidden sm:inline">{label}</span>
        </>
      )}
    </button>
  );
}
