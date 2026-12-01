import type { Metadata } from "next";
import { Cadre } from "@/components/espace/Cadre";

export const metadata: Metadata = {
  title: "Ton espace — FirstShop",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Cadre>{children}</Cadre>;
}
