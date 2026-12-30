export type SummaryMetric = {
  id: string;
  label: string;
  value: string | null;
};

export type AsnafCategory = {
  id: string;
  name: string;
  percentage: number | null;
};

export type DistributionRecord = {
  id: string;
  date: string;
  program: string;
  beneficiary: string;
  amount: string;
};

export type AuditItem = {
  id: string;
  label: string;
  status: string | null;
};

export const summaryMetrics: SummaryMetric[] = [
  { id: "total-tersalurkan", label: "Total dana tersalurkan", value: null },
  { id: "muzakki-donatur", label: "Jumlah muzakki/donatur", value: null },
  { id: "penerima-manfaat", label: "Jumlah penerima manfaat", value: null },
];

export const asnafCategories: AsnafCategory[] = [
  { id: "fakir", name: "Fakir", percentage: null },
  { id: "miskin", name: "Miskin", percentage: null },
  { id: "amil", name: "Amil", percentage: null },
  { id: "muallaf", name: "Muallaf", percentage: null },
  { id: "riqab", name: "Riqab", percentage: null },
  { id: "gharimin", name: "Gharimin", percentage: null },
  { id: "fisabilillah", name: "Fisabilillah", percentage: null },
  { id: "ibnu-sabil", name: "Ibnu Sabil", percentage: null },
];

export const distributionHistory: DistributionRecord[] = [];

export type ProgramDistribution = {
  id: string;
  program: string;
  amount: string;
  share: string;
};

export const programDistributionSimulation: ProgramDistribution[] = [
  { id: "cerdas", program: "NU Care Cerdas", amount: "Rp2.750.000", share: "30%" },
  { id: "berdaya", program: "NU Care Berdaya", amount: "Rp2.000.000", share: "22%" },
  { id: "sehat", program: "NU Care Sehat", amount: "Rp1.908.500", share: "21%" },
  { id: "damai", program: "NU Care Damai", amount: "Rp1.500.000", share: "16%" },
  { id: "hijau", program: "NU Care Hijau", amount: "Rp1.000.000", share: "11%" },
];

export const auditItems: AuditItem[] = [
  { id: "laporan-keuangan", label: "Laporan keuangan", status: null },
  { id: "laporan-kegiatan", label: "Laporan kegiatan", status: null },
  { id: "status-audit", label: "Status audit", status: null },
];
