import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
