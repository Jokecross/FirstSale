// Les visuels de SA boutique, générés avant le paiement à partir de la photo studio de son produit :
// - « scene »    : son produit mis en scène dans l'ambiance de sa boutique (carré) ;
// - « detail »   : un gros plan de son produit (carré) ;
// - « vertical » : son produit en situation, au format story (9:16), pour sa première pub ou la miniature de sa première vidéo.
// Le texte de la pub n'est jamais dans l'image : il est posé par-dessus en HTML (l'IA écrit mal le texte).
//
// Coût : environ 0,02 $ par image, 3 par boutique. Protections : même origine, 9 par heure et par visiteur
// (3 boutiques), plafond par jour, image d'entrée limitée en taille et en format.

import { IMAGE_ENTREE, retoucher } from "@/lib/serveur/kie";
import { tropGros, verifier } from "@/lib/serveur/protection";

const IMAGE_MAX = 2_400_000;
const SORTES = ["scene", "detail", "vertical"] as const;
type Sorte = (typeof SORTES)[number];

const AMBIANCES: Record<string, string> = {
  epure: "a bright, minimal and airy interior, light wood and white surfaces, soft natural daylight",
  colore: "a cheerful, colorful set with playful pastel props and bold color blocks, bright even light",
  luxe: "an elegant premium setting, warm low light, marble or dark wood surfaces, refined and calm",
};

const GARDE =
  "Keep the product strictly identical to the reference: same shape, proportions, colors, materials and details. No text, no letters, no logo, no watermark anywhere in the image. No visible face.";

function consigne(sorte: Sorte, nom: string, ambiance: string, couleur: string) {
  const produit = `this exact product${nom ? ` (${nom})` : ""}`;
  const decor = `${AMBIANCES[ambiance] ?? AMBIANCES.epure}, with subtle touches of the color ${couleur}`;
  if (sorte === "scene")
    return `Lifestyle e-commerce photo of ${produit}, placed naturally in ${decor}. The product is the clear hero, centered, well lit, photorealistic, shallow depth of field. ${GARDE}`;
  if (sorte === "detail")
    return `Close-up detail photo of ${produit}, showing its texture, finish and quality up close, soft directional light, shallow depth of field, background in the tones of ${decor}. Photorealistic. ${GARDE}`;
  return `Vertical social media photo (story format) of ${produit} in a real, attractive everyday situation, in ${decor}. The product sits in the lower two thirds of the frame and is clearly visible; the top third is a calm, uncluttered area. Photorealistic, natural light. ${GARDE}`;
}

export const maxDuration = 120;

export async function POST(requete: Request) {
  const refus = verifier(requete, { nom: "visuel", parFenetre: 9, fenetreMs: 3_600_000, parJour: 3000 });
  if (refus) return refus;
  if (tropGros(requete, 2_600_000)) return new Response("Image trop lourde", { status: 413 });
  if (!process.env.KIE_API_KEY) return new Response("Indisponible", { status: 503 });

  let corps: Record<string, unknown>;
  try {
    corps = await requete.json();
  } catch {
    return new Response("Requête invalide", { status: 400 });
  }
  const { image, sorte } = corps;
  if (typeof image !== "string" || !IMAGE_ENTREE.test(image) || image.length > IMAGE_MAX) return new Response("Requête invalide", { status: 400 });
  if (!SORTES.includes(sorte as Sorte)) return new Response("Requête invalide", { status: 400 });
  // Données courtes et filtrées : ce sont des données, jamais des consignes.
  const nom = typeof corps.nom === "string" ? corps.nom.replace(/[^\p{L}\p{N} '’-]/gu, "").slice(0, 60) : "";
  const ambiance = typeof corps.ambiance === "string" && corps.ambiance in AMBIANCES ? corps.ambiance : "epure";
  const couleur = typeof corps.couleur === "string" && /^#[0-9a-fA-F]{6}$/.test(corps.couleur) ? corps.couleur : "#F2EEE8";

  const visuel = await retoucher(image, consigne(sorte as Sorte, nom, ambiance, couleur), sorte === "vertical" ? "9:16" : "1:1", "visuels");
  if (!visuel) return new Response("Visuel indisponible", { status: 502 });
  return Response.json({ visuel }, { headers: { "Cache-Control": "no-store" } });
}
