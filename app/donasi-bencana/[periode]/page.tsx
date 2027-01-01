import type { Metadata } from "next";
import GenericReportDetailPage from "../../laporan/[kategori]/[periode]/page";

type Props = PageProps<"/laporan/donasi-bencana/[periode]">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { periode } = await params;
  return { title: `Laporan Donasi Bencana ${periode}` };
}

export default async function DonasiBencanaDetailPage({ params, searchParams }: Props) {
  const { periode } = await params;
  return <GenericReportDetailPage params={Promise.resolve({ kategori: "donasi-bencana", periode })} searchParams={searchParams} />;
}
