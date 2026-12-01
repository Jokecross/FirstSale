// Les écrans du parcours, dans l'ordre (docs/ONBOARDING-COMPLET.md).
// L'accueil (phase 0) est la page « / » ; tout le reste vit sur « /parcours ».

import { UNIVERS, type IdQuestion } from "./questions";

export type Etape =
  | { id: IdQuestion; type: "question"; phase: number }
  | { id: "prenom"; type: "prenom"; phase: number }
  | {
      id:
        | "analyse"
        | "aide"
        | "attente"
        | "depart"
        | "voie"
        | "style"
        | "identite"
        | "nom"
        | "produit"
        | "compte"
        | "creation"
        | "revelation"
        | "suite"
        | "franchise"
        | "offre"
        | "generation"
        | "maboutique"
        | "partage";
      type: "ecran";
      phase: number;
    };

export const ETAPES: Etape[] = [
  // Phase 1 — Toi
  // Seulement s'il a collé quelque chose sur l'accueil (idée, texte, lien, capture) : FirstShop l'analyse
  { id: "analyse", type: "ecran", phase: 1 },
  { id: "vendre", type: "question", phase: 1 },
  { id: "experience", type: "question", phase: 1 },
  { id: "budget", type: "question", phase: 1 },
  { id: "temps", type: "question", phase: 1 },
  { id: "prenom", type: "prenom", phase: 1 },
  { id: "objectif", type: "question", phase: 1 },
  { id: "revenu", type: "question", phase: 1 },
  { id: "pourquoi", type: "question", phase: 1 },
  { id: "blocages", type: "question", phase: 1 },
  // Seulement s'il a répondu « Pas encore d'idée » : on l'aide à choisir son univers
  { id: "aide", type: "ecran", phase: 1 },
  // Phase 2 — Ton point de départ
  { id: "attente", type: "ecran", phase: 2 },
  { id: "depart", type: "ecran", phase: 2 },
  { id: "voie", type: "ecran", phase: 2 },
  // Phase 3 — Ta boutique
  { id: "style", type: "ecran", phase: 3 },
  { id: "identite", type: "ecran", phase: 3 },
  { id: "nom", type: "ecran", phase: 3 },
  { id: "produit", type: "ecran", phase: 3 },
  // Phase 4 — Ton compte
  { id: "compte", type: "ecran", phase: 4 },
  // Phase 5 — La révélation
  // La vraie création des textes de sa boutique (FirstShop crée ta boutique), puis la boutique
  { id: "creation", type: "ecran", phase: 5 },
  { id: "revelation", type: "ecran", phase: 5 },
  // Phase 6 — La suite
  { id: "suite", type: "ecran", phase: 6 },
  { id: "franchise", type: "ecran", phase: 6 },
  // Phase 7 — L'offre
  { id: "offre", type: "ecran", phase: 7 },
  // Phase 8 — Après le paiement
  // Après le paiement : la vraie génération, puis sa boutique et le bouton « Publier »
  { id: "generation", type: "ecran", phase: 8 },
  { id: "maboutique", type: "ecran", phase: 8 },
  { id: "partage", type: "ecran", phase: 8 },
];

/** Phases affichées dans la barre de progression (la phase 8 vient après le paiement : pas de barre). */
export const PHASES = [
  { n: 1, nom: "Toi" },
  { n: 2, nom: "Ton point de départ" },
  { n: 3, nom: "Ta boutique" },
  { n: 4, nom: "Ton compte" },
  { n: 5, nom: "La révélation" },
  { n: 6, nom: "La suite" },
  { n: 7, nom: "L’offre" },
];

/** Écrans qui avancent tout seuls : on les saute quand on revient en arrière. */
export const AUTOMATIQUES = new Set(["attente", "creation", "generation"]);

/** Écrans qui ne s'affichent que dans certains cas. */
export function visible(id: Etape["id"], choix: Record<string, number>) {
  if (id === "aide") return choix.vendre === UNIVERS.aucune;
  if (id === "analyse") return choix.entree === 1;
  return true;
}

export const indexDe = (id: Etape["id"]) => ETAPES.findIndex((e) => e.id === id);
