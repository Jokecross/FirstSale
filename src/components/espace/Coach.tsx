"use client";

// Onglet « Coach » (docs/INTERIEUR.md, section 4) : une discussion avec une IA qui connaît tout
// son dossier. Il peut envoyer une capture d'écran. Réponses courtes, une action à la fois.

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ImagePlus, LifeBuoy, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { COACH_MESSAGES_DE_GRACE, COACH_MESSAGES_PAR_JOUR } from "@/lib/a-fixer";
import { resumePourCoach, useDossier, useMonte } from "@/lib/dossier";
import { aujourdhui, espace, type MessageCoach } from "@/lib/espace-store";
import "@/components/accueil/saisie.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;
const CONVERSATION_ACTIVE_MS = 30 * 60 * 1000;

/** Réduit une capture d'écran (1568 px au plus) avant de l'envoyer : moins lourd, moins cher. */
async function reduire(fichier: File): Promise<string> {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = ko;
      i.src = url;
    });
    const echelle = Math.min(1, 1568 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * echelle);
    c.height = Math.round(img.height * echelle);
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Mise en forme légère des réponses : gras (**…**) et retours à la ligne. */
function Texte({ texte }: { texte: string }) {
  return (
    <>
      {texte.split("\n").map((ligne, i) => (
        <p key={i} className={`m-0 ${ligne.trim() === "" ? "h-2" : ""}`}>
          {ligne.split(/(\*\*[^*]+\*\*)/g).map((morceau, j) =>
            morceau.startsWith("**") && morceau.endsWith("**") ? (
              <strong key={j} className="font-semibold text-white">
                {morceau.slice(2, -2)}
              </strong>
            ) : (
              <span key={j}>{morceau}</span>
            ),
          )}
        </p>
      ))}
    </>
  );
}

function Bulle({ m, enCours }: { m: MessageCoach; enCours: boolean }) {
  const moi = m.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: COURBE }}
      className={`flex ${moi ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`flex max-w-[88%] flex-col gap-2 rounded-[22px] lg:max-w-[78%] px-4 py-3 text-[16px] leading-relaxed ${
          moi ? "rounded-br-md bg-white text-nuit" : "rounded-bl-md border border-white/10 bg-white/[.05] text-[#e8eaf2]"
        }`}
      >
        {m.image && (
          // eslint-disable-next-line @next/next/no-img-element -- capture locale (data URL), pas d'optimisation possible
          <img src={m.image} alt="Capture d’écran envoyée" className="max-h-64 w-auto rounded-xl object-contain" />
        )}
        {m.texte ? (
          moi ? <p className="m-0 whitespace-pre-line">{m.texte}</p> : <Texte texte={m.texte} />
        ) : enCours ? (
          <span className="flex gap-1 py-1.5" aria-label="Le coach écrit">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 animate-bounce rounded-full bg-brume" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        ) : null}
      </div>
    </motion.div>
  );
}

function Suggestion({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-full border border-white/15 bg-white/[.05] px-4 text-left text-[15px] font-medium text-white transition-colors hover:border-white/35"
    >
      {children}
    </button>
  );
}

export function Coach() {
  const monte = useMonte();
  const d = useDossier();
  const [texte, setTexte] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  const fin = useRef<HTMLDivElement>(null);
  const conv = d.e.conversation;
  const sujet = d.etapes.find((s) => s.id === d.e.sujet);

  const longueurDernier = conv[conv.length - 1]?.texte.length ?? 0;
  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conv.length, longueurDernier]);

  if (!monte) return null;

  // Limite par jour, sans jamais couper une conversation en cours.
  const n = d.e.usage.jour === aujourdhui() ? d.e.usage.n : 0;
  const dernier = conv[conv.length - 1];
  const active = !!dernier && Date.now() - dernier.date < CONVERSATION_ACTIVE_MS;
  const plafond = COACH_MESSAGES_PAR_JOUR + (active ? COACH_MESSAGES_DE_GRACE : 0);
  const bloque = n >= plafond;
  const enGrace = n >= COACH_MESSAGES_PAR_JOUR && !bloque;

  const suggestions =
    sujet?.id.startsWith("video") || (!sujet && d.p.voie === "contenu")
      ? ["Je n’ose pas me filmer", "Je ne sais pas comment filmer ce plan", "Ma vidéo ne fait pas de vues"]
      : sujet?.id.startsWith("campagne") || (!sujet && d.p.voie === "pub")
        ? ["Je ne trouve pas où créer la campagne", "Mon annonce ne fait pas de clics", "Quel visuel choisir ?"]
        : ["Je ne sais pas par où commencer", "Comment améliorer ma page produit ?", "Je manque de temps cette semaine"];

  async function envoyer(contenu: string) {
    const propre = contenu.trim();
    if ((!propre && !image) || envoi || bloque) return;
    const message: MessageCoach = { role: "user", texte: propre, image: image ?? undefined, date: Date.now() };
    const historique = [...conv, message];
    setTexte("");
    setImage(null);
    setEnvoi(true);
    espace.ajouterMessage(message);
    espace.ajouterMessage({ role: "assistant", texte: "", date: Date.now() });

    let recu = "";
    try {
      const reponse = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historique.filter((m) => m.texte || m.image).map(({ role, texte: t, image: im }) => ({ role, texte: t, image: im })),
          dossier: resumePourCoach(d, sujet),
        }),
      });
      if (!reponse.ok || !reponse.body) throw new Error(String(reponse.status));
      const lecteur = reponse.body.getReader();
      const decodeur = new TextDecoder();
      for (;;) {
        const { done, value } = await lecteur.read();
        if (done) break;
        recu += decodeur.decode(value, { stream: true });
        espace.completerDernier(recu);
      }
    } catch {
      espace.completerDernier(recu || "Je n’ai pas pu te répondre. Vérifie ta connexion et réessaie.");
    } finally {
      setEnvoi(false);
    }
  }

  const savoir = [
    { label: "Ta boutique", valeur: `${d.p.nomBoutique} · style ${d.p.style.nom.toLowerCase()}` },
    { label: "Ton produit", valeur: `${d.p.produit.nom} · ${d.p.produit.prix}` },
    { label: "Ta voie", valeur: d.p.voie === "pub" ? "Publicité" : "Contenu gratuit (TikTok, Instagram)" },
    { label: "Ton temps", valeur: `${d.p.heures} par semaine` },
    { label: "Ton objectif", valeur: d.objectif },
    { label: "Ton étape du jour", valeur: d.courante.titre },
  ];

  return (
    <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="m-0 font-display text-[clamp(28px,7vw,40px)] leading-[1.1] font-bold tracking-[-0.03em]">Ton coach</h1>
          <p className="m-0 mt-1.5 text-[16px] leading-normal text-brume">Il connaît ta boutique, ton produit et ton étape du jour.</p>
        </div>
        {conv.length > 0 && (
          <button
            type="button"
            onClick={() => espace.viderConversation()}
            className="flex min-h-11 flex-none cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-transparent px-3.5 text-sm font-semibold text-brume hover:text-white"
          >
            <RotateCcw aria-hidden="true" size={15} /> Nouvelle
          </button>
        )}
      </div>

      {/* Bloqué sur une étape */}
      <AnimatePresence>
        {sujet && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-3 rounded-2xl border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] px-4 py-3.5 text-creme"
          >
            <LifeBuoy aria-hidden="true" size={19} className="mt-0.5 flex-none text-orange" />
            <p className="m-0 flex-1 text-[15px] leading-normal">
              Tu es bloqué sur <span className="font-semibold">« {sujet.titre} »</span>. Ton coach a toute ton étape sous les yeux.
            </p>
            <button
              type="button"
              aria-label="Ne plus parler de cette étape"
              onClick={() => espace.oublierSujet()}
              className="-m-2 flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-creme/80 hover:text-creme"
            >
              <X aria-hidden="true" size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* La conversation */}
      <div className="flex flex-1 flex-col gap-3" aria-live="polite">
        {conv.length === 0 ? (
          <div className="flex flex-col gap-4 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-5">
            <p className="m-0 text-[17px] leading-normal">
              {d.p.prenom ? `Salut ${d.p.prenom} ! ` : "Salut ! "}Dis-moi ce qui coince, ou envoie une capture d’écran : je te réponds avec{" "}
              <span className="font-semibold">une action à la fois</span>.
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <Suggestion key={s} onClick={() => envoyer(s)}>
                  {s}
                </Suggestion>
              ))}
            </div>
          </div>
        ) : (
          conv.map((m, i) => <Bulle key={`${m.date}-${i}`} m={m} enCours={envoi && i === conv.length - 1} />)
        )}
        <div ref={fin} />
      </div>

      {/* Zone d'écriture, collée en bas (au-dessus des onglets sur téléphone) */}
      <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 lg:bottom-6">
        {enGrace && (
          <p className="m-0 rounded-xl bg-nuit/90 px-3 py-2 text-center text-sm text-brume">
            Tu as beaucoup échangé aujourd’hui : on finit ce blocage ensemble, puis on reprend demain.
          </p>
        )}
        {bloque ? (
          <p className="m-0 rounded-2xl border border-white/15 bg-nuit/95 px-4 py-3.5 text-center text-[15px] leading-normal text-brume">
            Tu as utilisé tous tes échanges avec le coach pour aujourd’hui. Il revient demain matin, et ton étape du jour t’attend.
          </p>
        ) : (
          <form
            className="saisie flex flex-col gap-2 p-2.5"
            onSubmit={(ev) => {
              ev.preventDefault();
              envoyer(texte);
            }}
          >
            {image && (
              <div className="relative w-fit">
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local avant envoi */}
                <img src={image} alt="Capture à envoyer" className="h-20 w-auto rounded-xl object-cover" />
                <button
                  type="button"
                  aria-label="Retirer la capture"
                  onClick={() => setImage(null)}
                  className="absolute -top-2 -right-2 flex size-7 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-nuit"
                >
                  <X aria-hidden="true" size={14} strokeWidth={2.6} />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <input
                ref={fichier}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={async (ev) => {
                  const f = ev.target.files?.[0];
                  ev.target.value = "";
                  if (f) setImage(await reduire(f));
                }}
              />
              <button
                type="button"
                aria-label="Joindre une capture d’écran"
                onClick={() => fichier.current?.click()}
                className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[.05] text-brume transition-colors hover:text-white"
              >
                <ImagePlus aria-hidden="true" size={19} strokeWidth={1.9} />
              </button>
              <textarea
                aria-label="Ton message au coach"
                rows={1}
                value={texte}
                placeholder="Écris ton message…"
                enterKeyHint="send"
                onChange={(ev) => {
                  setTexte(ev.target.value);
                  ev.target.style.height = "auto";
                  ev.target.style.height = `${Math.min(ev.target.scrollHeight, 160)}px`;
                }}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) {
                    ev.preventDefault();
                    envoyer(texte);
                  }
                }}
                className="champ max-h-40 min-h-11 flex-1 resize-none border-0 bg-transparent px-1 py-2.5 text-[17px] leading-snug text-white"
              />
              <button
                type="submit"
                aria-label="Envoyer"
                disabled={(!texte.trim() && !image) || envoi}
                className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-white text-nuit transition-transform enabled:hover:scale-105 disabled:cursor-default disabled:bg-[#5d5e63]"
              >
                <ArrowUp aria-hidden="true" size={19} strokeWidth={2.4} />
              </button>
            </div>
          </form>
        )}
        <p className="m-0 text-center text-[13px] text-[#8f95ad]">Le coach peut se tromper. Il ne promet jamais de revenus.</p>
      </div>
    </div>

    {/* Ordinateur : ce que le coach sait de lui, et des idées de questions */}
    <aside className="hidden flex-col gap-6 lg:sticky lg:top-8 lg:flex lg:self-start">
      <div className="flex flex-col gap-4 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-5">
        <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">CE QUE TON COACH SAIT</p>
        <dl className="m-0 flex flex-col gap-3">
          {savoir.map((l) => (
            <div key={l.label} className="flex flex-col gap-0.5">
              <dt className="text-sm text-[#8f95ad]">{l.label}</dt>
              <dd className="m-0 text-[15px] font-medium leading-snug">{l.valeur}</dd>
            </div>
          ))}
        </dl>
      </div>
      {conv.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">IDÉES DE QUESTIONS</p>
          <div className="flex flex-col gap-2">
            {suggestions.map((s) => (
              <Suggestion key={s} onClick={() => envoyer(s)}>
                {s}
              </Suggestion>
            ))}
          </div>
        </div>
      )}
      <p className="m-0 text-sm text-[#8f95ad]">
        {Math.min(n, COACH_MESSAGES_PAR_JOUR)} / {COACH_MESSAGES_PAR_JOUR} messages aujourd’hui
      </p>
    </aside>
    </div>
  );
}
