"use client";

import { deleteNewsPost, deleteProgram } from "@/lib/supabase/actions";

export function ContentDeleteButton({ id, kind }: { id: string; kind: "news" | "program" }) {
  const action = kind === "news" ? deleteNewsPost : deleteProgram;
  return <form action={action} onSubmit={(event) => { if (!window.confirm("Hapus konten ini?")) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} />
    <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">Hapus</button>
  </form>;
}
