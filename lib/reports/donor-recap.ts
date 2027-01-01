import "server-only";

export type DonorType = "individu" | "lembaga";

export type CategoryAggregate = {
  categoryId: string;
  categoryLabel: string;
  donorCount: number;
  transactionCount: number;
  contribution: number;
};

export type DonorPublicRow = {
  displayName: string;
  donorType: DonorType;
  transactionCount: number;
  totalContribution: number;
  categoryId: string;
  categoryLabel: string;
  donorCount: number;
  lastDonationPeriod: string;
};

export type DonorPeriodAggregate = {
  periodId: string;
  label: string;
  totalDonors: number;
  individualDonors: number;
  organizationDonors: number;
  totalContribution: number;
  newDonors: number;
  activeDonors: number;
  transactionCount: number;
  categories: CategoryAggregate[];
  rows: DonorPublicRow[];
};

export type DonorRecapDataset = {
  periods: DonorPeriodAggregate[];
  monthlyTrend: { periodId: string; label: string; year: number; categories: CategoryAggregate[] }[];
};

// Public donor recap stays empty until an approved, privacy-safe Supabase query is connected.
export function getDonorRecapDataset(): DonorRecapDataset {
  return { periods: [], monthlyTrend: [] };
}
