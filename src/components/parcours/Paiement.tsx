"use client";

// La fenêtre de paiement : le paiement Whop intégré à la page (carte, Apple Pay, Google Pay… selon l'appareil).
// Le prix vient du plan Whop : le navigateur ne peut pas le changer.
// Quand Whop dit « payé », on attend que le serveur le confirme (il revérifie chez Whop), puis on avance.

import { loadWhop } from "@whop/elements";
import { Checkout, CheckoutElement, WhopElements } from "@whop/elements-react";
import { AnimatePresence, motion } from "motion/react";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FORMULES } from "@/lib/a-fixer";
import { attendrePaiement } from "@/lib/paiement";
import { lienDossier } from "@/lib/sauvegarde";
import { DERNIERE_OFFRE, RENOUVELLEMENT, WHOP_PLANS } from "@/lib/whop-formules";
import { COURBE } from "./ui";

let chargement: ReturnType<typeof loadWhop> | null = null;
const whop = () => (chargement ??= loadWhop());

export type EtatPaiement = "ferme" | "ouvert" | "verification";

export function FeuillePaiement({
  etat,
  formule,
  email,
  alerte,
  offre = false,
  onFermer,
  onPaye,
}: {
  etat: EtatPaiement;
  formule: number;
  email: string;
  /** Message affiché en haut (ex. paiement refusé au retour de la banque). */
  alerte?: string | null;
  /** La dernière offre : formule 1 mois avec le code de remise du 1er mois. */
  offre?: boolean;
  onFermer: () => void;
  onPaye: () => void;
}) {
  const f = offre ? FORMULES.find((x) => x.id === DERNIERE_OFFRE.formule)! : FORMULES[formule];
  const plan = WHOP_PLANS[f.id];
  const fermer = useRef<HTMLButtonElement>(null);
  const [lent, setLent] = useState(false);
  const [verif, setVerif] = useState(false);
  const ouvert = etat !== "ferme";
  const enVerification = verif || etat === "verification";

  // Le dossier n'existe qu'à partir de l'écran « compte » : il relie le paiement à sa boutique.
  // Relu à chaque ouverture (il a pu être créé depuis le chargement de la page).
  const metadata = useMemo(() => {
    if (!ouvert || typeof window === "undefined") return undefined;
    const d = lienDossier();
    const m: Record<string, string> = offre ? { offre: "derniere" } : {};
    if (d) m.dossier = d.id;
    return m;
  }, [ouvert, offre]);
  const retour = typeof window === "undefined" ? undefined : `${window.location.origin}/parcours?retour=paiement`;

  useEffect(() => {
    if (!ouvert) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fermer.current?.focus();
    const touche = (ev: KeyboardEvent) => ev.key === "Escape" && !enVerification && onFermer();
    window.addEventListener("keydown", touche);
    return () => {
      document.body.style.overflow = avant;
      window.removeEventListener("keydown", touche);
    };
  }, [ouvert, enVerification, onFermer]);

  async function paye(paiement: string | null) {
    setVerif(true);
    setLent(false);
    const minuteur = window.setTimeout(() => setLent(true), 8000);
    const ok = await attendrePaiement(paiement);
    window.clearTimeout(minuteur);
    // Whop a confirmé le paiement dans la fenêtre : même si la base tarde, on avance (le webhook finira le travail).
    if (ok || paiement) {
      setVerif(false);
      onPaye();
    } else setLent(true);
  }

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(ev) => ev.target === ev.currentTarget && !enVerification && onFermer()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-paiement"
            className="flex max-h-[94dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-[28px] border border-[var(--trait)] bg-[#0c0e16] sm:rounded-[28px]"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.4, ease: COURBE }}
          >
            <div className="flex items-start gap-3 border-b border-[var(--trait)] px-5 pt-5 pb-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 id="titre-paiement" className="m-0 flex items-center gap-2 text-[19px] font-bold text-white">
                  <Lock aria-hidden="true" size={17} strokeWidth={2.2} />
                  Paiement sécurisé
                </h2>
                <p className="m-0 text-[15px] text-brume">
                  {offre ? (
                    <>
                      1er mois à <span className="font-semibold text-white">{DERNIERE_OFFRE.prix}</span>, puis {DERNIERE_OFFRE.ensuite} {RENOUVELLEMENT[f.id]}
                    </>
                  ) : (
                    <>
                      Formule {f.nom} · <span className="font-semibold text-white">{f.total}</span> {RENOUVELLEMENT[f.id]}
                    </>
                  )}
                </p>
              </div>
              {!enVerification && (
                <button
                  ref={fermer}
                  type="button"
                  aria-label="Fermer"
                  onClick={onFermer}
                  className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-[var(--trait)] bg-transparent text-white transition-colors hover:border-white/40"
                >
                  <X aria-hidden="true" size={19} strokeWidth={2.2} />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {alerte && !enVerification && (
                <p role="alert" className="m-0 mb-4 rounded-[var(--r-case)] border border-orange/40 bg-orange/10 p-3.5 text-[15px] text-white">
                  {alerte}
                </p>
              )}
              {enVerification ? (
                <div role="status" className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-center">
                  <span className="size-9 animate-spin rounded-full border-[3px] border-white/15 border-t-white" aria-hidden="true" />
                  <p className="m-0 text-[17px] font-semibold text-white">On confirme ton paiement…</p>
                  {lent && <p className="m-0 max-w-[340px] text-[15px] text-brume">Ça prend un peu plus de temps que prévu. Ne ferme pas la page.</p>}
                </div>
              ) : (
                <WhopElements elements={whop()} locale="fr" appearance={{ theme: { appearance: "dark", accentColor: "orange", grayColor: "slate" } }}>
                  <Checkout
                    plan={plan}
                    metadata={metadata}
                    returnUrl={retour}
                    promoCode={offre ? DERNIERE_OFFRE.code : undefined}
                    onComplete={(c) => {
                      if (c.result === "payment") void paye(c.paymentId ?? null);
                    }}
                    fallback={<p className="m-0 py-16 text-center text-[16px] text-brume">Chargement du paiement…</p>}
                  >
                    <CheckoutElement buyerEmail={email || undefined} defaultValues={{ billingDetails: { address: { country: "FR" } } }} />
                  </Checkout>
                </WhopElements>
              )}
            </div>

            <div className="flex flex-col gap-1.5 border-t border-[var(--trait)] px-5 pt-3.5 pb-[max(16px,env(safe-area-inset-bottom))] text-center text-[14px] text-brume">
              <p className="m-0">
                {offre
                  ? `Puis renouvelé automatiquement ${RENOUVELLEMENT[f.id]} à ${DERNIERE_OFFRE.ensuite}. Tu peux arrêter quand tu veux.`
                  : `Renouvelé automatiquement ${RENOUVELLEMENT[f.id]}, au même prix. Tu peux arrêter quand tu veux.`}
              </p>
              <p className="m-0 flex items-center justify-center gap-1.5">
                <ShieldCheck aria-hidden="true" size={15} strokeWidth={2.2} className="text-orange" />
                En ligne en 24 h, ou remboursé
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
