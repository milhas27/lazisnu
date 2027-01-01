const monthLabels = [
  "Januari", "Februari", "Maret", "April",
  "Mei", "Juni", "Juli", "Agustus",
  "September", "Oktober", "November", "Desember"
];

export function reportPeriodLabel(month: number, year: number) {
  return `${monthLabels[month - 1] ?? `Bulan ${month}`} ${year}`;
}

export function reportPeriodKey(month: number, year: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function dateMatchesReportMonth(date: string, month: number, year: number) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime())
    && parsed.getUTCMonth() + 1 === month
    && parsed.getUTCFullYear() === year;
}

export function compareReportPeriods(
  a: { period_month: number; period_year: number },
  b: { period_month: number; period_year: number }
) {
  return a.period_year * 12 + a.period_month
    - (b.period_year * 12 + b.period_month);
}
