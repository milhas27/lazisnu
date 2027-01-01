import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveNewsPost, saveProgram, saveSiteSetting } from "@/lib/supabase/actions";
import { ContentDeleteButton } from "./content-delete-button";

type Params = Promise<{ error?: string; notice?: string }>;

function ContentFields({ row, kind }: { row?: { id: string; slug: string; title: string; category?: string; excerpt?: string; summary?: string; body: string; image_url: string | null; status: string; sort_order?: number }; kind: "news" | "program" }) {
  return <>
    {row ? <input type="hidden" name="id" value={row.id} /> : null}
    <label className="text-xs font-semibold">Slug<input name="slug" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={row?.slug} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
    <label className="text-xs font-semibold">Judul<input name="title" required minLength={3} maxLength={180} defaultValue={row?.title} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
    {kind === "news" ? <label className="text-xs font-semibold">Kategori<input name="category" required minLength={2} maxLength={80} defaultValue={row?.category ?? "Berita"} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label> : <label className="text-xs font-semibold">Urutan<input name="sort_order" type="number" required defaultValue={row?.sort_order ?? 0} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>}
    <label className="text-xs font-semibold">Ringkasan<input name={kind === "news" ? "excerpt" : "summary"} maxLength={500} defaultValue={row?.excerpt ?? row?.summary ?? ""} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
    <label className="text-xs font-semibold sm:col-span-2">Isi<textarea name="body" maxLength={50000} rows={5} defaultValue={row?.body ?? ""} className="mt-1 block w-full rounded-lg border border-line p-3 text-sm" /></label>
    <label className="text-xs font-semibold">URL gambar HTTPS<input name="image_url" type="url" defaultValue={row?.image_url ?? ""} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
    <label className="text-xs font-semibold">Status<select name="status" defaultValue={row?.status ?? "draft"} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm"><option value="draft">Draft</option><option value="published">Terbitkan</option><option value="archived">Arsip</option></select></label>
  </>;
}

export default async function AdminContentPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [newsResult, programsResult, settingsResult] = await Promise.all([
    supabase.from("site_news").select("id, slug, title, category, excerpt, body, image_url, status").order("created_at", { ascending: false }),
    supabase.from("site_programs").select("id, slug, title, summary, body, image_url, status, sort_order").order("sort_order"),
    supabase.from("site_settings").select("key, value"),
  ]);
  const settings = new Map((settingsResult.data ?? []).map((row) => [row.key, row.value]));

  return <div className="mx-auto max-w-6xl">
    <header className="mb-8"><p className="text-sm font-semibold text-brand">Administrasi</p><h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Konten dan pengaturan</h1><p className="mt-2 text-sm text-muted">Konten hanya tampil publik jika statusnya diterbitkan.</p></header>
    {params.notice ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Perubahan tersimpan.</p> : null}
    {params.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Perubahan gagal. Pastikan migration CMS sudah ditinjau dan diterapkan, lalu periksa validasi konten.</p> : null}
    {newsResult.error || programsResult.error || settingsResult.error ? <p role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">Tabel CMS belum dapat dibaca. Migration CMS tersedia sebagai file terpisah dan belum dijalankan oleh aplikasi.</p> : null}

    <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
      <h2 className="font-heading text-xl font-bold text-ink">Berita</h2>
      <form action={saveNewsPost} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><ContentFields kind="news" /><button className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Simpan berita</button></form>
      {newsResult.data?.length ? <ul className="mt-5 divide-y divide-line border-t border-line">{newsResult.data.map((row) => <li key={row.id} className="py-5"><form action={saveNewsPost} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><ContentFields row={row} kind="news" /><button className="rounded-lg border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white">Simpan</button></form><div className="mt-3 flex items-center gap-3"><span className="text-xs font-bold uppercase text-muted">{row.status}</span><ContentDeleteButton id={row.id} kind="news" /></div></li>)}</ul> : !newsResult.error ? <p className="mt-4 text-sm text-muted">Belum ada berita tersimpan.</p> : null}
    </section>

    <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
      <h2 className="font-heading text-xl font-bold text-ink">Program</h2>
      <form action={saveProgram} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><ContentFields kind="program" /><button className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Simpan program</button></form>
      {programsResult.data?.length ? <ul className="mt-5 divide-y divide-line border-t border-line">{programsResult.data.map((row) => <li key={row.id} className="py-5"><form action={saveProgram} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><ContentFields row={row} kind="program" /><button className="rounded-lg border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white">Simpan</button></form><div className="mt-3 flex items-center gap-3"><span className="text-xs font-bold uppercase text-muted">{row.status}</span><ContentDeleteButton id={row.id} kind="program" /></div></li>)}</ul> : !programsResult.error ? <p className="mt-4 text-sm text-muted">Belum ada program tersimpan.</p> : null}
    </section>

    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
      <h2 className="font-heading text-xl font-bold text-ink">Profil, kontak, dan zakat</h2>
      <p className="mt-2 text-sm text-muted">Simpan objek JSON resmi per bagian. Hindari data rahasia pada pengaturan publik.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">{["profile", "contact", "zakat"].map((key) => <form key={key} action={saveSiteSetting} className="rounded-xl border border-line p-4">
        <input type="hidden" name="key" value={key} />
        <label className="text-sm font-bold capitalize">{key}<textarea name="value" required rows={7} defaultValue={JSON.stringify(settings.get(key) ?? {}, null, 2)} className="mt-2 block w-full rounded-lg border border-line p-3 font-mono text-xs" /></label>
        <button className="mt-3 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Simpan JSON</button>
      </form>)}</div>
    </section>
  </div>;
}
