"use client";

// Le dossier de l'utilisateur : son profil (réponses du parcours) + son avancement dans l'espace.
// C'est aussi ce que le coach reçoit, pour qu'il n'ait rien à réexpliquer.
// Si le parcours n'a pas été fait dans ce navigateur, on montre un profil d'exemple, signalé comme tel.

import { useSyncExternalStore } from "react";
import { useEspace, type EtatEspace } from "./espace-store";
import { useParcours, type EtatParcours } from "./parcours-store";
import { profil, type Profil } from "./profil";
import { dureeDe, programme, type SousEtape } from "./programme";
import { QUESTIONS } from "./questions";

export const PARCOURS_EXEMPLE: EtatParcours = {
  idee: "",
  etape: 0,
  choix: { vendre: 2, experience: 0, budget: 0, temps: 0, objectif: 1, revenu: 1, pourquoi: 2, style: 0, produit: 0, formule: 1 },
  multiples: { blocages: [0, 2] },
  prenom: "Léa",
  nom: "Nid Doux",
  email: "",
  accord: true,
  publication: "",
  textes: null,
  entree: null,
  analyse: null,
  photoStudio: "",
  derniereOffre: "",
  payee: true,
  visuels: null,
};

export type Dossier = {
  p: Profil;
  /** Vrai si on montre le profil d'exemple. */
  exemple: boolean;
  etapes: SousEtape[];
  e: EtatEspace;
  /** L'étape du jour : la première non terminée. */
  courante: SousEtape;
  /** Grande étape en cours (1 à 4). */
  grande: number;
  objectif: string;
  /** Ce qu'il aimerait gagner à terme : son ambition, jamais une promesse. */
  revenu: string | null;
  blocages: string[];
};

const rien = () => () => {};
/** Vrai une fois côté navigateur, quand les données gardées ont été relues. */
export const useMonte = () => useSyncExternalStore(rien, () => true, () => false);

export function useDossier(): Dossier {
  const parcoursFait = useParcours();
  const e = useEspace();
  const exemple = !parcoursFait.nom.trim();
  const src = exemple ? PARCOURS_EXEMPLE : parcoursFait;
  const base = profil(src);
  const p: Profil = e.voieForcee ? { ...base, voie: e.voieForcee } : base;
  const etapes = programme(p);
  const courante = etapes.find((s) => !e.faites.includes(s.id)) ?? etapes[etapes.length - 1];
  return {
    p,
    exemple,
    etapes,
    e,
    courante,
    grande: courante.etape,
    objectif: QUESTIONS.objectif.options[src.choix.objectif ?? 1]?.label ?? "Ma première vente",
    revenu: QUESTIONS.revenu.options[src.choix.revenu ?? -1]?.label ?? null,
    blocages: (src.multiples.blocages ?? []).map((i) => QUESTIONS.blocages.options[i]?.label).filter(Boolean),
  };
}

/** Résumé du dossier envoyé au coach (texte simple, en français). */
export function resumePourCoach(d: Dossier, sujet?: SousEtape): string {
  const faites = d.etapes.filter((s) => d.e.faites.includes(s.id)).map((s) => s.titre);
  const lignes = [
    `Prénom : ${d.p.prenom || "inconnu"}`,
    `Boutique : ${d.p.nomBoutique} (style ${d.p.style.nom.toLowerCase()})`,
    `Univers : ${d.p.nicheLabel}`,
    `Produit : ${d.p.produit.nom}, prix de vente conseillé ${d.p.produit.prix}`,
    `Voie : ${d.p.voie === "pub" ? "publicité payante" : "contenu gratuit sur TikTok et Instagram"}`,
    `Temps disponible : ${d.p.heures} par semaine (étape du jour d'environ ${dureeDe(d.courante, d.p)} min)`,
    `Objectif à 30 jours : ${d.objectif}`,
    ...(d.revenu ? [`Ce qu'il aimerait gagner à terme (son ambition, ne jamais la promettre ni l'estimer) : ${d.revenu}`] : []),
    d.blocages.length ? `Ce qui l'a retenu jusqu'ici : ${d.blocages.join(" ; ")}` : "",
    `Étapes déjà faites : ${faites.length ? faites.join(" ; ") : "aucune"}`,
    `Étape du jour : ${d.courante.titre}`,
    d.e.chiffres
      ? `Chiffres de sa campagne : ${d.e.chiffres.vues} vues, ${d.e.chiffres.clics} clics, ${d.e.chiffres.paniers} ajouts au panier`
      : "",
    sujet ? `Il a appuyé sur « Je suis bloqué » sur l'étape : ${sujet.titre}. Liste de cette étape : ${sujet.checklist.join(" ; ")}` : "",
  ];
  return lignes.filter(Boolean).join("\n");
}
