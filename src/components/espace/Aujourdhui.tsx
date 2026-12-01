"use client";

// Onglet « Aujourd'hui » (docs/INTERIEUR.md, section 1) : l'avancement vers la première vente,
// puis une seule carte, l'étape du jour.

import { AnimatePresence, motion } from "motion/react";
import {
  ExternalLink,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Film,
  Link2,
  LifeBuoy,
  ListChecks,
  Megaphone,
  MessageCircle,
  PartyPopper,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AFixer } from "@/components/parcours/ui";
import { useDossier, useMonte, type Dossier } from "@/lib/dossier";
import { espace } from "@/lib/espace-store";
import {
  GRANDES_ETAPES,
  diagnostiquer,
  dureeDe,
  type SousEtape,
} from "@/lib/programme";
import "@/components/accueil/saisie.css";

const COURBE = [0.2, 0.7, 0.2, 1] as const;

function useCopie() {
  const [copie, setCopie] = useState<string | null>(null);
  async function copier(cle: string, texte: string) {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(cle);
      window.setTimeout(() => setCopie((c) => (c === cle ? null : c)), 1600);
    } catch {
      /* presse-papiers indisponible */
    }
  }
  return { copie, copier };
}

/** Bloc de texte à copier en un geste. */
function ACopier({
  id,
  titre,
  texte,
}: {
  id: string;
  titre: string;
  texte: string;
}) {
  const { copie, copier } = useCopie();
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">
          {titre}
        </p>
        <button
          type="button"
          onClick={() => copier(id, texte)}
          className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[.06] px-3 text-sm font-semibold text-white transition-colors hover:border-white/35"
        >
          {copie === id ? (
            <Check aria-hidden="true" size={15} strokeWidth={2.6} />
          ) : (
            <Copy aria-hidden="true" size={15} strokeWidth={2} />
          )}
          {copie === id ? "Copié" : "Copier"}
        </button>
      </div>
      <p className="m-0 text-[16px] leading-normal whitespace-pre-line">
        {texte}
      </p>
    </div>
  );
}

function Section({
  icone: Icone,
  titre,
  children,
}: {
  icone: typeof Film;
  titre: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 flex items-center gap-2 text-sm font-semibold tracking-[0.03em] text-brume">
        <Icone aria-hidden="true" size={16} strokeWidth={2} /> {titre}
      </p>
      {children}
    </div>
  );
}

/** Le contenu propre à chaque étape : script, campagne, pas-à-pas… */
function Contenu({ s }: { s: SousEtape }) {
  const c = s.contenu;
  if (!c) return null;
  switch (c.type) {
    case "script":
      return (
        <div className="grid gap-5 xl:grid-cols-2 xl:gap-6">
          <Section icone={Film} titre={`LE SCRIPT · ${c.angle.toUpperCase()}`}>
            <div className="rounded-2xl border border-orange/40 bg-orange/10 p-4">
              <p className="m-0 text-sm font-semibold text-orange">
                Accroche (les 3 premières secondes)
              </p>
              <p className="m-0 mt-1 text-[18px] leading-snug font-semibold text-creme">
                « {c.accroche} »
              </p>
            </div>
            <ACopier
              id={`${s.id}-voix`}
              titre="Ce que tu dis"
              texte={c.voix.join("\n")}
            />
          </Section>
          <Section icone={ListChecks} titre="QUOI FILMER, PLAN PAR PLAN">
            <ol className="m-0 flex list-none flex-col gap-2 p-0">
              {c.plans.map((pl, i) => (
                <li
                  key={pl.quoi}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-[16px] leading-snug"
                >
                  <span className="flex size-7 flex-none items-center justify-center rounded-full bg-white/10 text-sm font-bold">
                    {i + 1}
                  </span>
                  <span className="flex-1 pt-0.5">{pl.quoi}</span>
                  <span className="flex-none pt-0.5 text-sm text-brume">
                    {pl.duree}
                  </span>
                </li>
              ))}
            </ol>
          </Section>
          <div className="flex flex-col gap-5 xl:col-span-2 xl:grid xl:grid-cols-2 xl:gap-6">
            <ACopier
              id={`${s.id}-ecran`}
              titre="Texte à l’écran"
              texte={c.texteEcran}
            />
            <ACopier
              id={`${s.id}-desc`}
              titre="Description à coller"
              texte={c.description}
            />
          </div>
        </div>
      );
    case "campagne":
      return (
        <div className="grid gap-5 xl:grid-cols-2 xl:gap-6">
          <Section icone={Megaphone} titre="TES DEUX ANNONCES">
            {c.annonces.map((a, i) => (
              <ACopier
                key={a.titre}
                id={`${s.id}-a${i}`}
                titre={`Annonce ${i + 1}`}
                texte={`${a.titre}\n${a.texte}`}
              />
            ))}
          </Section>
          <div className="flex flex-col gap-5">
            <Section icone={Film} titre="LES VISUELS À PRÉPARER">
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {c.visuels.map((v) => (
                  <li
                    key={v}
                    className="rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-[16px] leading-snug"
                  >
                    {v}
                  </li>
                ))}
              </ul>
            </Section>
            <Section icone={Target} titre="CIBLAGE ET BUDGET">
              <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[.03] p-4 text-[16px] leading-normal">
                {c.ciblage.map((l) => (
                  <p key={l} className="m-0">
                    {l}
                  </p>
                ))}
                <p className="m-0">
                  Budget par jour : <AFixer>{c.budgetParJour}</AFixer>
                </p>
              </div>
            </Section>
          </div>
        </div>
      );
    case "lancement":
      return (
        <Section icone={ListChecks} titre="PAS À PAS">
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {c.etapes.map((e, i) => (
              <li
                key={e}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-[16px] leading-snug"
              >
                <span className="flex size-7 flex-none items-center justify-center rounded-full bg-white/10 text-sm font-bold">
                  {i + 1}
                </span>
                <span className="pt-0.5">{e}</span>
              </li>
            ))}
          </ol>
        </Section>
      );
    case "page-produit":
      return (
        <>
          <Section icone={ExternalLink} titre="TON PRODUIT CHEZ LE FOURNISSEUR">
            <div className="flex flex-col gap-3">
              <p className="m-0 text-[16px] leading-normal text-brume">
                Prix d’achat{" "}
                <span className="font-semibold text-white">{c.achat}</span> ·
                prix conseillé{" "}
                <span className="font-semibold text-white">{c.prix}</span> · tu
                gardes{" "}
                <span className="font-semibold text-white">{c.ecart}</span> par
                vente, avant livraison et pub.
              </p>
              {c.lien ? (
                <a
                  href={c.lien}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 w-fit items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 text-[15px] font-semibold text-white no-underline hover:border-white/40"
                >
                  Ouvrir chez le fournisseur{" "}
                  <ExternalLink aria-hidden="true" size={16} strokeWidth={2} />
                </a>
              ) : (
                <p className="m-0 text-[15px] text-brume">Retrouve la page de ton produit chez ton fournisseur (celle de ta capture).</p>
              )}
              <p className="m-0 text-[14px] text-[#8f95ad]">
                Vérifie le prix et le délai vers la France avant de l’importer :
                ils changent souvent.
              </p>
            </div>
          </Section>
          <ACopier
            id={`${s.id}-desc`}
            titre="Ta description, prête à coller"
            texte={c.description}
          />
        </>
      );
    case "attente":
      return (
        <Section icone={Target} titre="EN ATTENDANT">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {c.conseils.map((l) => (
              <li
                key={l}
                className="flex items-start gap-3 text-[16px] leading-snug"
              >
                <ArrowRight
                  aria-hidden="true"
                  size={18}
                  className="mt-0.5 flex-none text-orange"
                />{" "}
                {l}
              </li>
            ))}
          </ul>
        </Section>
      );
    default:
      return null;
  }
}

function Checklist({ s, d }: { s: SousEtape; d: Dossier }) {
  if (!s.checklist.length) return null;
  const coches = d.e.coches[s.id] ?? [];
  return (
    <ul
      className="m-0 flex list-none flex-col gap-2 p-0"
      aria-label="Ta liste du jour"
    >
      {s.checklist.map((l, i) => {
        const on = coches.includes(i);
        return (
          <li key={l}>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => espace.cocher(s.id, i)}
              className={`flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 text-left text-[16px] font-medium transition-colors ${
                on
                  ? "border-white/25 bg-white/[.08] text-brume line-through decoration-white/40"
                  : "border-[var(--trait)] bg-[var(--voile)] text-white hover:border-white/30"
              }`}
            >
              <span
                className={`flex size-[22px] flex-none items-center justify-center rounded-[7px] border-2 ${on ? "border-white bg-white" : "border-white/30"}`}
              >
                {on && (
                  <Check size={14} strokeWidth={3.2} className="text-nuit" />
                )}
              </span>
              {l}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const boutonPrincipal =
  "group flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white px-6 text-[17px] font-semibold text-nuit transition-[background-color,transform] enabled:hover:-translate-y-px enabled:active:scale-[.99] disabled:cursor-default disabled:bg-[#5d5e63]";

/** Comment l'étape est validée : vérifiée, avec une preuve simple, ou sur déclaration. */
function Validation({
  s,
  d,
  terminer,
}: {
  s: SousEtape;
  d: Dossier;
  terminer: () => void;
}) {
  const [lien, setLien] = useState(d.e.liens[s.id] ?? "");
  const [chiffres, setChiffres] = useState({
    vues: "",
    clics: "",
    paniers: "",
  });
  const [diag, setDiag] = useState<ReturnType<typeof diagnostiquer> | null>(
    null,
  );

  if (s.id === "premiere-vente") {
    return (
      <p className="m-0 rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3.5 text-center text-[15px] leading-normal text-brume">
        Cette étape se valide toute seule : on te prévient dès que ta première
        commande arrive.
      </p>
    );
  }

  if (s.validation === "lien") {
    const valide = /^https?:\/\/\S+\.\S+/.test(lien.trim());
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!valide) return;
          espace.lier(s.id, lien.trim());
          terminer();
        }}
      >
        <label
          htmlFor={`lien-${s.id}`}
          className="text-sm font-medium text-brume"
        >
          Une fois publiée, colle le lien de ta vidéo
        </label>
        <div className="relative">
          <Link2
            aria-hidden="true"
            size={19}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-brume"
          />
          <input
            id={`lien-${s.id}`}
            type="url"
            inputMode="url"
            autoCapitalize="none"
            placeholder="https://www.tiktok.com/@…"
            value={lien}
            onChange={(ev) => setLien(ev.target.value)}
            className="champ h-[56px] w-full rounded-2xl border border-white/20 bg-white/[.05] pr-4 pl-11 text-[16px] text-white focus:border-white/60"
          />
        </div>
        <button type="submit" disabled={!valide} className={boutonPrincipal}>
          J’ai posté{" "}
          <ArrowRight aria-hidden="true" size={19} strokeWidth={2.4} />
        </button>
        <button
          type="button"
          onClick={terminer}
          className="min-h-11 cursor-pointer border-0 bg-transparent text-sm font-medium text-[#8f95ad] underline underline-offset-4 hover:text-white"
        >
          J’ai posté, mais je n’ai pas le lien
        </button>
      </form>
    );
  }

  if (s.validation === "chiffres") {
    const n = (v: string) => Math.max(0, Number(v.replace(/\s/g, "")) || 0);
    const rempli =
      chiffres.vues !== "" && chiffres.clics !== "" && chiffres.paniers !== "";
    const champs: { cle: keyof typeof chiffres; label: string }[] = [
      { cle: "vues", label: "Vues" },
      { cle: "clics", label: "Clics" },
      { cle: "paniers", label: "Ajouts au panier" },
    ];
    return (
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-3 items-end gap-2">
          {champs.map((c) => (
            <label
              key={c.cle}
              className="flex flex-col gap-1.5 text-sm font-medium text-brume"
            >
              <span className="leading-tight">{c.label}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={chiffres[c.cle]}
                onChange={(ev) => {
                  setDiag(null);
                  setChiffres({ ...chiffres, [c.cle]: ev.target.value });
                }}
                className="champ h-[52px] w-full rounded-xl border border-white/20 bg-white/[.05] px-3 text-[17px] font-semibold text-white focus:border-white/60"
              />
            </label>
          ))}
        </div>
        {!diag ? (
          <button
            type="button"
            disabled={!rempli}
            onClick={() => {
              const c = {
                vues: n(chiffres.vues),
                clics: n(chiffres.clics),
                paniers: n(chiffres.paniers),
              };
              espace.relever(c);
              setDiag(diagnostiquer(c));
            }}
            className={boutonPrincipal}
          >
            Voir quoi changer{" "}
            <ArrowRight aria-hidden="true" size={19} strokeWidth={2.4} />
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
          >
            <div className="rounded-2xl border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] p-4 text-creme">
              <p className="m-0 text-[17px] font-semibold">{diag.titre}</p>
              <p className="m-0 mt-1 text-[16px] leading-normal">
                {diag.action}
              </p>
              <p className="m-0 mt-2 text-sm text-creme/75">{diag.detail}</p>
            </div>
            <button
              type="button"
              onClick={terminer}
              className={boutonPrincipal}
            >
              Compris, c’est fait{" "}
              <ArrowRight aria-hidden="true" size={19} strokeWidth={2.4} />
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={terminer} className={boutonPrincipal}>
        C’est fait <Check aria-hidden="true" size={19} strokeWidth={2.6} />
      </button>
      {s.validation === "verifiee" && (
        <p className="m-0 text-center text-sm text-[#8f95ad]">
          Bientôt vérifiée automatiquement par l’application.
        </p>
      )}
    </div>
  );
}

/** En haut : les 4 grandes étapes, et le parcours complet en un appui. */
function Avancement({ d }: { d: Dossier }) {
  const [ouvert, setOuvert] = useState(false);
  const grandes = GRANDES_ETAPES(d.p.voie);
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="flex cursor-pointer flex-col gap-3 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-4 text-left"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold tracking-[0.03em] text-brume">
            TON AVANCEMENT VERS LA PREMIÈRE VENTE
          </span>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className={`flex-none text-brume transition-transform ${ouvert ? "rotate-180" : ""}`}
          />
        </span>
        <span className="grid grid-cols-4 gap-1.5">
          {grandes.map((g) => {
            const sous = d.etapes.filter((s) => s.etape === g.n);
            const faites = sous.filter((s) => d.e.faites.includes(s.id)).length;
            const part =
              g.n < d.grande
                ? 1
                : g.n > d.grande
                  ? 0
                  : Math.max(0.12, faites / sous.length);
            return (
              <span key={g.n} className="flex flex-col gap-2">
                <span className="h-1.5 rounded-full bg-white/[.12]">
                  <motion.span
                    className="block h-full rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg,#FFE9CF,#FF9A4D 50%,#FF5FA8)",
                    }}
                    initial={false}
                    animate={{ width: `${part * 100}%` }}
                    transition={{ duration: 0.6, ease: COURBE }}
                  />
                </span>
                <span
                  className={`text-[13px] leading-tight font-semibold sm:text-sm ${g.n === d.grande ? "text-white" : g.n < d.grande ? "text-brume" : "text-[#8f95ad]"}`}
                >
                  {g.titre}
                </span>
              </span>
            );
          })}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {ouvert && (
          <motion.ol
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: COURBE }}
            className="m-0 flex list-none flex-col gap-1 overflow-hidden p-0"
          >
            {d.etapes.map((s) => {
              const faite = d.e.faites.includes(s.id);
              const courante = s.id === d.courante.id;
              return (
                <li
                  key={s.id}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] ${courante ? "bg-white/[.07] font-semibold" : ""}`}
                >
                  <span
                    className={`flex size-5 flex-none items-center justify-center rounded-full border-2 ${
                      faite
                        ? "border-white bg-white"
                        : courante
                          ? "border-orange"
                          : "border-white/25"
                    }`}
                  >
                    {faite && (
                      <Check
                        size={12}
                        strokeWidth={3.4}
                        className="text-nuit"
                      />
                    )}
                  </span>
                  <span
                    className={
                      faite
                        ? "text-brume"
                        : courante
                          ? "text-white"
                          : "text-[#8f95ad]"
                    }
                  >
                    {s.titre}
                  </span>
                  {courante && (
                    <span className="ml-auto text-sm text-orange">
                      Aujourd’hui
                    </span>
                  )}
                </li>
              );
            })}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Les petites victoires : chaque avancée réelle, marquée sobrement. */
const VICTOIRES: Record<string, string> = {
  "boutique-en-ligne": "Boutique ouverte sur Shopify",
  "page-produit": "Page produit prête",
  "video-1": "Première vidéo publiée",
  "video-2": "Deuxième vidéo",
  "video-3": "Troisième vidéo",
  "campagne-preparer": "Campagne prête",
  "campagne-lancer": "Première campagne lancée",
  "campagne-chiffres": "Premiers chiffres relevés",
};

/** Ordinateur : le parcours complet, toujours visible, groupé par grande étape. */
function ParcoursComplet({ d }: { d: Dossier }) {
  return (
    <div className="flex flex-col gap-4 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-5">
      <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">
        TON PARCOURS VERS LA PREMIÈRE VENTE
      </p>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {GRANDES_ETAPES(d.p.voie).map((g) => {
          const sous = d.etapes.filter((et) => et.etape === g.n);
          const finie = sous.every((et) => d.e.faites.includes(et.id));
          const enCours = g.n === d.grande;
          return (
            <li key={g.n} className="flex flex-col gap-1.5">
              <span className="flex items-center gap-2.5">
                <span
                  className={`flex size-7 flex-none items-center justify-center rounded-full text-sm font-bold ${
                    finie
                      ? "bg-white text-nuit"
                      : enCours
                        ? "border-2 border-orange text-white"
                        : "border border-white/20 text-[#8f95ad]"
                  }`}
                >
                  {finie ? <Check size={14} strokeWidth={3.2} /> : g.n}
                </span>
                <span
                  className={`text-[16px] font-semibold ${finie ? "text-brume" : enCours ? "text-white" : "text-[#8f95ad]"}`}
                >
                  {g.titre}
                </span>
              </span>
              {sous.length > 1 && (
                <ul className="m-0 ml-[13px] flex list-none flex-col gap-1 border-l border-white/10 p-0 pl-5">
                  {sous.map((et) => {
                    const faite = d.e.faites.includes(et.id);
                    const courante = et.id === d.courante.id;
                    return (
                      <li
                        key={et.id}
                        className={`flex items-center justify-between gap-2 text-[15px] ${courante ? "font-semibold text-white" : faite ? "text-brume line-through decoration-white/30" : "text-[#8f95ad]"}`}
                      >
                        {et.titre}
                        {courante && (
                          <span className="flex-none text-sm text-orange">
                            Aujourd’hui
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function Aujourdhui() {
  const monte = useMonte();
  const d = useDossier();
  const router = useRouter();
  const [bravo, setBravo] = useState<string | null>(null);

  if (!monte) return null;
  const s = d.courante;
  const victoires = d.etapes
    .filter((et) => d.e.faites.includes(et.id))
    .map((et) => VICTOIRES[et.id])
    .filter(Boolean);

  function terminer() {
    espace.terminer(s.id);
    setBravo(VICTOIRES[s.id] ?? "Étape terminée");
    window.setTimeout(() => setBravo(null), 3200);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const suivante = d.etapes.find(
    (et) => !d.e.faites.includes(et.id) && et.id !== s.id,
  );

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: COURBE }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="m-0 text-[15px] font-medium text-brume">
            Bonjour{d.p.prenom ? ` ${d.p.prenom}` : ""}
          </p>
          <h1 className="m-0 mt-1 font-display text-[clamp(28px,7vw,40px)] leading-[1.1] font-bold tracking-[-0.03em] lg:text-[44px]">
            Ton étape du jour
          </h1>
        </div>
        {/* Ordinateur : rappel de la boutique et de l'objectif */}
        <p className="m-0 hidden text-[15px] text-brume lg:block">
          <span className="font-semibold text-white">{d.p.nomBoutique}</span> ·{" "}
          {d.p.produit.nom} · objectif :{" "}
          {d.objectif.charAt(0).toLowerCase() + d.objectif.slice(1)}
        </p>
      </motion.div>

      <AnimatePresence>
        {bravo && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            role="status"
            className="flex items-center gap-3 rounded-2xl border border-[var(--encadre-trait)] bg-[var(--encadre-fond)] px-4 py-3.5 text-creme"
          >
            <PartyPopper
              aria-hidden="true"
              size={20}
              className="flex-none text-orange"
            />
            <span className="text-[16px] font-semibold">
              Bravo : {bravo.charAt(0).toLowerCase() + bravo.slice(1)} !
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Téléphone : l'avancement au-dessus de la carte */}
      <div className="lg:hidden">
        <Avancement d={d} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* L'étape du jour */}
        <AnimatePresence mode="wait">
          <motion.section
            key={s.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.55, ease: COURBE },
            }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
            className="saisie flex min-w-0 flex-col gap-6 p-5 sm:p-7 xl:p-9"
            aria-labelledby="etape-titre"
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-white">
                  Étape {s.etape} ·{" "}
                  {GRANDES_ETAPES(d.p.voie)[s.etape - 1].titre}
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-sm font-semibold text-brume">
                  <Clock aria-hidden="true" size={14} strokeWidth={2.2} />{" "}
                  {dureeDe(s, d.p)} min
                </span>
              </div>
              <h2
                id="etape-titre"
                className="m-0 font-display text-[clamp(24px,6vw,32px)] leading-[1.15] font-bold tracking-[-0.025em] lg:text-[36px]"
              >
                {s.titre}
              </h2>
              <p className="m-0 max-w-[720px] text-[17px] leading-normal text-brume">
                {s.pourquoi}
              </p>
            </div>

            <Contenu s={s} />

            {/* Ordinateur : la liste à gauche, la validation à droite */}
            <div className="grid gap-6 lg:items-start xl:grid-cols-2">
              <Checklist s={s} d={d} />
              <div className="flex flex-col gap-3">
                <Validation key={s.id} s={s} d={d} terminer={terminer} />
                <button
                  type="button"
                  onClick={() => {
                    espace.demanderAide(s.id);
                    router.push("/espace/coach");
                  }}
                  className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-transparent text-[16px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[.04]"
                >
                  <LifeBuoy aria-hidden="true" size={18} strokeWidth={2} /> Je
                  suis bloqué
                </button>
              </div>
            </div>
          </motion.section>
        </AnimatePresence>

        {/* Colonne de droite (sous la carte sur téléphone) */}
        <aside className="flex flex-col gap-6 lg:sticky lg:top-8">
          <div className="hidden lg:block">
            <ParcoursComplet d={d} />
          </div>

          {suivante && (
            <div className="hidden flex-col gap-2 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-5 lg:flex">
              <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">
                ENSUITE
              </p>
              <p className="m-0 text-[17px] font-semibold">{suivante.titre}</p>
              <p className="m-0 text-[15px] leading-normal text-brume">
                {suivante.pourquoi}
              </p>
            </div>
          )}

          {victoires.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="m-0 text-sm font-semibold tracking-[0.03em] text-brume">
                TES VICTOIRES
              </p>
              <div className="flex flex-wrap gap-2">
                {victoires.map((v) => (
                  <span
                    key={v}
                    className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[.05] px-3 py-1.5 text-sm font-semibold"
                  >
                    <Check
                      aria-hidden="true"
                      size={14}
                      strokeWidth={3}
                      className="text-orange"
                    />{" "}
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => router.push("/espace/coach")}
            className="hidden cursor-pointer items-center gap-4 rounded-[var(--r-carte)] border border-white/10 bg-white/[.03] p-5 text-left transition-colors hover:border-white/25 lg:flex"
          >
            <span className="flex size-11 flex-none items-center justify-center rounded-full bg-white text-nuit">
              <MessageCircle aria-hidden="true" size={20} strokeWidth={2.2} />
            </span>
            <span className="flex flex-col">
              <span className="text-[16px] font-semibold">Une question ?</span>
              <span className="text-[15px] text-brume">
                Ton coach connaît ta boutique et ton étape.
              </span>
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
