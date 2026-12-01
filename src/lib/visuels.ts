"use client";

// Génère les visuels de SA boutique avant le paiement (route /api/visuel), à partir de la photo studio de son produit :
// mise en scène dans l'ambiance de sa boutique, gros plan, et une image au format story pour sa première pub
// (ou la miniature de sa première vidéo). Lancé dès qu'il a choisi son produit ; ça continue pendant qu'il avance.
// Une seule fois par produit + style + couleur (cleVisuels) ; 3 images, environ 0,06 $ par boutique.

import { parcours, type EtatParcours, type SorteVisuel } from "./parcours-store";
import { PHOTOS } from "./catalogue";
import { cleVisuels, type Profil } from "./profil";

const SORTES: SorteVisuel[] = ["scene", "detail", "vertical"];

/** Une photo du site, téléchargée puis convertie en data URL (un simple `new Image()` est parfois abandonné en ligne). */
async function enDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob();
  return await new Promise((ok, ko) => {
    const lecteur = new FileReader();
    lecteur.onload = () => ok(String(lecteur.result));
    lecteur.onerror = ko;
    lecteur.readAsDataURL(blob);
  });
}

/** Charge une image (URL ou data URL) et la renvoie en JPEG, réduite à `cote` px au plus. */
async function reduire(source: string, cote: number, qualite: number): Promise<string | null> {
  try {
    const src = source.startsWith("data:") ? source : await enDataUrl(source);
    const img = new Image();
    img.src = src;
    await img.decode();
    const r = Math.min(1, cote / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * r);
    c.height = Math.round(img.height * r);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", qualite);
  } catch {
    return null;
  }
}

/** La photo de départ : la photo studio de son produit (collé ou du catalogue). */
function photoDeDepart(p: Profil): string | null {
  if (p.produit.photo) return p.produit.photo;
  return PHOTOS[p.produit.id] ? `/produits/${p.produit.id}/clair.jpg` : null;
}

/** Choix déjà lancés dans cette page (après un rechargement, on reprend ce qui manque). */
const lances = new Set<string>();

/** Lance la génération si elle n'est pas déjà faite ou en cours pour ces choix. */
export function lancerVisuels(p: Profil, e: EtatParcours) {
  const cle = cleVisuels(p);
  // Déjà lancé dans cette page pour ces choix (et pas remplacé depuis par d'autres choix) : rien à faire.
  if (lances.has(cle) && e.visuels?.cle === cle) return;
  // Produit collé : on attend sa photo studio, meilleure base que la capture.
  if (p.produit.id === "perso" && e.photoStudio === "en-cours") return;
  lances.add(cle);
  // Mêmes choix qu'avant un rechargement : on garde les visuels prêts et on refait les autres.
  const prets = e.visuels?.cle === cle ? e.visuels.images : {};
  const aFaire = SORTES.filter((s) => !prets[s]);
  if (!aFaire.length) return;
  const depart = photoDeDepart(p);
  parcours.debutVisuels(cle, prets);
  void (async () => {
    const image = depart ? await reduire(depart, 1024, 0.88) : null;
    await Promise.all(
      aFaire.map(async (sorte) => {
        try {
          if (!image) throw new Error("pas de photo");
          const r = await fetch("/api/visuel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image, sorte, nom: p.produit.nom, ambiance: p.style.id, couleur: p.style.accent }),
          });
          if (!r.ok) throw new Error(String(r.status));
          const { visuel } = (await r.json()) as { visuel: string };
          // Gardé dans le navigateur (sessionStorage) : on l'allège.
          parcours.ajouterVisuel(cle, sorte, await reduire(visuel, sorte === "vertical" ? 1100 : 900, 0.82));
        } catch {
          parcours.ajouterVisuel(cle, sorte, null);
        }
      }),
    );
  })();
}
