"use client";

import { deleteReport } from "@/lib/supabase/actions";

export function DeleteReportButton({ id }: { id: string }) {
  return (
    <form action={deleteReport} onSubmit={(event) => {
      if (!window.confirm("Hapus laporan ini? Laporan yang sudah memiliki buku atau data terkait tidak dapat dihapus.")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-50">Hapus</button>
    </form>
  );
}
