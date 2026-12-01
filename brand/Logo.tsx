// Logo FirstShop : le signe (F en mouvement) et le nom.
// Le signe prend la couleur du texte courant (currentColor).

export function LogoMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} className={className} aria-hidden="true">
      <path
        d="M22 20H78L66 36H40V42H68L58 56H40V76H22Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Signe dans un carré blanc arrondi + nom, comme dans la barre du haut de la page d'accueil.
export function Logo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        style={{
          width: 30, height: 30, borderRadius: 9, background: "#FFFFFF", color: "#06070C",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <LogoMark size={22} />
      </span>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 22, letterSpacing: "-0.02em" }}>
        FirstShop
      </span>
    </span>
  );
}
