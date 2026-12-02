// Après le paiement, le navigateur demande : « ma boutique est-elle payée ? »
//   { id, jeton, paiement? } → { statut: "payee" | "brouillon" }
// Si un identifiant de paiement est donné, on le relit chez Whop (sans attendre le webhook),
// et il n'est compté que s'il porte bien ce dossier. Le navigateur ne peut rien affirmer lui-même.

import { rpc, supabasePret } from "@/lib/serveur/supabase";
import { tropGros, verifier } from "@/lib/serveur/protection";
import { confirmerPaiement, dossierDu, lirePaiement, whopPret } from "@/lib/serveur/whop";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const JETON = /^[0-9a-f]{64}$/;
const REGLE = { nom: "paiement", parFenetre: 120, fenetreMs: 60 * 60 * 1000, parJour: 100000 };

const non = (message: string, status = 400) => Response.json({ erreur: message }, { status });

export async function POST(requete: Request) {
  if (!supabasePret() || !whopPret()) return non("Paiement indisponible", 503);
  if (tropGros(requete, 10_000)) return non("Trop gros", 413);
  const refus = verifier(requete, REGLE);
  if (refus) return refus;
  let corps: Record<string, unknown>;
  try {
    corps = await requete.json();
  } catch {
    return non("Requête illisible");
  }
  const { id, jeton, paiement } = corps;
  if (typeof id !== "string" || !UUID.test(id) || typeof jeton !== "string" || !JETON.test(jeton)) return non("Dossier inconnu", 404);

  try {
    let statut = await rpc<string | null>("statut_dossier", { p_id: id, p_jeton: jeton });
    if (!statut) return non("Dossier inconnu", 404);
    if (statut !== "payee" && typeof paiement === "string") {
      const p = await lirePaiement(paiement);
      if (p && dossierDu(p) === id && (await confirmerPaiement(p)) === id) statut = "payee";
    }
    return Response.json({ statut });
  } catch (err) {
    console.error("[paiement]", err instanceof Error ? err.message : err);
    return non("Paiement indisponible", 502);
  }
}
