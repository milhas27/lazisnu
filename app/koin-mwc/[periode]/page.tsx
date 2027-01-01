import type { Metadata } from "next";
import GenericReportDetailPage from "../../laporan/[kategori]/[periode]/page";

type Props = PageProps<"/laporan/koin-mwc/[periode]">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { periode } = await params;
  return { title: `Laporan Koin MWC ${periode}` };
}

export default async function KoinMwcDetailPage({ params, searchParams }: Props) {
  const { periode } = await params;
  return <GenericReportDetailPage params={Promise.resolve({ kategori: "koin-mwc", periode })} searchParams={searchParams} />;
}
