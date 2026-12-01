// Images envoyées par le visiteur (captures d'écran), réduites dans le navigateur avant envoi.

/** Réduit une image (capture d'écran) avant de l'envoyer : 1600 px maximum, JPEG. */
export async function reduire(fichier: File): Promise<string | null> {
  if (!/^image\/(png|jpe?g|webp|heic|heif)$/i.test(fichier.type) || fichier.size > 25_000_000) return null;
  try {
    const bitmap = await createImageBitmap(fichier);
    const r = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bitmap.width * r);
    c.height = Math.round(bitmap.height * r);
    c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } catch {
    return null;
  }
}
