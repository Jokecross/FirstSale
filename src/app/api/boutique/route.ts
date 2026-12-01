// Écrit les textes de la boutique d'un visiteur (avant le paiement) : accroche, sous-titre, description,
// points forts, questions et « à propos », à partir de son nom, de son produit, de son univers et de son style.
// Réponse : le JSON, envoyé au fil de l'eau (l'écran « creation » l'affiche comme du code pendant qu'il s'écrit).
//
// Coût : modèle léger (Haiku 5.5), environ 0,1 centime par boutique. Limite par visiteur (prototype : en mémoire ;
// à refaire côté base avec les comptes). La clé reste côté serveur (.env.local), jamais envoyée au navigateur.

import Anthropic from "@anthropic-ai/sdk";
import { FICHES, NICHES, STYLES, TOUS_LES_PRODUITS, type IdProduit, type Niche } from "@/lib/catalogue";

const MODELE = "claude-haiku-5-5";
const LIMITE_PAR_HEURE = 8;
const appels = new Map<string, number[]>();

const TON: Record<string, string> = {
  epure: "sobre, net et rassurant",
  colore: "joyeux, vif et chaleureux",
  luxe: "élégant, raffiné et posé",
};
const UNIVERS: Record<Niche, string> = {
  mode: "mode", sport: "sport", maison: "maison et décoration", beaute: "beauté et soin", tech: "tech et accessoires", aucune: "trouvailles du quotidien",
};

const INSTRUCTIONS = `Tu écris les textes de la boutique en ligne d'un débutant, pour des clients français.
Réponds UNIQUEMENT avec un objet JSON valide, indenté avec 2 espaces, sans aucun texte avant ou après, avec exactement ces clés :
- "accroche" : le grand titre de la page d'accueil, 42 caractères maximum, sans point final.
- "sousTitre" : une phrase sous le titre, 90 caractères maximum.
- "description" : la description du produit, 2 phrases, 240 caractères maximum.
- "benefices" : 3 points forts du produit, 30 caractères maximum chacun.
- "faq" : 2 questions de clients sur le produit lui-même (utilisation, entretien, usage), chacune {"q": "...", "r": "..."}, réponse de 160 caractères maximum.
- "aPropos" : 2 phrases sur la boutique et ce qu'elle propose, 200 caractères maximum.

Règles :
- Français naturel, phrases courtes. Tutoie toujours le client (« tu », « ton », « ta ») : jamais « vous ».
- Le ton suit le style de la boutique.
- N'utilise QUE les faits donnés sur le produit. N'invente jamais : avis, nombre de ventes, délais de livraison, prix, promotion, stock limité, label, certification, origine (« fabriqué en France »…), matériau non cité, effet sur la santé ou la peau.
- Pas d'émoji, pas de majuscules partout, pas de point d'exclamation en série.`;

function limiter(ip: string) {
  const maintenant = Date.now();
  const recents = (appels.get(ip) ?? []).filter((t) => maintenant - t < 3_600_000);
  if (recents.length >= LIMITE_PAR_HEURE) return false;
  appels.set(ip, [...recents, maintenant]);
  return true;
}

type Entree = { nom: string; niche: Niche; produit: IdProduit; style: string };

function valider(corps: unknown): Entree | null {
  if (!corps || typeof corps !== "object") return null;
  const c = corps as Record<string, unknown>;
  const nom = typeof c.nom === "string" ? c.nom.trim().slice(0, 32) : "";
  if (!nom) return null;
  if (!NICHES.includes(c.niche as Niche)) return null;
  if (!TOUS_LES_PRODUITS.some((p) => p.id === c.produit)) return null;
  if (!STYLES.some((s) => s.id === c.style)) return null;
  return { nom, niche: c.niche as Niche, produit: c.produit as IdProduit, style: c.style as string };
}

export async function POST(requete: Request) {
  let corps: unknown;
  try {
    corps = await requete.json();
  } catch {
    return new Response("Requête invalide", { status: 400 });
  }
  const e = valider(corps);
  if (!e) return new Response("Requête invalide", { status: 400 });
  if (!process.env.ANTHROPIC_API_KEY) return new Response("Indisponible", { status: 503 });

  const ip = requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!limiter(ip)) return new Response("Trop de boutiques créées pour l'instant, réessaie dans une heure.", { status: 429 });

  const produit = TOUS_LES_PRODUITS.find((p) => p.id === e.produit)!;
  const fiche = FICHES[e.produit];
  const faits = [
    `Nom de la boutique : ${e.nom}`,
    `Univers : ${UNIVERS[e.niche]}`,
    `Style de la boutique : ${TON[e.style]}`,
    `Produit : ${produit.nom}`,
    `Faits sur le produit : ${fiche.benefices.join(" ; ")}. ${fiche.description} ${produit.pourquoi}`,
    `Choix proposés : ${fiche.option.label.toLowerCase()} (${fiche.option.valeurs.map((v) => v.nom).join(", ")})`,
  ].join("\n");

  const client = new Anthropic();
  const encodeur = new TextEncoder();
  const flux = new ReadableStream<Uint8Array>({
    async start(controleur) {
      try {
        const reponse = client.messages.stream({
          model: MODELE,
          // La réflexion compte dans max_tokens : effort bas (tâche simple) et de la marge pour le texte.
          max_tokens: 3000,
          output_config: { effort: "low" },
          system: INSTRUCTIONS,
          messages: [{ role: "user", content: faits }],
        });
        reponse.on("text", (t) => controleur.enqueue(encodeur.encode(t)));
        const fin = await reponse.finalMessage();
        if (fin.stop_reason !== "end_turn") controleur.enqueue(encodeur.encode("\n#ERREUR"));
      } catch {
        controleur.enqueue(encodeur.encode("\n#ERREUR"));
      } finally {
        controleur.close();
      }
    },
  });
  return new Response(flux, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
