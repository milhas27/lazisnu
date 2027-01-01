import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type JsonSetting = Record<string, unknown>;

export async function getSiteSetting(key: "profile" | "contact" | "zakat"): Promise<JsonSetting | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
    if (error || !data || !data.value || typeof data.value !== "object" || Array.isArray(data.value)) return null;
    return data.value as JsonSetting;
  } catch { return null; }
}
