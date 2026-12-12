import { paymentChannels } from "@/lib/site-config";
import { CopyButton } from "./CopyButton";

const PLACEHOLDER = "Informasi pembayaran resmi belum tersedia";

export function PaymentPanel() {
  return (
    <aside
      aria-labelledby="payment-title"
      className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8"
    >
      <h3 id="payment-title" className="font-heading text-xl font-bold text-ink">
        Informasi Pembayaran
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted">
        Transfer hanya ke rekening resmi LAZISNU. Rekening dan QRIS resmi akan ditampilkan di sini setelah tersedia.
      </p>

      <ul className="mt-6 flex flex-col gap-4">
        {paymentChannels.map((channel) => (
          <li key={channel.label} className="rounded-xl border border-line bg-surface p-4">
            <p className="font-heading text-sm font-bold text-ink">{channel.label}</p>

            {channel.kind === "bank" ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {channel.accountNumber ? (
                  <div className="min-w-0">
                    <p className="break-all font-mono text-base font-semibold text-ink">
                      {channel.accountNumber}
                    </p>
                    <p className="text-xs text-muted">
                      a.n. {channel.accountName ?? "belum tersedia"}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted">{PLACEHOLDER}</p>
                )}
                <CopyButton value={channel.accountNumber} />
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">{PLACEHOLDER}</p>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
