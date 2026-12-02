import { redirect } from "next/navigation";

// L'onglet « Mes ventes » arrivera avec la connexion à Shopify. En attendant : « Ma pub ».
export default function Page() {
  redirect("/espace/pub");
}
