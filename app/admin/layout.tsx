import Link from "next/link";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { signOutAdmin } from "@/lib/supabase/actions";
import { requireAdmin } from "@/lib/supabase/auth";

const navigation = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/laporan", label: "Laporan" },
  { href: "/admin/donatur", label: "Donatur" },
  { href: "/admin/impor", label: "Impor Excel" },
  { href: "/admin/alokasi", label: "Alokasi" },
  { href: "/admin/mwc", label: "MWC" },
  { href: "/admin/konten", label: "Konten" },
];

async function AdminFrame({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="border-b border-line bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-5 py-5 lg:block lg:px-6">
          <Link href="/admin" className="font-heading text-base font-extrabold text-brand-dark">
            NU CARE <span className="text-brand">LAZISNU</span>
            <span className="mt-1 block text-xs font-medium text-muted">Panel Administrasi Pati</span>
          </Link>
          <form action={signOutAdmin} className="lg:mt-8">
            <button className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-brand hover:text-brand">
              Keluar
            </button>
          </form>
        </div>
        <nav aria-label="Navigasi administrasi" className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col lg:px-3">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-lg bg-brand/5 px-3 py-2.5 text-sm font-semibold text-brand-dark hover:bg-brand/10"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-7 md:px-8 lg:px-10">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface p-8 text-sm text-muted">Memuat panel administrasi…</div>}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}
