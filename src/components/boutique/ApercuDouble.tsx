"use client";

// Sa boutique, vue au choix sur téléphone ou sur ordinateur (bouton à deux positions).
// La vue ordinateur affiche la vraie mise en page d'ordinateur (1280 px de large), réduite pour tenir dans le cadre.

import { motion } from "motion/react";
import { Lock, Monitor, Smartphone } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { adresseDe } from "@/components/parcours/ecrans/Apres";
import type { Profil } from "@/lib/profil";
import { ApercuBoutique } from "./ApercuBoutique";
import { Navigateur, Telephone } from "./Cadres";

const LARGEUR_PC = 1280;
const COURBE = [0.2, 0.7, 0.2, 1] as const;

export type Vue = "tel" | "pc";

function Bascule({ vue, changer }: { vue: Vue; changer: (v: Vue) => void }) {
  const options: { v: Vue; label: string; Icone: typeof Smartphone }[] = [
    { v: "tel", label: "Téléphone", Icone: Smartphone },
    { v: "pc", label: "Ordinateur", Icone: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label="Voir sur" className="relative flex rounded-full border border-white/15 bg-white/[.05] p-1">
      {options.map(({ v, label, Icone }) => {
        const on = vue === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => changer(v)}
            className={`relative flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-3.5 text-[15px] font-semibold transition-colors sm:px-4 ${on ? "text-nuit" : "text-brume hover:text-white"}`}
          >
            {on && <motion.span layoutId="bascule-vue" className="absolute inset-0 rounded-full bg-white" transition={{ duration: 0.35, ease: COURBE }} />}
            <Icone aria-hidden="true" size={17} strokeWidth={2} className="relative" />
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Vue ordinateur : la page à 1280 px, réduite à la largeur du cadre (zoom garde le défilement juste). */
function VuePc({ p, verrou }: { p: Profil; verrou: boolean }) {
  const cadre = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setLargeur(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <Navigateur adresse={adresseDe(p)} className="relative">
      <div ref={cadre} className="sans-barre aspect-[16/11] overflow-y-auto overscroll-contain lg:aspect-auto lg:h-[min(60vh,560px)]">
        {largeur > 0 && (
          <div style={{ width: LARGEUR_PC, zoom: largeur / LARGEUR_PC, ...(verrou ? { filter: "blur(6px)", opacity: 0.6, pointerEvents: "none" as const } : {}) }} aria-hidden={verrou || undefined}>
            <ApercuBoutique style={p.style} nom={p.nomBoutique} niche={p.niche} vedette={p.produit} textes={p.textes} variante="complet" echelle="14px" />
          </div>
        )}
      </div>
      {verrou && (
        <div className="absolute inset-x-0 top-[45px] bottom-0 flex flex-col items-center justify-center gap-2 bg-black/30 px-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-nuit">
            <Lock aria-hidden="true" size={20} strokeWidth={2.2} />
          </span>
          <p className="m-0 text-[17px] font-semibold text-white">La version ordinateur se débloque à la mise en ligne</p>
          <p className="m-0 text-[14px] text-brume">Regarde ta boutique sur téléphone en attendant.</p>
        </div>
      )}
    </Navigateur>
  );
}

export function ApercuDouble({ p, droite, vueInitiale, verrou = false }: { p: Profil; droite?: ReactNode; vueInitiale?: Vue; verrou?: boolean }) {
  const [vue, setVue] = useState<Vue>(() => vueInitiale ?? (window.matchMedia("(min-width: 1024px)").matches ? "pc" : "tel"));

  return (
    <div className="flex flex-col gap-5">
      <div className={`flex items-center gap-3 ${droite ? "justify-center lg:justify-between" : "justify-center"}`}>
        <Bascule vue={vue} changer={setVue} />
        {droite}
      </div>
      <motion.div key={vue} initial={{ opacity: 0, y: 10, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: COURBE }}>
        {vue === "tel" ? (
          <div className="mx-auto w-[min(76vw,300px)] lg:w-[300px]">
            <Telephone fond={p.style.fond} texte={p.style.texte} rapport="9/17.5" defile>
              <ApercuBoutique style={p.style} nom={p.nomBoutique} niche={p.niche} vedette={p.produit} textes={p.textes} variante="complet" verrou={verrou} />
            </Telephone>
          </div>
        ) : (
          <VuePc p={p} verrou={verrou} />
        )}
      </motion.div>
    </div>
  );
}
