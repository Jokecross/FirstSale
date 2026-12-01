// Visuels des produits d'exemple.
// Si le produit a de vraies photos (générées avec kie.ai, dans public/produits/{id}/), on les affiche ;
// sinon, un rendu dessiné façon photo de studio (SVG), en attendant.

import Image from "next/image";
import { useId, type CSSProperties, type ReactNode } from "react";
import { PHOTOS, type IdProduit, type VuePhoto } from "@/lib/catalogue";

type Fond = "studio" | "clair" | "sombre" | "aucun";

type Props = {
  id: IdProduit;
  /** Couleur douce du produit, pour le fond « studio ». */
  teinte: string;
  fond?: Fond;
  className?: string;
  style?: CSSProperties;
  /** Gros plan (galerie de la fiche produit) : agrandissement et point fixe, ex. 1.8 et "50% 40%". */
  zoom?: number;
  origine?: string;
  /** Photo voulue (fond clair, fond sombre, mise en scène, gros plan). Par défaut, déduite du fond. */
  photo?: VuePhoto;
  /** Largeur d'affichage, pour charger la bonne taille d'image. */
  tailles?: string;
  /** Photo fournie (produit collé par le visiteur) : prioritaire sur les photos du catalogue. */
  src?: string | null;
  /** Photos générées pour SA boutique (mise en scène, gros plan) : prioritaires pour leur vue. */
  generees?: Partial<Record<VuePhoto, string>>;
};

function vueDe(fond: Fond, zoom: number): VuePhoto {
  if (zoom >= 1.4) return "detail";
  if (fond === "sombre") return "sombre";
  if (fond === "aucun") return "scene";
  return "clair";
}

function fondDe(fond: Fond, teinte: string): string | undefined {
  if (fond === "aucun") return undefined;
  if (fond === "clair") return "linear-gradient(170deg, #F7F6F3 0%, #ECEAE5 100%)";
  if (fond === "sombre") return "radial-gradient(75% 60% at 50% 38%, #2B2722 0%, #161411 60%, #0E0D0B 100%)";
  return `radial-gradient(80% 70% at 50% 30%, color-mix(in srgb, ${teinte} 38%, white) 0%, color-mix(in srgb, ${teinte} 70%, white) 55%, ${teinte} 100%)`;
}

export function VisuelProduit({ id, teinte, fond = "studio", className = "", style, zoom = 1, origine = "50% 50%", photo, tailles = "(min-width: 1024px) 40vw, 80vw", src, generees }: Props) {
  const brut = useId();
  const generee = generees?.[photo ?? vueDe(fond, zoom)];
  if (generee) {
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ background: "#EDEAE4", ...style }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- photo générée, en data URL */}
        <img src={generee} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      </div>
    );
  }
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ background: "#F2F0EC", ...style }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- photo en data URL, non optimisable */}
        <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-contain" style={zoom === 1 ? undefined : { transform: `scale(${zoom})`, transformOrigin: origine }} />
      </div>
    );
  }
  const vues = PHOTOS[id];
  if (vues) {
    const voulue = photo ?? vueDe(fond, zoom);
    const vue = vues.includes(voulue) ? voulue : "clair";
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ background: "#EDEAE4", ...style }}>
        <Image src={`/produits/${id}/${vue}.jpg`} alt="" fill sizes={tailles} className="object-cover" draggable={false} />
      </div>
    );
  }
  const u = (nom: string) => `${brut.replace(/[^a-zA-Z0-9_-]/g, "")}-${nom}`;
  const ref = (nom: string) => `url(#${u(nom)})`;
  const sombre = fond === "sombre";

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: fondDe(fond, teinte), ...style }}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true" style={zoom === 1 ? undefined : { transform: `scale(${zoom})`, transformOrigin: origine }}>
        <defs>
          <radialGradient id={u("ombre")} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity={sombre ? 0.7 : 0.26} />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={u("reflet")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="174" rx="62" ry="8" fill={ref("ombre")} />
        {(DESSINS[id] ?? DESSINS.perso!)(u, ref)}
      </svg>
    </div>
  );
}

type Outils = (nom: string) => string;
type Dessin = (u: Outils, ref: Outils) => ReactNode;

/** Dégradé vertical ou diagonal, raccourci. */
function Deg({ id, de, a, diag = false }: { id: string; de: string; a: string; diag?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={diag ? "1" : "0"} y2="1">
      <stop offset="0%" stopColor={de} />
      <stop offset="100%" stopColor={a} />
    </linearGradient>
  );
}

/** Dégradé horizontal (volume d'un cylindre : clair à gauche, sombre à droite). */
function Cyl({ id, clair, base, sombre }: { id: string; clair: string; base: string; sombre: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={base} />
      <stop offset="28%" stopColor={clair} />
      <stop offset="70%" stopColor={base} />
      <stop offset="100%" stopColor={sombre} />
    </linearGradient>
  );
}

const DESSINS: Partial<Record<IdProduit, Dessin>> = {
  perso: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("carton")} de="#E9D8BC" a="#C9AE84" diag />
      </defs>
      <path d="M50 78 L100 56 L150 78 L150 146 L100 168 L50 146 Z" fill={ref("carton")} />
      <path d="M50 78 L100 100 L150 78 M100 100 L100 168" stroke="#A88B62" strokeWidth="3" fill="none" />
      <path d="M74 67 L124 89" stroke="#F4EBDD" strokeWidth="9" />
    </g>
  ),
  sweat: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("corps")} de="#AFC0FA" a="#7F95E6" diag />
        <Deg id={u("capuche")} de="#9BAEF3" a="#7085D8" />
      </defs>
      <path d="M68 54 Q100 42 132 54 L160 70 Q170 76 172 88 L178 128 Q179 134 173 135 L158 137 Q152 137 151 131 L146 106 L146 164 Q146 171 139 171 L61 171 Q54 171 54 164 L54 106 L49 131 Q48 137 42 137 L27 135 Q21 134 22 128 L28 88 Q30 76 40 70 Z" fill={ref("corps")} />
      <path d="M54 160 L146 160 L146 164 Q146 171 139 171 L61 171 Q54 171 54 164 Z" fill="#6E83D2" />
      <path d="M22 126 L37 128 L36 134 L21 132 Z M178 126 L163 128 L164 134 L179 132 Z" fill="#6E83D2" />
      <path d="M72 56 Q76 30 100 28 Q124 30 128 56 Q116 72 100 72 Q84 72 72 56 Z" fill={ref("capuche")} />
      <path d="M84 52 Q100 66 116 52 Q111 41 100 40 Q89 41 84 52 Z" fill="#3E4C8C" />
      <path d="M93 64 L91 92 M107 64 L109 92" stroke="#EEF1FF" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M72 128 L128 128 L134 156 L66 156 Z" fill="#7A8FE0" stroke="#6A7ED0" strokeWidth="1.2" />
      <path d="M60 80 Q58 120 62 150" stroke="#fff" strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  ),
  lunettes: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("verre")} de="#5B3A22" a="#1E130C" diag />
        <Deg id={u("monture")} de="#E9B171" a="#9C5B26" diag />
      </defs>
      <path d="M30 86 L14 80 M170 86 L186 80" stroke={ref("monture")} strokeWidth="6" strokeLinecap="round" />
      <rect x="28" y="78" width="66" height="48" rx="20" fill={ref("verre")} stroke={ref("monture")} strokeWidth="7" />
      <rect x="106" y="78" width="66" height="48" rx="20" fill={ref("verre")} stroke={ref("monture")} strokeWidth="7" />
      <path d="M94 92 Q100 84 106 92" stroke={ref("monture")} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M40 112 L66 84 M48 116 L72 90" stroke="#fff" strokeOpacity=".28" strokeWidth="4" strokeLinecap="round" />
      <path d="M118 112 L144 84 M126 116 L150 90" stroke="#fff" strokeOpacity=".28" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  montre: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("bracelet")} de="#D9CBF7" a="#A895DC" />
        <Deg id={u("or")} de="#F6E2B0" a="#B98A3E" diag />
      </defs>
      <rect x="80" y="24" width="40" height="56" rx="9" fill={ref("bracelet")} />
      <rect x="80" y="120" width="40" height="56" rx="9" fill={ref("bracelet")} />
      {[138, 150, 162].map((y) => (
        <circle key={y} cx="100" cy={y} r="2.4" fill="#8B78C2" />
      ))}
      <rect x="134" y="94" width="8" height="12" rx="2.5" fill={ref("or")} />
      <circle cx="100" cy="100" r="36" fill={ref("or")} />
      <circle cx="100" cy="100" r="29" fill="#FBFAF6" />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} x="99" y="74" width="2" height="6" rx="1" fill="#2A2730" transform={`rotate(${a} 100 100)`} />
      ))}
      <path d="M100 100 L100 82 M100 100 L114 106" stroke="#2A2730" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="100" cy="100" r="2.6" fill="#B98A3E" />
      <path d="M78 86 Q84 76 94 72" stroke="#fff" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  gourde: (u, ref) => (
    <g>
      <defs>
        <Cyl id={u("corps")} clair="#A7EEDF" base="#4DBFA8" sombre="#2E8F7C" />
        <Cyl id={u("bouchon")} clair="#4A5562" base="#262D36" sombre="#12161B" />
      </defs>
      <path d="M88 34 Q100 16 112 34" stroke="#262D36" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="80" y="32" width="40" height="28" rx="8" fill={ref("bouchon")} />
      <path d="M74 66 Q74 58 84 58 L116 58 Q126 58 126 66 L128 80 L128 158 Q128 172 114 172 L86 172 Q72 172 72 158 L72 80 Z" fill={ref("corps")} />
      <rect x="72" y="100" width="56" height="16" fill="#fff" fillOpacity=".22" />
      <rect x="81" y="72" width="7" height="88" rx="3.5" fill="#fff" fillOpacity=".38" />
    </g>
  ),
  elastiques: () => (
    <g fill="none" strokeLinecap="round">
      <ellipse cx="88" cy="118" rx="52" ry="30" stroke="#FF8A65" strokeWidth="13" transform="rotate(-14 88 118)" />
      <ellipse cx="114" cy="106" rx="48" ry="27" stroke="#FFC857" strokeWidth="13" transform="rotate(12 114 106)" />
      <ellipse cx="100" cy="134" rx="54" ry="24" stroke="#7C9CFF" strokeWidth="13" />
      <ellipse cx="100" cy="134" rx="54" ry="24" stroke="#fff" strokeOpacity=".3" strokeWidth="3" strokeDasharray="30 200" />
      <ellipse cx="114" cy="106" rx="48" ry="27" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeDasharray="26 200" transform="rotate(12 114 106)" />
    </g>
  ),
  sacSport: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("sac")} de="#93AEF0" a="#5672C9" />
      </defs>
      <path d="M72 90 Q74 52 100 52 Q126 52 128 90" stroke="#2C3A6B" strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x="30" y="84" width="140" height="78" rx="36" fill={ref("sac")} />
      <ellipse cx="44" cy="123" rx="12" ry="34" fill="#4A64B8" />
      <ellipse cx="156" cy="123" rx="12" ry="34" fill="#4A64B8" />
      <path d="M52 94 L148 94" stroke="#2C3A6B" strokeWidth="3" strokeLinecap="round" />
      <rect x="120" y="92" width="12" height="8" rx="2" fill="#E7ECFA" />
      <rect x="56" y="140" width="88" height="14" rx="7" fill="#fff" fillOpacity=".18" />
      <path d="M60 104 Q100 98 140 104" stroke="#fff" strokeOpacity=".3" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  lampe: (u, ref) => (
    <g>
      <defs>
        <radialGradient id={u("halo")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE6A8" stopOpacity=".9" />
          <stop offset="100%" stopColor="#FFE6A8" stopOpacity="0" />
        </radialGradient>
        <Deg id={u("dome")} de="#FFF8E8" a="#F6D38C" />
        <Cyl id={u("pied")} clair="#E9D3B4" base="#B48E62" sombre="#7C5D3B" />
      </defs>
      <circle cx="100" cy="92" r="84" fill={ref("halo")} />
      <rect x="95" y="98" width="10" height="58" fill={ref("pied")} />
      <path d="M66 160 Q66 150 100 150 Q134 150 134 160 L134 164 Q134 172 100 172 Q66 172 66 164 Z" fill={ref("pied")} />
      <path d="M46 100 Q48 38 100 36 Q152 38 154 100 Z" fill={ref("dome")} />
      <ellipse cx="100" cy="100" rx="54" ry="7" fill="#FFD27A" />
      <path d="M62 86 Q66 56 92 46" stroke="#fff" strokeOpacity=".8" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  bougie: (u, ref) => (
    <g>
      <defs>
        <radialGradient id={u("lueur")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD58A" stopOpacity=".85" />
          <stop offset="100%" stopColor="#FFD58A" stopOpacity="0" />
        </radialGradient>
        <Deg id={u("flamme")} de="#FFF3B0" a="#FF8A3D" />
        <Cyl id={u("verre")} clair="#FFD9CF" base="#F2A493" sombre="#C9705E" />
      </defs>
      <circle cx="100" cy="62" r="40" fill={ref("lueur")} />
      <rect x="60" y="76" width="80" height="94" rx="12" fill={ref("verre")} />
      <ellipse cx="100" cy="84" rx="36" ry="7" fill="#FFF1E6" />
      <path d="M100 84 L100 72" stroke="#3A2A22" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M100 44 Q111 60 105 70 Q100 75 95 70 Q89 60 100 44 Z" fill={ref("flamme")} />
      <rect x="70" y="112" width="60" height="36" rx="4" fill="#FFF8F2" />
      <rect x="82" y="122" width="36" height="4" rx="2" fill="#C9705E" />
      <rect x="88" y="132" width="24" height="3" rx="1.5" fill="#E2A898" />
      <rect x="66" y="90" width="6" height="70" rx="3" fill="#fff" fillOpacity=".35" />
    </g>
  ),
  vase: (u, ref) => (
    <g>
      <defs>
        <Cyl id={u("vase")} clair="#FBD7EA" base="#EBA5CB" sombre="#C276A2" />
      </defs>
      <g stroke="#6F9C7C" strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M98 72 Q92 50 78 30" />
        <path d="M100 72 Q104 46 118 26" />
        <path d="M102 72 Q112 58 136 50" />
      </g>
      <g fill="#8DBB97">
        <ellipse cx="82" cy="40" rx="7" ry="4" transform="rotate(-50 82 40)" />
        <ellipse cx="90" cy="54" rx="7" ry="4" transform="rotate(30 90 54)" />
        <ellipse cx="114" cy="36" rx="7" ry="4" transform="rotate(-30 114 36)" />
        <ellipse cx="108" cy="52" rx="7" ry="4" transform="rotate(40 108 52)" />
        <ellipse cx="128" cy="50" rx="7" ry="4" transform="rotate(-10 128 50)" />
        <ellipse cx="74" cy="28" rx="6" ry="3.6" transform="rotate(-60 74 28)" />
        <ellipse cx="120" cy="24" rx="6" ry="3.6" transform="rotate(-20 120 24)" />
      </g>
      <path d="M86 78 Q86 70 92 68 L108 68 Q114 70 114 78 Q114 90 124 104 Q140 128 128 152 Q120 170 100 170 Q80 170 72 152 Q60 128 76 104 Q86 90 86 78 Z" fill={ref("vase")} />
      <path d="M80 112 Q72 132 80 150" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  jade: (u, ref) => (
    <g transform="rotate(-20 100 100)">
      <defs>
        <Deg id={u("jade")} de="#BDF0D4" a="#5DBB8C" />
        <Deg id={u("or")} de="#F3DDA6" a="#B88C40" diag />
      </defs>
      <path d="M50 60 L44 60 Q40 60 40 66 L40 74 Q40 92 64 97 L100 102 L136 97 Q160 92 160 74 L160 66 Q160 60 156 60 L150 60" stroke={ref("or")} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <rect x="54" y="42" width="92" height="34" rx="17" fill={ref("jade")} />
      <rect x="62" y="48" width="76" height="7" rx="3.5" fill="#fff" fillOpacity=".5" />
      <rect x="91" y="100" width="18" height="58" rx="9" fill={ref("jade")} />
      <path d="M100 158 L100 164 M82 168 L82 164 L118 164 L118 168" stroke={ref("or")} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="78" y="166" width="44" height="18" rx="9" fill={ref("jade")} />
    </g>
  ),
  miroir: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("glace")} de="#EEF3F8" a="#B9C6D6" diag />
        <Cyl id={u("pied")} clair="#FFFFFF" base="#F1DCE6" sombre="#C9A9B8" />
        <radialGradient id={u("led")} cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#FFF6E0" stopOpacity="0" />
          <stop offset="90%" stopColor="#FFF6E0" stopOpacity=".95" />
          <stop offset="100%" stopColor="#FFF6E0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="84" r="66" fill={ref("led")} />
      <rect x="94" y="136" width="12" height="22" fill={ref("pied")} />
      <path d="M64 166 Q64 156 100 156 Q136 156 136 166 Q136 172 100 172 Q64 172 64 166 Z" fill={ref("pied")} />
      <circle cx="100" cy="84" r="56" fill={ref("pied")} />
      <circle cx="100" cy="84" r="49" fill="none" stroke="#FFF7E6" strokeWidth="4" />
      <circle cx="100" cy="84" r="43" fill={ref("glace")} />
      <path d="M72 70 L96 46 M76 86 L112 50" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  brosse: (u, ref) => (
    <g transform="rotate(-16 100 100)">
      <defs>
        <Deg id={u("corps")} de="#D6EEFF" a="#86C2EC" diag />
      </defs>
      <ellipse cx="100" cy="104" rx="48" ry="64" fill={ref("corps")} />
      <ellipse cx="100" cy="88" rx="34" ry="38" fill="#EAF6FF" />
      {Array.from({ length: 5 }, (_, l) =>
        Array.from({ length: 5 }, (_, c) => {
          const x = 78 + c * 11;
          const y = 66 + l * 11;
          const dans = ((x - 100) / 30) ** 2 + ((y - 88) / 34) ** 2 < 1;
          return dans ? <circle key={`${l}-${c}`} cx={x} cy={y} r="2.6" fill="#9FCDEE" /> : null;
        }),
      )}
      <rect x="92" y="140" width="16" height="6" rx="3" fill="#5FA4D6" />
      <path d="M62 80 Q60 110 70 136" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  support: (u, ref) => (
    <g>
      <defs>
        <Cyl id={u("alu")} clair="#F2F4F8" base="#C3CAD6" sombre="#8C95A6" />
        <linearGradient id={u("ecran")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE9CF" />
          <stop offset="50%" stopColor="#FF9A4D" />
          <stop offset="100%" stopColor="#FF5FA8" />
        </linearGradient>
      </defs>
      <path d="M48 160 L152 160 L152 168 Q152 172 148 172 L52 172 Q48 172 48 168 Z" fill={ref("alu")} />
      <path d="M118 160 L100 76 L110 72 L132 160 Z" fill={ref("alu")} />
      <g transform="rotate(-14 92 100)">
        <rect x="62" y="36" width="60" height="112" rx="12" fill="#1A1D24" />
        <rect x="66" y="40" width="52" height="104" rx="9" fill={ref("ecran")} />
        <rect x="84" y="44" width="16" height="4" rx="2" fill="#1A1D24" />
        <path d="M74 60 L96 50" stroke="#fff" strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M58 150 L76 150 L76 158 L58 158 Z" fill={ref("alu")} />
    </g>
  ),
  ecouteurs: (u, ref) => (
    <g>
      <defs>
        <Deg id={u("boitier")} de="#FFFFFF" a="#D9D6EE" />
        <Deg id={u("ecouteur")} de="#FFFFFF" a="#CFCBE8" diag />
      </defs>
      <rect x="54" y="100" width="92" height="70" rx="32" fill={ref("boitier")} />
      <path d="M56 122 L144 122" stroke="#B9B4DA" strokeWidth="2" />
      <circle cx="100" cy="140" r="2.6" fill="#7DDB9A" />
      <g transform="rotate(-18 78 66)">
        <rect x="72" y="66" width="12" height="40" rx="6" fill={ref("ecouteur")} />
        <circle cx="78" cy="62" r="15" fill={ref("ecouteur")} />
        <circle cx="74" cy="60" r="5" fill="#3B3754" />
      </g>
      <g transform="rotate(18 124 70)">
        <rect x="118" y="70" width="12" height="40" rx="6" fill={ref("ecouteur")} />
        <circle cx="124" cy="66" r="15" fill={ref("ecouteur")} />
        <circle cx="128" cy="64" r="5" fill="#3B3754" />
      </g>
      <path d="M64 136 Q66 116 82 108" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  lampeBureau: (u, ref) => (
    <g>
      <defs>
        <linearGradient id={u("faisceau")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF1B8" stopOpacity=".9" />
          <stop offset="100%" stopColor="#FFF1B8" stopOpacity="0" />
        </linearGradient>
        <Deg id={u("metal")} de="#4B5260" a="#22262E" diag />
      </defs>
      <path d="M134 90 L158 96 L196 172 L104 172 Z" fill={ref("faisceau")} />
      <path d="M44 166 Q44 158 70 158 Q96 158 96 166 L96 168 Q96 172 70 172 Q44 172 44 168 Z" fill={ref("metal")} />
      <path d="M70 160 L92 96 L142 70" stroke={ref("metal")} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="92" cy="96" r="7" fill="#5B6372" />
      <path d="M132 60 L166 70 L160 94 L126 84 Z" fill={ref("metal")} />
      <path d="M128 84 L160 94" stroke="#FFF1B8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="142" cy="70" r="6" fill="#5B6372" />
    </g>
  ),
};
