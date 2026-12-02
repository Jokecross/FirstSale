"use client";

// Réponses du parcours, gardées entre les écrans et entre les pages.
// Copie dans sessionStorage : un rechargement ou un retour arrière ne fait rien perdre.
// Dès l'écran « compte », copie aussi dans Supabase (lib/sauvegarde.ts) : il retrouve sa boutique s'il ferme la page.

import { useSyncExternalStore } from "react";
import { FORMULE_RECOMMANDEE } from "./a-fixer";
import type { Analyse, Entree } from "./analyse";
import type { TextesBoutique } from "./catalogue";
import { devinerUnivers } from "./questions";

export type EtatParcours = {
  /** Ce que le visiteur a écrit sur la page d'accueil. */
  idee: string;
  /** Index de l'écran courant dans ETAPES. */
  etape: number;
  /** Réponses à choix unique : questions, style, produit, formule (index de l'option). */
  choix: Record<string, number>;
  /** Réponses à choix multiples (question 8). */
  multiples: Record<string, number[]>;
  prenom: string;
  /** Nom de la boutique (écran 13). */
  nom: string;
  email: string;
  /** Case de consentement de l'écran d'offre. */
  accord: boolean;
  /** Après le paiement : boutique publiée en lien privé, ou envoyée sur Shopify. */
  publication: "" | "prive" | "shopify";
  /** Textes écrits pour sa boutique (écran « creation »). */
  textes: TextesBoutique | null;
  /** Ce qu'il a collé sur l'accueil (texte, lien, capture), et ce qu'on en a compris. */
  entree: Entree | null;
  analyse: Analyse | null;
  /** Photo studio du produit collé : en cours, prête ou échouée (on garde alors la photo d'origine). */
  photoStudio: "" | "en-cours" | "ok" | "echec";
  /** Vrai une fois le paiement confirmé (relu depuis sa sauvegarde dans un nouvel onglet). */
  payee: boolean;
  /** La dernière offre (affichée une seule fois s'il quitte le paiement sans payer) : vue, ou acceptée. */
  derniereOffre: "" | "vue" | "acceptee";
  /** Visuels de SA boutique (mise en scène, gros plan, format story), générés avant le paiement (lib/visuels.ts). */
  visuels: Visuels | null;
};

export type SorteVisuel = "scene" | "detail" | "vertical";
export type EtatVisuel = "en-cours" | "ok" | "echec";
export type Visuels = {
  /** Produit + style + couleur : s'il change, on les refait. */
  cle: string;
  images: Partial<Record<SorteVisuel, string>>;
  etat: Record<SorteVisuel, EtatVisuel>;
};

const CLE = "firstsale:parcours:v2";
const INITIAL: EtatParcours = {
  idee: "",
  etape: 0,
  choix: { formule: FORMULE_RECOMMANDEE },
  multiples: {},
  prenom: "",
  nom: "",
  email: "",
  accord: false,
  publication: "",
  textes: null,
  entree: null,
  analyse: null,
  photoStudio: "",
  derniereOffre: "",
  payee: false,
  visuels: null,
};

let etat: EtatParcours = INITIAL;
let charge = false;
/** Vrai si rien n'était gardé dans cet onglet au chargement de la page : on peut alors reprendre sa boutique sauvegardée. */
let vide = true;
const abonnes = new Set<() => void>();

function charger() {
  if (charge || typeof window === "undefined") return;
  charge = true;
  try {
    const brut = window.sessionStorage.getItem(CLE);
    if (brut) {
      etat = { ...INITIAL, ...JSON.parse(brut) };
      vide = false;
    }
  } catch {
    /* stockage indisponible (navigation privée…) : on garde l'état en mémoire */
  }
}

function ecrire(suivant: EtatParcours) {
  etat = suivant;
  try {
    window.sessionStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    /* idem */
  }
  abonnes.forEach((f) => f());
}

function abonner(f: () => void) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

function lire() {
  charger();
  return etat;
}

export function useParcours() {
  return useSyncExternalStore(abonner, lire, () => INITIAL);
}

/** Rien n'était gardé dans cet onglet au chargement de la page. */
export function sessionVide() {
  charger();
  return vide;
}

/** L'état actuel, hors React (sauvegarde). */
export const etatActuel = () => lire();
export { abonner as abonnerParcours };

export const parcours = {
  /** Reprise d'une boutique sauvegardée (Supabase). */
  restaurer(suivant: EtatParcours) {
    ecrire({ ...INITIAL, ...suivant });
  },
  /** Depuis la page d'accueil : garde le texte et pré-sélectionne la question 1. */
  demarrer(idee: string, image?: string) {
    charger();
    const texte = idee.trim();
    const choix = { ...etat.choix };
    delete choix.monProduit;
    // Repli immédiat par mots-clés ; l'écran « analyse » affine ensuite.
    const univers = devinerUnivers(texte);
    if (univers !== undefined) choix.vendre = univers;
    else if (texte || image) delete choix.vendre;
    const entree = texte || image ? { texte, image } : null;
    if (entree) choix.entree = 1;
    else delete choix.entree;
    ecrire({ ...etat, idee: texte || etat.idee, etape: 0, choix, entree, analyse: null, textes: null, photoStudio: "" });
  },
  analyser(analyse: Analyse) {
    ecrire({ ...lire(), analyse });
  },
  etatPhoto(photoStudio: EtatParcours["photoStudio"]) {
    ecrire({ ...lire(), photoStudio });
  },
  /** La photo studio est prête : elle remplace la photo d'origine du produit collé. */
  remplacerPhoto(photo: string) {
    const e = lire();
    if (!e.analyse?.produit) return;
    ecrire({ ...e, photoStudio: "ok", analyse: { ...e.analyse, produit: { ...e.analyse.produit, photo } } });
  },
  /** Début (ou reprise) de la génération des visuels de sa boutique : on garde ceux déjà prêts pour les mêmes choix. */
  debutVisuels(cle: string, images: Visuels["images"] = {}) {
    const etat = (k: SorteVisuel): EtatVisuel => (images[k] ? "ok" : "en-cours");
    ecrire({ ...lire(), visuels: { cle, images, etat: { scene: etat("scene"), detail: etat("detail"), vertical: etat("vertical") } } });
  },
  /** Un visuel est prêt (ou a échoué : null). Ignoré si ses choix ont changé entre-temps. */
  ajouterVisuel(cle: string, sorte: SorteVisuel, image: string | null) {
    const e = lire();
    if (e.visuels?.cle !== cle) return;
    const images = image ? { ...e.visuels.images, [sorte]: image } : e.visuels.images;
    ecrire({ ...e, visuels: { cle, images, etat: { ...e.visuels.etat, [sorte]: image ? "ok" : "echec" } } });
  },
  choisir(id: string, option: number) {
    const e = lire();
    ecrire({ ...e, choix: { ...e.choix, [id]: option } });
  },
  /** Coche ou décoche une réponse d'une question à choix multiples. */
  basculer(id: string, option: number) {
    const e = lire();
    const avant = e.multiples[id] ?? [];
    const apres = avant.includes(option) ? avant.filter((o) => o !== option) : [...avant, option].sort();
    ecrire({ ...e, multiples: { ...e.multiples, [id]: apres } });
  },
  allerA(etape: number) {
    ecrire({ ...lire(), etape });
  },
  nommer(prenom: string) {
    ecrire({ ...lire(), prenom });
  },
  nommerBoutique(nom: string) {
    ecrire({ ...lire(), nom });
  },
  renseignerEmail(email: string) {
    ecrire({ ...lire(), email });
  },
  accepter(accord: boolean) {
    ecrire({ ...lire(), accord });
  },
  ecrireTextes(textes: TextesBoutique | null) {
    ecrire({ ...lire(), textes });
  },
  marquerPayee() {
    ecrire({ ...lire(), payee: true });
  },
  derniereOffre(derniereOffre: EtatParcours["derniereOffre"]) {
    ecrire({ ...lire(), derniereOffre });
  },
  publier(publication: EtatParcours["publication"]) {
    ecrire({ ...lire(), publication });
  },
  recommencer() {
    ecrire(INITIAL);
  },
};
