// L'état du parcours sans ce qui est lourd (images en data URL), pour la sauvegarde.
// Les images vont à part (table « visuels ») : voir lib/sauvegarde.ts et app/api/dossier.

export function etatLeger(etat: unknown): Record<string, unknown> | null {
  if (!etat || typeof etat !== "object" || Array.isArray(etat)) return null;
  const e = { ...(etat as Record<string, unknown>) };
  delete e.visuels;
  // La capture d'écran collée sur l'accueil n'est pas gardée (seulement ce qu'on en a compris).
  if (e.entree && typeof e.entree === "object") e.entree = { ...(e.entree as object), image: undefined };
  const a = e.analyse as { produit?: { photo?: unknown } } | null | undefined;
  if (a?.produit && typeof a.produit.photo === "string" && a.produit.photo.startsWith("data:")) {
    e.analyse = { ...a, produit: { ...a.produit, photo: undefined } };
  }
  const texte = JSON.stringify(e);
  return texte.length < 250000 ? JSON.parse(texte) : null;
}
