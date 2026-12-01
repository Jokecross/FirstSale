"use client";

import { ArrowRight, ImagePlus, Link2, UserRound, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@brand/Logo";
import { PastilleGarantie } from "@/components/Garantie";
import { detecter } from "@/lib/analyse";
import { parcours, useParcours } from "@/lib/parcours-store";
import { ActiviteRecente } from "./ActiviteRecente";
import { LigneRotative, VARIANTES } from "./LigneRotative";
import "./saisie.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;

// Apparition en montant, blocs décalés de 0,08 à 0,1 s
const monter = (delai: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay: delai, ease: COURBE },
});

const EXEMPLES = [
  "Je veux vendre des accessoires de sport…",
  "Colle le lien de ton produit AliExpress…",
  "Ou ajoute une capture d’écran de ton produit…",
  "Je n’ai pas encore d’idée, aide-moi à en trouver une…",
];

/** Réduit une image (capture d'écran) avant de l'envoyer : 1600 px maximum, JPEG. */
async function reduire(fichier: File): Promise<string | null> {
  if (!/^image\/(png|jpe?g|webp|heic|heif)$/i.test(fichier.type) || fichier.size > 25_000_000) return null;
  try {
    const bitmap = await createImageBitmap(fichier);
    const r = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bitmap.width * r);
    c.height = Math.round(bitmap.height * r);
    c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } catch {
    return null;
  }
}

/** Le texte d'exemple se tape tout seul quand la zone est vide. */
function useExempleTape() {
  const [texte, setTexte] = useState(EXEMPLES[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let p = 0;
    let i = 0;
    let pause = 0;
    const id = window.setInterval(() => {
      if (pause > 0) return void pause--;
      const s = EXEMPLES[p];
      if (i < s.length) {
        i++;
        setTexte(s.slice(0, i));
      } else {
        pause = 28;
        i = 0;
        p = (p + 1) % EXEMPLES.length;
      }
    }, 55);
    return () => window.clearInterval(id);
  }, []);
  return texte;
}

export function Accueil() {
  const router = useRouter();
  const { idee } = useParcours();
  const [texte, setTexte] = useState<string | null>(null);
  const zone = useRef<HTMLTextAreaElement>(null);
  const cadre = useRef<HTMLFormElement>(null);
  const exemple = useExempleTape();
  const valeur = texte ?? idee; // reprend ce qu'il avait écrit s'il revient en arrière

  useEffect(() => {
    router.prefetch("/parcours");
  }, [router]);

  const [image, setImage] = useState<string | null>(null);
  const [erreurImage, setErreurImage] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  const sorte = detecter({ texte: valeur, image: image ?? undefined });

  async function ajouter(f: File | undefined | null) {
    if (!f) return;
    const r = await reduire(f);
    setErreurImage(!r);
    if (r) setImage(r);
  }

  function lancer() {
    parcours.demarrer(valeur, image ?? undefined);
    router.push("/parcours");
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* Barre du haut : une pilule flottante en verre fumé (même famille que la zone de saisie) */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: COURBE }}
        className="px-3 pt-[max(12px,env(safe-area-inset-top))] sm:px-6 sm:pt-5"
      >
        <div className="barre-verre mx-auto flex max-w-[1120px] items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-3.5 sm:pl-4">
          <Link href="/" aria-label="FirstShop, accueil" className="flex min-h-11 items-center no-underline">
            <Logo />
          </Link>
          <nav className="flex items-center gap-0.5 text-[15px] font-medium sm:gap-1">
            <Link
              href="/tarifs"
              className="hidden min-h-11 items-center rounded-full px-4 text-brume no-underline transition-colors hover:bg-white/[.07] hover:text-white sm:flex"
            >
              Tarifs
            </Link>
            <Link
              href="/connexion"
              aria-label="Connexion"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-brume no-underline transition-colors hover:bg-white/[.07] hover:text-white sm:px-4"
            >
              {/* Sur téléphone, une icône ; sur ordinateur, le mot */}
              <UserRound aria-hidden="true" size={20} strokeWidth={1.9} className="sm:hidden" />
              <span className="hidden sm:inline">Connexion</span>
            </Link>
            <Link
              href="/parcours"
              onClick={() => parcours.demarrer(valeur, image ?? undefined)}
              className="bouton-halo group ml-1 flex min-h-11 items-center gap-1.5 rounded-full bg-white pr-3.5 pl-4.5 font-semibold text-nuit no-underline transition-transform duration-200 hover:-translate-y-px active:scale-[.98]"
            >
              Commencer
              <ArrowRight aria-hidden="true" size={17} strokeWidth={2.4} className="transition-transform duration-200 group-hover:translate-x-0.5 max-[359px]:hidden" />
            </Link>
          </nav>
        </div>
      </motion.header>

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pb-[6svh] pt-6 text-center sm:gap-[26px] sm:px-6 sm:pb-[4svh]">
        <motion.h1
          {...monter(0)}
          className="m-0 max-w-[1100px] font-display text-[clamp(20px,calc(7.35vw-3.8px),64px)] font-bold leading-[1.08] tracking-[-0.035em]"
        >
          {/* Le point final est rapproché : avec l'approche serrée, il paraît décollé en Plus Jakarta Sans */}
          Crée ta première boutique<span className="-ml-[0.06em]">.</span>
          <br />
          {/* Seconde ligne : change toutes les quelques secondes (lue une seule fois par les lecteurs d'écran) */}
          <span className="sr-only">{VARIANTES[0]}</span>
          <LigneRotative />
        </motion.h1>

        <motion.p {...monter(0.08)} className="m-0 max-w-[520px] text-[17px] leading-normal text-brume sm:text-[19px]">
          Dis ce que tu veux vendre ou colle ton produit. On t’accompagne jusqu’à ta première commande.
        </motion.p>

        {/* Zone de saisie, verre fumé (saisie.css) */}
        <motion.form
          {...monter(0.18)}
          ref={cadre}
          onPaste={(ev) => {
            // Coller une capture d'écran (téléphone ou ordinateur)
            const f = Array.from(ev.clipboardData.files).find((x) => x.type.startsWith("image/"));
            if (f) {
              ev.preventDefault();
              void ajouter(f);
            }
          }}
          onDragOver={(ev) => ev.preventDefault()}
          onDrop={(ev) => {
            const f = Array.from(ev.dataTransfer.files).find((x) => x.type.startsWith("image/"));
            if (f) {
              ev.preventDefault();
              void ajouter(f);
            }
          }}
          onSubmit={(e) => {
            e.preventDefault();
            lancer();
          }}
          onPointerMove={(e) => {
            // Le reflet suit le pointeur
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--x");
            e.currentTarget.style.removeProperty("--y");
          }}
          onClick={(e) => {
            // Un clic n'importe où dans le cadre place le curseur dans le texte
            if (!(e.target as HTMLElement).closest("button")) zone.current?.focus();
          }}
          className="saisie mt-4 flex w-full max-w-[680px] cursor-text flex-col gap-1 p-3 pl-4 text-left sm:mt-6 sm:p-4 sm:pl-5"
        >
          <span aria-hidden="true" className="saisie-calque saisie-reflet" />
          <span aria-hidden="true" className="saisie-calque saisie-eclat" />
          <span aria-hidden="true" className="saisie-calque saisie-bord-chaud" />

          <textarea
            ref={zone}
            className="champ min-h-[60px] w-full resize-none border-0 bg-transparent px-0.5 pt-1.5 text-[18px] font-medium leading-[1.5] text-white sm:min-h-[56px] sm:pt-1"
            aria-label="Décris ce que tu veux vendre, ou colle le lien de ton produit"
            rows={2}
            enterKeyHint="go"
            placeholder={exemple}
            value={valeur}
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                lancer();
              }
            }}
          />
          {/* Capture ajoutée */}
          {image && (
            <span className="relative mb-1 flex w-fit items-center gap-3 rounded-2xl border border-white/15 bg-white/[.05] p-1.5 pr-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (data URL) */}
              <img src={image} alt="Ta capture" className="size-12 rounded-xl object-cover" />
              <span className="text-[14px] font-medium text-white">Capture ajoutée</span>
              <button
                type="button"
                aria-label="Retirer la capture"
                onClick={() => setImage(null)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white hover:bg-white/20"
              >
                <X aria-hidden="true" size={15} strokeWidth={2.4} />
              </button>
            </span>
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <input
                ref={fichier}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                onChange={(ev) => {
                  void ajouter(ev.target.files?.[0]);
                  ev.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fichier.current?.click()}
                className="flex min-h-11 flex-none cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[.05] px-3.5 text-[14px] font-medium text-brume transition-colors hover:border-white/35 hover:text-white"
              >
                <ImagePlus aria-hidden="true" size={18} strokeWidth={1.9} />
                <span>Capture</span>
              </button>
              {/* Ce qu'on a détecté, sinon l'aide clavier (ordinateur) */}
              <span className="truncate text-sm text-[#8f95ad]" aria-live="polite">
                {erreurImage ? (
                  <span className="text-orange">Image non lisible, essaie une capture en PNG ou JPEG.</span>
                ) : sorte === "lien" ? (
                  <span className="flex items-center gap-1.5 text-creme">
                    <Link2 aria-hidden="true" size={15} strokeWidth={2} /> Lien détecté
                  </span>
                ) : sorte === "capture" ? null : (
                  <span className="hidden items-center gap-2 sm:[@media(pointer:fine)]:flex">
                    <kbd className="rounded-md border border-white/15 bg-white/[.04] px-1.5 py-0.5 font-text text-[12px] leading-none text-brume">Entrée</kbd>
                    pour commencer
                  </span>
                )}
              </span>
            </span>
            <button
              type="submit"
              aria-label="Créer ma boutique"
              className="saisie-envoi ml-auto flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 text-nuit transition-transform duration-200 hover:scale-[1.06] active:scale-95"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
        </motion.form>

        <motion.ul
          {...monter(0.28)}
          className="m-0 flex list-none flex-wrap items-center justify-center gap-x-7 gap-y-3 p-0 text-sm font-medium text-brume"
        >
          <li className="basis-full sm:basis-auto">
            <PastilleGarantie />
          </li>
          <li>Produit choisi avec toi</li>
          <li>Avec ou sans budget pub</li>
        </motion.ul>
      </main>

      {/* Notifications d'activité (exemples étiquetés tant qu'il n'y a pas de vrais clients) */}
      <ActiviteRecente />
    </div>
  );
}
