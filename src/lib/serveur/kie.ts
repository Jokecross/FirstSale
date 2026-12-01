// Génération d'images avec kie.ai (Nano Banana Edit), côté serveur uniquement : la clé ne quitte jamais le serveur.
// Utilisé par /api/photo (photo studio du produit collé) et /api/visuel (photos et pub de sa boutique).
// Les fichiers envoyés à kie.ai y sont effacés au bout de 24 h ; l'image produite est renvoyée en data URL.

const KIE = "https://api.kie.ai/api/v1/jobs";
const UPLOAD = "https://kieai.redpandaai.co/api/file-base64-upload";

export const IMAGE_ENTREE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

async function attendre(id: string, cle: string): Promise<string | null> {
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const d = await (await fetch(`${KIE}/recordInfo?taskId=${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${cle}` } })).json();
    if (d.data?.state === "success") return JSON.parse(d.data.resultJson).resultUrls?.[0] ?? null;
    if (d.data?.state === "fail") return null;
  }
  return null;
}

/** Retouche l'image (data URL) selon la consigne. Renvoie une data URL JPEG, ou null en cas d'échec. */
export async function retoucher(image: string, consigne: string, format: "1:1" | "9:16", dossier: string): Promise<string | null> {
  const cle = process.env.KIE_API_KEY;
  if (!cle) return null;
  try {
    const envoi = await (
      await fetch(UPLOAD, {
        method: "POST",
        headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
        body: JSON.stringify({ base64Data: image, uploadPath: `firstshop/${dossier}`, fileName: `image-${Date.now()}.jpg` }),
        signal: AbortSignal.timeout(20000),
      })
    ).json();
    const source = envoi?.data?.downloadUrl;
    if (typeof source !== "string") return null;
    const tache = await (
      await fetch(`${KIE}/createTask`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "google/nano-banana-edit", input: { prompt: consigne, image_urls: [source], output_format: "jpeg", aspect_ratio: format } }),
      })
    ).json();
    if (tache.code !== 200) return null;
    const url = await attendre(tache.data.taskId, cle);
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const octets = Buffer.from(await r.arrayBuffer());
    if (!r.ok || octets.length > 3_000_000) return null;
    return `data:image/jpeg;base64,${octets.toString("base64")}`;
  } catch {
    return null;
  }
}
