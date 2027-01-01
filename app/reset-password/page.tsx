
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();

      const { data: sessionData } = await supabase.auth.getSession();

      if (!sessionData.session) {
        setError("Sesi reset password tidak ditemukan atau sudah kedaluwarsa. Silakan minta tautan reset baru.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      await supabase.auth.signOut();

      setMessage("Password berhasil diperbarui. Anda akan diarahkan ke halaman Masuk.");

      setTimeout(() => {
        router.replace("/masuk");
      }, 2000);
    } catch {
      setError("Terjadi kesalahan. Silakan coba kembali.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold text-brand-dark">
          Buat Password Baru
        </h1>
        <p className="text-sm leading-6 text-muted">
          Masukkan password baru untuk akun Admin Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="new-password"
            className="block font-heading text-sm font-semibold text-brand-dark"
          >
            Password Baru
          </label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            className="h-12 w-full rounded-lg border border-line bg-white px-4 text-base text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="confirm-password"
            className="block font-heading text-sm font-semibold text-brand-dark"
          >
            Konfirmasi Password Baru
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            className="h-12 w-full rounded-lg border border-line bg-white px-4 text-base text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="text-sm text-green-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-lg bg-brand px-5 font-heading font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Memproses..." : "Simpan Password Baru"}
        </button>
      </form>

      <Link
        href="/masuk"
        className="block text-center text-sm font-medium text-brand hover:underline"
      >
        Kembali ke halaman Masuk
      </Link>
    </div>
  );
}
