"use client";

import { deleteReportBook } from "@/lib/supabase/actions";

export function DeleteBookButton({ id, reportId }: { id: string; reportId: string }) {
  return <form action={deleteReportBook} onSubmit={(event) => {
    if (!window.confirm("Hapus buku ini? Database akan menolak jika buku masih memiliki transaksi atau menjadi saldo awal buku lain.")) event.preventDefault();
  }}>
    <input type="hidden" name="id" value={id} /><input type="hidden" name="report_id" value={reportId} />
    <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">Hapus buku</button>
  </form>;
}
