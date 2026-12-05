-- Las cuentas pasan a crearse con correo y contraseña.
-- El WhatsApp deja de ser el identificador y queda como dato del perfil,
-- que se completa en el checkout o en "Mi cuenta".

alter table neura_market.nm_perfiles add column if not exists correo text;

create or replace function neura_market.nm_perfil_nuevo()
returns trigger
language plpgsql
security definer
set search_path = neura_market
as $$
begin
  insert into neura_market.nm_perfiles (id, nombre, apellido, wa, correo)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'nombre', ''),
    nullif(new.raw_user_meta_data->>'apellido', ''),
    coalesce(nullif(new.raw_user_meta_data->>'wa', ''), new.phone),
    coalesce(nullif(new.email, ''), nullif(new.raw_user_meta_data->>'correo', ''))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists nm_perfil_nuevo on auth.users;
create trigger nm_perfil_nuevo
  after insert on auth.users
  for each row execute function neura_market.nm_perfil_nuevo();
