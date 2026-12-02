// Une photo de sa boutique, servie à Shopify pendant l'import du produit.
// Adresse : /api/image/{dossier}/{sorte}-{signature}.jpg — sans la bonne signature, rien n'est servi.

import { rpc, supabasePret } from "@/lib/serveur/supabase";
import { signatureOk } from "@/lib/serveur/signature";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const FICHIER = /^(scene|detail|vertical|produit)-([A-Za-z0-9_-]{32})\.jpg$/;
const DATA = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

export async function GET(_requete: Request, { params }: { params: Promise<{ id: string; fichier: string }> }) {
  const { id, fichier } = await params;
  const m = FICHIER.exec(fichier);
  if (!supabasePret() || !UUID.test(id) || !m || !signatureOk(id, m[1], m[2])) return new Response("Introuvable", { status: 404 });
  try {
    const image = await rpc<string | null>("lire_visuel_serveur", { p_cle: process.env.SUPABASE_SERVEUR_CLE, p_id: id, p_sorte: m[1] });
    const d = image ? DATA.exec(image) : null;
    if (!d) return new Response("Introuvable", { status: 404 });
    return new Response(Buffer.from(d[2], "base64"), {
      headers: { "Content-Type": d[1], "Cache-Control": "public, max-age=86400" },
    });
  } catch (err) {
    console.error("[image]", err instanceof Error ? err.message : err);
    return new Response("Indisponible", { status: 502 });
  }
}
