// Les questions du parcours (écrans 1 à 8). Textes exacts : docs/PARCOURS.md et docs/ONBOARDING-COMPLET.md.
// {prenom} et {heures} sont remplacés à l'affichage.

import {
  Clapperboard, Clock11, Clock2, Clock5, Clock8, Coins, Compass, DoorOpen, Dumbbell, Ellipsis,
  GraduationCap, Headphones, Hourglass, Lightbulb, Megaphone, Mountain, PiggyBank, Repeat,
  RotateCcw, Shirt, ShoppingBag, Sofa, Sparkles, Sprout, Store, Sun, TrendingUp, Wallet,
  type LucideIcon,
} from "lucide-react";

export type Option = {
  label: string;
  /** Message d'encouragement affiché sous les réponses quand celle-ci est choisie. */
  message?: string;
  /** Question 8 : ce qu'on affichera dans son profil (écran 10). */
  solution?: string;
  icone: LucideIcon;
};

export type QuestionChoix = {
  type: "choix" | "multiple";
  titre: string;
  aide: string;
  colonnes: 1 | 2;
  options: Option[];
};

export const QUESTIONS = {
  vendre: {
    type: "choix",
    titre: "Qu’est-ce que tu veux vendre ?",
    aide: "Choisis ce qui t’attire le plus. Tu pourras changer ensuite.",
    colonnes: 2,
    options: [
      { label: "Mode", icone: Shirt },
      { label: "Sport", icone: Dumbbell },
      { label: "Maison et déco", icone: Sofa },
      { label: "Beauté", icone: Sparkles },
      { label: "Tech et accessoires", icone: Headphones },
      {
        label: "Pas encore d’idée",
        message: "Aucun souci : à la fin des questions, on t’aide à choisir, d’après la saison et tes réponses.",
        icone: Lightbulb,
      },
    ],
  },
  experience: {
    type: "choix",
    titre: "Tu as déjà vendu en ligne ?",
    aide: "Aucune mauvaise réponse, ça sert à régler ton point de départ.",
    colonnes: 1,
    options: [
      { label: "Jamais", message: "Parfait, on part de zéro et on avance une étape à la fois.", icone: Sprout },
      { label: "J’ai essayé, sans résultat", message: "On reprendra ce qui a bloqué la dernière fois.", icone: RotateCcw },
      { label: "Oui, j’ai déjà fait des ventes", message: "On ira plus vite sur les bases.", icone: TrendingUp },
    ],
  },
  budget: {
    type: "choix",
    titre: "Tu as un budget pour la pub ?",
    aide: "Avec ou sans budget, tu auras un parcours fait pour toi.",
    colonnes: 2,
    options: [
      { label: "0\u00a0€", message: "Ton parcours passera par le contenu gratuit sur TikTok et Instagram.", icone: Clapperboard },
      { label: "Moins de 100\u00a0€", message: "De quoi tester un premier produit en publicité.", icone: Coins },
      { label: "100 à 300\u00a0€", message: "De quoi tester plusieurs produits en publicité.", icone: Wallet },
      { label: "Plus de 300\u00a0€", message: "De quoi tester sérieusement en publicité.", icone: Megaphone },
    ],
  },
  temps: {
    type: "choix",
    titre: "Combien de temps tu peux y passer par semaine ?",
    aide: "On adapte la taille des étapes à ton rythme.",
    colonnes: 2,
    options: [
      { label: "Moins de 5\u00a0h", message: "Ton parcours sera découpé en petites étapes de 20 minutes.", icone: Clock2 },
      { label: "5 à 10\u00a0h", icone: Clock5 },
      { label: "10 à 20\u00a0h", icone: Clock8 },
      { label: "Plus de 20\u00a0h", icone: Clock11 },
    ],
  },
  objectif: {
    type: "choix",
    titre: "{prenom}, qu’est-ce que tu veux avoir dans 30 jours ?",
    aide: "Choisis un objectif. On construit ton parcours pour l’atteindre.",
    colonnes: 1,
    options: [
      { label: "Ma boutique en ligne", message: "C’est fait dès aujourd’hui. On visera ta première vente ensuite.", icone: Store },
      { label: "Ma première vente", message: "C’est exactement ce pour quoi FirstShop existe.", icone: ShoppingBag },
      { label: "Mes 10 premières ventes", message: "Ambitieux et faisable : on commence par la première.", icone: TrendingUp },
      { label: "Je veux surtout apprendre", message: "Tu apprendras en faisant, une étape à la fois.", icone: GraduationCap },
    ],
  },
  revenu: {
    type: "choix",
    titre: "À terme, tu aimerais gagner combien par mois ?",
    aide: "Juste pour connaître ton cap. On ne promet aucun montant.",
    colonnes: 1,
    options: [
      { label: "Quelques centaines d’euros", message: "Un vrai coup de pouce : une boutique qui vend régulièrement peut suffire.", icone: PiggyBank },
      { label: "Entre 500 et 1 500 €", message: "Un vrai complément. On construit d’abord une base solide : ta première vente.", icone: Wallet },
      { label: "Entre 1 500 et 3 000 €", message: "Un vrai revenu, ça se construit étape par étape. On commence par ta première vente.", icone: Coins },
      { label: "Plus de 3 000 €", message: "Ça se construit dans la durée. Première étape : prouver que ton produit se vend.", icone: TrendingUp },
      { label: "Je veux surtout essayer", message: "Parfait pour commencer sans pression, une étape à la fois.", icone: Compass },
    ],
  },
  pourquoi: {
    type: "choix",
    titre: "Pourquoi tu veux te lancer ?",
    aide: "Il n’y a pas de bonne réponse, c’est pour te parler de ce qui compte pour toi.",
    colonnes: 1,
    options: [
      { label: "Un revenu en plus", icone: Coins },
      { label: "Ne plus dépendre d’un patron", icone: DoorOpen },
      { label: "Être libre de mon temps", icone: Sun },
      { label: "Me prouver que j’en suis capable", icone: Mountain },
      { label: "Autre", icone: Ellipsis },
    ],
  },
  blocages: {
    type: "multiple",
    titre: "Qu’est-ce qui t’a retenu jusqu’ici ?",
    aide: "Plusieurs réponses possibles.",
    colonnes: 1,
    options: [
      { label: "Je ne sais pas par où commencer", solution: "Un parcours qui te dit quoi faire chaque jour", icone: Compass },
      {
        label: "J’ai peur de perdre de l’argent",
        solution: "On te dit avant de commencer ce qu’il faut prévoir, et rien de plus",
        icone: PiggyBank,
      },
      { label: "Je n’ai pas le temps", solution: "Des étapes courtes, adaptées à tes {heures} par semaine", icone: Hourglass },
      { label: "J’ai essayé seul et j’ai abandonné", solution: "Un coach qui te débloque dès que tu coinces", icone: Repeat },
      { label: "Je n’ai pas d’idée de produit", solution: "Des produits proposés pour toi, tu choisis", icone: Lightbulb },
    ],
  },
} satisfies Record<string, QuestionChoix>;

export type IdQuestion = keyof typeof QUESTIONS;

export const PRENOM = {
  titre: "Au fait, comment tu t’appelles ?",
  aide: "Pour personnaliser ton parcours.",
};

/** Index des réponses de la question 1. */
export const UNIVERS = { mode: 0, sport: 1, maison: 2, beaute: 3, tech: 4, aucune: 5 } as const;

const sansAccents = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’`]/g, "'");

// Mots-clés pour retrouver l'univers dans ce que le visiteur a écrit.
// À égalité, le premier de la liste l'emporte.
const MOTS: [number, RegExp][] = [
  [UNIVERS.aucune, /pas (encore )?d'?idee|aucune idee|sais pas|je ne sais|aide[- ]moi|propose[- ]moi/],
  [UNIVERS.beaute, /beaute|\bsoins?\b|maquillage|cosmeti|parfum|skincare|ongle|cheveu|coiffure|cils|bien-etre/],
  [UNIVERS.sport, /sport|fitness|muscu|gym|yoga|running|course a pied|velo|foot|basket|tennis|boxe|randonnee|outdoor/],
  [UNIVERS.maison, /maison|deco|meuble|cuisine|appartement|salon|chambre|jardin|bougie|commode|rangement|luminaire|lampe|linge/],
  [UNIVERS.tech, /tech|telephone|smartphone|iphone|coque|chargeur|ecouteur|casque|gadget|informatique|gaming|jeux? video|montre connectee|high-tech/],
  [UNIVERS.mode, /\bmode\b|vetement|habit|t-shirt|tee-shirt|sweat|hoodie|robe|chaussure|basket|sneaker|bijou|\bsacs?\b|streetwear|lunette|casquette/],
];

/** Devine la réponse de la question 1 à partir du texte de la page d'accueil :
 *  l'univers qui a le plus de mots-clés l'emporte (« bougies parfumées pour mon salon » → Maison). */
export function devinerUnivers(texte: string): number | undefined {
  const t = sansAccents(texte);
  if (!t.trim()) return undefined;
  let meilleur: number | undefined;
  let max = 0;
  for (const [index, motif] of MOTS) {
    const n = t.match(new RegExp(motif.source, "g"))?.length ?? 0;
    // « Pas d'idée » l'emporte dès qu'il apparaît.
    if (index === UNIVERS.aucune && n > 0) return index;
    if (n > max) {
      max = n;
      meilleur = index;
    }
  }
  return meilleur;
}
