"use client";

// Seconde ligne du titre d'accueil : elle change toutes les quelques secondes.
// Les lettres de l'ancienne phrase s'envolent en se floutant, une à une ; celles de la
// nouvelle montent du flou. Le dégradé chaud reste continu sur toute la ligne : chaque
// lettre porte le dégradé à la largeur de la ligne, décalé de sa propre position.
//
// Les variantes ne doivent pas être plus larges que la première, sinon le titre passe sur
// 3 lignes sur téléphone (la taille du titre est calée sur « Obtiens tes premières ventes. »).

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./titre.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;

export const VARIANTES = [
  "Obtiens tes premières ventes.",
  "Trouve ton premier produit.",
  "Trouve tes premiers clients.",
];

const INTERVALLE = 3600; // ms entre deux phrases

/** Pose sur chaque lettre le dégradé à la largeur de la ligne, décalé de sa position. */
function caler(ligne: HTMLElement | null) {
  if (!ligne) return;
  const largeur = ligne.getBoundingClientRect().width;
  ligne.querySelectorAll<HTMLElement>("[data-lettre]").forEach((l) => {
    l.style.backgroundSize = `${largeur}px 100%`;
    l.style.backgroundPosition = `${-l.offsetLeft}px 0`;
  });
}

function Phrase({ texte, anime }: { texte: string; anime: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    caler(ref.current);
    const recaler = () => caler(ref.current);
    window.addEventListener("resize", recaler);
    document.fonts?.ready.then(recaler);
    return () => window.removeEventListener("resize", recaler);
  }, [texte]);

  const lettres = Array.from(texte);
  return (
    <motion.span
      ref={ref}
      // Ancienne et nouvelle phrase dans la même case de grille : elles se superposent pendant le passage
      className="relative col-start-1 row-start-1 inline-block justify-self-center whitespace-nowrap"
      initial={anime ? "cache" : false}
      animate="visible"
      exit="sorti"
    >
      {lettres.map((c, i) => (
        <motion.span
          key={i}
          data-lettre=""
          className={`lettre-chaude inline-block ${c === "." && i === lettres.length - 1 ? "-ml-[0.06em]" : ""}`}
          variants={{
            cache: { opacity: 0, y: "0.32em", filter: "blur(10px)" },
            visible: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.6, ease: COURBE, delay: 0.12 + i * 0.022 },
            },
            sorti: {
              opacity: 0,
              y: "-0.28em",
              filter: "blur(8px)",
              transition: { duration: 0.32, ease: "easeIn", delay: i * 0.012 },
            },
          }}
        >
          {c === " " ? " " : c}
        </motion.span>
      ))}
    </motion.span>
  );
}

export function LigneRotative() {
  const calme = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [aTourne, setATourne] = useState(false);

  useEffect(() => {
    if (calme) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setATourne(true);
      setIndex((i) => (i + 1) % VARIANTES.length);
    }, INTERVALLE);
    return () => window.clearInterval(id);
  }, [calme]);

  return (
    <span className="inline-grid" aria-hidden="true">
      <AnimatePresence initial={false}>
        <Phrase key={index} texte={VARIANTES[index]} anime={aTourne} />
      </AnimatePresence>
    </span>
  );
}
