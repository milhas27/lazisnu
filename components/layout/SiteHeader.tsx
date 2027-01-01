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
  return [
    "relative inline-flex items-center pb-2 font-heading text-sm font-semibold",
    "after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:rounded-full after:bg-brand",
    "after:transition-transform after:duration-300 after:ease-out",
    active
      ? "text-brand after:scale-x-100"
      : "text-muted after:scale-x-0 hover:text-brand hover:after:scale-x-100",
  ].join(" ");
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="hidden items-center gap-7 xl:flex"
    >
      {navigation.map((item) =>
        item.children ? (
          <div key={item.label} className="group/nav relative">
            <button
              type="button"
              className={`${desktopLinkClass(
                isGroupActive(pathname, item.children),
              )} gap-1.5`}
              aria-haspopup="true"
            >
              {item.label}
              <ChevronDownIcon className="size-3 transition-transform duration-300 ease-out group-hover/nav:rotate-180 group-focus-within/nav:rotate-180" />
            </button>

            <div className="invisible pointer-events-none absolute left-0 top-full z-30 w-60 translate-y-2 pt-3 opacity-0 transition-[opacity,transform,visibility] duration-300 ease-out group-hover/nav:visible group-hover/nav:pointer-events-auto group-hover/nav:translate-y-0 group-hover/nav:opacity-100 group-focus-within/nav:visible group-focus-within/nav:pointer-events-auto group-focus-within/nav:translate-y-0 group-focus-within/nav:opacity-100">
              <div className="rounded-2xl border border-brand/10 bg-white p-2 shadow-[0_18px_45px_-24px_rgba(0,48,25,0.38)] ring-1 ring-black/[0.02]">
                {item.children.map((child) => {
                  const active = isActive(pathname, child.href);
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-3 font-heading text-sm font-medium transition-[background-color,color,transform] duration-200 ease-out hover:translate-x-1 hover:bg-brand/[0.06] hover:text-brand ${
                        active ? "bg-brand/[0.07] font-bold text-brand" : "text-muted"
                      }`}
                    >
                      <span>{child.label}</span>
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full bg-brand transition-opacity duration-200 ${
                          active ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    </Link>
                  );
                })}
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

function LoginLink({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link
      href="/masuk"
      className={[
        "group relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden",
        "rounded-xl bg-brand font-heading text-sm font-semibold text-white",
        "shadow-[0_7px_18px_-9px_rgba(0,90,46,0.65)]",
        "transition-[transform,box-shadow] duration-300 ease-out",
        "hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(0,90,46,0.58)]",
        "active:translate-y-0 active:shadow-[0_5px_12px_-8px_rgba(0,90,46,0.55)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2",
        mobile ? "mt-4 h-12 w-full" : "hidden h-11 px-5 xl:inline-flex",
      ].join(" ")}
      aria-current={isActive(usePathname(), "/masuk") ? "page" : undefined}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-xl"
      >
        <span className="absolute -inset-y-4 -left-1/2 w-1/3 -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[470%]" />
      </span>
      <span className="flex size-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 ease-out group-hover:rotate-[-8deg] group-hover:scale-110">
        <UserIcon className="size-3.5" />
      </span>
      <span>Masuk</span>
      <span
        aria-hidden="true"
        className="ml-0.5 h-1.5 w-1.5 rounded-full bg-white/65 transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function MobileMenu({
  pathname,
  onNavigate,
  open,
}: {
  pathname: string;
  onNavigate: () => void;
  open: boolean;
}) {
  const renderLink = (link: NavLink, nested: boolean) => {
    const active = isActive(pathname, link.href);
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`relative block rounded-xl px-3.5 py-3 font-heading text-base font-medium transition-[background-color,color,transform] duration-200 ease-out hover:translate-x-1 hover:bg-brand/[0.06] hover:text-brand ${
          nested ? "pl-7" : ""
        } ${active ? "bg-brand/[0.07] font-bold text-brand" : "text-muted"}`}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <div
      id="mobile-menu"
      aria-hidden={!open}
      inert={!open}
      data-state={open ? "open" : "closed"}
      className={`grid border-t border-brand/10 bg-white px-5 transition-[grid-template-rows,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] xl:hidden ${
        open
          ? "grid-rows-[1fr] translate-y-0 py-3 opacity-100"
          : "pointer-events-none grid-rows-[0fr] -translate-y-2 py-0 opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
          {navigation.map((item: NavItem) =>
            item.children ? (
              <div key={item.label} className="flex flex-col gap-1 pb-1">
                <p className="px-3.5 pt-3 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-brand/75">
                  {item.label}
                </p>
                {item.children.map((child) => renderLink(child, true))}
              </div>
            ) : (
              renderLink({ label: item.label, href: item.href }, false)
            ),
          )}
        </nav>
        <LoginLink mobile />
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-brand/10 bg-white/90 shadow-[0_8px_30px_-26px_rgba(0,48,25,0.55)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-6 px-5 md:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 rounded-lg outline-none transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-4"
        >
          <Image
            src="/images/Logo%20Resmi%20NU%20Care%20-%20LAZISNU%20Pati%20(Header).png"
            alt="Logo NU Care-LAZISNU Kabupaten Pati"
            width={536}
            height={536}
            priority
            className="size-14 shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.035] xl:-my-7 xl:size-[134px]"
          />
          <div className="hidden sm:block">
            <p className="font-sans text-lg font-bold leading-tight text-brand-dark transition-colors duration-300 group-hover:text-brand xl:text-xl">
              {siteConfig.brandName}
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.6px] text-brand/80">
              {siteConfig.headerSubtitle}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-4 xl:gap-7">
          <DesktopNav pathname={pathname} />
          <LoginLink />

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-11 items-center justify-center rounded-xl border border-brand/15 bg-white text-brand-dark shadow-sm transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-brand/30 hover:bg-brand/[0.04] hover:shadow-md active:translate-y-0 xl:hidden"
          >
            <span className="transition-transform duration-300 ease-out">
              {menuOpen ? (
                <CloseIcon className="size-5" />
              ) : (
                <MenuIcon className="size-5" />
              )}
            </span>
          </button>
        </div>
      </div>

      <MobileMenu
        pathname={pathname}
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
      />
    </header>
  );
}
