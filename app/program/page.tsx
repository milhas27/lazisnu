import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ProgramCard } from "@/components/home/ProgramCard";
import { getProgramPublicationProgress } from "@/lib/programs/publication-progress";
import {
  ActivityIcon,
  BookOpenIcon,
  GiftIcon,
  HeartIcon,
  LeafIcon,
  ShieldIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Program",
  description:
    "Layanan ibadah dan program unggulan NU CARE-LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/program",
  },
};

const worshipServices = [
  {
    name: "Zakat",
    description:
      "Menunaikan zakat sesuai ketentuan syariat dan menyalurkannya kepada para mustahik.",
    icon: WalletIcon,
  },
  {
    name: "Infak",
    description:
      "Berbagi melalui infak untuk mendukung kegiatan sosial dan kemaslahatan umat.",
    icon: GiftIcon,
  },
  {
    name: "Sedekah",
    description:
      "Menebar kebaikan dan kepedulian kepada sesama melalui sedekah.",
    icon: HeartIcon,
  },
  {
    name: "Wakaf",
    description:
      "Menghadirkan manfaat berkelanjutan bagi masyarakat melalui wakaf.",
    icon: BookOpenIcon,
  },
];

const featuredPrograms = [
  {
    title: "NU Care Cerdas",
    imageLabel: "Program pendidikan NU Care Cerdas",
    icon: BookOpenIcon,
    progress: null,
  },
  {
    title: "NU Care Berdaya",
    imageLabel: "Program pemberdayaan NU Care Berdaya",
    icon: UsersIcon,
    progress: null,
  },
  {
    title: "NU Care Sehat",
    imageLabel: "Program kesehatan NU Care Sehat",
    icon: ActivityIcon,
    progress: null,
  },
  {
    title: "NU Care Damai",
    imageLabel: "Program kemanusiaan NU Care Damai",
    icon: ShieldIcon,
    progress: null,
  },
  {
    title: "NU Care Hijau",
    imageLabel: "Program lingkungan NU Care Hijau",
    icon: LeafIcon,
    progress: null,
  },
];

function ProgramSectionHeading({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="program-section-heading program-enter">
      <div>
        <p className="program-eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        <p className="program-heading-description">{description}</p>
      </div>
    </div>
  );
}

async function FeaturedProgramCards() {
  const publicationProgress = await getProgramPublicationProgress();

  return (
    <div className="program-featured-list mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {featuredPrograms.map((program, index) => (
        <div
          key={program.title}
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <ProgramCard
            {...program}
            progress={publicationProgress[program.title]?.percentage ?? null}
          />
        </div>
      ))}
    </div>
  );
}

export default function ProgramPage() {
  return (
    <main className="program-page">
      <style>{`
        .program-page {
          --program-green: #005a2e;
          --program-green-dark: #003e20;
          --program-ink: #17251d;
          --program-muted: #718078;
          background: #f7faf8;
          color: var(--program-ink);
          overflow: hidden;
        }

        .program-page * {
          box-sizing: border-box;
        }

        .program-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          color: white;
          background:
            radial-gradient(ellipse at 83% 14%, rgba(132, 213, 155, .25), transparent 29%),
            radial-gradient(ellipse at 7% 100%, rgba(39, 139, 82, .25), transparent 38%),
            linear-gradient(118deg, #00391d 0%, #005a2e 52%, #08733e 100%);
        }

        .program-hero::after {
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

        .program-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .13;
          background-image: radial-gradient(rgba(255,255,255,.7) .8px, transparent .8px);
          background-size: 23px 23px;
          mask-image: linear-gradient(90deg, black, transparent 85%);
        }

        .program-hero-inner {
          position: relative;
          z-index: 1;
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 40px 20px 76px;
        }

        .program-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 62px;
          color: rgba(255,255,255,.65);
          font-size: 13px;
        }

        .program-breadcrumb a {
          transition: color .25s ease;
        }

        .program-breadcrumb a:hover {
          color: white;
        }

        .program-hero-grid {
          display: grid;
          align-items: center;
          gap: 48px;
        }

        .program-hero-copy {
          max-width: 720px;
        }

        .program-hero-tag {
          display: inline-block;
          padding-bottom: 9px;
          border-bottom: 2px solid #a8e5b9;
          color: rgba(255,255,255,.94);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .program-hero h1 {
          max-width: 790px;
          margin-top: 25px;
          font-size: clamp(36px, 5.3vw, 66px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 8px 30px rgba(0,0,0,.12);
        }

        .program-hero-description {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(255,255,255,.76);
          font-size: 16px;
          line-height: 1.9;
        }

        .program-hero-art {
          position: relative;
          display: flex;
          min-height: 310px;
          align-items: center;
          justify-content: center;
        }

        .program-orbit {
          position: absolute;
          width: min(310px, 78vw);
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.17);
          border-radius: 50%;
          animation: program-rotate 36s linear infinite;
        }

        .program-orbit::before,
        .program-orbit::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 50%;
        }

        .program-orbit::before {
          inset: 22px;
        }

        .program-orbit::after {
          inset: 48px;
        }

        .program-orbit-dot {
          position: absolute;
          top: 19%;
          right: 13%;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #b2e7bf;
          box-shadow: 0 0 24px rgba(178,231,191,.8);
        }

        .program-hero-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 64px;
          color: rgba(255,255,255,.6);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .program-hero-bottom::before {
          content: "";
          width: 34px;
          height: 1px;
          background: rgba(255,255,255,.55);
        }

        .program-content {
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 76px 20px 100px;
        }

        .program-section {
          margin-bottom: 92px;
        }

        .program-section:last-child {
          margin-bottom: 0;
        }

        .program-section-heading {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 30px;
        }

        .program-eyebrow {
          color: var(--program-green);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .17em;
          text-transform: uppercase;
        }

        .program-section-heading h2 {
          margin-top: 7px;
          color: var(--program-ink);
          font-size: clamp(25px, 3vw, 35px);
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -.035em;
        }

        .program-heading-description {
          max-width: 620px;
          margin-top: 10px;
          color: var(--program-muted);
          font-size: 14px;
          line-height: 1.8;
        }

        .program-enter {
          animation: program-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .program-enter-delay {
          animation-delay: .16s;
        }

        .program-service-list > li,
        .program-featured-list > div {
          animation: program-rise .7s cubic-bezier(.2,.7,.2,1) both;
        }

        @keyframes program-rise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes program-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (min-width: 640px) {
          .program-hero-inner,
          .program-content {
            padding-inline: 32px;
          }
        }

        @media (min-width: 900px) {
          .program-hero-inner {
            padding-top: 43px;
            padding-bottom: 67px;
          }

          .program-hero-grid {
            grid-template-columns: minmax(0, 1.35fr) minmax(300px, .65fr);
            gap: 30px;
          }

          .program-content {
            padding-top: 92px;
          }

          .program-section {
            margin-bottom: 100px;
          }
        }

        @media (max-width: 639px) {
          .program-hero-inner {
            padding-top: 27px;
            padding-bottom: 48px;
          }

          .program-breadcrumb {
            margin-bottom: 42px;
          }

          .program-hero-grid {
            gap: 24px;
          }

          .program-hero-description {
            font-size: 14px;
          }

          .program-hero-art {
            min-height: 275px;
          }

          .program-orbit {
            width: 260px;
          }

          .program-hero-bottom {
            margin-top: 42px;
          }

          .program-content {
            padding-top: 53px;
            padding-bottom: 65px;
          }

          .program-section {
            margin-bottom: 67px;
          }

          .program-section-heading {
            gap: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .program-page *,
          .program-page *::before,
          .program-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <section className="program-hero">
        <div className="program-hero-inner">
          <nav aria-label="Breadcrumb" className="program-breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">Program</span>
          </nav>

          <div className="program-hero-grid">
            <div className="program-hero-copy program-enter">
              <span className="program-hero-tag">Program Unggulan</span>

              <h1>Program-Program NU Care-Lazisnu Kabupaten Pati</h1>

              <p className="program-hero-description">
                Kenali layanan ibadah serta program unggulan NU CARE-LAZISNU
                Kabupaten Pati dalam bidang pendidikan, pemberdayaan, kesehatan,
                kemanusiaan, dan lingkungan.
              </p>
            </div>

            <div className="program-hero-art program-enter program-enter-delay" aria-hidden="true">
              <div className="program-orbit">
                <span className="program-orbit-dot" />
              </div>

            </div>
          </div>

          <div className="program-hero-bottom">
            Bergerak bersama untuk kemaslahatan umat
          </div>
        </div>
      </section>

      <div className="program-content space-y-14 md:space-y-16">
        <section
          aria-labelledby="layanan-ibadah-title"
          className="program-section"
        >
          <ProgramSectionHeading
            id="layanan-ibadah-title"
            eyebrow="Layanan ibadah"
            title="Pilihan Layanan Ibadah"
            description="Pilih layanan ibadah untuk menunaikan zakat, infak, sedekah, dan wakaf."
          />

          <ul className="program-service-list mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {worshipServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <li
                  key={service.name}
                  className="h-full"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <article className="group flex h-full min-h-[196px] flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      <Icon className="size-6" />
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-bold text-ink">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {service.description}
                    </p>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="program-unggulan-title"
          className="program-section"
        >
          <ProgramSectionHeading
            id="program-unggulan-title"
            eyebrow="Program unggulan"
            title="5 Pilar Program"
            description="Lima bidang program strategis NU CARE-LAZISNU Kabupaten Pati."
          />

          <Suspense
            fallback={
              <div className="program-featured-list mt-6 rounded-2xl border border-line bg-white px-6 py-10 text-center text-sm text-muted">
                Memuat progres publikasi program…
              </div>
            }
          >
            <FeaturedProgramCards />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
