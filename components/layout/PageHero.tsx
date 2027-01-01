import Link from "next/link";
import type { ReactNode } from "react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BrandedPageHeroProps = {
  breadcrumb: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  description?: string;
  artCaption: ReactNode;
  bottomText: string;
  showArtCard?: boolean;
};

/**
 * Shared hero for inner pages. It reuses the NU CARE green palette while
 * adopting the visual structure, orbit detail, and glass identity card
 * from the Profil page.
 */
export function BrandedPageHero({
  breadcrumb,
  eyebrow,
  title,
  description,
  artCaption,
  bottomText,
  showArtCard = true,
}: BrandedPageHeroProps) {
  return (
    <>
      <style>{`
        .site-page-hero {
          --site-hero-green: #005a2e;
          --site-hero-green-dark: #003e20;
          --site-hero-green-light: #e9f5ed;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          color: #17251d;
          background:
            radial-gradient(ellipse at 83% 14%, rgba(0,90,46,.10), transparent 29%),
            radial-gradient(ellipse at 7% 100%, rgba(39,139,82,.10), transparent 38%),
            linear-gradient(118deg, #edf7f0 0%, #e6f3ea 52%, #f5faf6 100%);
        }

        .site-page-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          top: -245px;
          right: -155px;
          width: 620px;
          aspect-ratio: 1;
          border: 1px solid rgba(0,90,46,.12);
          border-radius: 50%;
          box-shadow:
            0 0 0 34px rgba(0,90,46,.025),
            0 0 0 82px rgba(0,90,46,.02),
            0 0 0 138px rgba(0,90,46,.015);
          pointer-events: none;
        }

        .site-page-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .16;
          background-image: radial-gradient(rgba(0,90,46,.45) .8px, transparent .8px);
          background-size: 23px 23px;
          mask-image: linear-gradient(90deg, black, transparent 85%);
          pointer-events: none;
        }

        .site-page-hero-inner {
          position: relative;
          z-index: 1;
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 40px 20px 76px;
        }

        .site-page-hero-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 62px;
          color: rgba(23,37,29,.58);
          font-size: 13px;
        }

        .site-page-hero-breadcrumb a {
          transition: color .25s ease;
        }

        .site-page-hero-breadcrumb a:hover {
          color: var(--site-hero-green-dark);
        }

        .site-page-hero-current {
          color: var(--site-hero-green-dark);
          font-weight: 700;
        }

        .site-page-hero-grid {
          display: grid;
          align-items: center;
          gap: 48px;
        }

        .site-page-hero-copy {
          max-width: 720px;
          animation: site-page-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .site-page-hero-tag {
          display: inline-block;
          padding-bottom: 9px;
          border-bottom: 2px solid var(--site-hero-green);
          color: var(--site-hero-green-dark);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .site-page-hero h1 {
          max-width: 790px;
          margin-top: 25px;
          color: var(--site-hero-green-dark);
          font-size: clamp(36px, 5.3vw, 66px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 8px 30px rgba(0,55,27,.08);
        }

        .site-page-hero-description {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(23,37,29,.70);
          font-size: 16px;
          line-height: 1.9;
        }

        .site-page-hero-art {
          position: relative;
          display: flex;
          min-height: 310px;
          align-items: center;
          justify-content: center;
          animation: site-page-rise .85s .16s cubic-bezier(.2,.7,.2,1) both;
        }

        .site-page-hero-orbit {
          position: absolute;
          width: min(310px, 78vw);
          aspect-ratio: 1;
          border: 1px solid rgba(0,90,46,.23);
          border-radius: 50%;
          animation: site-page-rotate 36s linear infinite;
        }

        .site-page-hero-orbit::before,
        .site-page-hero-orbit::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(0,90,46,.17);
          border-radius: 50%;
        }

        .site-page-hero-orbit::before { inset: 22px; }
        .site-page-hero-orbit::after { inset: 48px; }

        .site-page-hero-orbit-dot {
          position: absolute;
          top: 19%;
          right: 13%;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #16834b;
          box-shadow: 0 0 24px rgba(22,131,75,.48);
        }

        .site-page-hero-card {
          position: relative;
          z-index: 1;
          display: flex;
          width: min(310px, 78%);
          aspect-ratio: 1 / 1.06;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 32px;
          border: 1px solid rgba(235,255,240,.28);
          border-radius: 34px;
          color: white;
          background:
            radial-gradient(circle at 100% 0%, rgba(132,213,155,.20), transparent 42%),
            linear-gradient(145deg, rgba(255,255,255,.16), rgba(255,255,255,.045)),
            linear-gradient(145deg, #004422, #006a35);
          box-shadow:
            0 35px 90px rgba(0,75,36,.22),
            inset 0 1px 0 rgba(255,255,255,.2);
          backdrop-filter: blur(16px);
          animation: site-page-float 7s ease-in-out infinite;
        }

        .site-page-hero-card::before {
          content: "";
          position: absolute;
          top: -70px;
          left: -65px;
          width: 190px;
          height: 190px;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 50%;
          box-shadow: 0 0 0 18px rgba(255,255,255,.025), 0 0 0 38px rgba(255,255,255,.02);
          pointer-events: none;
        }

        .site-page-hero-card::after {
          content: "";
          position: absolute;
          right: -50px;
          bottom: -70px;
          width: 190px;
          height: 190px;
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 50%;
          box-shadow: 0 0 0 20px rgba(255,255,255,.025), 0 0 0 42px rgba(255,255,255,.025);
          pointer-events: none;
        }

        .site-page-hero-card-small {
          position: relative;
          z-index: 1;
          color: rgba(255,255,255,.72);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .18em;
        }

        .site-page-hero-art-title {
          position: relative;
          z-index: 1;
          margin-top: auto;
          font-size: clamp(48px, 5.2vw, 66px);
          font-weight: 900;
          line-height: .86;
          letter-spacing: -.08em;
          text-shadow: 0 8px 28px rgba(0,0,0,.12);
        }

        .site-page-hero-art-title span {
          display: block;
          margin-top: 9px;
          color: #b5e7c2;
        }

        .site-page-hero-art-caption {
          position: relative;
          z-index: 1;
          margin-top: 25px;
          padding-top: 15px;
          border-top: 1px solid rgba(255,255,255,.22);
          color: rgba(255,255,255,.78);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .13em;
          line-height: 1.8;
          text-transform: uppercase;
        }

        .site-page-hero-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 64px;
          color: rgba(23,37,29,.55);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .site-page-hero-bottom::before {
          content: "";
          width: 34px;
          height: 1px;
          background: rgba(0,90,46,.48);
        }

        .site-page-section-heading {
          margin-bottom: 30px;
          animation: site-page-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .site-page-section-eyebrow {
          color: var(--site-hero-green);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .17em;
          text-transform: uppercase;
        }

        .site-page-section-title {
          margin-top: 7px;
          color: #17251d;
          font-size: clamp(25px, 3vw, 35px);
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -.035em;
        }

        .site-page-section-description {
          max-width: 620px;
          margin-top: 10px;
          color: #718078;
          font-size: 14px;
          line-height: 1.8;
        }

        @keyframes site-page-rise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes site-page-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-11px); }
        }

        @keyframes site-page-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (min-width: 640px) {
          .site-page-hero-inner { padding-inline: 32px; }
        }

        @media (min-width: 900px) {
          .site-page-hero-inner {
            padding-top: 43px;
            padding-bottom: 67px;
          }
          .site-page-hero-grid {
            grid-template-columns: minmax(0, 1.35fr) minmax(300px, .65fr);
            gap: 30px;
          }
        }

        @media (max-width: 639px) {
          .site-page-hero-inner {
            padding-top: 27px;
            padding-bottom: 48px;
          }
          .site-page-hero-breadcrumb { margin-bottom: 42px; }
          .site-page-hero-grid { gap: 24px; }
          .site-page-hero-description { font-size: 14px; }
          .site-page-hero-art { min-height: 275px; }
          .site-page-hero-card {
            width: 230px;
            padding: 25px;
          }
          .site-page-hero-orbit { width: 260px; }
          .site-page-hero-bottom {
            margin-top: 42px;
            line-height: 1.7;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .site-page-hero *,
          .site-page-hero *::before,
          .site-page-hero *::after,
          .site-page-section-heading {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <section className="site-page-hero">
        <div className="site-page-hero-inner">
          <nav aria-label="Breadcrumb" className="site-page-hero-breadcrumb">
            {breadcrumb.map((item, index) => (
              <span key={`${item.label}-${index}`} className="contents">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {item.href ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  <span className="site-page-hero-current" aria-current="page">
                    {item.label}
                  </span>
                )}
              </span>
            ))}
          </nav>

          <div className="site-page-hero-grid">
            <div className="site-page-hero-copy">
              <span className="site-page-hero-tag">{eyebrow}</span>
              <h1>{title}</h1>
              {description ? (
                <p className="site-page-hero-description">{description}</p>
              ) : null}
            </div>

            <div className="site-page-hero-art" aria-hidden="true">
              <div className="site-page-hero-orbit">
                <span className="site-page-hero-orbit-dot" />
              </div>
              {showArtCard ? (
                <div className="site-page-hero-card">
                  <span className="site-page-hero-card-small">NU CARE · LAZISNU</span>
                  <div>
                    <div className="site-page-hero-art-title">
                      NU
                      <span>CARE</span>
                    </div>
                    <p className="site-page-hero-art-caption">{artCaption}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="site-page-hero-bottom">{bottomText}</div>
        </div>
      </section>
    </>
  );
}

export function PageSectionHeading({
  id,
  eyebrow,
  title,
  description,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="site-page-section-heading">
      <p className="site-page-section-eyebrow">{eyebrow}</p>
      <h2 id={id} className="site-page-section-title">
        {title}
      </h2>
      {description ? (
        <p className="site-page-section-description">{description}</p>
      ) : null}
    </div>
  );
}
