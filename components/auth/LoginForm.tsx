"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { UserIcon } from "@/components/ui/icons";
import { signInAdmin } from "@/lib/supabase/actions";

const initialLoginActionState = { kind: "idle", message: "" } as const;

const inputClass =
  "h-[54px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-12 pr-12 text-[15px] text-slate-800 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-[#08733e] focus:bg-white focus:ring-4 focus:ring-[#08733e]/10";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
      <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
      <rect x="4" y="10" width="16" height="11" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 14v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
      <path d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.7 4.4 9.7 6.1a1.7 1.7 0 0 1 0 1.8 14 14 0 0 1-3.1 3.5M6.2 6.3A15 15 0 0 0 2.3 11a1.8 1.8 0 0 0 0 2c1.1 1.7 4.5 6 9.7 6 1 0 2-.2 2.9-.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
      <path d="M2.3 12s3.5-7 9.7-7 9.7 7 9.7 7-3.5 7-9.7 7-9.7-7-9.7-7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAdmin, initialLoginActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate={false}>
      <div className="space-y-2">
        <label htmlFor="login-email" className="block font-heading text-sm font-semibold text-slate-700">
          Email Admin
        </label>
        <div className="group relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-300 group-focus-within:text-[#08733e]">
            <MailIcon />
          </span>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="nama@email.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="login-password" className="block font-heading text-sm font-semibold text-slate-700">
            Password
          </label>
          <Link
            href="/masuk/lupa-password"
            className="text-xs font-semibold text-[#08733e] underline-offset-4 transition-colors duration-200 hover:text-[#004b29] hover:underline sm:text-sm"
          >
            Lupa Password?
          </Link>
        </div>
        <div className="group relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-300 group-focus-within:text-[#08733e]">
            <LockIcon />
          </span>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Masukkan password"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-[#08733e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08733e]/30"
          >
            <EyeIcon hidden={showPassword} />
          </button>
        </div>
      </div>

      {state.message ? (
        <p
          role={state.kind === "error" ? "alert" : "status"}
          className={`login-feedback-in rounded-xl border px-4 py-3 text-sm leading-6 ${
            state.kind === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-amber-200 bg-amber-50 text-slate-800"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="group relative inline-flex h-[54px] w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#005a2e] via-[#08733e] to-[#0b8048] px-5 font-heading text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(0,90,46,0.65)] transition-[transform,box-shadow,filter] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_28px_-13px_rgba(0,90,46,0.7)] active:translate-y-0 active:shadow-[0_7px_16px_-11px_rgba(0,90,46,0.65)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#08733e]/20 disabled:cursor-wait disabled:opacity-70 motion-reduce:transform-none"
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[220%]" />
        {pending ? (
          <span aria-hidden="true" className="size-[18px] animate-spin rounded-full border-2 border-white/35 border-t-white" />
        ) : (
          <span className="flex size-7 items-center justify-center rounded-full bg-white/12 transition-transform duration-300 group-hover:scale-110">
            <UserIcon className="size-3.5" />
          </span>
        )}
        <span>{pending ? "Memeriksa akun..." : "Masuk ke Akun"}</span>
        {!pending ? <ArrowIcon /> : null}
      </button>
      <style jsx global>{`
        @keyframes loginFeedbackIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .login-feedback-in { animation: loginFeedbackIn 280ms cubic-bezier(0.2, 0.75, 0.25, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .login-feedback-in { animation: none; }
        }
      `}</style>
    </form>
  );
}
