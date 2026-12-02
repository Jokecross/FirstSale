"use client";

// Côté navigateur : attendre que le serveur confirme le paiement (webhook Whop, ou relecture du paiement chez Whop).
// Le navigateur ne décide jamais seul : il demande au serveur, qui vérifie auprès de Whop.

import { lienDossier } from "./sauvegarde";

const pause = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Vrai dès que sa boutique est « payée » dans la base. Abandonne après `maxMs`. */
export async function attendrePaiement(paiement: string | null, maxMs = 40000): Promise<boolean> {
  const d = lienDossier();
  if (!d) return false;
  const fin = Date.now() + maxMs;
  while (Date.now() < fin) {
    try {
      const r = await fetch("/api/paiement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: d.id, jeton: d.jeton, paiement: paiement ?? undefined }),
      });
      if (r.ok && (await r.json()).statut === "payee") return true;
    } catch {
      /* on réessaie */
    }
    await pause(2000);
  }
  return false;
}
