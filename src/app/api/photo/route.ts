// Photo studio du produit collé par le visiteur : à partir de sa capture recadrée (ou de la photo du lien),
// Nano Banana Edit (kie.ai) refait une photo propre sur fond studio, sans changer le produit.
//
// Coût : environ 0,02 $ par photo. Protections : même origine, 4 par heure et par visiteur, plafond par jour.

import { IMAGE_ENTREE, retoucher } from "@/lib/serveur/kie";
import { tropGros, verifier } from "@/lib/serveur/protection";

const IMAGE_MAX = 2_400_000;

function consigne(nom: string) {
  return [
    `Professional e-commerce product photo of this exact product${nom ? ` (${nom})` : ""}, alone and centered, large in the frame (about 75% of the image height),`,
    "on a seamless light warm off-white background, soft diffused studio lighting, subtle natural shadow, photorealistic, high detail.",
    "Keep the product strictly identical to the reference: same shape, proportions, colors, materials and details.",
    "If several variants or colors are shown, keep only one, the most visible.",
    "Remove every text, logo, watermark, badge, price, sticker, interface element and any other object.",
  ].join(" ");
}

export const maxDuration = 120;

export async function POST(requete: Request) {
  const refus = verifier(requete, { nom: "photo", parFenetre: 4, fenetreMs: 3_600_000, parJour: 1500 });
  if (refus) return refus;
  if (tropGros(requete, 2_600_000)) return new Response("Image trop lourde", { status: 413 });
  if (!process.env.KIE_API_KEY) return new Response("Indisponible", { status: 503 });

  let corps: { image?: unknown; nom?: unknown };
  try {
    corps = await requete.json();
  } catch {
    return new Response("Requête invalide", { status: 400 });
  }
  const image = corps.image;
  if (typeof image !== "string" || !IMAGE_ENTREE.test(image) || image.length > IMAGE_MAX) return new Response("Requête invalide", { status: 400 });
  const nom = typeof corps.nom === "string" ? corps.nom.replace(/[^\p{L}\p{N} '’-]/gu, "").slice(0, 60) : "";

  const photo = await retoucher(image, consigne(nom), "1:1", "entrees");
  if (!photo) return new Response("Photo indisponible", { status: 502 });
  return Response.json({ photo }, { headers: { "Cache-Control": "no-store" } });
}
