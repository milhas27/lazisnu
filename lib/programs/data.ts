export type Program = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  imageUrl: string | null;
};

export async function getPublishedPrograms(limit = 50): Promise<Program[]> {
  try {
    const { createSupabaseServerClient } = await import("@/lib/supabase/server");
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("site_programs")
      .select("slug, title, summary, body, image_url")
      .eq("status", "published").order("sort_order", { ascending: true }).limit(limit);
    if (error) return [];
    return (data ?? []).map((row) => ({ slug: row.slug, title: row.title, summary: row.summary, body: row.body, imageUrl: row.image_url }));
  } catch { return []; }
}
