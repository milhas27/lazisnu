-- Add source identity for imported donor contributions. Existing rows remain unchanged.
alter table public.donor_contributions
  add column if not exists source_file_hash text,
  add column if not exists source_sheet text,
  add column if not exists source_row integer;

create unique index if not exists donor_contributions_source_identity_uidx
  on public.donor_contributions (report_id, source_file_hash, source_sheet, source_row)
  where source_file_hash is not null
    and source_sheet is not null
    and source_row is not null;
