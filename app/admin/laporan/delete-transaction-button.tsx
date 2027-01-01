"use client";

import { deleteTransaction } from "@/lib/supabase/actions";

export function DeleteTransactionButton({ id, reportId, bookId }: { id: string; reportId: string; bookId: string }) {
  return (
    <form action={deleteTransaction} onSubmit={(event) => {
      if (!window.confirm("Hapus transaksi ini? Perubahan saldo akan diperiksa oleh database.")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="report_id" value={reportId} />
      <input type="hidden" name="book_id" value={bookId} />
      <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">Hapus</button>
    </form>
  );
}
