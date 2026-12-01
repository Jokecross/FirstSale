// Notifications d'activité de la page d'accueil (« Léa, Lyon · vient de créer sa première boutique »).
//
// - EVENEMENTS : les vrais événements de vrais clients, avec leur accord pour afficher leur prénom.
//   À brancher sur Supabase (création de boutique, premier produit, première vente).
// - Tant qu'il n'y en a pas, on peut montrer des EXEMPLES : ils s'affichent avec une étiquette
//   « Exemple » sur chaque notification. Ne jamais retirer cette étiquette sur des exemples
//   (CLAUDE.md : aucun faux témoignage, aucun faux chiffre d'utilisateurs).

export type TypeEvenement = "boutique" | "produit" | "vente";

export type Evenement = {
  prenom: string;
  ville?: string;
  type: TypeEvenement;
  /** « à l'instant », « il y a 3 min »… */
  quand: string;
};

/** Vrais événements (vide tant que le compte et la base ne sont pas branchés). */
export const EVENEMENTS: Evenement[] = [];

/** Montrer les exemples quand il n'y a pas encore de vrais événements. Passer à false pour tout masquer. */
export const AFFICHER_EXEMPLES = false;

export const ACTIONS: Record<TypeEvenement, string> = {
  boutique: "vient de créer sa première boutique",
  produit: "vient de créer son premier produit",
  vente: "vient de faire sa première vente",
};

const PRENOMS = [
  "Léa", "Lucas", "Inès", "Hugo", "Chloé", "Nathan", "Manon", "Enzo", "Camille", "Théo",
  "Sarah", "Louis", "Emma", "Yanis", "Jade", "Adam", "Lina", "Rayan", "Zoé", "Mathis",
  "Clara", "Noah", "Lou", "Mohamed", "Alice", "Gabriel", "Anaïs", "Ethan", "Maëlys", "Tom",
  "Yasmine", "Jules", "Eva", "Samy", "Louise", "Axel", "Nora", "Maxime", "Romane", "Kylian",
  "Juliette", "Sofiane", "Margaux", "Baptiste", "Assia", "Paul", "Océane", "Ilyes", "Mélissa", "Bastien",
];

const VILLES = [
  "Paris", "Lyon", "Marseille", "Toulouse", "Lille", "Bordeaux", "Nantes", "Strasbourg", "Rennes", "Montpellier",
  "Nice", "Grenoble", "Dijon", "Angers", "Reims", "Rouen", "Tours", "Metz", "Brest", "Bruxelles",
];

const QUAND = ["à l’instant", "il y a 1 min", "il y a 2 min", "il y a 4 min", "il y a 7 min", "il y a 12 min"];
const TYPES: TypeEvenement[] = ["boutique", "produit", "boutique", "vente", "produit", "boutique"];

/** Exemples : les 50 prénoms, dans un ordre fixe (même rendu côté serveur et navigateur). */
export const EXEMPLES: Evenement[] = PRENOMS.map((prenom, i) => ({
  prenom,
  ville: VILLES[(i * 7) % VILLES.length],
  type: TYPES[(i * 5) % TYPES.length],
  quand: QUAND[(i * 3) % QUAND.length],
}));
