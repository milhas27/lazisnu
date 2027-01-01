import type { CategoryId } from "./data";

// Stable report_categories IDs from the connected LAZISNU Pati Supabase project.
export const reportCategoryDatabaseIds: Record<CategoryId, string> = {
  ziswaf: "1b7ac156-faf1-4127-9eac-740adc8dab87",
  "donasi-bencana": "58db17ef-3228-4cbc-8be2-e22fa140b8df",
  "jual-beli-kaleng": "658819b1-2f58-480d-9478-8ad96f880ec5",
  "rekap-donatur": "d0f846c5-9bef-4d25-9213-f10bb51655de",
  "koin-mwc": "e22c529f-4e8e-4338-8ef9-4c711b6fca5e",
};

export function reportCategorySlugFromDatabaseId(databaseId: string): CategoryId | null {
  const match = Object.entries(reportCategoryDatabaseIds).find(([, id]) => id === databaseId);
  return (match?.[0] as CategoryId | undefined) ?? null;
}
