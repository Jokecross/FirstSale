"use client";

// Sauvegarde de sa boutique dans Supabase, à partir de l'écran « compte ».
//
// - Il passe l'écran « compte » avec un e-mail valide : on crée son dossier (id + jeton secret).
// - L'id et le jeton restent dans ce navigateur (localStorage). Le jeton ne passe jamais dans une adresse.
// - Ensuite, chaque changement est envoyé (regroupé), et chaque visuel une seule fois.
// - S'il revient dans un nouvel onglet, on reprend sa boutique là où il en était.
// Si la sauvegarde échoue, le parcours continue normalement : rien ne bloque.

import { useSyncExternalStore } from "react";
import { ETAPES } from "./etapes";
import { etatLeger } from "./etat-leger";
import { abonnerParcours, etatActuel, parcours, sessionVide, type EtatParcours, type SorteVisuel } from "./parcours-store";

const CLE = "firstshop:dossier";
const emailValide = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
const INDEX_COMPTE = ETAPES.findIndex((et) => et.id === "compte");

export type LienDossier = { id: string; jeton: string; email: string; nom?: string };

export function lienDossier(): LienDossier | null {
  try {
    const brut = window.localStorage.getItem(CLE);
    const d = brut ? JSON.parse(brut) : null;
    return d && typeof d.id === "string" && typeof d.jeton === "string" ? d : null;
  } catch {
    return null;
  }
}

export function garderLien(d: LienDossier) {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(d));
  } catch {
    /* stockage indisponible : la sauvegarde vaut pour cet onglet seulement */
  }
}

function appeler(corps: Record<string, unknown>) {
  return fetch("/api/dossier", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corps),
    keepalive: JSON.stringify(corps).length < 60000,
  });
}

let creation: Promise<void> | null = null;
let dernierEnvoi = "";
let minuteur: number | undefined;
const visuelsEnvoyes = new Set<string>();

function creer(e: EtatParcours) {
  const etat = etatLeger(e);
  if (!etat) return;
  creation = appeler({ action: "creer", email: e.email.trim(), etat })
    .then(async (r) => {
      if (!r.ok) return;
      const { id, jeton } = await r.json();
      garderLien({ id, jeton, email: e.email.trim().toLowerCase(), nom: e.nom });
      dernierEnvoi = JSON.stringify(etat);
      visuelsEnvoyes.clear();
      synchroniser();
    })
    .catch(() => {})
    .finally(() => {
      creation = null;
    });
}

function envoyerVisuels(d: LienDossier, e: EtatParcours) {
  const aEnvoyer: { sorte: SorteVisuel | "produit"; cle: string; image: string }[] = [];
  const v = e.visuels;
  if (v) {
    for (const sorte of ["scene", "detail", "vertical"] as const) {
      const image = v.images[sorte];
      if (image?.startsWith("data:image/")) aEnvoyer.push({ sorte, cle: v.cle, image });
    }
  }
  const photo = e.analyse?.produit?.photo;
  if (photo?.startsWith("data:image/")) aEnvoyer.push({ sorte: "produit", cle: `produit:${photo.length}`, image: photo });

  for (const x of aEnvoyer) {
    const marque = `${d.id}|${x.sorte}|${x.cle}|${x.image.length}`;
    if (visuelsEnvoyes.has(marque)) continue;
    visuelsEnvoyes.add(marque);
    appeler({ action: "visuel", id: d.id, jeton: d.jeton, ...x })
      .then((r) => {
        if (!r.ok) visuelsEnvoyes.delete(marque);
      })
      .catch(() => visuelsEnvoyes.delete(marque));
  }
}

/** À chaque changement : crée le dossier au bon moment, puis envoie ce qui a changé. */
function synchroniser() {
  const e = etatActuel();
  if (e.etape <= INDEX_COMPTE || !emailValide(e.email)) return;
  const d = lienDossier();
  // Pas encore de dossier, ou un autre e-mail (quelqu'un d'autre sur ce navigateur) : on en crée un.
  if (!d || d.email !== e.email.trim().toLowerCase()) {
    if (!creation) creer(e);
    return;
  }
  if (d.nom !== e.nom) garderLien({ ...d, nom: e.nom });
  envoyerVisuels(d, e);
  window.clearTimeout(minuteur);
  minuteur = window.setTimeout(() => {
    const etat = etatLeger(etatActuel());
    if (!etat) return;
    const texte = JSON.stringify(etat);
    if (texte === dernierEnvoi) return;
    dernierEnvoi = texte;
    appeler({ action: "sauver", id: d.id, jeton: d.jeton, etat }).then(
      (r) => {
        if (!r.ok) dernierEnvoi = "";
      },
      () => {
        dernierEnvoi = "";
      },
    );
  }, 1200);
}

let reprise: Promise<boolean> | null = null;
/** Une seule tentative de reprise par chargement de page. */
let tentee = false;
/** Vrai pendant qu'on relit sa boutique sauvegardée (écran « On retrouve ta boutique… »). */
let enReprise = false;
const abonnesReprise = new Set<() => void>();
function marquerReprise(v: boolean) {
  enReprise = v;
  abonnesReprise.forEach((f) => f());
}
export function useReprise() {
  return useSyncExternalStore(
    (f) => {
      abonnesReprise.add(f);
      return () => abonnesReprise.delete(f);
    },
    () => enReprise,
    () => false,
  );
}

/** Vrai tant qu'une reprise va avoir lieu (avant le premier essai) : évite d'afficher « pas de boutique » une fraction de seconde. */
export function repriseAVenir() {
  return !tentee && Boolean(lienDossier()) && sessionVide();
}

/** Nouvel onglet, mais une boutique sauvegardée sur ce navigateur : on la reprend. */
export function reprendre(): Promise<boolean> {
  if (reprise) return reprise;
  const d = lienDossier();
  if (tentee || !d || !sessionVide()) return Promise.resolve(false);
  tentee = true;
  marquerReprise(true);
  reprise = appeler({ action: "lire", id: d.id, jeton: d.jeton })
    .then(async (r) => {
      if (!r.ok) return false;
      const { etat, visuels, statut } = (await r.json()) as {
        etat: EtatParcours;
        statut?: string;
        visuels: Record<string, { cle: string; image: string }>;
      };
      const suivant: EtatParcours = { ...etat, payee: statut === "payee" || Boolean(etat.payee) };
      const sortes = (["scene", "detail", "vertical"] as const).filter((s) => visuels[s]);
      if (sortes.length) {
        const cle = visuels[sortes[0]].cle;
        const images = Object.fromEntries(sortes.filter((s) => visuels[s].cle === cle).map((s) => [s, visuels[s].image]));
        const etatDe = (s: SorteVisuel) => (images[s] ? "ok" : "echec");
        suivant.visuels = { cle, images, etat: { scene: etatDe("scene"), detail: etatDe("detail"), vertical: etatDe("vertical") } };
      } else {
        suivant.visuels = null;
      }
      if (visuels.produit && suivant.analyse?.produit) {
        suivant.analyse = { ...suivant.analyse, produit: { ...suivant.analyse.produit, photo: visuels.produit.image } };
      }
      dernierEnvoi = JSON.stringify(etatLeger(suivant));
      parcours.restaurer(suivant);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      reprise = null;
      marquerReprise(false);
    });
  return reprise;
}

let actif = false;
/** Branche la sauvegarde sur le parcours (une seule fois par onglet). */
export function demarrerSauvegarde() {
  if (actif) return;
  actif = true;
  abonnerParcours(synchroniser);
  synchroniser();
}
