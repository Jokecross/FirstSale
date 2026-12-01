import { Accueil } from "@/components/accueil/Accueil";
import { PiedDePage } from "@/components/PiedDePage";

export default function Page() {
  return (
    <>
      <Accueil />
      {/* Fondu entre les halos de l'accueil et le pied de page : pas de coupure nette (visible sous la barre de Safari). */}
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[min(26vh,220px)] h-[min(26vh,220px)] bg-[linear-gradient(to_bottom,rgba(6,7,12,0)_0%,rgba(6,7,12,.35)_50%,#06070C_100%)]" />
        <PiedDePage />
      </div>
    </>
  );
}
