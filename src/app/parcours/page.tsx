import type { Metadata } from "next";
import { Parcours } from "@/components/parcours/Parcours";

export const metadata: Metadata = {
  title: "Ton parcours — FirstSale",
};

export default function Page() {
  return <Parcours />;
}
