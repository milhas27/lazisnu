import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { NewsSection } from "@/components/home/NewsSection";
import { ProgramSection } from "@/components/home/ProgramSection";
import { QuickActions } from "@/components/home/QuickActions";
import { TransparencySection } from "@/components/home/TransparencySection";
import { ZakatPaymentSection } from "@/components/home/ZakatPaymentSection";

export default function HomePage() {
  return <>
    <HeroSection />
    <QuickActions />
    <Suspense fallback={<section className="bg-surface py-14"><p className="text-center text-sm text-muted">Memuat berita…</p></section>}><NewsSection /></Suspense>
    <Suspense fallback={<section className="bg-brand py-14"><p className="text-center text-sm text-white">Memuat program…</p></section>}><ProgramSection /></Suspense>
    <ZakatPaymentSection />
    <TransparencySection />
  </>;
}
