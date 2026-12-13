import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { organizationContact, siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Profil, visi misi, sejarah, dan struktur organisasi NU Care-LAZISNU Kabupaten Pati.",
};

const PLACEHOLDER = "Menunggu data resmi";

const orgStructure = [
  { role: "Ketua", name: null },
  { role: "Sekretaris", name: null },
  { role: "Bendahara", name: null },
  { role: "Kepala Bidang Program", name: null },
];

export default function TentangPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Tentang Kami" }]}
        eyebrow="Profil"
        title="Tentang NU Care-LAZISNU Kabupaten Pati"
        description={siteConfig.description}
      />

      <div className="mx-auto w-full max-w-[1280px] space-y-10 px-5 py-14 md:px-8 md:py-20">
        <section aria-labelledby="visi-misi-title" className="grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
            <h2 id="visi-misi-title" className="font-heading text-xl font-bold text-ink">
              Visi
            </h2>
            <p className="mt-4 rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
              Rumusan visi resmi belum tersedia.
            </p>
          </article>
          <article className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-heading text-xl font-bold text-ink">Misi</h2>
            <p className="mt-4 rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
              Rumusan misi resmi belum tersedia.
            </p>
          </article>
        </section>

        <section aria-labelledby="sejarah-title" className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
          <h2 id="sejarah-title" className="font-heading text-xl font-bold text-ink">
            Sejarah Lembaga
          </h2>
          <p className="mt-4 rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
            {PLACEHOLDER}. Riwayat berdirinya lembaga akan ditampilkan setelah dokumen resmi tersedia.
          </p>
        </section>

        <section aria-labelledby="struktur-title">
          <h2 id="struktur-title" className="font-heading text-xl font-bold text-ink">
            Struktur Organisasi
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {orgStructure.map((item) => (
              <li
                key={item.role}
                className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-6 text-center shadow-sm"
              >
                <div
                  role="img"
                  aria-label={`Placeholder foto ${item.role}`}
                  className="flex size-20 items-center justify-center rounded-full border border-dashed border-brand/40 bg-brand-soft text-xs font-semibold text-brand"
                >
                  Foto
                </div>
                <p className="font-heading text-sm font-semibold text-brand">{item.role}</p>
                <p className="text-sm text-muted">{item.name ?? PLACEHOLDER}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="kontak-title" className="rounded-2xl border border-line bg-surface p-6 md:p-8">
          <h2 id="kontak-title" className="font-heading text-xl font-bold text-ink">
            Informasi Kontak
          </h2>
          <dl className="mt-6 grid gap-5 sm:grid-cols-3">
            <div>
              <dt className="text-sm font-semibold text-muted">Alamat</dt>
              <dd className="mt-1 text-sm text-ink">{organizationContact.address}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-muted">Email</dt>
              <dd className="mt-1 text-sm text-ink">{organizationContact.email ?? "Belum tersedia"}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-muted">Telepon</dt>
              <dd className="mt-1 text-sm text-ink">
                <a href={organizationContact.phoneHref} className="hover:text-brand">
                  {organizationContact.phone}
                </a>
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
