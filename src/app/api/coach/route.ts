// Coach IA (docs/INTERIEUR.md, section 4). Reçoit la conversation et le dossier de l'utilisateur,
// renvoie la réponse de Claude au fil de l'eau (texte brut en streaming).
//
// Sans clé d'API (ANTHROPIC_API_KEY dans .env.local), le coach répond en mode démo.
//
// Maîtrise du coût :
// - on n'envoie que les 20 derniers messages, et seules les 2 dernières captures d'écran ;
// - effort « low » (une conversation de coaching n'a pas besoin d'une réflexion longue) ;
// - réponses courtes demandées dans les instructions, plafond de jetons modéré ;
// - la limite de messages par jour est appliquée dans l'interface (prototype) : à refaire côté
//   serveur, par compte, quand Supabase sera branché.

import Anthropic from "@anthropic-ai/sdk";
import { tropGros, verifier } from "@/lib/serveur/protection";

// Sonnet 5.5 : deux fois moins cher qu'Opus (2 $ / 10 $ par million de jetons), largement suffisant pour coacher.
const MODELE = "claude-sonnet-5-5";
const MESSAGES_MAX = 20;
const IMAGES_MAX = 2;
const TEXTE_MAX = 4000;
const IMAGE_MAX_OCTETS = 5_000_000;

const INSTRUCTIONS = `Tu es le coach de FirstShop. FirstShop aide des débutants (souvent 18-30 ans, étudiants ou salariés) à ouvrir leur première boutique en ligne et à obtenir leur première vente, une étape à la fois.

Ta façon de répondre :
- En français, en tutoyant, avec des phrases courtes et des mots simples. Pas de jargon ; si un terme technique est inévitable, explique-le en quelques mots.
- Une seule action à la fois : la prochaine chose concrète à faire, et comment la faire. Pas de liste de dix conseils.
- Court : en général 2 à 6 phrases. Une petite liste numérotée seulement pour un pas-à-pas.
- Si tu as besoin de voir quelque chose pour l'aider (son écran, sa page, sa vidéo), demande-lui une capture d'écran.
- Appuie-toi sur son dossier ci-dessous : il ne doit rien avoir à réexpliquer.
- Encourage sans flatter. S'il bloque, dédramatise et ramène-le à une petite action faisable aujourd'hui.

Ce que tu ne fais jamais :
- Promettre un revenu, estimer des gains ou un nombre de ventes, même si on te le demande. Tu peux expliquer ce qui aide à vendre, pas prédire le résultat.
- Inventer des chiffres, des témoignages ou des résultats d'autres utilisateurs.
- Conseiller de fausses promotions, de faux comptes à rebours, de faux avis ou toute pratique trompeuse envers ses clients.
- Sortir de ton rôle : si on te parle d'autre chose que sa boutique et ses ventes, ramène gentiment la conversation à son projet.`;

type MessageEntrant = { role: "user" | "assistant"; texte: string; image?: string };

function valider(corps: unknown): { messages: MessageEntrant[]; dossier: string } | null {
  if (!corps || typeof corps !== "object") return null;
  const { messages, dossier } = corps as { messages?: unknown; dossier?: unknown };
  if (!Array.isArray(messages) || typeof dossier !== "string" || messages.length === 0) return null;
  const propres: MessageEntrant[] = [];
  for (const m of messages.slice(-MESSAGES_MAX)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.texte !== "string") return null;
    const image =
      typeof m.image === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(m.image) && m.image.length < IMAGE_MAX_OCTETS
        ? m.image
        : undefined;
    propres.push({ role: m.role, texte: m.texte.slice(0, TEXTE_MAX), image });
  }
  // La conversation envoyée à l'API doit commencer par un message de l'utilisateur.
  while (propres.length && propres[0].role !== "user") propres.shift();
  if (!propres.length || propres[propres.length - 1].role !== "user") return null;
  return { messages: propres, dossier: dossier.slice(0, 4000) };
}

/** Conversation au format de l'API ; seules les dernières captures d'écran sont renvoyées. */
function versApi(messages: MessageEntrant[]): Anthropic.Beta.BetaMessageParam[] {
  let imagesRestantes = IMAGES_MAX;
  const avecImage = new Set<number>();
  for (let i = messages.length - 1; i >= 0 && imagesRestantes > 0; i--) {
    if (messages[i].image) {
      avecImage.add(i);
      imagesRestantes--;
    }
  }
  return messages.map((m, i) => {
    if (m.role === "assistant") return { role: "assistant", content: m.texte || "…" };
    const contenu: Anthropic.Beta.BetaContentBlockParam[] = [];
    if (m.image && avecImage.has(i)) {
      const [entete, donnees] = m.image.split(",");
      const type = entete.slice(5, entete.indexOf(";")) as "image/jpeg" | "image/png" | "image/webp";
      contenu.push({ type: "image", source: { type: "base64", media_type: type, data: donnees } });
    } else if (m.image) {
      contenu.push({ type: "text", text: "[Capture d'écran envoyée plus tôt dans la conversation]" });
    }
    contenu.push({ type: "text", text: m.texte || "Voici une capture d'écran." });
    return { role: "user", content: contenu };
  });
}

/** Réponse de démonstration, quand aucune clé d'API n'est configurée. */
function reponseDemo(dossier: string, question: string): string {
  const etape = /Étape du jour : (.+)/.exec(dossier)?.[1] ?? "ton étape du jour";
  const bloque = /Je suis bloqué » sur l'étape : (.+?)\./.exec(dossier)?.[1];
  return [
    "(Mode démo : le coach IA n'est pas encore branché. Voici le genre de réponse qu'il donnera.)",
    "",
    bloque
      ? `Pas de panique, on règle « ${bloque} » ensemble.`
      : `Bonne question. On reste concentré sur « ${etape} ».`,
    question.length > 3
      ? "Commence par la plus petite action possible : fais juste la première case de ta liste, maintenant, en 5 minutes. Si ça coince, envoie-moi une capture d'écran de ce que tu vois et je te dis exactement quoi faire ensuite."
      : "Dis-moi ce qui te bloque, ou envoie-moi une capture d'écran.",
  ].join("\n");
}

function fluxTexte(produire: (envoyer: (t: string) => void) => Promise<void>): Response {
  const encodeur = new TextEncoder();
  const flux = new ReadableStream<Uint8Array>({
    async start(controleur) {
      try {
        await produire((t) => controleur.enqueue(encodeur.encode(t)));
      } catch (erreur) {
        controleur.enqueue(encodeur.encode(`\n\n${messageErreur(erreur)}`));
      } finally {
        controleur.close();
      }
    },
  });
  return new Response(flux, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

function messageErreur(erreur: unknown): string {
  if (erreur instanceof Anthropic.RateLimitError) return "Le coach reçoit beaucoup de questions en ce moment. Réessaie dans une minute.";
  if (erreur instanceof Anthropic.AuthenticationError) return "Le coach n'est pas bien configuré (clé d'API refusée).";
  if (erreur instanceof Anthropic.BadRequestError) return "Je n'ai pas pu lire ce message. Essaie de le reformuler, ou envoie une autre capture.";
  if (erreur instanceof Anthropic.APIError) return "Le coach est momentanément indisponible. Réessaie dans un instant.";
  return "La connexion a été coupée. Réessaie dans un instant.";
}

export async function POST(requete: Request) {
  // 15 messages par jour et par connexion (10 + 3 de grâce, un peu de marge pour les connexions partagées).
  const refus = verifier(requete, { nom: "coach", parFenetre: 15, fenetreMs: 86_400_000, parJour: 3000 });
  if (refus) return refus;
  if (tropGros(requete, 4_400_000)) return new Response("Message trop lourd", { status: 413 });
  let corps: unknown;
  try {
    corps = await requete.json();
  } catch {
    return new Response("Requête invalide", { status: 400 });
  }
  const entree = valider(corps);
  if (!entree) return new Response("Requête invalide", { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    const texte = reponseDemo(entree.dossier, entree.messages[entree.messages.length - 1].texte);
    return fluxTexte(async (envoyer) => {
      for (const mot of texte.split(/(\s+)/)) {
        envoyer(mot);
        await new Promise((r) => setTimeout(r, 18));
      }
    });
  }

  const client = new Anthropic();
  return fluxTexte(async (envoyer) => {
    const flux = client.beta.messages.stream({
      model: MODELE,
      max_tokens: 4000,
      output_config: { effort: "low" },
      // Si un filtre de sécurité refuse à tort, l'API reprend avec un modèle de secours.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      // Le début de la conversation est mis en cache d'un message à l'autre.
      cache_control: { type: "ephemeral" },
      system: [
        { type: "text", text: INSTRUCTIONS },
        { type: "text", text: `Dossier de l'utilisateur :\n${entree.dossier}` },
      ],
      messages: versApi(entree.messages),
    });
    flux.on("text", (delta) => envoyer(delta));
    const final = await flux.finalMessage();
    if (final.stop_reason === "refusal") {
      envoyer("Je ne peux pas t'aider sur ce point. Parlons de ta boutique : qu'est-ce qui te bloque aujourd'hui ?");
    } else if (final.stop_reason === "max_tokens") {
      envoyer("…\n\n(Réponse coupée : demande-moi la suite.)");
    }
  });
}
