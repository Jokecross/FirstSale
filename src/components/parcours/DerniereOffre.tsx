"use client";

// La dernière offre : s'il quitte le paiement sans payer (croix, retour, souris vers la sortie sur ordinateur),
// on lui propose UNE fois son 1er mois à 15,90 € au lieu de 24,90 €. Vraie remise, pas de compte à rebours :
// « Cette offre ne s'affiche qu'une fois » est vrai (parcours.derniereOffre, gardé dans sa sauvegarde).
// On lui rappelle ce qui est déjà prêt pour lui, avec ses propres réponses.

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { PastilleGarantie } from "@/components/Garantie";
import { MENTION_PAIEMENT } from "@/lib/a-fixer";
import { echoRevelation, objectifDe } from "@/lib/echos";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { DERNIERE_OFFRE } from "@/lib/whop-formules";
import { AFixer, COURBE } from "./ui";

export function FenetreDerniereOffre({
  ouverte,
  e,
  p,
  onAccepter,
  onRefuser,
}: {
  ouverte: boolean;
  e: EtatParcours;
  p: Profil;
  onAccepter: () => void;
  onRefuser: () => void;
}) {
  const bouton = useRef<HTMLButtonElement>(null);
  const echo = echoRevelation(e);
  const pret = [
    `Ta boutique ${p.nomBoutique}, à ton nom`,
    p.voie === "pub" ? "Ta première pub, déjà créée" : "Ta première vidéo, déjà écrite",
    e.choix.objectif === 3 ? "Ton plan, pour apprendre en faisant" : `Ton plan pour ${objectifDe(e)}`,
    "Ton coach, dès que tu coinces",
  ];

  useEffect(() => {
    if (!ouverte) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    bouton.current?.focus();
    const touche = (ev: KeyboardEvent) => ev.key === "Escape" && onRefuser();
    window.addEventListener("keydown", touche);
    return () => {
      document.body.style.overflow = avant;
      window.removeEventListener("keydown", touche);
    };
  }, [ouverte, onRefuser]);

  function accepter() {
    if (!e.accord) {
      const c = document.getElementById("accord-offre");
      c?.classList.remove("rappel");
      void c?.offsetWidth;
      c?.classList.add("rappel");
      return;
    }
    onAccepter();
  }

  return (
    <AnimatePresence>
      {ouverte && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-offre"
            className="flex max-h-[94dvh] w-full max-w-[500px] flex-col gap-5 overflow-y-auto rounded-t-[28px] border border-[var(--trait)] bg-[#0c0e16] px-5 pt-6 pb-[max(20px,env(safe-area-inset-bottom))] sm:rounded-[28px] sm:px-7"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: COURBE }}
          >
            <div className="flex flex-col gap-2 text-center">
              <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">Une dernière offre</p>
              <h2 id="titre-offre" className="m-0 text-[28px] leading-[1.15] font-bold text-white">
                {p.prenom ? `${p.prenom}, ton` : "Ton"} premier mois à {DERNIERE_OFFRE.prix}
              </h2>
              <p className="m-0 text-[16px] leading-normal text-brume">
                Au lieu de {DERNIERE_OFFRE.ensuite}. Ensuite {DERNIERE_OFFRE.ensuite} par mois, et tu arrêtes quand tu veux.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-[var(--r-case)] border border-[var(--trait)] bg-white/[.04] p-4">
              {echo && <p className="m-0 text-[15px] leading-snug text-white">{echo}</p>}
              <p className="m-0 text-[14px] font-semibold text-brume">Tout est déjà prêt :</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {pret.map((l) => (
                  <li key={l} className="flex items-start gap-2.5 text-[15px] leading-snug text-white">
                    <Check aria-hidden="true" size={17} strokeWidth={2.6} className="mt-0.5 flex-none text-orange" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-center">
              <PastilleGarantie />
            </div>

            {!e.accord && (
              <label
                id="accord-offre"
                className="flex cursor-pointer items-start gap-3 rounded-[var(--r-case)] border border-[var(--trait)] bg-[var(--voile)] p-4 text-[14px] leading-normal text-brume"
              >
                <input
                  type="checkbox"
                  checked={e.accord}
                  onChange={(ev) => parcours.accepter(ev.target.checked)}
                  className="mt-0.5 size-5 flex-none cursor-pointer accent-white"
                />
                <span>
                  <AFixer>{MENTION_PAIEMENT}</AFixer>{" "}
                  <a href="/cgv" target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-2">
                    Lire les conditions
                  </a>
                </span>
              </label>
            )}

            <div className="flex flex-col items-center gap-2">
              <button
                ref={bouton}
                type="button"
                onClick={accepter}
                className="group flex h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white px-6 text-[17px] font-semibold text-nuit transition-transform duration-200 hover:-translate-y-px active:scale-[.99]"
              >
                Je prends mon 1er mois à {DERNIERE_OFFRE.prix}
                <ArrowRight aria-hidden="true" size={19} strokeWidth={2.4} className="flex-none transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={onRefuser}
                className="min-h-11 cursor-pointer border-0 bg-transparent px-4 text-[15px] font-medium text-brume underline underline-offset-4 hover:text-white"
              >
                Non merci
              </button>
              <p className="m-0 text-[13px] text-[#8f95ad]">Cette offre ne s’affiche qu’une fois.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
