
import type { Metadata } from "next";
import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { NewsSection } from "@/components/home/NewsSection";
import { ProgramSection } from "@/components/home/ProgramSection";
import { QuickActions } from "@/components/home/QuickActions";
import { TransparencySection } from "@/components/home/TransparencySection";
import { ZakatPaymentSection } from "@/components/home/ZakatPaymentSection";
import {
  siteConfig,
  organizationContact,
  socialLinks,
} from "@/lib/site-config";

// Canonical URL halaman utama
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

// Schema identitas organisasi
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.lazisnupati.org/#organization",
  name: siteConfig.name,
  alternateName: siteConfig.brandName,
  url: "https://www.lazisnupati.org",
  description: siteConfig.description,
  telephone: organizationContact.phoneHref.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Gedung PCNU Kab. Pati, Jl. Dr. Susanto No. 4",
    addressLocality: "Pati",
    addressRegion: "Jawa Tengah",
    addressCountry: "ID",
  },
  sameAs: Object.values(socialLinks).filter(
    (url): url is string => Boolean(url),
  ),
};

// Schema identitas website
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.lazisnupati.org/#website",
  name: siteConfig.name,
  alternateName: siteConfig.brandName,
  url: "https://www.lazisnupati.org/",
  publisher: {
    "@id": "https://www.lazisnupati.org/#organization",
  },
};

export default function HomePage() {
  return (
    <>
      {/* Organization Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* WebSite Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c"),
        }}
      />

      <HeroSection />
      <QuickActions />

      <Suspense
        fallback={
          <section className="bg-surface py-14">
            <p className="text-center text-sm text-muted">
              Memuat berita…
            </p>
          </section>
        }
      >
        <NewsSection />
      </Suspense>

      <Suspense
        fallback={
          <section className="bg-brand py-14">
            <p className="text-center text-sm text-white">
              Memuat program…
            </p>
          </section>
        }
      >
        <ProgramSection />
      </Suspense>

      <ZakatPaymentSection />
      <TransparencySection />
    </>
  );
}
