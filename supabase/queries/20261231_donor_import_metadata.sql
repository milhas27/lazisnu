-- Read-only inspection. Run in Supabase SQL Editor before implementing import status transitions.
-- No schema or data is changed by this query.
select
  tbl.relname as table_name,
  con.conname as constraint_name,
  case con.contype
    when 'p' then 'PRIMARY KEY'
    when 'f' then 'FOREIGN KEY'
    when 'u' then 'UNIQUE'
    when 'c' then 'CHECK'
    when 'x' then 'EXCLUSION'
    else con.contype::text
  end as constraint_type,
  pg_get_constraintdef(con.oid, true) as definition
from pg_constraint con
join pg_class tbl on tbl.oid = con.conrelid
join pg_namespace ns on ns.oid = tbl.relnamespace
where ns.nspname = 'public'
  and tbl.relname in (
    'donors', 'donor_contributions', 'report_books', 'report_transactions', 'reports',
    'import_batches', 'import_rows'
  )
order by tbl.relname, constraint_type, con.conname;

-- Defaults are shown separately so omitted INSERT columns can be checked against live metadata.
select table_name, column_name, column_default, is_nullable, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'donors', 'donor_contributions', 'report_books', 'report_transactions', 'reports',
    'import_batches', 'import_rows'
  )
order by table_name, ordinal_position;
