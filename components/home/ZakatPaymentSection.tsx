import { PaymentPanel } from "@/components/zakat/PaymentPanel";
import { ZakatCalculator } from "@/components/zakat/ZakatCalculator";
import { SectionHeading } from "./SectionHeading";

export function ZakatPaymentSection() {
  return (
    <section aria-labelledby="zakat-title" className="bg-surface">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <SectionHeading id="zakat-title" eyebrow="Layanan ZISWAF" title="Kalkulator Zakat & Pembayaran" />

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <ZakatCalculator />
          <PaymentPanel />
        </div>
      </div>
    </section>
  );
}
