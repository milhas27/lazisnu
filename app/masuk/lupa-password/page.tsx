import Image from "next/image";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path d="M12 3 19 6v5.4c0 4.5-2.9 7.7-7 9.6-4.1-1.9-7-5.1-7-9.6V6l7-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`size-[18px] ${className}`}>
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LupaPasswordPage() {
  return (
    <main className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-[#f4f8f5] px-5 py-9 sm:px-8 sm:py-12 lg:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -left-36 -top-36 -z-10 size-[28rem] rounded-full bg-[#d9eee0]/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-44 -right-32 -z-10 size-[30rem] rounded-full bg-[#e2eee6] blur-3xl" />

      <div className="mx-auto w-full max-w-[1080px]">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="transition-colors duration-200 hover:text-[#08733e]">Beranda</Link>
          <ArrowIcon className="size-3.5 text-slate-400" />
          <Link href="/masuk" className="transition-colors duration-200 hover:text-[#08733e]">Masuk</Link>
          <ArrowIcon className="size-3.5 text-slate-400" />
          <span className="font-semibold text-[#005a2e]" aria-current="page">Lupa Password</span>
        </nav>

        <section className="forgot-card-enter grid overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_28px_80px_-38px_rgba(0,55,28,0.28)] md:rounded-[32px] lg:grid-cols-[0.92fr_1.08fr]">
          <div className="relative isolate flex min-h-[310px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#00391d] via-[#005a2e] to-[#08733e] px-7 py-8 text-white sm:min-h-[350px] sm:px-10 sm:py-10 lg:min-h-[620px] lg:px-11 lg:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.14] [background-image:radial-gradient(rgba(255,255,255,0.9)_0.8px,transparent_0.8px)] [background-size:18px_18px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 -z-10 size-[360px] rounded-full border border-white/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 -z-10 size-[235px] rounded-full border border-white/10" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-28 -z-10 size-[330px] rounded-full bg-[#36a66a]/20 blur-2xl motion-safe:animate-pulse" />

            <div className="flex items-center gap-3">
              <div className="flex size-[58px] shrink-0 items-center justify-center rounded-2xl bg-white/95 p-2 shadow-lg shadow-black/10 ring-1 ring-white/30 transition-transform duration-500 hover:rotate-[-4deg] hover:scale-105">
                <Image
                  src="/images/Logo%20Resmi%20NU%20Care%20-%20LAZISNU%20Pati%20(Header).png"
                  alt="Logo NU Care-LAZISNU Kabupaten Pati"
                  width={536}
                  height={536}
                  priority
                  className="size-full object-contain"
                />
              </div>
              <div>
                <p className="font-heading text-sm font-extrabold leading-tight tracking-wide sm:text-base">NU CARE–LAZISNU</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.19em] text-white/70 sm:text-[11px]">Kabupaten Pati</p>
              </div>
            </div>

            <div className="my-9 max-w-md lg:my-0 lg:pb-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-white/85 underline decoration-emerald-300/80 decoration-2 underline-offset-[7px]">
                Portal Administrasi
              </span>
              <h1 className="mt-5 font-heading text-[clamp(2rem,4vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.045em] text-white">
                Pulihkan akses <span className="text-emerald-200">akun Anda.</span>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-white/75 sm:text-[15px]">
                Kami akan membantu mengatur ulang password melalui tautan verifikasi yang dikirim ke email Admin terdaftar.
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-white/15 pt-5 text-xs leading-5 text-white/70">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-100">
                <ShieldIcon />
              </span>
              <span>Akses terbatas untuk Admin LAZISNU Pati.</span>
            </div>
          </div>

          <div className="flex flex-col justify-center px-7 py-9 sm:px-10 sm:py-11 lg:px-14 lg:py-14">
            <div className="forgot-content-enter mb-8">
              <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-0.04em] text-slate-900 sm:text-[2.15rem]">Lupa password?</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
                Masukkan email Admin. Kami akan mengirimkan tautan untuk mengatur ulang password.
              </p>
            </div>

            <ForgotPasswordForm />

            <div className="mt-7 border-t border-slate-100 pt-6">
              <Link
                href="/masuk"
                className="group inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-[#08733e] transition-colors duration-200 hover:text-[#004b29]"
              >
                <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
                Kembali ke halaman Masuk
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
