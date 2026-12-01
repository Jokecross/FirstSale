"use client";

// Phase 6 — La suite : écrans 18 (ce qui se passe après) et 19 (ce qu'il te faut vraiment).

import { motion } from "motion/react";
import {
  Clapperboard,
  Clock,
  Megaphone,
  MessageCircle,
  PackageCheck,
  Store,
  Trophy,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { PastilleGarantie } from "@/components/Garantie";
import { BUDGET_PUB } from "@/lib/a-fixer";
import { budgetDit, objectifDe } from "@/lib/echos";
import type { EtatParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { AFixer, COURBE, EnTete } from "../ui";

const DEGRADE_TEXTE =
  "bg-[linear-gradient(90deg,#FFE9CF,#FF9A4D_45%,#FF5FA8)] bg-clip-text text-transparent";

/** Écran 18 : le parcours jour par jour, selon sa voie. */
export function EcranSuite({ e, p }: { e: EtatParcours; p: Profil }) {
  const objectif = objectifDe(e);
  const jours: {
    haut: string;
    bas: string;
    quoi: string;
    icone: LucideIcon;
    maintenant?: boolean;
  }[] = [
    {
      haut: "Jour",
      bas: "1",
      quoi: "Ta boutique est en ligne, avec son adresse",
      icone: Store,
      maintenant: true,
    },
    {
      haut: "Jours",
      bas: "2-3",
      quoi: "Ta page produit, tes textes, tes photos",
      icone: PackageCheck,
    },
    {
      haut: "Jour",
      bas: "4+",
      quoi:
        p.voie === "pub"
          ? "Ta première campagne, avec ce qu’il faut faire chaque jour"
          : "Ta première vidéo, avec ce qu’il faut faire chaque jour",
      icone: p.voie === "pub" ? Megaphone : Clapperboard,
    },
    {
      haut: "Ensuite",
      bas: "",
      quoi: e.choix.objectif === 2 ? "On ajuste avec toi, vente après vente" : "On ajuste avec toi jusqu’à ta première vente",
      icone: Trophy,
    },
  ];

  return (
    <>
      <EnTete
        sur="Ce qui se passe après"
        titre={`Ton plan pour ${objectif}`}
        aide={`${p.voie === "pub" ? "Par la publicité" : "Par le contenu gratuit"}, jour par jour, avec tes ${p.heures} par semaine.`}
      />
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {jours.map((j, i) => {
          const Icone = j.icone;
          return (
            <motion.li
              key={j.quoi}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: COURBE, delay: 0.1 + i * 0.1 }}
              className={`flex items-stretch gap-3.5 rounded-[22px] border p-2.5 ${
                j.maintenant
                  ? "border-white/25 bg-white/[.07]"
                  : "border-[var(--trait)] bg-white/[.03]"
              }`}
            >
              <span
                className={`flex w-[68px] flex-none flex-col items-center justify-center rounded-2xl py-2.5 ${
                  j.maintenant
                    ? "bg-[linear-gradient(140deg,#FFE9CF,#FF9A4D_55%,#FF5FA8)] text-nuit"
                    : "bg-white/[.06] text-white"
                }`}
              >
                {j.bas ? (
                  <>
                    <span className="text-[12px] font-bold tracking-[0.06em] uppercase opacity-80">
                      {j.haut}
                    </span>
                    <span className="text-[24px] leading-none font-bold tracking-[-0.03em]">
                      {j.bas}
                    </span>
                  </>
                ) : (
                  <Trophy aria-hidden="true" size={24} strokeWidth={1.9} />
                )}
              </span>
              <span className="flex flex-1 flex-col justify-center gap-2 py-1.5 pr-2">
                <span className="text-[17px] font-medium leading-snug">
                  {j.quoi}
                </span>
                {j.maintenant ? (
                  <span className="flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/20 py-1 pr-3 pl-1 text-[14px] font-semibold">
                    <span
                      className="flex size-6 items-center justify-center rounded-full text-[12px] font-bold"
                      style={{
                        background: p.style.accent,
                        color: p.style.surAccent,
                      }}
                    >
                      {p.nomBoutique.charAt(0).toUpperCase()}
                    </span>
                    {p.nomBoutique}
                  </span>
                ) : (
                  j.bas !== "" && (
                    <span className="flex items-center gap-1.5 text-sm text-brume">
                      <Icone aria-hidden="true" size={15} strokeWidth={2} />
                      Guidé pas à pas
                    </span>
                  )
                )}
              </span>
            </motion.li>
          );
        })}
      </ol>
    </>
  );
}

function Tuile({
  icone: Icone,
  label,
  valeur,
  texte,
  delai,
}: {
  icone: LucideIcon;
  label: string;
  valeur: ReactNode;
  texte: string;
  delai: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: COURBE, delay: delai }}
      className="flex flex-col gap-3 rounded-[22px] border border-[var(--trait)] bg-white/[.04] p-5"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-nuit">
        <Icone aria-hidden="true" size={22} strokeWidth={1.9} />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-sm font-semibold tracking-[0.04em] text-brume">
          {label}
        </span>
        <span className="text-[24px] leading-tight font-bold tracking-[-0.02em]">
          {valeur}
        </span>
        <span className="text-[15px] leading-snug text-brume">{texte}</span>
      </span>
    </motion.div>
  );
}

/** Écran 19 : ce qu'il faut vraiment. La franchise, c'est ce qui donne confiance. */
export function EcranFranchise({ e, p }: { e: EtatParcours; p: Profil }) {
  const prevu = budgetDit(e);
  return (
    <>
      <EnTete titre="On te dit tout avant de commencer." />
      <div className="grid gap-3 sm:grid-cols-2">
        <Tuile
          icone={Clock}
          label="Du temps"
          valeur={`${p.heures.charAt(0).toUpperCase()}${p.heures.slice(1)} / semaine`}
          texte="Ce que tu nous as dit. C’est suffisant pour ton parcours."
          delai={0.1}
        />
        {p.voie === "pub" ? (
          <Tuile
            icone={Wallet}
            label="Un budget pub"
            valeur={
              <>
                Environ <AFixer>{BUDGET_PUB}</AFixer>
              </>
            }
            texte={`Pour tester ton premier produit, en plus de l’abonnement.${prevu ? ` Tu as prévu : ${prevu.toLowerCase()}.` : ""}`}
            delai={0.18}
          />
        ) : (
          <Tuile
            icone={Video}
            label="De la régularité"
            valeur="Publier souvent"
            texte="On te donne le script et le format, tu filmes."
            delai={0.18}
          />
        )}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: COURBE, delay: 0.25 }}
        className="flex justify-center"
      >
        <PastilleGarantie detail />
      </motion.div>
      <motion.blockquote
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: COURBE, delay: 0.32 }}
        className="relative m-0 overflow-hidden rounded-[24px] border border-white/15 bg-[linear-gradient(160deg,#1a1726_0%,#101119_65%)] p-6 sm:p-7"
      >
        <span
          aria-hidden="true"
          className="absolute -right-12 -bottom-16 size-52 rounded-full bg-[radial-gradient(circle,rgba(255,95,168,.22),transparent_70%)]"
        />
        <p className="relative m-0 text-[21px] leading-snug font-semibold tracking-[-0.01em] text-brume sm:text-[24px]">
          On ne te promet pas un revenu.
        </p>
        <p
          className={`relative m-0 mt-1 text-[21px] leading-snug font-bold tracking-[-0.01em] sm:text-[24px] ${DEGRADE_TEXTE}`}
        >
          On te promet que tu ne resteras jamais bloqué.
        </p>
        <p className="relative m-0 mt-4 flex items-center gap-2 text-[15px] text-brume">
          <MessageCircle
            aria-hidden="true"
            size={16}
            strokeWidth={2}
            className="text-orange"
          />
          Ton coach répond dès que tu coinces.
        </p>
      </motion.blockquote>
    </>
  );
}
