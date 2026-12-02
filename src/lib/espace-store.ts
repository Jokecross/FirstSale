"use client";

// L'espace après le paiement : avancement, preuves, conversation avec le coach.
// Prototype : gardé dans le navigateur (localStorage). Avec le compte, ce sera en base (Supabase).

import { useSyncExternalStore } from "react";
import type { Vendeur } from "./pages-legales";
import type { Chiffres } from "./programme";

export type MessageCoach = {
  role: "user" | "assistant";
  texte: string;
  /** Capture d'écran jointe (data URL), seulement sur les messages de l'utilisateur. */
  image?: string;
  date: number;
};

export type EtatEspace = {
  /** Étapes du jour terminées, dans l'ordre. */
  faites: string[];
  /** Cases cochées par étape. */
  coches: Record<string, number[]>;
  /** Preuve donnée pour une étape (lien de la vidéo publiée). */
  liens: Record<string, string>;
  /** Les 3 chiffres de la campagne. */
  chiffres?: Chiffres;
  /** Étape sur laquelle il a demandé de l'aide (« Je suis bloqué »). */
  sujet?: string;
  conversation: MessageCoach[];
  /** Messages envoyés au coach aujourd'hui (date au format AAAA-MM-JJ). */
  usage: { jour: string; n: number };
  /** Ses informations de vendeur, pour remplir ses pages obligatoires. */
  vendeur?: Vendeur;
  /** Prototype : voir l'autre voie sans refaire le parcours. */
  voieForcee?: "pub" | "contenu";
};

const CLE = "firstsale:espace:v1";
const INITIAL: EtatEspace = {
  // Après le paiement, la boutique est en ligne : la première étape est faite.
  faites: [],
  coches: {},
  liens: {},
  conversation: [],
  usage: { jour: "", n: 0 },
};

let etat: EtatEspace = INITIAL;
let charge = false;
const abonnes = new Set<() => void>();

function charger() {
  if (charge || typeof window === "undefined") return;
  charge = true;
  try {
    const brut = window.localStorage.getItem(CLE);
    if (brut) etat = { ...INITIAL, ...JSON.parse(brut) };
  } catch {
    /* stockage indisponible : on garde l'état en mémoire */
  }
}

function ecrire(suivant: EtatEspace) {
  etat = suivant;
  try {
    window.localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage plein (captures d'écran) : on retire les images des anciens messages et on réessaie.
    try {
      const allege = { ...etat, conversation: etat.conversation.map((m, i, t) => (i < t.length - 2 ? { ...m, image: undefined } : m)) };
      window.localStorage.setItem(CLE, JSON.stringify(allege));
    } catch {
      /* tant pis : l'état reste en mémoire */
    }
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

export function useEspace() {
  return useSyncExternalStore(abonner, lire, () => INITIAL);
}

export const aujourdhui = () => new Date().toISOString().slice(0, 10);

export const espace = {
  cocher(id: string, i: number) {
    const e = lire();
    const avant = e.coches[id] ?? [];
    const apres = avant.includes(i) ? avant.filter((x) => x !== i) : [...avant, i];
    ecrire({ ...e, coches: { ...e.coches, [id]: apres } });
  },
  terminer(id: string) {
    const e = lire();
    if (!e.faites.includes(id)) ecrire({ ...e, faites: [...e.faites, id] });
  },
  rouvrir(id: string) {
    const e = lire();
    ecrire({ ...e, faites: e.faites.filter((f) => f !== id) });
  },
  lier(id: string, lien: string) {
    const e = lire();
    ecrire({ ...e, liens: { ...e.liens, [id]: lien } });
  },
  relever(chiffres: Chiffres) {
    ecrire({ ...lire(), chiffres });
  },
  demanderAide(sujet: string) {
    ecrire({ ...lire(), sujet });
  },
  oublierSujet() {
    ecrire({ ...lire(), sujet: undefined });
  },
  ajouterMessage(m: MessageCoach) {
    const e = lire();
    const jour = aujourdhui();
    const usage = m.role === "user" ? { jour, n: e.usage.jour === jour ? e.usage.n + 1 : 1 } : e.usage;
    ecrire({ ...e, conversation: [...e.conversation, m], usage });
  },
  /** Met à jour le dernier message (réponse du coach qui arrive au fil de l'eau). */
  completerDernier(texte: string) {
    const e = lire();
    const conv = [...e.conversation];
    const dernier = conv[conv.length - 1];
    if (dernier?.role !== "assistant") return;
    conv[conv.length - 1] = { ...dernier, texte };
    ecrire({ ...e, conversation: conv });
  },
  viderConversation() {
    ecrire({ ...lire(), conversation: [] });
  },
  renseignerVendeur(vendeur: Vendeur) {
    ecrire({ ...lire(), vendeur });
  },
  forcerVoie(voie: "pub" | "contenu") {
    ecrire({ ...lire(), voieForcee: voie });
  },
  reinitialiser() {
    ecrire({ ...INITIAL, conversation: lire().conversation });
  },
};
