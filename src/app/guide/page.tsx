import type { Metadata } from "next";
import { Guide } from "@/components/guide/Guide";

export const metadata: Metadata = {
  title: "Mettre ta boutique en ligne sur Shopify — FirstShop",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Guide />;
}
