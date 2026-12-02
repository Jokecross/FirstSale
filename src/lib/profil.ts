// Ce qu'on déduit des réponses, pour personnaliser les écrans suivants.

import { NOMS, PRODUITS, STYLES, THEMES, cleTextes, nicheDe, personnaliser, produitPerso, type Niche, type Produit, type TextesBoutique } from "./catalogue";
import type { EtatParcours, Visuels } from "./parcours-store";
import { QUESTIONS, UNIVERS } from "./questions";

export type Profil = {
  prenom: string;
  niche: Niche;
  /** « Mode », « Maison et déco »… ou « produit à choisir ». */
  nicheLabel: string;
  /** « moins de 5 h », « 5 à 10 h »… */
  heures: string;
  /** Parcours publicité (budget > 0 €) ou contenu gratuit (0 €). */
  voie: "pub" | "contenu";
  /** Son budget pub, d'après SA réponse (null sans budget) : ce qu'il a prévu, et le réglage par jour qu'on lui conseille. */
  budgetPub: { prevu: string; parJour: string } | null;
  nomBoutique: string;
  style: (typeof STYLES)[number];
  produit: Produit;
  /** Textes écrits pour sa boutique, s'ils correspondent encore à ses choix. */
  textes?: TextesBoutique;
  /** Visuels générés pour sa boutique (photos, pub), s'ils correspondent encore à ses choix. */
  visuels?: Visuels;
};

/** Ce dont dépendent les visuels de sa boutique : son produit, son style et sa couleur. */
export const cleVisuels = (p: Pick<Profil, "produit" | "style">) =>
  `${p.produit.id === "perso" ? `perso:${p.produit.nom}` : p.produit.id}|${p.style.id}|${p.style.accent}`;

/** Réponse à « Tu as un budget pour la pub ? » → ce qu'il a prévu, et le budget par jour conseillé pour tester un produit. */
const BUDGETS: (Profil["budgetPub"])[] = [
  null,
  { prevu: "moins de 100 €", parJour: "5 € par jour" },
  { prevu: "100 à 300 €", parJour: "10 € par jour" },
  { prevu: "plus de 300 €", parJour: "15 à 20 € par jour" },
];

const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Remplace {prenom} et {heures} dans un texte. */
export function remplir(texte: string, p: Pick<Profil, "prenom" | "heures">) {
  return texte.replaceAll("{prenom}", p.prenom || "Toi").replaceAll("{heures}", p.heures);
}

export function profil(e: EtatParcours): Profil {
  // « Pas encore d'idée » : l'univers choisi avec notre aide (écran « aide »)
  const sansIdee = e.choix.vendre === UNIVERS.aucune && e.choix.aide !== undefined;
  const reponse = sansIdee ? e.choix.aide : e.choix.vendre;
  const niche = nicheDe(reponse);
  const vendre = QUESTIONS.vendre.options[reponse ?? -1];
  const temps = QUESTIONS.temps.options[e.choix.temps ?? -1];
  const base: Profil = {
    prenom: e.prenom.trim(),
    niche,
    nicheLabel: reponse === UNIVERS.aucune || !vendre ? "produit à choisir" : vendre.label,
    heures: temps ? minuscule(temps.label) : "quelques heures",
    voie: e.choix.budget === 0 ? "contenu" : "pub",
    budgetPub: BUDGETS[e.choix.budget ?? 1] ?? null,
    nomBoutique: e.nom.trim() || NOMS[niche][0],
    style: (() => {
      const st = personnaliser(STYLES[e.choix.style ?? 0], e.choix.couleur, e.choix.police);
      const m = e.choix.modele === undefined ? undefined : THEMES[e.choix.modele];
      return m && m.style === (e.choix.style ?? 0) ? { ...st, accueil: m.accueil, entete: m.entete } : st;
    })(),
    produit: e.choix.monProduit === 1 && e.analyse?.produit ? produitPerso(e.analyse.produit) : PRODUITS[niche][e.choix.produit ?? 0],
  };
  const cle = cleTextes(base.nomBoutique, base.produit.id === "perso" ? `perso:${base.produit.nom}` : base.produit.id, base.niche);
  const avecTextes = e.textes && e.textes.cle === cle ? { ...base, textes: e.textes } : base;
  const v = e.visuels;
  if (!v || v.cle !== cleVisuels(base)) return avecTextes;
  // Ses photos générées prennent la place des photos du catalogue (mise en scène, gros plan).
  const photos = { ...(v.images.scene ? { scene: v.images.scene } : {}), ...(v.images.detail ? { detail: v.images.detail } : {}) };
  return { ...avecTextes, visuels: v, produit: { ...base.produit, photos } };
}

/** Écran 10 : « Ce que tu as déjà », trois lignes tirées de ses réponses. */
export function atouts(e: EtatParcours, p: Profil): string[] {
  const lignes: string[] = [];
  lignes.push(
    e.choix.vendre === UNIVERS.aucune || e.choix.vendre === undefined
      ? "Tu es prêt à choisir un produit avec nous"
      : `Tu sais ce que tu veux vendre : ${p.nicheLabel.toLowerCase()}`,
  );
  lignes.push(`Tu as ${p.heures} par semaine`);
  const objectif = e.choix.objectif;
  if (objectif === 1 || objectif === 2) lignes.push("Tu veux une première vente, pas un rêve");
  else if (objectif === 0) lignes.push("Tu veux avancer vite : ta boutique d’abord");
  else if (objectif === 3) lignes.push("Tu veux apprendre en faisant");
  else {
    const exp = e.choix.experience;
    lignes.push(
      exp === 2 ? "Tu as déjà fait des ventes" : exp === 1 ? "Tu as déjà essayé : tu sais ce qui coince" : "Tu pars de zéro, sans mauvaises habitudes",
    );
  }
  return lignes;
}

/** Écran 10 : « Ce qu'on règle pour toi », d'après la question 8. */
export function reglages(e: EtatParcours, p: Profil): { probleme: string; solution: string }[] {
  return (e.multiples.blocages ?? []).map((i) => {
    const o = QUESTIONS.blocages.options[i];
    return { probleme: o.label, solution: remplir(o.solution ?? "", p) };
  });
}

/** Sa réponse à « Pourquoi tu veux te lancer ? », reprise dans le profil (sauf « Autre »). */
export function motivation(e: EtatParcours): string | null {
  const i = e.choix.pourquoi;
  if (i === undefined || i === QUESTIONS.pourquoi.options.length - 1) return null;
  return QUESTIONS.pourquoi.options[i].label;
}
