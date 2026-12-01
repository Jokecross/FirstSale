"use client";

// Page « /boutique » : la boutique de l'utilisateur en plein écran (téléphone ou ordinateur).
// Prototype : elle est lue dans les réponses du parcours (sessionStorage), pas encore en ligne pour de vrai.
// Sans parcours dans ce navigateur, on montre une boutique d'exemple. La barre du haut permet de
// passer d'un style et d'une catégorie à l'autre, pour juger le rendu.

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { PROTOTYPE } from "@/lib/a-fixer";
import { NOMS, STYLES, type Niche } from "@/lib/catalogue";
import { PARCOURS_EXEMPLE } from "@/lib/dossier";
import { useParcours } from "@/lib/parcours-store";
import { profil } from "@/lib/profil";
import { UNIVERS } from "@/lib/questions";
import { ApercuBoutique } from "./ApercuBoutique";

const rien = () => () => {};

const CATEGORIES: { niche: Exclude<Niche, "aucune">; label: string }[] = [
  { niche: "maison", label: "Maison" },
  { niche: "beaute", label: "Beauté" },
  { niche: "mode", label: "Mode" },
  { niche: "sport", label: "Sport" },
  { niche: "tech", label: "Tech" },
];

function Pastille({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      onClick={onClick}
      className={`min-h-9 flex-none cursor-pointer rounded-full border px-3.5 text-[14px] font-semibold transition-colors ${
        actif ? "border-white bg-white text-nuit" : "border-white/20 bg-transparent text-brume hover:border-white/50 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export function MaBoutique() {
  const fait = useParcours();
  const monte = useSyncExternalStore(rien, () => true, () => false);
  const exemple = !fait.nom.trim();
  const base = exemple ? PARCOURS_EXEMPLE : fait;
  const [style, setStyle] = useState<number | null>(null);
  const [niche, setNiche] = useState<Niche | null>(null);
  if (!monte) return null;

  const choix = { ...base.choix };
  if (style !== null) choix.style = style;
  if (niche !== null) {
    choix.vendre = UNIVERS[niche];
    choix.produit = 0;
  }
  // Nom : le sien ; en exemple, un nom de la catégorie affichée.
  const nom = exemple && niche !== null ? NOMS[niche][0] : base.nom;
  const p = profil({ ...base, choix, nom });
  const styleActif = choix.style ?? 0;

  return (
    <main className="min-h-dvh" style={{ background: p.style.fond }}>
      {PROTOTYPE && (
        <div className="sticky top-0 z-30 border-b border-white/10 bg-nuit/95 px-4 py-2.5 backdrop-blur">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <p className="m-0 text-sm text-brume">
              Prototype · {exemple ? "boutique d’exemple" : "aperçu de ta boutique"}
              {exemple && (
                <>
                  {" · "}
                  <Link href="/parcours" className="whitespace-nowrap text-white underline underline-offset-2">
                    créer la mienne
                  </Link>
                </>
              )}
            </p>
            <div className="sans-barre -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              {STYLES.map((s, i) => (
                <Pastille key={s.id} actif={styleActif === i} onClick={() => setStyle(i)}>
                  {s.nom}
                </Pastille>
              ))}
              <span className="mx-1 w-px flex-none bg-white/15" aria-hidden="true" />
              {CATEGORIES.map((c) => (
                <Pastille key={c.niche} actif={p.niche === c.niche} onClick={() => setNiche(c.niche)}>
                  {c.label}
                </Pastille>
              ))}
            </div>
          </div>
        </div>
      )}
      <ApercuBoutique style={p.style} nom={p.nomBoutique} niche={p.niche} vedette={p.produit} textes={p.textes} variante="complet" echelle="clamp(14px, 1.15vw, 16px)" largeurMax="1200px" />
    </main>
  );
}
