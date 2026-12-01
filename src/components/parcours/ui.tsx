"use client";

// Briques communes aux écrans du parcours.

import { AnimatePresence, motion } from "motion/react";
import { Check, Sparkles, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PROTOTYPE } from "@/lib/a-fixer";

export const COURBE = [0.2, 0.7, 0.2, 1] as const;

export const TITRE =
  "m-0 text-balance font-display text-[clamp(24px,6.9vw,40px)] font-bold leading-[1.12] tracking-[-0.03em]";
export const AIDE = "m-0 text-[17px] leading-normal text-brume";

export function EnTete({ titre, aide, sur }: { titre: ReactNode; aide?: ReactNode; sur?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      {sur && <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">{sur}</p>}
      <h1 className={TITRE}>{typeof titre === "string" ? <PointRapproche texte={titre} /> : titre}</h1>
      {aide && <p className={AIDE}>{aide}</p>}
    </div>
  );
}

/** Le point final est rapproché : avec l'approche serrée, il paraît décollé en Plus Jakarta Sans. */
export function PointRapproche({ texte }: { texte: string }) {
  if (!texte.endsWith(".")) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, -1)}
      <span className="-ml-[0.06em]">.</span>
    </>
  );
}

/** Encadré d'encouragement (orangé). */
export function Encadre({ children, icone: Icone = Sparkles }: { children: ReactNode; icone?: LucideIcon }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] px-[18px] py-4 text-base leading-normal text-creme">
      <Icone aria-hidden="true" size={18} strokeWidth={1.8} className="mt-[3px] flex-none text-orange" />
      <span>{children}</span>
    </div>
  );
}

/** Message d'encouragement qui apparaît quand une réponse est choisie. */
export function MessageAnime({ message }: { message?: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: COURBE } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          role="status"
        >
          <Encadre>{message}</Encadre>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Carte sombre (listes, récapitulatifs). */
export function Carte({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[var(--r-carte)] border border-[var(--trait)] bg-white/[.04] p-5 sm:p-6 ${className}`}>{children}</div>
  );
}

/** Petite mention « prototype » sur les écrans simulés (compte, paiement). */
export function NotePrototype({ children }: { children: ReactNode }) {
  if (!PROTOTYPE) return null;
  return (
    <p className="m-0 rounded-xl border border-dashed border-white/20 px-3.5 py-2.5 text-center text-sm leading-normal text-[#8f95ad]">
      Prototype · {children}
    </p>
  );
}

/** Valeur à fixer par le fondateur : affichée telle quelle, bien visible. */
export function AFixer({ children }: { children: ReactNode }) {
  const texte = String(children);
  if (!texte.startsWith("[")) return <>{children}</>;
  return (
    <span className="rounded-md border border-dashed border-orange/60 bg-orange/10 px-1.5 py-0.5 font-semibold text-creme">{texte}</span>
  );
}

function Coche({ choisie, carre }: { choisie: boolean; carre: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-[22px] flex-none items-center justify-center border-2 transition-colors duration-200 ${
        carre ? "rounded-[7px]" : "rounded-full"
      } ${choisie ? "border-white bg-white" : "border-white/30"}`}
    >
      <AnimatePresence initial={false}>
        {choisie && (
          <motion.span
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 520, damping: 22 }}
            className="flex"
          >
            <Check size={14} strokeWidth={3.2} className="text-nuit" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/** Réponse : tuile (icône en haut, texte en bas) sur deux colonnes, ligne sur une colonne. */
export function Case({
  label,
  Icone,
  tuile,
  choisie,
  multiple = false,
  onClick,
}: {
  label: string;
  Icone?: LucideIcon;
  tuile: boolean;
  choisie: boolean;
  multiple?: boolean;
  onClick: () => void;
}) {
  const pastille = Icone && (
    <span
      aria-hidden="true"
      className={`flex size-10 flex-none items-center justify-center rounded-xl border transition-colors duration-200 court:size-9 ${
        choisie ? "border-white bg-white text-nuit" : "border-white/10 bg-white/[.06] text-brume group-hover:text-white"
      }`}
    >
      <Icone size={20} strokeWidth={1.8} />
    </span>
  );

  return (
    <motion.button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={choisie}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      animate={{ scale: choisie ? [0.97, 1.02, 1] : 1 }}
      transition={{ duration: 0.35, ease: COURBE }}
      className={`group relative flex cursor-pointer rounded-[var(--r-case)] border text-left text-[17px] font-medium leading-snug text-white transition-[border-color,background-color,box-shadow] duration-200 ${
        tuile ? "min-h-[108px] flex-col justify-between gap-3 p-3.5 sm:min-h-[116px] sm:p-4 court:min-h-[88px] court:gap-2 court:p-3" : "min-h-[72px] items-center gap-3.5 px-3.5 py-3 sm:px-4 court:min-h-[56px] court:py-1.5"
      } ${
        choisie
          ? "border-white bg-white/[.10] shadow-[0_8px_30px_-8px_rgba(255,255,255,.18)]"
          : "border-[var(--trait)] bg-[var(--voile)] hover:border-white/30 hover:bg-white/[.06]"
      }`}
    >
      {tuile ? (
        <>
          <span className="flex w-full items-start justify-between gap-2">
            {pastille}
            <Coche choisie={choisie} carre={multiple} />
          </span>
          <span className="w-full pr-1">{label}</span>
        </>
      ) : (
        <>
          {pastille}
          <span className="flex-1">{label}</span>
          <Coche choisie={choisie} carre={multiple} />
        </>
      )}
    </motion.button>
  );
}

/** Liste de lignes qui se cochent une à une (écrans d'attente et de construction). */
export function ListeQuiSeCoche({ lignes, faites }: { lignes: string[]; faites: number }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {lignes.map((l, i) => {
        const faite = i < faites;
        const enCours = i === faites;
        return (
          <motion.li
            key={l}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: COURBE, delay: i * 0.08 }}
            className={`flex min-h-[60px] items-center gap-3.5 rounded-[var(--r-case)] border px-4 text-[17px] font-medium transition-colors duration-300 ${
              faite ? "border-white/25 bg-white/[.07] text-white" : "border-[var(--trait)] bg-[var(--voile)] text-brume"
            }`}
          >
            <span
              className={`flex size-[22px] flex-none items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                faite ? "border-white bg-white" : "border-white/25"
              }`}
            >
              {faite ? (
                <motion.span initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 22 }} className="flex">
                  <Check size={14} strokeWidth={3.2} className="text-nuit" />
                </motion.span>
              ) : enCours ? (
                <span className="size-2.5 animate-pulse rounded-full bg-orange" />
              ) : null}
            </span>
            {l}
          </motion.li>
        );
      })}
    </ul>
  );
}
