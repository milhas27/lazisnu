
import type { MetadataRoute } from "next";
import { getPublishedNews } from "@/lib/news/data";

const BASE_URL = "https://www.lazisnupati.org";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticPages = [
    "",
    "/tentang",
    "/program",
    "/berita",
    "/layanan-ziswaf",
    "/zakat",
    "/laporan",
    "/laporan/donasi-bencana",
    "/laporan/jual-beli-kaleng",
    "/laporan/koin-mwc",
    "/laporan/rekap-donatur",
    "/transparansi",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  const news = await getPublishedNews(100);

  const newsEntries: MetadataRoute.Sitemap = news.map((article) => ({
    url: `${BASE_URL}/berita/${article.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...newsEntries];
}
