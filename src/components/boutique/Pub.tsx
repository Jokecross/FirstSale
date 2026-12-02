"use client";

// Sa première pub (parcours avec budget) ou sa première vidéo (parcours sans budget), avec SES visuels générés
// (lib/visuels.ts) et SES textes (route /api/boutique). Le texte est posé en HTML sur l'image, jamais écrit par l'IA dedans.
// Avant le paiement (`verrou`) : le premier visuel est visible en entier, le reste est flouté et sans le vrai texte.

import { motion } from "motion/react";
import { Check, Copy, Download, Heart, Lock, MessageCircle, Play, Send } from "lucide-react";
import { useState } from "react";
import type { SorteVisuel } from "@/lib/parcours-store";
import { PHOTOS } from "@/lib/catalogue";
import type { Profil } from "@/lib/profil";

/** L'image d'un visuel : la générée si elle est prête, sinon une photo du catalogue (en attendant ou en cas d'échec). */
export function imageDe(p: Profil, sorte: SorteVisuel): { src: string | null; enCours: boolean } {
  const v = p.visuels;
  const generee = v?.images[sorte];
  if (generee) return { src: generee, enCours: false };
  // Pas de visuels pour ces choix (pas lancés, ou d'une autre boutique) : la photo du catalogue, sans attente.
  const enCours = v?.etat[sorte] === "en-cours";
  const vues = PHOTOS[p.produit.id];
  const repli = p.produit.photo ?? (vues ? `/produits/${p.produit.id}/${vues.includes("scene") ? "scene" : "clair"}.jpg` : null);
  return { src: repli, enCours };
}

export function textesPub(p: Profil) {
  return (
    p.textes?.pub ?? {
      titre: p.textes?.accroche ?? p.produit.nom,
      texte: p.produit.pourquoi,
      bouton: "Je le veux",
    }
  );
}

export function textesVideo(p: Profil) {
  return (
    p.textes?.video ?? {
      accroche: `${p.produit.nom} : regarde ça.`,
      plans: [
        `Gros plan sur ${p.produit.nom.toLowerCase()}, dans ta main.`,
        "Montre-le en action, en une seule prise, sans couper.",
        `Termine sur le nom de ta boutique : ${p.nomBoutique}.`,
      ] as [string, string, string],
    }
  );
}

function Fond({ src, enCours, className = "" }: { src: string | null; enCours: boolean; className?: string }) {
  return (
    <div className={`absolute inset-0 bg-[#1b1c24] ${className}`}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- visuel généré (data URL) ou photo locale
        <img src={src} alt="" draggable={false} className={`size-full object-cover transition-[filter] duration-700 ${enCours ? "blur-md brightness-75" : ""}`} />
      )}
      {enCours && (
        <span className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-black/60 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur">
          On génère ce visuel…
        </span>
      )}
    </div>
  );
}

function Avatar({ p }: { p: Profil }) {
  return (
    <span className="flex size-7 flex-none items-center justify-center rounded-full text-[12px] font-bold ring-1 ring-white/40" style={{ background: p.style.accent, color: p.style.surAccent }}>
      {p.nomBoutique.charAt(0).toUpperCase()}
    </span>
  );
}

function Verrou({ texte }: { texte: string }) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/35 p-4 text-center backdrop-blur-[2px]">
      <span className="flex size-10 items-center justify-center rounded-full bg-white/15 text-white">
        <Lock aria-hidden="true" size={18} strokeWidth={2.2} />
      </span>
      <span className="text-[14px] font-semibold text-white">{texte}</span>
    </div>
  );
}

/** Lignes grises à la place d'un texte verrouillé (le vrai texte n'est pas dans la page). */
function Masque({ lignes }: { lignes: number }) {
  return (
    <span className="flex flex-col gap-1.5" aria-hidden="true">
      {Array.from({ length: lignes }, (_, i) => (
        <span key={i} className="h-2.5 rounded-full bg-white/15" style={{ width: `${92 - i * 17}%` }} />
      ))}
    </span>
  );
}

/** Story Instagram / TikTok (9:16) : son visuel, son titre, son bouton. */
function Story({ p }: { p: Profil }) {
  const { src, enCours } = imageDe(p, "vertical");
  const t = textesPub(p);
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[22px] border border-white/15 shadow-[0_30px_70px_-30px_rgba(0,0,0,.9)]">
      <Fond src={src} enCours={enCours} />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/70 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/65 to-transparent" />
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <Avatar p={p} />
        <span className="flex flex-col leading-tight">
          <span className="text-[12px] font-semibold text-white">{p.nomBoutique}</span>
          <span className="text-[11px] text-white/80">Sponsorisé</span>
        </span>
      </div>
      <p className="absolute inset-x-3.5 top-[max(64px,20%)] m-0 text-[clamp(16px,4.4vw,22px)] leading-[1.15] font-extrabold text-balance text-white [text-shadow:0_2px_12px_rgba(0,0,0,.45)]">
        {t.titre}
      </p>
      <span className="absolute inset-x-3 bottom-3 flex min-h-10 items-center justify-center rounded-full bg-white px-3 py-1.5 text-center text-[13px] leading-tight font-bold text-balance text-[#111]">{t.bouton}</span>
    </div>
  );
}

/** Publication du fil (carré) : sa photo mise en scène et le texte de l'annonce. */
function Publication({ p, verrou }: { p: Profil; verrou: boolean }) {
  const { src, enCours } = imageDe(p, "scene");
  const t = textesPub(p);
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-[22px] border border-white/15 bg-[#101118]">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <Avatar p={p} />
        <span className="flex flex-col leading-tight">
          <span className="text-[12px] font-semibold text-white">{p.nomBoutique}</span>
          <span className="text-[11px] text-white/70">Sponsorisé</span>
        </span>
      </div>
      <div className={`relative aspect-square ${verrou ? "blur-[3px]" : ""}`}>
        <Fond src={src} enCours={enCours} />
      </div>
      <div className="flex items-center justify-between px-3 py-2 text-[13px] font-semibold" style={{ background: p.style.accent, color: p.style.surAccent }}>
        {verrou ? "Bouton de ta pub" : t.bouton}
        <span aria-hidden="true">›</span>
      </div>
      <div className="flex gap-3 px-3 pt-2.5 text-white/80" aria-hidden="true">
        <Heart size={17} strokeWidth={2} />
        <MessageCircle size={17} strokeWidth={2} />
        <Send size={17} strokeWidth={2} />
      </div>
      <div className="px-3 pt-2 pb-3.5 text-[13px] leading-snug text-white/90">
        {verrou ? (
          <Masque lignes={3} />
        ) : (
          <>
            <span className="font-semibold">{p.nomBoutique}</span> {t.texte}
          </>
        )}
      </div>
      {verrou && <Verrou texte="Débloquée à la mise en ligne" />}
    </div>
  );
}

/** Miniature de sa première vidéo TikTok (9:16) avec l'accroche à l'écran. */
function Miniature({ p }: { p: Profil }) {
  const { src, enCours } = imageDe(p, "vertical");
  const t = textesVideo(p);
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[22px] border border-white/15 shadow-[0_30px_70px_-30px_rgba(0,0,0,.9)]">
      <Fond src={src} enCours={enCours} />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
      <p className="absolute inset-x-3 top-[max(40px,16%)] m-0 text-center">
        <span className="box-decoration-clone rounded-md bg-white px-1.5 py-0.5 text-[clamp(14px,4.2vw,17px)] leading-[1.6] font-bold text-[#111]">{t.accroche}</span>
      </p>
      {!enCours && (
        <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur" aria-hidden="true">
          <Play size={20} strokeWidth={2} className="translate-x-px fill-white" />
        </span>
      )}
      <span className="absolute bottom-3 left-3 flex items-center gap-2 text-[12px] font-semibold text-white">
        <Avatar p={p} />@{p.nomBoutique.toLowerCase().replace(/[^a-z0-9]+/g, "")}
      </span>
    </div>
  );
}

/** Le script de sa première vidéo : l'accroche et les 3 plans à filmer. */
function Script({ p, verrou }: { p: Profil; verrou: boolean }) {
  const t = textesVideo(p);
  return (
    <div className="relative flex w-full flex-col gap-3 overflow-hidden rounded-[22px] border border-white/15 bg-[#101118] p-4">
      <p className="m-0 text-[13px] font-semibold tracking-[0.04em] text-orange">Ton script</p>
      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-brume">À dire ou écrire à l’écran</span>
        <span className="text-[15px] leading-snug font-semibold text-white">« {t.accroche} »</span>
      </div>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {t.plans.map((plan, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="flex size-6 flex-none items-center justify-center rounded-full bg-white/10 text-[12px] font-bold text-white">{i + 1}</span>
            <span className="min-w-0 flex-1 pt-0.5 text-[14px] leading-snug text-white/90">{verrou && i > 0 ? <Masque lignes={2} /> : plan}</span>
          </li>
        ))}
      </ol>
      {verrou && (
        <span className="mt-1 flex items-center gap-2 text-[13px] text-brume">
          <Lock aria-hidden="true" size={14} strokeWidth={2.2} />
          Plans 2 et 3, son et format : à la mise en ligne
        </span>
      )}
    </div>
  );
}

/** Ses deux visuels côte à côte : story + publication (pub), ou miniature + script (vidéo). */
export function ApercuPub({ p, verrou }: { p: Profil; verrou: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-3 sm:gap-5 lg:grid-cols-[240px_300px] lg:justify-center lg:gap-8">
      {p.voie === "pub" ? (
        <>
          <Story p={p} />
          <Publication p={p} verrou={verrou} />
        </>
      ) : (
        <>
          <Miniature p={p} />
          <Script p={p} verrou={verrou} />
        </>
      )}
    </div>
  );
}

/** Après le paiement : récupérer ses visuels et ses textes. */
export function OutilsPub({ p }: { p: Profil }) {
  const [copie, setCopie] = useState(false);
  const images = (["vertical", "scene", "detail"] as SorteVisuel[]).filter((s) => p.visuels?.images[s]);
  const texte =
    p.voie === "pub"
      ? `${textesPub(p).titre}\n\n${textesPub(p).texte}`
      : `${textesVideo(p).accroche}\n\n${textesVideo(p).plans.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
  const nomFichier = (s: SorteVisuel) => `${p.nomBoutique.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${s === "vertical" ? "story" : s === "scene" ? "mise-en-scene" : "gros-plan"}.jpg`;
  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(texte).then(() => {
            setCopie(true);
            window.setTimeout(() => setCopie(false), 1800);
          });
        }}
        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 text-[15px] font-semibold text-white hover:border-white/45"
      >
        {copie ? <Check aria-hidden="true" size={17} strokeWidth={2.4} /> : <Copy aria-hidden="true" size={17} strokeWidth={2} />}
        {copie ? "Copié" : p.voie === "pub" ? "Copier le texte de la pub" : "Copier le script"}
      </button>
      {images.map((s) => (
        <motion.a
          key={s}
          whileTap={{ scale: 0.97 }}
          href={p.visuels!.images[s]}
          download={nomFichier(s)}
          className="flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 text-[15px] font-semibold text-white no-underline hover:border-white/45"
        >
          <Download aria-hidden="true" size={17} strokeWidth={2} />
          {s === "vertical" ? "Visuel story" : s === "scene" ? "Photo mise en scène" : "Photo gros plan"}
        </motion.a>
      ))}
    </div>
  );
}
