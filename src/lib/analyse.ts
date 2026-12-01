// Ce que le visiteur colle dans la zone de l'accueil, et ce que FirstShop en comprend.
// Partagé entre le navigateur (parcours) et le serveur (/api/analyse).

import type { Niche } from "./catalogue";

/** Ce qu'il a donné : du texte (idée, description, script, lien) et/ou une capture d'écran. */
export type Entree = {
  texte: string;
  /** Capture d'écran réduite (data URL JPEG), si fournie. */
  image?: string;
};

/** Le produit lu dans sa capture ou son lien. Aucun chiffre inventé : prixAchat absent s'il n'est pas lisible. */
export type ProduitLu = {
  nom: string;
  description: string;
  benefices: [string, string, string];
  option: { label: string; valeurs: string[] } | null;
  /** Prix d'achat chez le fournisseur, en euros, s'il est lisible. */
  prixAchat: number | null;
  /** Lien fournisseur, s'il a été collé. */
  lien: string | null;
  /** Photo du produit : image du lien, ou zone de la capture recadrée (data URL). */
  photo: string | null;
};

export type Analyse = {
  /** produit : un produit précis ; idee : une envie, une catégorie ; vide : rien d'exploitable. */
  type: "produit" | "idee" | "vide";
  univers: Niche;
  /** Ce qu'on lui dit, en une phrase. */
  resume: string;
  produit: ProduitLu | null;
};

/** Le premier lien http(s) trouvé dans un texte. */
export function lienDans(texte: string): string | null {
  const m = texte.match(/https?:\/\/[^\s<>"']+/i);
  return m ? m[0].replace(/[),.;!?]+$/, "") : null;
}

/** Ce qu'on détecte tout de suite, dans le navigateur, pour l'afficher sous la zone. */
export function detecter(e: Entree): "capture" | "lien" | "texte" | "vide" {
  if (e.image) return "capture";
  if (lienDans(e.texte)) return "lien";
  return e.texte.trim() ? "texte" : "vide";
}
