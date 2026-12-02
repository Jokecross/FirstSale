"use client";

// Le parcours complet, de la question 1 au partage de la boutique (docs/ONBOARDING-COMPLET.md).
// Ce composant tient le cadre : barre de progression par phase, transitions entre écrans,
// bouton du bas. Chaque écran est dans ./ecrans.

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { FORMULES, FORMULE_RECOMMANDEE } from "@/lib/a-fixer";
import { AUTOMATIQUES, ETAPES, PHASES, indexDe, visible } from "@/lib/etapes";
import { attendrePaiement } from "@/lib/paiement";
import { etatActuel, parcours, useParcours, type EtatParcours } from "@/lib/parcours-store";
import { DERNIERE_OFFRE } from "@/lib/whop-formules";
import { profil } from "@/lib/profil";
import { lancerVisuels } from "@/lib/visuels";
import { demarrerSauvegarde, reprendre, useReprise } from "@/lib/sauvegarde";
import { QUESTIONS } from "@/lib/questions";
import { EcranPartage } from "./ecrans/Apres";
import { EcranIdentite, EcranNom, EcranProduit, EcranStyle } from "./ecrans/Boutique";
import { EcranCompte, emailValide } from "./ecrans/Compte";
import { EcranOffre } from "./ecrans/Offre";
import { EcranAttente, EcranDepart, EcranVoie } from "./ecrans/PointDeDepart";
import { EcranAide, EcranPrenom, EcranQuestion } from "./ecrans/Questions";
import { EcranGeneration, EcranMaBoutique } from "./ecrans/Generation";
import { EcranAnalyse } from "./ecrans/Analyse";
import { EcranCreation } from "./ecrans/Creation";
import { EcranRevelation } from "./ecrans/Revelation";
import { EcranFranchise, EcranSuite } from "./ecrans/Suite";
import { FenetreDerniereOffre } from "./DerniereOffre";
import { FeuillePaiement, type EtatPaiement } from "./Paiement";
import { COURBE } from "./ui";

// Chaque écran apparaît en montant légèrement ; en revenant en arrière, il descend.
const ecran = {
  entree: (sens: number) => ({ opacity: 0, y: sens >= 0 ? 16 : -16 }),
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: COURBE } },
  sortie: (sens: number) => ({ opacity: 0, y: sens >= 0 ? -8 : 8, transition: { duration: 0.18, ease: "easeIn" as const } }),
};

const rien = () => () => {};
/** Vrai une fois côté navigateur, quand les réponses gardées ont été relues. */
const useMonte = () => useSyncExternalStore(rien, () => true, () => false);

/** `garde` : identifiant d'un élément à montrer si on clique alors qu'il manque quelque chose (le bouton reste blanc). */
type Pied = { label: string; actif: boolean; garde?: string } | null;

/** Écrans qui s'élargissent sur ordinateur (aperçus de boutique, offre). */
const LARGES = new Set(["style", "identite", "nom", "produit", "creation", "revelation", "offre", "generation", "maboutique"]);

/** Le bouton du bas de chaque écran (null : l'écran avance seul ou a ses propres boutons). */
function pied(i: number, e: EtatParcours): Pied {
  const et = ETAPES[i];
  if (et.type === "question") {
    const actif = QUESTIONS[et.id].type === "multiple" ? (e.multiples[et.id]?.length ?? 0) > 0 : e.choix[et.id] !== undefined;
    return { label: "Continuer", actif };
  }
  switch (et.id) {
    case "prenom":
      return { label: "Continuer", actif: e.prenom.trim().length > 0 };
    case "depart":
      return { label: "Voir mon parcours", actif: true };
    case "voie":
      return { label: "Créer ma boutique", actif: true };
    case "style":
      return { label: "Continuer", actif: e.choix.modele !== undefined };
    case "identite":
      return { label: "Continuer", actif: true };
    case "aide":
      return { label: "Continuer", actif: e.choix.aide !== undefined };
    case "analyse":
      return e.analyse ? { label: "Continuer", actif: true } : null;
    case "nom":
      return { label: "Continuer", actif: e.nom.trim().length > 0 };
    case "produit":
      // Pas de bouton pendant la recherche : il apparaît quand un produit est choisi.
      return e.choix.produit === undefined && e.choix.monProduit !== 1 ? null : { label: "Continuer", actif: true };
    case "compte":
      return { label: "Sauvegarder ma boutique", actif: emailValide(e.email) };
    case "revelation":
      return { label: "Mettre ma boutique en ligne", actif: true };
    case "suite":
      return { label: "Continuer", actif: true };
    case "franchise":
      return { label: "Je suis prêt", actif: true };
    case "offre":
      return {
        label:
          e.derniereOffre === "acceptee"
            ? `Mettre en ligne · ${DERNIERE_OFFRE.prix} le 1er mois`
            : `Mettre en ligne · ${FORMULES[e.choix.formule ?? FORMULE_RECOMMANDEE].total}`,
        actif: true,
        garde: e.accord ? undefined : "accord",
      };
    default:
      return null; // attente, generation, maboutique (bouton « Publier »), partage
  }
}

function BarreDePhases({ i }: { i: number }) {
  const phase = ETAPES[i].phase;
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex gap-1.5" role="progressbar" aria-label="Progression" aria-valuemin={1} aria-valuemax={PHASES.length} aria-valuenow={phase}>
        {PHASES.map((ph) => {
          const dansPhase = ETAPES.map((et, k) => ({ et, k })).filter(({ et }) => et.phase === ph.n);
          const faites = dansPhase.filter(({ k }) => k <= i).length;
          const part = ph.n < phase ? 1 : ph.n > phase ? 0 : faites / dansPhase.length;
          return (
            <div key={ph.n} className="h-1.5 flex-1 rounded-full bg-white/[.12]">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: "linear-gradient(90deg,#FFE9CF,#FF9A4D 50%,#FF5FA8)",
                  boxShadow: part > 0 ? "0 0 12px rgba(255,120,90,.5)" : "none",
                }}
                initial={false}
                animate={{ width: `${part * 100}%` }}
                transition={{ duration: 0.45, ease: COURBE }}
              />
            </div>
          );
        })}
      </div>
      <p className="m-0 text-sm font-medium text-brume" aria-live="polite">
        {PHASES[phase - 1]?.nom}
      </p>
    </div>
  );
}

/** Au retour de la banque, Whop ajoute ?retour=paiement&payment=pay_…&status=succeeded|failed|canceled. */
function lireRetourBanque(): { id: string | null; statut: string | null } | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  return q.get("retour") === "paiement" ? { id: q.get("payment"), statut: q.get("status") } : null;
}

export function Parcours() {
  const e = useParcours();
  const monte = useMonte();
  const router = useRouter();
  const [sens, setSens] = useState(1);
  const i = Math.min(Math.max(e.etape, 0), ETAPES.length - 1);
  const etape = ETAPES[i];
  const p = profil(e);
  const bas = pied(i, e);
  const apresPaiement = etape.phase === 8;
  // Retour possible s'il existe un écran visible avant (on saute ceux qui ne le concernent pas).
  const precedentVisible = ETAPES.slice(0, i).some((et) => visible(et.id, e.choix) && !AUTOMATIQUES.has(et.id));
  const retourPossible = precedentVisible && !AUTOMATIQUES.has(etape.id) && !apresPaiement;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [i]);

  // Sauvegarde dans Supabase (à partir de l'écran « compte »), et reprise de sa boutique dans un nouvel onglet.
  const reprise = useReprise();
  useEffect(() => {
    demarrerSauvegarde();
    reprendre();
  }, []);

  // Paiement : la fenêtre Whop s'ouvre depuis le bouton de l'offre.
  // Retour de la banque (3D Secure…) : Whop revient sur /parcours?retour=paiement&payment=…&status=…
  // Le statut de l'adresse ne prouve rien : c'est le serveur qui vérifie le paiement chez Whop.
  const [retourBanque] = useState(lireRetourBanque);
  const [paiement, setPaiement] = useState<EtatPaiement>(
    retourBanque ? (retourBanque.statut === "succeeded" ? "verification" : "ouvert") : "ferme",
  );
  const [alertePaiement, setAlertePaiement] = useState<string | null>(
    retourBanque && retourBanque.statut !== "succeeded" ? "Ton paiement n’est pas passé. Aucun argent n’a été pris : tu peux réessayer." : null,
  );
  // La dernière offre : une seule fois, s'il quitte le paiement ou l'offre sans payer.
  const [derniere, setDerniere] = useState(false);
  const montrerDerniereOffre = useCallback(() => {
    const actuel = etatActuel();
    if (actuel.derniereOffre !== "" || ETAPES[actuel.etape]?.id !== "offre") return false;
    parcours.derniereOffre("vue");
    setDerniere(true);
    return true;
  }, []);
  const fermerPaiement = useCallback(() => {
    setPaiement("ferme");
    montrerDerniereOffre();
  }, [montrerDerniereOffre]);
  const accepterDerniereOffre = useCallback(() => {
    parcours.derniereOffre("acceptee");
    setDerniere(false);
    setPaiement("ouvert");
  }, []);
  const refuserDerniereOffre = useCallback(() => setDerniere(false), []);
  // Sur ordinateur : la souris part vers la croix de l'onglet ou la barre d'adresse.
  const surOffre = monte && etape.id === "offre";
  useEffect(() => {
    if (!surOffre || !window.matchMedia("(pointer: fine)").matches) return;
    const sortie = (ev: MouseEvent) => {
      if (!ev.relatedTarget && ev.clientY <= 0 && !document.querySelector('[role="dialog"]')) montrerDerniereOffre();
    };
    document.addEventListener("mouseout", sortie);
    return () => document.removeEventListener("mouseout", sortie);
  }, [surOffre, montrerDerniereOffre]);
  const payee = useCallback(() => {
    parcours.marquerPayee();
    setPaiement("ferme");
    setAlertePaiement(null);
    setSens(1);
    parcours.allerA(indexDe("generation"));
  }, []);
  useEffect(() => {
    if (!retourBanque) return;
    window.history.replaceState(null, "", "/parcours");
    if (retourBanque.statut !== "succeeded") return;
    void attendrePaiement(retourBanque.id).then((ok) => {
      if (ok || retourBanque.id) payee();
      else setPaiement("ferme");
    });
  }, [retourBanque, payee]);

  // Dès que son produit est choisi (écran « compte » et après) : on génère ses photos et sa pub en arrière-plan,
  // pour qu'elles soient prêtes à la création de sa boutique. Rien n'est relancé si ses choix n'ont pas changé.
  const generer = monte && i >= ETAPES.findIndex((et) => et.id === "compte") && etape.phase <= 7;
  useEffect(() => {
    if (generer) lancerVisuels(p, e);
  });

  // Déjà payé et au-delà de la génération : tout est dans son espace.
  useEffect(() => {
    if (monte && e.payee && (etape.id === "maboutique" || etape.id === "partage")) router.replace("/espace");
  }, [monte, e.payee, etape.id, router]);

  // Écran qui ne le concerne pas (ex. l'analyse s'il n'a rien collé) : on passe au suivant.
  useEffect(() => {
    if (!monte || visible(etape.id, e.choix)) return;
    let suivantVisible = i + 1;
    while (suivantVisible < ETAPES.length - 1 && !visible(ETAPES[suivantVisible].id, e.choix)) suivantVisible++;
    parcours.allerA(suivantVisible);
  }, [monte, i, etape.id, e.choix]);

  function aller(cible: number) {
    // En revenant en arrière, on saute les écrans qui avancent seuls (attente, génération).
    while (cible < i && cible > 0 && (AUTOMATIQUES.has(ETAPES[cible].id) || !visible(ETAPES[cible].id, e.choix))) cible--;
    // On saute les écrans qui ne le concernent pas (ex. l'aide au choix de l'univers).
    while (cible > i && cible < ETAPES.length - 1 && !visible(ETAPES[cible].id, e.choix)) cible++;
    setSens(cible > i ? 1 : -1);
    parcours.allerA(Math.min(Math.max(cible, 0), ETAPES.length - 1));
  }
  const suivant = () => aller(i + 1);

  function cliquerBas() {
    if (!bas?.actif) return;
    const manque = bas.garde ? document.getElementById(bas.garde) : null;
    if (!manque) return etape.id === "offre" ? setPaiement("ouvert") : suivant();
    manque.scrollIntoView({ block: "center", behavior: "smooth" });
    manque.classList.remove("rappel");
    void manque.offsetWidth;
    manque.classList.add("rappel");
    window.setTimeout(() => manque.classList.remove("rappel"), 2000);
  }
  const large = LARGES.has(etape.id);

  function ecranCourant() {
    if (!visible(etape.id, e.choix)) return null;
    if (etape.type === "question") return <EcranQuestion id={etape.id} e={e} p={p} />;
    switch (etape.id) {
      case "prenom":
        return <EcranPrenom e={e} suivant={suivant} />;
      case "attente":
        return <EcranAttente p={p} suivant={suivant} />;
      case "depart":
        return <EcranDepart e={e} p={p} />;
      case "voie":
        return <EcranVoie p={p} />;
      case "style":
        return <EcranStyle e={e} p={p} />;
      case "nom":
        return <EcranNom e={e} p={p} />;
      case "produit":
        return <EcranProduit e={e} p={p} />;
      case "compte":
        return <EcranCompte e={e} p={p} suivant={suivant} />;
      case "identite":
        return <EcranIdentite e={e} p={p} />;
      case "aide":
        return <EcranAide e={e} />;
      case "analyse":
        return <EcranAnalyse key={e.entree?.image ? "capture" : "texte"} e={e} />;
      case "revelation":
        return <EcranRevelation e={e} p={p} />;
      case "suite":
        return <EcranSuite e={e} p={p} />;
      case "franchise":
        return <EcranFranchise e={e} p={p} />;
      case "offre":
        return <EcranOffre e={e} p={p} />;
      case "creation":
        return <EcranCreation p={p} suivant={suivant} />;
      case "generation":
        return <EcranGeneration e={e} p={p} suivant={() => router.push("/espace")} />;
      case "maboutique":
        return <EcranMaBoutique e={e} p={p} suivant={suivant} />;
      case "partage":
        return <EcranPartage p={p} />;
    }
  }

  return (
    <div className="flex justify-center">
      <div
        className={`flex min-h-dvh w-full flex-col gap-9 court:gap-6 px-5 pb-[calc(max(12px,4svh)+env(safe-area-inset-bottom))] pt-[max(24px,env(safe-area-inset-top))] sm:px-6 ${
          large ? "max-w-[620px] lg:max-w-[1120px] lg:px-10" : "max-w-[620px]"
        }`}
      >
        {/* En haut : retour et progression par phase (plus de barre après le paiement) */}
        {!apresPaiement && (
          <div className="mx-auto flex w-full max-w-[620px] items-center gap-3.5">
            <button
              type="button"
              aria-label="Retour"
              onClick={() => (etape.id === "offre" && montrerDerniereOffre()) || aller(i - 1)}
              className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-[var(--trait)] bg-transparent text-white transition-colors hover:border-white/40"
              style={{ visibility: monte && retourPossible ? "visible" : "hidden" }}
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            {monte && <BarreDePhases i={i} />}
          </div>
        )}

        {/* L'écran courant */}
        <div className="flex flex-1 flex-col">
          {monte && reprise && (
            <p role="status" className="m-auto text-[17px] text-brume">
              On retrouve ta boutique…
            </p>
          )}
          {monte && !reprise && (
            <AnimatePresence mode="wait" custom={sens} initial={true}>
              <motion.div
                key={i}
                custom={sens}
                variants={ecran}
                initial="entree"
                animate="visible"
                exit="sortie"
                className="flex flex-col gap-7 court:gap-5"
              >
                {ecranCourant()}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Collé en bas de l'écran quand la page déborde (petits téléphones), à sa place sinon.
            Grisé = blanc à 35 % sur la nuit, mais opaque pour rester net au-dessus du contenu. */}
        {monte && !reprise && bas && (
          <div className="sticky bottom-0 z-10 -mb-2 bg-[linear-gradient(to_top,var(--nuit)_60%,transparent)] pt-8 court:pt-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={cliquerBas}
              disabled={!bas.actif}
              className="group mx-auto flex h-[60px] w-full max-w-[620px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white px-6 text-[17px] font-semibold text-nuit shadow-[0_10px_40px_rgba(6,7,12,.85)] transition-[background-color,transform] duration-200 enabled:hover:-translate-y-px enabled:active:scale-[.99] disabled:cursor-default disabled:bg-[#5d5e63]"
            >
              <span className="truncate">{bas.label}</span>
              <ArrowRight
                aria-hidden="true"
                size={19}
                strokeWidth={2.4}
                className="flex-none transition-transform duration-200 group-enabled:group-hover:translate-x-1"
              />
            </button>
          </div>
        )}

        {monte && (
          <FeuillePaiement
            etat={paiement}
            formule={e.choix.formule ?? FORMULE_RECOMMANDEE}
            email={e.email}
            alerte={alertePaiement}
            offre={e.derniereOffre === "acceptee"}
            onFermer={fermerPaiement}
            onPaye={payee}
          />
        )}
        {monte && (
          <FenetreDerniereOffre ouverte={derniere} e={e} p={p} onAccepter={accepterDerniereOffre} onRefuser={refuserDerniereOffre} />
        )}

        {/* Prototype : recommencer depuis le début */}
        {monte && etape.id === "partage" && (
          <button
            type="button"
            onClick={() => {
              setSens(-1);
              parcours.recommencer();
            }}
            className="mx-auto min-h-11 cursor-pointer border-0 bg-transparent text-sm font-medium text-[#8f95ad] underline underline-offset-4 hover:text-white"
          >
            Recommencer le parcours
          </button>
        )}
      </div>
    </div>
  );
}
