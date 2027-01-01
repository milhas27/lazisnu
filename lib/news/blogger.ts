
import { XMLParser } from "fast-xml-parser";
import sanitizeHtml from "sanitize-html";

export type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  category: string;
  categories: string[];
  dateLabel: string;
  excerpt: string;
  imageUrl: string | null;
  contentHtml: string;
  sourceUrl: string;
  author: string;
};

const RSS_URL =
  "https://beritalazisnupati.blogspot.com/feeds/posts/default";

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
  link?: unknown;
  guid?: unknown;
  category?: unknown;
  pubDate?: unknown;
  description?: unknown;
  author?: unknown;
  "media:thumbnail"?: unknown;
};

type HtmlElementRange = {
  start: number;
  end: number;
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

function extractPostId(item: RssItem): string {
  const guid = getText(item.guid);
  const match = guid.match(/\.post-(\d+)/);

  return match?.[1] ?? "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createSlug(title: string, id: string): string {
  return `${slugify(title) || "berita"}--${id}`;
}

const PROGRAM_CATEGORIES = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
] as const;

function normalizeCategory(value: string): string {
  return value
    .toLocaleLowerCase("id-ID")
    .replace(/[^a-z0-9]/g, "");
}

function getCategories(value: unknown): string[] {
  const labels = asArray(value)
    .map(getText)
    .map((item) => item.trim())
    .filter(Boolean);

  const uniqueLabels = new Map<string, string>();

  for (const label of labels) {
    const key = normalizeCategory(label);
    if (key && !uniqueLabels.has(key)) {
      uniqueLabels.set(key, label);
    }
  }

  return uniqueLabels.size > 0
    ? Array.from(uniqueLabels.values())
    : ["Berita"];
}

function getCategory(value: unknown): string {
  const labels = getCategories(value);

  // Dahulukan label program agar label umum "Berita" tidak
  // menggantikan kategori program pada kartu dan hasil filter.
  const matchingProgram = PROGRAM_CATEGORIES.find((program) =>
    labels.some(
      (label) => normalizeCategory(label) === normalizeCategory(program),
    ),
  );

  if (matchingProgram) return matchingProgram;

  const specificLabel = labels.find(
    (label) => normalizeCategory(label) !== "berita",
  );

  const category = specificLabel ?? labels[0] ?? "Berita";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function upgradeImageUrl(url: string): string | null {
  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:") return null;

    return parsed.href
      .replace(/\/s\d+(?:-[a-z])?\//i, "/s1200/")
      .replace(/=s\d+(?:-[a-z])?/i, "=s1200");
  } catch {
    return null;
  }
}

function extractImage(
  html: string,
  item: RssItem,
): string | null {
  const imageTag = html.match(/<img\b[^>]*>/i)?.[0];

  if (imageTag) {
    const src = imageTag.match(
      /\bsrc\s*=\s*["']([^"']+)["']/i,
    )?.[1];

    if (src) {
      const imageIndex = html.indexOf(imageTag);

      const precedingHtml = html.slice(
        Math.max(0, imageIndex - 1500),
        imageIndex,
      );

      const anchors = [
        ...precedingHtml.matchAll(
          /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi,
        ),
      ];

      const originalImage = anchors.at(-1)?.[1];

      if (
        originalImage?.includes(
          "blogger.googleusercontent.com",
        )
      ) {
        const upgraded = upgradeImageUrl(originalImage);

        if (upgraded) return upgraded;
      }

      const upgraded = upgradeImageUrl(src);

      if (upgraded) return upgraded;
    }
  }

  const thumbnail = asArray(
    item["media:thumbnail"],
  )[0];

  if (thumbnail && typeof thumbnail === "object") {
    const url = (
      thumbnail as Record<string, unknown>
    )["@_url"];

    if (typeof url === "string") {
      return upgradeImageUrl(url);
    }
  }

  return null;
}

/**
 * Mencari elemen HTML yang membungkus posisi tertentu.
 * Mendukung elemen bersarang seperti div di dalam div.
 */
function findEnclosingElement(
  html: string,
  tagName: "div" | "figure" | "a",
  targetIndex: number,
  predicate: (openingTag: string) => boolean = () => true,
): HtmlElementRange | null {
  const tagPattern = new RegExp(
    `<\\/?${tagName}\\b[^>]*>`,
    "gi",
  );

  const stack: Array<{
    start: number;
    openingTag: string;
  }> = [];

  let match: RegExpExecArray | null;

  while (
    (match = tagPattern.exec(html)) !== null &&
    match.index < targetIndex
  ) {
    const token = match[0];

    if (/^<\s*\//.test(token)) {
      stack.pop();
    } else if (!/\/\s*>$/.test(token)) {
      stack.push({
        start: match.index,
        openingTag: token,
      });
    }
  }

  const candidate = [...stack]
    .reverse()
    .find((element) => predicate(element.openingTag));

  if (!candidate) return null;

  const closingPattern = new RegExp(
    `<\\/?${tagName}\\b[^>]*>`,
    "gi",
  );

  closingPattern.lastIndex = candidate.start;

  let depth = 0;

  while (
    (match = closingPattern.exec(html)) !== null
  ) {
    const token = match[0];

    if (/^<\s*\//.test(token)) {
      depth--;

      if (depth === 0) {
        return {
          start: candidate.start,
          end: closingPattern.lastIndex,
        };
      }
    } else if (!/\/\s*>$/.test(token)) {
      depth++;
    }
  }

  return null;
}

/**
 * Menghapus gambar pertama dari isi artikel.
 * Prioritas penghapusan:
 * 1. Pembungkus div.separator Blogger.
 * 2. Pembungkus figure.
 * 3. Pembungkus anchor.
 * 4. Tag img pertama saja.
 */
function removeFeaturedImage(html: string): string {
  const imageMatch = /<img\b[^>]*\/?>/i.exec(html);

  if (!imageMatch) return html;

  const imageIndex = imageMatch.index;

  // Blogger biasanya membungkus gambar utama
  // menggunakan div dengan class "separator".
  const separator = findEnclosingElement(
    html,
    "div",
    imageIndex,
    (openingTag) => {
      const classMatch = openingTag.match(
        /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i,
      );

      const classValue =
        classMatch?.[1] ?? classMatch?.[2] ?? "";

      return classValue
        .split(/\s+/)
        .includes("separator");
    },
  );

  if (separator) {
    return (
      html.slice(0, separator.start) +
      html.slice(separator.end)
    );
  }

  // Jika menggunakan figure, hapus figure pertama.
  const figure = findEnclosingElement(
    html,
    "figure",
    imageIndex,
  );

  if (figure) {
    return (
      html.slice(0, figure.start) +
      html.slice(figure.end)
    );
  }

  // Jika gambar dibungkus anchor, hapus anchor tersebut.
  const anchor = findEnclosingElement(
    html,
    "a",
    imageIndex,
  );

  if (anchor) {
    return (
      html.slice(0, anchor.start) +
      html.slice(anchor.end)
    );
  }

  // Fallback: hapus tag gambar pertama saja.
  return (
    html.slice(0, imageMatch.index) +
    html.slice(
      imageMatch.index + imageMatch[0].length,
    )
  );
}

function getPlainText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeArticle(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "figure",
      "figcaption",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
    ],
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
    },
  });
}

function createArticle(
  item: RssItem,
): NewsArticle | null {
  const id = extractPostId(item);
  const title = getText(item.title);
  const sourceUrl = getText(item.link);
  const html = getText(item.description);

  if (!id || !title || !sourceUrl) return null;

  const publishedAt = getText(item.pubDate);
  const date = new Date(publishedAt);

  const dateLabel = Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeZone: "Asia/Jakarta",
      }).format(date);

  const authorText = getText(item.author);
  const authorMatch = authorText.match(/\(([^)]+)\)/);

  // Ambil gambar pertama sebagai gambar utama.
  const imageUrl = extractImage(html, item);

  // Hilangkan gambar utama dari isi artikel.
  const articleHtml = imageUrl
    ? removeFeaturedImage(html)
    : html;

  const plainText = getPlainText(html);

  const excerpt =
    plainText.length > 180
      ? `${plainText.slice(0, 177).trim()}...`
      : plainText;

  return {
    id,
    slug: createSlug(title, id),
    title,
    category: getCategory(item.category),
    categories: getCategories(item.category),
    dateLabel,
    excerpt,
    imageUrl,
    contentHtml: sanitizeArticle(articleHtml),
    sourceUrl,
    author: authorMatch?.[1] ?? "NU CARE-LAZISNU Pati",
  };
}

function extractItems(xml: string): RssItem[] {
  const parsed = parser.parse(xml);

  const rawItems =
    parsed?.rss?.channel?.item ??
    parsed?.rss?.item ??
    parsed?.item;

  return asArray(rawItems) as RssItem[];
}

async function fetchRss(url: string): Promise<RssItem[]> {
  const response = await fetch(url, {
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

export async function getPublishedNews(
  limit = 50,
): Promise<NewsArticle[]> {
  try {
    const safeLimit = Math.max(
      1,
      Math.min(100, Math.floor(limit)),
    );

    const items = await fetchRss(
      `${RSS_URL}?alt=rss&max-results=${safeLimit}`,
    );

    return items
      .map(createArticle)
      .filter(
        (article): article is NewsArticle =>
          article !== null,
      );
  } catch (error) {
    console.error(
      "[Blogger] Gagal mengambil daftar berita:",
      error,
    );

    return [];
  }
}

export async function findNewsArticle(
  slug: string,
): Promise<NewsArticle | null> {
  try {
    const idMatch = slug.match(/--(\d+)$/);

    if (idMatch) {
      const [item] = await fetchRss(
        `${RSS_URL}/${idMatch[1]}?alt=rss`,
      );

      if (item) {
        const article = createArticle(item);

        if (article?.slug === slug) {
          return article;
        }
      }
    }

    // Fallback untuk slug tanpa ID.
    const articles = await getPublishedNews(100);

    return (
      articles.find((article) => article.slug === slug) ??
      null
    );
  } catch (error) {
    console.error(
      "[Blogger] Gagal mengambil detail berita:",
      error,
    );

    return null;
  }
}
