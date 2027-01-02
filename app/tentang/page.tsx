
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HistoryTimeline } from "@/components/tentang/HistoryTimeline";
import { organizationContact, siteConfig } from "@/lib/site-config";
import { getSiteSetting } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Profil, visi misi, sejarah, dan struktur organisasi NU Care-LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/tentang",
  },
};

const PLACEHOLDER = "Menunggu data resmi";
const vision = "Menjadi lembaga filantropi Islam yang terkemuka.";

const missions = [
  "Mengedukasi dan menghimpun infak, sedekah, serta dana abadi berbasis digital untuk kegiatan investasi sosial.",
  "Menjadi mitra strategis pilihan dalam berkolaborasi dan menjalankan kegiatan sosial.",
  "Menyediakan program peningkatan kualitas SDM agar lahir tenaga intelektual, teknokrat, dan wirausahawan yang unggul.",
  "Menggerakkan sektor riil dan pelaku UMKM melalui rantai pasok yang berdampak pada ekonomi desa, dengan memanfaatkan dana ZISWAF produktif.",
  "Membentuk badan usaha milik komunitas berbentuk investment holding company dengan standar kelas dunia.",
];

const history = [
  { year: "2004", text: "LAZISNU berdiri sebagai amanat Muktamar ke-31 NU." },
  { year: "2005", text: "Dikukuhkan secara formal melalui Surat Keputusan Menteri Agama." },
  { year: "2016", text: "Melakukan rebranding menjadi NU Care-LAZISNU dan memperoleh izin operasional sebagai LAZ nasional." },
  { year: "2017", text: "Menerapkan standar manajemen mutu ISO 9001:2015 dan meluncurkan Gerakan Koin NU." },
  { year: "2018", text: "Membentuk satuan tugas NU Peduli untuk kemanusiaan." },
  { year: "2019", text: "Meluncurkan program 9 Saka Kampung Nusantara." },
  { year: "2020", text: "Membentuk Satgas NU Peduli Cegah Covid-19." },
  { year: "2021", text: "Menginisiasi program Ekonomi Bangkit bagi masyarakat terdampak Covid-19." },
  { year: "2022", text: "Memulai kepengurusan baru periode 2022-2027 dan meluncurkan program Pesantren Hijau." },
  { year: "2023", text: "Menginisiasi program Bina Ternak Nusantara dan sertifikasi amil." },
  { year: "2024", text: "Menginisiasi koperasi unit amil, pengembangan platform filantropi NU, dan pendirian LSP LAZISNU." },
];

const orgStructure = [
  { role: "Ketua", name: null },
  { role: "Sekretaris", name: null },
  { role: "Bendahara", name: null },
  { role: "Kepala Bidang Program", name: null },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="profile-section-heading profile-enter">
      <div>
        <p className="profile-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {description ? <p className="profile-heading-description">{description}</p> : null}
      </div>
    </div>
  );
}

function PersonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-8"
    >
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5 20c.6-3.4 3.2-5.2 7-5.2s6.4 1.8 7 5.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <path
        d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="m4 7 8 6 8-6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <path
        d="M7.2 3.5h3l1.3 4-2 1.8a15 15 0 0 0 5.2 5.2l1.8-2 4 1.3v3c0 1.1-.9 2-2 2A15 15 0 0 1 5.2 5.5c0-1.1.9-2 2-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function TentangContent() {
  const [profile, contactSettings] = await Promise.all([
    getSiteSetting("profile"),
    getSiteSetting("contact"),
  ]);

  const textValue = (value: unknown, fallback: string) =>
    typeof value === "string" && value.trim()
      ? value.trim()
      : fallback;

  const defaultProfileTitle = "Sekilas tentang NU-Care Lazisnu Kabupaten Pati";
  const savedProfileTitle = textValue(profile?.title, defaultProfileTitle);
  const profileTitle =
    savedProfileTitle === "Tentang NU Care-LAZISNU Kabupaten Pati"
      ? defaultProfileTitle
      : savedProfileTitle;

  const profileDescription = textValue(
    profile?.description,
    siteConfig.description,
  );

  const pageVision = textValue(profile?.vision, vision);

  const pageMissions = Array.isArray(profile?.missions)
    ? profile.missions.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
    : missions;

  const pageHistory = Array.isArray(profile?.history)
    ? profile.history.flatMap((item) => {
        if (!item || typeof item !== "object") return [];

        const row = item as Record<string, unknown>;

        return typeof row.year === "string" && typeof row.text === "string"
          ? [{ year: row.year, text: row.text }]
          : [];
      })
    : history;

  const pageOrganization = Array.isArray(profile?.organization)
    ? profile.organization.flatMap((item) => {
        if (!item || typeof item !== "object") return [];

        const row = item as Record<string, unknown>;

        return typeof row.role === "string"
          ? [
              {
                role: row.role,
                name: typeof row.name === "string" ? row.name : null,
              },
            ]
          : [];
      })
    : orgStructure;

  const address = textValue(
    contactSettings?.address,
    organizationContact.address,
  );

  const email = textValue(
    contactSettings?.email,
    organizationContact.email ?? "Belum tersedia",
  );

  const phone = textValue(
    contactSettings?.phone,
    organizationContact.phone,
  );

  const phoneHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const hasEmail = email !== "Belum tersedia" && email.includes("@");

  return (
    <>
      <style>{`
        .profile-page {
          --profile-green: #005a2e;
          --profile-green-dark: #003e20;
          --profile-green-light: #e9f5ed;
          --profile-ink: #17251d;
          --profile-muted: #718078;
          --profile-line: #e5ece7;
          background: #f7faf8;
          color: var(--profile-ink);
          overflow: hidden;
        }

        .profile-page * {
          box-sizing: border-box;
        }

        .profile-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          color: white;
          background:
            radial-gradient(ellipse at 83% 14%, rgba(132, 213, 155, .25), transparent 29%),
            radial-gradient(ellipse at 7% 100%, rgba(39, 139, 82, .25), transparent 38%),
            linear-gradient(118deg, #00391d 0%, #005a2e 52%, #08733e 100%);
        }

        .profile-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          top: -245px;
          right: -155px;
          width: 620px;
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.10);
          border-radius: 50%;
          box-shadow:
            0 0 0 34px rgba(255,255,255,.025),
            0 0 0 82px rgba(255,255,255,.02),
            0 0 0 138px rgba(255,255,255,.015);
          pointer-events: none;
        }

        .profile-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .13;
          background-image: radial-gradient(rgba(255,255,255,.7) .8px, transparent .8px);
          background-size: 23px 23px;
          mask-image: linear-gradient(90deg, black, transparent 85%);
        }

        .profile-hero-inner {
          position: relative;
          z-index: 1;
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 40px 20px 76px;
        }

        .profile-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 62px;
          color: rgba(255,255,255,.65);
          font-size: 13px;
        }

        .profile-breadcrumb a {
          transition: color .25s ease;
        }

        .profile-breadcrumb a:hover {
          color: white;
        }

        .profile-hero-grid {
          position: relative;
          display: block;
          min-height: 360px;
        }

        .profile-hero-copy {
          position: relative;
          z-index: 1;
          max-width: 720px;
        }

        .profile-hero-tag {
          display: inline-block;
          padding-bottom: 9px;
          border-bottom: 2px solid #a8e5b9;
          color: rgba(255,255,255,.94);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .profile-hero h1 {
          max-width: 790px;
          margin-top: 25px;
          font-size: clamp(36px, 5.3vw, 66px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 8px 30px rgba(0,0,0,.12);
        }

        .profile-hero-description {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(255,255,255,.76);
          font-size: 16px;
          line-height: 1.9;
        }

        .profile-hero-art {
          position: absolute;
          top: -175px;
          right: -105px;
          z-index: 0;
          display: flex;
          width: min(480px, 44vw);
          height: 480px;
          align-items: center;
          justify-content: center;
          opacity: .78;
          pointer-events: none;
        }

        .profile-orbit {
          position: absolute;
          width: min(310px, 78vw);
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.17);
          border-radius: 50%;
          animation: profile-rotate 36s linear infinite;
        }

        .profile-orbit::before,
        .profile-orbit::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 50%;
        }

        .profile-orbit::before {
          inset: 22px;
        }

        .profile-orbit::after {
          inset: 48px;
        }

        .profile-orbit-dot {
          position: absolute;
          top: 19%;
          right: 13%;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #b2e7bf;
          box-shadow: 0 0 24px rgba(178,231,191,.8);
        }


        .profile-hero-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 64px;
          color: rgba(255,255,255,.6);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .profile-hero-bottom::before {
          content: "";
          width: 34px;
          height: 1px;
          background: rgba(255,255,255,.55);
        }

        .profile-content {
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 76px 20px 100px;
        }

        .profile-section {
          margin-bottom: 92px;
          scroll-margin-top: 105px;
        }

        .profile-section-heading {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 30px;
        }

        .profile-eyebrow {
          color: var(--profile-green);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .17em;
          text-transform: uppercase;
        }

        .profile-section-heading h2 {
          margin-top: 7px;
          color: var(--profile-ink);
          font-size: clamp(25px, 3vw, 35px);
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -.035em;
        }

        .profile-heading-description {
          max-width: 620px;
          margin-top: 10px;
          color: var(--profile-muted);
          font-size: 14px;
          line-height: 1.8;
        }

        .profile-vision-grid {
          display: grid;
          gap: 20px;
        }

        .profile-vision-card {
          position: relative;
          min-height: 270px;
          overflow: hidden;
          padding: 34px;
          border-radius: 28px;
          background:
            radial-gradient(circle at 100% 0%, rgba(116,193,139,.25), transparent 40%),
            linear-gradient(135deg, #004422, #006a35);
          color: white;
          box-shadow: 0 18px 45px rgba(0,75,36,.13);
        }

        .profile-vision-card::after {
          content: "“";
          position: absolute;
          right: 20px;
          bottom: -104px;
          color: rgba(255,255,255,.08);
          font-family: Georgia, serif;
          font-size: 300px;
          line-height: 1;
          pointer-events: none;
        }

        .profile-vision-label {
          display: inline-block;
          color: #ffffff;
          font-size: 20px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: normal;
          text-transform: none;
        }

        .profile-vision-card p {
          position: relative;
          z-index: 1;
          max-width: 610px;
          margin-top: 30px;
          color: rgba(255,255,255,.92);
          font-size: clamp(23px, 3vw, 35px);
          font-weight: 650;
          line-height: 1.45;
          letter-spacing: -.025em;
        }

        .profile-mission-panel {
          padding: 27px;
          border: 1px solid var(--profile-line);
          border-radius: 28px;
          background: white;
          box-shadow: 0 12px 35px rgba(22,57,35,.035);
        }

        .profile-mission-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .profile-mission-heading h3 {
          color: var(--profile-ink);
          font-size: 20px;
          font-weight: 800;
        }

        .profile-mission-heading span {
          color: #8a9a90;
          font-size: 11px;
          font-weight: 700;
        }

        .profile-mission-list {
          display: grid;
          gap: 12px;
        }

        .profile-mission-item {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 19px;
          border: 1px solid #edf1ee;
          border-radius: 19px;
          background: #fbfdfb;
          transition: transform .3s ease, border-color .3s ease, box-shadow .3s ease;
          animation: profile-rise .7s both;
        }

        .profile-mission-item:hover {
          transform: translateY(-4px);
          border-color: #b9d8c2;
          box-shadow: 0 12px 28px rgba(0,75,36,.07);
        }

        .profile-mission-number {
          display: flex;
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: var(--profile-green-light);
          color: var(--profile-green);
          font-size: 11px;
          font-weight: 800;
        }

        .profile-mission-item p {
          padding-top: 3px;
          color: #4c5b52;
          font-size: 14px;
          line-height: 1.8;
        }

        .profile-history-card {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          padding: 34px;
          border: 1px solid #e1ebe4;
          border-radius: 30px;
          background:
            radial-gradient(ellipse at 100% 0%, rgba(224,242,229,.78), transparent 36%),
            linear-gradient(145deg, #ffffff 0%, #fbfdfb 100%);
          box-shadow: 0 20px 55px rgba(22,57,35,.065);
        }

        .profile-history-card::before {
          content: "";
          position: absolute;
          z-index: -1;
          top: 0;
          left: 34px;
          width: 92px;
          height: 4px;
          border-radius: 0 0 8px 8px;
          background: linear-gradient(90deg, #005a2e, #8fcda0);
        }

        .profile-history-card > h3,
        .profile-history-heading h3 {
          font-size: clamp(20px, 2.3vw, 25px);
          letter-spacing: -.025em;
        }

        .profile-history-timeline {
          position: relative;
          margin-top: 30px;
          padding: 22px;
          border: 1px solid rgba(223,235,226,.9);
          border-radius: 23px;
          background: rgba(247,251,248,.78);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.9);
        }

        .profile-history-timeline button,
        .profile-history-timeline [role="button"] {
          border-radius: 13px;
          transition: transform .25s ease, background .25s ease, border-color .25s ease, box-shadow .25s ease;
        }

        .profile-history-timeline button:hover,
        .profile-history-timeline [role="button"]:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,75,36,.09);
        }

        .profile-history-timeline button:focus-visible,
        .profile-history-timeline [role="button"]:focus-visible {
          outline: 3px solid rgba(0,90,46,.25);
          outline-offset: 3px;
        }

        .profile-history-timeline li,
        .profile-history-timeline article {
          animation: profile-history-in .65s cubic-bezier(.2,.7,.2,1) both;
        }

        .profile-history-timeline li:nth-child(2),
        .profile-history-timeline article:nth-child(2) { animation-delay: 70ms; }
        .profile-history-timeline li:nth-child(3),
        .profile-history-timeline article:nth-child(3) { animation-delay: 140ms; }
        .profile-history-timeline li:nth-child(4),
        .profile-history-timeline article:nth-child(4) { animation-delay: 210ms; }


        .profile-organization-grid {
          display: grid;
          gap: 16px;
        }

        .profile-person-card {
          position: relative;
          display: flex;
          min-height: 238px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 34px 22px 28px;
          border: 1px solid #e3ece5;
          border-radius: 27px;
          background:
            radial-gradient(circle at 90% 8%, rgba(225,242,229,.9), transparent 37%),
            linear-gradient(145deg, #ffffff, #fbfdfb);
          text-align: center;
          box-shadow: 0 12px 32px rgba(22,57,35,.045);
          transition: transform .35s cubic-bezier(.2,.7,.2,1), border-color .35s ease, box-shadow .35s ease;
          animation: profile-rise .7s both;
        }

        .profile-person-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(90deg, #005a2e, #83c99a, #c4e8ce);
          transform: scaleX(.28);
          transform-origin: left;
          transition: transform .4s ease;
        }

        .profile-person-card::after {
          content: "";
          position: absolute;
          right: -48px;
          bottom: -76px;
          width: 150px;
          height: 150px;
          border: 1px solid rgba(0,90,46,.08);
          border-radius: 50%;
          box-shadow: 0 0 0 17px rgba(0,90,46,.025), 0 0 0 36px rgba(0,90,46,.018);
          pointer-events: none;
        }

        .profile-person-card:hover {
          transform: translateY(-8px);
          border-color: #bcd9c5;
          box-shadow: 0 23px 46px rgba(0,75,36,.11);
        }

        .profile-person-card:hover::before {
          transform: scaleX(1);
        }

        .profile-person-icon {
          position: relative;
          z-index: 1;
          display: flex;
          width: 76px;
          height: 76px;
          align-items: center;
          justify-content: center;
          margin-bottom: 21px;
          border: 1px solid #d5e8db;
          border-radius: 25px;
          background: linear-gradient(145deg, #f4faf5, #e2f1e7);
          color: var(--profile-green);
          box-shadow: 0 9px 22px rgba(0,90,46,.08), inset 0 1px 0 white;
          transition: transform .35s ease, border-radius .35s ease, box-shadow .35s ease;
        }

        .profile-person-card:hover .profile-person-icon {
          transform: translateY(-5px) rotate(-4deg);
          border-radius: 50%;
          box-shadow: 0 14px 28px rgba(0,90,46,.13);
        }

        .profile-person-role {
          position: relative;
          z-index: 1;
          color: var(--profile-green-dark);
          font-size: 15px;
          font-weight: 850;
          letter-spacing: -.01em;
        }

        .profile-person-name {
          position: relative;
          z-index: 1;
          display: inline-flex;
          min-height: 30px;
          align-items: center;
          justify-content: center;
          margin-top: 10px;
          padding: 6px 12px;
          border: 1px solid #edf3ee;
          border-radius: 999px;
          background: rgba(247,251,248,.9);
          color: #718078;
          font-size: 11px;
          font-weight: 600;
        }

        .profile-contact-panel {
          position: relative;
          overflow: hidden;
          padding: 34px;
          border-radius: 28px;
          background:
            radial-gradient(circle at 95% 5%, rgba(134,205,153,.22), transparent 32%),
            linear-gradient(120deg, #003e20, #006333);
          color: white;
        }

        .profile-contact-panel::after {
          content: "";
          position: absolute;
          right: -95px;
          bottom: -170px;
          width: 330px;
          height: 330px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 50%;
          box-shadow:
            0 0 0 25px rgba(255,255,255,.025),
            0 0 0 55px rgba(255,255,255,.025);
          pointer-events: none;
        }

        .profile-contact-heading {
          position: relative;
          z-index: 1;
          margin-bottom: 27px;
        }

        .profile-contact-heading p {
          color: #b8e1c4;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .17em;
          text-transform: uppercase;
        }

        .profile-contact-heading h2 {
          margin-top: 8px;
          font-size: clamp(24px, 3vw, 34px);
          font-weight: 800;
          letter-spacing: -.035em;
        }

        .profile-contact-grid {
          position: relative;
          z-index: 1;
          display: grid;
          gap: 12px;
        }

        .profile-contact-item {
          display: flex;
          min-width: 0;
          align-items: flex-start;
          gap: 15px;
          padding: 19px;
          border: 1px solid rgba(255,255,255,.16);
          border-radius: 18px;
          background: rgba(255,255,255,.075);
          transition: transform .25s ease, background .25s ease;
        }

        .profile-contact-item:hover {
          transform: translateY(-3px);
          background: rgba(255,255,255,.13);
        }

        .profile-contact-icon {
          display: flex;
          width: 42px;
          height: 42px;
          flex: 0 0 42px;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          background: rgba(255,255,255,.12);
          color: #c2e8cc;
        }

        .profile-contact-item dt {
          margin-bottom: 6px;
          color: rgba(255,255,255,.62);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
        }

        .profile-contact-item dd {
          overflow-wrap: anywhere;
          color: white;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.7;
        }

        .profile-contact-item a:hover {
          color: #c2e8cc;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .profile-enter {
          animation: profile-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .profile-enter-delay {
          animation-delay: .16s;
        }

        @keyframes profile-rise {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }


        @keyframes profile-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes profile-history-in {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (min-width: 640px) {
          .profile-hero-inner,
          .profile-content {
            padding-inline: 32px;
          }

          .profile-organization-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .profile-contact-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (min-width: 900px) {
          .profile-hero-inner {
            padding-top: 43px;
            padding-bottom: 67px;
          }


          .profile-content {
            padding-top: 92px;
          }

          .profile-vision-grid {
            grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
            align-items: stretch;
          }

          .profile-vision-card {
            min-height: 100%;
          }

          .profile-mission-panel {
            padding: 30px;
          }

          .profile-mission-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .profile-organization-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }

          .profile-contact-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 639px) {
          .profile-hero-inner {
            padding-top: 27px;
            padding-bottom: 48px;
          }

          .profile-breadcrumb {
            margin-bottom: 42px;
          }

          .profile-hero-grid {
            min-height: 320px;
          }

          .profile-hero-description {
            font-size: 14px;
          }

          .profile-hero-art {
            top: -92px;
            right: -142px;
            width: 280px;
            height: 280px;
            opacity: .42;
          }

          .profile-orbit {
            width: 260px;
          }

          .profile-hero-bottom {
            margin-top: 42px;
          }

          .profile-content {
            padding-top: 53px;
            padding-bottom: 65px;
          }

          .profile-section {
            margin-bottom: 67px;
          }

          .profile-vision-card,
          .profile-history-card,
          .profile-contact-panel {
            padding: 24px;
            border-radius: 23px;
          }

          .profile-history-card::before {
            left: 24px;
          }

          .profile-history-timeline {
            margin-top: 23px;
            padding: 13px;
            border-radius: 18px;
          }

          .profile-mission-panel {
            padding: 17px;
          }

          .profile-mission-item {
            padding: 15px;
          }

          .profile-section-heading {
            gap: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-page *,
          .profile-page *::before,
          .profile-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <main className="profile-page">
        {/* HERO */}
        <section className="profile-hero">
          <div className="profile-hero-inner">
            <nav aria-label="Breadcrumb" className="profile-breadcrumb">
              <Link href="/">Beranda</Link>
              <span aria-hidden="true">/</span>
              <span className="text-white">Profil</span>
            </nav>

            <div className="profile-hero-grid">
              <div className="profile-hero-copy profile-enter">
                <span className="profile-hero-tag">Profil Kelembagaan</span>

                <h1>{profileTitle}</h1>

                <p className="profile-hero-description">
                  {profileDescription}
                </p>

              </div>

              <div
                className="profile-hero-art profile-enter profile-enter-delay"
                aria-hidden="true"
              >
                <div className="profile-orbit">
                  <span className="profile-orbit-dot" />
                </div>

              </div>
            </div>

            <div className="profile-hero-bottom">
              Mengenal lebih dekat lembaga kami
            </div>
          </div>
        </section>

        <div className="profile-content">
          {/* VISI DAN MISI */}
          <section
            id="visi-misi"
            aria-labelledby="visi-title"
            className="profile-section"
          >
            <SectionHeading
              eyebrow="Arah dan tujuan"
              title="Visi & Misi"
              description="Landasan dan arah gerak NU CARE–LAZISNU dalam menjalankan peran kelembagaan."
            />

            <div className="profile-vision-grid">
              <article className="profile-vision-card profile-enter">
                <span className="profile-vision-label">Visi Kami</span>

                <p id="visi-title">{pageVision}</p>
              </article>

              <div className="profile-mission-panel profile-enter profile-enter-delay">
                <div className="profile-mission-heading">
                  <h3>Misi Kami</h3>
                  <span>{String(pageMissions.length).padStart(2, "0")} Poin</span>
                </div>

                <ol className="profile-mission-list">
                  {pageMissions.map((mission, index) => (
                    <li
                      key={`${index}-${mission}`}
                      className="profile-mission-item"
                      style={{
                        animationDelay: `${Math.min(index * 90, 450)}ms`,
                      }}
                    >
                      <span className="profile-mission-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <p>{mission}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* SEJARAH */}
          <section
            id="sejarah"
            aria-labelledby="sejarah-title"
            className="profile-section"
          >
            <SectionHeading
              eyebrow="Perjalanan lembaga"
              title="Sejarah Lembaga"
              description="Mengenal perjalanan dan perkembangan NU CARE–LAZISNU dari waktu ke waktu."
            />

            <div className="profile-history-card profile-enter">
              <div className="profile-history-heading">
                <h3
                  id="sejarah-title"
                  className="font-heading text-lg font-bold text-[#17251d]"
                >
                  Jejak Perjalanan LAZISNU
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#718078]">
                  Pilih tahun untuk melihat peristiwa penting dalam perjalanan
                  lembaga.
                </p>
              </div>

              <div className="profile-history-timeline">
                <HistoryTimeline items={pageHistory} />
              </div>
            </div>
          </section>

          {/* STRUKTUR ORGANISASI */}
          <section
            id="organisasi"
            aria-labelledby="struktur-title"
            className="profile-section"
          >
            <SectionHeading
              eyebrow="Kepengurusan"
              title="Struktur Organisasi"
              description="Susunan kepengurusan dan bidang pengelolaan NU CARE–LAZISNU Kabupaten Pati."
            />

            <ul className="profile-organization-grid">
              {pageOrganization.map((item, index) => (
                <li
                  key={item.role}
                  className="profile-person-card"
                  style={{
                    animationDelay: `${Math.min(index * 100, 400)}ms`,
                  }}
                >
                  <div className="profile-person-icon">
                    <PersonIcon />
                  </div>

                  <p className="profile-person-role">{item.role}</p>

                  <p className="profile-person-name">
                    {item.name ?? PLACEHOLDER}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* KONTAK */}
          <section
            id="kontak"
            aria-labelledby="kontak-title"
            className="profile-section mb-0"
          >
            <div className="profile-contact-panel profile-enter">
              <div className="profile-contact-heading">
                <p>Hubungi Kami</p>

                <h2 id="kontak-title">Informasi Kontak</h2>
              </div>

              <dl className="profile-contact-grid">
                <div className="profile-contact-item">
                  <div className="profile-contact-icon">
                    <MapPinIcon />
                  </div>

                  <div className="min-w-0">
                    <dt>Alamat</dt>
                    <dd>{address}</dd>
                  </div>
                </div>

                <div className="profile-contact-item">
                  <div className="profile-contact-icon">
                    <MailIcon />
                  </div>

                  <div className="min-w-0">
                    <dt>Email</dt>
                    <dd>
                      {hasEmail ? (
                        <a href={`mailto:${email}`}>{email}</a>
                      ) : (
                        email
                      )}
                    </dd>
                  </div>
                </div>

                <div className="profile-contact-item">
                  <div className="profile-contact-icon">
                    <PhoneIcon />
                  </div>

                  <div className="min-w-0">
                    <dt>Telepon</dt>
                    <dd>
                      <a href={phoneHref}>{phone}</a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default function TentangPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-muted">
          Memuat profil…
        </div>
      }
    >
      <TentangContent />
    </Suspense>
  );
}
