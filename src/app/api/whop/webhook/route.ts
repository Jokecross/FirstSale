// Les événements envoyés par Whop (paiements et adhésions), signés avec WHOP_WEBHOOK_SECRET.
// Une signature fausse est refusée. Même signé, le paiement est relu chez Whop avant d'être compté.

import { unwrapWebhook } from "@whop/sdk/helpers";
import { confirmerPaiement, lirePaiement, majAdhesion, whopPret } from "@/lib/serveur/whop";

type Evenement = { type?: string; data?: { id?: string } };

export async function POST(requete: Request) {
  if (!whopPret() || !process.env.WHOP_WEBHOOK_SECRET) return new Response("Indisponible", { status: 503 });
  const brut = await requete.text();
  if (brut.length > 1_000_000) return new Response("Trop gros", { status: 413 });

  let evenement: Evenement;
  try {
    evenement = unwrapWebhook<Evenement>(brut, {
      headers: Object.fromEntries(requete.headers),
      key: process.env.WHOP_WEBHOOK_SECRET,
    });
  } catch {
    return new Response("Signature invalide", { status: 401 });
  }

  const id = evenement.data?.id ?? "";
  try {
    switch (evenement.type) {
      case "payment.succeeded": {
        const paiement = await lirePaiement(id);
        const dossier = paiement ? await confirmerPaiement(paiement) : null;
        if (paiement && !dossier) console.warn("[whop] paiement sans dossier FirstShop", paiement.id);
        break;
      }
      case "membership.activated":
      case "membership.went_valid":
        await majAdhesion(id, true);
        break;
      case "membership.deactivated":
      case "membership.went_invalid":
        await majAdhesion(id, false);
        break;
    }
  } catch (err) {
    // Whop réessaie si on ne répond pas 2xx : utile si la base ou l'API ont eu un raté.
    console.error("[whop]", evenement.type, err instanceof Error ? err.message : err);
    return new Response("Erreur", { status: 500 });
  }
  return new Response("OK");
}
