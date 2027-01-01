"use client";

import { deleteAllocation } from "@/lib/supabase/actions";

export function DeleteAllocationButton({ id, reportId }: { id: string; reportId: string }) {
  return (
    <form action={deleteAllocation} onSubmit={(event) => {
      if (!window.confirm("Hapus catatan alokasi ini?")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="report_id" value={reportId} />
      <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">Hapus</button>
    </form>
  );
}
