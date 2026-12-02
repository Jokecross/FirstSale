// Le fichier d'import Shopify de son produit (CSV), réservé aux boutiques payées.
//   POST { id, jeton } → fichier CSV
// Les photos sont des adresses signées de notre site : Shopify les télécharge pendant l'import.

import { PHOTOS } from "@/lib/catalogue";
import type { EtatParcours } from "@/lib/parcours-store";
import { cleVisuels, profil } from "@/lib/profil";
import { csvProduit } from "@/lib/shopify-produit";
import { rpc, supabasePret } from "@/lib/serveur/supabase";
import { tropGros, verifier } from "@/lib/serveur/protection";
import { signer } from "@/lib/serveur/signature";
import { slug } from "@/lib/catalogue";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const JETON = /^[0-9a-f]{64}$/;
const REGLE = { nom: "shopify-produit", parFenetre: 30, fenetreMs: 60 * 60 * 1000, parJour: 20000 };
const non = (message: string, status = 400) => Response.json({ erreur: message }, { status });

type Lu = { etat: EtatParcours; statut: string; visuels: Record<string, { cle: string; image: string }> };

export async function POST(requete: Request) {
  if (!supabasePret() || !process.env.SUPABASE_SERVEUR_CLE) return non("Indisponible", 503);
  if (tropGros(requete, 10_000)) return non("Trop gros", 413);
  const refus = verifier(requete, REGLE);
  if (refus) return refus;
  let corps: Record<string, unknown>;
  try {
    corps = await requete.json();
  } catch {
    return non("Requête illisible");
  }
  const { id, jeton } = corps;
  if (typeof id !== "string" || !UUID.test(id) || typeof jeton !== "string" || !JETON.test(jeton)) return non("Dossier inconnu", 404);

  try {
    const lu = await rpc<Lu | null>("lire_dossier", { p_id: id, p_jeton: jeton });
    if (!lu) return non("Dossier inconnu", 404);
    if (lu.statut !== "payee") return non("Réservé aux boutiques en ligne", 403);
    const p = profil({ ...lu.etat, visuels: null });
    // Adresse publique du site (Shopify télécharge les photos depuis là).
    const hote = requete.headers.get("x-forwarded-host") ?? requete.headers.get("host") ?? new URL(requete.url).host;
    const origine = `${/^(localhost|127\.|0\.0\.0\.0)/.test(hote) ? "http" : "https"}://${hote}`;
    const signee = (sorte: string) => `${origine}/api/image/${id}/${sorte}-${signer(id, sorte)}.jpg`;
    const cle = cleVisuels(p);
    const generee = (sorte: string) => lu.visuels[sorte] && lu.visuels[sorte].cle === cle;

    const images: string[] = [];
    if (p.produit.id === "perso") {
      if (lu.visuels.produit) images.push(signee("produit"));
    } else if (PHOTOS[p.produit.id]?.includes("clair")) {
      images.push(`${origine}/produits/${p.produit.id}/clair.jpg`);
    }
    if (generee("scene")) images.push(signee("scene"));
    else if (PHOTOS[p.produit.id]?.includes("scene")) images.push(`${origine}/produits/${p.produit.id}/scene.jpg`);
    if (generee("detail")) images.push(signee("detail"));

    return new Response(csvProduit(p, images), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${slug(p.nomBoutique)}-produit-shopify.csv"`,
      },
    });
  } catch (err) {
    console.error("[shopify-produit]", err instanceof Error ? err.message : err);
    return non("Indisponible", 502);
  }
}
