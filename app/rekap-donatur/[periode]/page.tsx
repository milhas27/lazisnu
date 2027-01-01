import type { Metadata } from "next";
import GenericReportDetailPage from "../../laporan/[kategori]/[periode]/page";

type Props = PageProps<"/laporan/rekap-donatur/[periode]">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { periode } = await params;
  return { title: `Rekap Donatur ${periode}` };
}

export default async function DonorRecapDetailPage({ params, searchParams }: Props) {
  const { periode } = await params;
  return <GenericReportDetailPage params={Promise.resolve({ kategori: "rekap-donatur", periode })} searchParams={searchParams} />;
}
