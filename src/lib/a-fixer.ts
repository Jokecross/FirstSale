// Tout ce que le fondateur doit fixer, au même endroit (voir docs/ONBOARDING-COMPLET.md).
// Tant qu'une valeur est entre crochets, elle s'affiche telle quelle dans l'interface :
// on ne l'invente pas.

/** Vrai tant que le compte (Supabase) et le paiement ne sont pas branchés. Affiche de petites mentions « prototype ». */
export const PROTOTYPE = true;

/** Les trois formules (écran 20), prix donnés par Martin le 30/11/2026. Prix par jour = total / nombre de jours.
 *  Toutes ont le même produit ; elles se distinguent par le nombre de produits testés et le renouvellement
 *  des visuels, pour que la formule du milieu soit le choix évident. `pub` / `contenu` : 3e ligne selon la voie. */
export const FORMULES = [
  {
    id: "1-mois",
    nom: "1 mois",
    prixParJour: "0,83 €",
    total: "24,90 €",
    parMois: null,
    detail: "Pour démarrer",
    plus: { produits: "1 produit lancé", photos: "Les photos de ton produit", pub: "3 visuels de pub au départ", contenu: "Tes scripts vidéo chaque jour", resume: "3 visuels de pub au départ, ou tes scripts vidéo" },
  },
  {
    id: "3-mois",
    nom: "3 mois",
    prixParJour: "0,55 €",
    total: "49,90 €",
    parMois: "16,63 €",
    detail: "Le temps d’arriver aux ventes",
    plus: {
      produits: "2 produits : si le premier ne prend pas, on en teste un autre",
      photos: "Les photos de chaque produit",
      pub: "3 nouveaux visuels de pub chaque mois",
      contenu: "Tes scripts adaptés à chaque produit",
      resume: "3 nouveaux visuels de pub chaque mois, ou tes scripts adaptés",
    },
  },
  {
    id: "12-mois",
    nom: "12 mois",
    prixParJour: "0,33 €",
    total: "119 €",
    parMois: "9,92 €",
    detail: "Pour construire dans la durée",
    plus: {
      produits: "Jusqu’à 4 produits, un nouveau par trimestre",
      photos: "Les photos de chaque produit",
      pub: "3 nouveaux visuels de pub chaque mois",
      contenu: "Tes scripts adaptés à chaque produit",
      resume: "3 nouveaux visuels de pub chaque mois, ou tes scripts adaptés",
    },
  },
];
/** La formule mise en avant (celle du milieu). */
export const FORMULE_RECOMMANDEE = 1;

/** Abonnement à la plateforme de la boutique (Shopify), payé par l'utilisateur en plus : à vérifier sur le site de Shopify. */
export const COUT_PLATEFORME = "[ABONNEMENT SHOPIFY À VÉRIFIER]";

/** Budget pub à prévoir pour le parcours publicité (écrans 19 et 20). */
export const BUDGET_PUB = "[MONTANT]";

/** La garantie, choisie par Martin le 30/11/2026. Affichée partout (accueil, tarifs, parcours, offre).
 *  À faire valider par un juriste. À vérifier aussi : pendant l'essai gratuit de Shopify, la boutique est fermée
 *  par un mot de passe ; « en ligne » doit rester vrai au sens où l'utilisateur le comprend. */
export const GARANTIE = "Ta boutique en ligne en 24\u00a0h, ou remboursé.";
/** Le point de départ des 24 h, affiché sous la garantie. */
export const GARANTIE_DETAIL = "Les 24\u00a0h partent du moment où tu connectes ton compte Shopify.";

/** Mention de consentement et de renoncement au droit de rétractation (à faire valider par un juriste). */
export const MENTION_PAIEMENT = "[MENTION LÉGALE À FAIRE VALIDER PAR UN JURISTE]";

/** Réponse à « Je peux arrêter quand je veux ? » : dépend des conditions d'abonnement. */
export const REPONSE_ARRET = "[CONDITIONS D'ARRÊT DE L'ABONNEMENT]";

/** Domaine des adresses de boutique (écrans 21 et 22). Dépend de la décision Shopify / boutique hébergée. */
export const DOMAINE_BOUTIQUES = "[domaine]";

/** Budget pub par jour proposé dans la première campagne (parcours publicité). */
export const BUDGET_PAR_JOUR = "[BUDGET PAR JOUR]";

/** Coach IA : messages par jour (prototype, compté dans le navigateur ; à faire côté serveur avec le compte). */
export const COACH_MESSAGES_PAR_JOUR = 30;
/** Messages en plus accordés quand la limite tombe au milieu d'une conversation : on ne coupe jamais un blocage. */
export const COACH_MESSAGES_DE_GRACE = 10;
