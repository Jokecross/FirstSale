"use client";

// La boutique de l'utilisateur. Une seule structure, pensée pour vendre, déclinée en trois styles
// (Épuré, Coloré, Haut de gamme) par des jetons : couleurs, police des titres, arrondis, fond des photos.
//
// Ce qu'on y met, parce que c'est ce qui fait acheter :
// bandeau d'annonce, bandeau d'accueil avec un appel à l'action, garanties (livraison, retours, paiement),
// fiche produit complète (galerie, prix, bénéfices, choix, quantité, ajout au panier, paiement express,
// date de livraison, moyens de paiement, détails repliables), pourquoi ce produit, comment se passe une commande,
// questions fréquentes, autres produits, inscription aux nouveautés, pied de page avec les pages légales,
// et la barre « Ajouter » qui reste en bas sur téléphone.
//
// Ce qu'on n'y met pas : faux avis, faux stock (« plus que 3 »), compte à rebours, prix barré inventé.
//
// Toutes les mesures sont en em. La mise en page suit la largeur du cadre (requêtes de conteneur) :
// une colonne dans un téléphone, deux dans un navigateur.

import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Lock as Cadenas } from "lucide-react";
import {
  ACCROCHES,
  ficheDe,
  PRODUITS,
  SOUS_TITRES,
  type Niche,
  type Produit,
  type Style,
  type VuePhoto,
  type TextesBoutique,
} from "@/lib/catalogue";
import { VisuelProduit } from "./VisuelProduit";

type Props = {
  style: Style;
  nom: string;
  niche: Niche;
  /** Produit mis en avant (choisi à l'écran 14), sinon le premier de l'univers. */
  vedette?: Produit;
  /** « mini » : le haut de la boutique ; « complet » : toute la page. */
  variante?: "mini" | "complet";
  /** Taille de police de base (px ou valeur CSS). Par défaut, suit la largeur du cadre. */
  echelle?: number | string;
  /** Écran 16 : nombre d'étapes construites (1 mise en page, 2 nom et logo, 3 page produit, 4 paiement et livraison). */
  revele?: number;
  /** Textes écrits pour sa boutique (sinon, les textes de base de l'univers). */
  textes?: TextesBoutique;
  /** Avant le paiement : le bas de la boutique est flouté, « Débloqué à la mise en ligne ». */
  verrou?: boolean;
  /** Largeur maximale du contenu (les fonds et bandeaux restent sur toute la largeur), ex. "1200px". */
  largeurMax?: string;
  className?: string;
};

const ECHELLE_AUTO = "min(calc(100cqw / 25), 14px)";
const COURBE = [0.2, 0.7, 0.2, 1] as const;

// ---------------------------------------------------------------- Jetons de style

const titre = (s: Style): CSSProperties => ({
  fontFamily: s.police,
  fontWeight: s.poids,
  letterSpacing:
    s.id === "luxe" ? "0.005em" : s.id === "colore" ? "-0.035em" : "-0.03em",
  lineHeight: 1.08,
});

const etiquette = (s: Style): CSSProperties => ({
  fontSize: "0.68em",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: s.id === "luxe" ? "0.28em" : "0.14em",
  color: s.id === "luxe" ? s.accent : s.doux,
});

const bouton = (s: Style): CSSProperties => ({
  background: s.accent,
  color: s.surAccent,
  borderRadius: s.rayon,
  fontWeight: s.id === "luxe" ? 600 : 700,
  letterSpacing: s.id === "luxe" ? "0.18em" : "0",
  textTransform: s.id === "luxe" ? "uppercase" : "none",
  fontSize: s.id === "luxe" ? "0.74em" : "0.92em",
});

/** Fond doux des blocs (garanties, livraison, sections alternées). Haut de gamme : pas de fond, un filet. */
const bloc = (s: Style): CSSProperties =>
  s.id === "luxe"
    ? { border: `1px solid ${s.trait}` }
    : { background: s.carte };

/** Couleur des icônes et pastilles : noir en Épuré, couleur d'accent ailleurs. */
const marque = (s: Style) => (s.id === "epure" ? s.texte : s.accent);

// ---------------------------------------------------------------- Briques

/** Un morceau de la boutique : flou et gris tant qu'il n'est pas construit (écran 16). */
function Morceau({
  n,
  revele,
  children,
  className,
  style,
}: {
  n: number;
  revele?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  if (revele === undefined)
    return (
      <div className={className} style={style} data-morceau={n}>
        {children}
      </div>
    );
  const fait = revele >= n;
  return (
    <motion.div
      data-morceau={n}
      className={className}
      style={style}
      initial={false}
      animate={
        fait
          ? { opacity: 1, filter: "blur(0px) grayscale(0)" }
          : { opacity: 0.16, filter: "blur(3px) grayscale(1)" }
      }
      transition={{ duration: 0.7, ease: COURBE }}
    >
      {children}
    </motion.div>
  );
}

function Photo({
  s,
  p,
  className = "",
  zoom,
  origine,
  fond,
  style,
  photo,
  tailles,
}: {
  s: Style;
  p: Produit;
  className?: string;
  zoom?: number;
  origine?: string;
  fond?: "clair" | "studio" | "sombre";
  style?: CSSProperties;
  photo?: VuePhoto;
  tailles?: string;
}) {
  return (
    <VisuelProduit
      id={p.id}
      teinte={p.teinte}
      fond={fond ?? s.visuel}
      zoom={zoom}
      origine={origine}
      photo={photo}
      tailles={tailles}
      src={p.photo}
      generees={p.photos}
      className={className}
      style={{ borderRadius: s.rayonCarte, ...style }}
    />
  );
}

function Initiale({ nom, s }: { nom: string; s: Style }) {
  return (
    <span
      className="flex flex-none items-center justify-center"
      style={{
        width: "1.9em",
        height: "1.9em",
        fontSize: "0.95em",
        fontWeight: 800,
        background: s.id === "colore" ? "#FFD23F" : s.accent,
        color: s.id === "colore" ? s.texte : s.surAccent,
        borderRadius:
          s.id === "colore" ? "50%" : s.id === "luxe" ? "0" : "0.4em",
        fontFamily: s.police,
      }}
    >
      {nom.charAt(0).toUpperCase() || "B"}
    </span>
  );
}

function TitreSection({
  s,
  sur,
  children,
  centre = false,
}: {
  s: Style;
  sur?: string;
  children: ReactNode;
  centre?: boolean;
}) {
  return (
    <div
      className={centre ? "text-center" : ""}
      style={{ marginBottom: "1.2em" }}
    >
      {sur && (
        <p className="m-0" style={{ ...etiquette(s), marginBottom: "0.5em" }}>
          {sur}
        </p>
      )}
      <p className="m-0" style={{ ...titre(s), fontSize: "1.45em" }}>
        {children}
      </p>
      {s.id === "luxe" && (
        <span
          className={`block ${centre ? "mx-auto" : ""}`}
          style={{
            width: "2.4em",
            height: 1,
            background: s.accent,
            marginTop: "0.8em",
          }}
        />
      )}
    </div>
  );
}

function Repli({
  s,
  titre: t,
  ouvert = false,
  children,
}: {
  s: Style;
  titre: string;
  ouvert?: boolean;
  children?: ReactNode;
}) {
  return (
    <div style={{ borderBottom: `1px solid ${s.trait}` }}>
      <div
        className="flex items-center justify-between"
        style={{
          padding: "0.95em 0",
          fontWeight: 600,
          fontSize: "0.9em",
          gap: "1em",
        }}
      >
        {t}
        <ChevronDown
          size="1.1em"
          strokeWidth={2}
          className="flex-none"
          style={{
            transform: ouvert ? "rotate(180deg)" : undefined,
            color: s.doux,
          }}
        />
      </div>
      {ouvert && (
        <div
          style={{
            paddingBottom: "1em",
            fontSize: "0.85em",
            color: s.doux,
            lineHeight: 1.55,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

const MOYENS = ["CB", "Visa", "Mastercard", "PayPal", "Apple Pay"];

function Moyens({ s }: { s: Style }) {
  return (
    <span className="flex flex-wrap" style={{ gap: "0.35em" }}>
      {MOYENS.map((m) => (
        <span
          key={m}
          style={{
            fontSize: "0.62em",
            fontWeight: 700,
            padding: "0.35em 0.6em",
            border: `1px solid ${s.trait}`,
            borderRadius: "0.35em",
            color: s.doux,
            background: s.fond,
          }}
        >
          {m}
        </span>
      ))}
    </span>
  );
}

// ---------------------------------------------------------------- Sections

function Annonce({ s }: { s: Style }) {
  const texte = "Livraison offerte dès 39 € · Retours sous 30 jours";
  if (s.id === "colore") {
    return (
      <div
        className="overflow-hidden whitespace-nowrap uppercase"
        style={{
          background: s.annonceFond,
          color: s.annonceTexte,
          fontSize: "0.68em",
          fontWeight: 800,
          padding: "0.7em 0",
          letterSpacing: "0.08em",
        }}
      >
        <span className="defile-boutique inline-block">
          {`${texte} • `.repeat(6)}
        </span>
      </div>
    );
  }
  return (
    <p
      className="m-0 text-center"
      style={{
        background: s.annonceFond,
        color: s.annonceTexte,
        padding: "0.7em 1em",
        fontSize: s.id === "luxe" ? "0.6em" : "0.72em",
        fontWeight: 500,
        letterSpacing: s.id === "luxe" ? "0.22em" : "0.01em",
        textTransform: s.id === "luxe" ? "uppercase" : "none",
        borderBottom: s.id === "luxe" ? `1px solid ${s.trait}` : undefined,
      }}
    >
      {texte}
    </p>
  );
}

function EnTeteCentre({ s, nom }: { s: Style; nom: string }) {
  const liens = ["Boutique", "Nouveautés", "Contact"];
  const trait = s.id === "luxe" ? 1.3 : 1.8;
  return (
    <div style={{ borderBottom: `1px solid ${s.trait}` }}>
      <div
        className="boutique-contenu grid grid-cols-[1fr_auto_1fr] items-center"
        style={{ padding: "0.95em 1.3em" }}
      >
        <span className="flex items-center" style={{ gap: "1.4em" }}>
          <Menu size="1.3em" strokeWidth={trait} className="@xl:hidden" />
          {liens.map((l) => (
            <span
              key={l}
              className="hidden @xl:inline"
              style={
                s.id === "luxe"
                  ? { ...etiquette(s), color: s.doux }
                  : { fontSize: "0.85em", color: s.doux, fontWeight: 500 }
              }
            >
              {l}
            </span>
          ))}
        </span>
        <span
          className="flex min-w-0 items-center justify-center"
          style={{ gap: "0.5em" }}
        >
          {s.id === "colore" && <Initiale nom={nom} s={s} />}
          <span
            className="truncate"
            style={
              s.id === "luxe"
                ? {
                    fontFamily: s.police,
                    fontSize: "1.15em",
                    letterSpacing: "0.26em",
                    textTransform: "uppercase",
                  }
                : {
                    fontSize: "1.2em",
                    fontWeight: s.poids,
                    letterSpacing: "-0.03em",
                  }
            }
          >
            {nom}
          </span>
        </span>
        <span
          className="flex items-center justify-end"
          style={{ gap: "0.95em" }}
        >
          <Search size="1.2em" strokeWidth={trait} />
          <ShoppingBag size="1.2em" strokeWidth={trait} />
        </span>
      </div>
    </div>
  );
}

function EnTete({ s, nom }: { s: Style; nom: string }) {
  if (s.entete !== "gauche") return <EnTeteCentre s={s} nom={nom} />;
  const trait = s.id === "luxe" ? 1.3 : 1.8;
  return (
    <div style={{ borderBottom: `1px solid ${s.trait}` }}>
      <div className="boutique-contenu flex items-center justify-between" style={{ padding: "0.95em 1.3em", gap: "1em" }}>
        <span className="flex min-w-0 items-center" style={{ gap: "0.55em" }}>
          <Initiale nom={nom} s={s} />
          <span
            className="truncate"
            style={s.id === "luxe" ? { fontFamily: s.police, fontSize: "1.05em", letterSpacing: "0.2em", textTransform: "uppercase" } : { fontSize: "1.15em", fontWeight: s.poids, letterSpacing: "-0.03em" }}
          >
            {nom}
          </span>
        </span>
        <span className="flex items-center" style={{ gap: "1.1em" }}>
          {["Boutique", "Nouveautés", "Contact"].map((l) => (
            <span key={l} className="hidden @xl:inline" style={{ fontSize: "0.85em", color: s.doux, fontWeight: 500 }}>
              {l}
            </span>
          ))}
          <Search size="1.2em" strokeWidth={trait} />
          <ShoppingBag size="1.2em" strokeWidth={trait} />
          <Menu size="1.3em" strokeWidth={trait} className="@xl:hidden" />
        </span>
      </div>
    </div>
  );
}

/** Le texte du bandeau d'accueil. `surImage` : posé sur une photo (texte clair). */
function TexteAccueil({ s, niche, centre, surImage = false }: { s: Style; niche: Niche; centre: boolean; surImage?: boolean }) {
  const t = useContext(Textes);
  const doux = surImage ? "rgba(255,255,255,.85)" : s.doux;
  return (
    <div className={centre ? "text-center" : ""} style={surImage ? { color: "#fff" } : undefined}>
      <p className="m-0" style={{ ...etiquette(s), color: surImage ? "rgba(255,255,255,.85)" : etiquette(s).color }}>
        Nouveauté
      </p>
      <p className="m-0" style={{ ...titre(s), fontSize: centre && !surImage ? "2.5em" : "2.15em", marginTop: "0.35em" }}>
        {t?.accroche ?? ACCROCHES[niche]}
      </p>
      <p className={`m-0 ${centre ? "mx-auto" : ""}`} style={{ fontSize: "0.9em", color: doux, marginTop: "0.6em", lineHeight: 1.5, maxWidth: "30em" }}>
        {t?.sousTitre ?? SOUS_TITRES[niche]}
      </p>
      <span className="inline-flex items-center" style={{ ...bouton(s), marginTop: "1.2em", padding: "0.95em 1.6em", gap: "0.5em" }}>
        Découvrir
        {s.id !== "luxe" && <ArrowRight size="1.1em" strokeWidth={2.4} />}
      </span>
      <span className={`flex flex-wrap ${centre ? "justify-center" : ""}`} style={{ gap: "0.4em 1.1em", marginTop: "1em", fontSize: "0.74em", color: doux }}>
        {["Livraison suivie", "Paiement sécurisé"].map((x) => (
          <span key={x} className="flex items-center" style={{ gap: "0.35em" }}>
            <Check size="1.15em" strokeWidth={2.6} color={surImage ? "#fff" : marque(s)} /> {x}
          </span>
        ))}
      </span>
    </div>
  );
}

/** Le bandeau d'accueil, en quatre mises en page : côte à côte, carte arrondie, photo plein écran, centré éditorial. */
function Accueil({ s, niche, p }: { s: Style; niche: Niche; p: Produit }) {
  if (s.accueil === "carte") {
    return (
      <div className="boutique-contenu" style={{ padding: "1em 1em 0" }}>
        <div
          className="relative grid overflow-hidden @xl:grid-cols-2 @xl:items-center"
          style={{
            borderRadius: s.id === "luxe" ? "0.4em" : s.id === "epure" ? "1.2em" : s.rayonCarte,
            background: s.id === "luxe" ? s.carte : `linear-gradient(150deg, color-mix(in srgb, ${p.teinte} 50%, ${s.fond}), ${s.carte})`,
          }}
        >
          <div style={{ padding: "1.7em 1.5em 0.4em" }} className="@xl:p-[2.8em]!">
            <TexteAccueil s={s} niche={niche} centre={false} />
          </div>
          <div className="relative">
            <VisuelProduit id={p.id} teinte={p.teinte} src={p.photo} generees={p.photos} fond="aucun" photo="scene" className="aspect-[5/4] @xl:aspect-[6/5]" />
            {s.id === "colore" && (
              <span
                className="absolute flex items-center justify-center text-center"
                style={{ top: "0.5em", right: "1em", width: "4.4em", height: "4.4em", borderRadius: "50%", background: "#FFD23F", fontSize: "0.76em", fontWeight: 800, transform: "rotate(-12deg)", lineHeight: 1.05 }}
              >
                Nouveau
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }
  if (s.accueil === "plein") {
    return (
      <div className="relative">
        <VisuelProduit id={p.id} teinte={p.teinte} src={p.photo} generees={p.photos} fond={s.visuel} photo="scene" className="aspect-[4/5] @xl:aspect-[21/9]" />
        <div
          className="absolute inset-0 flex items-end justify-center"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.25) 45%, transparent 70%)", padding: "2em 1.4em" }}
        >
          <div className="boutique-contenu w-full">
            <TexteAccueil s={s} niche={niche} centre surImage />
          </div>
        </div>
      </div>
    );
  }
  if (s.accueil === "centre") {
    return (
      <div className="boutique-contenu">
        <div style={{ padding: "2.4em 1.4em 1.6em" }}>
          <TexteAccueil s={s} niche={niche} centre />
        </div>
        <div style={{ padding: "0 1em" }}>
          <Photo s={s} p={p} photo="scene" className="aspect-[16/11] @xl:aspect-[21/9]" />
        </div>
      </div>
    );
  }
  return (
    <div className="boutique-contenu grid @xl:grid-cols-2 @xl:items-center">
      <Photo s={s} p={p} className="aspect-square @xl:order-2 @xl:aspect-[6/5]" style={{ borderRadius: 0 }} />
      <div style={{ padding: "1.7em 1.3em 0.4em" }} className="@xl:p-[3em]!">
        <TexteAccueil s={s} niche={niche} centre={s.id === "luxe"} />
      </div>
    </div>
  );
}

function Garanties({ s }: { s: Style }) {
  const items: { icone: LucideIcon; t: string; d: string }[] = [
    { icone: Truck, t: "Livraison suivie", d: "Suivi envoyé par e-mail" },
    { icone: RotateCcw, t: "Retours 30 jours", d: "Échange ou remboursement" },
    { icone: Lock, t: "Paiement sécurisé", d: "Carte, Apple Pay, PayPal" },
    {
      icone: MessageCircle,
      t: "Service client",
      d: "On répond à tes questions",
    },
  ];
  return (
    <div
      className="boutique-contenu"
      style={{ padding: s.id === "colore" ? "1.4em 1em" : "1.6em 1.3em" }}
    >
      <div
        className="grid grid-cols-2 @xl:grid-cols-4"
        style={{ gap: "0.6em" }}
      >
        {items.map(({ icone: Icone, t, d }) => (
          <div
            key={t}
            className="flex flex-col"
            style={{
              gap: "0.45em",
              padding: "1em 0.9em",
              borderRadius: s.rayonCarte,
              ...bloc(s),
            }}
          >
            <Icone
              size="1.4em"
              strokeWidth={s.id === "luxe" ? 1.3 : 1.8}
              color={marque(s)}
            />
            <span
              style={{
                fontSize: "0.82em",
                fontWeight: 700,
                fontFamily: s.id === "luxe" ? s.police : undefined,
              }}
            >
              {t}
            </span>
            <span
              style={{ fontSize: "0.7em", color: s.doux, lineHeight: 1.35 }}
            >
              {d}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FicheProduit({
  s,
  p,
  nom,
  revele,
}: {
  s: Style;
  p: Produit;
  nom: string;
  revele?: number;
}) {
  const f = ficheDe(p);
  const t = useContext(Textes);
  const vues: {
    zoom?: number;
    origine?: string;
    fond?: "clair" | "studio" | "sombre";
    photo?: VuePhoto;
  }[] = [
    {},
    // Avec de vraies photos : mise en scène, gros plan et l'autre fond ; sinon, des cadrages du dessin.
    { zoom: 1.9, origine: "50% 38%", photo: "scene" },
    { fond: s.visuel === "studio" ? "clair" : "studio", photo: "detail" },
    {
      zoom: 1.5,
      origine: "50% 78%",
      photo: s.visuel === "sombre" ? "clair" : "sombre",
    },
  ];
  const fort = s.id === "luxe" ? s.accent : s.texte;

  return (
    <div
      className="boutique-contenu grid @xl:grid-cols-2 @xl:items-start"
      style={{ gap: "1.4em", padding: "1.8em 1.3em" }}
    >
      {/* Galerie */}
      <div className="flex flex-col" style={{ gap: "0.6em" }}>
        <div className="relative">
          <Photo s={s} p={p} className="aspect-square" />
          <span
            className="absolute"
            style={{
              top: "0.8em",
              left: "0.8em",
              fontSize: "0.66em",
              fontWeight: 700,
              padding: "0.35em 0.75em",
              borderRadius: s.id === "luxe" ? 0 : "999px",
              background:
                s.id === "luxe"
                  ? s.accent
                  : s.id === "colore"
                    ? "#FFD23F"
                    : s.texte,
              color:
                s.id === "luxe"
                  ? s.surAccent
                  : s.id === "colore"
                    ? s.texte
                    : s.fond,
              letterSpacing: s.id === "luxe" ? "0.18em" : 0,
              textTransform: s.id === "luxe" ? "uppercase" : "none",
            }}
          >
            Nouveau
          </span>
        </div>
        <div className="grid grid-cols-4" style={{ gap: "0.5em" }}>
          {vues.map((v, i) => (
            <Photo
              key={i}
              s={s}
              p={p}
              zoom={v.zoom}
              origine={v.origine}
              fond={v.fond}
              photo={v.photo}
              tailles="120px"
              className="aspect-square overflow-hidden"
              style={{
                outline: i === 0 ? `2px solid ${fort}` : `1px solid ${s.trait}`,
                outlineOffset: i === 0 ? "2px" : "-1px",
              }}
            />
          ))}
        </div>
      </div>

      {/* Infos et achat */}
      <div className="flex flex-col">
        <p className="m-0" style={etiquette(s)}>
          {nom}
        </p>
        <p
          className="m-0"
          style={{ ...titre(s), fontSize: "1.75em", marginTop: "0.35em" }}
        >
          {p.nom}
        </p>
        <p
          className="m-0"
          style={{
            fontSize: "1.4em",
            fontWeight: s.id === "luxe" ? 500 : 800,
            color: fort,
            marginTop: "0.35em",
            letterSpacing: s.id === "luxe" ? "0.04em" : "-0.01em",
          }}
        >
          {p.prix}
        </p>
        <p
          className="m-0"
          style={{ fontSize: "0.72em", color: s.doux, marginTop: "0.2em" }}
        >
          Taxes incluses. Frais de livraison calculés à l’étape suivante.
        </p>

        <ul
          className="m-0 flex list-none flex-col p-0"
          style={{ gap: "0.55em", marginTop: "1.1em" }}
        >
          {(t?.benefices ?? f.benefices).map((b) => (
            <li
              key={b}
              className="flex items-center"
              style={{ gap: "0.55em", fontSize: "0.88em", fontWeight: 500 }}
            >
              <span
                className="flex flex-none items-center justify-center"
                style={{
                  width: "1.35em",
                  height: "1.35em",
                  borderRadius: "50%",
                  background: s.id === "luxe" ? "transparent" : marque(s),
                  border: s.id === "luxe" ? `1px solid ${s.accent}` : undefined,
                }}
              >
                <Check
                  size="0.85em"
                  strokeWidth={3}
                  color={
                    s.id === "luxe"
                      ? s.accent
                      : s.id === "colore"
                        ? s.surAccent
                        : s.fond
                  }
                />
              </span>
              {b}
            </li>
          ))}
        </ul>

        {/* Choix (couleur, parfum, format…) */}
        <div style={{ marginTop: "1.3em" }}>
          <p className="m-0" style={{ fontSize: "0.8em", fontWeight: 600 }}>
            {f.option.label} :{" "}
            <span style={{ color: s.doux, fontWeight: 500 }}>
              {f.option.valeurs[0].nom}
            </span>
          </p>
          <div
            className="flex flex-wrap"
            style={{ gap: "0.5em", marginTop: "0.6em" }}
          >
            {f.option.valeurs.map((v, i) =>
              v.teinte ? (
                <span
                  key={v.nom}
                  style={{
                    width: "2em",
                    height: "2em",
                    borderRadius: s.id === "luxe" ? 0 : "50%",
                    background: v.teinte,
                    border: `1px solid ${s.trait}`,
                    outline: i === 0 ? `2px solid ${fort}` : undefined,
                    outlineOffset: "2px",
                  }}
                />
              ) : (
                <span
                  key={v.nom}
                  style={{
                    fontSize: "0.78em",
                    fontWeight: 600,
                    padding: "0.6em 1em",
                    borderRadius: s.rayon,
                    border: `1px solid ${i === 0 ? fort : s.trait}`,
                    background:
                      i === 0 && s.id !== "luxe" ? s.carte : "transparent",
                  }}
                >
                  {v.nom}
                </span>
              ),
            )}
          </div>
        </div>

        {/* Quantité + panier */}
        <div className="flex" style={{ gap: "0.5em", marginTop: "1.3em" }}>
          <span
            className="flex flex-none items-center"
            style={{
              gap: "0.9em",
              padding: "0 0.9em",
              border: `1px solid ${s.trait}`,
              borderRadius: s.rayon,
              fontSize: "0.88em",
              fontWeight: 600,
            }}
          >
            <Minus size="1em" strokeWidth={2} color={s.doux} /> 1{" "}
            <Plus size="1em" strokeWidth={2} />
          </span>
          <span
            className="flex flex-1 items-center justify-center"
            style={{ ...bouton(s), padding: "1.05em 1em", gap: "0.5em" }}
          >
            {s.id !== "luxe" && <ShoppingBag size="1.1em" strokeWidth={2.2} />}
            Ajouter au panier
          </span>
        </div>

        <Morceau n={4} revele={revele}>
          {/* Paiement express */}
          <div
            className="grid grid-cols-3"
            style={{ gap: "0.4em", marginTop: "0.5em" }}
          >
            {["Apple Pay", "PayPal", "G Pay"].map((m) => (
              <span
                key={m}
                className="flex items-center justify-center"
                style={{
                  fontSize: "0.78em",
                  fontWeight: 700,
                  padding: "0.85em 0.4em",
                  borderRadius: s.rayon,
                  border: `1px solid ${s.trait}`,
                }}
              >
                {m}
              </span>
            ))}
          </div>
          {/* Date de livraison */}
          <div
            className="flex items-start"
            style={{
              gap: "0.6em",
              marginTop: "1.1em",
              padding: "0.85em 0.9em",
              borderRadius: s.rayonCarte,
              fontSize: "0.8em",
              lineHeight: 1.4,
              ...bloc(s),
            }}
          >
            <Truck
              size="1.3em"
              strokeWidth={1.8}
              className="flex-none"
              color={marque(s)}
            />
            <span>
              Livraison suivie :{" "}
              <strong>le délai est indiqué à la commande</strong>, avec un
              numéro de suivi par e-mail.
            </span>
          </div>
          <div
            className="flex items-center"
            style={{ gap: "0.6em", marginTop: "0.9em" }}
          >
            <Lock
              size="0.95em"
              strokeWidth={2}
              color={s.doux}
              className="flex-none"
            />
            <Moyens s={s} />
          </div>
        </Morceau>

        {/* Détails repliables */}
        <div style={{ marginTop: "1.3em", borderTop: `1px solid ${s.trait}` }}>
          <Repli s={s} titre="Description" ouvert>
            {t?.description ?? `${f.description} ${p.pourquoi}`}
          </Repli>
          <Repli s={s} titre="Livraison et retours" />
          <Repli s={s} titre="Paiement sécurisé" />
        </div>
      </div>
    </div>
  );
}

function Pourquoi({ s, p }: { s: Style; p: Produit }) {
  const f = ficheDe(p);
  const t = useContext(Textes);
  return (
    <div
      style={{
        padding: "2em 1.3em",
        ...(s.id === "luxe"
          ? { borderTop: `1px solid ${s.trait}` }
          : { background: s.carte }),
      }}
    >
      <div
        className="boutique-contenu grid @xl:grid-cols-2 @xl:items-center"
        style={{ gap: "1.4em" }}
      >
        <Photo
          s={s}
          p={p}
          zoom={1.25}
          origine="50% 55%"
          photo="scene"
          className="aspect-[4/3] overflow-hidden"
          fond={s.id === "epure" ? "studio" : undefined}
        />
        <div>
          <TitreSection s={s} sur="Pourquoi on l’aime">
            Pensé pour ton quotidien
          </TitreSection>
          {t?.aPropos && (
            <p
              className="m-0"
              style={{
                fontSize: "0.9em",
                color: s.doux,
                lineHeight: 1.55,
                marginBottom: "1.2em",
              }}
            >
              {t.aPropos}
            </p>
          )}
          <ol
            className="m-0 flex list-none flex-col p-0"
            style={{ gap: "1em" }}
          >
            {(t?.benefices ?? f.benefices).map((b, i) => (
              <li key={b} className="flex items-start" style={{ gap: "0.9em" }}>
                <span
                  style={{
                    fontFamily: s.police,
                    fontWeight: s.id === "luxe" ? 400 : 800,
                    fontSize: "1.1em",
                    color: s.id === "epure" ? s.doux : s.accent,
                    minWidth: "1.6em",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  style={{
                    fontSize: "0.92em",
                    fontWeight: 600,
                    paddingTop: "0.15em",
                  }}
                >
                  {b}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Commande({ s }: { s: Style }) {
  const etapes: { icone: LucideIcon; t: string; d: string }[] = [
    {
      icone: ShoppingBag,
      t: "Tu commandes",
      d: "En deux minutes, paiement sécurisé.",
    },
    {
      icone: Package,
      t: "On expédie",
      d: "Tu reçois le numéro de suivi par e-mail.",
    },
    {
      icone: Truck,
      t: "Tu le reçois",
      d: "Suivi par e-mail jusqu’à chez toi.",
    },
  ];
  return (
    <div className="boutique-contenu" style={{ padding: "2em 1.3em" }}>
      <TitreSection s={s} sur="Simple et suivi" centre>
        Comment ça se passe
      </TitreSection>
      <div className="grid @xl:grid-cols-3" style={{ gap: "0.7em" }}>
        {etapes.map(({ icone: Icone, t, d }, i) => (
          <div
            key={t}
            className="flex items-center @xl:flex-col @xl:items-start"
            style={{
              gap: "0.9em",
              padding: "1em",
              border: `1px solid ${s.trait}`,
              borderRadius: s.rayonCarte,
            }}
          >
            <span
              className="flex flex-none items-center justify-center"
              style={{
                width: "2.6em",
                height: "2.6em",
                borderRadius: s.id === "luxe" ? 0 : "50%",
                background: s.id === "luxe" ? "transparent" : marque(s),
                border: s.id === "luxe" ? `1px solid ${s.accent}` : undefined,
              }}
            >
              <Icone
                size="1.2em"
                strokeWidth={1.8}
                color={
                  s.id === "luxe"
                    ? s.accent
                    : s.id === "colore"
                      ? s.surAccent
                      : s.fond
                }
              />
            </span>
            <span className="flex flex-col" style={{ gap: "0.2em" }}>
              <span style={{ fontSize: "0.88em", fontWeight: 700 }}>
                {i + 1}. {t}
              </span>
              <span
                style={{ fontSize: "0.78em", color: s.doux, lineHeight: 1.4 }}
              >
                {d}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Questions({ s }: { s: Style }) {
  const t = useContext(Textes);
  return (
    <div className="boutique-contenu" style={{ padding: "0.5em 1.3em 2em" }}>
      <TitreSection s={s} sur="Questions fréquentes">
        On te répond
      </TitreSection>
      <div style={{ borderTop: `1px solid ${s.trait}` }}>
        <Repli s={s} titre="Quand vais-je recevoir ma commande ?" ouvert>
          Le délai est indiqué au moment de la commande. Tu reçois un numéro de
          suivi par e-mail dès l’expédition.
        </Repli>
        {t?.faq.map((x) => (
          <Repli key={x.q} s={s} titre={x.q} />
        ))}
        <Repli s={s} titre="Je peux retourner le produit ?" />
        <Repli s={s} titre="Le paiement est-il sécurisé ?" />
      </div>
    </div>
  );
}

function AussiAime({ s, produits }: { s: Style; produits: Produit[] }) {
  return (
    <div style={{ borderTop: `1px solid ${s.trait}` }}>
      <div className="boutique-contenu" style={{ padding: "2em 1.3em" }}>
        <TitreSection s={s}>Tu aimeras aussi</TitreSection>
        <div
          className="grid grid-cols-2 @xl:grid-cols-4"
          style={{ gap: "0.9em" }}
        >
          {produits.map((p) => (
            <div key={p.id} className={s.id === "luxe" ? "text-center" : ""}>
              <Photo s={s} p={p} className="aspect-[4/5]" />
              <p
                className="m-0 truncate"
                style={{
                  fontSize: "0.86em",
                  fontWeight: s.id === "luxe" ? 400 : 600,
                  fontFamily: s.id === "luxe" ? s.police : undefined,
                  marginTop: "0.6em",
                }}
              >
                {p.nom}
              </p>
              <p
                className="m-0"
                style={{
                  fontSize: "0.8em",
                  color: s.id === "luxe" ? s.accent : s.doux,
                  marginTop: "0.15em",
                }}
              >
                {p.prix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Nouveautes({ s }: { s: Style }) {
  return (
    <div
      className="text-center"
      style={{
        padding: "2em 1.3em",
        ...(s.id === "luxe"
          ? { borderTop: `1px solid ${s.trait}` }
          : { background: s.carte }),
      }}
    >
      <p className="m-0" style={{ ...titre(s), fontSize: "1.3em" }}>
        Reste au courant
      </p>
      <p
        className="m-0"
        style={{ fontSize: "0.82em", color: s.doux, marginTop: "0.4em" }}
      >
        Les nouveautés et nos conseils, pas de spam.
      </p>
      <div
        className="mx-auto flex"
        style={{ marginTop: "1em", gap: "0.4em", maxWidth: "26em" }}
      >
        <span
          className="flex flex-1 items-center"
          style={{
            padding: "0.9em 1em",
            fontSize: "0.82em",
            color: s.doux,
            background: s.fond,
            border: `1px solid ${s.trait}`,
            borderRadius: s.rayon,
            textAlign: "left",
          }}
        >
          Ton e-mail
        </span>
        <span
          className="flex items-center"
          style={{ ...bouton(s), padding: "0 1.2em" }}
        >
          S’inscrire
        </span>
      </div>
    </div>
  );
}

function Pied({ s, nom }: { s: Style; nom: string }) {
  const colonnes = [
    { t: "Boutique", l: ["Tous les produits", "Nouveautés"] },
    { t: "Aide", l: ["Livraison", "Retours", "Contact"] },
    { t: "Informations", l: ["CGV", "Mentions légales", "Confidentialité"] },
  ];
  return (
    <div style={{ borderTop: `1px solid ${s.trait}` }}>
      <div className="boutique-contenu" style={{ padding: "2em 1.3em 1.6em" }}>
        <div
          className="grid grid-cols-2 @xl:grid-cols-4"
          style={{ gap: "1.4em" }}
        >
          <div className="col-span-2 @xl:col-span-1">
            <span className="flex items-center" style={{ gap: "0.5em" }}>
              <Initiale nom={nom} s={s} />
              <span
                style={
                  s.id === "luxe"
                    ? {
                        fontFamily: s.police,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                      }
                    : { fontWeight: s.poids, fontSize: "1.05em" }
                }
              >
                {nom}
              </span>
            </span>
          </div>
          {colonnes.map((c) => (
            <div key={c.t} className="flex flex-col" style={{ gap: "0.45em" }}>
              <span
                style={{
                  ...etiquette(s),
                  color: s.id === "luxe" ? s.accent : s.texte,
                }}
              >
                {c.t}
              </span>
              {c.l.map((l) => (
                <span key={l} style={{ fontSize: "0.78em", color: s.doux }}>
                  {l}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div
          className="flex flex-wrap items-center justify-between"
          style={{
            gap: "0.8em",
            marginTop: "1.6em",
            paddingTop: "1.2em",
            borderTop: `1px solid ${s.trait}`,
          }}
        >
          <span style={{ fontSize: "0.72em", color: s.doux }}>
            © {new Date().getFullYear()} {nom}
          </span>
          <Moyens s={s} />
        </div>
      </div>
    </div>
  );
}

/** Barre « Ajouter » qui reste en bas de l'écran sur téléphone. */
function BarreAchat({ s, p }: { s: Style; p: Produit }) {
  return (
    <div
      className="sticky bottom-0 z-10 flex items-center @xl:hidden"
      style={{
        gap: "0.7em",
        padding: "0.7em 1em",
        background: s.fond,
        borderTop: `1px solid ${s.trait}`,
        boxShadow: "0 -0.6em 1.6em rgba(0,0,0,.08)",
      }}
    >
      <Photo
        s={s}
        p={p}
        className="flex-none"
        style={{ width: "2.8em", height: "2.8em" }}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className="truncate"
          style={{
            fontSize: "0.8em",
            fontWeight: 600,
            fontFamily: s.id === "luxe" ? s.police : undefined,
          }}
        >
          {p.nom}
        </span>
        <span
          style={{
            fontSize: "0.78em",
            color: s.id === "luxe" ? s.accent : s.doux,
            fontWeight: 600,
          }}
        >
          {p.prix}
        </span>
      </span>
      <span
        className="flex items-center"
        style={{ ...bouton(s), padding: "0.85em 1.3em" }}
      >
        Ajouter
      </span>
    </div>
  );
}

/** Textes écrits pour sa boutique, lus par les sections. */
const Textes = createContext<TextesBoutique | null>(null);

/** Le bas de la boutique avant le paiement : flouté, avec un cadenas. */
function Verrou({
  actif,
  s,
  children,
}: {
  actif: boolean;
  s: Style;
  children: ReactNode;
}) {
  if (!actif) return <>{children}</>;
  return (
    <div className="relative overflow-hidden" style={{ maxHeight: "38em" }}>
      <div
        aria-hidden="true"
        style={{
          filter: "blur(0.45em)",
          opacity: 0.55,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {children}
      </div>
      <div
        className="absolute inset-0 flex flex-col items-center justify-start text-center"
        style={{
          paddingTop: "5em",
          background: `linear-gradient(to bottom, transparent, ${s.fond} 85%)`,
        }}
      >
        <span
          className="flex items-center justify-center"
          style={{
            width: "3.2em",
            height: "3.2em",
            borderRadius: "50%",
            background: s.texte,
            color: s.fond,
          }}
        >
          <Cadenas size="1.4em" strokeWidth={2} />
        </span>
        <p
          className="m-0"
          style={{ marginTop: "0.8em", fontSize: "1.1em", fontWeight: 700 }}
        >
          Débloqué à la mise en ligne
        </p>
        <p
          className="m-0"
          style={{
            marginTop: "0.3em",
            fontSize: "0.82em",
            color: s.doux,
            maxWidth: "20em",
          }}
        >
          Toutes les sections, la version ordinateur et les photos de ton
          produit.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- La boutique

export function ApercuBoutique({
  style: s,
  nom: nomBrut,
  niche,
  vedette,
  variante = "mini",
  echelle = ECHELLE_AUTO,
  revele,
  largeurMax,
  textes,
  verrou = false,
  className = "",
}: Props) {
  const produits = PRODUITS[niche];
  const p = vedette ?? produits[0];
  const autres = produits.filter((x) => x.id !== p.id);
  const nom = nomBrut.trim() || "Ta boutique";
  const complet = variante === "complet";

  return (
    <Textes.Provider value={textes ?? null}>
      <div
        className={`@container text-left ${className}`}
        style={
          largeurMax
            ? ({ "--boutique-max": largeurMax } as CSSProperties)
            : undefined
        }
      >
        <motion.div
          initial={false}
          animate={{ backgroundColor: revele === 0 ? "#1B1C24" : s.fond }}
          transition={{ duration: 0.6 }}
          style={{ color: s.texte, fontSize: echelle, lineHeight: 1.35 }}
        >
          <Morceau n={2} revele={revele}>
            <Annonce s={s} />
            <EnTete s={s} nom={nom} />
          </Morceau>
          <Morceau n={1} revele={revele}>
            <Accueil s={s} niche={niche} p={p} />
          </Morceau>
          <Morceau n={4} revele={revele}>
            <Garanties s={s} />
          </Morceau>

          {complet && (
            <>
              <Morceau
                n={3}
                revele={revele}
                style={{ borderTop: `1px solid ${s.trait}` }}
              >
                <FicheProduit s={s} p={p} nom={nom} revele={revele} />
              </Morceau>
              <Verrou actif={verrou} s={s}>
                <Morceau n={1} revele={revele}>
                  <Pourquoi s={s} p={p} />
                </Morceau>
                <Morceau n={4} revele={revele}>
                  <Commande s={s} />
                </Morceau>
                <Morceau n={1} revele={revele}>
                  <Questions s={s} />
                  {autres.length > 0 && <AussiAime s={s} produits={autres.slice(0, 4)} />}
                </Morceau>
                <Morceau n={2} revele={revele}>
                  <Nouveautes s={s} />
                  <Pied s={s} nom={nom} />
                </Morceau>
              </Verrou>
              <BarreAchat s={s} p={p} />
            </>
          )}
        </motion.div>
      </div>
    </Textes.Provider>
  );
}
