import type { Metadata } from "next";
import GenericReportDetailPage from "../../laporan/[kategori]/[periode]/page";

type Props = PageProps<"/laporan/jual-beli-kaleng/[periode]">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { periode } = await params;
  return { title: `Laporan Jual Beli Kaleng ${periode}` };
}

export default async function CanSalesDetailPage({ params, searchParams }: Props) {
  const { periode } = await params;
  return <GenericReportDetailPage params={Promise.resolve({ kategori: "jual-beli-kaleng", periode })} searchParams={searchParams} />;
}
