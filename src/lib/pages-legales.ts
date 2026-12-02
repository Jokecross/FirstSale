// Ses pages obligatoires, à coller dans Shopify (Paramètres > Politiques, et Boutique en ligne > Pages).
// Modèles standards du e-commerce en France, remplis avec ses informations. Aucun coût d'IA.
// Ce ne sont pas des conseils juridiques : l'interface lui dit de les relire (et de les faire vérifier en cas de doute).

export type Vendeur = {
  /** Prénom et nom, ou nom de l'entreprise. */
  nom: string;
  adresse: string;
  email: string;
  /** Numéro SIRET s'il a une micro-entreprise (vide sinon). */
  siret: string;
  /** Délai de livraison annoncé, ex. « 7 à 12 jours ouvrés ». */
  delai: string;
};

export const VENDEUR_VIDE: Vendeur = { nom: "", adresse: "", email: "", siret: "", delai: "7 à 12 jours ouvrés" };

export type PageLegale = { id: string; titre: string; ou: string; texte: string };

const ou = (x: string, defaut: string) => (x.trim() ? x.trim() : defaut);

export function pagesLegales(boutique: string, v: Vendeur): PageLegale[] {
  const nom = ou(v.nom, "[ton nom ou celui de ton entreprise]");
  const adresse = ou(v.adresse, "[ton adresse]");
  const email = ou(v.email, "[ton e-mail de contact]");
  const delai = ou(v.delai, "7 à 12 jours ouvrés");
  const statut = v.siret.trim() ? `Entreprise individuelle (micro-entreprise), SIRET ${v.siret.trim()}` : "[ton statut et ton numéro SIRET]";

  return [
    {
      id: "mentions",
      titre: "Mentions légales",
      ou: "Boutique en ligne > Pages > Ajouter une page",
      texte: `Mentions légales

Éditeur de la boutique ${boutique}
${nom}
${statut}
${adresse}
Contact : ${email}

Hébergement
Shopify International Limited
Victoria Buildings, 2e étage, 1-2 Haddington Road, Dublin 4, D04 XN32, Irlande

Propriété
Les textes, photos et visuels de cette boutique sont la propriété de ${boutique}. Toute reproduction sans accord est interdite.`,
    },
    {
      id: "livraison",
      titre: "Politique d’expédition",
      ou: "Paramètres > Politiques > Politique d’expédition",
      texte: `Livraison

Chaque commande est préparée puis expédiée avec un numéro de suivi, envoyé par e-mail.

Délai : ${delai} après la commande, à titre indicatif. Le délai exact et les frais de livraison sont affichés avant le paiement.

Zone : France métropolitaine. Pour une autre destination, écris-nous avant de commander.

Colis en retard ou abîmé : écris-nous à ${email} avec ton numéro de commande, on trouve une solution.`,
    },
    {
      id: "retours",
      titre: "Politique de remboursement",
      ou: "Paramètres > Politiques > Politique de remboursement",
      texte: `Retours et remboursements

Tu disposes de 14 jours après la réception de ta commande pour changer d’avis, sans avoir à te justifier (droit de rétractation, article L221-18 du Code de la consommation).

Pour retourner un produit : écris-nous à ${email} avec ton numéro de commande. On t’envoie l’adresse de retour. Le produit doit être renvoyé dans les 14 jours suivant ta demande, complet et dans son état d’origine. Les frais de retour sont à ta charge.

Remboursement : dans les 14 jours suivant la réception du retour, avec le même moyen de paiement que ta commande.

Produit défectueux ou non conforme : écris-nous, le retour est à notre charge (garantie légale de conformité, articles L217-3 et suivants du Code de la consommation).`,
    },
    {
      id: "cgv",
      titre: "Conditions générales de vente",
      ou: "Paramètres > Politiques > Conditions d’utilisation",
      texte: `Conditions générales de vente

1. Vendeur
${boutique} est éditée par ${nom}, ${statut}, ${adresse}. Contact : ${email}.

2. Produits et prix
Les produits sont décrits sur leur page. Les prix sont en euros, toutes taxes comprises, hors frais de livraison affichés avant le paiement.

3. Commande et paiement
La commande est validée après le paiement, réalisé de façon sécurisée par Shopify. Un e-mail de confirmation est envoyé.

4. Livraison
Voir notre politique d’expédition. Le délai annoncé est indicatif.

5. Droit de rétractation
Tu disposes de 14 jours après la réception pour te rétracter. Voir notre politique de remboursement.

6. Garanties
Tous les produits bénéficient de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (articles 1641 et suivants du Code civil).

7. Données personnelles
Voir notre politique de confidentialité.

8. Litiges
En cas de désaccord, écris-nous d’abord : on cherche une solution à l’amiable. Tu peux aussi recourir gratuitement à un médiateur de la consommation : [nom et site du médiateur]. Le droit français s’applique.`,
    },
    {
      id: "confidentialite",
      titre: "Politique de confidentialité",
      ou: "Paramètres > Politiques > Politique de confidentialité",
      texte: `Politique de confidentialité

Données collectées : ton nom, ton adresse, ton e-mail, ton téléphone et le détail de ta commande, uniquement pour traiter et livrer ta commande et te répondre.

Le paiement est traité par Shopify : nous n’avons jamais accès à tes données bancaires.

Durée : les données de commande sont gardées le temps imposé par la loi (comptabilité), puis supprimées.

Tes droits : tu peux demander à consulter, corriger ou supprimer tes données en écrivant à ${email}. Tu peux aussi saisir la CNIL (cnil.fr).`,
    },
  ];
}
