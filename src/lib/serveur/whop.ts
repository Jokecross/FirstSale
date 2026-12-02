// Whop, côté serveur uniquement. La clé API et la clé serveur ne quittent jamais le serveur.
//
// Un paiement n'est accepté que s'il est vérifié auprès de l'API Whop : payé, sur notre entreprise,
// notre produit, et l'un de nos trois plans. Le navigateur ne peut jamais décider qu'il a payé.

import { formuleDuPlan, WHOP_ENTREPRISE, WHOP_PRODUIT } from "@/lib/whop-formules";
import { rpc } from "./supabase";

const API = "https://api.whop.com/api/v1";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const whopPret = () =>
  Boolean(process.env.WHOP_API_KEY && process.env.SUPABASE_SERVEUR_CLE && process.env.SUPABASE_URL);

export type PaiementWhop = {
  id: string;
  status: string;
  account_id: string | null;
  product_id: string | null;
  variant_id: string | null;
  membership_id: string | null;
  customer_email: string | null;
  metadata: Record<string, unknown> | null;
};

/** Relit le paiement chez Whop (jamais d'après ce que dit le navigateur ou le webhook seul). */
export async function lirePaiement(id: string): Promise<PaiementWhop | null> {
  if (!/^pay_[A-Za-z0-9]{6,40}$/.test(id)) return null;
  const rep = await fetch(`${API}/payments/${id}`, {
    headers: { Authorization: `Bearer ${process.env.WHOP_API_KEY}`, "Api-Version-Date": "2026-11-30" },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (rep.status === 404) return null;
  if (!rep.ok) throw new Error(`Whop paiement : ${rep.status}`);
  return (await rep.json()) as PaiementWhop;
}

/** Le dossier FirstShop noté sur le paiement (metadata posée à l'ouverture du paiement). */
export function dossierDu(p: PaiementWhop): string | null {
  const d = p.metadata?.dossier;
  return typeof d === "string" && UUID.test(d) ? d : null;
}

/**
 * Si le paiement est bien un paiement FirstShop réussi, passe le dossier en « payée ».
 * Renvoie l'id du dossier, ou null si le paiement ne compte pas (ou si aucun dossier ne correspond).
 */
export async function confirmerPaiement(p: PaiementWhop): Promise<string | null> {
  const formule = formuleDuPlan(p.variant_id);
  if (p.status !== "paid" || p.account_id !== WHOP_ENTREPRISE || p.product_id !== WHOP_PRODUIT || !formule) return null;
  return rpc<string | null>("marquer_payee", {
    p_cle: process.env.SUPABASE_SERVEUR_CLE,
    p_id: dossierDu(p),
    p_email: p.customer_email,
    p_paiement: p.id,
    p_adhesion: p.membership_id,
    p_formule: formule,
  });
}

/** Adhésion activée ou désactivée (résiliation, impayé, remboursement). */
export async function majAdhesion(adhesion: string, active: boolean) {
  if (!/^mem_[A-Za-z0-9]{6,40}$/.test(adhesion)) return false;
  return rpc<boolean>("maj_adhesion", { p_cle: process.env.SUPABASE_SERVEUR_CLE, p_adhesion: adhesion, p_active: active });
}
