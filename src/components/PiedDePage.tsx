"use client";

// Pied de page de la page d'accueil : le nom en très grand, imprimé en points (trame),
// coupé par le bas de l'écran. Les points s'écartent au passage du doigt ou de la souris.
// Composant d'origine : components/ui/halftone-wordmark-footer.tsx, habillé ici aux couleurs de la charte.

import { jakarta } from "@/app/polices";
import HalftoneWordmarkFooter, { type FooterColumn } from "@/components/ui/halftone-wordmark-footer";
import { useSyncExternalStore } from "react";
import "./pied-de-page.css";

// Liens provisoires : les pages correspondantes restent à construire.
const COLONNES: FooterColumn[] = [
  {
    title: "Produit",
    links: [
      { label: "Comment ça marche", href: "#comment" },
      { label: "Tarifs", href: "/tarifs" },
      { label: "Commencer", href: "/parcours" },
    ],
  },
  {
    title: "Aide",
    links: [
      { label: "Questions", href: "#questions" },
      { label: "Garantie", href: "#garantie" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Légal",
    links: [
      { label: "Mentions légales", href: "#mentions" },
      { label: "Conditions de vente", href: "#cgv" },
      { label: "Confidentialité", href: "#confidentialite" },
    ],
  },
];

const ECRAN_ETROIT = "(max-width: 720px)";
const suivreEcran = (f: () => void) => {
  const m = window.matchMedia(ECRAN_ETROIT);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

export function PiedDePage() {
  // Sur téléphone, le mot est petit : une trame plus fine garde des lettres nettes.
  const etroit = useSyncExternalStore(suivreEcran, () => window.matchMedia(ECRAN_ETROIT).matches, () => false);

  return (
    <HalftoneWordmarkFooter
      className="pied-de-page"
      wordmark="firstsale"
      label="FirstSale"
      meta="© 2026 · Tous droits réservés"
      columns={COLONNES}
      backToTopLabel="Haut de page ↑"
      palette={{ background: "#06070C", ink: "#E4E6F0", warm: "#FF9A4D" }}
      fontFamily={jakarta.style.fontFamily}
      fontWeight={700}
      monoFamily={jakarta.style.fontFamily}
      dotGap={etroit ? 4 : 5}
      // Sur téléphone, les liens passent sur trois rangées : un peu plus haut que sur ordinateur
      height="max(580px, 664px - 12vw)"
    />
  );
}
