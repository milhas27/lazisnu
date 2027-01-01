import { connection } from "next/server";
import { XMLParser } from "fast-xml-parser";

const BLOGGER_RSS_URL =
  "https://beritalazisnupati.blogspot.com/feeds/posts/default";

export const PROGRAM_PUBLICATION_TARGET = 20;

const PROGRAM_LABELS = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
] as const;

type BloggerFeedItem = {
  guid?: unknown;
  link?: unknown;
  category?: unknown;
  pubDate?: unknown;
};

export type ProgramPublicationProgress = {
  count: number;
  target: number;
  percentage: number | null;
  year: number;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseTagValue: false,
  trimValues: true,
  processEntities: true,
});

function asArray<T>(value: T | T[] | null | undefined): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function getText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }

  if (value && typeof value === "object" && "#text" in value) {
    return String((value as { "#text": unknown })["#text"] ?? "").trim();
  }

  return "";
}

function normalizeLabel(value: string): string {
  return value.trim().toLocaleLowerCase("id-ID");
}

function getJakartaYear(value: Date): number | null {
  if (Number.isNaN(value.getTime())) return null;

  const year = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(value);

  const parsedYear = Number(year);
  return Number.isFinite(parsedYear) ? parsedYear : null;
}

function getUniquePostId(item: BloggerFeedItem): string {
  const guid = getText(item.guid);
  const postId = guid.match(/\.post-(\d+)/)?.[1];
  return postId ?? getText(item.link);
}

async function getLabelFeedItems(label: string): Promise<BloggerFeedItem[]> {
  const url = `${BLOGGER_RSS_URL}/-/${encodeURIComponent(label)}?alt=rss&max-results=100`;
  const response = await fetch(url, {
    headers: { Accept: "application/rss+xml, application/xml" },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Blogger RSS error (${label}): ${response.status}`);
  }

  const parsed = parser.parse(await response.text());
  const rawItems =
    parsed?.rss?.channel?.item ??
    parsed?.rss?.item ??
    parsed?.item;

  return asArray(rawItems) as BloggerFeedItem[];
}

/**
 * Progress dihitung dari artikel Blogger pada tahun berjalan di Asia/Jakarta.
 * Artikel wajib memiliki label "Berita" dan label pilar yang sesuai.
 * Satu pilar memiliki target 20 publikasi per tahun.
 */
export async function getProgramPublicationProgress(): Promise<
  Record<string, ProgramPublicationProgress>
> {
  // Tahun berjalan harus dihitung saat request, bukan saat prerender/build.
  await connection();
  const currentYear = getJakartaYear(new Date()) ?? new Date().getUTCFullYear();
  const mandatoryNewsLabel = normalizeLabel("Berita");

  const entries = await Promise.all(
    PROGRAM_LABELS.map(async (programLabel) => {
      try {
        const items = await getLabelFeedItems(programLabel);
        const uniquePosts = new Set<string>();
        const expectedProgramLabel = normalizeLabel(programLabel);

        for (const item of items) {
          const publishedAt = new Date(getText(item.pubDate));
          if (getJakartaYear(publishedAt) !== currentYear) continue;

          const labels = asArray(item.category)
            .map(getText)
            .filter(Boolean)
            .map(normalizeLabel);

          if (
            !labels.includes(mandatoryNewsLabel) ||
            !labels.includes(expectedProgramLabel)
          ) {
            continue;
          }

          const postId = getUniquePostId(item);
          if (postId) uniquePosts.add(postId);
        }

        const count = uniquePosts.size;
        return [programLabel, {
          count,
          target: PROGRAM_PUBLICATION_TARGET,
          percentage: Math.min(
            100,
            Math.round((count / PROGRAM_PUBLICATION_TARGET) * 100),
          ),
          year: currentYear,
        }] as const;
      } catch (error) {
        console.error(`[ProgramProgress] Gagal memuat ${programLabel}:`, error);
        return [programLabel, {
          count: 0,
          target: PROGRAM_PUBLICATION_TARGET,
          percentage: null,
          year: currentYear,
        }] as const;
      }
    }),
  );

  return Object.fromEntries(entries);
}
