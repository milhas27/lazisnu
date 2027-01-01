import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteDonor, deleteDonorContribution, saveDonor, saveDonorContribution } from "@/lib/supabase/actions";
import { DonorExportButton } from "@/components/admin/DonorExportButton";

type Donor = { id: string; name: string; donor_type: string | null; address: string | null; phone: string | null; public_name: string | null; allow_public_display: boolean };
type Contribution = { id: string; donor_id: string | null; report_id: string; period_month: number; period_year: number; amount: string | number; description: string | null };

const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const inputClass = "mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal";

export default async function AdminDonorsPage({ searchParams }: { searchParams: Promise<{ search?: string; error?: string; notice?: string }> }) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  let donorsQuery = supabase.from("donors").select("id, name, donor_type, address, phone, public_name, allow_public_display").order("name").limit(1000);
  if (query.search?.trim()) donorsQuery = donorsQuery.ilike("name", `%${query.search.trim()}%`);
  const [donorsResult, allDonorsResult, contributionsResult, reportsResult] = await Promise.all([
    donorsQuery,
    supabase.from("donors").select("id, name, donor_type, address, phone, public_name, allow_public_display").order("name").limit(1000),
    supabase.from("donor_contributions").select("id, donor_id, report_id, period_month, period_year, amount, description").order("period_year", { ascending: false }).order("period_month", { ascending: false }).limit(1000),
    supabase.from("reports").select("id, title, period_month, period_year").order("period_year", { ascending: false }).order("period_month", { ascending: false }).limit(500),
  ]);
  const donors = (donorsResult.data ?? []) as Donor[];
  const allDonors = (allDonorsResult.data ?? []) as Donor[];
  const contributions = (contributionsResult.data ?? []) as Contribution[];
  const donorById = new Map(allDonors.map((donor) => [donor.id, donor]));
  const reportById = new Map((reportsResult.data ?? []).map((report) => [report.id, report.title]));
  const money = (amount: string | number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(Number(amount));

  return <div className="mx-auto max-w-6xl">
    <Link href="/admin" className="text-sm font-semibold text-brand hover:underline">← Dashboard</Link>
    <header className="mb-7 mt-4"><p className="text-sm font-semibold text-brand">Administrasi</p><h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Donatur dan kontribusi</h1><p className="mt-2 text-sm text-muted">Data ini hanya tersedia di panel Admin. Rekaman yang sudah ada ditampilkan dan tidak diimpor ulang.</p></header>
    {query.notice ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Perubahan tersimpan.</p> : null}
    {query.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Perubahan gagal atau input belum valid. Periksa nilai dan relasi yang disimpan.</p> : null}
    {(donorsResult.error || allDonorsResult.error || contributionsResult.error || reportsResult.error) ? <p className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">Sebagian data Supabase tidak dapat dimuat. Periksa tabel dan kebijakan RLS.</p> : null}

    <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <h2 className="font-heading text-lg font-bold">Tambah donatur</h2>
      <form action={saveDonor} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold">Nama wajib<input name="name" required maxLength={200} className={inputClass} /></label>
        <label className="text-xs font-semibold">Jenis donatur<input name="donor_type" maxLength={100} className={inputClass} /></label>
        <label className="text-xs font-semibold">Telepon<input name="phone" maxLength={80} className={inputClass} /></label>
        <label className="text-xs font-semibold">Nama publik<input name="public_name" maxLength={200} className={inputClass} /></label>
        <label className="text-xs font-semibold sm:col-span-2">Alamat<textarea name="address" maxLength={1000} className="mt-1 block min-h-20 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal" /></label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" name="allow_public_display" value="true" /> Izinkan tampil publik</label>
        <input type="hidden" name="allow_public_display" value="false" />
        <button className="h-10 self-end rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark">Simpan donatur</button>
      </form>
      <p className="mt-2 text-xs text-muted">Nilai tampil publik baru disimpan sebagai false kecuali kotak izin dicentang.</p>
    </section>

    <section className="mb-8 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5"><div><h2 className="font-heading text-lg font-bold">Donatur ({donors.length})</h2><p className="mt-1 text-xs text-muted">Identitas tetap terhubung menggunakan UUID database.</p></div><div className="flex flex-wrap gap-2"><DonorExportButton donors={donors} contributions={contributions.filter((row) => !query.search || donors.some((donor) => donor.id === row.donor_id))} /><form className="flex gap-2"><input name="search" defaultValue={query.search} placeholder="Cari nama" className="h-10 rounded-lg border border-line px-3 text-sm" /><button className="rounded-lg border border-brand px-3 text-sm font-bold text-brand">Cari</button></form></div></div>
      {donorsResult.error ? <p className="p-5 text-sm text-red-800">Donatur tidak dapat dimuat.</p> : donors.length === 0 ? <p className="p-5 text-sm text-muted">Tidak ada donatur untuk pencarian ini.</p> : <ul className="divide-y divide-line">{donors.map((donor) => <li key={donor.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
        <form action={saveDonor} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><input type="hidden" name="id" value={donor.id} />
          <label className="text-xs font-semibold">Nama<input name="name" required maxLength={200} defaultValue={donor.name} className={inputClass} /></label><label className="text-xs font-semibold">Jenis<input name="donor_type" maxLength={100} defaultValue={donor.donor_type ?? ""} className={inputClass} /></label><label className="text-xs font-semibold">Telepon<input name="phone" maxLength={80} defaultValue={donor.phone ?? ""} className={inputClass} /></label><label className="text-xs font-semibold">Nama publik<input name="public_name" maxLength={200} defaultValue={donor.public_name ?? ""} className={inputClass} /></label><label className="text-xs font-semibold sm:col-span-2">Alamat<textarea name="address" maxLength={1000} defaultValue={donor.address ?? ""} className="mt-1 block min-h-10 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal" /></label><label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" name="allow_public_display" value="true" defaultChecked={donor.allow_public_display} /> Izin tampil publik<input type="hidden" name="allow_public_display" value="false" /></label><button className="h-10 rounded-lg border border-brand px-4 text-sm font-bold text-brand hover:bg-brand hover:text-white">Simpan perubahan</button>
        </form><div className="flex items-start"><form action={deleteDonor}><input type="hidden" name="id" value={donor.id} /><button className="rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-800">Hapus</button></form></div>
      </li>)}</ul>}
    </section>

    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="border-b border-line p-5"><h2 className="font-heading text-lg font-bold">Kontribusi ({contributions.length})</h2><p className="mt-1 text-sm text-muted">Input nominal dipertahankan sebagai angka desimal; constraint periode dan nominal tetap ditegakkan database.</p></div>
      <form action={saveDonorContribution} className="grid gap-3 border-b border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6"><label className="text-xs font-semibold lg:col-span-2">Donatur<select name="donor_id" defaultValue="" className={inputClass}><option value="">Tidak ditautkan</option>{allDonors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label className="text-xs font-semibold lg:col-span-2">Laporan<select name="report_id" required className={inputClass}>{(reportsResult.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></label><label className="text-xs font-semibold">Bulan<input name="period_month" type="number" required step="1" className={inputClass} /></label><label className="text-xs font-semibold">Tahun<input name="period_year" type="number" required step="1" className={inputClass} /></label><label className="text-xs font-semibold">Nominal<input name="amount" type="number" required step="any" defaultValue="0" className={inputClass} /></label><label className="text-xs font-semibold sm:col-span-2 lg:col-span-4">Keterangan<input name="description" maxLength={1000} className={inputClass} /></label><button disabled={!reportsResult.data?.length} className="h-10 self-end rounded-lg bg-brand px-4 text-sm font-bold text-white disabled:opacity-50">Tambah kontribusi</button></form>
      {contributionsResult.error ? <p className="p-5 text-sm text-red-800">Kontribusi tidak dapat dimuat.</p> : contributions.length === 0 ? <p className="p-5 text-sm text-muted">Belum ada kontribusi.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[950px] text-left text-sm"><thead className="bg-surface text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Donatur</th><th className="px-4 py-3">Periode</th><th className="px-4 py-3">Laporan</th><th className="px-4 py-3">Nominal</th><th className="px-4 py-3">Keterangan</th><th className="px-4 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-line">{contributions.map((c) => <tr key={c.id}><td className="px-4 py-3">{donorById.get(c.donor_id ?? "")?.name ?? "Tidak ditautkan"}</td><td className="px-4 py-3">{monthNames[c.period_month - 1] ?? c.period_month} {c.period_year}</td><td className="px-4 py-3">{reportById.get(c.report_id) ?? "Laporan tidak ditemukan"}</td><td className="px-4 py-3">{money(c.amount)}</td><td className="px-4 py-3">{c.description ?? "—"}</td><td className="px-4 py-3"><details><summary className="cursor-pointer text-xs font-semibold text-brand">Edit</summary><div className="absolute z-10 mt-2 w-80 rounded-xl border border-line bg-white p-4 shadow-xl"><form action={saveDonorContribution} className="grid gap-2"><input type="hidden" name="id" value={c.id} /><label className="text-xs font-semibold">Donatur<select name="donor_id" defaultValue={c.donor_id ?? ""} className={inputClass}><option value="">Tidak ditautkan</option>{donors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label className="text-xs font-semibold">Laporan<select name="report_id" defaultValue={c.report_id} className={inputClass}>{(reportsResult.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></label><div className="grid grid-cols-2 gap-2"><label className="text-xs font-semibold">Bulan<input name="period_month" type="number" required step="1" defaultValue={c.period_month} className={inputClass} /></label><label className="text-xs font-semibold">Tahun<input name="period_year" type="number" required step="1" defaultValue={c.period_year} className={inputClass} /></label></div><label className="text-xs font-semibold">Nominal<input name="amount" type="number" required step="0.01" defaultValue={c.amount} className={inputClass} /></label><label className="text-xs font-semibold">Keterangan<input name="description" maxLength={1000} defaultValue={c.description ?? ""} className={inputClass} /></label><button className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white">Simpan</button></form><form action={deleteDonorContribution} className="mt-2"><input type="hidden" name="id" value={c.id} /><button className="rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-800">Hapus kontribusi</button></form></div></details></td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}
