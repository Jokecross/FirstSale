"use client";

// Petits composants partagés par les onglets de l'espace.

import { Check, Copy, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

export function useCopie() {
  const [copie, setCopie] = useState<string | null>(null);
  async function copier(cle: string, texte: string) {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(cle);
      window.setTimeout(() => setCopie((c) => (c === cle ? null : c)), 1600);
    } catch {
      /* presse-papiers indisponible */
    }
  }
  return { copie, copier };
}

/** Bloc de texte à copier en un geste. */
export function ACopier({
  id,
  titre,
  texte,
}: {
  id: string;
  titre: string;
  texte: string;
}) {
  const { copie, copier } = useCopie();
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">
          {titre}
        </p>
        <button
          type="button"
          onClick={() => copier(id, texte)}
          className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-sm font-semibold text-white transition-colors hover:border-white/35"
        >
          {copie === id ? (
            <Check aria-hidden="true" size={15} strokeWidth={2.6} />
          ) : (
            <Copy aria-hidden="true" size={15} strokeWidth={2} />
          )}
          {copie === id ? "Copié" : "Copier"}
        </button>
      </div>
      <p className="m-0 text-[16px] leading-normal whitespace-pre-line">
        {texte}
      </p>
    </div>
  );
}

export function Section({
  icone: Icone,
  titre,
  children,
}: {
  icone: LucideIcon;
  titre: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 flex items-center gap-2 text-sm font-semibold tracking-[0.03em] text-brume">
        <Icone aria-hidden="true" size={16} strokeWidth={2} /> {titre}
      </p>
      {children}
    </div>
  );
}

