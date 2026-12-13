"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  UserIcon,
} from "@/components/ui/icons";
import { navigation, siteConfig, type NavItem, type NavLink } from "@/lib/site-config";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isGroupActive(pathname: string, children: NavLink[]) {
  return children.some((child) => isActive(pathname, child.href));
}

function desktopLinkClass(active: boolean) {
  return `border-b-2 pb-1 font-heading text-sm font-medium transition-colors ${
    active
      ? "border-brand font-bold text-brand"
      : "border-transparent text-muted hover:text-brand"
  }`;
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Navigasi utama" className="hidden xl:flex xl:items-center xl:gap-8">
      {navigation.map((item) =>
        item.children ? (
          <div key={item.label} className="group relative">
            <button
              type="button"
              className={`flex items-center gap-1 ${desktopLinkClass(
                isGroupActive(pathname, item.children),
              )}`}
            >
              {item.label}
              <ChevronDownIcon className="size-3" />
            </button>
            <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="min-w-48 rounded-lg border border-line bg-white p-2 shadow-lg">
                {item.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    aria-current={isActive(pathname, child.href) ? "page" : undefined}
                    className="block rounded-md px-3 py-2 font-heading text-sm font-medium text-muted hover:bg-surface hover:text-brand"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            className={desktopLinkClass(isActive(pathname, item.href))}
          >
            {item.label}
          </Link>
        ),
      )}
    </nav>
  );
}

function MobileMenu({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  const renderLink = (link: NavLink, nested: boolean) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={onNavigate}
      aria-current={isActive(pathname, link.href) ? "page" : undefined}
      className={`block rounded-lg px-3 py-3 font-heading text-base font-medium ${
        nested ? "pl-6" : ""
      } ${
        isActive(pathname, link.href)
          ? "bg-surface font-bold text-brand"
          : "text-muted hover:bg-surface hover:text-brand"
      }`}
    >
      {link.label}
    </Link>
  );

  return (
    <div
      id="mobile-menu"
      className="border-t border-line bg-white px-5 pb-6 pt-3 xl:hidden"
    >
      <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
        {navigation.map((item: NavItem) =>
          item.children ? (
            <div key={item.label} className="flex flex-col gap-1">
              <p className="px-3 pt-2 font-heading text-xs font-semibold uppercase tracking-[0.6px] text-brand">
                {item.label}
              </p>
              {item.children.map((child) => renderLink(child, true))}
            </div>
          ) : (
            renderLink({ label: item.label, href: item.href }, false)
          ),
        )}
      </nav>
      <Link
        href="/masuk"
        onClick={onNavigate}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-white transition hover:bg-brand-dark"
      >
        <UserIcon className="size-3" />
        Masuk
      </Link>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/images/Logo%20Resmi%20NU%20Care%20-%20LAZISNU%20Pati%20(Header).png"
            alt="Logo NU Care-LAZISNU Kabupaten Pati"
            width={536}
            height={536}
            priority
            className="size-14 shrink-0 object-contain xl:-my-7 xl:size-[134px]"
          />
          <div className="hidden sm:block">
            <p className="font-sans text-lg font-bold leading-tight text-brand-dark xl:text-xl">
              {siteConfig.brandName}
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.6px] text-brand">
              {siteConfig.headerSubtitle}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <DesktopNav pathname={pathname} />

          <Link
            href="/masuk"
            aria-current={isActive(pathname, "/masuk") ? "page" : undefined}
            className="hidden h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-white transition hover:bg-brand-dark xl:inline-flex"
          >
            <UserIcon className="size-3" />
            Masuk
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-11 items-center justify-center rounded-lg border border-line text-brand-dark xl:hidden"
          >
            {menuOpen ? (
              <CloseIcon className="size-5" />
            ) : (
              <MenuIcon className="size-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? <MobileMenu pathname={pathname} onNavigate={() => setMenuOpen(false)} /> : null}
    </header>
  );
}
