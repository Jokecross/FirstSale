"use client";

// Phase 5 — La révélation : écran 17. Sa boutique, à son nom, sur téléphone et sur ordinateur.
// Dessous, SA première pub (ou sa première vidéo), déjà générée avec ses photos, en partie verrouillée.
// Puis ce qu'on fait dès qu'il la met en ligne : il voit ce qui est déjà là, et ce qui l'attend.
// (La vraie génération se fait après le paiement : écran « generation », Generation.tsx.)

import { motion } from "motion/react";
import { Camera, Check, FileText, Lock, Rocket, Store, type LucideIcon } from "lucide-react";
import { ApercuDouble } from "@/components/boutique/ApercuDouble";
import { ApercuPub } from "@/components/boutique/Pub";
import { PastilleGarantie } from "@/components/Garantie";
import { echoRevelation } from "@/lib/echos";
import type { EtatParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete } from "../ui";

export function EcranRevelation({ e, p }: { e: EtatParcours; p: Profil }) {
  const echo = echoRevelation(e);
  const v = p.visuels;
  const pretes = v ? (["scene", "detail", "vertical"] as const).filter((k) => v.images[k]).length : 0;
  const enCours = !v || Object.values(v.etat).includes("en-cours");
  const ensuite: { icone: LucideIcon; titre: string; detail: string }[] = [
    { icone: Camera, titre: "Tes visuels en entier", detail: p.voie === "pub" ? "Ta pub en story et en publication, à télécharger" : "Ta miniature et ton script complet, à télécharger" },
    { icone: FileText, titre: "Tes pages obligatoires", detail: "Livraison, retours, CGV, mentions légales" },
    { icone: Store, titre: "Ta boutique sur Shopify", detail: "Prête à encaisser tes premières commandes" },
    { icone: Rocket, titre: "Ton étape du jour 1", detail: p.voie === "pub" ? "Ta première campagne, réglée pas à pas" : "Quoi filmer, quand publier" },
  ];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: COURBE }} className="lg:mx-auto lg:w-full lg:max-w-[980px]">
        <EnTete
          titre={`Voici ${p.nomBoutique}${p.prenom ? `, ${p.prenom}` : ""}`}
          aide={
            <span className="flex flex-col gap-1.5">
              {echo && <span className="text-white">{echo}</span>}
              <span className="inline-flex items-center gap-2">
                <span className="size-2 flex-none rounded-full bg-orange shadow-[0_0_10px_rgba(255,154,77,.9)]" />
                {echo ? "Elle n’est pas encore en ligne." : "Ta boutique, à ton nom. Elle n’est pas encore en ligne."}
              </span>
            </span>
          }
        />
      </motion.div>

      {/* L'aperçu, avec sa lueur */}
      <div className="relative lg:mx-auto lg:w-full lg:max-w-[980px]">
        <motion.div
          aria-hidden="true"
          className="absolute -inset-x-3 -inset-y-10 -z-10 rounded-[60px] blur-3xl lg:-inset-10"
          style={{ background: "radial-gradient(60% 55% at 50% 50%, rgba(255,154,77,.3), rgba(255,95,168,.16) 50%, transparent 75%)" }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: [0, 1, 0.75], scale: [0.8, 1.05, 1] }}
          transition={{ duration: 1.6, ease: COURBE, delay: 0.25 }}
        />
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.95, ease: COURBE, delay: 0.3 }}
        >
          <ApercuDouble p={p} verrou vueInitiale="tel" />
        </motion.div>
      </div>

      {/* Sa première pub (ou vidéo), générée pour lui */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: COURBE, delay: 0.8 }}
        className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-[980px]"
      >
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">Déjà créé pour toi</p>
          <h2 className="m-0 text-[22px] leading-tight font-bold text-white">
            {p.voie === "pub" ? "Ta première pub" : "Ta première vidéo"}
            {enCours ? " se termine" : " est prête"}
          </h2>
          <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-brume">
            {pretes > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" size={15} strokeWidth={2.6} className="text-white" />
                {pretes} visuel{pretes > 1 ? "s" : ""} de ton produit, fait{pretes > 1 ? "s" : ""} pour ta boutique
              </span>
            )}
            {p.textes?.pub || p.textes?.video ? (
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" size={15} strokeWidth={2.6} className="text-white" />
                {p.voie === "pub" ? "Le texte de ta pub" : "Ton script"}, écrit pour ton produit
              </span>
            ) : null}
          </p>
        </div>
        <ApercuPub p={p} verrou />
      </motion.section>

      {/* Ce qui arrive dès la mise en ligne : visible, mais pas encore fait */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: COURBE, delay: 1.1 }}
        className="flex flex-col gap-3 lg:mx-auto lg:w-full lg:max-w-[980px]"
      >
        <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">Dès que tu la mets en ligne</p>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {ensuite.map(({ icone: Icone, titre, detail }) => (
            <li key={titre} className="relative flex items-start gap-3 rounded-[var(--r-case)] border border-dashed border-white/20 bg-white/[.03] p-3.5 lg:flex-col">
              <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white/[.08] text-white">
                <Icone aria-hidden="true" size={19} strokeWidth={1.9} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 pr-6 lg:pr-0">
                <span className="text-[16px] leading-snug font-semibold">{titre}</span>
                <span className="text-[14px] leading-snug text-brume">{detail}</span>
              </span>
              <Lock aria-label="Après la mise en ligne" size={15} strokeWidth={2.2} className="absolute top-3.5 right-3.5 text-white/40" />
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-center gap-2 pt-2 text-center">
          <PastilleGarantie />

        </div>
      </motion.section>
    </>
  );
}
