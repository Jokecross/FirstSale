import type { Metadata } from "next";
import { PageLegale, S } from "@/components/legal/PageLegale";
import { SOCIETE } from "@/lib/a-fixer";

export const metadata: Metadata = { title: "Mentions légales — FirstShop" };

export default function Page() {
  return (
    <PageLegale
      titre="Mentions légales"
      maj="2 décembre 2026"
      sections={[
        {
          titre: "Éditeur",
          contenu: (
            <>
              <p>
                Le site FirstShop est édité par <S>{SOCIETE.nom}</S>, <S>{SOCIETE.forme}</S>.
              </p>
              <p>
                Immatriculation : <S>{SOCIETE.immatriculation}</S>. TVA : <S>{SOCIETE.tva}</S>.
              </p>
              <p>
                Siège : <S>{SOCIETE.adresse}</S>. Contact : <S>{SOCIETE.email}</S>.
              </p>
              <p>
                Directeur de la publication : <S>{SOCIETE.directeur}</S>.
              </p>
            </>
          ),
        },
        {
          titre: "Hébergement",
          contenu: (
            <>
              <p>Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Serveurs utilisés en Europe (Paris).</p>
              <p>Données : Supabase Inc., serveurs situés à Paris (Union européenne).</p>
            </>
          ),
        },
        {
          titre: "Propriété intellectuelle",
          contenu: (
            <p>
              La marque FirstShop, le site, ses textes, son design et son logiciel appartiennent à <S>{SOCIETE.nom}</S>. Les contenus créés pour ta boutique
              (textes, visuels, pages) te sont cédés pour l’usage de ta boutique, comme le précisent les conditions générales de vente.
            </p>
          ),
        },
        {
          titre: "Contact",
          id: "contact",
          contenu: (
            <p>
              Pour toute question : <S>{SOCIETE.email}</S>.
            </p>
          ),
        },
      ]}
    />
  );
}
