"use client";

// Phase 8 — Après le paiement : écran 22 (montre-la), et briques communes (adresse, copie, animation de réussite).

import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { DOMAINE_BOUTIQUES } from "@/lib/a-fixer";
import { slug } from "@/lib/catalogue";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete } from "../ui";

export const adresseDe = (p: Profil) => `${slug(p.nomBoutique)}.${DOMAINE_BOUTIQUES}`;

export function useCopie() {
  const [copie, setCopie] = useState(false);
  async function copier(texte: string) {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 1800);
    } catch {
      /* presse-papiers indisponible */
    }
  }
  return { copie, copier };
}

/** Animation de réussite, jouée une seule fois : un cercle, une coche qui se dessine, une gerbe. */
export function Reussite() {
  const calme = useReducedMotion();
  const eclats = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: Math.cos(a) * 74, y: Math.sin(a) * 74, couleur: ["#FFE9CF", "#FF9A4D", "#FF5FA8"][i % 3] };
  });
  return (
    <div className="relative mx-auto flex size-[120px] items-center justify-center" aria-hidden="true">
      {!calme &&
        eclats.map((e, i) => (
          <motion.span
            key={i}
            className="absolute size-2 rounded-full"
            style={{ background: e.couleur }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: e.x, y: e.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
            transition={{ duration: 1.1, ease: "easeOut", delay: 0.45 }}
          />
        ))}
      <motion.span
        className="absolute inset-0 rounded-full border-2 border-orange/60"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: [0.6, 1.25], opacity: [0.8, 0] }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
      />
      <motion.span
        className="flex size-[88px] items-center justify-center rounded-full bg-white shadow-[0_0_60px_rgba(255,154,77,.45)]"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#06070C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={{ pathLength: calme ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: COURBE, delay: 0.35 }}
          />
        </svg>
      </motion.span>
    </div>
  );
}

/** Écran 22 : une image prête à partager en story, et les boutons de partage. */
export function EcranPartage({ p }: { p: Profil }) {
  const adresse = adresseDe(p);
  const { copie, copier } = useCopie();

  async function partager() {
    const donnees = { title: p.nomBoutique, text: `Ma boutique ${p.nomBoutique} est en ligne !`, url: `https://${adresse}` };
    try {
      if (navigator.share) await navigator.share(donnees);
      else await copier(donnees.url);
    } catch {
      /* partage annulé */
    }
  }

  return (
    <>
      <EnTete titre="Montre ta boutique." aide="Une image prête pour ta story, avec ton adresse." />

      {/* La story */}
      <motion.div
        initial={{ opacity: 0, y: 16, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: COURBE }}
        className="mx-auto flex aspect-[9/16] w-[min(260px,70vw)] flex-col items-center justify-between overflow-hidden rounded-[26px] border border-white/15 p-5 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]"
        style={{ background: "radial-gradient(90% 60% at 50% 0%, rgba(255,154,77,.55), rgba(255,95,168,.35) 45%, #12131d 85%)" }}
      >
        <p className="m-0 text-[13px] font-semibold tracking-[0.08em] text-white/85">MA BOUTIQUE EST EN LIGNE</p>
        <div className="my-4 min-h-0 w-full flex-1 overflow-hidden rounded-2xl border border-white/20 shadow-[0_18px_40px_-12px_rgba(0,0,0,.6)]">
          <ApercuBoutique style={p.style} nom={p.nomBoutique} niche={p.niche} vedette={p.produit} textes={p.textes} variante="complet" className="h-full" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="m-0 text-[22px] font-bold leading-tight tracking-[-0.02em]">{p.nomBoutique}</p>
          <p className="m-0 text-[13px] break-all text-white/80">{adresse}</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={partager}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white bg-white text-[16px] font-semibold text-nuit"
        >
          <Share2 aria-hidden="true" size={18} strokeWidth={2} /> Partager
        </button>
        <button
          type="button"
          onClick={() => copier(`https://${adresse}`)}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[.06] text-[16px] font-semibold text-white"
        >
          {copie ? <Check aria-hidden="true" size={18} strokeWidth={2.6} /> : <Copy aria-hidden="true" size={18} strokeWidth={2} />}
          {copie ? "Lien copié" : "Copier le lien"}
        </button>
      </div>

      <a
        href="/espace"
        className="flex h-[60px] items-center justify-center rounded-full bg-white/[.1] text-[17px] font-semibold text-white no-underline transition-colors hover:bg-white/[.16]"
      >
        Voir mon étape du jour
      </a>
    </>
  );
}
