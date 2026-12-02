"use client";

// Phase 8 — Après le paiement.
// « generation » : la vraie boutique se génère. Le code qui défile, c'est le vrai réglage de SA boutique
// (son nom, ses couleurs, sa police, son produit) : pas un faux code de film (docs/CHARTE.md, franchise).
// L'écran attend que ses visuels soient prêts (ou échoués : on garde alors les photos du catalogue),
// puis il l'emmène dans son espace, où tout est débloqué.
// « maboutique » : sa boutique en grand, téléphone ou ordinateur, et le bouton « Publier ».

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Link2,
  Lock,
  Palette,
  ShoppingBag,
  Store,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { ApercuDouble } from "@/components/boutique/ApercuDouble";
import { ApercuPub, OutilsPub } from "@/components/boutique/Pub";
import { Telephone } from "@/components/boutique/Cadres";
import { PastilleGarantie } from "@/components/Garantie";
import { COULEURS, ficheDe, POLICES, THEMES, slug, styleDuTheme, themeDe } from "@/lib/catalogue";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete, NotePrototype } from "../ui";
import { adresseDe, Reussite, useCopie } from "./Apres";

// ---------------------------------------------------------------- Génération

type Ligne = { t: "commentaire" | "code"; texte: string; etape: number };

/** Les lignes de réglage de sa boutique, groupées par étape (0 à 5). */
function lignesDe(p: Profil, e: EtatParcours): Ligne[] {
  const f = ficheDe(p.produit);
  const police =
    POLICES[e.choix.police ?? (p.style.id === "luxe" ? 1 : 0)]?.nom ??
    "Moderne";
  const c = (etape: number, texte: string): Ligne => ({
    t: "code",
    texte,
    etape,
  });
  const n = (etape: number, texte: string): Ligne => ({
    t: "commentaire",
    texte: `// ${texte}`,
    etape,
  });
  return [
    n(0, `Thème ${p.style.nom}`),
    c(0, `theme.installer("${p.style.id}")`),
    c(
      0,
      `theme.sections = ["annonce", "accueil", "garanties", "produit", "faq", "pied"]`,
    ),
    n(1, "Nom, couleurs et police"),
    c(1, `boutique.nom = "${p.nomBoutique}"`),
    c(1, `boutique.adresse = "${slug(p.nomBoutique)}"`),
    c(1, `couleurs.fond = "${p.style.fond}"`),
    c(1, `couleurs.principale = "${p.style.accent}"`),
    c(1, `police.titres = "${police}"`),
    n(2, "Ta fiche produit"),
    c(2, `produit.titre = "${p.produit.nom}"`),
    c(2, `produit.prix = "${p.produit.prix}"`),
    c(
      2,
      `produit.${f.option.label.toLowerCase()} = [${f.option.valeurs.map((v) => `"${v.nom}"`).join(", ")}]`,
    ),
    c(2, `produit.benefices = ["${f.benefices[0]}", …]`),
    n(3, "Photos de ton produit"),
    c(3, `photos.installer(["studio", "mise-en-scene", "gros-plan"])`),
    c(3, `pub.installer(["${p.voie === "pub" ? "story" : "miniature"}", "${p.voie === "pub" ? "publication" : "script"}"])`),
    n(4, "Textes et pages"),
    c(4, `textes.ecrire(["description", "faq", "livraison", "retours"])`),
    c(4, `pages.creer(["CGV", "Mentions légales", "Confidentialité"])`),
    n(5, "Paiement et livraison"),
    c(5, `paiement.activer(["carte", "apple-pay", "paypal"])`),
    c(5, `livraison.suivi = true`),
    c(5, `boutique.prete = true`),
  ];
}

const ETAPES_GENERATION = [
  "Thème",
  "Nom, couleurs et police",
  "Fiche produit",
  "Photos et première pub",
  "Textes et pages",
  "Fichiers pour Shopify",
];
/** Construction de l'aperçu (ApercuBoutique `revele`) selon l'étape atteinte. */
const REVELE = [0, 1, 2, 3, 3, 3, 4];

/** Une ligne de code, avec un peu de couleur : clés en blanc, chaînes en orangé, commentaires en gris. */
function Code({ l }: { l: Ligne }) {
  if (l.t === "commentaire")
    return <span className="text-[#7d8299]">{l.texte}</span>;
  const morceaux = l.texte.split(/("[^"]*")/g);
  return (
    <span>
      {morceaux.map((m, i) =>
        m.startsWith('"') ? (
          <span key={i} className="text-[#FFB27A]">
            {m}
          </span>
        ) : (
          <span key={i} className="text-white">
            {m}
          </span>
        ),
      )}
    </span>
  );
}

export function EcranGeneration({
  e,
  p,
  suivant,
}: {
  e: EtatParcours;
  p: Profil;
  suivant: () => void;
}) {
  const lignes = lignesDe(p, e);
  const [vues, setVues] = useState(0);
  const [animFinie, setAnimFinie] = useState(false);
  const [tropLong, setTropLong] = useState(false);
  const etatV = p.visuels?.etat;
  const visuelsFinis = !etatV || !Object.values(etatV).includes("en-cours");
  const boite = useRef<HTMLDivElement>(null);
  const PAS = 330;

  useEffect(() => {
    const t = window.setInterval(
      () => setVues((v) => Math.min(v + 1, lignes.length)),
      PAS,
    );
    const fin = window.setTimeout(() => setAnimFinie(true), 600 + lignes.length * PAS + 1300);
    const limite = window.setTimeout(() => setTropLong(true), 45_000);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(fin);
      window.clearTimeout(limite);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tout est prêt (ou on a assez attendu) : direction son espace.
  useEffect(() => {
    if (animFinie && (visuelsFinis || tropLong)) suivant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animFinie, visuelsFinis, tropLong]);

  useEffect(() => {
    boite.current?.scrollTo({
      top: boite.current.scrollHeight,
      behavior: "smooth",
    });
  }, [vues]);

  const etapeEnCours =
    vues === 0 ? 0 : lignes[Math.min(vues, lignes.length) - 1].etape;
  const fini = vues >= lignes.length;
  const faites = fini ? ETAPES_GENERATION.length : etapeEnCours;
  const pourcent = Math.round((vues / lignes.length) * 100);

  return (
    <div className="flex flex-col gap-6 pt-[2svh] lg:pt-[4svh]">
      <div className="lg:mx-auto lg:w-full lg:max-w-[1000px]">
        <EnTete
          sur="Paiement reçu"
          titre={
            fini ? `${p.nomBoutique} est prête` : `On prépare ${p.nomBoutique}`
          }
        />
      </div>

      <div className="grid gap-6 lg:mx-auto lg:w-full lg:max-w-[1000px] lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4">
          {/* Le code qui s'écrit */}
          <div className="overflow-hidden rounded-[20px] border border-white/12 bg-[#0B0C12] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
              </span>
              <span className="text-[13px] text-brume">
                {slug(p.nomBoutique)}.config
              </span>
              <span className="text-[13px] font-semibold text-orange tabular-nums">
                {pourcent} %
              </span>
            </div>
            <div
              ref={boite}
              aria-hidden="true"
              className="sans-barre h-[clamp(170px,26svh,280px)] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.75] sm:text-[13.5px] lg:h-[300px]"
            >
              {lignes.slice(0, vues).map((l, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25 }}
                  className="whitespace-pre-wrap [overflow-wrap:anywhere]"
                >
                  <span className="mr-3 inline-block w-5 text-right text-[#4b5066] tabular-nums select-none">
                    {i + 1}
                  </span>
                  <Code l={l} />
                </motion.div>
              ))}
              {!fini && (
                <span className="ml-8 inline-block h-[1.1em] w-[0.55em] translate-y-[3px] animate-pulse bg-orange" />
              )}
            </div>
          </div>

          {/* Les étapes */}
          <ul
            className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3"
            aria-live="polite"
          >
            {ETAPES_GENERATION.map((t, i) => {
              const fait = i < faites;
              const enCours = i === faites && !fini;
              return (
                <li
                  key={t}
                  className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 text-[14px] font-medium transition-colors duration-300 ${
                    fait
                      ? "border-white/20 bg-white/[.07] text-white"
                      : enCours
                        ? "border-white/15 text-white"
                        : "border-[var(--trait)] text-[#8f95ad]"
                  }`}
                >
                  <span
                    className={`flex size-[18px] flex-none items-center justify-center rounded-full ${fait ? "bg-white" : "border-2 border-white/20"}`}
                  >
                    {fait ? (
                      <Check
                        size={12}
                        strokeWidth={3.4}
                        className="text-nuit"
                      />
                    ) : enCours ? (
                      <span className="size-1.5 animate-pulse rounded-full bg-orange" />
                    ) : null}
                  </span>
                  {t}
                </li>
              );
            })}
          </ul>
        </div>

        {/* La boutique qui se monte, en même temps que le code */}
        <div className="mx-auto w-[min(52vw,210px)] lg:w-full">
          <Telephone fond={p.style.fond} texte={p.style.texte} rapport="9/17.5">
            <ApercuBoutique
              style={p.style}
              nom={p.nomBoutique}
              niche={p.niche}
              vedette={p.produit}
              textes={p.textes}
              variante="complet"
              revele={REVELE[faites]}
            />
          </Telephone>
        </div>
      </div>

      {animFinie && !visuelsFinis && !tropLong && (
        <p role="status" className="m-0 text-center text-[15px] text-brume lg:mx-auto lg:w-full lg:max-w-[1000px]">
          On termine tes visuels…
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Ma boutique + Publier

function Option({
  icone: Icone,
  titre,
  detail,
  badge,
  onClick,
}: {
  icone: typeof Store;
  titre: string;
  detail: string;
  badge?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-start gap-4 rounded-[20px] border border-[var(--trait)] bg-white/[.04] p-4 text-left text-white transition-[border-color,background-color] hover:border-white/40 hover:bg-white/[.07]"
    >
      <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-white text-nuit">
        <Icone aria-hidden="true" size={20} strokeWidth={2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 text-[17px] font-semibold">
          {titre}
          {badge}
        </span>
        <span className="text-[15px] leading-snug text-brume">{detail}</span>
      </span>
      <ArrowRight
        aria-hidden="true"
        size={18}
        strokeWidth={2.2}
        className="mt-3 flex-none text-brume transition-transform group-hover:translate-x-0.5 group-hover:text-white"
      />
    </button>
  );
}

type Panneau = "choix" | "prive" | "shopify";

function Publier({
  p,
  ouvert,
  fermer,
  suivant,
}: {
  p: Profil;
  ouvert: boolean;
  fermer: () => void;
  suivant: () => void;
}) {
  const router = useRouter();
  const [panneau, setPanneau] = useState<Panneau>("choix");
  const { copie, copier } = useCopie();
  const adresse = adresseDe(p);

  useEffect(() => {
    if (!ouvert) return;
    const echap = (ev: KeyboardEvent) => ev.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert, fermer]);

  return (
    <AnimatePresence onExitComplete={() => setPanneau("choix")}>
      {ouvert && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            aria-hidden="true"
            onClick={fermer}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Publier ta boutique"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.4, ease: COURBE }}
            className="relative max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-[28px] border border-white/15 bg-[#11121a] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:rounded-[28px] sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="m-0 text-[22px] font-bold tracking-[-0.02em]">
                {panneau === "choix"
                  ? "Publier ta boutique"
                  : panneau === "prive"
                    ? "Ton lien est prêt"
                    : "Ouvre-la au public"}
              </p>
              <button
                type="button"
                aria-label="Fermer"
                onClick={fermer}
                className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-white/15 bg-transparent text-white hover:border-white/40"
              >
                <X aria-hidden="true" size={18} strokeWidth={2.2} />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={panneau}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-3"
              >
                {panneau === "choix" && (
                  <>
                    <Option
                      icone={Link2}
                      titre="Lien privé"
                      detail="Tout de suite, pour la montrer à tes proches. Tes clients ne peuvent pas encore payer."
                      onClick={() => {
                        parcours.publier("prive");
                        setPanneau("prive");
                      }}
                    />
                    <Option
                      icone={ShoppingBag}
                      titre="Boutique publique"
                      badge={
                        <span className="rounded-full bg-orange px-2 py-0.5 text-[12px] font-bold text-nuit">
                          Pour vendre
                        </span>
                      }
                      detail="Sur Shopify, avec le paiement de tes clients et les livraisons. On la met en place pour toi."
                      onClick={() => setPanneau("shopify")}
                    />
                  </>
                )}

                {panneau === "prive" && (
                  <>
                    <Reussite />
                    <div className="flex min-h-[60px] items-center justify-center gap-2 rounded-[var(--r-case)] border border-white/20 bg-white/[.05] px-4 text-center text-[17px] font-semibold break-all">
                      <Lock
                        aria-hidden="true"
                        size={15}
                        strokeWidth={2.4}
                        className="flex-none text-brume"
                      />
                      {adresse}
                    </div>
                    <button
                      type="button"
                      onClick={() => copier(`https://${adresse}`)}
                      className="flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[.06] text-[16px] font-semibold text-white hover:border-white/40"
                    >
                      {copie ? (
                        <Check aria-hidden="true" size={18} strokeWidth={2.6} />
                      ) : (
                        <Copy aria-hidden="true" size={18} strokeWidth={2} />
                      )}
                      {copie ? "Lien copié" : "Copier le lien"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        fermer();
                        suivant();
                      }}
                      className="flex h-[56px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white text-[17px] font-semibold text-nuit"
                    >
                      Montrer ma boutique{" "}
                      <ArrowRight
                        aria-hidden="true"
                        size={18}
                        strokeWidth={2.4}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPanneau("shopify")}
                      className="min-h-11 cursor-pointer border-0 bg-transparent text-[15px] font-medium text-brume underline underline-offset-4 hover:text-white"
                    >
                      L’ouvrir au public pour vendre
                    </button>
                  </>
                )}

                {panneau === "shopify" && (
                  <>
                    <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
                      {[
                        {
                          t: "Crée ton compte Shopify",
                          d: "On te guide écran par écran, 5 minutes.",
                        },
                        {
                          t: "Installe l’application FirstShop",
                          d: "Un clic : elle relie ton compte à ta boutique.",
                        },
                        {
                          t: "On envoie ta boutique",
                          d: "Thème, produit, photos, textes et pages : tout arrive chez toi.",
                        },
                      ].map((x, i) => (
                        <li
                          key={x.t}
                          className="flex items-start gap-3.5 rounded-[var(--r-case)] border border-[var(--trait)] bg-white/[.03] p-3.5"
                        >
                          <span className="flex size-8 flex-none items-center justify-center rounded-full bg-white text-[15px] font-bold text-nuit">
                            {i + 1}
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="text-[16px] font-semibold">
                              {x.t}
                            </span>
                            <span className="text-[14px] leading-snug text-brume">
                              {x.d}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ol>
                    <div className="flex justify-center pt-1">
                      <PastilleGarantie detail />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        parcours.publier("shopify");
                        router.push("/espace");
                      }}
                      className="mt-1 flex h-[56px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white text-[17px] font-semibold text-nuit"
                    >
                      C’est parti{" "}
                      <ArrowRight
                        aria-hidden="true"
                        size={18}
                        strokeWidth={2.4}
                      />
                    </button>
                    <NotePrototype>
                      la connexion à Shopify n’est pas encore branchée.
                    </NotePrototype>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Galerie des thèmes, après le paiement : chaque thème appliqué à SA boutique (son nom, son produit, ses textes). */
export function Themes({
  e,
  p,
  ouvert,
  fermer,
}: {
  e: EtatParcours;
  p: Profil;
  ouvert: boolean;
  fermer: () => void;
}) {
  const actuel = themeDe(e.choix.modele);
  useEffect(() => {
    if (!ouvert) return;
    const echap = (ev: KeyboardEvent) => ev.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert, fermer]);

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            aria-hidden="true"
            onClick={fermer}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Choisis ton thème"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.4, ease: COURBE }}
            className="relative max-h-[92dvh] w-full max-w-[1000px] overflow-y-auto rounded-t-[28px] border border-white/15 bg-[#11121a] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:rounded-[28px] sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="m-0 text-[22px] font-bold tracking-[-0.02em]">
                  Choisis ton thème
                </p>
                <p className="m-0 text-[15px] text-brume">
                  {THEMES.length} thèmes, appliqués à {p.nomBoutique}. Tu peux
                  en changer quand tu veux.
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={fermer}
                className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-white/15 bg-transparent text-white hover:border-white/40"
              >
                <X aria-hidden="true" size={18} strokeWidth={2.2} />
              </button>
            </div>
            <div
              role="radiogroup"
              aria-label="Thèmes"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
            >
              {THEMES.map((t, i) => {
                const style = styleDuTheme(t);
                const choisi = actuel?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={choisi}
                    onClick={() => {
                      parcours.choisir("modele", i);
                      parcours.choisir("style", t.style);
                      parcours.choisir(
                        "couleur",
                        COULEURS.findIndex((c) => c.id === t.couleur),
                      );
                      parcours.choisir("police", t.police);
                    }}
                    className={`flex cursor-pointer flex-col items-stretch gap-2.5 rounded-[20px] border p-2 text-left text-white transition-[border-color,background-color] ${
                      choisi
                        ? "border-white bg-white/[.10]"
                        : "border-[var(--trait)] bg-white/[.03] hover:border-white/30"
                    }`}
                  >
                    <div
                      className="relative overflow-hidden rounded-[14px]"
                      style={{ aspectRatio: "9/13", background: style.fond }}
                    >
                      <div className="pointer-events-none absolute inset-0">
                        <ApercuBoutique
                          style={style}
                          nom={p.nomBoutique}
                          niche={p.niche}
                          vedette={p.produit}
                          textes={p.textes}
                          echelle="min(calc(100cqw / 30), 9px)"
                        />
                      </div>
                    </div>
                    <span className="flex items-center justify-between gap-2 px-1 pb-1">
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[15px] font-semibold">
                          {t.nom}
                        </span>
                        <span className="truncate text-[13px] text-brume">
                          {t.ambiance}
                        </span>
                      </span>
                      {choisi && (
                        <span className="flex size-6 flex-none items-center justify-center rounded-full bg-white">
                          <Check
                            size={14}
                            strokeWidth={3.2}
                            className="text-nuit"
                          />
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={fermer}
              className="sticky bottom-0 mt-5 flex h-[56px] w-full cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[17px] font-semibold text-nuit shadow-[0_10px_40px_rgba(6,7,12,.85)]"
            >
              Garder ce thème
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function EcranMaBoutique({
  e,
  p,
  suivant,
}: {
  e: EtatParcours;
  p: Profil;
  suivant: () => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [themes, setThemes] = useState(false);
  const actuel = themeDe(e.choix.modele);
  return (
    <>
      <div className="lg:mx-auto lg:w-full lg:max-w-[980px]">
        <EnTete
          titre={`${p.nomBoutique} est prête`}
          aide="Regarde-la sur téléphone et sur ordinateur, choisis ton thème, puis publie-la."
        />
        <button
          type="button"
          onClick={() => setThemes(true)}
          className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-white/20 bg-white/[.05] py-1.5 pr-4 pl-1.5 text-[15px] font-semibold text-white transition-colors hover:border-white/40"
        >
          <span
            className="flex size-9 items-center justify-center rounded-full"
            style={{ background: p.style.accent, color: p.style.surAccent }}
          >
            <Palette aria-hidden="true" size={17} strokeWidth={2} />
          </span>
          Thème : {actuel?.nom ?? p.style.nom}
          <span className="text-brume">· {THEMES.length} au choix</span>
        </button>
      </div>
      <div className="lg:mx-auto lg:w-full lg:max-w-[980px]">
        <ApercuDouble
          p={p}
          droite={
            <button
              type="button"
              onClick={() => setOuvert(true)}
              className="bouton-halo hidden min-h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-5 text-[16px] font-semibold text-nuit transition-transform hover:-translate-y-px lg:flex"
            >
              <Upload aria-hidden="true" size={17} strokeWidth={2.3} />
              Publier
            </button>
          }
        />
      </div>
      {/* Sa première pub (ou vidéo), débloquée : visuels et textes à récupérer */}
      <section className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-[980px]">
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-sm font-semibold tracking-[0.04em] text-orange">Débloqué</p>
          <h2 className="m-0 text-[22px] leading-tight font-bold text-white">{p.voie === "pub" ? "Ta première pub" : "Ta première vidéo"}</h2>
          <p className="m-0 text-[15px] text-brume">
            {p.voie === "pub"
              ? "Télécharge tes visuels et copie ton texte : on règle ta campagne ensemble au jour 1."
              : "Télécharge ta miniature et copie ton script : tu la filmes au jour 1."}
          </p>
        </div>
        <ApercuPub p={p} verrou={false} />
        <OutilsPub p={p} />
      </section>
      {/* Téléphone : le bouton « Publier » en bas de l'écran, comme les autres boutons du parcours */}
      <div className="sticky bottom-0 z-10 -mb-2 bg-[linear-gradient(to_top,var(--nuit)_60%,transparent)] pt-8 pb-[max(14px,env(safe-area-inset-bottom))] lg:hidden">
        <button
          type="button"
          onClick={() => setOuvert(true)}
          className="flex h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white text-[17px] font-semibold text-nuit shadow-[0_10px_40px_rgba(6,7,12,.85)]"
        >
          <Upload aria-hidden="true" size={19} strokeWidth={2.3} />
          Publier ma boutique
        </button>
      </div>
      <Publier
        p={p}
        ouvert={ouvert}
        fermer={() => setOuvert(false)}
        suivant={suivant}
      />
      <Themes e={e} p={p} ouvert={themes} fermer={() => setThemes(false)} />
    </>
  );
}
