-- NEURA Market — quién entra al panel y qué puede ver.

create table if not exists public.nm_admins (
  id     uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  creado timestamptz not null default now()
);
comment on table public.nm_admins is 'Usuarios habilitados para el panel de NEURA Market.';

create or replace function public.nm_es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$ select exists (select 1 from public.nm_admins a where a.id = auth.uid()) $$;

alter table public.nm_admins enable row level security;

-- cada quien puede chequear si está habilitado; alta y baja van por SQL
create policy nm_admins_propio on public.nm_admins
  for select to authenticated using (auth.uid() = id);

-- el panel ve todos los pedidos y puede mover el estado
create policy nm_pedidos_admin_ve on public.nm_pedidos
  for select to authenticated using (public.nm_es_admin());
create policy nm_pedidos_admin_edita on public.nm_pedidos
  for update to authenticated using (public.nm_es_admin()) with check (public.nm_es_admin());
create policy nm_items_admin_ve on public.nm_pedido_items
  for select to authenticated using (public.nm_es_admin());
create policy nm_perfiles_admin_ve on public.nm_perfiles
  for select to authenticated using (public.nm_es_admin());

grant select on public.nm_admins to authenticated;
grant update on public.nm_pedidos to authenticated;   -- RLS deja pasar solo a los del panel
