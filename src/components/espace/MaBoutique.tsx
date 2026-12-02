"use client";

// Onglet « Ma boutique » : sa boutique en grand (téléphone ou ordinateur), son thème, et ses photos à télécharger.

import { Download, Palette, Rocket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ApercuDouble } from "@/components/boutique/ApercuDouble";
import { Themes } from "@/components/parcours/ecrans/Generation";
import { PHOTOS, slug, THEMES, themeDe } from "@/lib/catalogue";
import { useDossier, useMonte } from "@/lib/dossier";
import { useParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";

/** Ses photos : celles générées pour sa boutique d'abord, puis celles du catalogue. */
function photosDe(p: Profil): { nom: string; src: string }[] {
  const liste: { nom: string; src: string }[] = [];
  if (p.produit.photo) liste.push({ nom: "Photo produit", src: p.produit.photo });
  const vues = PHOTOS[p.produit.id] ?? [];
  if (vues.includes("clair")) liste.push({ nom: "Photo studio", src: `/produits/${p.produit.id}/clair.jpg` });
  const g = p.visuels?.images;
  if (g?.scene) liste.push({ nom: "Mise en scène", src: g.scene });
  else if (vues.includes("scene")) liste.push({ nom: "Mise en scène", src: `/produits/${p.produit.id}/scene.jpg` });
  if (g?.detail) liste.push({ nom: "Gros plan", src: g.detail });
  if (g?.vertical) liste.push({ nom: "Format story", src: g.vertical });
  return liste;
}

export function MaBoutiqueOnglet() {
  const monte = useMonte();
  const d = useDossier();
  const e = useParcours();
  const [themes, setThemes] = useState(false);
  if (!monte) return null;
  const p = d.p;
  const enLigne = d.e.faites.includes("boutique-en-ligne");
  const photos = photosDe(p);
  const actuel = themeDe(e.choix.modele);

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[clamp(28px,7vw,40px)] leading-[1.1] font-bold tracking-[-0.03em]">Ma boutique</h1>
          <p className="m-0 mt-1.5 text-[16px] text-brume">{p.nomBoutique}</p>
        </div>
        <button
          type="button"
          onClick={() => setThemes(true)}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-white/20 bg-white/[.05] py-1.5 pr-4 pl-1.5 text-[15px] font-semibold text-white transition-colors hover:border-white/40"
        >
          <span className="flex size-9 items-center justify-center rounded-full" style={{ background: p.style.accent, color: p.style.surAccent }}>
            <Palette aria-hidden="true" size={17} strokeWidth={2} />
          </span>
          Thème : {actuel?.nom ?? p.style.nom}
          <span className="text-brume">· {THEMES.length} au choix</span>
        </button>
      </div>

      {!enLigne && (
        <Link
          href="/espace"
          className="flex items-center gap-3 rounded-[22px] border border-orange/40 bg-orange/10 p-4 text-white no-underline transition-colors hover:border-orange/70"
        >
          <Rocket aria-hidden="true" size={20} strokeWidth={2} className="flex-none text-orange" />
          <span className="flex flex-col">
            <span className="text-[16px] font-semibold">Elle n’est pas encore en ligne</span>
            <span className="text-[14px] text-brume">Mets-la sur Shopify en 15 minutes, pas à pas.</span>
          </span>
        </Link>
      )}

      <ApercuDouble p={p} />

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-[20px] font-bold text-white">Tes photos</h2>
        <p className="m-0 text-[15px] text-brume">Elles sont déjà dans ton fichier produit Shopify. Tu peux aussi les télécharger une par une.</p>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-5">
          {photos.map((ph) => (
            <li key={ph.nom} className="flex flex-col gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- photo générée (data URL) ou locale */}
              <img src={ph.src} alt={ph.nom} className="aspect-square w-full rounded-2xl border border-white/10 object-cover" />
              <a
                href={ph.src}
                download={`${slug(p.nomBoutique)}-${slug(ph.nom)}.jpg`}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[.05] text-[14px] font-semibold text-white no-underline hover:border-white/40"
              >
                <Download aria-hidden="true" size={15} strokeWidth={2} /> {ph.nom}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Themes e={e} p={p} ouvert={themes} fermer={() => setThemes(false)} />
    </div>
  );
}
