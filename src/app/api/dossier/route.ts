// La boutique du visiteur, sauvegardée dans Supabase dès l'écran « compte ».
// Une seule route, en POST (le jeton ne passe jamais dans une adresse) :
//   creer  { email, etat }                → { id, jeton }
//   sauver { id, jeton, etat }            → { ok }
//   visuel { id, jeton, sorte, cle, image } → { ok }
//   lire   { id, jeton }                  → { etat, statut, visuels }

import { rpc, supabasePret } from "@/lib/serveur/supabase";
import { tropGros, verifier } from "@/lib/serveur/protection";
import { etatLeger } from "@/lib/etat-leger";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const JETON = /^[0-9a-f]{64}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SORTES = new Set(["scene", "detail", "vertical", "produit"]);
const IMAGE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const REGLES = {
  creer: { nom: "dossier-creer", parFenetre: 6, fenetreMs: 60 * 60 * 1000, parJour: 5000 },
  sauver: { nom: "dossier-sauver", parFenetre: 400, fenetreMs: 60 * 60 * 1000, parJour: 200000 },
  visuel: { nom: "dossier-visuel", parFenetre: 40, fenetreMs: 60 * 60 * 1000, parJour: 30000 },
  lire: { nom: "dossier-lire", parFenetre: 60, fenetreMs: 60 * 60 * 1000, parJour: 50000 },
} as const;

const non = (message: string, status = 400) => Response.json({ erreur: message }, { status });

export async function POST(requete: Request) {
  if (!supabasePret()) return non("Sauvegarde indisponible", 503);
  if (tropGros(requete, 3_000_000)) return non("Trop gros", 413);
  let corps: Record<string, unknown>;
  try {
    corps = await requete.json();
  } catch {
    return non("Requête illisible");
  }
  const action = corps.action;
  if (action !== "creer" && action !== "sauver" && action !== "visuel" && action !== "lire") return non("Action inconnue");
  const refus = verifier(requete, REGLES[action]);
  if (refus) return refus;

  try {
    if (action === "creer") {
      const email = typeof corps.email === "string" ? corps.email.trim() : "";
      const etat = etatLeger(corps.etat);
      if (!EMAIL.test(email) || email.length > 254) return non("E-mail invalide");
      if (!etat) return non("État invalide");
      const [ligne] = await rpc<{ id: string; jeton: string }[]>("creer_dossier", { p_email: email, p_etat: etat });
      return Response.json({ id: ligne.id, jeton: ligne.jeton });
    }

    const id = corps.id, jeton = corps.jeton;
    if (typeof id !== "string" || !UUID.test(id) || typeof jeton !== "string" || !JETON.test(jeton)) return non("Dossier inconnu", 404);

    if (action === "sauver") {
      const etat = etatLeger(corps.etat);
      if (!etat) return non("État invalide");
      const ok = await rpc<boolean>("sauver_dossier", { p_id: id, p_jeton: jeton, p_etat: etat });
      return ok ? Response.json({ ok }) : non("Dossier inconnu", 404);
    }

    if (action === "visuel") {
      const { sorte, cle, image } = corps;
      if (typeof sorte !== "string" || !SORTES.has(sorte)) return non("Sorte inconnue");
      if (typeof cle !== "string" || cle.length > 280) return non("Clé invalide");
      if (typeof image !== "string" || image.length > 1_900_000 || !IMAGE.test(image)) return non("Image invalide");
      const ok = await rpc<boolean>("sauver_visuel", { p_id: id, p_jeton: jeton, p_sorte: sorte, p_cle: cle, p_image: image });
      return ok ? Response.json({ ok }) : non("Dossier inconnu", 404);
    }

    const dossier = await rpc<unknown>("lire_dossier", { p_id: id, p_jeton: jeton });
    return dossier ? Response.json(dossier) : non("Dossier inconnu", 404);
  } catch (err) {
    console.error("[dossier]", action, err instanceof Error ? err.message : err);
    return non("Sauvegarde indisponible", 502);
  }
}
