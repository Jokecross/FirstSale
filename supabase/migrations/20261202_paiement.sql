-- FirstShop : le paiement (Whop).
--
-- Quand Whop confirme un paiement (webhook signé, ou vérification du paiement auprès de l'API Whop),
-- notre serveur passe le dossier en « payée ». Ces fonctions exigent la clé serveur (SUPABASE_SERVEUR_CLE,
-- variable sensible de Vercel) : la base n'en garde que l'empreinte SHA-256, dans une table fermée.
-- L'empreinte est insérée à part (pas dans ce fichier).

create table public.cles_serveur (
  nom text primary key,
  empreinte bytea not null
);
alter table public.cles_serveur enable row level security;
revoke all on public.cles_serveur from anon, authenticated;

alter table public.dossiers
  add column formule text check (formule in ('1-mois', '3-mois', '12-mois')),
  add column whop_paiement text check (char_length(whop_paiement) < 100),
  add column whop_adhesion text check (char_length(whop_adhesion) < 100),
  add column adhesion_active boolean,
  add column paye_le timestamptz;
create unique index dossiers_whop_paiement_idx on public.dossiers (whop_paiement) where whop_paiement is not null;
create index dossiers_whop_adhesion_idx on public.dossiers (whop_adhesion) where whop_adhesion is not null;

-- Vrai si la clé est celle du serveur.
create function public._serveur_ok(p_cle text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.cles_serveur c
    where c.nom = 'serveur' and c.empreinte = extensions.digest(coalesce(p_cle, ''), 'sha256')
  );
$$;

-- Paiement confirmé par Whop. Le dossier est retrouvé par son id (metadata du paiement),
-- sinon par l'e-mail (le dossier le plus récent). Renvoie l'id du dossier, ou null.
create function public.marquer_payee(
  p_cle text, p_id uuid, p_email text, p_paiement text, p_adhesion text, p_formule text
) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not public._serveur_ok(p_cle) then raise exception 'interdit'; end if;
  -- Déjà enregistré (Whop renvoie parfois le même événement) : rien à refaire.
  select d.id into v_id from public.dossiers d where d.whop_paiement = p_paiement;
  if v_id is not null then return v_id; end if;
  if p_id is not null then
    select d.id into v_id from public.dossiers d where d.id = p_id;
  end if;
  if v_id is null and p_email is not null then
    select d.id into v_id from public.dossiers d
    where lower(d.email) = lower(trim(p_email)) order by d.maj_le desc limit 1;
  end if;
  if v_id is null then return null; end if;
  update public.dossiers set
    statut = 'payee',
    formule = coalesce(p_formule, formule),
    whop_paiement = coalesce(whop_paiement, p_paiement),
    whop_adhesion = coalesce(p_adhesion, whop_adhesion),
    adhesion_active = true,
    paye_le = coalesce(paye_le, now()),
    maj_le = now()
  where id = v_id;
  return v_id;
end;
$$;

-- Adhésion activée ou désactivée (résiliation, impayé, remboursement).
create function public.maj_adhesion(p_cle text, p_adhesion text, p_active boolean) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public._serveur_ok(p_cle) then raise exception 'interdit'; end if;
  update public.dossiers set adhesion_active = p_active, maj_le = now() where whop_adhesion = p_adhesion;
  return found;
end;
$$;

-- lire_dossier renvoie aussi la formule et l'état de l'adhésion.
create or replace function public.lire_dossier(p_id uuid, p_jeton text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public._jeton_ok(p_id, p_jeton) then return null; end if;
  return (
    select jsonb_build_object(
      'etat', d.etat,
      'statut', d.statut,
      'formule', d.formule,
      'adhesion_active', d.adhesion_active,
      'visuels', coalesce((
        select jsonb_object_agg(v.sorte, jsonb_build_object('cle', v.cle, 'image', v.image))
        from public.visuels v where v.dossier_id = d.id
      ), '{}'::jsonb)
    )
    from public.dossiers d where d.id = p_id
  );
end;
$$;

-- Statut seul (pour attendre la confirmation du paiement sans relire les visuels).
create function public.statut_dossier(p_id uuid, p_jeton text) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public._jeton_ok(p_id, p_jeton) then return null; end if;
  return (select d.statut from public.dossiers d where d.id = p_id);
end;
$$;

revoke all on function public._serveur_ok(text) from public, anon, authenticated;
revoke all on function public.marquer_payee(text, uuid, text, text, text, text) from public, authenticated;
revoke all on function public.maj_adhesion(text, text, boolean) from public, authenticated;
revoke all on function public.statut_dossier(uuid, text) from public, authenticated;
grant execute on function public.marquer_payee(text, uuid, text, text, text, text) to anon;
grant execute on function public.maj_adhesion(text, text, boolean) to anon;
grant execute on function public.statut_dossier(uuid, text) to anon;

-- (migration « visuel_serveur ») Lecture d'un visuel par le serveur, pour le fichier d'import Shopify.
create function public.lire_visuel_serveur(p_cle text, p_id uuid, p_sorte text) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public._serveur_ok(p_cle) then raise exception 'interdit'; end if;
  return (select v.image from public.visuels v where v.dossier_id = p_id and v.sorte = p_sorte);
end;
$$;
revoke all on function public.lire_visuel_serveur(text, uuid, text) from public, authenticated;
grant execute on function public.lire_visuel_serveur(text, uuid, text) to anon;
