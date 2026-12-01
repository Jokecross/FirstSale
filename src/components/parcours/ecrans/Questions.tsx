"use client";

// Écrans 1 à 8 : les questions (choix unique ou multiple) et le prénom.

import Link from "next/link";
import { useEffect, useRef } from "react";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import { remplir, type Profil } from "@/lib/profil";
import { PRENOM, QUESTIONS, UNIVERS, type IdQuestion, type QuestionChoix } from "@/lib/questions";
import { Case, EnTete, MessageAnime } from "../ui";

export function EcranQuestion({ id, e, p }: { id: IdQuestion; e: EtatParcours; p: Profil }) {
  const q: QuestionChoix = QUESTIONS[id];
  const multiple = q.type === "multiple";
  const choisie = e.choix[id];
  const coches = e.multiples[id] ?? [];
  const message = !multiple && choisie !== undefined ? q.options[choisie]?.message : undefined;

  return (
    <>
      <EnTete titre={remplir(q.titre, p)} aide={q.aide} />

      {/* Question 1 : ce que le visiteur a écrit sur la page d'accueil */}
      {id === "vendre" && e.idee && (
        <div className="-mt-1 flex items-start justify-between gap-3 rounded-2xl border border-[var(--trait)] bg-white/[.03] px-4 py-3 text-[15px] leading-normal">
          <p className="m-0 min-w-0 text-brume">
            Tu as écrit : <span className="text-white">« {e.idee.replace(/[.…\s]+$/, "")} »</span>
          </p>
          <Link
            href="/"
            className="-my-3 -mr-2 flex-none px-2 py-3 text-sm font-medium text-brume underline decoration-white/30 underline-offset-4 hover:text-white"
          >
            Modifier
          </Link>
        </div>
      )}

      <div
        role={multiple ? "group" : "radiogroup"}
        aria-label={remplir(q.titre, p)}
        className="grid gap-3 court:gap-2.5"
        style={{ gridTemplateColumns: `repeat(${q.colonnes}, minmax(0, 1fr))` }}
      >
        {q.options.map((o, i) => (
          <Case
            key={o.label}
            label={o.label}
            Icone={o.icone}
            tuile={q.colonnes === 2}
            multiple={multiple}
            choisie={multiple ? coches.includes(i) : choisie === i}
            onClick={() => (multiple ? parcours.basculer(id, i) : parcours.choisir(id, i))}
          />
        ))}
      </div>

      <MessageAnime message={message} />
    </>
  );
}

export function EcranPrenom({ e, suivant }: { e: EtatParcours; suivant: () => void }) {
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Sur ordinateur, on place le curseur directement dans le champ.
    if (window.matchMedia("(pointer: fine)").matches) champ.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <EnTete titre={PRENOM.titre} aide={PRENOM.aide} />
      <form
        className="flex flex-col gap-2.5"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (e.prenom.trim()) suivant();
        }}
      >
        <label htmlFor="prenom" className="text-sm font-medium text-brume">
          Ton prénom
        </label>
        <input
          ref={champ}
          id="prenom"
          type="text"
          autoComplete="given-name"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={40}
          placeholder="Ex. Léa"
          value={e.prenom}
          onChange={(ev) => parcours.nommer(ev.target.value)}
          className="champ h-[68px] rounded-[var(--r-case)] border border-white/20 bg-white/[.05] px-5 text-[19px] font-medium text-white transition-colors focus:border-white/60"
        />
      </form>
    </>
  );
}

// ---------------------------------------------------------------- Aide au choix de l'univers

/** Ce qu'on dit de chaque univers : concret, honnête, sans promesse de revenu. Index = options de la question 1. */
const RAISONS: Record<number, string> = {
  [UNIVERS.maison]: "Des objets déco très visuels, faciles à montrer en vidéo.",
  [UNIVERS.beaute]: "Des produits légers, au résultat visible en quelques secondes.",
  [UNIVERS.sport]: "Un besoin concret, surtout en janvier avec les bonnes résolutions.",
  [UNIVERS.tech]: "Des accessoires malins à petit prix, parfaits en idée cadeau.",
  [UNIVERS.mode]: "Beaucoup de demande, mais plus de concurrence : à choisir si ça te plaît vraiment.",
};

/** Ce qui marche en ce moment, selon le mois. */
function saison(mois: number): { univers: number; pourquoi: string } {
  if (mois === 10 || mois === 11) return { univers: UNIVERS.maison, pourquoi: "En hiver, on aménage son cocon et on cherche des cadeaux." };
  if (mois <= 1) return { univers: UNIVERS.sport, pourquoi: "En début d’année, tout le monde veut se remettre au sport." };
  if (mois <= 4) return { univers: UNIVERS.beaute, pourquoi: "Au printemps, on renouvelle sa routine beauté." };
  if (mois <= 7) return { univers: UNIVERS.mode, pourquoi: "L’été, on renouvelle sa garde-robe et ses accessoires." };
  return { univers: UNIVERS.tech, pourquoi: "À la rentrée, on s’équipe pour les cours et le bureau." };
}

/** Seulement s'il n'a pas d'idée : on lui recommande un univers (saison + sa voie) et il choisit. */
export function EcranAide({ e }: { e: EtatParcours }) {
  const conseil = saison(new Date().getMonth());
  const sansBudget = e.choix.budget === 0;
  const ordre = [conseil.univers, ...[UNIVERS.maison, UNIVERS.beaute, UNIVERS.sport, UNIVERS.tech, UNIVERS.mode].filter((u) => u !== conseil.univers)];

  // L'univers conseillé est présélectionné : un seul geste pour continuer.
  useEffect(() => {
    if (e.choix.aide === undefined) parcours.choisir("aide", conseil.univers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <EnTete
        titre="On t’aide à choisir ton univers"
        aide={sansBudget ? "D’après la saison et ton parcours sans pub : des produits qui se montrent bien en vidéo." : "D’après la saison et tes réponses."}
      />
      <div role="radiogroup" aria-label="Ton univers" className="flex flex-col gap-2.5">
        {ordre.map((u, k) => {
          const o = QUESTIONS.vendre.options[u];
          const choisi = e.choix.aide === u;
          const Icone = o.icone;
          return (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={choisi}
              onClick={() => parcours.choisir("aide", u)}
              className={`relative flex min-h-[76px] cursor-pointer items-start gap-3.5 rounded-[var(--r-case)] border px-4 py-3.5 text-left text-white transition-[border-color,background-color] ${
                choisi ? "border-white bg-white/[.10]" : "border-[var(--trait)] bg-[var(--voile)] hover:border-white/30"
              }`}
            >
              <span className={`flex size-10 flex-none items-center justify-center rounded-xl ${choisi ? "bg-white text-nuit" : "bg-white/[.07] text-brume"}`}>
                <Icone aria-hidden="true" size={20} strokeWidth={1.8} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[17px] font-semibold">{o.label}</span>
                  {k === 0 && <span className="rounded-full bg-orange px-2 py-0.5 text-[12px] font-bold text-nuit">Conseillé pour toi</span>}
                </span>
                <span className="text-[15px] leading-snug text-brume">{k === 0 ? `${conseil.pourquoi} ${RAISONS[u]}` : RAISONS[u]}</span>
              </span>
              <span
                aria-hidden="true"
                className={`mt-2.5 flex size-[22px] flex-none items-center justify-center rounded-full border-2 ${choisi ? "border-white bg-white" : "border-white/30"}`}
              >
                {choisi && <span className="size-2 rounded-full bg-nuit" />}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
