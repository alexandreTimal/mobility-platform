/**
 * Garde-fou de la réinitialisation de la base (`pnpm db:reset`).
 *
 * La réinitialisation efface tout le schéma applicatif : elle n'est autorisée que
 * si `DB_RESET_ALLOWED` vaut exactement `preview`. Seul le job preview du workflow
 * `deploy-web.yml` pose cette variable ; le job de production ne la pose jamais (AD-12).
 */
export const RESET_ALLOWED_VALUE = 'preview';

export function assertResetAllowed(source: Record<string, string | undefined>): void {
  if (source.DB_RESET_ALLOWED !== RESET_ALLOWED_VALUE) {
    throw new Error(
      `Réinitialisation refusée : elle efface toutes les données et n'est permise que sur la base preview. ` +
        `Le workflow de preview pose DB_RESET_ALLOWED=${RESET_ALLOWED_VALUE} ; ` +
        `en local, utilisez plutôt \`supabase db reset\`.`,
    );
  }
}

/**
 * SQL de réinitialisation : supprime le schéma `drizzle` (journal des migrations)
 * et tous les objets du schéma `public` qui n'appartiennent pas à une extension.
 * Le schéma `public` lui-même est conservé, avec ses droits par défaut posés par Supabase.
 */
export const RESET_SQL = `
do $$
declare
  r record;
begin
  -- Tables, vues, séquences et tables étrangères (CASCADE emporte les dépendances).
  for r in
    select c.oid::regclass::text as name,
           case c.relkind
             when 'v' then 'view'
             when 'm' then 'materialized view'
             when 'S' then 'sequence'
             when 'f' then 'foreign table'
             else 'table'
           end as kind
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p', 'v', 'm', 'S', 'f')
      and not exists (
        select 1 from pg_depend d
        where d.classid = 'pg_class'::regclass and d.objid = c.oid and d.deptype = 'e'
      )
  loop
    execute format('drop %s if exists %s cascade', r.kind, r.name);
  end loop;

  -- Fonctions et procédures.
  for r in
    select p.oid::regprocedure::text as name
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind in ('f', 'p')
      and not exists (
        select 1 from pg_depend d
        where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e'
      )
  loop
    execute format('drop routine if exists %s cascade', r.name);
  end loop;

  -- Types : énumérations, domaines, types composites et intervalles.
  for r in
    select format('%I.%I', n.nspname, t.typname) as name,
           case t.typtype when 'd' then 'domain' else 'type' end as kind
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and (t.typtype in ('e', 'd', 'r')
           or (t.typtype = 'c' and (select c.relkind from pg_class c where c.oid = t.typrelid) = 'c'))
      and not exists (
        select 1 from pg_depend d
        where d.classid = 'pg_type'::regclass and d.objid = t.oid and d.deptype = 'e'
      )
  loop
    execute format('drop %s if exists %s cascade', r.kind, r.name);
  end loop;
end
$$;
drop schema if exists drizzle cascade;
`;
