"use client";

// Lance la photo studio du produit collé (route /api/photo) en arrière-plan : elle continue pendant qu'il avance
// dans le parcours, et remplace la photo d'origine dès qu'elle est prête. Une seule fois par produit.

import { parcours } from "./parcours-store";

const lances = new Set<string>();

/** Réduit la photo à 1024 px avant envoi (moins lourd, suffisant pour Nano Banana). */
async function alleger(dataUrl: string): Promise<string> {
  try {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    const r = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * r);
    c.height = Math.round(img.height * r);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.88);
  } catch {
    return dataUrl;
  }
}

export function lancerPhotoStudio(nom: string, photo: string) {
  const cle = `${nom}|${photo.length}`;
  if (lances.has(cle)) return;
  lances.add(cle);
  parcours.etatPhoto("en-cours");
  void (async () => {
    try {
      const r = await fetch("/api/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, image: await alleger(photo) }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const { photo: studio } = (await r.json()) as { photo: string };
      parcours.remplacerPhoto(studio);
    } catch {
      parcours.etatPhoto("echec");
    }
  })();
}
