
"use client";

import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  TiktokIcon,
  YoutubeIcon,
} from "@/components/ui/icons";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  navigation,
  organizationContact,
  siteConfig,
  socialLinks,
  type SocialKey,
} from "@/lib/site-config";

const footerLinks = [
  { label: "Beranda", href: "/" },
  ...navigation.flatMap((item) =>
    item.children
      ? item.children
      : [{ label: item.label, href: item.href }]
  ),
];

const socialItems: {
  key: SocialKey;
  label: string;
  ariaLabel?: string;
  Icon: typeof FacebookIcon;
}[] = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  {
    key: "instagram",
    label: "Instagram",
    ariaLabel: "Instagram NU CARE–LAZISNU Kabupaten Pati",
    Icon: InstagramIcon,
  },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon },
  { key: "tiktok", label: "TikTok", Icon: TiktokIcon },
];

const socialClass =
  "flex size-10 items-center justify-center rounded-full bg-brand-icon text-accent transition-colors duration-200";

function ContactValue({
  value,
  href,
}: {
  value: string | null;
  href: string | null;
}) {
  if (!value || !href) {
    return <span className="text-brand-soft/70">Belum tersedia</span>;
  }

  return (
    <a href={href} className="text-brand-soft hover:text-white">
      {value}
    </a>
  );
}

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  const currentYear = new Date().getFullYear();

  const copyrightText = siteConfig.copyright.replace(
    /\b(?:19|20)\d{2}\b/,
    String(currentYear)
  );

  return (
    <footer className="border-t border-brand-edge bg-brand-deep text-white">
      <div className="mx-auto max-w-[1280px] px-5 pt-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr_1fr] lg:gap-8">
          {/* Identitas Organisasi */}
          <section className="space-y-5">
            <div className="flex items-center gap-4">
              <Image
                src="/images/Logo%20Resmi%20NU%20Care%20-%20LAZISNU%20Pati%20(Footer).png"
                alt="Logo NU Care-LAZISNU Kabupaten Pati"
                width={528}
                height={276}
                className="h-[69px] w-auto shrink-0"
              />

              <div className="min-w-0">
                <p className="whitespace-nowrap text-sm font-bold leading-tight min-[400px]:text-base md:text-lg lg:text-base xl:text-xl">
                  {siteConfig.brandName}
                </p>

                <p className="text-xs font-semibold uppercase tracking-[0.6px]">
                  {siteConfig.footerSubtitle}
                </p>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-6 text-brand-soft">
              Lembaga Amil Zakat, Infak, dan Sedekah Nahdlatul Ulama Kabupaten
              Pati yang berkhidmat mengelola dana ZISWAF secara amanah,
              profesional, dan transparan.
            </p>
          </section>

          {/* Menu */}
          <section className="space-y-4">
            <h2 className="border-b border-brand-edge pb-2 text-base font-bold">
              Menu
            </h2>

            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-brand-soft">
              {footerLinks.map((link, index) => (
                <li key={`${link.href}-${link.label}-${index}`}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Media Sosial */}
          <section className="space-y-4">
            <h2 className="border-b border-brand-edge pb-2 text-base font-bold">
              Media Sosial
            </h2>

            <p className="text-sm leading-5 text-brand-soft">
              Ikuti kabar kegiatan dan penyaluran filantropi melalui media
              resmi:
            </p>

            <ul className="flex gap-3">
              {socialItems.map(({ key, label, ariaLabel, Icon }) => {
                const url = socialLinks[key];

                return (
                  <li key={key}>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={ariaLabel ?? `${label} LAZISNU Pati`}
                        className={`${socialClass} hover:bg-brand-edge`}
                      >
                        <Icon className="size-4" />
                      </a>
                    ) : (
                      <span
                        aria-label={`${label} LAZISNU Pati, tautan belum tersedia`}
                        title="Tautan belum tersedia"
                        className={`${socialClass} opacity-60`}
                      >
                        <Icon className="size-4" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Hubungi Kami */}
          <section className="space-y-4">
            <h2 className="border-b border-brand-edge pb-2 text-base font-bold">
              Hubungi Kami
            </h2>

            <ul className="space-y-3 text-sm leading-5 text-brand-soft">
              <li className="flex gap-3">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>{organizationContact.address}</span>
              </li>

              <li className="flex items-center gap-3">
                <MailIcon className="size-4 shrink-0 text-accent" />
                <ContactValue
                  value={organizationContact.email}
                  href={
                    organizationContact.email
                      ? `mailto:${organizationContact.email}`
                      : null
                  }
                />
              </li>

              <li className="flex items-center gap-3">
                <PhoneIcon className="size-4 shrink-0 text-accent" />
                <ContactValue
                  value={organizationContact.phone}
                  href={organizationContact.phoneHref}
                />
              </li>
            </ul>
          </section>
        </div>

        {/* Copyright */}
        <div className="mt-12 border-t border-brand-icon/70 py-6 text-center text-xs text-copyright">
          <span suppressHydrationWarning>{copyrightText}</span>
        </div>
      </div>
    </footer>
  );
}
