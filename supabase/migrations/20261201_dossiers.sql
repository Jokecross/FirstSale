-- FirstShop : la boutique de chaque visiteur, sauvegardée dès qu'il donne son e-mail (écran « compte »).
--
-- Sécurité : les tables sont fermées (RLS activé, aucune règle, aucun droit pour anon/authenticated).
-- On n'y accède que par les fonctions ci-dessous, qui exigent le jeton secret du dossier.
-- Le jeton est créé ici, renvoyé une seule fois au navigateur, et seul son empreinte SHA-256 est gardée.

create table public.dossiers (
  id uuid primary key default gen_random_uuid(),
  jeton_hash bytea not null,
  email text not null check (char_length(email) between 3 and 254),
  prenom text,
  nom_boutique text,
  etape int,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'payee')),
  etat jsonb not null default '{}'::jsonb check (pg_column_size(etat) < 300000),
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
create index dossiers_email_idx on public.dossiers (lower(email));

create table public.visuels (
  dossier_id uuid not null references public.dossiers (id) on delete cascade,
  sorte text not null check (sorte in ('scene', 'detail', 'vertical', 'produit')),
  cle text not null check (char_length(cle) < 300),
  image text not null check (char_length(image) < 2000000 and image like 'data:image/%'),
  maj_le timestamptz not null default now(),
  primary key (dossier_id, sorte)
);

alter table public.dossiers enable row level security;
alter table public.visuels enable row level security;
revoke all on public.dossiers, public.visuels from anon, authenticated;

-- Vrai si le jeton correspond au dossier.
create function public._jeton_ok(p_id uuid, p_jeton text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.dossiers d
    where d.id = p_id and d.jeton_hash = extensions.digest(coalesce(p_jeton, ''), 'sha256')
  );
$$;

create function public.creer_dossier(p_email text, p_etat jsonb)
returns table (id uuid, jeton text)
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jeton text := encode(extensions.gen_random_bytes(32), 'hex');
  v_id uuid;
begin
  if p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then raise exception 'email invalide'; end if;
  insert into public.dossiers (jeton_hash, email, prenom, nom_boutique, etape, etat)
  values (
    extensions.digest(v_jeton, 'sha256'), lower(trim(p_email)),
    left(p_etat ->> 'prenom', 80), left(p_etat ->> 'nom', 80), (p_etat ->> 'etape')::int, p_etat
  )
  returning dossiers.id into v_id;
  return query select v_id, v_jeton;
end;
$$;

create function public.sauver_dossier(p_id uuid, p_jeton text, p_etat jsonb)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public._jeton_ok(p_id, p_jeton) then return false; end if;
  update public.dossiers set
    etat = p_etat,
    prenom = left(p_etat ->> 'prenom', 80),
    nom_boutique = left(p_etat ->> 'nom', 80),
    etape = (p_etat ->> 'etape')::int,
    email = case when (p_etat ->> 'email') ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then lower(trim(p_etat ->> 'email')) else email end,
    maj_le = now()
  where dossiers.id = p_id;
  return true;
end;
$$;

create function public.sauver_visuel(p_id uuid, p_jeton text, p_sorte text, p_cle text, p_image text)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public._jeton_ok(p_id, p_jeton) then return false; end if;
  insert into public.visuels (dossier_id, sorte, cle, image) values (p_id, p_sorte, p_cle, p_image)
  on conflict (dossier_id, sorte) do update set cle = excluded.cle, image = excluded.image, maj_le = now();
  return true;
end;
$$;

create function public.lire_dossier(p_id uuid, p_jeton text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public._jeton_ok(p_id, p_jeton) then return null; end if;
  return (
    select jsonb_build_object(
      'etat', d.etat,
      'statut', d.statut,
      'visuels', coalesce((
        select jsonb_object_agg(v.sorte, jsonb_build_object('cle', v.cle, 'image', v.image))
        from public.visuels v where v.dossier_id = d.id
      ), '{}'::jsonb)
    )
    from public.dossiers d where d.id = p_id
  );
end;
$$;

revoke all on function public._jeton_ok(uuid, text) from public, anon, authenticated;
revoke all on function public.creer_dossier(text, jsonb) from public;
revoke all on function public.sauver_dossier(uuid, text, jsonb) from public;
revoke all on function public.sauver_visuel(uuid, text, text, text, text) from public;
revoke all on function public.lire_dossier(uuid, text) from public;
grant execute on function public.creer_dossier(text, jsonb) to anon;
grant execute on function public.sauver_dossier(uuid, text, jsonb) to anon;
grant execute on function public.sauver_visuel(uuid, text, text, text, text) to anon;
grant execute on function public.lire_dossier(uuid, text) to anon;

-- Seul le rôle anon (clé publique, gardée côté serveur) appelle ces fonctions.
revoke execute on function public.creer_dossier(text, jsonb) from authenticated;
revoke execute on function public.sauver_dossier(uuid, text, jsonb) from authenticated;
revoke execute on function public.sauver_visuel(uuid, text, text, text, text) from authenticated;
revoke execute on function public.lire_dossier(uuid, text) from authenticated;
revoke execute on function public._jeton_ok(uuid, text) from anon, authenticated;
