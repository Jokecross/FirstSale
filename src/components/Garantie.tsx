// La garantie « Ta boutique en ligne en 24 h, ou remboursé », affichée partout sous la même forme.
// Texte dans src/lib/a-fixer.ts (GARANTIE, GARANTIE_DETAIL).

import { ShieldCheck } from "lucide-react";
import { GARANTIE, GARANTIE_DETAIL } from "@/lib/a-fixer";

/** Pastille orangée avec le bouclier. `detail` : ajoute le point de départ des 24 h en dessous. */
export function PastilleGarantie({ detail = false, className = "" }: { detail?: boolean; className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] py-1.5 pr-3.5 pl-2.5 text-[14px] leading-snug font-semibold text-creme">
        <ShieldCheck aria-hidden="true" size={17} strokeWidth={2.1} className="flex-none text-orange" />
        {GARANTIE.replace(/\.$/, "")}
      </span>
      {detail && <span className="text-center text-[14px] leading-snug text-brume">{GARANTIE_DETAIL}</span>}
    </span>
  );
}
