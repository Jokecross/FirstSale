import { Plus_Jakarta_Sans } from "next/font/google";

// La police du site : Plus Jakarta Sans, pour tout (titres, textes, boutons). Choisie le 29/11/2026.
// Exportée pour les canvas (pied de page), qui ont besoin du vrai nom de la police.

export const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});
