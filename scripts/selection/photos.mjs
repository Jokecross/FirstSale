// Photos studio de la sélection : Nano Banana Edit (kie.ai) part de la photo du fournisseur et garde le produit.
// Usage : KIE_API_KEY=... node scripts/selection/photos.mjs <dossier de sortie> <choix.json>
// choix.json : { "<id>": { "img": "<fichier de ae-pic-a1.aliexpress-media.com/kf/>", "sujet": "<le produit, en anglais>" } }
import { mkdir, writeFile, readFile } from "node:fs/promises";
const CLE = process.env.KIE_API_KEY; if (!CLE) throw new Error("KIE_API_KEY manquante");
const DOSSIER = process.argv[2];
const API = "https://api.kie.ai/api/v1/jobs";
const H = { Authorization: `Bearer ${CLE}`, "Content-Type": "application/json" };
const choix = JSON.parse(await readFile(process.argv[3] || "choix.json", "utf8"));
const url = (id) => `https://ae-pic-a1.aliexpress-media.com/kf/${choix[id].img}`;

// Quel article garder quand la photo du fournisseur en montre plusieurs.
const SUJET = Object.fromEntries(Object.entries(choix).map(([k, v]) => [k, v.sujet]));
const GARDE = "Keep this exact product identical to the reference: same shape, proportions, colors, materials and details. Remove any text, watermark, logo overlay, badge or other items.";
const CLAIR = (id) => `Professional e-commerce product photo of ${SUJET[id]}, centered, alone, large in the frame, on a seamless light warm off-white background, soft diffused studio lighting, subtle natural shadow, photorealistic, high detail. ${GARDE}`;
const SCENE = `Lifestyle e-commerce photo of this exact product in a bright, tasteful, realistic setting where it is naturally used (home, bathroom, gym or desk as appropriate), natural daylight, shallow depth of field, no people's faces. ${GARDE}`;

async function creer(input) {
  const d = await (await fetch(`${API}/createTask`, { method: "POST", headers: H, body: JSON.stringify({ model: "google/nano-banana-edit", input }) })).json();
  if (d.code !== 200) throw new Error(`refus ${d.code} ${d.msg}`);
  return d.data.taskId;
}
async function attendre(id) {
  for (let i = 0; i < 90; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    const d = await (await fetch(`${API}/recordInfo?taskId=${id}`, { headers: H })).json();
    if (d.data?.state === "success") return JSON.parse(d.data.resultJson).resultUrls[0];
    if (d.data?.state === "fail") throw new Error(`échec ${d.data.failMsg ?? d.data.failCode}`);
  }
  throw new Error("trop long");
}
async function generer(prompt, ref, chemin) {
  for (let k = 1; k <= 2; k++) {
    try {
      const u = await attendre(await creer({ prompt, image_urls: [ref], output_format: "jpeg", aspect_ratio: "1:1" }));
      await writeFile(chemin, Buffer.from(await (await fetch(u)).arrayBuffer()));
      return u;
    } catch (e) { console.log("  ", chemin, e.message); if (k === 2) return null; }
  }
}
const AVEC_SCENE = new Set(process.env.SCENES ? process.env.SCENES.split(",") : []);
const ids = Object.keys(SUJET);
// Par lots de 5 en parallèle
for (let i = 0; i < ids.length; i += 5) {
  await Promise.all(ids.slice(i, i + 5).map(async (id) => {
    await mkdir(`${DOSSIER}/${id}`, { recursive: true });
    const clair = await generer(CLAIR(id), url(id), `${DOSSIER}/${id}/clair.jpg`);
    console.log(id, clair ? "clair ok" : "clair ÉCHEC");
    if (clair && AVEC_SCENE.has(id)) {
      const s = await generer(SCENE, clair, `${DOSSIER}/${id}/scene.jpg`);
      console.log(id, s ? "scène ok" : "scène ÉCHEC");
    }
  }));
}
console.log("terminé");
