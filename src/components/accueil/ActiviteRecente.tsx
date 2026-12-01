"use client";

// Notification d'activité en bas de la page d'accueil : une à la fois, qui change toutes les
// quelques secondes. Vrais événements si on en a ; sinon exemples, étiquetés « Exemple ».
// Masquée sur les téléphones à écran court (moins de 720 px de haut) pour ne pas couvrir le texte.

import { AnimatePresence, motion } from "motion/react";
import { Package, ShoppingBag, Store, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { AFFICHER_EXEMPLES, ACTIONS, EVENEMENTS, EXEMPLES, type TypeEvenement } from "@/lib/activite";

const COURBE = [0.2, 0.7, 0.2, 1] as const;
const INTERVALLE = 4200; // ms entre deux notifications
const DELAI_DEPART = 2200; // ms avant la première (laisser le titre se poser)

const ICONES: Record<TypeEvenement, LucideIcon> = { boutique: Store, produit: Package, vente: ShoppingBag };

// Couleur de l'avatar : tirée du dégradé de la charte
const TEINTES = ["#FFE9CF", "#FF9A4D", "#FF5FA8", "#C9B8FF", "#8FE3D0"];

export function ActiviteRecente() {
  const reels = EVENEMENTS.length > 0;
  const liste = reels ? EVENEMENTS : AFFICHER_EXEMPLES ? EXEMPLES : [];
  const [index, setIndex] = useState(-1); // -1 : rien d'affiché au chargement

  useEffect(() => {
    if (liste.length === 0) return;
    let id = 0;
    const depart = window.setTimeout(() => {
      setIndex(0);
      id = window.setInterval(() => {
        if (!document.hidden) setIndex((i) => (i + 1) % liste.length);
      }, INTERVALLE);
    }, DELAI_DEPART);
    return () => {
      clearTimeout(depart);
      clearInterval(id);
    };
  }, [liste.length]);

  if (liste.length === 0) return null;
  const ev = index >= 0 ? liste[index] : null;
  const Icone = ev ? ICONES[ev.type] : Store;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-[2] flex justify-center px-4 max-sm:[@media(max-height:720px)]:hidden sm:bottom-6 sm:left-6 sm:right-auto sm:justify-start sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {ev && (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 14, scale: 0.97, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.5, ease: COURBE } }}
            exit={{ opacity: 0, y: 8, scale: 0.98, filter: "blur(4px)", transition: { duration: 0.3, ease: "easeIn" } }}
            className="notif-verre pointer-events-auto flex w-full max-w-[380px] items-center gap-3 rounded-2xl py-2.5 pr-3.5 pl-2.5"
          >
            {/* Avatar : initiale du prénom */}
            <span
              aria-hidden="true"
              className="relative flex size-10 flex-none items-center justify-center rounded-full text-[16px] font-bold text-nuit"
              style={{ background: TEINTES[index % TEINTES.length] }}
            >
              {ev.prenom.charAt(0)}
              <span className="absolute -right-1 -bottom-1 flex size-[20px] items-center justify-center rounded-full border-2 border-[#12131d] bg-white text-nuit">
                <Icone size={11} strokeWidth={2.4} />
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              {/* Ligne 1 : qui, où, et l'étiquette « Exemple » */}
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[14px] font-semibold text-white">
                  {ev.prenom}
                  {ev.ville && <span className="font-medium text-brume"> · {ev.ville}</span>}
                </span>
                {!reels && (
                  <span className="flex-none rounded-md border border-white/20 px-1.5 py-px text-[12px] font-semibold text-brume">
                    Exemple
                  </span>
                )}
              </span>
              {/* Ligne 2 : l'action en entier, et quand */}
              <span className="text-[14px] leading-snug text-[#dfe1ea]">
                {ACTIONS[ev.type]}
                <span className="block text-[#8f95ad]">{ev.quand}</span>
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
