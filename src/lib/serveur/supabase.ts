// Appels à la base Supabase, côté serveur uniquement.
// Clé publique (rôle anon) : elle ne peut appeler que les fonctions de supabase/migrations/20261201_dossiers.sql,
// qui exigent le jeton secret du dossier. Les tables elles-mêmes sont fermées.

const URL_BASE = process.env.SUPABASE_URL;
const CLE = process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabasePret = () => Boolean(URL_BASE && CLE);

/** Appelle une fonction de la base. Renvoie son résultat, ou lève une erreur. */
export async function rpc<T>(fonction: string, args: Record<string, unknown>): Promise<T> {
  if (!URL_BASE || !CLE) throw new Error("Supabase non configuré");
  const rep = await fetch(`${URL_BASE}/rest/v1/rpc/${fonction}`, {
    method: "POST",
    headers: { apikey: CLE, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!rep.ok) throw new Error(`Supabase ${fonction} : ${rep.status}`);
  return (await rep.json()) as T;
}
