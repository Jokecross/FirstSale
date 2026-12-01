// Ses réponses du parcours, reprises au bon moment (révélation, suite, offre).
// Le but : qu'il sente qu'on l'a écouté. Jamais de montant, jamais de promesse de vente.

import type { EtatParcours } from "./parcours-store";
import { reglages, type Profil } from "./profil";
import { QUESTIONS } from "./questions";

/** « Pourquoi tu veux te lancer ? » → une phrase pour la révélation (null pour « Autre »). */
const POURQUOI_REVELATION = [
  "Tu voulais un revenu en plus. Tout commence ici.",
  "Tu voulais ne plus dépendre d’un patron. Voilà ta boutique, à ton nom.",
  "Tu voulais être libre de ton temps. Ta boutique avance à ton rythme.",
  "Tu voulais te prouver que tu en es capable. Regarde ce que tu viens de créer.",
];

/** « Pourquoi tu veux te lancer ? » → ce que FirstShop y répond, sur l'offre. */
const POURQUOI_OFFRE = [
  "Ta boutique, ton produit, ton prix : chaque vente est pour toi",
  "Ta boutique est à ton nom, c’est toi qui décides",
  "Tu avances quand tu veux, {heures} par semaine",
  "On te guide jusqu’au bout, tu ne restes jamais bloqué",
];

/** « Qu'est-ce que tu veux avoir dans 30 jours ? » → la fin de « Ton plan pour… ». */
const OBJECTIF = ["ta boutique en ligne", "ta première vente", "tes 10 premières ventes", "apprendre en faisant"];

export function echoRevelation(e: EtatParcours): string | null {
  return POURQUOI_REVELATION[e.choix.pourquoi ?? -1] ?? null;
}

/** « ta première vente », « tes 10 premières ventes »… (par défaut : ta première vente). */
export function objectifDe(e: EtatParcours): string {
  return OBJECTIF[e.choix.objectif ?? 1] ?? OBJECTIF[1];
}

export type Echo = { dit: string; reponse: string };

/** Sur l'offre : ce qu'il nous a dit, et ce que FirstShop y répond. Trois au plus. */
export function echosOffre(e: EtatParcours, p: Profil): Echo[] {
  const liste: Echo[] = [];
  const i = e.choix.pourquoi;
  if (i !== undefined && POURQUOI_OFFRE[i]) {
    liste.push({
      dit: QUESTIONS.pourquoi.options[i].label,
      reponse: POURQUOI_OFFRE[i].replace("{heures}", p.heures),
    });
  }
  for (const r of reglages(e, p)) liste.push({ dit: r.probleme, reponse: r.solution });
  // A déjà essayé sans résultat, sans l'avoir coché dans les blocages
  if (e.choix.experience === 1 && !liste.some((l) => l.dit.startsWith("J’ai essayé"))) {
    liste.push({ dit: "J’ai essayé, sans résultat", reponse: "Cette fois, un coach qui connaît ta boutique te débloque" });
  }
  return liste.slice(0, 3);
}

/** Sur l'écran franchise : ce qu'il a prévu pour la pub (null s'il n'a pas répondu). */
export function budgetDit(e: EtatParcours): string | null {
  const o = QUESTIONS.budget.options[e.choix.budget ?? -1];
  return o ? o.label : null;
}
