import { connection } from "next/server";
import { XMLParser } from "fast-xml-parser";

export const PROGRAM_LABELS = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
] as const;

export const PROGRAM_TARGET = 20;

const RSS_URL =
  "https://beritalazisnupati.blogspot.com/feeds/posts/default";

const PAGE_SIZE = 100;
const TIME_ZONE = "Asia/Jakarta";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseTagValue: false,
  trimValues: true,
  processEntities: true,
});

type RssItem = {
  title?: unknown;
  guid?: unknown;
  category?: unknown;
  pubDate?: unknown;
};

type ProgramLabel = (typeof PROGRAM_LABELS)[number];

export type ProgramProgressItem = {
  title: ProgramLabel;
  publishedCount: number;
  target: number;
  percentage: number;
};

type ProgramProgressResult = {
  year: number;
  available: boolean;
  items: ProgramProgressItem[];
};

function asArray<T>(
  value: T | T[] | undefined | null,
): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function getText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (
    value &&
    typeof value === "object" &&
    "#text" in value
  ) {
    return String(
      (value as { "#text": unknown })["#text"] ?? "",
    );
  }

  return "";
}

function normalizeLabel(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("id-ID");
}

function getLabels(value: unknown): string[] {
  const labels = asArray(value)
    .map(getText)
    .map((label) => label.trim().replace(/\s+/g, " "))
    .filter(Boolean);

  return Array.from(
    new Map(
      labels.map((label) => [normalizeLabel(label), label]),
    ).values(),
  );
}

function getJakartaYear(value: unknown): number | null {
  const date = new Date(getText(value));

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return Number(
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      timeZone: TIME_ZONE,
    }).format(date),
  );
}

function getCurrentJakartaYear(): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      timeZone: TIME_ZONE,
    }).format(new Date()),
  );
}

function extractItems(xml: string): RssItem[] {
  const parsed = parser.parse(xml);

  const rawItems =
    parsed?.rss?.channel?.item ??
    parsed?.rss?.item ??
    parsed?.item;

  return asArray(rawItems) as RssItem[];
}

/**
 * Mengambil satu halaman berita Blogger
 * berdasarkan rentang tahun publikasi.
 */
async function fetchRssPage(
  year: number,
  startIndex: number,
): Promise<RssItem[]> {
  const url = new URL(RSS_URL);

  url.searchParams.set("alt", "rss");
  url.searchParams.set("max-results", String(PAGE_SIZE));
  url.searchParams.set("start-index", String(startIndex));

  url.searchParams.set(
    "published-min",
    `${year}-01-01T00:00:00+07:00`,
  );

  url.searchParams.set(
    "published-max",
    `${year}-12-31T23:59:59+07:00`,
  );

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/rss+xml, application/xml",
    },
    next: {
      revalidate: 300,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Blogger RSS error: ${response.status}`,
    );
  }

  const xml = await response.text();

  return extractItems(xml);
}

function createEmptyProgress(
  year: number,
  available: boolean,
): ProgramProgressResult {
  return {
    year,
    available,
    items: PROGRAM_LABELS.map((title) => ({
      title,
      publishedCount: 0,
      target: PROGRAM_TARGET,
      percentage: 0,
    })),
  };
}

/**
 * Menghitung progres publikasi lima program unggulan.
 * Hanya berita yang diterbitkan pada tahun berjalan
 * dan memiliki label program yang sesuai yang dihitung.
 */
export async function getProgramProgress(): Promise<ProgramProgressResult> {
  await connection();

  const year = getCurrentJakartaYear();

  const counts = new Map<ProgramLabel, number>(
    PROGRAM_LABELS.map((label) => [label, 0]),
  );

  const seenPosts = new Set<string>();

  try {
    let startIndex = 1;

    while (true) {
      const items = await fetchRssPage(year, startIndex);

      if (items.length === 0) {
        break;
      }

      let newPosts = 0;

      for (const item of items) {
        const identity =
          getText(item.guid) ||
          `${getText(item.title)}-${getText(item.pubDate)}`;

        if (seenPosts.has(identity)) {
          continue;
        }

        seenPosts.add(identity);
        newPosts++;

        // Pastikan tanggal publikasi masuk tahun berjalan.
        if (getJakartaYear(item.pubDate) !== year) {
          continue;
        }

        const labels = getLabels(item.category);
        const normalizedLabels = labels.map(normalizeLabel);

        for (const program of PROGRAM_LABELS) {
          const hasProgramLabel = normalizedLabels.includes(
            normalizeLabel(program),
          );

          if (hasProgramLabel) {
            counts.set(
              program,
              (counts.get(program) ?? 0) + 1,
            );
          }
        }
      }

      // Berhenti jika halaman terakhir telah tercapai.
      if (
        items.length < PAGE_SIZE ||
        newPosts === 0
      ) {
        break;
      }

      startIndex += items.length;
    }

    const progressItems = PROGRAM_LABELS.map((title) => {
      const publishedCount = counts.get(title) ?? 0;

      const percentage = Math.min(
        100,
        Math.round(
          (publishedCount / PROGRAM_TARGET) * 100,
        ),
      );

      return {
        title,
        publishedCount,
        target: PROGRAM_TARGET,
        percentage,
      };
    });

    return {
      year,
      available: true,
      items: progressItems,
    };
  } catch (error) {
    console.error(
      "[Blogger] Gagal mengambil progres program:",
      error,
    );

    return createEmptyProgress(year, false);
  }
}