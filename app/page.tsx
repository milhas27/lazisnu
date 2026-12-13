import { HeroSection } from "@/components/home/HeroSection";
import { NewsSection } from "@/components/home/NewsSection";
import { ProgramSection } from "@/components/home/ProgramSection";
import { QuickActions } from "@/components/home/QuickActions";
import { TransparencySection } from "@/components/home/TransparencySection";
import { ZakatPaymentSection } from "@/components/home/ZakatPaymentSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <QuickActions />
      <NewsSection />
      <ProgramSection />
      <ZakatPaymentSection />
      <TransparencySection />
    </>
  );
}
