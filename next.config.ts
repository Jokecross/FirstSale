import type { NextConfig } from "next";
import { contentSecurityPolicy } from "@whop/elements";

const dev = process.env.NODE_ENV !== "production";

// Politique de contenu : tout vient de notre site (polices et images servies par Next), sauf le paiement Whop.
// 'unsafe-inline' pour les scripts : nécessaire aux scripts d'amorçage de Next sans nonce. 'unsafe-eval' en dev seulement.
// Les sources de Whop (paiement intégré, Apple Pay, Google Pay, PayPal) viennent de la liste officielle de Whop.
const cspSite = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "font-src 'self' https://applepay.cdn-apple.com", // police du bouton Apple Pay (paiement Whop)
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");
const csp = contentSecurityPolicy({ bankConnections: false }).merge(cspSite);

const ENTETES = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://cdn.whop.com"), usb=()' },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Prototype (paiement simulé) : pas d'indexation par les moteurs de recherche.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:chemin*", headers: ENTETES },
      // Les réponses des routes d'IA ne sont jamais mises en cache.
      { source: "/api/:chemin*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Pas de pastille Next.js en bas d'écran pendant le développement : elle gêne la relecture des maquettes.
  devIndicators: false,
  // Pour tester sur téléphone via l'IP du Mac sur le Wi-Fi (sinon Next bloque les scripts de développement).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
