import type { Metadata } from "next";
import { Connexion } from "@/components/connexion/Connexion";

export const metadata: Metadata = {
  title: "Connexion — FirstSale",
};

export default function Page() {
  return <Connexion />;
}
