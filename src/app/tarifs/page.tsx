import type { Metadata } from "next";
import { Tarifs } from "@/components/tarifs/Tarifs";

export const metadata: Metadata = {
  title: "Tarifs — FirstShop",
  description: "Ta boutique, ton parcours et ton coach jusqu’à ta première vente. 1 mois, 3 mois ou 12 mois.",
};

export default function Page() {
  return <Tarifs />;
}
