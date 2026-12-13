import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Halaman masuk NU Care-LAZISNU Kabupaten Pati.",
};

export default function MasukPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Masuk" }]}
        eyebrow="Akun"
        title="Masuk"
        description="Masuk untuk mengakses area akun NU Care-LAZISNU Kabupaten Pati."
      />

      <div className="bg-surface">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <LoginForm />
            <p className="mt-6 text-center text-sm leading-6 text-muted">
              Belum memiliki akun? Pendaftaran akun belum tersedia.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
