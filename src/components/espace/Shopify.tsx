"use client";

// Étape 1 de l'espace : mettre sa boutique en ligne sur Shopify, en 5 actions guidées.
// Shopify encaisse ses clients et gère ses commandes ; nous, on lui donne tout ce qu'il faut importer :
// ses réglages de design, le fichier de son produit (photos, textes, prix) et ses pages obligatoires.

import { Download, ExternalLink, FileText, Palette, Rocket, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useDossier } from "@/lib/dossier";
import { espace } from "@/lib/espace-store";
import { pagesLegales, VENDEUR_VIDE, type Vendeur } from "@/lib/pages-legales";
import { useParcours } from "@/lib/parcours-store";
import { lienDossier } from "@/lib/sauvegarde";
import { ACopier } from "./communs";

/** La police Shopify la plus proche de celle de sa boutique. */
function policeShopify(famille: string) {
  if (famille.includes("serif") && !famille.includes("sans-serif")) return "Playfair Display";
  if (famille.includes("rounded")) return "Nunito Sans";
  return "Inter";
}

function Bloc({ n, icone: Icone, titre, children }: { n: number; icone: typeof Store; titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-white/10 bg-white/[.03] p-4 sm:p-5">
      <h3 className="m-0 flex items-center gap-3 text-[18px] font-bold text-white">
        <span className="flex size-8 flex-none items-center justify-center rounded-full bg-white text-[15px] font-bold text-nuit">{n}</span>
        <Icone aria-hidden="true" size={18} strokeWidth={2} className="text-orange" />
        {titre}
      </h3>
      {children}
    </section>
  );
}

function Chemin({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[15px] leading-normal text-brume">{children}</p>;
}

const bouton =
  "flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-5 text-[15px] font-semibold text-white no-underline transition-colors hover:border-white/45 disabled:cursor-default disabled:opacity-50";

function Champ({ label, valeur, onChange, aide, type = "text" }: { label: string; valeur: string; onChange: (v: string) => void; aide?: string; type?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[14px] font-semibold text-white">{label}</span>
      <input
        type={type}
        value={valeur}
        onChange={(ev) => onChange(ev.target.value)}
        className="min-h-12 rounded-xl border border-white/15 bg-white/[.05] px-3.5 text-[16px] text-white outline-none focus:border-white/50"
      />
      {aide && <span className="text-[13px] text-[#8f95ad]">{aide}</span>}
    </label>
  );
}

export function MiseEnLigneShopify() {
  const d = useDossier();
  const parcoursFait = useParcours();
  const [telechargement, setTelechargement] = useState<"" | "en-cours" | "erreur">("");
  const vendeur: Vendeur = d.e.vendeur ?? {
    ...VENDEUR_VIDE,
    nom: parcoursFait.prenom,
    email: parcoursFait.email,
  };
  const maj = (champ: keyof Vendeur) => (v: string) => espace.renseignerVendeur({ ...vendeur, [champ]: v });
  const pages = pagesLegales(d.p.nomBoutique, vendeur);
  const s = d.p.style;

  async function telechargerProduit() {
    const lien = lienDossier();
    if (!lien) return setTelechargement("erreur");
    setTelechargement("en-cours");
    try {
      const r = await fetch("/api/shopify/produit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lien.id, jeton: lien.jeton }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = /filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") ?? "")?.[1] ?? "produit-shopify.csv";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setTelechargement("");
    } catch {
      setTelechargement("erreur");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Bloc n={1} icone={Store} titre="Crée ton compte Shopify">
        <Chemin>
          Choisis l’essai gratuit. Quand Shopify demande le nom de ta boutique, mets{" "}
          <span className="font-semibold text-white">{d.p.nomBoutique}</span>.
        </Chemin>
        <a href="https://www.shopify.com/fr" target="_blank" rel="noopener noreferrer" className={bouton}>
          Ouvrir Shopify <ExternalLink aria-hidden="true" size={16} strokeWidth={2} />
        </a>
      </Bloc>

      <Bloc n={2} icone={Palette} titre="Mets ton design">
        <Chemin>
          Dans Shopify : <span className="text-white">Boutique en ligne › Thèmes › Personnaliser › Paramètres du thème</span>. Mets ces réglages :
        </Chemin>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <ACopier id="couleur-bouton" titre="Couleur des boutons" texte={s.accent} />
          <ACopier id="couleur-fond" titre="Couleur de fond" texte={s.fond} />
          <ACopier id="couleur-texte" titre="Couleur du texte" texte={s.texte} />
          <ACopier id="police" titre="Police des titres" texte={policeShopify(s.police)} />
        </div>
        <Chemin>Pour le logo, écris simplement le nom de ta boutique : {d.p.nomBoutique}.</Chemin>
      </Bloc>

      <Bloc n={3} icone={Download} titre="Importe ton produit">
        <Chemin>
          Le fichier contient ton produit avec ses photos, sa description, ses choix et son prix. Dans Shopify :{" "}
          <span className="text-white">Produits › Importer › choisis le fichier › Importer les produits</span>.
        </Chemin>
        <button type="button" onClick={telechargerProduit} disabled={d.exemple || telechargement === "en-cours"} className={bouton}>
          <Download aria-hidden="true" size={16} strokeWidth={2} />
          {telechargement === "en-cours" ? "Préparation…" : "Télécharger ton fichier produit"}
        </button>
        {telechargement === "erreur" && (
          <p role="alert" className="m-0 text-[14px] text-orange">
            Le fichier n’a pas pu être préparé. Réessaie dans un instant, ou demande au coach.
          </p>
        )}
      </Bloc>

      <Bloc n={4} icone={UserRound} titre="Colle tes pages obligatoires">
        <Chemin>Remplis tes informations : elles s’ajoutent toutes seules dans tes pages.</Chemin>
        <div className="grid gap-3 sm:grid-cols-2">
          <Champ label="Ton nom (ou celui de ton entreprise)" valeur={vendeur.nom} onChange={maj("nom")} />
          <Champ label="Ton e-mail de contact" type="email" valeur={vendeur.email} onChange={maj("email")} />
          <Champ label="Ton adresse" valeur={vendeur.adresse} onChange={maj("adresse")} />
          <Champ label="Ton numéro SIRET" valeur={vendeur.siret} onChange={maj("siret")} aide="Si tu as une micro-entreprise. Sinon, laisse vide." />
          <Champ label="Délai de livraison annoncé" valeur={vendeur.delai} onChange={maj("delai")} aide="Vérifie-le chez ton fournisseur." />
        </div>
        <div className="flex flex-col gap-2.5">
          {pages.map((pg) => (
            <details key={pg.id} className="group rounded-2xl border border-white/10 bg-white/[.03] [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none flex-col justify-center gap-0.5 px-4 py-2.5">
                <span className="flex items-center gap-2 text-[16px] font-semibold text-white">
                  <FileText aria-hidden="true" size={16} strokeWidth={2} /> {pg.titre}
                </span>
                <span className="text-[13px] text-[#8f95ad]">Où la coller : {pg.ou}</span>
              </summary>
              <div className="px-3 pb-3">
                <ACopier id={`page-${pg.id}`} titre={pg.titre} texte={pg.texte} />
              </div>
            </details>
          ))}
        </div>
        <p className="m-0 text-[13px] text-[#8f95ad]">Ce sont des modèles standards : relis-les, et fais-les vérifier si tu as un doute.</p>
      </Bloc>

      <Bloc n={5} icone={Rocket} titre="Ouvre ta boutique">
        <Chemin>
          Dans Shopify : <span className="text-white">Paramètres › Forfait</span>, choisis un forfait. Puis{" "}
          <span className="text-white">Boutique en ligne › Préférences</span> : retire le mot de passe. Ta boutique est visible par tout le monde.
        </Chemin>
      </Bloc>

      <Link href="/guide" className={bouton}>
        <FileText aria-hidden="true" size={16} strokeWidth={2} /> Le guide complet, à imprimer ou en PDF
      </Link>
    </div>
  );
}
