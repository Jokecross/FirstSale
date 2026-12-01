import type { MetadataRoute } from "next";

// Prototype : rien n'est indexé tant que le paiement est simulé.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
