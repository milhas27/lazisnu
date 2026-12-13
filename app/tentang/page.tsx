import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { HistoryTimeline } from "@/components/tentang/HistoryTimeline";
import { organizationContact, siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Profil, visi misi, sejarah, dan struktur organisasi NU Care-LAZISNU Kabupaten Pati.",
};

const PLACEHOLDER = "Menunggu data resmi";

const SOURCE_URL = "https://www.nucare.id/";

const vision = "Menjadi lembaga filantropi Islam yang terkemuka.";

const missions = [
  "Mengedukasi dan menghimpun infak, sedekah, serta dana abadi berbasis digital untuk kegiatan investasi sosial.",
  "Menjadi mitra strategis pilihan dalam berkolaborasi dan menjalankan kegiatan sosial.",
  "Menyediakan program peningkatan kualitas SDM agar lahir tenaga intelektual, teknokrat, dan wirausahawan yang unggul.",
  "Menggerakkan sektor riil dan pelaku UMKM melalui rantai pasok yang berdampak pada ekonomi desa, dengan memanfaatkan dana ZISWAF produktif.",
  "Membentuk badan usaha milik komunitas berbentuk investment holding company dengan standar kelas dunia.",
];

const history = [
  { year: "2004", text: "LAZISNU berdiri sebagai amanat Muktamar ke-31 NU." },
  { year: "2005", text: "Dikukuhkan secara formal melalui Surat Keputusan Menteri Agama." },
  { year: "2016", text: "Melakukan rebranding menjadi NU Care-LAZISNU dan memperoleh izin operasional sebagai LAZ nasional." },
  { year: "2017", text: "Menerapkan standar manajemen mutu ISO 9001:2015 dan meluncurkan Gerakan Koin NU." },
  { year: "2018", text: "Membentuk satuan tugas NU Peduli untuk kemanusiaan." },
  { year: "2019", text: "Meluncurkan program 9 Saka Kampung Nusantara." },
  { year: "2020", text: "Membentuk Satgas NU Peduli Cegah Covid-19." },
  { year: "2021", text: "Menginisiasi program Ekonomi Bangkit bagi masyarakat terdampak Covid-19." },
  { year: "2022", text: "Memulai kepengurusan baru periode 2022-2027 dan meluncurkan program Pesantren Hijau." },
  { year: "2023", text: "Menginisiasi program Bina Ternak Nusantara dan sertifikasi amil." },
  { year: "2024", text: "Menginisiasi koperasi unit amil, pengembangan platform filantropi NU, dan pendirian LSP LAZISNU." },
];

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
        <section aria-labelledby="visi-misi-title" className="space-y-6">
          <h2 id="visi-misi-title" className="sr-only">
            Visi dan Misi
          </h2>
          <article className="relative overflow-hidden rounded-2xl bg-brand p-8 text-white shadow-sm md:p-12">
            <p className="font-heading text-sm font-bold uppercase tracking-widest text-white/80">Visi</p>
            <p className="mt-4 max-w-3xl font-heading text-2xl font-bold leading-snug md:text-3xl">{vision}</p>
            <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 font-heading text-[200px] leading-none text-white/10">
              &ldquo;
            </span>
          </article>
          <div>
            <p className="font-heading text-sm font-bold uppercase tracking-widest text-brand">Misi</p>
            <ol className="mt-4 grid gap-4 md:grid-cols-2">
              {missions.map((mission, index) => (
                <li
                  key={mission}
                  className="group flex gap-4 rounded-2xl border border-line bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-md"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-bold text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    {index + 1}
                  </span>
                  <span className="text-base leading-7 text-ink">{mission}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="sejarah-title" className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-10">
          <h2 id="sejarah-title" className="font-heading text-xl font-bold text-ink">
            Sejarah Lembaga
          </h2>
          <p className="mt-2 text-sm text-muted">Pilih tahun untuk melihat peristiwanya.</p>
          <div className="mt-6">
            <HistoryTimeline items={history} />
          </div>
          <p className="mt-6 text-xs text-muted">
            Sumber: profil NU Care-LAZISNU pusat,{" "}
            <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
              nucare.id
            </a>
            . Riwayat ini merupakan sejarah lembaga pusat dan bukan catatan khusus LAZISNU Kabupaten Pati.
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
