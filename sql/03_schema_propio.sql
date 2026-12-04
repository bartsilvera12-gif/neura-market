-- NEURA Market — las tablas pasan a su propio schema.
-- No se toca nada de los demás schemas ni del resto de public.

create schema if not exists neura_market;
comment on schema neura_market is 'Tienda NEURA Market: cuentas, pedidos y panel.';

alter table  public.nm_perfiles     set schema neura_market;
alter table  public.nm_pedidos      set schema neura_market;
alter table  public.nm_pedido_items set schema neura_market;
alter table  public.nm_admins       set schema neura_market;
alter function public.nm_es_admin()     set schema neura_market;
alter function public.nm_perfil_nuevo() set schema neura_market;

-- las funciones con security definer tienen que mirar al schema nuevo
alter function neura_market.nm_es_admin()     set search_path = neura_market;
alter function neura_market.nm_perfil_nuevo() set search_path = neura_market;

create or replace function neura_market.nm_perfil_nuevo()
returns trigger
language plpgsql
security definer
set search_path = neura_market
as $$
begin
  insert into neura_market.nm_perfiles (id, nombre, apellido, wa)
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
  for each row execute function neura_market.nm_perfil_nuevo();

create or replace function neura_market.nm_es_admin()
returns boolean
language sql
stable
security definer
set search_path = neura_market
as $$ select exists (select 1 from neura_market.nm_admins a where a.id = auth.uid()) $$;

-- permisos del schema nuevo (RLS sigue mandando)
grant usage on schema neura_market to anon, authenticated, service_role;
grant select, insert, update on neura_market.nm_perfiles to authenticated;
grant select, insert         on neura_market.nm_pedidos to authenticated;
grant update                 on neura_market.nm_pedidos to authenticated;
grant select, insert         on neura_market.nm_pedido_items to authenticated;
grant select                 on neura_market.nm_admins to authenticated;
grant usage, select on all sequences in schema neura_market to authenticated;
