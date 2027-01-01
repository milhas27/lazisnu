"use server";

import { createSupabaseServerClient } from "./server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import type { LoginActionState } from "./types";
import { dateMatchesReportMonth } from "@/lib/reports/period";

export async function signInAdmin(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return {
      kind: "error",
      message: "Masukkan email dan password akun Admin.",
    };
  }

  let supabase;

  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return {
      kind: "error",
      message: "Konfigurasi Supabase belum tersedia.",
    };
  }

  const { error: signInError } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

  if (signInError) {
    return {
      kind: "error",
      message: "Email atau password tidak valid.",
    };
  }

  const { data: isAdmin, error: roleError } =
    await supabase.rpc("is_admin");

  if (roleError || isAdmin !== true) {
    await supabase.auth.signOut();

    return {
      kind: "error",
      message: "Akun ini tidak memiliki akses Admin yang terdaftar.",
    };
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect("/masuk");
}

export async function createReport(formData: FormData) {
  const user = await requireAdmin();
  const categoryId = formData.get("category_id");
  const month = formData.get("period");
  const title = formData.get("title");
  if (
    typeof categoryId !== "string" ||
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 160
  ) redirect("/admin/laporan?error=invalid-input");

  const [year, monthNumber] = month.split("-").map(Number);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reports").insert({
    category_id: categoryId,
    title: title.trim(),
    period_month: monthNumber,
    period_year: year,
    status: "draft",
    created_by: user.id,
    updated_by: user.id,
  });
  if (error) redirect("/admin/laporan?error=save-failed");
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");
  redirect("/admin/laporan?notice=created");
}

export async function updateReport(formData: FormData) {
  const user = await requireAdmin();
  const id = formData.get("id");
  const title = formData.get("title");
  const status = formData.get("status");
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 160 ||
    (status !== "draft" && status !== "review" && status !== "published" && status !== "archived")
  ) redirect("/admin/laporan?error=invalid-input");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("reports")
    .update({ title: title.trim(), status, updated_by: user.id })
    .eq("id", id);
  if (error) redirect(`/admin/laporan/${encodeURIComponent(id)}?error=save-failed`);
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");
  revalidatePath(`/admin/laporan/${id}`);
  redirect(`/admin/laporan/${id}?notice=saved`);
}

export async function deleteReport(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") redirect("/admin/laporan?error=invalid-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reports").delete().eq("id", id);
  if (error) redirect("/admin/laporan?error=delete-failed");
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");
  redirect("/admin/laporan?notice=deleted");
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const amountPattern = /^(?:0|[1-9]\d{0,13})(?:\.\d{1,2})?$/;

function validTransactionFields(formData: FormData) {
  const bookId = formData.get("book_id");
  const reportId = formData.get("report_id");
  const transactionDate = formData.get("transaction_date");
  const direction = formData.get("direction");
  const amount = formData.get("amount");
  const description = formData.get("description");
  if (
    typeof bookId !== "string" || !uuidPattern.test(bookId) ||
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof transactionDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate) ||
    (direction !== "income" && direction !== "expense") ||
    typeof amount !== "string" || !amountPattern.test(amount) || Number(amount) <= 0 ||
    typeof description !== "string" || description.trim().length < 2 || description.trim().length > 500
  ) return null;
  return { bookId, reportId, transactionDate, direction, amount, description: description.trim() };
}

async function bookMatchesReport(bookId: string, reportId: string) {
  const supabase = await createSupabaseServerClient();
  const { data: book, error: bookError } = await supabase.from("report_books")
    .select("id").eq("id", bookId).eq("report_id", reportId).maybeSingle();
  if (bookError || !book) return false;
  return true;
}

export async function createTransaction(formData: FormData) {
  await requireAdmin();
  const fields = validTransactionFields(formData);
  if (!fields) redirect("/admin/laporan?error=transaction-input");
  if (!(await bookMatchesReport(fields.bookId, fields.reportId))) {
    redirect(`/admin/laporan/${fields.reportId}?error=transaction-period`);
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_transactions").insert({
    book_id: fields.bookId,
    transaction_date: fields.transactionDate,
    income: fields.direction === "income" ? fields.amount : "0",
    expense: fields.direction === "expense" ? fields.amount : "0",
    description: fields.description,
    balance: null,
  });
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=transaction-save`);
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");
  revalidatePath(`/admin/laporan/${fields.reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=transaction-created`);
}

export async function updateTransaction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const fields = validTransactionFields(formData);
  if (typeof id !== "string" || !uuidPattern.test(id) || !fields) redirect("/admin/laporan?error=transaction-input");
  if (!(await bookMatchesReport(fields.bookId, fields.reportId))) {
    redirect(`/admin/laporan/${fields.reportId}?error=transaction-period`);
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_transactions").update({
    transaction_date: fields.transactionDate,
    income: fields.direction === "income" ? fields.amount : "0",
    expense: fields.direction === "expense" ? fields.amount : "0",
    description: fields.description,
    balance: null,
  }).eq("id", id).eq("book_id", fields.bookId);
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=transaction-save`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${fields.reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=transaction-updated`);
}

export async function deleteTransaction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const reportId = formData.get("report_id");
  const bookId = formData.get("book_id");
  if (typeof id !== "string" || !uuidPattern.test(id) || typeof reportId !== "string" || !uuidPattern.test(reportId) || typeof bookId !== "string" || !uuidPattern.test(bookId)) {
    redirect("/admin/laporan?error=transaction-input");
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_transactions").delete().eq("id", id).eq("book_id", bookId);
  if (error) redirect(`/admin/laporan/${reportId}?error=transaction-save`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${reportId}?notice=transaction-deleted`);
}

function validAllocationFields(formData: FormData) {
  const reportId = formData.get("report_id");
  const allocatedOn = formData.get("allocated_on");
  const purpose = formData.get("purpose");
  const amount = formData.get("amount");
  if (
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof allocatedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(allocatedOn) ||
    typeof purpose !== "string" || purpose.trim().length < 2 || purpose.trim().length > 300 ||
    typeof amount !== "string" || !amountPattern.test(amount) || Number(amount) <= 0
  ) return null;
  return { reportId, allocatedOn, purpose: purpose.trim(), amount };
}

async function reportContainsDate(reportId: string, date: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("reports").select("period_month, period_year").eq("id", reportId).maybeSingle();
  return !error && !!data && dateMatchesReportMonth(date, data.period_month, data.period_year);
}

export async function createAllocation(formData: FormData) {
  await requireAdmin();
  const fields = validAllocationFields(formData);
  if (!fields) redirect("/admin/laporan?error=allocation-input");
  if (!(await reportContainsDate(fields.reportId, fields.allocatedOn))) redirect(`/admin/laporan/${fields.reportId}?error=allocation-period`);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_allocations").insert({
    report_id: fields.reportId,
    allocated_on: fields.allocatedOn,
    purpose: fields.purpose,
    amount: fields.amount,
  });
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=allocation-save`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${fields.reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=allocation-created`);
}

export async function updateAllocation(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const fields = validAllocationFields(formData);
  if (typeof id !== "string" || !uuidPattern.test(id) || !fields) redirect("/admin/laporan?error=allocation-input");
  if (!(await reportContainsDate(fields.reportId, fields.allocatedOn))) redirect(`/admin/laporan/${fields.reportId}?error=allocation-period`);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_allocations").update({
    allocated_on: fields.allocatedOn,
    purpose: fields.purpose,
    amount: fields.amount,
  }).eq("id", id).eq("report_id", fields.reportId);
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=allocation-save`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${fields.reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=allocation-updated`);
}

export async function deleteAllocation(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const reportId = formData.get("report_id");
  if (typeof id !== "string" || !uuidPattern.test(id) || typeof reportId !== "string" || !uuidPattern.test(reportId)) redirect("/admin/laporan?error=allocation-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_allocations").delete().eq("id", id).eq("report_id", reportId);
  if (error) redirect(`/admin/laporan/${reportId}?error=allocation-save`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${reportId}`);
  revalidatePath("/laporan");
  redirect(`/admin/laporan/${reportId}?notice=allocation-deleted`);
}

function parseMoneyCents(value: FormDataEntryValue | null): bigint | null {
  if (typeof value !== "string" || value.length > 200 || !/^-?\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const negative = value.startsWith("-");
  const unsigned = negative ? value.slice(1) : value;
  const [whole, fraction = ""] = unsigned.split(".");
  try {
    const cents = BigInt(whole) * BigInt(100) + BigInt((fraction + "00").slice(0, 2));
    return negative ? -cents : cents;
  } catch { return null; }
}

function formatMoneyCents(value: bigint) {
  const zero = BigInt(0);
  const hundred = BigInt(100);
  const sign = value < zero ? "-" : "";
  const absolute = value < zero ? -value : value;
  return `${sign}${absolute / hundred}.${String(absolute % hundred).padStart(2, "0")}`;
}

function readBookFields(formData: FormData) {
  const id = formData.get("id");
  const reportId = formData.get("report_id");
  const bookCode = formData.get("book_code");
  const bookName = formData.get("book_name");
  const previousBookId = formData.get("previous_book_id");
  const opening = parseMoneyCents(formData.get("opening_balance"));
  const income = parseMoneyCents(formData.get("total_income"));
  const expense = parseMoneyCents(formData.get("total_expense"));
  if (
    (id !== null && (typeof id !== "string" || !uuidPattern.test(id))) ||
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof bookCode !== "string" || !bookCode.trim() ||
    typeof bookName !== "string" || !bookName.trim() ||
    !(previousBookId === "" || (typeof previousBookId === "string" && uuidPattern.test(previousBookId))) ||
    opening === null || income === null || expense === null
  ) return null;
  return {
    id: typeof id === "string" ? id : null,
    reportId,
    bookCode: bookCode.trim(),
    bookName: bookName.trim(),
    previousBookId: previousBookId || null,
    opening,
    income,
    expense,
    closing: opening + income - expense,
  };
}

async function previousBookMatches(bookId: string | null, reportId: string, bookCode: string, opening: bigint) {
  if (!bookId) return true;
  const supabase = await createSupabaseServerClient();
  const { data: currentReport, error: currentError } = await supabase.from("reports")
    .select("category_id, period_month, period_year").eq("id", reportId).maybeSingle();
  const { data: previousBook, error: previousError } = await supabase.from("report_books")
    .select("id, report_id, book_code, closing_balance").eq("id", bookId).maybeSingle();
  if (currentError || previousError || !currentReport || !previousBook || previousBook.book_code !== bookCode) return false;
  const { data: previousReport, error: periodError } = await supabase.from("reports")
    .select("category_id, period_month, period_year").eq("id", previousBook.report_id).maybeSingle();
  return !periodError && !!previousReport && previousReport.category_id === currentReport.category_id &&
    (previousReport.period_year * 12 + previousReport.period_month) < (currentReport.period_year * 12 + currentReport.period_month) &&
    parseMoneyCents(String(previousBook.closing_balance)) === opening;
}

export async function createReportBook(formData: FormData) {
  await requireAdmin();
  const fields = readBookFields(formData);
  if (!fields) redirect("/admin/laporan?error=book-input");
  if (!(await previousBookMatches(fields.previousBookId, fields.reportId, fields.bookCode, fields.opening))) redirect(`/admin/laporan/${fields.reportId}?error=book-chain`);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_books").insert({
    report_id: fields.reportId,
    book_code: fields.bookCode,
    book_name: fields.bookName,
    opening_balance: formatMoneyCents(fields.opening),
    total_income: formatMoneyCents(fields.income),
    total_expense: formatMoneyCents(fields.expense),
    closing_balance: formatMoneyCents(fields.closing),
    previous_book_id: fields.previousBookId,
  });
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=book-save`);
  revalidatePath("/admin"); revalidatePath("/admin/laporan"); revalidatePath(`/admin/laporan/${fields.reportId}`); revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=book-created`);
}

export async function updateReportBook(formData: FormData) {
  await requireAdmin();
  const fields = readBookFields(formData);
  if (!fields?.id) redirect("/admin/laporan?error=book-input");
  const supabase = await createSupabaseServerClient();
  const { data: existing, error: existingError } = await supabase.from("report_books")
    .select("id, report_id, book_code, previous_book_id").eq("id", fields.id).maybeSingle();
  if (existingError || !existing || existing.report_id !== fields.reportId || existing.book_code !== fields.bookCode || (existing.previous_book_id ?? null) !== fields.previousBookId) redirect(`/admin/laporan/${fields.reportId}?error=book-input`);
  if (!(await previousBookMatches(existing.previous_book_id, fields.reportId, fields.bookCode, fields.opening))) redirect(`/admin/laporan/${fields.reportId}?error=book-chain`);
  const { data: nextBook, error: nextError } = await supabase.from("report_books")
    .select("id, opening_balance").eq("previous_book_id", fields.id).maybeSingle();
  if (nextError || (nextBook && parseMoneyCents(String(nextBook.opening_balance)) !== fields.closing)) redirect(`/admin/laporan/${fields.reportId}?error=book-chain`);
  const { error } = await supabase.from("report_books").update({
    book_name: fields.bookName,
    opening_balance: formatMoneyCents(fields.opening),
    total_income: formatMoneyCents(fields.income),
    total_expense: formatMoneyCents(fields.expense),
    closing_balance: formatMoneyCents(fields.closing),
  }).eq("id", fields.id).eq("report_id", fields.reportId);
  if (error) redirect(`/admin/laporan/${fields.reportId}?error=book-save`);
  revalidatePath("/admin"); revalidatePath("/admin/laporan"); revalidatePath(`/admin/laporan/${fields.reportId}`); revalidatePath("/laporan");
  redirect(`/admin/laporan/${fields.reportId}?notice=book-updated`);
}

export async function deleteReportBook(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const reportId = formData.get("report_id");
  if (typeof id !== "string" || !uuidPattern.test(id) || typeof reportId !== "string" || !uuidPattern.test(reportId)) redirect("/admin/laporan?error=book-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_books").delete().eq("id", id).eq("report_id", reportId);
  if (error) redirect(`/admin/laporan/${reportId}?error=book-delete`);
  revalidatePath("/admin"); revalidatePath("/admin/laporan"); revalidatePath(`/admin/laporan/${reportId}`); revalidatePath("/laporan");
  redirect(`/admin/laporan/${reportId}?notice=book-deleted`);
}

function donorFields(formData: FormData) {
  const id = formData.get("id");
  const name = formData.get("name");
  const donorType = formData.get("donor_type");
  const address = formData.get("address");
  const phone = formData.get("phone");
  const publicName = formData.get("public_name");
  const allowPublicDisplay = formData.get("allow_public_display");
  if (
    (id !== null && (typeof id !== "string" || !uuidPattern.test(id))) ||
    typeof name !== "string" || name.trim().length < 1 || name.trim().length > 200 ||
    typeof donorType !== "string" || donorType.length > 100 ||
    typeof address !== "string" || address.length > 1000 ||
    typeof phone !== "string" || phone.length > 80 ||
    typeof publicName !== "string" || publicName.length > 200 ||
    (allowPublicDisplay !== "true" && allowPublicDisplay !== "false")
  ) return null;
  return {
    id: typeof id === "string" ? id : null,
    name: name.trim(), donorType: donorType.trim() || null, address: address.trim() || null,
    phone: phone.trim() || null, publicName: publicName.trim() || null,
    allowPublicDisplay: allowPublicDisplay === "true",
  };
}

export async function saveDonor(formData: FormData) {
  await requireAdmin();
  const fields = donorFields(formData);
  if (!fields) redirect("/admin/donatur?error=invalid-donor");
  const supabase = await createSupabaseServerClient();
  const values = {
    name: fields.name, donor_type: fields.donorType, address: fields.address,
    phone: fields.phone, public_name: fields.publicName, allow_public_display: fields.allowPublicDisplay,
  };
  const { error } = fields.id
    ? await supabase.from("donors").update(values).eq("id", fields.id)
    : await supabase.from("donors").insert(values);
  if (error) redirect("/admin/donatur?error=save-donor");
  revalidatePath("/admin"); revalidatePath("/admin/donatur"); revalidatePath("/laporan/rekap-donatur");
  redirect("/admin/donatur?notice=donor-saved");
}

export async function deleteDonor(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !uuidPattern.test(id)) redirect("/admin/donatur?error=invalid-donor");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("donors").delete().eq("id", id);
  if (error) redirect("/admin/donatur?error=delete-donor");
  revalidatePath("/admin"); revalidatePath("/admin/donatur"); revalidatePath("/laporan/rekap-donatur");
  redirect("/admin/donatur?notice=donor-deleted");
}

function contributionFields(formData: FormData) {
  const id = formData.get("id");
  const donorId = formData.get("donor_id");
  const reportId = formData.get("report_id");
  const month = formData.get("period_month");
  const year = formData.get("period_year");
  const amount = formData.get("amount");
  const description = formData.get("description");
  if (
    (id !== null && (typeof id !== "string" || !uuidPattern.test(id))) ||
    !(donorId === "" || (typeof donorId === "string" && uuidPattern.test(donorId))) ||
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof month !== "string" || !/^\d{1,2}$/.test(month) ||
    typeof year !== "string" || !/^\d{1,4}$/.test(year) ||
    typeof amount !== "string" || amount.length > 200 || !/^\d+(?:\.\d+)?$/.test(amount) ||
    typeof description !== "string" || description.length > 1000
  ) return null;
  return { id: typeof id === "string" ? id : null, donorId: donorId || null, reportId, periodMonth: Number(month), periodYear: Number(year), amount, description: description.trim() || null };
}

export async function saveDonorContribution(formData: FormData) {
  await requireAdmin();
  const fields = contributionFields(formData);
  if (!fields) redirect("/admin/donatur?error=invalid-contribution");
  const supabase = await createSupabaseServerClient();
  const values = {
    donor_id: fields.donorId, report_id: fields.reportId, period_month: fields.periodMonth,
    period_year: fields.periodYear, amount: fields.amount, description: fields.description,
  };
  const { error } = fields.id
    ? await supabase.from("donor_contributions").update(values).eq("id", fields.id)
    : await supabase.from("donor_contributions").insert(values);
  if (error) redirect("/admin/donatur?error=save-contribution");
  revalidatePath("/admin"); revalidatePath("/admin/donatur"); revalidatePath("/laporan/rekap-donatur");
  redirect("/admin/donatur?notice=contribution-saved");
}

export async function deleteDonorContribution(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !uuidPattern.test(id)) redirect("/admin/donatur?error=invalid-contribution");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("donor_contributions").delete().eq("id", id);
  if (error) redirect("/admin/donatur?error=delete-contribution");
  revalidatePath("/admin"); revalidatePath("/admin/donatur"); revalidatePath("/laporan/rekap-donatur");
  redirect("/admin/donatur?notice=contribution-deleted");
}

export async function stageExcelImport(formData: FormData) {
  await requireAdmin();
  const fileName = formData.get("file_name");
  const sourceFileHash = formData.get("source_file_hash");
  const reportId = formData.get("report_id");
  const totalSheets = formData.get("total_sheets");
  const rowsJson = formData.get("rows");
  if (typeof fileName !== "string" || !fileName.trim() || fileName.length > 255 ||
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof sourceFileHash !== "string" || !/^[0-9a-f]{64}$/i.test(sourceFileHash) ||
    typeof totalSheets !== "string" || !/^\d+$/.test(totalSheets) ||
    typeof rowsJson !== "string" || rowsJson.length > 8_000_000) {
    redirect("/admin/impor?error=invalid-import");
  }
  let rows: unknown;
  try { rows = JSON.parse(rowsJson); } catch { redirect("/admin/impor?error=invalid-import"); }
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 5000) redirect("/admin/impor?error=invalid-import");
  const normalizedRows = rows.map((value: unknown) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const row = value as Record<string, unknown>;
    const data = row.normalized_data;
    if (!data || typeof data !== "object" || Array.isArray(data) || !row.raw_data || typeof row.raw_data !== "object" || Array.isArray(row.raw_data) ||
      typeof row.sheet_name !== "string" || !row.sheet_name || typeof row.source_row !== "number" || !Number.isInteger(row.source_row)) return null;
    const normalized = data as Record<string, unknown>;
    const donorId = normalized.donor_id;
    const kind = normalized.kind;
    if (typeof normalized.report_id !== "string" || !uuidPattern.test(normalized.report_id) || (donorId !== undefined && !(donorId === null || (typeof donorId === "string" && uuidPattern.test(donorId))))) return null;
    if (kind === "contribution") {
      const month = normalized.period_month; const year = normalized.period_year; const amount = normalized.amount;
      if (normalized.source_file_hash !== sourceFileHash || typeof month !== "number" || !Number.isInteger(month) || month < 1 || month > 12 || typeof year !== "number" || !Number.isInteger(year) || year < 2000 || year > 2200 || typeof amount !== "string" || !/^\d+(?:\.\d+)?$/.test(amount) || amount.length > 200 || !(normalized.description === null || typeof normalized.description === "string")) return null;
    } else if (kind === "book") {
      const amountValues = [normalized.opening_balance, normalized.total_income, normalized.total_expense, normalized.closing_balance];
      if (typeof normalized.book_code !== "string" || !normalized.book_code || typeof normalized.book_name !== "string" || !normalized.book_name || !amountValues.every((value) => typeof value === "string" && /^-?\d+(?:\.\d+)?$/.test(value)) || !(normalized.previous_book_id === null || (typeof normalized.previous_book_id === "string" && uuidPattern.test(normalized.previous_book_id)))) return null;
    } else if (kind === "transaction") {
      const amount = normalized.amount;
      const date = normalized.transaction_date;
      const validDate = date === null || (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date);
      if (typeof normalized.book_id !== "string" || !uuidPattern.test(normalized.book_id) || typeof normalized.sheet_order !== "number" || !Number.isInteger(normalized.sheet_order) || normalized.sheet_order < 1 || normalized.source_file_hash !== sourceFileHash || typeof normalized.transactions_complete !== "boolean" || !validDate || (normalized.direction !== "income" && normalized.direction !== "expense") || typeof amount !== "string" || !/^\d+(?:\.\d+)?$/.test(amount) || normalized.balance !== null && !(typeof normalized.balance === "string" && /^-?\d+(?:\.\d+)?$/.test(normalized.balance)) || normalized.income !== (normalized.direction === "income" ? amount : "0") || normalized.expense !== (normalized.direction === "expense" ? amount : "0") || !(normalized.description === null || typeof normalized.description === "string") || !(normalized.transaction_code === null || typeof normalized.transaction_code === "string") || !(normalized.activity_name === null || typeof normalized.activity_name === "string") || !(normalized.unit === null || typeof normalized.unit === "string") || !(normalized.notes === null || typeof normalized.notes === "string") || !(normalized.quantity === null || (typeof normalized.quantity === "string" && /^-?\d+(?:\.\d+)?$/.test(normalized.quantity))) || !(normalized.volume === null || (typeof normalized.volume === "string" && /^-?\d+(?:\.\d+)?$/.test(normalized.volume)))) return null;
    } else return null;
    const errorDetails = row.error_details;
    if (!(errorDetails === null || (typeof errorDetails === "object" && !Array.isArray(errorDetails)))) return null;
    return { sheet_name: row.sheet_name, source_row: row.source_row, raw_data: row.raw_data, normalized_data: normalized, error_details: errorDetails };
  });
  if (normalizedRows.some((row) => row === null)) redirect("/admin/impor?error=invalid-import");
  const validRows = normalizedRows.filter((row): row is NonNullable<typeof row> => row !== null);
  const groupedRows = new Map<string, typeof validRows>();
  for (const row of validRows) {
    const rowReportId = row.normalized_data.report_id;
    if (typeof rowReportId !== "string") redirect("/admin/impor?error=invalid-import");
    groupedRows.set(rowReportId, [...(groupedRows.get(rowReportId) ?? []), row]);
  }
  const batches = [...groupedRows.entries()].map(([groupReportId, groupRows]) => ({
    report_id: groupReportId,
    total_sheets: new Set(groupRows.map((row) => row.sheet_name)).size,
    rows: groupRows,
  }));
  const supabase = await createSupabaseServerClient();
  const { data: batchIds, error } = await supabase.rpc("admin_stage_import_batches", {
    p_file_name: fileName.trim(), p_batches: batches,
  });
  if (error || !Array.isArray(batchIds) || batchIds.length !== batches.length || batchIds.some((id) => typeof id !== "string" || !uuidPattern.test(id))) redirect("/admin/impor?error=stage-failed");
  revalidatePath("/admin/impor");
  redirect(`/admin/impor?notice=staged&batches=${batchIds.length}`);
}

export async function reviewExcelImportRow(formData: FormData) {
  await requireAdmin();
  const rowId = formData.get("row_id");
  const batchId = formData.get("batch_id");
  const status = formData.get("validation_status");
  if (typeof rowId !== "string" || !uuidPattern.test(rowId) || typeof batchId !== "string" || !uuidPattern.test(batchId) || (status !== "approved" && status !== "rejected")) redirect("/admin/impor?error=invalid-import");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("admin_review_import_row", { p_row_id: rowId, p_validation_status: status });
  if (error) redirect(`/admin/impor/${batchId}?error=review-failed`);
  revalidatePath(`/admin/impor/${batchId}`);
  redirect(`/admin/impor/${batchId}?notice=reviewed`);
}

export async function commitExcelImport(formData: FormData) {
  await requireAdmin();
  const batchId = formData.get("batch_id");
  if (typeof batchId !== "string" || !uuidPattern.test(batchId)) redirect("/admin/impor?error=invalid-import");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("admin_commit_import_batch", { p_batch_id: batchId });
  if (!error && data && typeof data === "object" && "status" in data && data.status === "failed") {
    revalidatePath("/admin/impor"); revalidatePath(`/admin/impor/${batchId}`);
    redirect(`/admin/impor/${batchId}?notice=failed`);
  }
  if (error) redirect(`/admin/impor/${batchId}?error=commit-failed`);
  const result = data && typeof data === "object" ? data as { inserted?: number; skipped_duplicates?: number } : {};
  revalidatePath("/admin/impor"); revalidatePath(`/admin/impor/${batchId}`);
  revalidatePath("/admin/donatur"); revalidatePath("/admin"); revalidatePath("/laporan/rekap-donatur");
  revalidatePath("/admin/laporan"); revalidatePath("/laporan");
  redirect(`/admin/impor/${batchId}?notice=committed&inserted=${result.inserted ?? 0}&skipped=${result.skipped_duplicates ?? 0}`);
}

function validMwcFields(formData: FormData) {
  const reportId = formData.get("report_id");
  const id = formData.get("id");
  const mwcCode = formData.get("mwc_code");
  const mwcName = formData.get("mwc_name");
  const previousMwcId = formData.get("previous_mwc_id");
  const openingBalance = formData.get("opening_balance");
  const income = formData.get("income");
  const expense = formData.get("expense");
  const isAmount = (value: FormDataEntryValue | null) => typeof value === "string" && amountPattern.test(value);
  if (
    typeof reportId !== "string" || !uuidPattern.test(reportId) ||
    typeof mwcCode !== "string" || !/^[A-Za-z0-9-]{1,40}$/.test(mwcCode.trim()) ||
    typeof mwcName !== "string" || mwcName.trim().length < 2 || mwcName.trim().length > 150 ||
    !(previousMwcId === "" || (typeof previousMwcId === "string" && uuidPattern.test(previousMwcId))) ||
    !isAmount(openingBalance) || !isAmount(income) || !isAmount(expense)
  ) return null;
  if (id !== null && (typeof id !== "string" || !uuidPattern.test(id))) return null;
  return {
    id: typeof id === "string" ? id : null,
    reportId,
    mwcCode: mwcCode.trim(),
    mwcName: mwcName.trim(),
    previousMwcId: previousMwcId || null,
    openingBalance: openingBalance as string,
    income: income as string,
    expense: expense as string,
  };
}

export async function createMwcRecord(formData: FormData) {
  await requireAdmin();
  const fields = validMwcFields(formData);
  if (!fields) redirect("/admin/mwc?error=invalid-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_mwc").insert({
    report_id: fields.reportId,
    mwc_code: fields.mwcCode,
    mwc_name: fields.mwcName,
    previous_mwc_id: fields.previousMwcId,
    opening_balance: fields.openingBalance,
    income: fields.income,
    expense: fields.expense,
  });
  if (error) redirect("/admin/mwc?error=save-failed");
  revalidatePath("/admin");
  revalidatePath("/admin/mwc");
  revalidatePath("/laporan");
  redirect("/admin/mwc?notice=created");
}

export async function updateMwcRecord(formData: FormData) {
  await requireAdmin();
  const fields = validMwcFields(formData);
  if (!fields?.id) redirect("/admin/mwc?error=invalid-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_mwc").update({
    mwc_name: fields.mwcName,
    opening_balance: fields.openingBalance,
    income: fields.income,
    expense: fields.expense,
  }).eq("id", fields.id).eq("report_id", fields.reportId);
  if (error) redirect("/admin/mwc?error=save-failed");
  revalidatePath("/admin");
  revalidatePath("/admin/mwc");
  revalidatePath("/laporan");
  redirect("/admin/mwc?notice=updated");
}

export async function deleteMwcRecord(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !uuidPattern.test(id)) redirect("/admin/mwc?error=invalid-input");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("report_mwc").delete().eq("id", id);
  if (error) redirect("/admin/mwc?error=delete-failed");
  revalidatePath("/admin");
  revalidatePath("/admin/mwc");
  revalidatePath("/laporan");
  redirect("/admin/mwc?notice=deleted");
}

function contentFields(formData: FormData, kind: "news" | "program") {
  const id = formData.get("id");
  const slug = formData.get("slug");
  const title = formData.get("title");
  const summary = formData.get(kind === "news" ? "excerpt" : "summary");
  const body = formData.get("body");
  const imageUrl = formData.get("image_url");
  const status = formData.get("status");
  const category = formData.get("category");
  const sortOrder = formData.get("sort_order");
  if (
    (id !== null && (typeof id !== "string" || !uuidPattern.test(id))) ||
    typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160 ||
    typeof title !== "string" || title.trim().length < 3 || title.trim().length > 180 ||
    typeof summary !== "string" || summary.length > 500 ||
    typeof body !== "string" || body.length > 50000 ||
    typeof imageUrl !== "string" ||
    (status !== "draft" && status !== "published" && status !== "archived") ||
    (kind === "news" && (typeof category !== "string" || category.trim().length < 2 || category.trim().length > 80)) ||
    (kind === "program" && (typeof sortOrder !== "string" || !/^-?\d{1,6}$/.test(sortOrder)))
  ) return null;
  let normalizedImage: string | null = null;
  if (imageUrl.trim()) {
    try {
      const parsed = new URL(imageUrl.trim());
      if (parsed.protocol !== "https:") return null;
      normalizedImage = parsed.toString();
    } catch { return null; }
  }
  return {
    id: typeof id === "string" ? id : null,
    slug,
    title: title.trim(),
    summary,
    body,
    imageUrl: normalizedImage,
    status,
    category: typeof category === "string" ? category.trim() : "",
    sortOrder: typeof sortOrder === "string" ? Number(sortOrder) : 0,
  };
}

export async function saveNewsPost(formData: FormData) {
  const user = await requireAdmin();
  const fields = contentFields(formData, "news");
  if (!fields) redirect("/admin/konten?error=invalid-news");
  const supabase = await createSupabaseServerClient();
  const values = {
    slug: fields.slug, title: fields.title, category: fields.category,
    excerpt: fields.summary, body: fields.body, image_url: fields.imageUrl,
    status: fields.status, published_at: fields.status === "draft" ? null : new Date().toISOString(),
    updated_by: user.id, updated_at: new Date().toISOString(),
  };
  const { error } = fields.id
    ? await supabase.from("site_news").update(values).eq("id", fields.id)
    : await supabase.from("site_news").insert({ ...values, created_by: user.id });
  if (error) redirect("/admin/konten?error=save-news");
  revalidatePath("/admin/konten"); revalidatePath("/berita"); revalidatePath("/");
  redirect("/admin/konten?notice=news-saved");
}

export async function deleteNewsPost(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !uuidPattern.test(id)) redirect("/admin/konten?error=invalid-news");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("site_news").delete().eq("id", id);
  if (error) redirect("/admin/konten?error=delete-news");
  revalidatePath("/admin/konten"); revalidatePath("/berita"); revalidatePath("/");
  redirect("/admin/konten?notice=news-deleted");
}

export async function saveProgram(formData: FormData) {
  const user = await requireAdmin();
  const fields = contentFields(formData, "program");
  if (!fields) redirect("/admin/konten?error=invalid-program");
  const supabase = await createSupabaseServerClient();
  const values = {
    slug: fields.slug, title: fields.title, summary: fields.summary,
    body: fields.body, image_url: fields.imageUrl, sort_order: fields.sortOrder,
    status: fields.status, published_at: fields.status === "draft" ? null : new Date().toISOString(),
    updated_by: user.id, updated_at: new Date().toISOString(),
  };
  const { error } = fields.id
    ? await supabase.from("site_programs").update(values).eq("id", fields.id)
    : await supabase.from("site_programs").insert({ ...values, created_by: user.id });
  if (error) redirect("/admin/konten?error=save-program");
  revalidatePath("/admin/konten"); revalidatePath("/program"); revalidatePath("/");
  redirect("/admin/konten?notice=program-saved");
}

export async function deleteProgram(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !uuidPattern.test(id)) redirect("/admin/konten?error=invalid-program");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("site_programs").delete().eq("id", id);
  if (error) redirect("/admin/konten?error=delete-program");
  revalidatePath("/admin/konten"); revalidatePath("/program"); revalidatePath("/");
  redirect("/admin/konten?notice=program-deleted");
}

export async function saveSiteSetting(formData: FormData) {
  const user = await requireAdmin();
  const key = formData.get("key");
  const value = formData.get("value");
  if ((key !== "profile" && key !== "contact" && key !== "zakat") || typeof value !== "string" || value.length > 20000) redirect("/admin/konten?error=invalid-setting");
  let jsonValue: unknown;
  try { jsonValue = JSON.parse(value); } catch { redirect("/admin/konten?error=invalid-setting"); }
  if (!jsonValue || typeof jsonValue !== "object" || Array.isArray(jsonValue)) redirect("/admin/konten?error=invalid-setting");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("site_settings").upsert({ key, value: jsonValue, updated_by: user.id, updated_at: new Date().toISOString() });
  if (error) redirect("/admin/konten?error=save-setting");
  revalidatePath("/admin/konten"); revalidatePath("/tentang"); revalidatePath("/zakat");
  redirect("/admin/konten?notice=setting-saved");
}
