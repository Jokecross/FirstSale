// Adresses d'images signées : Shopify doit pouvoir télécharger ses photos sans jeton,
// mais personne ne peut deviner l'adresse d'une photo (signature HMAC avec la clé serveur).

import { createHmac, timingSafeEqual } from "node:crypto";

export function signer(id: string, sorte: string): string {
  const cle = process.env.SUPABASE_SERVEUR_CLE;
  if (!cle) throw new Error("Clé serveur absente");
  return createHmac("sha256", cle).update(`image:${id}:${sorte}`).digest("base64url").slice(0, 32);
}

export function signatureOk(id: string, sorte: string, k: string): boolean {
  const attendu = Buffer.from(signer(id, sorte));
  const recu = Buffer.from(k);
  return attendu.length === recu.length && timingSafeEqual(attendu, recu);
}
