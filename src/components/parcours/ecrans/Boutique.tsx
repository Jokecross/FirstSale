"use client";

// Phase 3 — Ta boutique : écrans 12 (style), 13 (nom), 14 (premier produit).

import { AnimatePresence, motion } from "motion/react";
import { Check, Maximize2, PenLine, RefreshCw, Search, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { Telephone } from "@/components/boutique/Cadres";
import { BoutonChoisir, PleinEcran } from "@/components/boutique/PleinEcran";
import { VisuelProduit } from "@/components/boutique/VisuelProduit";
import {
  COULEURS, NOMS, POLICES, POLICE_DU_STYLE, PRODUITS, STYLES, THEMES, TOUS_LES_PRODUITS, couleursDe, ecart, produitDe, produitPerso, styleDuTheme, type Niche, type Produit,
} from "@/lib/catalogue";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import { SEMAINE } from "@/lib/selection";
import type { Profil } from "@/lib/profil";
import { COURBE, EnTete } from "../ui";

function CocheRonde({ choisie }: { choisie: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-[24px] flex-none items-center justify-center rounded-full border-2 transition-colors duration-200 ${
        choisie ? "border-white bg-white" : "border-white/30"
      }`}
    >
      {choisie && <Check size={15} strokeWidth={3.2} className="text-nuit" />}
    </span>
  );
}

// ---------------------------------------------------------------- Écran 12

/** Écran 12 : les modèles de boutique, chacun montré sur une boutique d'exemple. On peut l'ouvrir en grand. */
export function EcranStyle({ e }: { e: EtatParcours; p: Profil }) {
  const [grand, setGrand] = useState<number | null>(null);
  const choisi = e.choix.modele;

  function choisir(i: number) {
    const t = THEMES[i];
    parcours.choisir("modele", i);
    parcours.choisir("style", t.style);
    parcours.choisir("couleur", COULEURS.findIndex((c) => c.id === t.couleur));
    parcours.choisir("police", t.police);
  }

  const t = grand === null ? null : THEMES[grand];
  return (
    <>
      <EnTete titre="Choisis le modèle de ta boutique" aide={`${THEMES.length} modèles. Ouvre-les en grand pour te projeter : on l’adapte ensuite à ton produit.`} />
      <div role="radiogroup" aria-label="Modèle de ta boutique" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {THEMES.map((th, i) => {
          const on = choisi === i;
          return (
            <motion.div
              key={th.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: COURBE, delay: Math.min(i, 8) * 0.04 }}
              className={`relative flex flex-col gap-2.5 rounded-[22px] border p-2 transition-[border-color,background-color] ${
                on ? "border-white bg-white/[.10] shadow-[0_10px_40px_-12px_rgba(255,255,255,.3)]" : "border-[var(--trait)] bg-white/[.03] hover:border-white/30"
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`${th.nom} : ${th.ambiance}`}
                onClick={() => choisir(i)}
                className="relative cursor-pointer overflow-hidden rounded-[16px] border-0 p-0"
                style={{ aspectRatio: "9/14", background: styleDuTheme(th).fond }}
              >
                <span className="pointer-events-none absolute inset-0">
                  <ApercuBoutique style={styleDuTheme(th)} nom={th.exemple.nom} niche={th.exemple.niche} vedette={produitDe(th.exemple.produit)} echelle="min(calc(100cqw / 26), 11px)" />
                </span>
              </button>
              <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
                <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => choisir(i)} className="flex min-w-0 cursor-pointer flex-col border-0 bg-transparent p-0 text-left text-white">
                  <span className="text-[16px] font-semibold">{th.nom}</span>
                  <span className="line-clamp-1 text-[13px] text-brume">{th.ambiance}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGrand(i)}
                  aria-label={`Ouvrir ${th.nom} en grand`}
                  className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[.06] text-white hover:border-white/40"
                >
                  <Maximize2 aria-hidden="true" size={17} strokeWidth={2} />
                </button>
              </div>
              {on && (
                <span className="absolute top-3.5 right-3.5 flex size-7 items-center justify-center rounded-full bg-white shadow-lg">
                  <Check aria-hidden="true" size={15} strokeWidth={3.2} className="text-nuit" />
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
      {t && (
        <PleinEcran
          ouvert={grand !== null}
          fermer={() => setGrand(null)}
          titre={`Modèle ${t.nom}`}
          etiquette="Exemple de boutique · ton nom, ton produit et tes textes à la place"
          boutique={{ style: styleDuTheme(t), nom: t.exemple.nom, niche: t.exemple.niche, produit: produitDe(t.exemple.produit) }}
          action={
            <BoutonChoisir
              choisi={choisi === grand}
              onClick={() => {
                if (grand !== null) choisir(grand);
                setGrand(null);
              }}
            />
          }
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------- Écran « identite »

/** Sa couleur et sa police : l'aperçu change en direct. Rien à générer, donc gratuit et immédiat. */
export function EcranIdentite({ e, p }: { e: EtatParcours; p: Profil }) {
  const base = STYLES[e.choix.style ?? 0];
  const couleurs = couleursDe(base);
  const couleurActive = COULEURS.find((c) => c.valeur === p.style.accent) ?? couleurs[0];
  const policeActive = e.choix.police ?? POLICE_DU_STYLE[base.id];

  const apercu = (
    <Telephone fond={p.style.fond} texte={p.style.texte} rapport="9/17">
      <ApercuBoutique style={p.style} nom={e.nom.trim() || p.nomBoutique} niche={p.niche} vedette={p.produit} textes={p.textes} variante="complet" />
    </Telephone>
  );

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center lg:gap-16">
      <div className="flex flex-col gap-7">
        <EnTete titre="Donne-lui ta couleur" aide={`Couleur et police de ton modèle ${THEMES[e.choix.modele ?? 0]?.nom ?? base.nom}. Tu pourras changer ensuite.`} />

        {/* Mobile : le haut de la boutique, en direct */}
        <div className="relative mx-auto h-[clamp(170px,46vw,210px)] w-[min(100%,330px)] overflow-hidden lg:hidden">
          <div className="[mask-image:linear-gradient(to_bottom,#000_62%,transparent)]">{apercu}</div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="m-0 text-sm font-medium text-brume">
            Couleur principale : <span className="font-semibold text-white">{couleurActive.nom}</span>
          </p>
          <div role="radiogroup" aria-label="Couleur principale" className="grid grid-cols-6 gap-2 sm:gap-3">
            {couleurs.map((c) => {
              const choisie = c === couleurActive;
              return (
                <motion.button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={choisie}
                  aria-label={c.nom}
                  onClick={() => parcours.choisir("couleur", COULEURS.indexOf(c))}
                  whileTap={{ scale: 0.92 }}
                  className={`flex aspect-square min-h-11 cursor-pointer items-center justify-center rounded-full border-2 p-[3px] transition-colors ${
                    choisie ? "border-white" : "border-transparent hover:border-white/30"
                  }`}
                >
                  <span className="flex size-full items-center justify-center rounded-full" style={{ background: c.valeur, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12)" }}>
                    {choisie && <Check aria-hidden="true" size={18} strokeWidth={3} style={{ color: c.sur }} />}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="m-0 text-sm font-medium text-brume">Police des titres</p>
          <div role="radiogroup" aria-label="Police des titres" className="grid grid-cols-3 gap-2.5">
            {POLICES.map((pl, i) => {
              const choisie = policeActive === i;
              return (
                <motion.button
                  key={pl.id}
                  type="button"
                  role="radio"
                  aria-checked={choisie}
                  onClick={() => parcours.choisir("police", i)}
                  whileTap={{ scale: 0.97 }}
                  className={`flex min-h-[104px] cursor-pointer flex-col items-start justify-between gap-2 rounded-[var(--r-case)] border p-3.5 text-left text-white transition-[border-color,background-color] ${
                    choisie ? "border-white bg-white/[.10]" : "border-[var(--trait)] bg-[var(--voile)] hover:border-white/30"
                  }`}
                >
                  <span className="text-[30px] leading-none" style={{ fontFamily: pl.famille, fontWeight: pl.poids }}>
                    Aa
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[15px] font-semibold">{pl.nom}</span>
                    <span className="text-[13px] leading-snug text-brume">{pl.description}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ordinateur : le téléphone entier à droite */}
      <div className="hidden lg:block">{apercu}</div>
    </div>
  );
}

// ---------------------------------------------------------------- Écran 13

/** Écran 13 : le nom s'affiche en direct dans sa boutique. Aperçu au-dessus du champ sur mobile (visible avec le clavier). */
export function EcranNom({ e, p }: { e: EtatParcours; p: Profil }) {
  const tous = NOMS[p.niche];
  const [decalage, setDecalage] = useState(0);
  const proposes = [0, 1, 2].map((k) => tous[(decalage + k) % tous.length]);
  const nom = e.nom.trim() || "Ta boutique";

  const apercu = (
    <Telephone fond={p.style.fond} texte={p.style.texte} rapport="9/17">
      <ApercuBoutique style={p.style} nom={nom} niche={p.niche} variante="complet" />
    </Telephone>
  );

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center lg:gap-16">
      <div className="flex flex-col gap-7">
        <EnTete titre="Comment s’appelle ta boutique ?" aide="Choisis une idée ou écris le tien." />

        {/* Mobile : le haut de la boutique, en direct */}
        <div className="relative mx-auto h-[clamp(160px,44vw,190px)] w-[min(100%,330px)] overflow-hidden lg:hidden">
          <div className="[mask-image:linear-gradient(to_bottom,#000_62%,transparent)]">{apercu}</div>
        </div>

        <div className="flex flex-col gap-2.5">
          <label htmlFor="nom-boutique" className="text-sm font-medium text-brume">
            Le nom de ta boutique
          </label>
          <div className="relative">
            <PenLine aria-hidden="true" size={20} strokeWidth={1.9} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-brume" />
            <input
              id="nom-boutique"
              type="text"
              maxLength={32}
              autoComplete="off"
              enterKeyHint="done"
              placeholder="Écris un nom"
              value={e.nom}
              onChange={(ev) => parcours.nommerBoutique(ev.target.value)}
              className="champ h-16 w-full rounded-[var(--r-case)] border border-white/20 bg-white/[.05] pr-5 pl-13 text-[20px] font-semibold text-white transition-colors focus:border-white/60"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="m-0 flex items-center gap-2 text-sm font-medium text-brume">
            <Sparkles aria-hidden="true" size={15} strokeWidth={2} className="text-orange" />
            Idées pour {p.nicheLabel === "produit à choisir" ? "toi" : `une boutique ${p.nicheLabel.toLowerCase()}`}
          </p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Noms proposés">
            <AnimatePresence mode="popLayout" initial={false}>
              {proposes.map((n, k) => {
                const choisi = e.nom === n;
                return (
                  <motion.button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={choisi}
                    onClick={() => parcours.nommerBoutique(n)}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.35, ease: COURBE, delay: k * 0.05 }}
                    whileTap={{ scale: 0.96 }}
                    className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full border px-5 text-[16px] font-semibold transition-colors ${
                      choisi ? "border-white bg-white text-nuit" : "border-[var(--trait)] bg-white/[.06] text-white hover:border-white/30"
                    }`}
                  >
                    {choisi && <Check size={15} strokeWidth={3} />}
                    {n}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={() => setDecalage((d) => (d + 3) % tous.length)}
            className="flex min-h-11 w-fit cursor-pointer items-center gap-2 border-0 bg-transparent px-0 text-[15px] font-medium text-brume hover:text-white"
          >
            <RefreshCw aria-hidden="true" size={15} strokeWidth={2} />
            <span className="underline decoration-white/25 underline-offset-4">Proposer d’autres noms</span>
          </button>
        </div>
      </div>

      {/* Ordinateur : le téléphone entier à droite */}
      <div className="hidden lg:block">{apercu}</div>
    </div>
  );
}

// ---------------------------------------------------------------- Écran 14

/** Niches déjà cherchées pendant la session : on ne rejoue pas la recherche en revenant en arrière. */
const dejaCherche = new Set<Niche>();
const PLACES_RETENUES = [1, 5, 6];

function tuilesDeRecherche(niche: Niche): { produit: Produit; retenu: boolean }[] {
  const retenus = PRODUITS[niche];
  const autres = TOUS_LES_PRODUITS.filter((x) => !retenus.some((r) => r.id === x.id));
  const tuiles: { produit: Produit; retenu: boolean }[] = [];
  let a = 0;
  for (let k = 0; k < 9; k++) {
    const r = PLACES_RETENUES.indexOf(k);
    tuiles.push(r >= 0 ? { produit: retenus[r], retenu: true } : { produit: autres[(a++ * 2 + niche.length) % autres.length], retenu: false });
  }
  return tuiles;
}

/** La recherche : les produits défilent, les critères se cochent, trois produits restent. Environ 3,5 secondes. */
function Recherche({ p, fin }: { p: Profil; fin: () => void }) {
  const criteres = [
    `Univers : ${p.nicheLabel.toLowerCase()}`,
    "Simple à expliquer en quelques secondes",
    "Prix de vente sous 50 €",
    p.voie === "pub" ? "Facile à présenter en publicité" : "Facile à montrer en vidéo",
  ];
  const [faits, setFaits] = useState(0);
  const tuiles = tuilesDeRecherche(p.niche);

  useEffect(() => {
    const t = criteres.map((_, k) => window.setTimeout(() => setFaits(k + 1), 600 + k * 650));
    const f = window.setTimeout(fin, 600 + criteres.length * 650 + 700);
    return () => {
      t.forEach(clearTimeout);
      clearTimeout(f);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tri = faits >= 2; // les produits écartés s'effacent à partir du 2e critère
  const fini = faits === criteres.length;

  return (
    <motion.div
      key="recherche"
      exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
      className="flex flex-col gap-7"
    >
      <EnTete titre="On cherche ton premier produit" aide={`On passe la sélection FirstShop de la ${SEMAINE.libelle} au crible de tes critères.`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr] lg:items-center lg:gap-12">
        <div className="relative mx-auto grid w-full max-w-[min(320px,calc(100svh-400px))] grid-cols-3 gap-2 overflow-hidden rounded-[20px] p-1 lg:max-w-[420px] lg:gap-2.5" aria-hidden="true">
          {tuiles.map(({ produit, retenu }, k) => {
            const efface = tri && !retenu;
            return (
              <motion.div
                key={k}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{
                  opacity: efface ? 0.18 : 1,
                  scale: fini && retenu ? 1.04 : 1,
                  filter: efface ? "grayscale(1)" : "grayscale(0)",
                }}
                transition={{ duration: 0.5, ease: COURBE, delay: tri ? 0 : k * 0.05 }}
                className={`overflow-hidden rounded-2xl ${fini && retenu ? "shadow-[0_0_0_2px_#fff,0_14px_40px_-12px_rgba(255,255,255,.4)]" : ""}`}
              >
                <VisuelProduit id={produit.id} teinte={produit.teinte} className="aspect-square" />
              </motion.div>
            );
          })}
          {/* Faisceau qui balaie la grille */}
          {!fini && (
            <motion.span
              className="pointer-events-none absolute inset-x-0 h-14"
              style={{ background: "linear-gradient(to bottom, transparent, rgba(255,154,77,.35), transparent)", filter: "blur(6px)" }}
              initial={{ top: "-12%" }}
              animate={{ top: ["-12%", "92%", "-12%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </div>

        <ul className="m-0 flex list-none flex-col gap-2.5 p-0" aria-live="polite">
          {criteres.map((c, k) => {
            const fait = k < faits;
            return (
              <li
                key={c}
                className={`flex min-h-[52px] items-center gap-3 rounded-[var(--r-case)] border px-4 text-[16px] font-medium transition-colors duration-300 ${
                  fait ? "border-white/25 bg-white/[.07] text-white" : "border-[var(--trait)] bg-white/[.02] text-brume"
                }`}
              >
                <span className={`flex size-[22px] flex-none items-center justify-center rounded-full transition-colors duration-300 ${fait ? "bg-white" : "border-2 border-white/20"}`}>
                  {fait ? (
                    <motion.span initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 22 }} className="flex">
                      <Check size={14} strokeWidth={3.2} className="text-nuit" />
                    </motion.span>
                  ) : k === faits ? (
                    <Search size={12} strokeWidth={3} className="animate-pulse text-orange" />
                  ) : null}
                </span>
                {c}
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
}

/** Écran 14 : la recherche, puis trois produits pour son univers. */
export function EcranProduit({ e, p }: { e: EtatParcours; p: Profil }) {
  // Son propre produit (collé sur l'accueil) passe en premier, avec 2 de nos suggestions.
  const perso = e.analyse?.produit ? produitPerso(e.analyse.produit) : null;
  const [cherche, setCherche] = useState(() => !perso && !dejaCherche.has(p.niche) && e.choix.produit === undefined);
  const catalogue = PRODUITS[p.niche];
  const tousLesProduits = perso ? [perso, ...catalogue] : catalogue;
  const [tout, setTout] = useState(false);
  // 3 produits mis en avant, les autres sur demande ; si le produit choisi est plus loin, on montre tout.
  const choisiLoin = e.choix.monProduit !== 1 && (e.choix.produit ?? 0) >= (perso ? 2 : 3);
  const produits = tout || choisiLoin ? tousLesProduits : tousLesProduits.slice(0, 3);
  const restants = tousLesProduits.length - produits.length;
  const estChoisi = (pr: Produit) => (pr.id === "perso" ? e.choix.monProduit === 1 : e.choix.monProduit !== 1 && e.choix.produit === catalogue.indexOf(pr));
  const choisirProduit = (pr: Produit) => {
    if (pr.id === "perso") return parcours.choisir("monProduit", 1);
    parcours.choisir("monProduit", 0);
    parcours.choisir("produit", catalogue.indexOf(pr));
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {cherche ? (
        <Recherche
          key="recherche"
          p={p}
          fin={() => {
            dejaCherche.add(p.niche);
            setCherche(false);
          }}
        />
      ) : (
        <motion.div
          key="resultats"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: COURBE } }}
          className="flex flex-col gap-7"
        >
          <EnTete
            titre="Choisis ton premier produit"
            aide={
              perso
                ? `Ton produit, et ${catalogue.length} alternatives qui se vendent déjà bien. Tu pourras en changer ensuite.`
                : `${catalogue.length} produits qui se vendent déjà bien, choisis pour toi. Tu pourras en changer ensuite.`
            }
          />
          <p className="-mt-3 m-0 flex items-center gap-2 text-[14px] font-semibold text-brume">
            <Sparkles aria-hidden="true" size={15} strokeWidth={2} className="text-orange" />
            La sélection FirstShop · {SEMAINE.court}
          </p>
          <div role="radiogroup" aria-label="Ton premier produit" className="grid gap-3 lg:grid-cols-3 lg:gap-5">
            {produits.map((pr, i) => {
              const choisi = estChoisi(pr);
              return (
                <motion.button
                  key={pr.id}
                  type="button"
                  role="radio"
                  aria-checked={choisi}
                  onClick={() => choisirProduit(pr)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: COURBE, delay: 0.08 + Math.min(i, 3) * 0.1 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative flex cursor-pointer items-stretch gap-4 rounded-[24px] border p-2.5 text-left text-white transition-[border-color,background-color,box-shadow] duration-200 lg:flex-col lg:gap-0 lg:p-2.5 ${
                    choisi
                      ? "border-white bg-white/[.10] shadow-[0_10px_40px_-10px_rgba(255,255,255,.25)]"
                      : "border-[var(--trait)] bg-white/[.03] hover:border-white/30"
                  }`}
                >
                  <span className="relative w-[112px] flex-none overflow-hidden rounded-[18px] sm:w-[128px] lg:w-full">
                    <VisuelProduit id={pr.id} teinte={pr.teinte} src={pr.photo} className="aspect-square" />
                    {pr.id === "perso" ? (
                      <span className="absolute top-2 left-2 rounded-md bg-orange px-1.5 py-px text-[12px] font-bold text-nuit">Ton produit</span>
                    ) : (
                      <span className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-px text-[12px] font-semibold text-white backdrop-blur">
                        <Star aria-hidden="true" size={11} strokeWidth={0} className="fill-[#FFC24A]" />
                        {pr.fournisseur.note}
                      </span>
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5 py-1 pr-1 lg:px-2.5 lg:pt-4 lg:pb-2.5">
                    <span className="flex items-start justify-between gap-2">
                      <span className="pr-8 text-[17px] font-semibold leading-snug lg:pr-0">{pr.nom}</span>
                      <span className="hidden lg:block">
                        <CocheRonde choisie={choisi} />
                      </span>
                    </span>
                    <span className="text-[15px] text-brume">
                      Tu le vends <span className="text-[17px] font-bold text-white">{pr.prix}</span>
                    </span>
                    <span className="text-[14px] leading-snug text-brume">
                      {pr.fournisseur.achat === "à vérifier" ? (
                        "Prix d’achat à vérifier chez ton fournisseur."
                      ) : (
                        <>
                          Acheté {pr.fournisseur.achat} : tu gardes <span className="font-semibold text-white">{ecart(pr)}</span> par vente, avant livraison et pub.
                        </>
                      )}
                    </span>
                    <span className="text-[15px] leading-snug text-brume">{pr.pourquoi}</span>
                    {pr.fournisseur.ventes && <span className="text-[13px] text-[#8f95ad]">Déjà {pr.fournisseur.ventes} ventes chez le fournisseur</span>}
                    <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
                      {pr.atouts.map((a) => (
                        <span key={a} className="rounded-full border border-white/15 px-2.5 py-0.5 text-[13px] font-medium text-brume">
                          {a}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="absolute top-3.5 right-3.5 lg:hidden">
                    <CocheRonde choisie={choisi} />
                  </span>
                </motion.button>
              );
            })}
          </div>
          {restants > 0 && (
            <button
              type="button"
              onClick={() => setTout(true)}
              className="mx-auto flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[.05] px-6 text-[16px] font-semibold text-white hover:border-white/45"
            >
              Voir {restants} autres produits
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
