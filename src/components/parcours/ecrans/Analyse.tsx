"use client";

// Premier écran du parcours, seulement si le visiteur a collé quelque chose sur l'accueil :
// une idée, un texte, un lien fournisseur ou une capture d'écran. FirstShop le lit (/api/analyse) et en tire
// l'univers, et le produit s'il y en a un. Pour une capture, on recadre la photo du produit dans le navigateur.

import { AnimatePresence, motion } from "motion/react";
import { Check, Image as IconeImage, Link2, PenLine, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VisuelProduit } from "@/components/boutique/VisuelProduit";
import { detecter, type Analyse, type Entree } from "@/lib/analyse";
import { reduire } from "@/lib/image";
import { lancerPhotoStudio } from "@/lib/photo-studio";
import { NICHES, prixConseille } from "@/lib/catalogue";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import { QUESTIONS, UNIVERS, devinerUnivers } from "@/lib/questions";
import { COURBE, EnTete } from "../ui";

/** Recadre la photo du produit dans la capture (zone relative [g, h, d, b]), en carré. */
async function recadrer(image: string, zone: number[]): Promise<string | null> {
  try {
    const img = new Image();
    img.src = image;
    await img.decode();
    const [g, h, d, b] = zone;
    let x = g * img.width;
    let y = h * img.height;
    let w = (d - g) * img.width;
    let ht = (b - h) * img.height;
    if (w < 40 || ht < 40) return null;
    // Carré centré sur la zone, sans sortir de l'image
    const cote = Math.min(Math.max(w, ht), img.width, img.height);
    x = Math.min(Math.max(0, x + w / 2 - cote / 2), img.width - cote);
    y = Math.min(Math.max(0, y + ht / 2 - cote / 2), img.height - cote);
    w = ht = cote;
    const taille = Math.min(900, Math.round(cote));
    const c = document.createElement("canvas");
    c.width = c.height = taille;
    c.getContext("2d")!.drawImage(img, x, y, w, ht, 0, 0, taille, taille);
    return c.toDataURL("image/jpeg", 0.86);
  } catch {
    return null;
  }
}

const NOM_UNIVERS: Record<string, string> = { mode: "Mode", sport: "Sport", maison: "Maison et déco", beaute: "Beauté", tech: "Tech et accessoires", aucune: "" };

/** Repli si l'analyse échoue : les mots-clés du texte. */
function repli(entree: Entree): Analyse {
  const u = devinerUnivers(entree.texte);
  const univers = u === undefined ? "aucune" : NICHES[u];
  return { type: u === undefined ? "vide" : "idee", univers, resume: "", produit: null };
}

export function EcranAnalyse({ e }: { e: EtatParcours }) {
  const entree = e.entree!;
  const sorte = detecter(entree);
  const a = e.analyse;
  const [etape, setEtape] = useState(0);

  useEffect(() => {
    if (a) return;
    const t = window.setInterval(() => setEtape((x) => Math.min(x + 1, 2)), 1100);
    const arret = new AbortController();
    (async () => {
      let resultat: Analyse;
      try {
        const r = await fetch("/api/analyse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texte: entree.texte, image: entree.image }),
          signal: arret.signal,
        });
        if (!r.ok) throw new Error(String(r.status));
        const brut = (await r.json()) as Analyse & { produit: (Analyse["produit"] & { zonePhoto?: number[] | null }) | null };
        if (brut.produit && !brut.produit.photo && entree.image && brut.produit.zonePhoto) {
          brut.produit.photo = await recadrer(entree.image, brut.produit.zonePhoto);
        }
        if (brut.produit) delete brut.produit.zonePhoto;
        resultat = brut;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        resultat = repli(entree);
      }
      // L'univers trouvé pré-remplit la question 1 ; son produit est choisi d'office.
      parcours.choisir("vendre", resultat.univers === "aucune" ? UNIVERS.aucune : UNIVERS[resultat.univers]);
      if (resultat.produit) parcours.choisir("monProduit", 1);
      parcours.analyser(resultat);
      // Photo studio en arrière-plan : prête quand sa boutique apparaît
      if (resultat.produit?.photo) lancerPhotoStudio(resultat.produit.nom, resultat.produit.photo);
    })();
    return () => {
      window.clearInterval(t);
      arret.abort();
    };
    // Une seule fois par entrée : si une capture est ajoutée ici, l'écran est recréé (clé dans Parcours).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fichier = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState(false);
  async function ajouterCapture(f: File | undefined) {
    if (!f) return;
    const image = await reduire(f);
    setErreur(!image);
    // On garde le texte (et donc le lien fournisseur) et on relance l'analyse avec la capture.
    if (image) parcours.demarrer(entree.texte, image);
  }

  const Icone = sorte === "capture" ? IconeImage : sorte === "lien" ? Link2 : PenLine;
  const lignes = [
    sorte === "capture" ? "Lecture de ta capture" : sorte === "lien" ? "Lecture de la page du produit" : "Lecture de ton texte",
    "Identification du produit",
    "Choix de ton univers",
  ];

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!a ? (
        <motion.div key="lecture" exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }} className="flex flex-col gap-7">
          <EnTete sur="FirstShop analyse" titre="On regarde ce que tu as collé" />
          <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-white/[.04] p-4">
            {entree.image ? (
              <div className="relative mx-auto w-[min(60%,220px)] overflow-hidden rounded-xl border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element -- capture locale (data URL) */}
                <img src={entree.image} alt="Ta capture" className="block w-full" />
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-0 h-16"
                  style={{ background: "linear-gradient(to bottom, transparent, rgba(255,154,77,.45), transparent)" }}
                  animate={{ top: ["-15%", "95%", "-15%"] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            ) : (
              <p className="m-0 flex items-start gap-3 text-[16px] leading-snug text-brume">
                <Icone aria-hidden="true" size={18} strokeWidth={2} className="mt-0.5 flex-none text-orange" />
                <span className="line-clamp-4 [overflow-wrap:anywhere]">{entree.texte}</span>
              </p>
            )}
          </div>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0" aria-live="polite">
            {lignes.map((l, i) => {
              const fait = i < etape;
              return (
                <li key={l} className={`flex min-h-12 items-center gap-3 rounded-[var(--r-case)] border px-4 text-[16px] font-medium ${fait ? "border-white/25 bg-white/[.07]" : "border-[var(--trait)] text-brume"}`}>
                  <span className={`flex size-[22px] flex-none items-center justify-center rounded-full ${fait ? "bg-white" : "border-2 border-white/20"}`}>
                    {fait ? <Check size={14} strokeWidth={3.2} className="text-nuit" /> : i === etape ? <span className="size-2 animate-pulse rounded-full bg-orange" /> : null}
                  </span>
                  {l}
                </li>
              );
            })}
          </ul>
        </motion.div>
      ) : (
        <motion.div key="resultat" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: COURBE } }} className="flex flex-col gap-7">
          {a.produit ? (
            <>
              <EnTete sur="On a trouvé ton produit" titre={a.produit.nom} aide={a.resume || undefined} />
              <div className="flex items-center gap-4 rounded-[24px] border border-white/15 bg-white/[.05] p-3">
                <VisuelProduit id="perso" teinte="#E8E2D6" src={a.produit.photo} className="aspect-square w-[112px] flex-none rounded-[18px]" />
                <div className="flex min-w-0 flex-col gap-1.5">
                  {a.produit.prixAchat ? (
                    <>
                      <span className="text-[15px] text-brume">
                        Chez le fournisseur : <span className="font-semibold text-white">{a.produit.prixAchat.toFixed(2).replace(".", ",")} €</span>
                      </span>
                      <span className="text-[15px] text-brume">
                        Prix de vente conseillé : <span className="font-semibold text-white">{prixConseille(a.produit.prixAchat)}</span>
                      </span>
                    </>
                  ) : (
                    <span className="text-[15px] text-brume">Prix fournisseur non lisible : tu le vérifieras avant de vendre.</span>
                  )}
                  <span className="flex flex-wrap gap-1.5 pt-1">
                    {a.produit.benefices.slice(0, 2).map((b) => (
                      <span key={b} className="rounded-full border border-white/15 px-2.5 py-0.5 text-[13px] text-brume">
                        {b}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
              <p className="m-0 flex items-center gap-2 text-[16px] text-brume">
                <Sparkles aria-hidden="true" size={17} strokeWidth={2} className="text-orange" />
                {e.photoStudio === "en-cours"
                  ? "On prépare une photo studio de ton produit, pour ta boutique."
                  : e.photoStudio === "ok"
                    ? "Sa photo studio est prête : on construit ta boutique autour."
                    : "On va construire ta boutique autour de ce produit."}
              </p>
            </>
          ) : a.type === "idee" && a.univers !== "aucune" ? (
            <EnTete sur="On a compris" titre={`Ton univers : ${NOM_UNIVERS[a.univers]}`} aide={a.resume || "On va te proposer des produits qui se vendent bien dans cet univers."} />
          ) : (
            <>
              <EnTete
                sur="Pas de souci"
                titre={sorte === "lien" ? "Ajoute une capture de ton produit" : "On t’aide à trouver ton produit"}
                aide={
                  sorte === "lien"
                    ? "Ce site ne nous laisse pas lire sa page. Fais une capture d’écran de la page du produit : on la lit en quelques secondes."
                    : "On n’a pas trouvé de produit précis : quelques questions, et on te propose les bons."
                }
              />
              {sorte !== "capture" && (
                <div className="flex flex-col gap-2">
                  <input ref={fichier} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(ev) => void ajouterCapture(ev.target.files?.[0])} />
                  <button
                    type="button"
                    onClick={() => fichier.current?.click()}
                    className="flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/[.07] px-5 text-[16px] font-semibold text-white hover:border-white/50"
                  >
                    <IconeImage aria-hidden="true" size={19} strokeWidth={2} />
                    Ajouter une capture de la page
                  </button>
                  {erreur && <p className="m-0 text-[14px] text-orange">Image non lisible, essaie une capture en PNG ou JPEG.</p>}
                  <p className="m-0 text-center text-[14px] text-[#8f95ad]">Ou continue : on te guide avec quelques questions.</p>
                </div>
              )}
            </>
          )}
          <p className="m-0 text-[14px] text-[#8f95ad]">
            Univers retenu : {QUESTIONS.vendre.options[e.choix.vendre ?? UNIVERS.aucune]?.label}. Tu pourras le changer à la question suivante.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
