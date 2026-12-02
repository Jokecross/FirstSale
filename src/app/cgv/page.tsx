import type { Metadata } from "next";
import { PageLegale, S } from "@/components/legal/PageLegale";
import { FORMULES, GARANTIE, GARANTIE_DETAIL, SOCIETE } from "@/lib/a-fixer";
import { DERNIERE_OFFRE, RENOUVELLEMENT } from "@/lib/whop-formules";

export const metadata: Metadata = { title: "Conditions générales de vente — FirstShop" };

export default function Page() {
  return (
    <PageLegale
      titre="Conditions générales de vente"
      maj="2 décembre 2026"
      sections={[
        {
          titre: "1. Qui vend",
          contenu: (
            <p>
              FirstShop est édité par <S>{SOCIETE.nom}</S>, <S>{SOCIETE.forme}</S>, <S>{SOCIETE.immatriculation}</S>, <S>{SOCIETE.adresse}</S>. Contact :{" "}
              <S>{SOCIETE.email}</S>. Ces conditions s’appliquent à tout abonnement souscrit sur FirstShop.
            </p>
          ),
        },
        {
          titre: "2. Ce que comprend l’abonnement",
          contenu: (
            <>
              <ul>
                <li>Ta boutique créée pour toi : design, textes, photos de ton produit, fiche produit et prix conseillé.</li>
                <li>Les fichiers et le guide pour l’importer sur Shopify, et tes pages obligatoires (modèles à relire).</li>
                <li>Ta première pub (visuels et textes) et des scripts de vidéos pour TikTok et Instagram.</li>
                <li>Une étape par jour dans ton espace, et un coach (assistant d’intelligence artificielle) pour t’aider quand tu bloques.</li>
              </ul>
              <p>
                Ne sont pas compris : l’abonnement à Shopify, payé directement à Shopify ; ton budget publicitaire, payé directement à Meta ou TikTok ; le prix
                d’achat de tes produits chez le fournisseur.
              </p>
            </>
          ),
        },
        {
          titre: "3. Aucune promesse de revenus",
          contenu: (
            <p>
              FirstShop t’aide à créer ta boutique et à lancer tes premières ventes, mais ne garantit aucun chiffre de ventes ni aucun revenu. Les résultats dépendent
              de ton produit, de ton travail et du marché.
            </p>
          ),
        },
        {
          titre: "4. Formules et prix",
          contenu: (
            <>
              <ul>
                {FORMULES.map((f) => (
                  <li key={f.id}>
                    Formule {f.nom} : {f.total} TTC, renouvelée automatiquement {RENOUVELLEMENT[f.id]}.
                  </li>
                ))}
              </ul>
              <p>
                Offre proposée une seule fois : le premier mois de la formule 1 mois à {DERNIERE_OFFRE.prix} au lieu de {DERNIERE_OFFRE.ensuite}, puis{" "}
                {DERNIERE_OFFRE.ensuite} chaque mois.
              </p>
              <p>Le prix affiché au moment du paiement est celui qui s’applique.</p>
            </>
          ),
        },
        {
          titre: "5. Paiement et renouvellement",
          contenu: (
            <p>
              Le paiement est réalisé de façon sécurisée par Whop, au moment de la souscription puis à chaque renouvellement, à la même date et au même prix. Si un
              paiement échoue, l’accès à ton espace peut être suspendu jusqu’à régularisation.
            </p>
          ),
        },
        {
          titre: "6. Arrêter ton abonnement",
          contenu: (
            <p>
              Tu peux arrêter quand tu veux, en quelques clics, depuis ton compte Whop (le lien est dans ton e-mail de confirmation), ou en nous écrivant à{" "}
              <S>{SOCIETE.email}</S>. L’arrêt prend effet à la fin de la période déjà payée : tu gardes l’accès jusque-là, et rien n’est plus prélevé ensuite.
            </p>
          ),
        },
        {
          titre: "7. Droit de rétractation",
          contenu: (
            <p>
              Ta boutique et ton espace sont livrés dès le paiement. En cochant la case prévue avant de payer, tu demandes cette livraison immédiate et tu renonces à
              ton droit de rétractation de 14 jours pour ce qui t’est livré (article L221-28 du Code de la consommation). La garantie ci-dessous reste valable.
            </p>
          ),
        },
        {
          titre: "8. Garantie",
          id: "garantie",
          contenu: (
            <p>
              {GARANTIE} {GARANTIE_DETAIL} Si ce n’est pas le cas alors que tu as suivi le guide, écris-nous à <S>{SOCIETE.email}</S> : on te rembourse le dernier
              paiement.
            </p>
          ),
        },
        {
          titre: "9. Ton rôle de vendeur",
          contenu: (
            <p>
              Sur ta boutique, c’est toi le vendeur : tu choisis tes produits, tes prix et ton fournisseur, et tu respectes les règles de la vente en ligne (statut,
              déclarations, droits de tes clients). Relis les pages et les textes fournis avant de les publier. FirstShop n’est pas responsable des produits de tes
              fournisseurs ni des ventes réalisées sur ta boutique.
            </p>
          ),
        },
        {
          titre: "10. Les contenus créés pour toi",
          contenu: (
            <p>
              Les textes, visuels et pages créés pour ta boutique te sont cédés pour l’usage de ta boutique et de ta communication, y compris après l’arrêt de ton
              abonnement. Certains sont créés avec des outils d’intelligence artificielle : relis-les avant de les publier.
            </p>
          ),
        },
        {
          titre: "11. Données personnelles",
          contenu: <p>Voir notre politique de confidentialité.</p>,
        },
        {
          titre: "12. Litiges",
          contenu: (
            <p>
              En cas de désaccord, écris-nous d’abord : on cherche une solution à l’amiable. Tu peux aussi recourir gratuitement au médiateur de la consommation :{" "}
              <S>{SOCIETE.mediateur}</S>. Le droit français s’applique.
            </p>
          ),
        },
      ]}
    />
  );
}
