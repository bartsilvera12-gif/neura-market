-- Exponer neura_market en la API, sin tocar ningún otro schema.
-- Agrega neura_market al final de la lista actual solo si todavía no está.
do $$
declare actual text;
begin
  select substring(c from 'pgrst.db_schemas=(.*)')
    into actual
    from (select unnest(rolconfig) c from pg_roles where rolname = 'authenticator') t
   where c like 'pgrst.db_schemas=%';

  if actual is null then
    raise exception 'No encontré pgrst.db_schemas en el rol authenticator';
  end if;

  if actual like '%neura_market%' then
    raise notice 'neura_market ya estaba en la lista (% schemas)', array_length(string_to_array(actual, ','), 1);
  else
    execute format('alter role authenticator set pgrst.db_schemas = %L', actual || ',neura_market');
    raise notice 'agregado: ahora son % schemas', array_length(string_to_array(actual, ','), 1) + 1;
  end if;
end $$;

notify pgrst, 'reload config';
notify pgrst, 'reload schema';
