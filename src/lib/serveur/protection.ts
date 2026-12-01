// Protection des routes qui coûtent de l'argent (/api/coach, /api/boutique).
//
// 1. Même origine : on refuse les appels qui ne viennent pas de notre site (un autre site ne peut pas
//    utiliser notre clé à travers le navigateur de ses visiteurs).
// 2. Limite par adresse IP et par fenêtre de temps.
// 3. Plafond global par instance et par jour : même si quelqu'un contourne la limite par IP, la dépense reste bornée.
//
// Prototype : les compteurs sont en mémoire, donc par instance du serveur. À remplacer par un compteur partagé
// (base de données) avec les comptes. Le vrai filet de sécurité reste le plafond de dépense sur console.anthropic.com.

const compteurs = new Map<string, number[]>();
const jour = { date: "", n: 0 };

export function adresseIp(requete: Request) {
  return requete.headers.get("x-real-ip") || requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
}

/** L'appel vient-il de notre site ? (en-tête Origin, ou à défaut Sec-Fetch-Site). */
export function memeOrigine(requete: Request) {
  const origine = requete.headers.get("origin");
  const hote = requete.headers.get("x-forwarded-host") || requete.headers.get("host");
  if (origine && hote) {
    try {
      return new URL(origine).host === hote;
    } catch {
      return false;
    }
  }
  return requete.headers.get("sec-fetch-site") === "same-origin";
}

/** Vrai si l'appel est autorisé ; sinon, une réponse d'erreur à renvoyer. */
export function verifier(
  requete: Request,
  regle: { nom: string; parFenetre: number; fenetreMs: number; parJour: number },
): Response | null {
  if (!memeOrigine(requete)) return new Response("Interdit", { status: 403 });

  const aujourdhui = new Date().toISOString().slice(0, 10);
  if (jour.date !== aujourdhui) {
    jour.date = aujourdhui;
    jour.n = 0;
    compteurs.clear();
  }
  if (jour.n >= regle.parJour) return new Response("Service saturé, réessaie plus tard.", { status: 429 });

  const cle = `${regle.nom}:${adresseIp(requete)}`;
  const maintenant = Date.now();
  const recents = (compteurs.get(cle) ?? []).filter((t) => maintenant - t < regle.fenetreMs);
  if (recents.length >= regle.parFenetre) return new Response("Trop de demandes, réessaie un peu plus tard.", { status: 429 });
  compteurs.set(cle, [...recents, maintenant]);
  jour.n++;
  return null;
}

/** Corps de requête trop gros (au-delà de la limite de Vercel, 4,5 Mo) : refusé avant lecture. */
export function tropGros(requete: Request, maxOctets: number) {
  const taille = Number(requete.headers.get("content-length") ?? "0");
  return taille > maxOctets;
}
