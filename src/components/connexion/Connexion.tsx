"use client";

// Page de connexion : Google, Apple, ou un lien de connexion envoyé par e-mail (pas de mot de passe,
// plus simple pour des débutants ; Supabase le gère nativement).
// Prototype : rien n'est envoyé tant que Supabase n'est pas branché.

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Mail, MailCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@brand/Logo";
import { EnTete, NotePrototype } from "@/components/parcours/ui";
import { LogoApple, LogoGoogle, emailValide } from "@/components/parcours/ecrans/Compte";
import "@/components/accueil/saisie.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;

const apparition = (delai: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: COURBE, delay: delai },
});

export function Connexion() {
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState(false);
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Sur ordinateur, on place le curseur directement dans le champ.
    if (window.matchMedia("(pointer: fine)").matches) champ.current?.focus({ preventScroll: true });
  }, []);

  function envoyer() {
    if (!emailValide(email)) {
      setErreur(true);
      champ.current?.focus();
      return;
    }
    setErreur(false);
    setEnvoye(true);
  }

  const bouton =
    "flex h-[56px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border text-[16px] font-semibold transition-colors";

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre du haut */}
      <header className="flex items-center justify-between gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))] sm:px-8 sm:pt-6">
        <Link href="/" aria-label="FirstSale, accueil" className="flex min-h-11 items-center no-underline">
          <Logo />
        </Link>
        <Link
          href="/"
          className="flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium text-brume no-underline transition-colors hover:bg-white/[.07] hover:text-white"
        >
          <ArrowLeft aria-hidden="true" size={17} strokeWidth={2.2} />
          Accueil
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pt-8 pb-[max(32px,8svh)]">
        <div className="saisie flex w-full max-w-[440px] flex-col gap-6 p-6 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {!envoye ? (
              <motion.div key="formulaire" exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }} className="flex flex-col gap-6">
                <motion.div {...apparition(0)}>
                  <EnTete titre="Content de te revoir." aide="Connecte-toi pour retrouver ta boutique et ton étape du jour." />
                </motion.div>

                <motion.div {...apparition(0.08)} className="flex flex-col gap-3">
                  <button type="button" onClick={() => setEnvoye(true)} className={`${bouton} border-white bg-white text-nuit hover:bg-white/90`}>
                    <LogoGoogle /> Continuer avec Google
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnvoye(true)}
                    className={`${bouton} border-white/20 bg-white/[.06] text-white hover:border-white/40`}
                  >
                    <LogoApple /> Continuer avec Apple
                  </button>
                </motion.div>

                <motion.div {...apparition(0.14)} className="flex items-center gap-3 text-sm text-[#8f95ad]" aria-hidden="true">
                  <span className="h-px flex-1 bg-white/12" />
                  ou avec ton e-mail
                  <span className="h-px flex-1 bg-white/12" />
                </motion.div>

                <motion.form
                  {...apparition(0.2)}
                  noValidate
                  className="flex flex-col gap-3"
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    envoyer();
                  }}
                >
                  <label htmlFor="email-connexion" className="text-sm font-medium text-brume">
                    Ton e-mail
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      size={20}
                      strokeWidth={1.8}
                      className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-brume"
                    />
                    <input
                      ref={champ}
                      id="email-connexion"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      enterKeyHint="send"
                      placeholder="toi@exemple.fr"
                      value={email}
                      aria-invalid={erreur}
                      aria-describedby={erreur ? "email-erreur" : undefined}
                      onChange={(ev) => {
                        setEmail(ev.target.value);
                        if (erreur) setErreur(false);
                      }}
                      className={`champ h-[60px] w-full rounded-[var(--r-case)] border bg-white/[.05] pr-5 pl-13 text-[17px] font-medium text-white transition-colors focus:border-white/60 ${
                        erreur ? "border-[#ff7a7a]" : "border-white/20"
                      }`}
                    />
                  </div>
                  {erreur && (
                    <p id="email-erreur" role="alert" className="m-0 text-sm text-[#ffb0b0]">
                      Vérifie ton e-mail, il semble incomplet.
                    </p>
                  )}
                  <button
                    type="submit"
                    className="group mt-1 flex h-[56px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white text-[16px] font-semibold text-nuit transition-transform hover:-translate-y-px active:scale-[.99]"
                  >
                    Recevoir mon lien de connexion
                    <ArrowRight aria-hidden="true" size={18} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <p className="m-0 text-center text-sm leading-normal text-[#8f95ad]">Pas de mot de passe : on t’envoie un lien, tu cliques, c’est tout.</p>
                </motion.form>

                <motion.p {...apparition(0.26)} className="m-0 border-t border-white/10 pt-5 text-center text-[15px] text-brume">
                  Pas encore de boutique ?{" "}
                  <Link href="/parcours" className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                    Commencer
                  </Link>
                </motion.p>
              </motion.div>
            ) : (
              <motion.div
                key="envoye"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: COURBE } }}
                className="flex flex-col items-center gap-6 text-center"
              >
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }}
                  className="flex size-[72px] items-center justify-center rounded-full bg-white text-nuit shadow-[0_0_50px_rgba(255,154,77,.35)]"
                >
                  <MailCheck aria-hidden="true" size={32} strokeWidth={1.9} />
                </motion.span>
                <EnTete
                  titre="Regarde tes e-mails."
                  aide={
                    email ? (
                      <>
                        On t’a envoyé un lien de connexion à <span className="font-semibold text-white">{email.trim()}</span>.
                      </>
                    ) : (
                      "Tu vas être redirigé pour te connecter."
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() => setEnvoye(false)}
                  className="min-h-11 cursor-pointer border-0 bg-transparent text-[15px] font-medium text-brume underline decoration-white/30 underline-offset-4 hover:text-white"
                >
                  Utiliser une autre adresse
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <NotePrototype>aucun e-mail n’est envoyé, la connexion sera branchée avec le compte.</NotePrototype>
        </div>
      </main>
    </div>
  );
}
