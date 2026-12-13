"use client";

import { useState, type FormEvent } from "react";
import { UserIcon } from "@/components/ui/icons";

const inputClass =
  "h-12 w-full rounded-lg border border-line bg-white px-4 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function LoginForm() {
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Fitur masuk sedang dalam tahap pengembangan. Autentikasi belum tersedia.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="login-identifier" className="block font-heading text-sm font-semibold text-brand-dark">
          Email atau Username
        </label>
        <input
          id="login-identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          placeholder="nama@email.com"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="login-password" className="block font-heading text-sm font-semibold text-brand-dark">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan password"
          className={inputClass}
        />
      </div>

      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-accent/40 bg-amber-50 px-4 py-3 text-sm leading-6 text-ink"
        >
          {notice}
        </p>
      ) : null}

      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand font-heading text-sm font-semibold text-white transition hover:bg-brand-dark"
      >
        <UserIcon className="size-4" />
        Masuk
      </button>
    </form>
  );
}
