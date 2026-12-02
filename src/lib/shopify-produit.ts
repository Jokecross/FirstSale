// Le fichier d'import Shopify de son produit (CSV, modèle officiel de Shopify « Produits > Importer »).
// Un produit, une variante par choix (couleur, motif…), ses photos, sa description et son prix.
// Les adresses des photos sont fournies par l'appelant (photos du catalogue ou photos signées de sa boutique).

import { ficheDe, slug } from "./catalogue";
import type { Profil } from "./profil";

const COLONNES = [
  "Handle",
  "Title",
  "Body (HTML)",
  "Vendor",
  "Type",
  "Tags",
  "Published",
  "Option1 Name",
  "Option1 Value",
  "Variant SKU",
  "Variant Grams",
  "Variant Inventory Tracker",
  "Variant Inventory Qty",
  "Variant Inventory Policy",
  "Variant Fulfillment Service",
  "Variant Price",
  "Variant Compare At Price",
  "Variant Requires Shipping",
  "Variant Taxable",
  "Image Src",
  "Image Position",
  "Image Alt Text",
  "Gift Card",
  "SEO Title",
  "SEO Description",
  "Status",
] as const;
type Ligne = Partial<Record<(typeof COLONNES)[number], string>>;

const cellule = (v = "") => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const html = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** « 39,90 € » → « 39.90 » */
const prixShopify = (prix: string) => {
  const n = Number(prix.replace(/[^\d,.]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n.toFixed(2) : "";
};

export function csvProduit(p: Profil, images: string[]): string {
  const fiche = ficheDe(p.produit);
  const t = p.textes;
  const titre = p.produit.nom;
  const handle = slug(titre) || "produit";
  const description = t?.description ?? fiche.description;
  const benefices = t?.benefices ?? fiche.benefices;
  const corps = [
    `<p>${html(description)}</p>`,
    `<ul>${benefices.map((b) => `<li>${html(b)}</li>`).join("")}</ul>`,
    ...(t?.faq?.length ? [`<h3>Questions fréquentes</h3>`, ...t.faq.map((f) => `<p><strong>${html(f.q)}</strong><br>${html(f.r)}</p>`)] : []),
  ].join("");
  const valeurs = fiche.option.valeurs.length ? fiche.option.valeurs.map((v) => v.nom) : ["Par défaut"];
  const option = fiche.option.valeurs.length ? fiche.option.label : "Title";
  const prix = prixShopify(p.produit.prix);
  const variante = (valeur: string, i: number): Ligne => ({
    "Option1 Value": fiche.option.valeurs.length ? valeur : "Default Title",
    "Variant SKU": `${handle}-${i + 1}`.slice(0, 60),
    "Variant Grams": "300",
    "Variant Inventory Policy": "deny",
    "Variant Fulfillment Service": "manual",
    "Variant Price": prix,
    "Variant Requires Shipping": "TRUE",
    "Variant Taxable": "TRUE",
  });

  const lignes: Ligne[] = [];
  lignes.push({
    Handle: handle,
    Title: titre,
    "Body (HTML)": corps,
    Vendor: p.nomBoutique,
    Type: p.nicheLabel === "produit à choisir" ? "" : p.nicheLabel,
    Tags: p.nomBoutique,
    Published: "TRUE",
    "Option1 Name": option,
    ...variante(valeurs[0], 0),
    "Image Src": images[0] ?? "",
    "Image Position": images[0] ? "1" : "",
    "Image Alt Text": images[0] ? titre : "",
    "Gift Card": "FALSE",
    "SEO Title": `${titre} | ${p.nomBoutique}`.slice(0, 70),
    "SEO Description": description.slice(0, 320),
    Status: "active",
  });
  valeurs.slice(1).forEach((v, i) => lignes.push({ Handle: handle, ...variante(v, i + 1) }));
  images.slice(1).forEach((src, i) => lignes.push({ Handle: handle, "Image Src": src, "Image Position": String(i + 2), "Image Alt Text": titre }));

  return [COLONNES.join(","), ...lignes.map((l) => COLONNES.map((c) => cellule(l[c])).join(","))].join("\n") + "\n";
}
