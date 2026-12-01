// Catalogue de la boutique : styles, couleurs, polices et produits (écrans 12 à 14).
//
// Les produits sont de vrais produits, sélectionnés à la main sur AliExpress (voir docs/PRODUIT.md, périmètre) :
// lien, prix d'achat, ventes et note relevés le 30/11/2026. Liste à tenir à jour selon la saison.

import {
  Backpack, Package, Dumbbell, Flame, Flower2, Gem, GlassWater, Glasses, Headphones, Lamp, Lightbulb,
  Shirt, Smartphone, Sparkles, Droplet, Watch, type LucideIcon,
} from "lucide-react";
import { UNIVERS } from "./questions";
import { NOUVEAUX, type IdSelection } from "./selection";

export type Niche = "mode" | "sport" | "maison" | "beaute" | "tech" | "aucune";

export const NICHES: Niche[] = ["mode", "sport", "maison", "beaute", "tech", "aucune"];

/** Réponse de la question 1 → univers. */
export function nicheDe(reponse: number | undefined): Niche {
  const i = reponse ?? UNIVERS.aucune;
  return NICHES[i] ?? "aucune";
}

// ---- Styles de boutique (écran 12) ----

export type Style = {
  id: "epure" | "colore" | "luxe";
  nom: string;
  description: string;
  fond: string;
  texte: string;
  doux: string; // texte secondaire
  accent: string; // bouton principal
  surAccent: string; // texte sur le bouton
  carte: string; // fond des cartes produit
  trait: string;
  majuscules: boolean;
  rayon: string; // en em
  /** Police des titres de la boutique (c'est la boutique de l'utilisateur, pas l'interface FirstShop). */
  police: string;
  /** Graisse des titres. */
  poids: number;
  /** Arrondi des cartes et des photos. */
  rayonCarte: string;
  /** Fond des photos produit. */
  visuel: "clair" | "studio" | "sombre";
  annonceFond: string;
  annonceTexte: string;
  /** Mise en page du bandeau d'accueil. */
  accueil: "split" | "carte" | "plein" | "centre";
  /** Logo au centre ou à gauche de l'en-tête. */
  entete: "centre" | "gauche";
};

export const STYLES: Style[] = [
  {
    id: "epure",
    nom: "Épuré",
    description: "Blanc, net, la photo d’abord",
    fond: "#FFFFFF",
    texte: "#111114",
    doux: "#5E616C",
    accent: "#111114",
    surAccent: "#FFFFFF",
    carte: "#F3F4F6",
    trait: "#E5E7EB",
    majuscules: false,
    rayon: "0.5em",
    police: "inherit",
    poids: 700,
    rayonCarte: "0.6em",
    visuel: "clair",
    annonceFond: "#111114",
    annonceTexte: "#FFFFFF",
    accueil: "split",
    entete: "centre",
  },
  {
    id: "colore",
    nom: "Coloré",
    description: "Vif, arrondi, qui attire l’œil",
    fond: "#FFF6EC",
    texte: "#2A1A12",
    doux: "#7A5848",
    accent: "#E0347A",
    surAccent: "#FFFFFF",
    carte: "#FFE4CC",
    trait: "#F6D6B8",
    majuscules: false,
    rayon: "999px",
    police: "inherit",
    poids: 800,
    rayonCarte: "1.4em",
    visuel: "studio",
    annonceFond: "#E0347A",
    annonceTexte: "#FFFFFF",
    accueil: "carte",
    entete: "centre",
  },
  {
    id: "luxe",
    nom: "Haut de gamme",
    description: "Noir, doré, élégant",
    fond: "#0F0E0D",
    texte: "#F1E9DA",
    doux: "#A39A8A",
    accent: "#C9A96A",
    surAccent: "#0F0E0D",
    carte: "#1C1A17",
    trait: "#2E2A25",
    majuscules: true,
    rayon: "0",
    police: 'ui-serif, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    poids: 400,
    rayonCarte: "0",
    visuel: "sombre",
    annonceFond: "#0F0E0D",
    annonceTexte: "#C9A96A",
    accueil: "split",
    entete: "centre",
  },
];

// ---- Identité de la boutique : couleur principale et police (écran « identite ») ----

export type Couleur = { id: string; nom: string; valeur: string; sur: string; fond: "clair" | "sombre" };

/** Couleurs proposées. `fond` : sur quel fond de boutique elles restent lisibles (styles clairs ou Haut de gamme). */
export const COULEURS: Couleur[] = [
  { id: "noir", nom: "Noir", valeur: "#111114", sur: "#FFFFFF", fond: "clair" },
  { id: "rose", nom: "Framboise", valeur: "#E0347A", sur: "#FFFFFF", fond: "clair" },
  { id: "corail", nom: "Corail", valeur: "#D9482B", sur: "#FFFFFF", fond: "clair" },
  { id: "bleu", nom: "Bleu", valeur: "#2F55D4", sur: "#FFFFFF", fond: "clair" },
  { id: "sauge", nom: "Sauge", valeur: "#3F6B4E", sur: "#FFFFFF", fond: "clair" },
  { id: "terre", nom: "Terre cuite", valeur: "#A9512E", sur: "#FFFFFF", fond: "clair" },
  { id: "or", nom: "Or", valeur: "#C9A96A", sur: "#0F0E0D", fond: "sombre" },
  { id: "champagne", nom: "Champagne", valeur: "#E6D2AA", sur: "#0F0E0D", fond: "sombre" },
  { id: "poudre", nom: "Rose poudré", valeur: "#E7B4C0", sur: "#0F0E0D", fond: "sombre" },
  { id: "sauge-claire", nom: "Sauge", valeur: "#A9C2A6", sur: "#0F0E0D", fond: "sombre" },
  { id: "cuivre", nom: "Cuivre", valeur: "#D08A5B", sur: "#0F0E0D", fond: "sombre" },
  { id: "ivoire", nom: "Ivoire", valeur: "#F1E9DA", sur: "#0F0E0D", fond: "sombre" },
];

/** Les couleurs qui conviennent à un style (fond clair ou sombre). La première est celle du style. */
export function couleursDe(s: Style): Couleur[] {
  const fond = s.id === "luxe" ? "sombre" : "clair";
  const liste = COULEURS.filter((c) => c.fond === fond);
  const parDefaut = liste.find((c) => c.valeur.toLowerCase() === s.accent.toLowerCase());
  return parDefaut ? [parDefaut, ...liste.filter((c) => c !== parDefaut)] : liste;
}

export type Police = { id: string; nom: string; description: string; famille: string; poids: number };

/** Polices des titres de la boutique. Polices du système, rien à charger (voir docs/CHARTE.md, exception des aperçus). */
export const POLICES: Police[] = [
  { id: "moderne", nom: "Moderne", description: "Nette et actuelle", famille: "inherit", poids: 750 },
  { id: "elegante", nom: "Élégante", description: "Fine, avec empattements", famille: 'ui-serif, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif', poids: 400 },
  { id: "douce", nom: "Douce", description: "Arrondie et chaleureuse", famille: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Varela Round", "Nunito", system-ui, sans-serif', poids: 700 },
];

/** Police d'origine de chaque style. */
export const POLICE_DU_STYLE: Record<Style["id"], number> = { epure: 0, colore: 0, luxe: 1 };

/** Le style choisi, avec sa couleur et sa police. `couleur` : index dans COULEURS ; `police` : index dans POLICES. */
export function personnaliser(s: Style, couleur?: number, police?: number): Style {
  const c = couleur === undefined ? undefined : COULEURS[couleur];
  const r: Style = { ...s };
  if (c && couleursDe(s).includes(c)) {
    r.accent = c.valeur;
    r.surAccent = c.sur;
    if (s.id === "colore" || s.id === "epure") r.annonceFond = c.valeur;
    if (s.id === "luxe") r.annonceTexte = c.valeur;
  }
  const pl = police === undefined ? undefined : POLICES[police];
  if (pl && police !== POLICE_DU_STYLE[s.id]) {
    r.police = pl.famille;
    r.poids = s.id === "colore" && pl.id !== "elegante" ? 800 : pl.poids;
  }
  return r;
}

// ---- Produits d'exemple (écran 14) ----

export type IdProduit =
  | "sweat" | "lunettes" | "montre" | "gourde" | "elastiques" | "sacSport" | "lampe" | "bougie"
  | "vase" | "jade" | "miroir" | "brosse" | "support" | "ecouteurs" | "lampeBureau"
  | "bouleCristal" | "diffuseur" | "projecteurEtoiles" | "reveilBois" | "guirlandePhotos" | "chouchous" | "lisseur" | "bandeau" | "pinceaux" | "sacBanane" | "collier" | "porteCartes" | "gants" | "corde" | "roueAbdos" | "massage" | "tapisYoga" | "brassard" | "chargeur" | "anneauLumineux" | "barreEcran" | "souris"
  /** La sélection FirstShop de la semaine (lib/selection.ts). */
  | IdSelection
  /** Le produit que le visiteur a collé lui-même (capture, lien, description). */
  | "perso";

/** Vraies photos (public/produits/{id}/{vue}.jpg), générées avec kie.ai le 30/11/2026 à partir des photos du fournisseur.
 *  Une vue absente retombe sur « clair ». */
export const PHOTOS: Record<string, VuePhoto[]> = {
  bouleCristal: ["clair", "scene"],
  diffuseur: ["clair", "scene"],
  projecteurEtoiles: ["clair", "scene"],
  reveilBois: ["clair", "scene"],
  guirlandePhotos: ["clair"],
  chouchous: ["clair"],
  lisseur: ["clair", "scene"],
  bandeau: ["clair"],
  pinceaux: ["clair"],
  sacBanane: ["clair", "scene"],
  collier: ["clair"],
  porteCartes: ["clair"],
  gants: ["clair"],
  corde: ["clair"],
  roueAbdos: ["clair"],
  massage: ["clair"],
  tapisYoga: ["clair", "scene"],
  brassard: ["clair"],
  chargeur: ["clair", "scene"],
  anneauLumineux: ["clair"],
  barreEcran: ["clair", "scene"],
  souris: ["clair"],
  lampe: ["clair", "scene"], bougie: ["clair", "scene"], vase: ["clair"], jade: ["clair", "scene"], miroir: ["clair", "scene"],
  brosse: ["clair"], gourde: ["clair", "scene"], elastiques: ["clair"], sacSport: ["clair"], support: ["clair", "scene"],
  ecouteurs: ["clair"], lampeBureau: ["clair"], sweat: ["clair"], lunettes: ["clair"], montre: ["clair"],
  // La sélection de la semaine : une photo studio chacun
  ...Object.fromEntries(Object.keys(NOUVEAUX).map((id) => [id, ["clair"] as VuePhoto[]])),
  organisateur: ["clair", "scene"],
};
export type VuePhoto = "clair" | "sombre" | "scene" | "detail";

export type Produit = {
  id: IdProduit;
  nom: string;
  /** Prix de vente conseillé (notre recommandation, l'utilisateur le règle sur Shopify). */
  prix: string;
  pourquoi: string;
  icone: LucideIcon;
  teinte: string; // couleur du visuel
  /** Deux points forts courts, affichés en étiquettes (écran 14). */
  atouts: [string, string];
  /** Le produit chez le fournisseur (relevé sur AliExpress le 30/11/2026, à revérifier avant de commander). */
  fournisseur: { nom: string; id: string; achat: string; ventes: string; note: string; lien?: string | null };
  /** Photo propre (produit collé par le visiteur), à la place des photos du catalogue. */
  photo?: string | null;
  /** Photos générées pour SA boutique (mise en scène, gros plan), prioritaires sur les autres pour ces vues. */
  photos?: Partial<Record<VuePhoto, string>>;
  /** Fiche propre (produit collé par le visiteur). */
  fiche?: Fiche;
};

/** Lien du produit chez le fournisseur. */
export const lienFournisseur = (p: Produit) => p.fournisseur.lien ?? (p.fournisseur.id ? `https://fr.aliexpress.com/item/${p.fournisseur.id}.html` : null);

/** Ce qu'il garde par vente : prix conseillé moins prix d'achat (hors livraison, frais et pub). Un fait, pas une promesse. */
export function ecart(p: Produit): string {
  const n = (x: string) => Number(x.replace(/[^\d,]/g, "").replace(",", "."));
  const achat = n(p.fournisseur.achat);
  if (!achat) return "à calculer";
  return `${(n(p.prix) - achat).toFixed(2).replace(".", ",")} €`;
}

const F = (id: string, achat: string, ventes: string, note: string) => ({ nom: "AliExpress" as const, id, achat, ventes, note });

// Sélection du 30/11/2026 (saison : hiver, cadeaux, bonnes résolutions de janvier). Produits sans marque déposée.
const P = {
  sweat: { id: "sweat", nom: "Sweat à capuche personnalisable", prix: "39,90 €", pourquoi: "Ton logo dessus : un vêtement à ta marque, qui se vend toute l’année.", icone: Shirt, teinte: "#9DB4FF", atouts: ["À ta marque", "Toute l’année"], fournisseur: F("1005008661779846", "9,49 €", "6 000", "4,8") },
  lunettes: { id: "lunettes", nom: "Lunettes de soleil polarisées", prix: "19,90 €", pourquoi: "Légères, simples à expédier, et un style qui plaît à tous.", icone: Glasses, teinte: "#FFC98A", atouts: ["Léger", "Petit prix"], fournisseur: F("1005009424136765", "5,37 €", "10 000", "4,7") },
  montre: { id: "montre", nom: "Montre en acier", prix: "44,90 €", pourquoi: "Une idée cadeau qui a l’air chère, facile à présenter.", icone: Watch, teinte: "#C9B8FF", atouts: ["Idée cadeau", "Look premium"], fournisseur: F("1005010089128562", "13,99 €", "20 000", "4,9") },
  gourde: { id: "gourde", nom: "Gourde isotherme à affichage", prix: "29,90 €", pourquoi: "Elle affiche la température de ta boisson : on comprend en une seconde de vidéo.", icone: GlassWater, teinte: "#F4B6C6", atouts: ["Effet waouh", "Utile tous les jours"], fournisseur: F("1005007433246294", "11,39 €", "10 000", "4,5") },
  elastiques: { id: "elastiques", nom: "Élastique de musculation à pédales", prix: "17,90 €", pourquoi: "Un entraînement complet à la maison : parfait pour les bonnes résolutions de janvier.", icone: Dumbbell, teinte: "#D7B8F2", atouts: ["Bonnes résolutions", "Se filme en action"], fournisseur: F("1005009874314071", "2,99 €", "10 000", "4,9") },
  sacSport: { id: "sacSport", nom: "Sac de sport porte-tapis", prix: "44,90 €", pourquoi: "Grand, avec la place pour le tapis : un achat pratique qu’on garde longtemps.", icone: Backpack, teinte: "#A9B4C9", atouts: ["Pratique", "On le garde"], fournisseur: F("1005007011768355", "19,29 €", "495", "4,9") },
  lampe: { id: "lampe", nom: "Lampe champignon", prix: "29,90 €", pourquoi: "Sans fil et tactile, elle rend une pièce chaleureuse : parfaite pour l’hiver et en cadeau.", icone: Lamp, teinte: "#FFD98A", atouts: ["Très visuel", "Idée cadeau"], fournisseur: F("1005010332374495", "10,59 €", "639", "4,9") },
  bougie: { id: "bougie", nom: "Bougie parfumée en boîte vintage", prix: "16,90 €", pourquoi: "Un petit cadeau joli et pas cher, qu’on rachète.", icone: Flame, teinte: "#FFB0A0", atouts: ["Petit prix", "Se rachète"], fournisseur: F("1005008559128078", "4,29 €", "3 000", "4,9") },
  vase: { id: "vase", nom: "Vase en céramique nordique", prix: "19,90 €", pourquoi: "Change une étagère en un geste, avec quelques fleurs séchées.", icone: Flower2, teinte: "#E8E2D6", atouts: ["Très visuel", "Idée cadeau"], fournisseur: F("1005007494925671", "4,99 €", "776", "4,8") },
  jade: { id: "jade", nom: "Kit rouleau de jade et gua sha", prix: "19,90 €", pourquoi: "Un rituel beauté qu’on montre en dix secondes.", icone: Gem, teinte: "#A8E6C4", atouts: ["Simple à expliquer", "Léger"], fournisseur: F("1005006281155054", "2,99 €", "3 000", "4,7") },
  miroir: { id: "miroir", nom: "Miroir grossissant lumineux", prix: "39,90 €", pourquoi: "Lumière LED et grossissement : le résultat se voit tout de suite à l’écran.", icone: Sparkles, teinte: "#FFD1E6", atouts: ["Résultat visible", "Très visuel"], fournisseur: F("1005010044047104", "16,99 €", "4 000", "4,9") },
  brosse: { id: "brosse", nom: "Brosse nettoyante sonique", prix: "44,90 €", pourquoi: "Un geste du quotidien amélioré, facile à montrer en vidéo.", icone: Droplet, teinte: "#F8C6D6", atouts: ["Geste du quotidien", "Rechargeable"], fournisseur: F("1005010089139555", "19,79 €", "2 000", "4,9") },
  support: { id: "support", nom: "Support téléphone et tablette", prix: "16,90 €", pourquoi: "Petit prix, utile à tout le monde, au bureau comme en cuisine.", icone: Smartphone, teinte: "#B9C2D6", atouts: ["Petit prix", "Utile à tous"], fournisseur: F("1005006863769701", "4,59 €", "10 000", "4,9") },
  ecouteurs: { id: "ecouteurs", nom: "Écouteurs sans fil gaming", prix: "24,90 €", pourquoi: "Un boîtier au look gaming qui accroche l’œil, à petit prix.", icone: Headphones, teinte: "#C2B5FF", atouts: ["Look gaming", "Idée cadeau"], fournisseur: F("1005007228440475", "4,59 €", "40 000", "4,5") },
  lampeBureau: { id: "lampeBureau", nom: "Lampe de bureau pliable", prix: "24,90 €", pourquoi: "Utile pour étudier et travailler, elle se plie dans un tiroir.", icone: Lightbulb, teinte: "#FFE59A", atouts: ["Utile pour étudier", "Pliable"], fournisseur: F("1005010487345574", "7,59 €", "10 000", "4,9") },
  bouleCristal: { id: "bouleCristal", nom: "Boule de cristal lumineuse", prix: "24,90 €", pourquoi: "Une petite lampe magique en verre : un cadeau qui fait toujours effet.", icone: Lamp, teinte: "#E9DCC4", atouts: ["Idée cadeau", "Très visuel"], fournisseur: F("1005008323008233", "6,99 €", "20 000", "4,6") },
  diffuseur: { id: "diffuseur", nom: "Diffuseur effet flamme", prix: "34,90 €", pourquoi: "La brume imite une flamme : on comprend tout en une seconde de vidéo.", icone: Flame, teinte: "#F2C9A0", atouts: ["Effet waouh", "Ambiance cosy"], fournisseur: F("1005009848286237", "11,89 €", "1 000", "4,6") },
  projecteurEtoiles: { id: "projecteurEtoiles", nom: "Projecteur ciel étoilé", prix: "69,90 €", pourquoi: "Il transforme une chambre en ciel étoilé : parfait pour les vidéos.", icone: Sparkles, teinte: "#C8C4E8", atouts: ["Effet waouh", "Idée cadeau"], fournisseur: F("1005006967255846", "32,79 €", "7 000", "4,9") },
  reveilBois: { id: "reveilBois", nom: "Réveil en bois LED", prix: "32,90 €", pourquoi: "Un réveil qui ressemble à un bloc de bois : simple, joli, utile.", icone: Watch, teinte: "#E6CFA8", atouts: ["Design", "Utile tous les jours"], fournisseur: F("1005006860795461", "11,89 €", "8 000", "4,9") },
  guirlandePhotos: { id: "guirlandePhotos", nom: "Guirlande photos lumineuse", prix: "14,90 €", pourquoi: "Pour accrocher ses photos avec de petites lumières : un cadeau tout trouvé.", icone: Lightbulb, teinte: "#F3DFA8", atouts: ["Petit prix", "Idée cadeau"], fournisseur: F("1005006162823756", "3,19 €", "4 000", "4,6") },
  chouchous: { id: "chouchous", nom: "Chouchous en satin", prix: "19,90 €", pourquoi: "Doux pour les cheveux, jolis au poignet : un petit achat plaisir.", icone: Sparkles, teinte: "#E8D2B4", atouts: ["Petit prix", "Se rachète"], fournisseur: F("1005002176022430", "6,59 €", "465", "4,9") },
  lisseur: { id: "lisseur", nom: "Brosse lissante sans fil", prix: "44,90 €", pourquoi: "Elle se glisse dans un sac : le résultat se voit tout de suite en vidéo.", icone: Sparkles, teinte: "#D9C2B0", atouts: ["Résultat visible", "Sans fil"], fournisseur: F("1005012177116162", "16,19 €", "3 000", "4,9") },
  bandeau: { id: "bandeau", nom: "Bandeau éponge skincare", prix: "12,90 €", pourquoi: "Le bandeau des routines beauté : tout le monde le voit sur TikTok.", icone: Droplet, teinte: "#F2E6DC", atouts: ["Petit prix", "Tendance"], fournisseur: F("1005006997323790", "2,94 €", "10 000", "4,9") },
  pinceaux: { id: "pinceaux", nom: "Set de pinceaux maquillage", prix: "24,90 €", pourquoi: "Un set complet et joli : simple à présenter, facile à offrir.", icone: Sparkles, teinte: "#E8D6C6", atouts: ["Idée cadeau", "Facile à montrer"], fournisseur: F("1005008406303608", "7,26 €", "20 000", "4,9") },
  sacBanane: { id: "sacBanane", nom: "Sac banane bandoulière", prix: "39,90 €", pourquoi: "Pratique et tendance : il se porte en ville comme en voyage.", icone: Backpack, teinte: "#C9D3E3", atouts: ["Tendance", "Pratique"], fournisseur: F("1005007634693841", "16,55 €", "5 000", "4,9") },
  collier: { id: "collier", nom: "Collier chaîne en acier", prix: "14,90 €", pourquoi: "Un bijou qui ne s’oxyde pas, à petit prix : facile à vendre et à offrir.", icone: Gem, teinte: "#EAD8A8", atouts: ["Petit prix", "Idée cadeau"], fournisseur: F("1005005714748424", "1,26 €", "10 000", "4,7") },
  porteCartes: { id: "porteCartes", nom: "Porte-cartes minimaliste", prix: "14,90 €", pourquoi: "Il remplace le portefeuille encombrant : un petit prix qui se vend toute l’année.", icone: Package, teinte: "#D2CCC4", atouts: ["Petit prix", "Utile à tous"], fournisseur: F("1005006967534304", "1,79 €", "40 000", "4,9") },
  gants: { id: "gants", nom: "Gants tactiles d’hiver", prix: "16,90 €", pourquoi: "Des gants qui marchent avec l’écran du téléphone : parfait en hiver.", icone: Shirt, teinte: "#C9C9CF", atouts: ["Saison", "Petit prix"], fournisseur: F("1005007171165319", "2,99 €", "30 000", "4,9") },
  corde: { id: "corde", nom: "Corde à sauter de vitesse", prix: "17,90 €", pourquoi: "Petite, pas chère, et parfaite pour les bonnes résolutions de janvier.", icone: Dumbbell, teinte: "#D6C9BE", atouts: ["Bonnes résolutions", "Se filme en action"], fournisseur: F("1005007010551154", "4,09 €", "10 000", "4,9") },
  roueAbdos: { id: "roueAbdos", nom: "Roue abdominale", prix: "29,90 €", pourquoi: "Un seul accessoire pour travailler les abdos à la maison.", icone: Dumbbell, teinte: "#D9C38A", atouts: ["Bonnes résolutions", "Facile à montrer"], fournisseur: F("1005013019558781", "9,79 €", "1 000", "4,8") },
  massage: { id: "massage", nom: "Mini pistolet de massage", prix: "24,90 €", pourquoi: "Il détend les muscles après le sport : la vidéo parle d’elle-même.", icone: Dumbbell, teinte: "#F0C9D2", atouts: ["Résultat visible", "Petit format"], fournisseur: F("1005008932506726", "4,89 €", "5 000", "4,9") },
  tapisYoga: { id: "tapisYoga", nom: "Tapis de yoga antidérapant", prix: "27,90 €", pourquoi: "L’essentiel pour le sport à la maison, très demandé en janvier.", icone: Dumbbell, teinte: "#E9B8C6", atouts: ["Bonnes résolutions", "Utile tous les jours"], fournisseur: F("1005006995272203", "8,19 €", "10 000", "4,9") },
  brassard: { id: "brassard", nom: "Brassard téléphone running", prix: "16,90 €", pourquoi: "Pour courir avec son téléphone : petit prix, besoin évident.", icone: Smartphone, teinte: "#C7CCD4", atouts: ["Petit prix", "Utile"], fournisseur: F("1005006966286747", "6,19 €", "3 000", "4,9") },
  chargeur: { id: "chargeur", nom: "Station de charge 3-en-1", prix: "49,90 €", pourquoi: "Téléphone, montre et écouteurs chargés au même endroit : un bel objet de bureau.", icone: Smartphone, teinte: "#C9CDD6", atouts: ["Look premium", "Idée cadeau"], fournisseur: F("1005006860919298", "21,89 €", "9 000", "4,9") },
  anneauLumineux: { id: "anneauLumineux", nom: "Anneau lumineux sur trépied", prix: "32,90 €", pourquoi: "L’outil des créateurs de contenu : il parle directement à ta cible.", icone: Lightbulb, teinte: "#E3E3E8", atouts: ["Pour les créateurs", "Facile à montrer"], fournisseur: F("1005006727789303", "11,79 €", "3 000", "4,9") },
  barreEcran: { id: "barreEcran", nom: "Barre lumineuse pour écran", prix: "27,90 €", pourquoi: "Elle éclaire le bureau sans refléter sur l’écran : parfaite pour étudier.", icone: Lightbulb, teinte: "#D4D8DE", atouts: ["Utile pour étudier", "Setup"], fournisseur: F("1005009582350684", "8,29 €", "10 000", "4,9") },
  souris: { id: "souris", nom: "Souris sans fil lumineuse", prix: "22,90 €", pourquoi: "Une souris colorée qui donne du style au bureau, à petit prix.", icone: Smartphone, teinte: "#CBC3E6", atouts: ["Look gaming", "Petit prix"], fournisseur: F("1005008405941960", "7,29 €", "10 000", "4,9") },
} satisfies Record<Exclude<IdProduit, "perso" | IdSelection>, Produit>;

/** Tous les produits de la sélection (écran 14 : la recherche les passe en revue). */
export const TOUS_LES_PRODUITS: Produit[] = [...Object.values(P), ...Object.values(NOUVEAUX)];

const N = NOUVEAUX;

/** Ordre affiché à l’écran 14 (les 3 premiers sont mis en avant). La sélection de la semaine se mêle au fond de catalogue. */
export const PRODUITS: Record<Niche, Produit[]> = {
  mode: [N.echarpe, N.chaussettesHiver, P.montre, P.sacBanane, N.bague, P.gants, P.collier, P.porteCartes, P.sweat, N.ceinture, N.toteBag, N.sacBandouliere, N.casquette, N.bouclesOreilles, N.pinceCrabe, P.lunettes],
  sport: [N.bandesTissu, P.elastiques, N.gourde2L, P.tapisYoga, N.planchePompes, N.gantsMuscu, N.chaussettesYoga, P.corde, P.massage, P.roueAbdos, N.shaker, N.balleMassage, N.sangleCheville, N.bandeauSport, P.gourde, P.sacSport, P.brassard],
  maison: [N.plaid, N.veilleuseNuage, P.lampe, N.bougiesLed, P.diffuseur, N.mugChauffant, P.bouleCristal, P.projecteurEtoiles, N.lampeCoucherSoleil, N.miniHumidificateur, N.housseCoussin, P.guirlandePhotos, P.bougie, P.reveilBois, N.horlogeMurale, N.vaseVerre, P.vase, N.boiteRangement],
  beaute: [N.bonnetSatin, N.bigoudis, P.lisseur, N.miroirPoche, P.jade, N.trousse, P.miroir, N.rouleauGlace, P.brosse, P.pinceaux, N.limeOngles, N.organisateur, N.eponges, P.bandeau, N.servietteCheveux, N.brosseDemelante, P.chouchous, N.boiteBijoux],
  tech: [N.chauffeMains, N.microCravate, N.percheSelfie, P.chargeur, P.support, P.anneauLumineux, P.barreEcran, N.lampeLivre, N.trepiedFlexible, N.supportTablette, N.hubUsbC, P.souris, P.ecouteurs, P.lampeBureau, N.supportCasque, N.reposePoignet],
  aucune: [N.plaid, N.chauffeMains, P.diffuseur, N.veilleuseNuage, N.bonnetSatin, P.lampe, N.echarpe, N.bandesTissu, N.microCravate, P.gourde, P.bouleCristal, P.lisseur, N.mugChauffant, P.chargeur, N.bigoudis, N.chaussettesHiver, P.tapisYoga, P.porteCartes, N.miroirPoche, N.percheSelfie],
};

// ---- Noms proposés (écran 13) ----

export const NOMS: Record<Niche, string[]> = {
  mode: ["Atelier Nova", "Rive Studio", "Fil & Forme", "Allure Club", "Lune Wear", "Maison Élan"],
  sport: ["Pulse Club", "Move Lab", "Stride Co", "Vigueur", "Flow Athletics", "Élan Sport"],
  maison: ["Nid Doux", "Lumen Home", "Atelier Cosy", "Lin & Bois", "Petit Nid", "Maison Brume"],
  beaute: ["Éclat Pur", "Rosée", "Soin Studio", "Velours", "Aube Beauté", "Belle Rive"],
  tech: ["Nomad Tech", "Pixel & Co", "Volt Store", "Clic Lab", "Néo Gadget", "Onde"],
  aucune: ["Trouvaille", "Comptoir Nova", "Petits Trésors", "Belle Prise", "Atelier Malin", "Bonne Pioche"],
};

/** Phrase d'accroche de la boutique, selon l'univers. */
export const ACCROCHES: Record<Niche, string> = {
  mode: "La nouvelle collection est là",
  sport: "Bouge mieux, chaque jour",
  maison: "Un chez-toi qui te ressemble",
  beaute: "Prends soin de toi",
  tech: "Les petits objets qui changent tout",
  aucune: "Nos trouvailles du moment",
};

/** Nom → adresse : « Atelier Nova » → « atelier-nova ». */
export function slug(nom: string) {
  return (
    nom
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, "et")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "ma-boutique"
  );
}

// ---- Fiche produit de la boutique (écrans 16, 17 et aperçus) ----
// EXEMPLES, comme les produits : à remplacer par les données du vrai catalogue.
// Rien de trompeur : pas de faux avis, pas de faux stock, pas de prix barré inventé.

export type Fiche = {
  /** Trois bénéfices courts, en coches sous le prix. */
  benefices: [string, string, string];
  /** Le choix proposé (couleur, parfum, format…). La première valeur est celle de la photo. */
  option: { label: string; valeurs: { nom: string; teinte?: string }[] };
  description: string;
};

const NOIR = "#1E1E24";
const BLANC = "#F4F2EE";

export const FICHES: Record<Exclude<IdProduit, IdSelection>, Fiche> = {
  bouleCristal: { benefices: ["Gravure 3D dans le verre", "Socle en bois lumineux", "Alimentée par USB"], option: { label: "Motif", valeurs: [{ nom: "Saturne" }, { nom: "Lune" }, { nom: "Galaxie" }] }, description: "Une sphère de verre gravée en 3D qui s’illumine sur son socle en bois." },
  diffuseur: { benefices: ["Brume effet flamme", "Diffuse tes huiles", "Silencieux"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }, { nom: "Blanc" }] }, description: "Un diffuseur d’arômes dont la brume ressemble à une petite flamme." },
  projecteurEtoiles: { benefices: ["Projette étoiles et galaxies", "Plusieurs disques", "Minuteur"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }] }, description: "Un projecteur qui couvre ton plafond d’étoiles et de galaxies." },
  reveilBois: { benefices: ["Effet bois naturel", "Heure et température", "Commande vocale"], option: { label: "Bois", valeurs: [{ nom: "Clair" }, { nom: "Foncé" }] }, description: "Un réveil discret en effet bois qui affiche l’heure et la température." },
  guirlandePhotos: { benefices: ["20 petites pinces", "Lumière chaude", "Fonctionne à piles"], option: { label: "Longueur", valeurs: [{ nom: "3 m" }, { nom: "6 m" }] }, description: "Une guirlande de lumières chaudes avec des pinces pour tes photos." },
  chouchous: { benefices: ["Extra larges", "Toucher satiné", "Plusieurs coloris"], option: { label: "Lot", valeurs: [{ nom: "Lot de 3" }, { nom: "Lot de 6" }] }, description: "Des chouchous extra larges au toucher doux et satiné." },
  lisseur: { benefices: ["Sans fil, rechargeable", "Format de poche", "Chauffe vite"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }, { nom: "Rose" }] }, description: "Une petite brosse chauffante sans fil pour lisser tes cheveux partout." },
  bandeau: { benefices: ["Éponge toute douce", "Tient les cheveux", "Lavable"], option: { label: "Couleur", valeurs: [{ nom: "Blanc" }, { nom: "Rose" }, { nom: "Beige" }] }, description: "Le bandeau moelleux pour faire ta routine beauté sans cheveux dans le visage." },
  pinceaux: { benefices: ["13 pinceaux", "Poils doux", "Teint, yeux, lèvres"], option: { label: "Couleur", valeurs: [{ nom: "Noir et or" }] }, description: "Un set de pinceaux pour le teint, les yeux et les lèvres." },
  sacBanane: { benefices: ["Nylon résistant", "Plusieurs poches", "Sangle réglable"], option: { label: "Couleur", valeurs: [{ nom: "Bleu" }, { nom: "Noir" }, { nom: "Gris" }] }, description: "Un sac banane en nylon à porter en bandoulière, avec plusieurs poches." },
  collier: { benefices: ["Acier inoxydable", "Ne noircit pas", "Chaîne fine"], option: { label: "Couleur", valeurs: [{ nom: "Doré" }, { nom: "Argenté" }] }, description: "Une chaîne fine en acier inoxydable, à porter seule ou superposée." },
  porteCartes: { benefices: ["Ultra fin", "Plusieurs cartes", "Toucher souple"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }, { nom: "Marron" }] }, description: "Un porte-cartes ultra fin pour sortir sans portefeuille encombrant." },
  gants: { benefices: ["Tactiles sur 3 doigts", "Maille chaude", "Unisexe"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }, { nom: "Gris" }] }, description: "Des gants chauds qui laissent utiliser ton téléphone sans les enlever." },
  corde: { benefices: ["Câble en acier", "Poignées confortables", "Longueur réglable"], option: { label: "Couleur", valeurs: [{ nom: "Noir et rouge" }, { nom: "Noir" }] }, description: "Une corde à sauter rapide et réglable pour un cardio efficace." },
  roueAbdos: { benefices: ["Roue antidérapante", "Poignées en mousse", "Se range partout"], option: { label: "Couleur", valeurs: [{ nom: "Noir et jaune" }] }, description: "La roue pour renforcer ses abdominaux à la maison." },
  massage: { benefices: ["Format de poche", "Rechargeable", "Plusieurs vitesses"], option: { label: "Couleur", valeurs: [{ nom: "Rose" }, { nom: "Noir" }] }, description: "Un petit pistolet de massage pour détendre tes muscles après l’effort." },
  tapisYoga: { benefices: ["Antidérapant", "Confortable", "Se roule facilement"], option: { label: "Couleur", valeurs: [{ nom: "Rose" }, { nom: "Violet" }, { nom: "Noir" }] }, description: "Un tapis confortable et antidérapant pour le yoga et le sport à la maison." },
  brassard: { benefices: ["Écran tactile accessible", "Bande réglable", "Poche pour les clés"], option: { label: "Taille", valeurs: [{ nom: "M" }, { nom: "L" }] }, description: "Un brassard pour garder ton téléphone sur toi pendant la course." },
  chargeur: { benefices: ["Charge 3 appareils", "Sans fil, magnétique", "Pliable"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }, { nom: "Blanc" }] }, description: "Une station qui recharge sans fil ton téléphone, ta montre et tes écouteurs." },
  anneauLumineux: { benefices: ["Lumière réglable", "Trépied inclus", "Support téléphone"], option: { label: "Taille", valeurs: [{ nom: "26 cm" }] }, description: "Un anneau de lumière sur trépied pour des vidéos et des photos bien éclairées." },
  barreEcran: { benefices: ["Se pose sur l’écran", "Sans reflet", "Lumière réglable"], option: { label: "Longueur", valeurs: [{ nom: "30 cm" }, { nom: "40 cm" }] }, description: "Une lampe qui se clipse sur ton écran pour éclairer ton bureau." },
  souris: { benefices: ["Sans fil", "Rechargeable", "Silencieuse"], option: { label: "Couleur", valeurs: [{ nom: "Noir" }] }, description: "Une souris sans fil rechargeable et silencieuse, avec un éclairage coloré." },
  perso: { benefices: ["Simple à utiliser", "Pratique au quotidien", "Joli à offrir"], option: { label: "Modèle", valeurs: [{ nom: "Standard" }] }, description: "Le produit que tu as choisi." },
  sweat: {
    benefices: ["Coton doux et épais", "Coupe ample, unisexe", "Ton logo imprimé dessus"],
    option: { label: "Couleur", valeurs: [{ nom: "Noir", teinte: NOIR }, { nom: "Gris", teinte: "#9AA0AA" }, { nom: "Blanc", teinte: BLANC }] },
    description: "Le sweat à capuche qu’on enfile tous les jours, à l’image de ta marque.",
  },
  lunettes: {
    benefices: ["Verres polarisés", "Monture légère", "Style intemporel"],
    option: { label: "Monture", valeurs: [{ nom: "Écaille", teinte: "#8A5A2B" }, { nom: "Noir", teinte: NOIR }] },
    description: "Une paire polarisée qui va avec tout, de la ville à la plage.",
  },
  montre: {
    benefices: ["Boîtier et bracelet en acier", "Cadran noir élégant", "Livrée prête à offrir"],
    option: { label: "Cadran", valeurs: [{ nom: "Noir", teinte: NOIR }, { nom: "Bleu", teinte: "#2F4A7A" }] },
    description: "Une montre en acier au look premium, qu’on porte tous les jours.",
  },
  gourde: {
    benefices: ["Affiche la température de ta boisson", "Garde au chaud comme au froid", "Inox, 500 ml"],
    option: { label: "Couleur", valeurs: [{ nom: "Rose", teinte: "#F4B6C6" }, { nom: "Noir", teinte: NOIR }, { nom: "Bleu", teinte: "#2D4C8C" }, { nom: "Rouge", teinte: "#A3252C" }] },
    description: "Touche le bouchon, la température s’affiche : ta boisson parfaite, partout.",
  },
  elastiques: {
    benefices: ["Bras, dos, abdos, jambes", "Poignées en mousse", "Se range dans un tiroir"],
    option: { label: "Résistance", valeurs: [{ nom: "Moyenne" }, { nom: "Forte" }] },
    description: "Un entraînement complet à la maison, sans matériel encombrant.",
  },
  sacSport: {
    benefices: ["Sangles pour le tapis", "Grand compartiment", "Bandoulière réglable"],
    option: { label: "Couleur", valeurs: [{ nom: "Noir", teinte: NOIR }] },
    description: "Toutes tes affaires et ton tapis dans un seul sac, pour la salle comme pour le week-end.",
  },
  lampe: {
    benefices: ["Sans fil, rechargeable", "Tactile, 3 lumières", "Lumière douce et chaude"],
    option: { label: "Pied", valeurs: [{ nom: "Bleu nuit", teinte: "#1F2A44" }, { nom: "Blanc", teinte: BLANC }] },
    description: "Une lumière tamisée qui rend n’importe quelle pièce plus chaleureuse.",
  },
  bougie: {
    benefices: ["Cire de soja", "Fleurs séchées", "Jolie boîte à garder"],
    option: { label: "Motif", valeurs: [{ nom: "Mosaïque" }, { nom: "Fleurs" }, { nom: "Vintage" }] },
    description: "Une bougie parfumée dans une boîte décorée, parfaite à offrir.",
  },
  vase: {
    benefices: ["Céramique mate", "Style nordique", "Fleurs séchées ou fraîches"],
    option: { label: "Forme", valeurs: [{ nom: "Haut" }, { nom: "Rond" }, { nom: "Bouteille" }] },
    description: "Une forme simple qui habille une étagère, même sans fleurs.",
  },
  jade: {
    benefices: ["Rouleau et pierre gua sha", "Jade naturel", "Un rituel de 2 minutes"],
    option: { label: "Pierre", valeurs: [{ nom: "Jade", teinte: "#5DBB8C" }, { nom: "Quartz rose", teinte: "#F2B8C6" }] },
    description: "Un petit rituel du matin, frais et apaisant.",
  },
  miroir: {
    benefices: ["Grossissement x10", "Lumière LED réglable", "Ventouse, se fixe partout"],
    option: { label: "Lumière", valeurs: [{ nom: "3 couleurs" }] },
    description: "Une lumière nette et un grossissement précis pour se préparer.",
  },
  brosse: {
    benefices: ["Vibrations soniques", "Silicone doux, étanche", "Rechargeable"],
    option: { label: "Couleur", valeurs: [{ nom: "Rose", teinte: "#F2B8C6" }, { nom: "Noir", teinte: NOIR }] },
    description: "Le nettoyage du soir devient un geste rapide et agréable.",
  },
  support: {
    benefices: ["Réglable en hauteur", "Aluminium solide", "Téléphone et tablette"],
    option: { label: "Couleur", valeurs: [{ nom: "Argent", teinte: "#C3CAD6" }, { nom: "Gris", teinte: "#6E7480" }] },
    description: "Ton écran à hauteur des yeux, pour les appels, les vidéos et les recettes.",
  },
  ecouteurs: {
    benefices: ["Sans fil, Bluetooth", "Boîtier lumineux", "Appels mains libres"],
    option: { label: "Couleur", valeurs: [{ nom: "Noir", teinte: NOIR }] },
    description: "Des écouteurs sans fil au boîtier gaming, pour la musique comme pour jouer.",
  },
  lampeBureau: {
    benefices: ["Pliable", "3 intensités", "Protège les yeux"],
    option: { label: "Couleur", valeurs: [{ nom: "Blanc", teinte: BLANC }] },
    description: "La bonne lumière pour étudier ou travailler tard, puis elle se range.",
  },
};

/** Sous-titre du bandeau, selon l'univers. */
export const SOUS_TITRES: Record<Niche, string> = {
  mode: "Des pièces simples, bien coupées, qu’on porte tous les jours.",
  sport: "L’équipement qui te suit, de la salle au parc.",
  maison: "Des objets doux pour une maison qui fait du bien.",
  beaute: "Des gestes simples pour prendre soin de toi chaque jour.",
  tech: "Des accessoires malins pour ton quotidien.",
  aucune: "Des objets utiles, choisis avec soin.",
};

// ---- Textes écrits pour SA boutique (écran « creation », route /api/boutique) ----

export type TextesBoutique = {
  /** Clé de ce qu'ils décrivent (nom + produit + univers) : s'il change, on les réécrit. Changer de thème les garde. */
  cle: string;
  accroche: string;
  sousTitre: string;
  description: string;
  benefices: [string, string, string];
  faq: { q: string; r: string }[];
  aPropos: string;
  /** Sa première pub (parcours avec budget) : titre posé sur le visuel, texte de l'annonce, bouton. */
  pub?: { titre: string; texte: string; bouton: string };
  /** Sa première vidéo (parcours sans budget) : l'accroche des 2 premières secondes et 3 plans à filmer. */
  video?: { accroche: string; plans: [string, string, string] };
};

export const cleTextes = (nom: string, produit: string, niche: Niche) => `${nom.trim()}|${produit}|${niche}`;

// ---- Modèles de boutique (écran 12, et galerie « Thème » après le paiement) ----
// Un modèle = une mise en page (style + bandeau d'accueil + en-tête) + une couleur + une police.
// Chaque modèle est montré sur une boutique d'EXEMPLE (affichée comme telle) pour qu'on se projette.

export type Theme = {
  id: string;
  nom: string;
  ambiance: string;
  style: number;
  couleur: string;
  police: number;
  accueil: Style["accueil"];
  entete: Style["entete"];
  exemple: { nom: string; niche: Niche; produit: IdProduit };
};

export const THEMES: Theme[] = [
  { id: "atelier", nom: "Atelier", ambiance: "Blanc et noir, la photo d’abord", style: 0, couleur: "noir", police: 0, accueil: "split", entete: "centre", exemple: { nom: "Nid Doux", niche: "maison", produit: "lampe" } },
  { id: "galerie", nom: "Galerie", ambiance: "Éditorial, titres fins", style: 0, couleur: "sauge", police: 1, accueil: "centre", entete: "centre", exemple: { nom: "Rosée", niche: "beaute", produit: "jade" } },
  { id: "studio", nom: "Studio", ambiance: "Photo plein écran, très net", style: 0, couleur: "bleu", police: 0, accueil: "plein", entete: "gauche", exemple: { nom: "Volt Store", niche: "tech", produit: "support" } },
  { id: "terre", nom: "Terre", ambiance: "Terre cuite, tout en douceur", style: 0, couleur: "terre", police: 2, accueil: "carte", entete: "gauche", exemple: { nom: "Lin & Bois", niche: "maison", produit: "vase" } },
  { id: "pop", nom: "Pop", ambiance: "Framboise, joyeux et arrondi", style: 1, couleur: "rose", police: 0, accueil: "carte", entete: "centre", exemple: { nom: "Pulse Club", niche: "sport", produit: "gourde" } },
  { id: "douceur", nom: "Douceur", ambiance: "Corail, centré et chaleureux", style: 1, couleur: "corail", police: 2, accueil: "centre", entete: "gauche", exemple: { nom: "Petit Nid", niche: "maison", produit: "bougie" } },
  { id: "jardin", nom: "Jardin", ambiance: "Vert sauge, photo en grand", style: 1, couleur: "sauge", police: 0, accueil: "plein", entete: "gauche", exemple: { nom: "Move Lab", niche: "sport", produit: "elastiques" } },
  { id: "neo", nom: "Néo", ambiance: "Bleu vif, moderne", style: 1, couleur: "bleu", police: 2, accueil: "split", entete: "gauche", exemple: { nom: "Pixel & Co", niche: "tech", produit: "ecouteurs" } },
  { id: "prestige", nom: "Prestige", ambiance: "Noir et or, élégant", style: 2, couleur: "or", police: 1, accueil: "split", entete: "centre", exemple: { nom: "Maison Élan", niche: "mode", produit: "montre" } },
  { id: "nuit", nom: "Nuit", ambiance: "Photo plein écran, ivoire", style: 2, couleur: "ivoire", police: 0, accueil: "plein", entete: "centre", exemple: { nom: "Rive Studio", niche: "mode", produit: "lunettes" } },
  { id: "velours", nom: "Velours", ambiance: "Rose poudré, éditorial", style: 2, couleur: "poudre", police: 1, accueil: "centre", entete: "centre", exemple: { nom: "Velours", niche: "beaute", produit: "miroir" } },
  { id: "champagne", nom: "Champagne", ambiance: "Doré pâle, raffiné", style: 2, couleur: "champagne", police: 1, accueil: "carte", entete: "gauche", exemple: { nom: "Éclat Pur", niche: "beaute", produit: "brosse" } },
];

/** Le style complet d'un modèle (pour les miniatures et l'aperçu en grand). */
export function styleDuTheme(t: Theme, couleur?: number, police?: number): Style {
  const c = couleur ?? COULEURS.findIndex((x) => x.id === t.couleur);
  return { ...personnaliser(STYLES[t.style], c, police ?? t.police), accueil: t.accueil, entete: t.entete };
}

/** Le modèle choisi, s'il y en a un. */
export const themeDe = (modele: number | undefined): Theme | undefined => (modele === undefined ? undefined : THEMES[modele]);

/** Le produit d'exemple d'un modèle. */
export const produitDe = (id: IdProduit): Produit => TOUS_LES_PRODUITS.find((p) => p.id === id)!;

// ---- Produit collé par le visiteur (accueil → /api/analyse) ----

const euros = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

/** La fiche d'un produit : la sienne s'il l'a collé, sinon celle du catalogue. */
export const ficheDe = (p: Produit): Fiche => p.fiche ?? FICHES[p.id as keyof typeof FICHES];

/** Prix de vente conseillé : environ 2,8 fois le prix d'achat, arrondi à ,90 (une recommandation, il le règle sur Shopify). */
export function prixConseille(achat: number | null): string {
  if (!achat) return "24,90 €";
  return euros(Math.max(14.9, Math.ceil(achat * 2.8) - 0.1));
}

/** Transforme le produit lu (capture, lien) en produit de sa boutique. */
export function produitPerso(lu: {
  nom: string; description: string; benefices: [string, string, string];
  option: { label: string; valeurs: string[] } | null; prixAchat: number | null; lien: string | null; photo: string | null;
}): Produit {
  return {
    id: "perso",
    nom: lu.nom,
    prix: prixConseille(lu.prixAchat),
    pourquoi: lu.description,
    icone: Package,
    teinte: "#E8E2D6",
    atouts: [lu.benefices[0], lu.benefices[1]],
    fournisseur: { nom: "Ton fournisseur", id: "", achat: lu.prixAchat ? euros(lu.prixAchat) : "à vérifier", ventes: "", note: "", lien: lu.lien },
    photo: lu.photo,
    fiche: {
      benefices: lu.benefices,
      option: lu.option ? { label: lu.option.label, valeurs: lu.option.valeurs.map((nom) => ({ nom })) } : { label: "Modèle", valeurs: [{ nom: "Standard" }] },
      description: lu.description,
    },
  };
}
