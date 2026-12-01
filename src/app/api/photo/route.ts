// Photo studio du produit collé par le visiteur : à partir de sa capture recadrée (ou de la photo du lien),
// Nano Banana Edit (kie.ai) refait une photo propre sur fond studio, sans changer le produit.
//
// Coût : environ 0,02 $ par photo. Protections : même origine, 4 par heure et par visiteur, plafond par jour.
// Les fichiers envoyés à kie.ai y sont effacés au bout de 24 h ; la photo produite est renvoyée en data URL.

import { tropGros, verifier } from "@/lib/serveur/protection";

const KIE = "https://api.kie.ai/api/v1/jobs";
const UPLOAD = "https://kieai.redpandaai.co/api/file-base64-upload";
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

async function attendre(id: string, cle: string): Promise<string | null> {
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const d = await (await fetch(`${KIE}/recordInfo?taskId=${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${cle}` } })).json();
    if (d.data?.state === "success") return JSON.parse(d.data.resultJson).resultUrls?.[0] ?? null;
    if (d.data?.state === "fail") return null;
  }
  return null;
}

export const maxDuration = 120;

export async function POST(requete: Request) {
  const refus = verifier(requete, { nom: "photo", parFenetre: 4, fenetreMs: 3_600_000, parJour: 1500 });
  if (refus) return refus;
  if (tropGros(requete, 2_600_000)) return new Response("Image trop lourde", { status: 413 });
  const cle = process.env.KIE_API_KEY;
  if (!cle) return new Response("Indisponible", { status: 503 });

  let corps: { image?: unknown; nom?: unknown };
  try {
    corps = await requete.json();
  } catch {
    return new Response("Requête invalide", { status: 400 });
  }
  const image = corps.image;
  if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > IMAGE_MAX) {
    return new Response("Requête invalide", { status: 400 });
  }
  const nom = typeof corps.nom === "string" ? corps.nom.replace(/[^\p{L}\p{N} '’-]/gu, "").slice(0, 60) : "";

  try {
    // 1. Envoi de la photo d'origine (fichier temporaire, effacé par kie.ai au bout de 24 h)
    const envoi = await (
      await fetch(UPLOAD, {
        method: "POST",
        headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
        body: JSON.stringify({ base64Data: image, uploadPath: "firstshop/entrees", fileName: `produit-${Date.now()}.jpg` }),
        signal: AbortSignal.timeout(20000),
      })
    ).json();
    const source = envoi?.data?.downloadUrl;
    if (typeof source !== "string") return new Response("Envoi impossible", { status: 502 });

    // 2. Photo studio
    const tache = await (
      await fetch(`${KIE}/createTask`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "google/nano-banana-edit", input: { prompt: consigne(nom), image_urls: [source], output_format: "jpeg", aspect_ratio: "1:1" } }),
      })
    ).json();
    if (tache.code !== 200) return new Response("Génération refusée", { status: 502 });
    const url = await attendre(tache.data.taskId, cle);
    if (!url) return new Response("Génération impossible", { status: 502 });

    // 3. On renvoie la photo en data URL (le site n'affiche que ses propres images)
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const octets = Buffer.from(await r.arrayBuffer());
    if (!r.ok || octets.length > 3_000_000) return new Response("Photo indisponible", { status: 502 });
    return Response.json({ photo: `data:image/jpeg;base64,${octets.toString("base64")}` }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response("Photo indisponible", { status: 502 });
  }
}
