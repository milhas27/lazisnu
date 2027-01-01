-- Additive Admin-only transaction helpers for existing import tables.
-- SECURITY DEFINER is guarded by auth.uid()/is_admin(), empty search_path,
-- fully qualified object names, and EXECUTE grants restricted to authenticated.
-- Apply manually only after reviewing remote schema and RLS policies.
create or replace function public.admin_stage_import_batch(
  p_file_name text,
  p_report_id uuid,
  p_total_sheets integer,
  p_rows jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
set row_security = on
as $$
declare
  v_batch_id uuid;
  v_item jsonb;
  v_rows integer;
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false) then
    raise exception 'Admin access required';
  end if;
  if p_file_name is null or length(trim(p_file_name)) = 0 then
    raise exception 'file_name is required';
  end if;
  if p_total_sheets is null or p_total_sheets < 1 then
    raise exception 'total_sheets must be positive';
  end if;
  if jsonb_typeof(p_rows) is distinct from 'array' then
    raise exception 'rows must be a JSON array';
  end if;
  v_rows := jsonb_array_length(p_rows);
  if v_rows < 1 or v_rows > 5000 then
    raise exception 'row count is outside the supported range';
  end if;

  insert into public.import_batches (file_name, report_id, total_sheets, total_rows, imported_by)
  values (p_file_name, p_report_id, p_total_sheets, v_rows, auth.uid())
  returning id into v_batch_id;

  for v_item in select value from jsonb_array_elements(p_rows)
  loop
    if jsonb_typeof(v_item->'raw_data') is distinct from 'object'
      or jsonb_typeof(v_item->'normalized_data') is distinct from 'object'
      or nullif(v_item->>'sheet_name', '') is null
      or nullif(v_item->>'source_row', '') is null then
      raise exception 'each row needs sheet_name, source_row, raw_data, and normalized_data';
    end if;
    insert into public.import_rows (batch_id, sheet_name, source_row, raw_data, normalized_data, error_details)
    values (
      v_batch_id,
      v_item->>'sheet_name',
      (v_item->>'source_row')::integer,
      v_item->'raw_data',
      v_item->'normalized_data',
      v_item->'error_details'
    );
  end loop;

  update public.import_batches set status = 'needs_review' where id = v_batch_id;
  return v_batch_id;
end;
$$;

create or replace function public.admin_stage_import_batches(
  p_file_name text,
  p_batches jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
set row_security = on
as $$
declare
  v_group jsonb;
  v_item jsonb;
  v_batch_id uuid;
  v_report_id uuid;
  v_rows jsonb;
  v_total_rows integer := 0;
  v_group_rows integer;
  v_total_sheets integer;
  v_batch_ids jsonb := '[]'::jsonb;
  v_error_details jsonb;
  v_warnings jsonb;
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false) then
    raise exception 'Admin access required';
  end if;
  if p_file_name is null or length(trim(p_file_name)) = 0 then
    raise exception 'file_name is required';
  end if;
  if jsonb_typeof(p_batches) is distinct from 'array' then
    raise exception 'batches must be a non-empty JSON array';
  end if;
  if jsonb_array_length(p_batches) < 1 then
    raise exception 'batches must be a non-empty JSON array';
  end if;

  for v_group in select value from jsonb_array_elements(p_batches)
  loop
    begin
      v_report_id := (v_group->>'report_id')::uuid;
      v_total_sheets := (v_group->>'total_sheets')::integer;
    exception when others then
      raise exception 'Each batch needs a valid report_id and total_sheets';
    end;
    v_rows := v_group->'rows';
    if v_report_id is null or v_total_sheets is null or v_total_sheets < 1 or jsonb_typeof(v_rows) is distinct from 'array' then
      raise exception 'Each batch needs sheets and rows';
    end if;
    v_group_rows := jsonb_array_length(v_rows);
    v_total_rows := v_total_rows + v_group_rows;
    if v_group_rows < 1 or v_total_rows > 5000 then
      raise exception 'Workbook row count is outside the supported range';
    end if;
    if (select count(*) from jsonb_array_elements(p_batches) as other_groups(item)
        where item->>'report_id' = v_group->>'report_id') > 1 then
      raise exception 'Only one import batch per report is allowed per workbook';
    end if;

    insert into public.import_batches (file_name, report_id, total_sheets, total_rows, imported_by)
    values (p_file_name, v_report_id, v_total_sheets, v_group_rows, auth.uid())
    returning id into v_batch_id;

    for v_item in select value from jsonb_array_elements(v_rows)
    loop
      if jsonb_typeof(v_item->'raw_data') is distinct from 'object'
        or jsonb_typeof(v_item->'normalized_data') is distinct from 'object'
        or nullif(v_item->>'sheet_name', '') is null
        or nullif(v_item->>'source_row', '') is null
        or (v_item->'normalized_data'->>'report_id')::uuid is distinct from v_report_id then
        raise exception 'Each row must have valid data and match its batch report';
      end if;
      v_error_details := v_item->'error_details';
      if v_error_details is null or v_error_details = 'null'::jsonb then
        v_error_details := '{}'::jsonb;
      end if;
      if v_item->'normalized_data'->>'kind' = 'transaction'
        and exists (
          select 1
          from public.report_transactions legacy_transaction
          where legacy_transaction.book_id = (v_item->'normalized_data'->>'book_id')::uuid
            and (
              legacy_transaction.source_file_hash is distinct from (v_item->'normalized_data'->>'source_file_hash')
              or legacy_transaction.source_sheet is null
              or legacy_transaction.source_sheet_order is null
              or legacy_transaction.source_row is null
            )
            and legacy_transaction.transaction_date is not distinct from nullif(v_item->'normalized_data'->>'transaction_date', '')::date
            and legacy_transaction.description is not distinct from nullif(v_item->'normalized_data'->>'description', '')
            and legacy_transaction.transaction_code is not distinct from nullif(v_item->'normalized_data'->>'transaction_code', '')
            and legacy_transaction.income = (v_item->'normalized_data'->>'income')::numeric
            and legacy_transaction.expense = (v_item->'normalized_data'->>'expense')::numeric
            and legacy_transaction.balance is not distinct from nullif(v_item->'normalized_data'->>'balance', '')::numeric
            and legacy_transaction.donor_id is not distinct from nullif(v_item->'normalized_data'->>'donor_id', '')::uuid
            and legacy_transaction.activity_name is not distinct from nullif(v_item->'normalized_data'->>'activity_name', '')
            and legacy_transaction.quantity is not distinct from nullif(v_item->'normalized_data'->>'quantity', '')::numeric
            and legacy_transaction.unit is not distinct from nullif(v_item->'normalized_data'->>'unit', '')
            and legacy_transaction.volume is not distinct from nullif(v_item->'normalized_data'->>'volume', '')::numeric
            and legacy_transaction.notes is not distinct from nullif(v_item->'normalized_data'->>'notes', '')
        ) then
        v_warnings := case when jsonb_typeof(v_error_details->'warnings') = 'array' then v_error_details->'warnings' else '[]'::jsonb end;
        v_error_details := jsonb_set(
          v_error_details,
          '{warnings}',
          v_warnings || jsonb_build_array('Potensi duplikat transaksi lama: data cocok tetapi belum memiliki identitas file dan sheet. Periksa baris ini sebelum menyetujui.'),
          true
        ) || jsonb_build_object('potential_duplicate_legacy', true);
      end if;
      if v_item->'normalized_data'->>'kind' = 'contribution'
        and exists (
          select 1
          from public.donor_contributions legacy_contribution
          where legacy_contribution.report_id = v_report_id
            and legacy_contribution.source_file_hash is null
            and legacy_contribution.source_sheet is null
            and legacy_contribution.source_row is null
            and legacy_contribution.donor_id is not distinct from nullif(v_item->'normalized_data'->>'donor_id', '')::uuid
            and legacy_contribution.period_month = (v_item->'normalized_data'->>'period_month')::integer
            and legacy_contribution.period_year = (v_item->'normalized_data'->>'period_year')::integer
            and legacy_contribution.amount = (v_item->'normalized_data'->>'amount')::numeric
            and legacy_contribution.description is not distinct from nullif(v_item->'normalized_data'->>'description', '')
        ) then
        v_warnings := case when jsonb_typeof(v_error_details->'warnings') = 'array' then v_error_details->'warnings' else '[]'::jsonb end;
        v_error_details := jsonb_set(
          v_error_details,
          '{warnings}',
          v_warnings || jsonb_build_array('Potensi duplikat kontribusi lama: nilai cocok tetapi data lama belum memiliki identitas sumber. Periksa baris ini sebelum menyetujui.'),
          true
        ) || jsonb_build_object('potential_duplicate_legacy', true);
      end if;
      insert into public.import_rows (batch_id, sheet_name, source_row, raw_data, normalized_data, error_details)
      values (
        v_batch_id,
        v_item->>'sheet_name',
        (v_item->>'source_row')::integer,
        v_item->'raw_data',
        v_item->'normalized_data',
        v_error_details
      );
    end loop;

    update public.import_batches set status = 'needs_review' where id = v_batch_id;
    v_batch_ids := v_batch_ids || jsonb_build_array(v_batch_id);
  end loop;
  return v_batch_ids;
end;
$$;

create or replace function public.admin_review_import_row(
  p_row_id uuid,
  p_validation_status text
)
returns void
language plpgsql
security definer
set search_path = ''
set row_security = on
as $$
declare
  v_batch_id uuid;
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false) then
    raise exception 'Admin access required';
  end if;
  if p_validation_status is null or p_validation_status not in ('approved', 'rejected') then
    raise exception 'validation status must be approved or rejected';
  end if;
  select batch_id into v_batch_id
  from public.import_rows where id = p_row_id;
  if v_batch_id is null then
    raise exception 'Import row not found';
  end if;
  perform 1 from public.import_batches where id = v_batch_id for update;
  if not found then
    raise exception 'Import batch not found';
  end if;
  if not exists (
    select 1 from public.import_batches
    where id = v_batch_id and status = 'needs_review'
  ) then
    raise exception 'Batch is not open for review';
  end if;
  perform 1 from public.import_rows where id = p_row_id and batch_id = v_batch_id for update;
  if not found then
    raise exception 'Import row not found';
  end if;
  update public.import_rows
  set validation_status = p_validation_status,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_row_id and batch_id = v_batch_id;
end;
$$;

create or replace function public.admin_commit_import_batch(p_batch_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
set row_security = on
as $$
declare
  v_batch public.import_batches%rowtype;
  v_row public.import_rows%rowtype;
  v_donor_id uuid;
  v_report_id uuid;
  v_period_month integer;
  v_period_year integer;
  v_amount numeric;
  v_description text;
  v_kind text;
  v_book_id uuid;
  v_previous_book_id uuid;
  v_book_code text;
  v_book_name text;
  v_opening numeric;
  v_income numeric;
  v_expense numeric;
  v_closing numeric;
  v_transaction_date date;
  v_direction text;
  v_transaction_code text;
  v_activity_name text;
  v_unit text;
  v_notes text;
  v_sheet_order integer;
  v_source_file_hash text;
  v_source_identity_exists boolean;
  v_contribution_hash text;
  v_balance numeric;
  v_quantity numeric;
  v_volume numeric;
  v_error text;
  v_lock_signature text;
  v_inserted integer := 0;
  v_skipped integer := 0;
  v_seen integer := 0;
  v_balance_book_id uuid;
  v_running_balance numeric;
  v_running_income numeric;
  v_running_expense numeric;
  v_current_balance numeric;
  v_book_opening numeric;
  v_book_closing numeric;
  v_balance_complete boolean;
  v_source_complete boolean;
  v_all_rows_approved boolean;
  v_chain_broken boolean;
  v_balance_book_loaded boolean;
  v_chain_known boolean;
  v_balance_row record;
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false) then
    raise exception 'Admin access required';
  end if;
  select * into v_batch
  from public.import_batches where id = p_batch_id for update;
  if not found or v_batch.status <> 'needs_review' then
    raise exception 'Batch is not open for commit';
  end if;
  if exists (
    select 1 from public.import_rows
    where batch_id = p_batch_id and validation_status = 'pending_review'
  ) then
    raise exception 'Every row must be approved or rejected before commit';
  end if;
  if not exists (
    select 1 from public.import_rows
    where batch_id = p_batch_id and validation_status = 'approved'
  ) then
    update public.import_batches set status = 'failed', error_details = jsonb_build_object('message', 'No rows were approved') where id = p_batch_id;
    return jsonb_build_object('status', 'failed', 'inserted', 0, 'skipped_duplicates', 0, 'approved_rows', 0);
  end if;

  begin
    if exists (
      select 1
      from public.import_rows ordered_row
      where ordered_row.batch_id = p_batch_id
        and ordered_row.normalized_data->>'kind' = 'transaction'
      group by ordered_row.normalized_data->>'book_id', ordered_row.normalized_data->>'sheet_order'
      having count(distinct ordered_row.sheet_name) > 1
    ) or exists (
      select 1
      from public.import_rows ordered_row
      where ordered_row.batch_id = p_batch_id
        and ordered_row.normalized_data->>'kind' = 'transaction'
      group by ordered_row.normalized_data->>'book_id', ordered_row.sheet_name
      having count(distinct ordered_row.normalized_data->>'sheet_order') > 1
    ) then
      raise exception 'Transaction sheet order is ambiguous for a book';
    end if;

    for v_row in
      select * from public.import_rows
      where batch_id = p_batch_id and validation_status = 'approved'
      order by case normalized_data->>'kind' when 'book' then 0 when 'transaction' then 1 else 2 end,
        sheet_name, source_row
    loop
      v_seen := v_seen + 1;
      begin
        v_kind := v_row.normalized_data->>'kind';
        v_report_id := (v_row.normalized_data->>'report_id')::uuid;
        v_donor_id := nullif(v_row.normalized_data->>'donor_id', '')::uuid;
      exception when others then
        raise exception 'Approved row % has invalid identity fields', v_row.id;
      end;
      if v_report_id is distinct from v_batch.report_id then
        raise exception 'Approved row % is assigned to a different report', v_row.id;
      end if;

      if v_kind = 'contribution' then
        begin
          v_period_month := (v_row.normalized_data->>'period_month')::integer;
          v_period_year := (v_row.normalized_data->>'period_year')::integer;
          v_amount := (v_row.normalized_data->>'amount')::numeric;
          v_description := nullif(v_row.normalized_data->>'description', '');
          v_contribution_hash := v_row.normalized_data->>'source_file_hash';
        exception when others then
          raise exception 'Approved contribution row % has invalid data', v_row.id;
        end;
        if v_period_month < 1 or v_period_month > 12 or v_period_year < 2000 or v_period_year > 2200 or v_amount < 0 then
          raise exception 'Approved contribution row % fails database validation', v_row.id;
        end if;
        if v_contribution_hash is null or v_contribution_hash !~ '^[0-9a-fA-F]{64}$' or nullif(v_row.sheet_name, '') is null or v_row.source_row is null then
          raise exception 'Approved contribution row % has invalid source identity', v_row.id;
        end if;
        v_lock_signature := md5(jsonb_build_array('contribution-source', v_report_id, v_contribution_hash, v_row.sheet_name, v_row.source_row)::text);
        perform pg_advisory_xact_lock(hashtextextended(v_lock_signature, 0));
        select exists (
          select 1 from public.donor_contributions dc
          where dc.report_id = v_report_id
            and dc.source_file_hash = v_contribution_hash
            and dc.source_sheet = v_row.sheet_name
            and dc.source_row = v_row.source_row
        ) into v_source_identity_exists;
        if v_source_identity_exists then
          if not exists (
            select 1 from public.donor_contributions dc
            where dc.report_id = v_report_id
              and dc.source_file_hash = v_contribution_hash
              and dc.source_sheet = v_row.sheet_name
              and dc.source_row = v_row.source_row
              and dc.donor_id is not distinct from v_donor_id
              and dc.period_month = v_period_month and dc.period_year = v_period_year
              and dc.amount = v_amount and dc.description is not distinct from v_description
          ) then
            raise exception 'Source contribution identity already exists with different values';
          end if;
          v_skipped := v_skipped + 1;
        else
          insert into public.donor_contributions (donor_id, report_id, period_month, period_year, amount, description, source_file_hash, source_sheet, source_row)
          values (v_donor_id, v_report_id, v_period_month, v_period_year, v_amount, v_description, v_contribution_hash, v_row.sheet_name, v_row.source_row);
          v_inserted := v_inserted + 1;
        end if;
      elsif v_kind = 'book' then
        begin
          v_book_code := v_row.normalized_data->>'book_code';
          v_book_name := v_row.normalized_data->>'book_name';
          v_opening := (v_row.normalized_data->>'opening_balance')::numeric;
          v_income := (v_row.normalized_data->>'total_income')::numeric;
          v_expense := (v_row.normalized_data->>'total_expense')::numeric;
          v_closing := (v_row.normalized_data->>'closing_balance')::numeric;
          v_previous_book_id := nullif(v_row.normalized_data->>'previous_book_id', '')::uuid;
        exception when others then
          raise exception 'Approved book row % has invalid data', v_row.id;
        end;
        if nullif(trim(v_book_code), '') is null or nullif(trim(v_book_name), '') is null or v_closing is distinct from v_opening + v_income - v_expense then
          raise exception 'Approved book row % has an invalid label or balance calculation', v_row.id;
        end if;
        v_lock_signature := md5(jsonb_build_array('book', v_report_id, v_book_code)::text);
        perform pg_advisory_xact_lock(hashtextextended(v_lock_signature, 0));
        if v_previous_book_id is not null and not exists (
          select 1 from public.report_books previous_book
          join public.reports previous_report on previous_report.id = previous_book.report_id
          join public.reports current_report on current_report.id = v_report_id
          where previous_book.id = v_previous_book_id
            and previous_book.book_code = v_book_code
            and previous_book.closing_balance = v_opening
            and previous_report.category_id = current_report.category_id
            and (previous_report.period_year * 12 + previous_report.period_month)
              < (current_report.period_year * 12 + current_report.period_month)
        ) then
          raise exception 'Approved book row % has an invalid previous book link', v_row.id;
        end if;
        select id, book_name, opening_balance, total_income, total_expense, closing_balance, previous_book_id
        into v_book_id, v_book_name, v_opening, v_income, v_expense, v_closing, v_previous_book_id
        from public.report_books where report_id = v_report_id and book_code = v_book_code;
        if found then
          if v_book_name is distinct from v_row.normalized_data->>'book_name'
            or v_opening is distinct from (v_row.normalized_data->>'opening_balance')::numeric
            or v_income is distinct from (v_row.normalized_data->>'total_income')::numeric
            or v_expense is distinct from (v_row.normalized_data->>'total_expense')::numeric
            or v_closing is distinct from (v_row.normalized_data->>'closing_balance')::numeric
            or v_previous_book_id is distinct from nullif(v_row.normalized_data->>'previous_book_id', '')::uuid then
            raise exception 'A book with this report and code already exists with different values';
          end if;
          v_skipped := v_skipped + 1;
        else
          insert into public.report_books (report_id, book_code, book_name, opening_balance, total_income, total_expense, closing_balance, previous_book_id)
          values (v_report_id, v_book_code, v_row.normalized_data->>'book_name',
            (v_row.normalized_data->>'opening_balance')::numeric, (v_row.normalized_data->>'total_income')::numeric,
            (v_row.normalized_data->>'total_expense')::numeric, (v_row.normalized_data->>'closing_balance')::numeric,
            nullif(v_row.normalized_data->>'previous_book_id', '')::uuid);
          v_inserted := v_inserted + 1;
        end if;
      elsif v_kind = 'transaction' then
        begin
          v_book_id := nullif(v_row.normalized_data->>'book_id', '')::uuid;
          v_sheet_order := (v_row.normalized_data->>'sheet_order')::integer;
          v_source_file_hash := v_row.normalized_data->>'source_file_hash';
          v_transaction_date := nullif(v_row.normalized_data->>'transaction_date', '')::date;
          v_direction := v_row.normalized_data->>'direction';
          v_amount := (v_row.normalized_data->>'amount')::numeric;
          v_description := nullif(v_row.normalized_data->>'description', '');
          v_income := (v_row.normalized_data->>'income')::numeric;
          v_expense := (v_row.normalized_data->>'expense')::numeric;
          v_balance := nullif(v_row.normalized_data->>'balance', '')::numeric;
          v_transaction_code := nullif(v_row.normalized_data->>'transaction_code', '');
          v_activity_name := nullif(v_row.normalized_data->>'activity_name', '');
          v_quantity := nullif(v_row.normalized_data->>'quantity', '')::numeric;
          v_unit := nullif(v_row.normalized_data->>'unit', '');
          v_volume := nullif(v_row.normalized_data->>'volume', '')::numeric;
          v_notes := nullif(v_row.normalized_data->>'notes', '');
        exception when others then
          raise exception 'Approved transaction row % has invalid data', v_row.id;
        end;
        if v_sheet_order is null or v_sheet_order < 1 or v_source_file_hash is null or v_source_file_hash !~ '^[0-9a-fA-F]{64}$' or v_book_id is null or not exists (
          select 1 from public.report_books rb where rb.id = v_book_id and rb.report_id = v_report_id
        ) then
          raise exception 'Approved transaction row % references a book outside its report', v_row.id;
        end if;
        if v_direction is null
          or v_direction not in ('income', 'expense')
          or v_amount is null
          or v_income is null
          or v_expense is null
          or (
            v_direction = 'income'
            and (
              v_income is distinct from v_amount
              or v_expense is distinct from 0::numeric
            )
          )
          or (
            v_direction = 'expense'
            and (
              v_income is distinct from 0::numeric
              or v_expense is distinct from v_amount
            )
          )
          or v_income < 0
          or v_expense < 0 then
          raise exception 'Approved transaction row % fails direction, amount, or income/expense validation', v_row.id;
        end if;
        v_lock_signature := md5(jsonb_build_array('transaction-source', v_book_id, v_source_file_hash, v_row.sheet_name, v_row.source_row)::text);
        perform pg_advisory_xact_lock(hashtextextended(v_lock_signature, 0));
        select exists (
          select 1 from public.report_transactions transaction_row
          where transaction_row.book_id = v_book_id
            and transaction_row.source_file_hash = v_source_file_hash
            and transaction_row.source_sheet = v_row.sheet_name
            and transaction_row.source_row is not distinct from v_row.source_row
        ) into v_source_identity_exists;
        if v_source_identity_exists then
          if not exists (
            select 1 from public.report_transactions transaction_row
            where transaction_row.book_id = v_book_id
              and transaction_row.source_file_hash = v_source_file_hash
              and transaction_row.source_sheet = v_row.sheet_name
              and transaction_row.source_row is not distinct from v_row.source_row
              and transaction_row.transaction_date is not distinct from v_transaction_date
            and transaction_row.description is not distinct from v_description
            and transaction_row.transaction_code is not distinct from v_transaction_code
            and transaction_row.income = v_income and transaction_row.expense = v_expense
            and transaction_row.balance is not distinct from v_balance and transaction_row.source_row is not distinct from v_row.source_row
            and transaction_row.donor_id is not distinct from v_donor_id
            and transaction_row.activity_name is not distinct from v_activity_name
            and transaction_row.quantity is not distinct from v_quantity
            and transaction_row.unit is not distinct from v_unit
            and transaction_row.volume is not distinct from v_volume
            and transaction_row.notes is not distinct from v_notes
          ) then
            raise exception 'Source row identity already exists with different transaction values';
          end if;
          if exists (
            select 1 from public.report_transactions transaction_row
            where transaction_row.book_id = v_book_id
              and transaction_row.source_file_hash = v_source_file_hash
              and transaction_row.source_sheet = v_row.sheet_name
              and transaction_row.source_row is not distinct from v_row.source_row
              and transaction_row.source_sheet_order is distinct from v_sheet_order
          ) then
            update public.report_transactions transaction_row
            set source_sheet_order = v_sheet_order
            where transaction_row.book_id = v_book_id
              and transaction_row.source_file_hash = v_source_file_hash
              and transaction_row.source_sheet = v_row.sheet_name
              and transaction_row.source_row is not distinct from v_row.source_row;
          end if;
          v_skipped := v_skipped + 1;
        else
          insert into public.report_transactions (
            book_id, transaction_date, description, transaction_code, income, expense, balance,
            source_row, donor_id, activity_name, quantity, unit, volume, notes,
            source_sheet, source_sheet_order, source_file_hash
          ) values (
            v_book_id, v_transaction_date, v_description, v_transaction_code, v_income, v_expense, v_balance,
            v_row.source_row, v_donor_id, v_activity_name, v_quantity, v_unit, v_volume, v_notes,
            v_row.sheet_name, v_sheet_order, v_source_file_hash
          );
          v_inserted := v_inserted + 1;
        end if;
      else
        raise exception 'Approved row % has an unsupported import kind', v_row.id;
      end if;
    end loop;

    v_balance_book_id := null;
    v_running_balance := null;
    v_balance_complete := false;
    v_source_complete := false;
    v_all_rows_approved := false;
    v_chain_broken := false;
    v_balance_book_loaded := false;
    v_chain_known := false;
    for v_balance_row in
      select normalized_data, source_row, validation_status
      from public.import_rows
      where batch_id = p_batch_id
        and normalized_data->>'kind' = 'transaction'
      order by (normalized_data->>'book_id')::uuid,
        (normalized_data->>'sheet_order')::integer, source_row nulls first
    loop
      v_book_id := nullif(v_balance_row.normalized_data->>'book_id', '')::uuid;
      if v_balance_book_id is distinct from v_book_id then
        if v_balance_book_id is not null and v_balance_complete
          and v_running_balance is distinct from v_book_closing then
          raise exception 'Complete transaction set does not reconcile to closing balance for book %', v_balance_book_id;
        end if;
        v_balance_book_id := v_book_id;
        v_balance_book_loaded := false;
        v_chain_broken := false;
        v_chain_known := false;
        v_balance_complete := false;
      end if;
      if v_balance_row.validation_status <> 'approved' then
        v_chain_broken := true;
        v_chain_known := false;
        v_running_balance := null;
        continue;
      end if;
      if not v_balance_book_loaded then
        select opening_balance, closing_balance
        into v_book_opening, v_book_closing
        from public.report_books
        where id = v_book_id and report_id = v_batch.report_id;
        if not found then
          raise exception 'Transaction book % does not belong to batch report', v_book_id;
        end if;
        select
          not exists (
            select 1 from public.import_rows source_row
            where source_row.batch_id = p_batch_id
              and source_row.normalized_data->>'kind' = 'transaction'
              and source_row.normalized_data->>'book_id' = v_book_id::text
              and source_row.normalized_data->>'transactions_complete' is distinct from 'true'
          ),
          not exists (
            select 1 from public.import_rows unapproved_row
            where unapproved_row.batch_id = p_batch_id
              and unapproved_row.normalized_data->>'kind' = 'transaction'
              and unapproved_row.normalized_data->>'book_id' = v_book_id::text
              and unapproved_row.validation_status <> 'approved'
          )
        into v_source_complete, v_all_rows_approved;
        v_balance_complete := v_source_complete and v_all_rows_approved;
        v_chain_known := v_source_complete and not v_chain_broken;
        v_running_balance := case when v_chain_known then v_book_opening else null end;
        v_balance_book_loaded := true;
      end if;
      v_current_balance := nullif(v_balance_row.normalized_data->>'balance', '')::numeric;
      v_running_income := (v_balance_row.normalized_data->>'income')::numeric;
      v_running_expense := (v_balance_row.normalized_data->>'expense')::numeric;
      if v_chain_known and v_current_balance is not null
        and v_current_balance is distinct from v_running_balance + v_running_income - v_running_expense then
        raise exception 'Transaction running balance mismatch for book %, source row %', v_book_id, v_balance_row.source_row;
      end if;
      if v_chain_known then
        v_running_balance := coalesce(v_current_balance, v_running_balance + v_running_income - v_running_expense);
      elsif v_current_balance is not null then
        v_running_balance := v_current_balance;
        v_chain_known := true;
      end if;
    end loop;
    if v_balance_book_id is not null and v_balance_complete
      and v_running_balance is distinct from v_book_closing then
      raise exception 'Complete transaction set does not reconcile to closing balance for book %', v_balance_book_id;
    end if;

    update public.import_batches set status = 'verified', error_details = null where id = p_batch_id;
  exception when others then
    get stacked diagnostics v_error = message_text;
    update public.import_batches set status = 'failed', error_details = jsonb_build_object('message', v_error) where id = p_batch_id;
    return jsonb_build_object('status', 'failed', 'inserted', 0, 'skipped_duplicates', 0, 'approved_rows', v_seen);
  end;
  return jsonb_build_object('status', 'verified', 'inserted', v_inserted, 'skipped_duplicates', v_skipped, 'approved_rows', v_seen);
end;
$$;

revoke all on function public.admin_stage_import_batch(text, uuid, integer, jsonb) from public, anon, authenticated;
revoke all on function public.admin_stage_import_batches(text, jsonb) from public, anon, authenticated;
revoke all on function public.admin_review_import_row(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_commit_import_batch(uuid) from public, anon, authenticated;
grant execute on function public.admin_stage_import_batches(text, jsonb) to authenticated;
grant execute on function public.admin_review_import_row(uuid, text) to authenticated;
grant execute on function public.admin_commit_import_batch(uuid) to authenticated;
