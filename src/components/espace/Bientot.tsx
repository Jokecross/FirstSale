"use client";

// Onglets « Ma boutique » et « Mes ventes » : ils dépendent de la décision Shopify / boutique
// hébergée (docs/INTERIEUR.md). En attendant, un aperçu honnête, sans aucun chiffre inventé.

import { ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { useDossier, useMonte } from "@/lib/dossier";

function Titre({ titre, aide }: { titre: string; aide: string }) {
  return (
    <div>
      <h1 className="m-0 font-display text-[clamp(28px,7vw,40px)] leading-[1.1] font-bold tracking-[-0.03em]">{titre}</h1>
      <p className="m-0 mt-1.5 text-[16px] leading-normal text-brume">{aide}</p>
    </div>
  );
}

function AVenir({ icone: Icone, children }: { icone: typeof Store; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/20 px-4 py-3.5 text-[15px] leading-normal text-brume">
      <Icone aria-hidden="true" size={19} className="mt-0.5 flex-none" />
      <p className="m-0">{children}</p>
    </div>
  );
}

export function MaBoutiqueOnglet() {
  const monte = useMonte();
  const d = useDossier();
  if (!monte) return null;
  return (
    <div className="flex flex-col gap-6">
      <Titre titre="Ma boutique" aide={d.p.nomBoutique} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="overflow-hidden rounded-[22px] border border-white/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)]">
          <div className="max-h-[60svh] overflow-y-auto lg:max-h-[calc(100dvh-200px)]">
            <ApercuBoutique style={d.p.style} nom={d.p.nomBoutique} niche={d.p.niche} vedette={d.p.produit} textes={d.p.textes} variante="complet" echelle="clamp(10.5px, 1.05vw, 15px)" />
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-8">
          <Link href="/boutique" target="_blank" className="flex h-[52px] items-center justify-center rounded-full bg-white font-semibold text-nuit no-underline">
            Voir ma boutique en grand
          </Link>
          <AVenir icone={Store}>
            Modifier le nom, le style, les photos et les textes, et changer de produit : arrive dès que la création des boutiques est branchée.
          </AVenir>
        </div>
      </div>
    </div>
  );
}

export function MesVentesOnglet() {
  const monte = useMonte();
  if (!monte) return null;
  return (
    <div className="flex flex-col gap-6">
      <Titre titre="Mes ventes" aide="Uniquement tes vraies données, jamais d’estimation." />
      <div className="grid grid-cols-3 gap-2 lg:gap-4">
        {["Visites", "Paniers", "Ventes"].map((l) => (
          <div key={l} className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/[.04] p-4 lg:p-6">
            <span className="text-sm font-medium text-brume">{l}</span>
            <span className="text-[26px] font-bold tracking-[-0.02em] text-white/40">—</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-3 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] px-6 py-10 text-center lg:py-20">
        <span className="flex size-14 items-center justify-center rounded-full bg-white/[.07]">
          <ShoppingBag aria-hidden="true" size={24} strokeWidth={1.8} />
        </span>
        <p className="m-0 text-[18px] font-semibold">Pas encore de commande</p>
        <p className="m-0 max-w-[360px] text-[15px] leading-normal text-brume">
          C’est normal au début. Continue ton étape du jour : on te prévient dès que ta première commande arrive.
        </p>
        <Link href="/espace" className="mt-2 flex min-h-11 items-center rounded-full border border-white/20 px-5 font-semibold text-white no-underline">
          Voir mon étape du jour
        </Link>
      </div>
      <AVenir icone={ShoppingBag}>
        Les vrais chiffres (visites, paniers, ventes) s’affichent dès que les boutiques sont branchées à FirstSale.
      </AVenir>
    </div>
  );
}
