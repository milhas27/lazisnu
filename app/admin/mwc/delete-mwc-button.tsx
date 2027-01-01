"use client";

import { deleteMwcRecord } from "@/lib/supabase/actions";

export function DeleteMwcButton({ id }: { id: string }) {
  return (
    <form action={deleteMwcRecord} onSubmit={(event) => {
      if (!window.confirm("Hapus ringkasan MWC ini? Baris yang dipakai sebagai saldo awal periode berikutnya akan ditolak database.")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">Hapus</button>
    </form>
  );
}
