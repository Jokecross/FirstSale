"use client";

// Onglet « Ma pub » (parcours publicité) ou « Mes vidéos » (parcours contenu gratuit) :
// sa pub finie à télécharger (visuel + titre + bouton, fabriquée dans le navigateur : aucun coût),
// en story 1080 × 1920 et en carré 1080 × 1080, et ses textes à copier.

import { Download } from "lucide-react";
import { useState } from "react";
import { ApercuPub, imageDe, OutilsPub, textesPub, textesVideo } from "@/components/boutique/Pub";
import { slug } from "@/lib/catalogue";
import { programme, type Script } from "@/lib/programme";
import { useDossier, useMonte } from "@/lib/dossier";
import type { Profil } from "@/lib/profil";
import { ACopier } from "./communs";

type Format = "story" | "carre";

function charger(src: string) {
  return new Promise<HTMLImageElement>((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = src;
  });
}

/** Coupe un texte en lignes qui tiennent dans `largeur`. */
function lignes(ctx: CanvasRenderingContext2D, texte: string, largeur: number) {
  const mots = texte.split(/\s+/);
  const res: string[] = [];
  let ligne = "";
  for (const m of mots) {
    const essai = ligne ? `${ligne} ${m}` : m;
    if (ctx.measureText(essai).width > largeur && ligne) {
      res.push(ligne);
      ligne = m;
    } else ligne = essai;
  }
  if (ligne) res.push(ligne);
  return res;
}

/** Fabrique l'image finale de sa pub (ou de sa miniature vidéo) et la télécharge. */
async function telecharger(p: Profil, format: Format) {
  const L = 1080;
  const H = format === "story" ? 1920 : 1080;
  const { src } = imageDe(p, format === "story" ? "vertical" : "scene");
  if (!src) return;
  const img = await charger(src);
  const canvas = document.createElement("canvas");
  canvas.width = L;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  // Image en mode « couvrir »
  const r = Math.max(L / img.width, H / img.height);
  ctx.drawImage(img, (L - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r);
  const police = getComputedStyle(document.body).fontFamily;
  const pub = p.voie === "pub";
  const titre = pub ? textesPub(p).titre : textesVideo(p).accroche;

  // Voile en haut pour lire le titre, et en bas pour le bouton
  const haut = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  haut.addColorStop(0, "rgba(0,0,0,.7)");
  haut.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haut;
  ctx.fillRect(0, 0, L, H * 0.5);
  const bas = ctx.createLinearGradient(0, H * 0.66, 0, H);
  bas.addColorStop(0, "rgba(0,0,0,0)");
  bas.addColorStop(1, "rgba(0,0,0,.6)");
  ctx.fillStyle = bas;
  ctx.fillRect(0, H * 0.66, L, H * 0.34);

  // Titre
  const taille = format === "story" ? 92 : 76;
  ctx.font = `800 ${taille}px ${police}`;
  ctx.textBaseline = "top";
  const marge = 80;
  const debut = format === "story" ? 300 : 110;
  lignes(ctx, titre, L - marge * 2)
    .slice(0, 4)
    .forEach((l, i) => {
      if (pub) {
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "rgba(0,0,0,.45)";
        ctx.shadowBlur = 24;
        ctx.fillText(l, marge, debut + i * taille * 1.15);
        ctx.shadowBlur = 0;
      } else {
        const w = ctx.measureText(l).width;
        ctx.fillStyle = "#fff";
        ctx.fillRect((L - w) / 2 - 18, debut + i * taille * 1.3 - 8, w + 36, taille * 1.2);
        ctx.fillStyle = "#111";
        ctx.fillText(l, (L - w) / 2, debut + i * taille * 1.3);
      }
    });

  // Bouton (pub) ou nom de la boutique (vidéo)
  if (pub) {
    const bouton = textesPub(p).bouton;
    const hB = format === "story" ? 130 : 110;
    const yB = H - hB - (format === "story" ? 140 : 70);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(marge, yB, L - marge * 2, hB, hB / 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.font = `700 ${Math.round(hB * 0.36)}px ${police}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(bouton, L / 2, yB + hB / 2);
  } else {
    ctx.fillStyle = "#fff";
    ctx.font = `700 46px ${police}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(`@${p.nomBoutique.toLowerCase().replace(/[^a-z0-9]+/g, "")}`, marge, H - 90);
  }

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/jpeg", 0.92);
  a.download = `${slug(p.nomBoutique)}-${pub ? "pub" : "miniature"}-${format === "story" ? "story" : "carre"}.jpg`;
  a.click();
}

export function MaPubOnglet() {
  const monte = useMonte();
  const d = useDossier();
  const [enCours, setEnCours] = useState<Format | null>(null);
  if (!monte) return null;
  const p = d.p;
  const pub = p.voie === "pub";

  async function lancer(f: Format) {
    setEnCours(f);
    try {
      await telecharger(p, f);
    } finally {
      setEnCours(null);
    }
  }

  const bouton =
    "flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-5 text-[15px] font-semibold text-nuit transition-transform hover:-translate-y-px disabled:opacity-60";

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div>
        <h1 className="m-0 text-[clamp(28px,7vw,40px)] leading-[1.1] font-bold tracking-[-0.03em]">{pub ? "Ma pub" : "Mes vidéos"}</h1>
        <p className="m-0 mt-1.5 text-[16px] text-brume">
          {pub ? "Ta première pub, prête à publier. On la lance ensemble dans ton étape du jour." : "Ta première vidéo : la miniature et le script. Tu la filmes dans ton étape du jour."}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[580px_minmax(0,1fr)] xl:items-start xl:gap-10">
        <ApercuPub p={p} verrou={false} />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-[22px] border border-white/10 bg-white/[.03] p-4">
            <p className="m-0 text-[16px] font-semibold text-white">{pub ? "Ta pub finie, à télécharger" : "Ta miniature finie, à télécharger"}</p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" disabled={enCours !== null} onClick={() => lancer("story")} className={bouton}>
                <Download aria-hidden="true" size={16} strokeWidth={2.2} /> {enCours === "story" ? "Préparation…" : "Format story"}
              </button>
              {pub && (
                <button type="button" disabled={enCours !== null} onClick={() => lancer("carre")} className={bouton}>
                  <Download aria-hidden="true" size={16} strokeWidth={2.2} /> {enCours === "carre" ? "Préparation…" : "Format carré"}
                </button>
              )}
            </div>
          </div>
          {pub ? (
            <>
              <ACopier id="pub-titre" titre="Titre de ta pub" texte={textesPub(p).titre} />
              <ACopier id="pub-texte" titre="Texte de ta pub" texte={textesPub(p).texte} />
            </>
          ) : (
            <>
              <ACopier id="video-accroche" titre="Ton accroche (les 2 premières secondes)" texte={textesVideo(p).accroche} />
              <ACopier id="video-plans" titre="Tes 3 plans à filmer" texte={textesVideo(p).plans.map((x, i) => `${i + 1}. ${x}`).join("\n")} />
            </>
          )}
          {p.visuels && Object.keys(p.visuels.images).length > 0 && (
            <div>
              <p className="m-0 mb-2 text-[14px] text-brume">Les photos seules :</p>
              <OutilsPub p={p} />
            </div>
          )}
        </div>
      </div>

      {pub && <VideosGratuites p={p} />}
    </div>
  );
}

/** Parcours pub : les vidéos gratuites (TikTok, Instagram) à publier en plus de la pub. */
function VideosGratuites({ p }: { p: Profil }) {
  const scripts = programme(p)
    .map((s) => s.contenu)
    .filter((c): c is Script => c?.type === "script");
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="m-0 text-[22px] font-bold text-white">Et tes vidéos gratuites</h2>
        <p className="m-0 mt-1 text-[15px] text-brume">
          En plus de ta pub, publie ces vidéos sur TikTok et Instagram : des clients en plus, sans payer. Chacune revient dans ton étape du jour.
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {scripts.map((sc, i) => (
          <div key={sc.angle} className="flex flex-col gap-3 rounded-[22px] border border-white/10 bg-white/[.03] p-4">
            <p className="m-0 text-[13px] font-semibold tracking-[0.04em] text-orange">Vidéo {i + 1} · {sc.angle}</p>
            <p className="m-0 text-[16px] font-semibold text-white">« {sc.accroche} »</p>
            <ol className="m-0 flex flex-col gap-1.5 pl-5 text-[14px] leading-snug text-white/85">
              {sc.plans.map((pl) => (
                <li key={pl.quoi}>
                  {pl.quoi} <span className="text-[#8f95ad]">({pl.duree})</span>
                </li>
              ))}
            </ol>
            <ACopier id={`desc-${i}`} titre="Description à coller" texte={sc.description} />
          </div>
        ))}
      </div>
    </section>
  );
}
