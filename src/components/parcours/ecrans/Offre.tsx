"use client";

// Phase 7 — L'offre : écran 20. Les prix, la garantie et les mentions légales sont à fixer
// (src/lib/a-fixer.ts) : ils s'affichent entre crochets tant qu'ils ne le sont pas.
//
// Ce qui donne envie de payer, sans pression inventée : sa boutique est déjà là (miniature + ce qu'il a choisi),
// ce qu'il obtient est concret (4 blocs), la formule recommandée est claire, la garantie est visible.

import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clapperboard,
  CreditCard,
  Lock,
  Megaphone,
  MessageCircle,
  Package,
  Palette,
  Route,
  ShieldCheck,
  Store,
  Type,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { ApercuBoutique } from "@/components/boutique/ApercuBoutique";
import { Telephone } from "@/components/boutique/Cadres";
import {
  BUDGET_PUB,
  FORMULE_RECOMMANDEE,
  FORMULES,
  GARANTIE,
  GARANTIE_DETAIL,
  MENTION_PAIEMENT,
  REPONSE_ARRET,
} from "@/lib/a-fixer";
import { echosOffre, objectifDe, type Echo } from "@/lib/echos";
import { parcours, type EtatParcours } from "@/lib/parcours-store";
import type { Profil } from "@/lib/profil";
import { AFixer, COURBE, Encadre, NotePrototype, TITRE } from "../ui";

const MOYENS = ["Carte", "Apple Pay", "Google Pay"];

function Titre({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 text-sm font-semibold tracking-[0.04em] text-brume">
      {children}
    </p>
  );
}

function Apparait({
  children,
  delai = 0,
  className = "",
}: {
  children: ReactNode;
  delai?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: COURBE, delay: delai }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Inclus({
  inclus,
}: {
  inclus: { icone: LucideIcon; titre: string; detail: string }[];
}) {
  return (
    <Apparait delai={0.1} className="flex flex-col gap-3">
      <Titre>Dans toutes les formules</Titre>
      <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
        {inclus.map(({ icone: Icone, titre, detail }) => (
          <li
            key={titre}
            className="flex items-start gap-3 rounded-[var(--r-case)] border border-[var(--trait)] bg-white/[.04] p-3.5"
          >
            <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-white text-nuit">
              <Icone aria-hidden="true" size={19} strokeWidth={2} />
            </span>
            <span className="flex flex-col gap-0.5 pt-0.5">
              <span className="text-[16px] leading-snug font-semibold">
                {titre}
              </span>
              <span className="text-[14px] leading-snug text-brume">
                {detail}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Apparait>
  );
}

/** Ce qu'il nous a dit pendant le parcours, et ce que FirstShop y répond. */
function TuNousAsDit({ echos, prenom }: { echos: Echo[]; prenom: string }) {
  if (!echos.length) return null;
  return (
    <Apparait delai={0.08} className="flex flex-col gap-3">
      <Titre>{prenom ? `${prenom}, tu nous as dit` : "Tu nous as dit"}</Titre>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {echos.map((x) => (
          <li
            key={x.dit}
            className="flex flex-col gap-1.5 rounded-[var(--r-case)] border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] p-3.5"
          >
            <span className="text-[15px] leading-snug text-brume">« {x.dit} »</span>
            <span className="flex items-start gap-2.5 text-[16px] leading-snug font-semibold">
              <ArrowRight aria-hidden="true" size={17} strokeWidth={2.4} className="mt-[3px] flex-none text-orange" />
              {x.reponse}
            </span>
          </li>
        ))}
      </ul>
    </Apparait>
  );
}

export function EcranOffre({ e, p }: { e: EtatParcours; p: Profil }) {
  const formule = e.choix.formule ?? FORMULE_RECOMMANDEE;
  const [moyen, setMoyen] = useState(0);
  const echos = echosOffre(e, p);
  const objectif = objectifDe(e);

  const choisi: { icone: LucideIcon; label: string; valeur: string }[] = [
    { icone: Palette, label: "Style", valeur: p.style.nom },
    { icone: Type, label: "Nom", valeur: p.nomBoutique },
    { icone: Package, label: "Produit", valeur: p.produit.nom },
  ];

  const inclus: { icone: LucideIcon; titre: string; detail: string }[] = [
    {
      icone: Store,
      titre: "Ta boutique en ligne en 24 h",
      detail: "Celle que tu viens de créer",
    },
    {
      icone: Route,
      titre: e.choix.objectif === 3 ? "Ton parcours, en apprenant en faisant" : `Ton parcours vers ${objectif}`,
      detail: `Une étape par jour, guidée, pour tes ${p.heures} par semaine`,
    },
    {
      icone: MessageCircle,
      titre: "Ton coach, dès que tu coinces",
      detail: "Il connaît ta boutique et ton produit",
    },
    p.voie === "pub"
      ? {
          icone: Megaphone,
          titre: "Tes campagnes, prêtes à lancer",
          detail: "Textes et réglages à copier",
        }
      : {
          icone: Clapperboard,
          titre: "Les scripts de tes vidéos",
          detail: "Le texte et le format à copier",
        },
  ];

  const faq = [
    {
      q: "Pourquoi pas juste ChatGPT ou YouTube ?",
      r: "Ils donnent des idées et des conseils, puis te laissent seul. FirstShop met ta boutique en ligne et te dit quoi faire chaque jour, jusqu’à ta première vente.",
    },
    {
      q: "Je peux arrêter quand je veux ?",
      r: <AFixer>{REPONSE_ARRET}</AFixer>,
    },
    {
      q: "Et si je n’ai aucun budget pub ?",
      r: "Ton parcours passe par le contenu gratuit sur TikTok et Instagram : chaque jour, le script et le format à copier.",
    },
    {
      q: "Et si je veux changer de produit ?",
      r: "Tu peux en changer ensuite : on t’en propose d’autres pour ton univers.",
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:items-start lg:gap-14">
      {/* ------------------------------------------------ Gauche : sa boutique et ce qu'il obtient */}
      <div className="flex flex-col gap-7 lg:sticky lg:top-8">
        <Apparait className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[linear-gradient(160deg,#1c1828_0%,#101119_65%)] p-4 sm:p-5">
          <span
            aria-hidden="true"
            className="absolute -top-20 -left-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(255,154,77,.25),transparent_70%)]"
          />
          <div className="relative flex items-center gap-4 sm:gap-6">
            <div className="w-[96px] flex-none -rotate-3 sm:w-[124px]">
              <Telephone
                fond={p.style.fond}
                texte={p.style.texte}
                rapport="9/17"
                mini
              >
                <ApercuBoutique
                  style={p.style}
                  nom={p.nomBoutique}
                  niche={p.niche}
                  vedette={p.produit} textes={p.textes}
                />
              </Telephone>
            </div>
            <div className="flex min-w-0 flex-col gap-2.5">
              <span className="flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3 py-1 text-[13px] font-semibold text-creme">
                <span className="size-2 rounded-full bg-orange shadow-[0_0_8px_rgba(255,154,77,.9)]" />
                Prête, pas encore en ligne
              </span>
              <h1 className={`${TITRE} !text-[clamp(26px,6.4vw,38px)]`}>
                Mets {p.nomBoutique} en ligne
              </h1>
            </div>
          </div>
          {/* Ce qu'il a déjà choisi */}
          <div className="relative mt-4 grid grid-cols-3 gap-2">
            {choisi.map(({ icone: Icone, label, valeur }) => (
              <div
                key={label}
                className="flex min-w-0 flex-col gap-1 rounded-2xl border border-white/10 bg-black/25 p-3"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-brume">
                  <Icone aria-hidden="true" size={14} strokeWidth={2} />
                  {label}
                  <Check
                    aria-hidden="true"
                    size={14}
                    strokeWidth={3}
                    className="ml-auto text-orange"
                  />
                </span>
                <span className="line-clamp-2 text-[15px] leading-snug font-semibold">
                  {valeur}
                </span>
              </div>
            ))}
          </div>
        </Apparait>

        {/* Ordinateur : à gauche, les prix restent visibles à droite */}
        <div className="hidden lg:block">
          <TuNousAsDit echos={echos} prenom={p.prenom} />
        </div>

        <div className="hidden lg:block">
          <Inclus inclus={inclus} />
        </div>
      </div>

      {/* ------------------------------------------------ Droite : formule, garantie, paiement */}
      <div className="flex flex-col gap-7">
        <Apparait delai={0.15} className="flex flex-col gap-3">
          <Titre>Choisis ta formule</Titre>
          <div
            role="radiogroup"
            aria-label="Formule"
            className="flex flex-col gap-3"
          >
            {FORMULES.map((f, i) => {
              const choisie = formule === i;
              const miseEnAvant = i === FORMULE_RECOMMANDEE;
              const lignes = [
                f.plus.produits,
                f.plus.photos,
                p.voie === "pub" ? f.plus.pub : f.plus.contenu,
              ];
              return (
                <div
                  key={f.id}
                  className={`relative rounded-[24px] p-[1.5px] ${
                    miseEnAvant
                      ? "mt-3 bg-[linear-gradient(135deg,#FFE9CF,#FF9A4D_50%,#FF5FA8)] shadow-[0_24px_60px_-28px_rgba(255,120,90,.7)]"
                      : ""
                  }`}
                >
                  {miseEnAvant && (
                    <span className="absolute -top-3 left-4 z-10 rounded-full bg-[linear-gradient(90deg,#FFE9CF,#FF9A4D)] px-3 py-0.5 text-[13px] font-bold text-nuit">
                      Recommandée
                    </span>
                  )}
                  <motion.button
                    type="button"
                    role="radio"
                    aria-checked={choisie}
                    onClick={() => parcours.choisir("formule", i)}
                    whileTap={{ scale: 0.985 }}
                    className={`flex w-full cursor-pointer flex-col items-stretch gap-3.5 rounded-[23px] border px-4 text-left text-white transition-[border-color,background-color] duration-200 ${
                      miseEnAvant
                        ? "border-transparent bg-[#12121b] py-5"
                        : "border-[var(--trait)] bg-[#0d0e15] py-4 hover:border-white/30"
                    } ${choisie ? "!bg-[#1d1c27]" : ""} ${choisie && !miseEnAvant ? "!border-white" : ""}`}
                  >
                    <span className="flex w-full items-center gap-4">
                      <span
                        aria-hidden="true"
                        className={`flex size-[24px] flex-none items-center justify-center rounded-full border-2 ${choisie ? "border-white bg-white" : "border-white/30"}`}
                      >
                        {choisie && (
                          <Check
                            size={15}
                            strokeWidth={3.2}
                            className="text-nuit"
                          />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-[18px] font-bold">{f.nom}</span>
                        <span className="text-[14px] leading-snug text-brume">
                          {f.detail}
                        </span>
                      </span>
                      <span className="flex flex-none flex-col items-end gap-0.5 text-right">
                        <span
                          className={`font-bold ${miseEnAvant ? "text-[24px]" : "text-[20px]"}`}
                        >
                          <AFixer>{f.prixParJour}</AFixer>
                          <span className="ml-1 text-[14px] font-medium text-brume">
                            / jour
                          </span>
                        </span>
                        <span className="text-[14px] text-brume">
                          <AFixer>{f.total}</AFixer>
                          {f.parMois && <> · {f.parMois}/mois</>}
                        </span>
                      </span>
                    </span>
                    {/* Le détail s'affiche sur la formule recommandée et sur celle qu'on choisit */}
                    {(miseEnAvant || choisie) && (
                      <ul className="m-0 flex w-full list-none flex-col gap-1.5 border-t border-white/10 p-0 pt-3.5">
                        {lignes.map((l) => (
                          <li
                            key={l}
                            className={`flex items-start gap-2.5 text-[15px] leading-snug ${miseEnAvant ? "text-white" : "text-brume"}`}
                          >
                            <Check
                              aria-hidden="true"
                              size={16}
                              strokeWidth={2.6}
                              className={`mt-[2px] flex-none ${miseEnAvant ? "text-orange" : "text-white/50"}`}
                            />
                            {l}
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.button>
                </div>
              );
            })}
          </div>
        </Apparait>

        {/* Garantie, juste sous le prix, en clair et en taille normale */}
        <Apparait
          delai={0.2}
          className="relative flex items-start gap-4 overflow-hidden rounded-[22px] border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] p-5"
        >
          <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-white text-nuit">
            <ShieldCheck aria-hidden="true" size={24} strokeWidth={1.9} />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold tracking-[0.06em] text-orange uppercase">
              Garantie
            </span>
            <span className="text-[19px] leading-snug font-bold">
              {GARANTIE}
            </span>
            <span className="text-[15px] leading-normal text-brume">
              {GARANTIE_DETAIL}
            </span>
          </span>
        </Apparait>

        {/* Mobile : ses réponses juste après le prix et la garantie */}
        <div className="lg:hidden">
          <TuNousAsDit echos={echos} prenom={p.prenom} />
        </div>

        {/* Budget pub annoncé avant le paiement (parcours publicité) */}
        {p.voie === "pub" && (
          <Encadre icone={Megaphone}>
            En plus de l’abonnement, prévois un budget pub d’environ{" "}
            <AFixer>{BUDGET_PUB}</AFixer> pour tester ton premier produit.
          </Encadre>
        )}

        {/* Mobile : ce qui est inclus, après le prix et la garantie */}
        <div className="lg:hidden">
          <Inclus inclus={inclus} />
        </div>

        {/* Paiement */}
        <div className="flex flex-col gap-3">
          <Titre>Paiement</Titre>
          <div
            role="radiogroup"
            aria-label="Moyen de paiement"
            className="grid grid-cols-3 gap-2"
          >
            {MOYENS.map((m, i) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={moyen === i}
                onClick={() => setMoyen(i)}
                className={`flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-[15px] font-semibold transition-colors ${
                  moyen === i
                    ? "border-white bg-white text-nuit"
                    : "border-[var(--trait)] bg-white/[.05] text-white hover:border-white/30"
                }`}
              >
                {i === 0 && (
                  <CreditCard aria-hidden="true" size={17} strokeWidth={2} />
                )}
                {m}
              </button>
            ))}
          </div>
          <label
            id="accord"
            className={`flex cursor-pointer items-start gap-3 rounded-[var(--r-case)] border p-4 text-[15px] leading-normal transition-colors ${
              e.accord
                ? "border-white/30 bg-white/[.06] text-white"
                : "border-[var(--trait)] bg-[var(--voile)] text-brume"
            }`}
          >
            <input
              type="checkbox"
              checked={e.accord}
              onChange={(ev) => parcours.accepter(ev.target.checked)}
              className="mt-0.5 size-5 flex-none cursor-pointer accent-white"
            />
            <span>
              <AFixer>{MENTION_PAIEMENT}</AFixer>
            </span>
          </label>
          {!e.accord && (
            <p className="m-0 -mt-1 text-[14px] text-orange">
              Coche la case pour pouvoir mettre ta boutique en ligne.
            </p>
          )}
          <p className="m-0 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[14px] text-brume">
            <span className="flex items-center gap-1.5">
              <Lock aria-hidden="true" size={14} strokeWidth={2.2} />
              Paiement sécurisé
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck
                aria-hidden="true"
                size={15}
                strokeWidth={2.2}
                className="text-orange"
              />
              En ligne en 24 h, ou remboursé
            </span>
          </p>
          <NotePrototype>
            aucun paiement n’est encaissé, le bouton simule la mise en ligne.
          </NotePrototype>
        </div>

        {/* Questions fréquentes, repliées */}
        <div className="flex flex-col gap-2">
          <Titre>Questions fréquentes</Titre>
          {faq.map((f) => (
            <details
              key={f.q}
              className="group rounded-[var(--r-case)] border border-[var(--trait)] bg-[var(--voile)] [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[16px] font-semibold">
                {f.q}
                <ChevronDown
                  aria-hidden="true"
                  size={18}
                  className="flex-none text-brume transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="m-0 px-4 pb-4 text-[16px] leading-normal text-brume">
                {f.r}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
