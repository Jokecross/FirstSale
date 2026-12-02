import type { Metadata } from "next";
import { PageLegale, S } from "@/components/legal/PageLegale";
import { SOCIETE } from "@/lib/a-fixer";

export const metadata: Metadata = { title: "Confidentialité — FirstShop" };

export default function Page() {
  return (
    <PageLegale
      titre="Politique de confidentialité"
      maj="2 décembre 2026"
      sections={[
        {
          titre: "Qui est responsable",
          contenu: (
            <p>
              <S>{SOCIETE.nom}</S>, <S>{SOCIETE.adresse}</S>. Contact : <S>{SOCIETE.email}</S>.
            </p>
          ),
        },
        {
          titre: "Ce qu’on collecte, et pourquoi",
          contenu: (
            <ul>
              <li>Ton e-mail : pour sauvegarder ta boutique et te la renvoyer. Pas de spam.</li>
              <li>Tes réponses au parcours, ton prénom et le nom de ta boutique : pour créer ta boutique et ton parcours.</li>
              <li>Les photos et captures que tu envoies : pour créer les visuels de ta boutique et aider le coach à te répondre.</li>
              <li>Ton paiement : traité par Whop. On ne voit jamais tes données bancaires.</li>
              <li>Tes informations de vendeur (si tu les remplis) : pour écrire tes pages obligatoires. Elles restent dans ton navigateur.</li>
            </ul>
          ),
        },
        {
          titre: "Qui y a accès",
          contenu: (
            <>
              <p>Seulement nous, et les prestataires qui font tourner le service :</p>
              <ul>
                <li>Vercel : hébergement du site.</li>
                <li>Supabase : base de données, à Paris.</li>
                <li>Whop : paiement et abonnement.</li>
                <li>Anthropic : écriture des textes de ta boutique et réponses du coach.</li>
                <li>Kie.ai : création des visuels de ton produit.</li>
              </ul>
              <p>Certains sont situés hors de l’Union européenne ; ces transferts sont encadrés par les garanties prévues par le RGPD. On ne vend jamais tes données.</p>
            </>
          ),
        },
        {
          titre: "Combien de temps",
          contenu: (
            <p>
              Ta boutique est gardée tant que ton compte existe, puis 3 ans après ton dernier passage si tu n’as pas payé. Les données de paiement sont gardées le temps
              imposé par la loi (comptabilité).
            </p>
          ),
        },
        {
          titre: "Tes droits",
          contenu: (
            <p>
              Tu peux consulter, corriger, exporter ou supprimer tes données, et t’opposer à leur utilisation, en écrivant à <S>{SOCIETE.email}</S>. Tu peux aussi
              saisir la CNIL (cnil.fr).
            </p>
          ),
        },
        {
          titre: "Cookies",
          contenu: (
            <p>
              Pas de cookies publicitaires ni de mesure d’audience. Ton navigateur garde seulement ce qui sert à reprendre ta boutique (ton parcours et la clé de ta
              sauvegarde).
            </p>
          ),
        },
      ]}
    />
  );
}
