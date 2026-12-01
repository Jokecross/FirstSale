"use client";

// Phase 5 — « FirstShop crée ta boutique » : les textes de SA boutique sont écrits pour lui (route /api/boutique).
// Le code qui défile, c'est leur vraie écriture, au fil de l'eau : l'attente dure le temps réel de la création.
// Si la création échoue (réseau, limite), on garde les textes de base de son univers et on continue.
// Ses visuels (photos et pub, lib/visuels.ts) ont été lancés dès l'écran « compte » : on les attend ici, 40 s au plus,
// et ils apparaissent au fur et à mesure. S'ils ne sont pas prêts, ils continuent et s'affichent à l'écran suivant.

import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { SorteVisuel } from "@/lib/parcours-store";
import { useEffect, useRef, useState } from "react";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { Telephone } from "@/components/boutique/Cadres";
import { cleTextes, type TextesBoutique } from "@/lib/catalogue";
import { parcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete } from "../ui";

const TAILLE_ATTENDUE = 1600; // caractères environ, pour suivre l'avancement
const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Vérifie et nettoie ce qui a été écrit. null si ce n'est pas exploitable. */
function lire(brut: string, cle: string): TextesBoutique | null {
  const debut = brut.indexOf("{");
  const fin = brut.lastIndexOf("}");
  if (debut < 0 || fin <= debut || brut.includes("#ERREUR")) return null;
  try {
    const o = JSON.parse(brut.slice(debut, fin + 1)) as Record<string, unknown>;
    const benefices = Array.isArray(o.benefices) ? o.benefices.map((b) => texte(b, 40)).filter(Boolean) : [];
    const faq = Array.isArray(o.faq)
      ? o.faq
          .map((x) => (x && typeof x === "object" ? { q: texte((x as Record<string, unknown>).q, 90), r: texte((x as Record<string, unknown>).r, 220) } : null))
          .filter((x): x is { q: string; r: string } => !!x && !!x.q && !!x.r)
          .slice(0, 2)
      : [];
    const t: TextesBoutique = {
      cle,
      accroche: texte(o.accroche, 60),
      sousTitre: texte(o.sousTitre, 120),
      description: texte(o.description, 320),
      benefices: [benefices[0] ?? "", benefices[1] ?? "", benefices[2] ?? ""],
      faq,
      aPropos: texte(o.aPropos, 260),
    };
    // Sa première pub et sa première vidéo : gardées seulement si elles sont complètes.
    const pub = o.pub as Record<string, unknown> | undefined;
    if (pub && texte(pub.titre, 50) && texte(pub.texte, 180) && texte(pub.bouton, 24))
      t.pub = { titre: texte(pub.titre, 50), texte: texte(pub.texte, 180), bouton: texte(pub.bouton, 24) };
    const video = o.video as Record<string, unknown> | undefined;
    const plans = video && Array.isArray(video.plans) ? video.plans.map((x) => texte(x, 110)).filter(Boolean) : [];
    if (video && texte(video.accroche, 90) && plans.length >= 3) t.video = { accroche: texte(video.accroche, 90), plans: [plans[0], plans[1], plans[2]] };
    return t.accroche && t.description && benefices.length >= 3 ? t : null;
  } catch {
    return null;
  }
}

/** Une ligne de code : chaînes en orangé, clés en blanc, commentaires en gris. */
function Ligne({ l }: { l: string }) {
  if (l.trimStart().startsWith("//")) return <span className="text-[#7d8299]">{l}</span>;
  return (
    <span className="text-white">
      {l.split(/("(?:[^"\\]|\\.)*"?)/g).map((m, i) =>
        m.startsWith('"') ? (
          <span key={i} className={/^\s*"[^"]*":/.test(l) && l.indexOf(m) === l.search(/"/) ? "text-white" : "text-[#FFB27A]"}>
            {m}
          </span>
        ) : (
          <span key={i}>{m}</span>
        ),
      )}
    </span>
  );
}

export function EcranCreation({ p, suivant }: { p: Profil; suivant: () => void }) {
  const cle = cleTextes(p.nomBoutique, p.produit.id === "perso" ? `perso:${p.produit.nom}` : p.produit.id, p.niche);
  const [brut, setBrut] = useState("");
  const [etat, setEtat] = useState<"ecrit" | "fini" | "repli">("ecrit");
  // Pendant que les textes se préparent (environ 4 s), on écrit les vrais réglages de sa boutique.
  const reglages = [
    `// ${p.nomBoutique} · ${p.style.nom} · ${p.produit.nom}`,
    `boutique.nom = "${p.nomBoutique}"`,
    `boutique.theme = "${p.style.nom}"`,
    `couleurs.principale = "${p.style.accent}"`,
    `couleurs.fond = "${p.style.fond}"`,
    `produit.titre = "${p.produit.nom}"`,
    `produit.prix = "${p.produit.prix}"`,
    `produit.photos = ["studio", "mise-en-scene"]`,
    `// Tes textes de vente`,
  ];
  const [vus, setVus] = useState(1);
  useEffect(() => {
    const t = window.setInterval(() => setVus((v) => Math.min(v + 1, reglages.length)), 420);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const boite = useRef<HTMLDivElement>(null);
  const dejaFait = p.textes?.cle === cle;

  useEffect(() => {
    // Déjà créée pour ces choix (retour en arrière) : on ne réécrit pas.
    if (dejaFait) {
      suivant();
      return;
    }
    const arret = new AbortController();
    let accumule = "";
    (async () => {
      try {
        const r = await fetch("/api/boutique", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nom: p.nomBoutique,
            niche: p.niche,
            produit: p.produit.id,
            style: p.style.id,
            // Son propre produit (collé sur l'accueil) : on envoie ce qu'on en a lu.
            perso: p.produit.id === "perso" ? { nom: p.produit.nom, description: p.produit.fiche?.description, benefices: p.produit.fiche?.benefices, option: p.produit.fiche?.option } : undefined,
          }),
          signal: arret.signal,
        });
        if (!r.ok || !r.body) throw new Error("indisponible");
        const lecteur = r.body.getReader();
        const decodeur = new TextDecoder();
        for (;;) {
          const { done, value } = await lecteur.read();
          if (done) break;
          accumule += decodeur.decode(value, { stream: true });
          setBrut(accumule);
        }
        const t = lire(accumule, cle);
        parcours.ecrireTextes(t);
        setEtat(t ? "fini" : "repli");
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        parcours.ecrireTextes(null);
        setEtat("repli");
      }
    })();
    return () => arret.abort();
    // suivant change à chaque rendu du parent : on ne relance pas pour autant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ses visuels : prêts ou échoués (on n'attend plus), et la limite d'attente.
  const etatV = p.visuels?.etat;
  const regle = (k: SorteVisuel) => !!etatV && etatV[k] !== "en-cours";
  const visuelsFinis = regle("scene") && regle("detail") && regle("vertical");
  const [tropLong, setTropLong] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setTropLong(true), 40_000);
    return () => window.clearTimeout(t);
  }, []);
  const toutFini = etat !== "ecrit" && (visuelsFinis || tropLong);
  useEffect(() => {
    if (!toutFini) return;
    const t = window.setTimeout(suivant, etat === "fini" ? 1300 : 1900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toutFini]);

  useEffect(() => {
    boite.current?.scrollTo({ top: boite.current.scrollHeight });
  }, [brut, etatV]);

  const partTextes = etat === "ecrit" ? Math.min(0.3 * (vus / reglages.length) + 0.7 * (brut.length / TAILLE_ATTENDUE), 0.97) : 1;
  const nbRegles = (["scene", "detail", "vertical"] as const).filter(regle).length;
  const part = toutFini ? 1 : Math.min(0.62 * partTextes + 0.38 * (nbRegles / 3), 0.98);
  const revele = partTextes >= 1 ? 4 : partTextes > 0.6 ? 3 : partTextes > 0.3 ? 2 : partTextes > 0.05 ? 1 : 0;
  const etapes: { t: string; fait: boolean; enCours: boolean }[] = [
    ...[`Mise en page ${p.style.nom.toLowerCase()}`, "Nom, couleurs et police", "Tes textes de vente", "Ta fiche produit"].map((t, i) => ({
      t,
      fait: revele > i,
      enCours: revele === i && etat === "ecrit",
    })),
    { t: "Tes photos produit", fait: regle("scene") && regle("detail"), enCours: !(regle("scene") && regle("detail")) },
    { t: p.voie === "pub" ? "Ta première pub" : "Ta première vidéo", fait: regle("vertical") && etat !== "ecrit", enCours: !(regle("vertical") && etat !== "ecrit") },
  ];
  const NOMS_VISUELS: Record<SorteVisuel, string> = { scene: "miseEnScene", detail: "grosPlan", vertical: p.voie === "pub" ? "pub.story" : "video.miniature" };
  const lignesVisuels = (["scene", "detail", "vertical"] as const)
    .filter((k) => etatV?.[k] === "ok")
    .map((k) => `visuels.${NOMS_VISUELS[k]} = "généré"`);
  const lignes = [
    ...reglages.slice(0, vus),
    ...(brut ? brut.replace("#ERREUR", "").split("\n") : []),
    ...(lignesVisuels.length ? ["// Tes photos et ta première " + (p.voie === "pub" ? "pub" : "vidéo"), ...lignesVisuels] : []),
  ];

  if (dejaFait) return null;

  return (
    <div className="flex flex-col gap-6 pt-[1svh] lg:pt-[3svh]">
      <div className="lg:mx-auto lg:w-full lg:max-w-[1000px]">
        <EnTete sur={p.nomBoutique} titre={toutFini ? "Ta boutique est créée" : "FirstShop crée ta boutique"} />
      </div>

      <div className="grid gap-6 lg:mx-auto lg:w-full lg:max-w-[1000px] lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-[20px] border border-white/12 bg-[#0B0C12] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
              </span>
              <span className="text-[13px] text-brume">boutique.json</span>
              <span className="text-[13px] font-semibold text-orange tabular-nums">{Math.round(part * 100)} %</span>
            </div>
            <div ref={boite} aria-hidden="true" className="sans-barre h-[clamp(170px,26svh,280px)] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.75] sm:text-[13.5px] lg:h-[320px]">
              {lignes.map((l, i) => (
                <div key={i} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                  <span className="mr-3 inline-block w-5 text-right text-[#4b5066] tabular-nums select-none">{i + 1}</span>
                  <Ligne l={l} />
                </div>
              ))}
              {!toutFini && <span className="ml-8 inline-block h-[1.1em] w-[0.55em] translate-y-[3px] animate-pulse bg-orange" />}
            </div>
          </div>

          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0" aria-live="polite">
            {etapes.map(({ t, fait, enCours }) => {
              return (
                <li
                  key={t}
                  className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 text-[14px] font-medium transition-colors duration-300 ${
                    fait ? "border-white/20 bg-white/[.07] text-white" : enCours ? "border-white/15 text-white" : "border-[var(--trait)] text-[#8f95ad]"
                  }`}
                >
                  <span className={`flex size-[18px] flex-none items-center justify-center rounded-full ${fait ? "bg-white" : "border-2 border-white/20"}`}>
                    {fait ? <Check size={12} strokeWidth={3.4} className="text-nuit" /> : enCours ? <span className="size-1.5 animate-pulse rounded-full bg-orange" /> : null}
                  </span>
                  {t}
                </li>
              );
            })}
          </ul>
          {/* Ses visuels, au fur et à mesure */}
          <div className="grid grid-cols-3 gap-2" aria-label="Tes visuels">
            {(["scene", "detail", "vertical"] as const).map((k) => {
              const img = p.visuels?.images[k];
              return (
                <div key={k} className="relative aspect-square overflow-hidden rounded-xl border border-white/12 bg-white/[.04]">
                  {img ? (
                    <motion.img
                      src={img}
                      alt={k === "scene" ? "Ton produit mis en scène" : k === "detail" ? "Gros plan de ton produit" : p.voie === "pub" ? "Le visuel de ta pub" : "La miniature de ta vidéo"}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease: COURBE }}
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : etatV?.[k] === "echec" ? null : (
                    <span className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/[.06] via-white/[.12] to-white/[.04]" />
                  )}
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-px text-[12px] font-semibold text-white backdrop-blur">
                    {k === "scene" ? "Mise en scène" : k === "detail" ? "Gros plan" : p.voie === "pub" ? "Ta pub" : "Ta vidéo"}
                  </span>
                </div>
              );
            })}
          </div>
          {etat === "repli" && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ease: COURBE }} className="m-0 text-[14px] text-brume">
              On a gardé les textes de base de ton univers : tu pourras les réécrire ensuite.
            </motion.p>
          )}
        </div>

        <div className="mx-auto w-[min(52vw,210px)] lg:w-full">
          <Telephone fond={p.style.fond} texte={p.style.texte} rapport="9/17.5">
            <ApercuBoutique style={p.style} nom={p.nomBoutique} niche={p.niche} vedette={p.produit} variante="complet" revele={revele} />
          </Telephone>
        </div>
      </div>
    </div>
  );
}
