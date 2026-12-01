// Cadres d'appareil autour d'un aperçu de boutique : téléphone et navigateur.

import { Lock } from "lucide-react";
import type { ReactNode, Ref } from "react";

/** Téléphone : bord sombre, îlot en haut, barre d'état aux couleurs de la boutique. */
export function Telephone({
  children,
  fond,
  texte,
  className = "",
  defile = false,
  refEcran,
  rapport = "9/18.5",
  mini = false,
}: {
  children: ReactNode;
  fond: string;
  texte: string;
  className?: string;
  /** L'écran défile (aperçu qu'on peut parcourir). */
  defile?: boolean;
  refEcran?: Ref<HTMLDivElement>;
  /** Proportions de l'écran (largeur/hauteur). */
  rapport?: string;
  /** Petite miniature : bords fins, sans barre d'état. */
  mini?: boolean;
}) {
  const haut = mini ? "top-0" : "top-[30px]";
  return (
    <div
      className={`${mini ? "rounded-[22px] p-[4px]" : "rounded-[40px] p-[7px]"} border border-white/15 bg-[#0B0C11] shadow-[0_40px_90px_-30px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(255,255,255,.04)] ${className}`}
    >
      <div
        className={`relative overflow-hidden ${mini ? "rounded-[18px]" : "rounded-[33px]"} ${rapport === "auto" ? "h-full" : ""}`}
        style={{ aspectRatio: rapport === "auto" ? undefined : rapport, background: fond }}
      >
        {!mini && (
          <div
            className="absolute inset-x-0 top-0 z-10 flex h-[30px] items-center justify-between px-[22px] text-[11px] font-semibold"
            style={{ background: fond, color: texte }}
          >
            <span>9:41</span>
            <span
              aria-hidden="true"
              className="absolute top-[7px] left-1/2 h-[18px] w-[28%] -translate-x-1/2 rounded-full bg-black"
            />
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-[9px] w-[15px] rounded-[3px] border border-current p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>
        )}
        <div
          ref={refEcran}
          className={`absolute inset-0 ${haut} ${defile ? "sans-barre overflow-y-auto overscroll-contain" : "overflow-hidden"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Navigateur d'ordinateur : barre avec l'adresse. */
export function Navigateur({
  children,
  adresse,
  className = "",
}: {
  children: ReactNode;
  adresse: string;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[18px] border border-white/15 bg-[#12131a] shadow-[0_40px_90px_-30px_rgba(0,0,0,.9)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto flex max-w-[60%] items-center gap-1.5 truncate rounded-full bg-white/[.07] px-3.5 py-1 text-[13px] text-brume">
          <Lock
            aria-hidden="true"
            size={11}
            strokeWidth={2.4}
            className="flex-none"
          />
          <span className="truncate">{adresse}</span>
        </span>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
