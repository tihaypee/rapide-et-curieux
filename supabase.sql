-- =====================================================================
-- Rapide & Curieux : table de synchro des cartes (Supabase)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- =====================================================================
create table if not exists public.rc_bibliotheque (
  id       text primary key,          -- ton code de bibliothèque (ex : abcd-1234)
  data     jsonb not null,            -- catégories, cartes, parties préparées
  updated  bigint not null default 0  -- date de la dernière modification (ms)
);

alter table public.rc_bibliotheque enable row level security;
grant select, insert, update on public.rc_bibliotheque to anon;

-- L'appli (clé « anon ») peut lire et écrire une bibliothèque si elle connaît son code.
drop policy if exists "rc lire" on public.rc_bibliotheque;
drop policy if exists "rc ajouter" on public.rc_bibliotheque;
drop policy if exists "rc modifier" on public.rc_bibliotheque;
create policy "rc lire"     on public.rc_bibliotheque for select to anon using (true);
create policy "rc ajouter"  on public.rc_bibliotheque for insert to anon with check (true);
create policy "rc modifier" on public.rc_bibliotheque for update to anon using (true) with check (true);
-- (pas de suppression possible depuis l'appli)
