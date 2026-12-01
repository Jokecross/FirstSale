import type { Metadata } from "next";
import { MaBoutique } from "@/components/boutique/MaBoutique";

export const metadata: Metadata = {
  title: "Ta boutique — FirstShop",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <MaBoutique />;
}
