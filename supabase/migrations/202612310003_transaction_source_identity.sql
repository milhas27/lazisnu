-- Add source identity to existing transaction rows without changing or deleting data.
-- Legacy rows remain NULL and can only be flagged as possible duplicates for review.
alter table public.report_transactions
  add column if not exists source_sheet text,
  add column if not exists source_sheet_order integer,
  add column if not exists source_file_hash text;

create unique index if not exists report_transactions_source_identity_uidx
  on public.report_transactions (book_id, source_file_hash, source_sheet, source_row)
  where source_file_hash is not null
    and source_sheet is not null
    and source_sheet_order is not null
    and source_row is not null;

create or replace function public.admin_report_transactions(p_book_id uuid)
returns setof public.report_transactions
language sql
stable
security definer
set search_path = ''
set row_security = on
as $$
  select transaction_row.*
    from public.report_transactions transaction_row
   where transaction_row.book_id = p_book_id
     and coalesce(public.is_admin(), false)
   order by (transaction_row.source_file_hash is not null and transaction_row.source_sheet is not null) desc,
            transaction_row.source_sheet_order nulls last,
            transaction_row.source_row nulls last,
            transaction_row.transaction_date nulls last,
            transaction_row.income,
            transaction_row.expense,
            transaction_row.description nulls last,
            transaction_row.transaction_code nulls last,
            transaction_row.donor_id nulls last,
            transaction_row.activity_name nulls last,
            transaction_row.quantity nulls last,
            transaction_row.unit nulls last,
            transaction_row.volume nulls last,
            transaction_row.notes nulls last,
            transaction_row.balance nulls last,
            transaction_row.id;
$$;

revoke all on function public.admin_report_transactions(uuid) from public, anon, authenticated;
grant execute on function public.admin_report_transactions(uuid) to authenticated;
