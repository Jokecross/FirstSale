// Les formules telles qu'elles existent dans Whop (créées le 01/12/2026 par l'API, entreprise FirstShop).
// Ces identifiants ne sont pas secrets : le prix est fixé par Whop, le navigateur ne peut pas le changer.
// Abonnements renouvelés automatiquement : 24,90 €/30 j, 49,90 €/90 j, 119 €/365 j.

export const WHOP_ENTREPRISE = "biz_hdWx63KiTpvl6T";
export const WHOP_PRODUIT = "prod_BHbnP4pM3Gedx";

/** Formule (id de FORMULES dans a-fixer.ts) → plan Whop. */
export const WHOP_PLANS: Record<string, string> = {
  "1-mois": "plan_wM0IsU69Mg6u2",
  "3-mois": "plan_DUqcZDTYa2lZb",
  "12-mois": "plan_rIgjtd2shbXit",
};

/** Plan Whop → formule. */
export const formuleDuPlan = (plan: string | null | undefined) =>
  Object.entries(WHOP_PLANS).find(([, p]) => p === plan)?.[0] ?? null;

/** Fréquence du renouvellement, à afficher près du bouton de paiement. */
export const RENOUVELLEMENT: Record<string, string> = {
  "1-mois": "chaque mois",
  "3-mois": "tous les 3 mois",
  "12-mois": "chaque année",
};
