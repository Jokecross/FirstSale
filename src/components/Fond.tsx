"use client";

// Le fond : trois halos colorés flous en bas de l'écran, sur l'accueil seulement.
// Il vit dans le layout, donc il ne se recharge pas d'une page à l'autre :
// En passant au parcours, ils s'éteignent doucement ; une lueur très douce s'allume en haut de l'écran.

import { motion } from "motion/react";
import { usePathname } from "next/navigation";

const COURBE = [0.2, 0.7, 0.2, 1] as const;

export function Fond() {
  const accueil = usePathname() === "/";

  return (
    // Le fond dépasse de 240 px sous l'écran : sur iPhone, les halos continuent sous la barre de Safari
    // (au lieu d'une bande noire qui coupe le dégradé). Les halos sont décalés d'autant pour rester au même endroit.
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 bottom-[-240px] overflow-hidden">
      {/* Trois halos flous qui dérivent lentement : page d'accueil seulement */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: accueil ? 1 : 0 }}
        transition={{ duration: 0.9, ease: COURBE }}
      >
        <div
          className="halo"
          style={{ left: "-8vw", bottom: "calc(240px - 4vh)", width: "46vw", height: "calc(46vh + 180px)", background: "var(--lueur-bleue)", opacity: 0.75 }}
        />
        <div
          className="halo"
          style={{ left: "30vw", bottom: "calc(240px + 2vh)", width: "40vw", height: "40vh", background: "var(--lueur-rose)", opacity: 0.6, animationDuration: "23s" }}
        />
        <div
          className="halo"
          style={{
            right: "-8vw", bottom: "calc(240px - 4vh)", width: "46vw", height: "calc(46vh + 180px)", background: "var(--lueur-orange)", opacity: 0.75,
            animationDuration: "20s", animationDirection: "alternate-reverse",
          }}
        />
        {/* Prolongement sous l'écran : la couleur des halos continue jusqu'en bas, sans bord net */}
        <div
          className="absolute inset-x-0 bottom-0 h-[300px]"
          style={{ background: "linear-gradient(90deg, rgba(36,80,255,.45), rgba(255,61,154,.35) 50%, rgba(255,90,31,.45))", filter: "blur(40px)" }}
        />
      </motion.div>

      {/* Parcours : une lueur chaude très douce en haut de l'écran, derrière le titre */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[70svh]"
        initial={false}
        animate={{ opacity: accueil ? 0 : 1 }}
        transition={{ duration: 0.9, ease: COURBE }}
        style={{
          background:
            "radial-gradient(70% 60% at 50% -12%, rgba(255,140,90,.16), rgba(140,80,255,.08) 45%, transparent 75%)",
        }}
      />
    </div>
  );
}
