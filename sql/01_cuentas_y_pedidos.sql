-- NEURA Market — cuentas y pedidos en Supabase (base compartida db-zentra).
-- Las tablas van en public con prefijo nm_, como ya lo hacen otras apps de la casa.

create table if not exists public.nm_perfiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text,
  apellido    text,
  wa          text,
  ciudad      text,
  zona        text,
  dir         text,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
comment on table public.nm_perfiles is 'Datos de contacto y entrega del cliente de NEURA Market.';

create table if not exists public.nm_pedidos (
  id      bigint generated always as identity primary key,
  codigo  text not null unique,
  usuario uuid references auth.users(id) on delete set null,
  estado  text not null default 'Pendiente de confirmación',
  total   bigint not null check (total >= 0),
  modo    text,
  ciudad  text,
  zona    text,
  dir     text,
  obs     text,
  pago    text,
  cliente jsonb not null default '{}'::jsonb,
  creado  timestamptz not null default now()
);
create index if not exists nm_pedidos_usuario_idx on public.nm_pedidos (usuario, creado desc);

create table if not exists public.nm_pedido_items (
  id       bigint generated always as identity primary key,
  pedido   bigint not null references public.nm_pedidos(id) on delete cascade,
  producto text not null,
  nombre   text not null,
  marca    text,
  variante text,
  precio   bigint not null check (precio >= 0),
  cantidad integer not null check (cantidad > 0)
);
create index if not exists nm_pedido_items_pedido_idx on public.nm_pedido_items (pedido);

-- Al crearse la cuenta, se arma el perfil con lo que vino en el registro.
create or replace function public.nm_perfil_nuevo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.nm_perfiles (id, nombre, apellido, wa)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'nombre', ''),
    nullif(new.raw_user_meta_data->>'apellido', ''),
    coalesce(nullif(new.raw_user_meta_data->>'wa', ''), new.phone)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists nm_perfil_nuevo on auth.users;
create trigger nm_perfil_nuevo
  after insert on auth.users
  for each row execute function public.nm_perfil_nuevo();

-- Cada quien ve y toca lo suyo, nada más.
alter table public.nm_perfiles     enable row level security;
alter table public.nm_pedidos      enable row level security;
alter table public.nm_pedido_items enable row level security;

drop policy if exists nm_perfiles_propio on public.nm_perfiles;
create policy nm_perfiles_propio on public.nm_perfiles
  for all to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists nm_pedidos_propios on public.nm_pedidos;
create policy nm_pedidos_propios on public.nm_pedidos
  for select to authenticated using (auth.uid() = usuario);

drop policy if exists nm_pedidos_alta on public.nm_pedidos;
create policy nm_pedidos_alta on public.nm_pedidos
  for insert to authenticated with check (auth.uid() = usuario);

drop policy if exists nm_items_propios on public.nm_pedido_items;
create policy nm_items_propios on public.nm_pedido_items
  for select to authenticated
  using (exists (select 1 from public.nm_pedidos p where p.id = pedido and p.usuario = auth.uid()));

drop policy if exists nm_items_alta on public.nm_pedido_items;
create policy nm_items_alta on public.nm_pedido_items
  for insert to authenticated
  with check (exists (select 1 from public.nm_pedidos p where p.id = pedido and p.usuario = auth.uid()));

-- Permisos para los roles de Supabase (RLS sigue mandando).
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.nm_perfiles to authenticated;
grant select, insert on public.nm_pedidos to authenticated;
grant select, insert on public.nm_pedido_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;
