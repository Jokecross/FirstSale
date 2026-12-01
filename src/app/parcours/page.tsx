import type { Metadata } from "next";
import { Parcours } from "@/components/parcours/Parcours";

export const metadata: Metadata = {
  title: "Ton parcours — FirstShop",
};

export default function Page() {
  return <Parcours />;
}
