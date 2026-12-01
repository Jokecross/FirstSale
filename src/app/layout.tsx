import type { Metadata, Viewport } from "next";
import { Animations } from "@/components/Animations";
import { Fond } from "@/components/Fond";
import { jakarta } from "./polices";
import "./globals.css";

export const metadata: Metadata = {
  title: "FirstShop — Crée ta première boutique",
  description: "Dis ce que tu veux vendre, on t'accompagne jusqu'à ta première commande.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#06070C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="bg-nuit font-text text-white">
        <Animations>
          <Fond />
          <div className="relative z-[1]">{children}</div>
        </Animations>
      </body>
    </html>
  );
}
