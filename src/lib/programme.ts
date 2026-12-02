// Le programme jusqu'à la première vente (docs/INTERIEUR.md) : 4 grandes étapes, découpées en
// étapes du jour. Le contenu (scripts, campagne) est généré à partir de son profil.
//
// Prototype : ces contenus sont des modèles remplis avec son produit. Plus tard, ils seront
// générés par l'IA à partir de sa vraie boutique.

import { ecart, ficheDe, lienFournisseur, type Niche } from "./catalogue";
import type { Profil } from "./profil";

export type Validation = "verifiee" | "lien" | "chiffres" | "declaration";

export type Plan = { quoi: string; duree: string };

export type Script = {
  type: "script";
  angle: string;
  accroche: string;
  voix: string[];
  plans: Plan[];
  texteEcran: string;
  description: string;
};

export type Campagne = {
  type: "campagne";
  annonces: { titre: string; texte: string }[];
  visuels: string[];
  ciblage: string[];
  budgetParJour: string;
};

export type Lancement = { type: "lancement"; etapes: string[] };
export type PageProduit = { type: "page-produit"; description: string; lien: string | null; achat: string; prix: string; ecart: string };
export type Diagnostic = { type: "diagnostic" };
export type MiseEnLigne = { type: "shopify" };
export type Attente = { type: "attente"; conseils: string[] };

export type SousEtape = {
  id: string;
  /** Grande étape : 1 boutique, 2 produit, 3 campagne/vidéo, 4 première vente. */
  etape: 1 | 2 | 3 | 4;
  titre: string;
  pourquoi: string;
  /** Durée de base, en minutes (réduite si peu de temps par semaine). */
  minutes: number;
  checklist: string[];
  validation: Validation;
  contenu?: Script | Campagne | Lancement | PageProduit | Diagnostic | Attente | MiseEnLigne;
};

export const GRANDES_ETAPES = (voie: Profil["voie"]) => [
  { n: 1, titre: "Boutique sur Shopify" },
  { n: 2, titre: "Produit configuré" },
  { n: 3, titre: voie === "pub" ? "Pub et vidéos" : "Première vidéo" },
  { n: 4, titre: "Première vente" },
];

const HASHTAGS: Record<Niche, string> = {
  mode: "#mode #outfit #style #tendance",
  sport: "#sport #fitness #motivation #entrainement",
  maison: "#deco #maison #interieur #cosy",
  beaute: "#beaute #skincare #routine #soin",
  tech: "#tech #gadget #astuce #setup",
  aucune: "#trouvaille #bonplan #idee #pourtoi",
};

const CIBLES: Record<Niche, string> = {
  mode: "Centres d’intérêt : mode, streetwear, shopping en ligne",
  sport: "Centres d’intérêt : fitness, musculation, course à pied",
  maison: "Centres d’intérêt : décoration, aménagement, maison",
  beaute: "Centres d’intérêt : soins du visage, beauté, bien-être",
  tech: "Centres d’intérêt : high-tech, gadgets, smartphones",
  aucune: "Centres d’intérêt : achats en ligne, bons plans, idées cadeaux",
};

/** Durée affichée, adaptée à son temps par semaine (20 min max s'il a moins de 5 h). */
export function dureeDe(s: SousEtape, p: Profil) {
  const peu = p.heures.startsWith("moins de 5");
  return peu ? Math.min(s.minutes, 20) : s.minutes;
}

export function programme(p: Profil): SousEtape[] {
  const produit = p.produit.nom;
  const pr = produit.toLowerCase();
  const tags = HASHTAGS[p.niche];

  const etapes: SousEtape[] = [
    {
      id: "boutique-en-ligne",
      etape: 1,
      titre: "Mettre ta boutique en ligne sur Shopify",
      pourquoi: "Shopify encaisse tes clients et gère tes commandes. Tu y importes la boutique qu’on t’a faite : environ 15 minutes, pas à pas.",
      minutes: 15,
      checklist: ["Créer ton compte Shopify", "Mettre ton design", "Importer ton produit", "Coller tes pages obligatoires", "Ouvrir ta boutique au public"],
      validation: "declaration",
      contenu: { type: "shopify" },
    },
    {
      id: "page-produit",
      etape: 2,
      titre: "Relier ton produit à son fournisseur",
      pourquoi: "Ton produit est déjà dans ta boutique, avec ses photos et ses textes. On le relie au fournisseur pour que chaque commande parte toute seule.",
      minutes: 20,
      checklist: [
        "Installer DSers depuis l’App Store de Shopify (gratuit)",
        "Ouvrir ton produit chez le fournisseur",
        "Le relier à ton produit dans DSers",
        "Vérifier le prix et le délai de livraison vers la France",
      ],
      validation: "verifiee",
      contenu: {
        type: "page-produit",
        description: `${produit} : ${ficheDe(p.produit).description} ${ficheDe(p.produit).benefices.join(", ")}. Livraison suivie, paiement sécurisé, et une équipe qui répond si tu as la moindre question.`,
        lien: lienFournisseur(p.produit),
        achat: p.produit.fournisseur.achat,
        prix: p.produit.prix,
        ecart: ecart(p.produit),
      },
    },
  ];

  // Le contenu gratuit (TikTok, Instagram) pour tout le monde : seul, ou en plus de la pub.
  const videos: Script[] = [
      {
        type: "script",
        angle: "Le produit en action",
        accroche: "Regarde ce que ça change en 10 secondes.",
        voix: [
          "Regarde ce que ça change en 10 secondes.",
          `Avant, c’était ça. Maintenant, c’est ça.`,
          `${produit}, le lien est dans ma bio.`,
        ],
        plans: [
          { quoi: "Gros plan sur le produit, dans ta main", duree: "2 s" },
          { quoi: "Le « avant » : la situation sans le produit", duree: "3 s" },
          { quoi: "Le « après » : le produit en action, en vrai", duree: "4 s" },
          { quoi: "Plan final : le produit posé, bien éclairé", duree: "2 s" },
        ],
        texteEcran: "Avant / après",
        description: `${produit} : le petit changement qui fait la différence. Lien en bio. ${tags}`,
      },
      {
        type: "script",
        angle: "3 raisons de l’adopter",
        accroche: "3 raisons d’adopter ce produit.",
        voix: [
          "3 raisons d’adopter ce produit.",
          "Un : c’est simple. Deux : c’est joli. Trois : ça sert vraiment.",
          "Tu le veux ? Lien dans ma bio.",
        ],
        plans: [
          { quoi: "Toi face caméra, le produit à la main", duree: "2 s" },
          { quoi: "Raison 1 : le produit utilisé", duree: "3 s" },
          { quoi: "Raison 2 : un détail en gros plan", duree: "3 s" },
          { quoi: "Raison 3 : le résultat", duree: "3 s" },
        ],
        texteEcran: "3 raisons",
        description: `3 raisons d’adopter : ${pr}. Lien en bio. ${tags}`,
      },
      {
        type: "script",
        angle: "Le déballage",
        accroche: "Je déballe mon nouveau coup de cœur.",
        voix: ["Je déballe mon nouveau coup de cœur.", "Regarde la qualité de près.", "Dispo maintenant, lien dans ma bio."],
        plans: [
          { quoi: "Le colis fermé, posé sur une table", duree: "2 s" },
          { quoi: "Tes mains qui ouvrent le colis", duree: "3 s" },
          { quoi: "Le produit sorti, en gros plan", duree: "3 s" },
          { quoi: "Le produit en situation", duree: "3 s" },
        ],
        texteEcran: "Déballage",
        description: `Déballage : ${pr}. Lien en bio. ${tags}`,
      },
    ];
  const etapeVideo = (v: Script, i: number, avecPub: boolean): SousEtape => ({
    id: `video-${i + 1}`,
    etape: 3,
    titre: i === 0 ? "Ta première vidéo" : i === 1 ? "Ta deuxième vidéo" : "Ta troisième vidéo",
    pourquoi: avecPub
      ? i === 0
        ? "Pendant que ta pub tourne, une vidéo gratuite sur TikTok ou Instagram : des visites en plus, sans payer."
        : "Une vidéo gratuite de plus : chaque vidéo peut t’amener des clients, en plus de ta pub."
      : i === 0
        ? "Une vidéo courte qui montre le produit en vrai : c’est ce qui attire les premières visites."
        : "Publier régulièrement, c’est ce qui fait décoller les vues. Un nouvel angle aujourd’hui.",
    minutes: 30,
    checklist: ["Lire le script", "Filmer les plans", "Ajouter le texte à l’écran", "Publier avec la description"],
    validation: "lien",
    contenu: v,
  });

  if (p.voie === "contenu") {
    videos.forEach((v, i) => etapes.push(etapeVideo(v, i, false)));
  } else {
    etapes.push(
      {
        id: "campagne-preparer",
        etape: 3,
        titre: "Préparer ta première campagne",
        pourquoi: "Ta campagne est déjà écrite. Il reste à préparer les visuels et à vérifier le ciblage.",
        minutes: 30,
        checklist: ["Choisir une des deux annonces", "Préparer 2 visuels", "Vérifier le ciblage", "Vérifier le budget par jour"],
        validation: "declaration",
        contenu: {
          type: "campagne",
          annonces: [
            { titre: `${produit}, enfin chez toi`, texte: `${p.produit.pourquoi} Livraison suivie et paiement sécurisé. Découvre-le maintenant.` },
            { titre: `${produit} : simple et utile`, texte: "Simple, utile, et livré chez toi. Disponible dès maintenant." },
          ],
          visuels: ["Une photo nette du produit sur fond uni", "Une vidéo de 6 secondes : le produit en action"],
          ciblage: ["France, Belgique, Suisse", "18 à 34 ans", CIBLES[p.niche]],
          budgetParJour: p.budgetPub?.parJour ?? "5 € par jour",
        },
      },
      {
        id: "campagne-lancer",
        etape: 3,
        titre: "Lancer ta campagne",
        pourquoi: "On la lance aujourd’hui, puis on la laisse tourner 3 jours avant de juger.",
        minutes: 25,
        checklist: ["Créer ton compte publicitaire", "Créer la campagne", "Mettre l’annonce et les visuels", "Lancer"],
        validation: "declaration",
        contenu: {
          type: "lancement",
          etapes: [
            "Ouvre le gestionnaire de publicités (Meta ou TikTok) et connecte ton compte.",
            "Crée une campagne avec l’objectif « Ventes ».",
            "Colle le ciblage et le budget par jour préparés hier.",
            "Ajoute ton annonce et tes deux visuels, puis le lien de ta boutique.",
            "Lance, et ne touche à rien pendant 3 jours.",
          ],
        },
      },
      {
        id: "campagne-chiffres",
        etape: 3,
        titre: "Relever tes 3 chiffres",
        pourquoi: "Après 3 jours, 3 chiffres suffisent pour savoir quoi changer.",
        minutes: 10,
        checklist: ["Ouvrir le gestionnaire de publicités", "Relever les vues, les clics et les ajouts au panier"],
        validation: "chiffres",
        contenu: { type: "diagnostic" },
      },
    );
  }

  // Parcours pub : pendant les 3 jours où la campagne tourne, deux vidéos gratuites ; la troisième après les chiffres.
  if (p.voie === "pub") {
    const i = etapes.findIndex((et) => et.id === "campagne-chiffres");
    etapes.splice(i, 0, etapeVideo(videos[0], 0, true), etapeVideo(videos[1], 1, true));
    etapes.push(etapeVideo(videos[2], 2, true));
  }

  etapes.push({
    id: "premiere-vente",
    etape: 4,
    titre: "Ta première vente",
    pourquoi: "On te prévient dès qu’elle arrive. En attendant, continue ton étape du jour.",
    minutes: 15,
    checklist: [],
    validation: "verifiee",
    contenu: {
      type: "attente",
      conseils:
        p.voie === "pub"
          ? ["Laisse ta campagne tourner sans la modifier chaque jour", "Publie une vidéo gratuite tous les 2 jours, en plus de ta pub", "Réponds vite aux messages", "Relève tes chiffres tous les 3 jours"]
          : ["Publie une vidéo par jour, même courte", "Réponds à chaque commentaire", "Reprends l’angle de ta vidéo qui a le mieux marché"],
    },
  });

  return etapes;
}

// ---- Diagnostic de campagne (voie publicité) ----
// Valeurs de départ, à ajuster avec les vrais résultats des utilisateurs.
export const SEUILS = { vuesMin: 500, tauxClicMin: 0.01, tauxPanierMin: 0.05 };

export type Chiffres = { vues: number; clics: number; paniers: number };

export function diagnostiquer(c: Chiffres): { titre: string; action: string; detail: string } {
  if (c.vues < SEUILS.vuesMin) {
    return {
      titre: "Pas encore assez de vues pour juger",
      action: "Laisse tourner ta campagne 1 à 2 jours de plus, sans rien changer.",
      detail: `Moins de ${SEUILS.vuesMin} personnes l’ont vue : c’est trop tôt pour tirer une conclusion.`,
    };
  }
  const surCent = (n: number, sur: number) => Math.round((n / Math.max(sur, 1)) * 100);
  if (c.clics / c.vues < SEUILS.tauxClicMin) {
    return {
      titre: "On voit ton annonce, mais on ne clique pas",
      action: "Change l’accroche et la première image : essaie la deuxième annonce préparée.",
      detail: `Moins d’une personne sur 100 clique (${c.clics} clics pour ${c.vues} vues).`,
    };
  }
  if (c.paniers / Math.max(c.clics, 1) < SEUILS.tauxPanierMin) {
    return {
      titre: "On clique, mais on n’ajoute pas au panier",
      action: "C’est ta page produit qui bloque : ajoute des photos et revois le prix.",
      detail: `Sur 100 personnes qui arrivent sur ta page, ${surCent(c.paniers, c.clics)} ajoutent au panier.`,
    };
  }
  return {
    titre: "On ajoute au panier, mais on n’achète pas encore",
    action: "Rassure au moment de payer : délais de livraison, retours, paiement sécurisé bien visibles.",
    detail: `${c.paniers} ajouts au panier : les gens sont intéressés, il manque la confiance pour finir.`,
  };
}
