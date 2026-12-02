"use client";

// Le guide « Mettre ta boutique en ligne sur Shopify », à lire, imprimer ou enregistrer en PDF.
// Personnalisé avec sa boutique quand elle est sur cet appareil.

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { Logo } from "@brand/Logo";
import { useDossier, useMonte } from "@/lib/dossier";

const ETAPES = (nom: string) => [
  {
    titre: "Crée ton compte Shopify",
    points: [
      "Va sur shopify.com/fr et choisis l’essai gratuit.",
      `Quand Shopify demande le nom de ta boutique, mets « ${nom} ».`,
      "Réponds aux questions de Shopify, puis arrive sur ton tableau de bord.",
    ],
  },
  {
    titre: "Mets ton design",
    points: [
      "Dans Shopify : Boutique en ligne › Thèmes › Personnaliser.",
      "Ouvre « Paramètres du thème » (l’icône engrenage).",
      "Dans « Couleurs », mets les couleurs données dans ton espace FirstShop (bouton, fond, texte).",
      "Dans « Typographie », choisis la police donnée dans ton espace.",
      "Pour le logo, écris le nom de ta boutique. Clique sur « Enregistrer ».",
    ],
  },
  {
    titre: "Importe ton produit",
    points: [
      "Dans ton espace FirstShop, étape « Mettre ta boutique en ligne », clique sur « Télécharger ton fichier produit ».",
      "Dans Shopify : Produits › Importer.",
      "Choisis le fichier téléchargé, puis « Importer les produits ».",
      "Ton produit apparaît avec ses photos, sa description, ses choix et son prix.",
    ],
  },
  {
    titre: "Colle tes pages obligatoires",
    points: [
      "Dans ton espace FirstShop, remplis tes informations (nom, e-mail, adresse, SIRET si tu en as un).",
      "Politiques d’expédition, de remboursement, de confidentialité et conditions : Shopify › Paramètres › Politiques. Colle chaque texte dans sa case.",
      "Mentions légales : Shopify › Boutique en ligne › Pages › Ajouter une page. Titre « Mentions légales », colle le texte.",
      "Relis tes pages. En cas de doute, fais-les vérifier.",
    ],
  },
  {
    titre: "Relie ton produit à son fournisseur",
    points: [
      "Dans Shopify : Apps › App Store, installe DSers (gratuit).",
      "Dans DSers, relie ton produit à sa page chez le fournisseur (le lien est dans ton espace).",
      "Vérifie le prix d’achat et le délai de livraison vers la France.",
    ],
  },
  {
    titre: "Ouvre ta boutique",
    points: [
      "Dans Shopify : Paramètres › Forfait, choisis un forfait.",
      "Puis Boutique en ligne › Préférences : retire le mot de passe.",
      "Ta boutique est visible par tout le monde. Ouvre-la sur ton téléphone pour vérifier.",
    ],
  },
];

export function Guide() {
  const monte = useMonte();
  const d = useDossier();
  const nom = monte && !d.exemple ? d.p.nomBoutique : "ta boutique";

  return (
    <div className="min-h-dvh bg-nuit print:bg-white print:text-black">
      <div className="mx-auto flex max-w-[760px] flex-col gap-8 px-5 py-8 sm:px-8 print:max-w-none print:px-0 print:py-0">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Link href="/espace" className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-brume no-underline hover:text-white">
            <ArrowLeft aria-hidden="true" size={17} strokeWidth={2} /> Mon espace
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-5 text-[15px] font-semibold text-nuit"
          >
            <Printer aria-hidden="true" size={17} strokeWidth={2} /> Imprimer ou PDF
          </button>
        </div>

        <header className="flex flex-col gap-3">
          <span className="print:hidden">
            <Logo />
          </span>
          <p className="m-0 hidden text-[14px] font-semibold print:block">FirstShop</p>
          <h1 className="m-0 text-[clamp(28px,6vw,40px)] leading-tight font-bold">Mettre {nom} en ligne sur Shopify</h1>
          <p className="m-0 text-[17px] leading-normal text-brume print:text-[#444]">
            Environ 15 minutes. Shopify encaisse tes clients et gère tes commandes ; tu y importes la boutique que FirstShop a préparée pour toi.
          </p>
        </header>

        <ol className="m-0 flex list-none flex-col gap-5 p-0">
          {ETAPES(nom).map((et, i) => (
            <li key={et.titre} className="flex flex-col gap-3 rounded-[22px] border border-white/10 bg-white/[.03] p-5 break-inside-avoid print:border-[#ccc] print:bg-white">
              <h2 className="m-0 flex items-center gap-3 text-[20px] font-bold">
                <span className="flex size-8 flex-none items-center justify-center rounded-full bg-white text-[15px] font-bold text-nuit print:border print:border-black">{i + 1}</span>
                {et.titre}
              </h2>
              <ul className="m-0 flex flex-col gap-2 pl-5 text-[16px] leading-normal text-white/90 print:text-black">
                {et.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="m-0 text-[15px] leading-normal text-brume print:text-[#444]">
          Bloqué à une étape ? Ouvre le coach dans ton espace FirstShop et envoie-lui une capture d’écran : il te dit quoi faire.
        </p>
      </div>
    </div>
  );
}
