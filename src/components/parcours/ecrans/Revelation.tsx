"use client";

// Phase 5 — La révélation : écran 17. Sa boutique, à son nom, sur téléphone et sur ordinateur.
// Dessous, ce qu'on génère dès qu'il la met en ligne : il voit ce qui est déjà là, et ce qui l'attend.
// (La vraie génération se fait après le paiement : écran « generation », Generation.tsx.)

import { motion } from "motion/react";
import { Camera, FileText, Lock, Rocket, Store, type LucideIcon } from "lucide-react";
import { ApercuDouble } from "@/components/boutique/ApercuDouble";
import { PastilleGarantie } from "@/components/Garantie";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete } from "../ui";

export function EcranRevelation({ p }: { p: Profil }) {
  const ensuite: { icone: LucideIcon; titre: string; detail: string }[] = [
    { icone: Camera, titre: `Les photos de ton produit`, detail: "Fond studio, mise en scène, gros plans" },
    { icone: FileText, titre: "Tes textes de vente", detail: "Fiche produit, questions, livraison, retours" },
    { icone: Store, titre: "Ta boutique sur Shopify", detail: "Prête à encaisser tes premières commandes" },
    { icone: Rocket, titre: "Ton étape du jour 1", detail: p.voie === "pub" ? "Ta première campagne se prépare" : "Ton premier script vidéo" },
  ];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: COURBE }} className="lg:mx-auto lg:w-full lg:max-w-[980px]">
        <EnTete
          titre={`Voici ${p.nomBoutique}${p.prenom ? `, ${p.prenom}` : ""}`}
          aide={
            <span className="inline-flex items-center gap-2">
              <span className="size-2 flex-none rounded-full bg-orange shadow-[0_0_10px_rgba(255,154,77,.9)]" />
              Ta boutique, à ton nom. Elle n’est pas encore en ligne.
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

      {/* Ce qui arrive dès la mise en ligne : visible, mais pas encore fait */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: COURBE, delay: 1 }}
        className="flex flex-col gap-3 lg:mx-auto lg:w-full lg:max-w-[980px]"
      >
        <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">Dès que tu la mets en ligne, on génère</p>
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
