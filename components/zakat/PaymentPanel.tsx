
import { paymentChannels } from "@/lib/site-config";
import { CopyButton } from "./CopyButton";

const PLACEHOLDER = "Informasi pembayaran resmi belum tersedia";

export function PaymentPanel() {
  return (
    <aside
      aria-labelledby="payment-title"
      className="payment-panel overflow-hidden rounded-3xl border border-line bg-white shadow-sm"
    >
      <style>{`
        .payment-channel-card {
          transition:
            transform 220ms ease,
            border-color 220ms ease,
            background-color 220ms ease,
            box-shadow 220ms ease;
        }

        .payment-channel-card:hover {
          transform: translateY(-2px);
          border-color: rgba(0, 90, 46, .28);
          box-shadow: 0 8px 20px rgba(0, 75, 36, .045);
        }

        .payment-copy-area {
          transition: background-color 200ms ease;
        }

        @media (prefers-reduced-motion: reduce) {
          .payment-channel-card,
          .payment-copy-area {
            transition: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="border-b border-line bg-gradient-to-br from-brand-dark via-brand to-emerald-700 px-5 py-6 text-white sm:px-7 sm:py-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">
          Layanan ZISWAF
        </p>

        <h3
          id="payment-title"
          className="mt-1 font-heading text-xl font-extrabold sm:text-2xl"
        >
          Informasi Pembayaran
        </h3>

        <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
          Salurkan zakat, infak, dan sedekah melalui kanal pembayaran resmi
          NU CARE-LAZISNU Kabupaten Pati.
        </p>
      </div>

      {/* Payment content */}
      <div className="p-4 sm:p-6 md:p-7">
        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
                Kanal Pembayaran
              </p>

              <h4 className="mt-1 font-heading text-base font-bold text-ink">
                Rekening & QRIS
              </h4>
            </div>

            <span className="text-xs text-muted">
              {paymentChannels.length} kanal tersedia
            </span>
          </div>

          <ul className="mt-4 flex flex-col gap-3">
            {paymentChannels.map((channel) => (
              <li
                key={channel.label}
                className="payment-channel-card rounded-2xl border border-line bg-white p-4 sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    {channel.kind === "bank" ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="size-5"
                      >
                        <path
                          d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18M12 3 2 8h20L12 3Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="size-5"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <path d="M14 14h3v3h-3zm4 4h3v3h-3zm0-4h3" />
                      </svg>
                    )}
                  </span>

                  <p className="font-heading text-sm font-bold text-brand-dark">
                    {channel.label}
                  </p>
                </div>

                {channel.kind === "bank" ? (
                  <div className="payment-copy-area mt-4 rounded-xl border border-line bg-surface p-3 sm:p-4">
                    {channel.accountNumber ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                            Nomor Rekening
                          </p>

                          <p className="mt-1 break-all font-mono text-base font-bold text-ink sm:text-lg">
                            {channel.accountNumber}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            a.n. {channel.accountName ?? "belum tersedia"}
                          </p>
                        </div>

                        <CopyButton value={channel.accountNumber} />
                      </div>
                    ) : (
                      <p className="text-sm leading-6 text-muted">
                        {PLACEHOLDER}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-line bg-surface p-4">
                    <p className="text-sm leading-6 text-muted">
                      {PLACEHOLDER}
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs leading-5 text-muted">
            Pastikan nama penerima dan nomor rekening sesuai dengan informasi
            resmi NU CARE-LAZISNU Kabupaten Pati sebelum melakukan transfer.
          </p>
        </div>
      </div>
    </aside>
  );
}
