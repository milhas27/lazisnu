"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[18px]">
      <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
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

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        },
      );

      if (resetError) {
        setError(resetError.message);
      } else {
        setMessage(
          "Jika alamat email terdaftar, tautan untuk mengatur ulang password akan dikirim ke email tersebut.",
        );
      }
    } catch {
      setError("Tidak dapat menghubungi layanan. Silakan coba kembali.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="forgot-content-enter space-y-5">
        <div className="space-y-2">
          <label htmlFor="reset-email" className="block font-heading text-sm font-semibold text-slate-700">
            Email Admin
          </label>
          <div className="group relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-300 group-focus-within:text-[#08733e]">
              <MailIcon />
            </span>
            <input
              id="reset-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              placeholder="nama@email.com"
              className="h-[54px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-12 pr-4 text-[15px] text-slate-800 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-[#08733e] focus:bg-white focus:ring-4 focus:ring-[#08733e]/10"
            />
          </div>
        </div>

        {error ? (
          <p role="alert" className="forgot-feedback-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
            {error}
          </p>
        ) : null}

        {message ? (
          <p role="status" className="forgot-feedback-in rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900">
            {message}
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
              <MailIcon />
            </span>
          )}
          <span>{pending ? "Mengirim tautan..." : "Kirim Tautan Reset"}</span>
          {!pending ? <ArrowIcon className="transition-transform duration-300 ease-out group-hover:translate-x-1" /> : null}
        </button>
      </form>

      <style jsx global>{`
        @keyframes forgotCardEnter {
          from { opacity: 0; transform: translateY(14px) scale(0.99); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes forgotContentEnter {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes forgotFeedbackIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .forgot-card-enter { animation: forgotCardEnter 650ms cubic-bezier(0.2, 0.75, 0.25, 1) both; }
        .forgot-content-enter { animation: forgotContentEnter 560ms cubic-bezier(0.2, 0.75, 0.25, 1) both; }
        .forgot-feedback-in { animation: forgotFeedbackIn 280ms cubic-bezier(0.2, 0.75, 0.25, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .forgot-card-enter, .forgot-content-enter, .forgot-feedback-in { animation: none; }
        }
      `}</style>
    </>
  );
}
