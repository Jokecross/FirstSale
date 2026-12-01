"use client";

// Phase 2 — Ton point de départ : écrans 9 (attente), 10 (point de départ), 11 (parcours).

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight, Check, Clapperboard, Clock, Flag, Megaphone, PackageCheck, Sparkles, Store, Tag, Target, Trophy, type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { EtatParcours } from "@/lib/parcours-store";
import { atouts, motivation, reglages, type Profil } from "@/lib/profil";
import { QUESTIONS } from "@/lib/questions";
import { COURBE, EnTete, TITRE } from "../ui";

/** Lignes qui se cochent une à une, puis passe à l'écran suivant. */
export function useProgression(nb: number, pas: number, suivant: () => void, depart = 650) {
  const [faites, setFaites] = useState(0);
  useEffect(() => {
    const minuteurs = Array.from({ length: nb }, (_, i) => window.setTimeout(() => setFaites(i + 1), depart + i * pas));
    const fin = window.setTimeout(suivant, depart + nb * pas + 450);
    return () => {
      minuteurs.forEach(clearTimeout);
      clearTimeout(fin);
    };
    // suivant change à chaque rendu du parent : on ne relance pas pour autant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nb, pas]);
  return faites;
}

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Anneau dégradé qui tourne autour de l'initiale. */
export function Orbe({ initiale, icone: Icone = Sparkles, fini = false }: { initiale?: string; icone?: LucideIcon; fini?: boolean }) {
  return (
    <div className="relative size-[128px]">
      <motion.span
        aria-hidden="true"
        className="absolute -inset-6 rounded-full blur-2xl"
        style={{ background: "radial-gradient(circle, rgba(255,154,77,.35), rgba(255,95,168,.15) 55%, transparent 72%)" }}
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background: fini
            ? "conic-gradient(#FFE9CF, #FF9A4D, #FF5FA8, #FFE9CF)"
            : "conic-gradient(from 0deg, transparent 0deg, #FFE9CF 90deg, #FF9A4D 180deg, #FF5FA8 250deg, transparent 300deg)",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px))",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px))",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
      />
      <span className="absolute inset-[10px] flex items-center justify-center rounded-full border border-white/10 bg-[#11121a] text-[44px] font-bold tracking-[-0.03em]">
        {initiale ? initiale : <Icone aria-hidden="true" size={38} strokeWidth={1.6} />}
      </span>
    </div>
  );
}

/** Écran 9 : court (moins de 4 secondes), sans pourcentage inventé. Chaque ligne montre ce qu'on a retenu. */
export function EcranAttente({ p, suivant }: { p: Profil; suivant: () => void }) {
  const lignes = [
    { label: "Ce que tu veux vendre", valeur: majuscule(p.nicheLabel), icone: Tag },
    { label: "Ton point de départ", valeur: `${majuscule(p.heures)} par semaine`, icone: Clock },
    { label: "Ton parcours", valeur: p.voie === "pub" ? "La publicité" : "Le contenu gratuit", icone: p.voie === "pub" ? Megaphone : Clapperboard },
  ];
  const faites = useProgression(lignes.length, 850, suivant, 700);

  return (
    <div className="flex flex-col items-center gap-8 pt-[4svh] sm:pt-[6svh]">
      <Orbe initiale={p.prenom.charAt(0).toUpperCase() || undefined} fini={faites === lignes.length} />
      <h1 className={`${TITRE} text-center`}>
        On prépare ton parcours{p.prenom ? `, ${p.prenom}` : ""}
        <span className="-ml-[0.06em]">.</span>
      </h1>
      <ul className="m-0 flex w-full list-none flex-col rounded-[var(--r-carte)] border border-[var(--trait)] bg-white/[.03] p-0">
        {lignes.map((l, i) => {
          const fait = i < faites;
          const enCours = i === faites;
          const Icone = l.icone;
          return (
            <motion.li
              key={l.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: COURBE, delay: 0.15 + i * 0.08 }}
              className="flex items-center gap-3.5 border-b border-[var(--trait)] px-4 py-3.5 last:border-b-0 sm:px-5"
            >
              <span
                className={`flex size-11 flex-none items-center justify-center rounded-xl border transition-colors duration-300 ${
                  fait ? "border-white bg-white text-nuit" : "border-white/10 bg-white/[.05] text-brume"
                }`}
              >
                <Icone aria-hidden="true" size={19} strokeWidth={1.9} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium text-brume">{l.label}</span>
                <span className="relative h-6">
                  <AnimatePresence initial={false}>
                    {fait ? (
                      <motion.span
                        key="valeur"
                        initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.4, ease: COURBE }}
                        className="absolute inset-0 truncate text-[17px] font-semibold"
                      >
                        {l.valeur}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="attente"
                        exit={{ opacity: 0 }}
                        className={`absolute top-1.5 left-0 h-3 w-32 rounded-full ${enCours ? "animate-pulse bg-white/20" : "bg-white/[.07]"}`}
                      />
                    )}
                  </AnimatePresence>
                </span>
              </span>
              <span className={`flex size-6 flex-none items-center justify-center rounded-full transition-colors duration-300 ${fait ? "bg-orange" : ""}`}>
                {fait && <Check aria-hidden="true" size={14} strokeWidth={3.2} className="text-nuit" />}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

const ICONES_ATOUTS: LucideIcon[] = [Target, Clock, Flag];

function TitreSection({ children, chaud = false }: { children: React.ReactNode; chaud?: boolean }) {
  return <p className={`m-0 text-sm font-semibold tracking-[0.04em] ${chaud ? "text-orange" : "text-brume"}`}>{children}</p>;
}

/** Écran 10 : sa fiche, ce qu'il a déjà, ce qu'on règle pour lui. Pas de score. */
export function EcranDepart({ e, p }: { e: EtatParcours; p: Profil }) {
  const deja = atouts(e, p);
  const regle = reglages(e, p);
  const moteur = motivation(e);
  const puces: { icone: LucideIcon; texte: string }[] = [
    { icone: Tag, texte: majuscule(p.nicheLabel) },
    { icone: Clock, texte: `${p.heures} / semaine` },
    { icone: p.voie === "pub" ? Megaphone : Clapperboard, texte: p.voie === "pub" ? "Publicité" : "Contenu gratuit" },
  ];

  return (
    <>
      <EnTete titre="Ton point de départ" />

      {/* Sa fiche */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: COURBE }}
        className="relative overflow-hidden rounded-[24px] border border-white/15 bg-[linear-gradient(160deg,#1a1726_0%,#101119_60%)] p-5 sm:p-6"
      >
        <span aria-hidden="true" className="absolute -top-16 -right-10 size-48 rounded-full bg-[radial-gradient(circle,rgba(255,154,77,.28),transparent_70%)]" />
        <div className="relative flex items-center gap-4">
          <span className="flex size-14 flex-none items-center justify-center rounded-full bg-creme text-[24px] font-bold text-nuit">
            {(p.prenom || "?").charAt(0).toUpperCase()}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[22px] font-bold tracking-[-0.02em]">{p.prenom || "Toi"}</span>
            <span className="text-[15px] text-brume">Ta fiche de départ</span>
          </span>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2">
          {puces.map(({ icone: Icone, texte }) => (
            <span key={texte} className="flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-[15px] font-medium">
              <Icone aria-hidden="true" size={15} strokeWidth={2} className="text-orange" />
              {texte}
            </span>
          ))}
        </div>
        {e.choix.revenu !== undefined && e.choix.revenu < QUESTIONS.revenu.options.length - 1 && (
          <p className="relative m-0 mt-4 border-t border-white/10 pt-4 text-[15px] leading-normal text-brume">
            Ton cap à terme : <span className="font-medium text-white">{QUESTIONS.revenu.options[e.choix.revenu].label.toLowerCase()} par mois</span>. On y va une vente à la fois.
          </p>
        )}
        {moteur && (
          <p className="relative m-0 mt-4 border-t border-white/10 pt-4 text-[15px] leading-normal text-brume">
            Ce qui te motive : <span className="font-medium text-white">{moteur.charAt(0).toLowerCase() + moteur.slice(1)}</span>
          </p>
        )}
      </motion.div>

      {/* Ce qu'il a déjà */}
      <div className="flex flex-col gap-3">
        <TitreSection>Ce que tu as déjà</TitreSection>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
          {deja.map((l, i) => {
            const Icone = ICONES_ATOUTS[i] ?? Check;
            return (
              <motion.li
                key={l}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: COURBE, delay: 0.2 + i * 0.08 }}
                className="flex items-center gap-3 rounded-[var(--r-case)] border border-[var(--trait)] bg-white/[.04] p-3.5 text-[16px] leading-snug sm:flex-col sm:items-start sm:gap-3 sm:p-4"
              >
                <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white text-nuit">
                  <Icone aria-hidden="true" size={19} strokeWidth={2} />
                </span>
                {l}
              </motion.li>
            );
          })}
        </ul>
      </div>

      {/* Ce qu'on règle pour lui : avant → après */}
      {regle.length > 0 && (
        <div className="flex flex-col gap-3">
          <TitreSection chaud>Ce qu’on règle pour toi</TitreSection>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {regle.map((r, i) => (
              <motion.li
                key={r.probleme}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: COURBE, delay: 0.45 + i * 0.08 }}
                className="flex flex-col gap-2 rounded-[var(--r-case)] border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] p-4"
              >
                <span className="text-[15px] leading-snug text-brume line-through decoration-white/30">{r.probleme}</span>
                <span className="flex items-start gap-2.5 text-[17px] font-semibold leading-snug">
                  <ArrowRight aria-hidden="true" size={18} strokeWidth={2.4} className="mt-[3px] flex-none text-orange" />
                  {r.solution}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** Écran 11 : son parcours en quatre étapes, selon la voie (publicité ou contenu). */
export function EcranVoie({ p }: { p: Profil }) {
  const etapes: { titre: string; detail: string; icone: LucideIcon; maintenant?: boolean }[] = [
    { titre: "Ta boutique en ligne", detail: "Style, nom, produit : tu la crées maintenant", icone: Store, maintenant: true },
    { titre: "Ton produit et sa page de vente", detail: "Jours 2 et 3", icone: PackageCheck },
    {
      titre: p.voie === "pub" ? "Ta première campagne, prête à lancer" : "Ta première vidéo, avec le script",
      detail: "À partir du jour 4",
      icone: p.voie === "pub" ? Megaphone : Clapperboard,
    },
    { titre: "Ta première vente", detail: "Ensuite, on ajuste avec toi", icone: Trophy },
  ];

  return (
    <>
      <EnTete
        sur="Ton parcours"
        titre={p.voie === "pub" ? "Ton parcours : la publicité" : "Ton parcours : le contenu gratuit"}
        aide="On commence tout de suite par l’étape 1."
      />
      <ol className="relative m-0 flex list-none flex-col gap-3 p-0">
        {/* Fil qui se dessine de haut en bas */}
        <span aria-hidden="true" className="absolute top-8 bottom-8 left-[31px] w-[2px] rounded-full bg-white/10" />
        <motion.span
          aria-hidden="true"
          className="absolute top-8 bottom-8 left-[31px] w-[2px] origin-top rounded-full"
          style={{ background: "linear-gradient(#FFE9CF, #FF9A4D 40%, #FF5FA8 75%, transparent)" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.3, ease: COURBE, delay: 0.25 }}
        />
        {etapes.map((et, i) => {
          const Icone = et.icone;
          return (
            <motion.li
              key={et.titre}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: COURBE, delay: 0.15 + i * 0.12 }}
              className="relative flex items-center gap-4"
            >
              <span
                className={`relative flex size-16 flex-none items-center justify-center rounded-[20px] border ${
                  et.maintenant
                    ? "border-transparent bg-[linear-gradient(140deg,#FFE9CF,#FF9A4D_55%,#FF5FA8)] text-nuit shadow-[0_10px_30px_-8px_rgba(255,120,90,.7)]"
                    : "border-white/12 bg-[#11121a] text-white"
                }`}
              >
                <Icone aria-hidden="true" size={24} strokeWidth={1.9} />
              </span>
              <span
                className={`flex min-h-16 flex-1 flex-col justify-center gap-1 rounded-[var(--r-case)] border px-4 py-3 ${
                  et.maintenant ? "border-white/25 bg-white/[.07]" : "border-[var(--trait)] bg-white/[.03]"
                }`}
              >
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-[17px] font-semibold leading-snug">{et.titre}</span>
                  {et.maintenant && <span className="rounded-full bg-orange px-2.5 py-0.5 text-[13px] font-bold text-nuit">Aujourd’hui</span>}
                </span>
                <span className="text-[15px] leading-snug text-brume">{et.detail}</span>
              </span>
            </motion.li>
          );
        })}
      </ol>
    </>
  );
}
