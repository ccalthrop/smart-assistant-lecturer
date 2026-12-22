import { useState } from "react";
import { Link } from "@inertiajs/react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./evaliene-hero.css";

interface HeroSectionProps {
  copy: LandingHeroCopy;
}

export function HeroSection({ copy }: HeroSectionProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isIndonesian = copy.locale === "id";
  const { nav, hero, dashboard } = copy;

  return (
    <main className="evaliene-hero-shell">
      <div className="evaliene-grain" aria-hidden="true" />

      <header className="evaliene-nav">
        <Link
          className="evaliene-brand"
          href={isIndonesian ? "/" : "/en"}
          aria-label="Evaliene home"
        >
          {/* Evaliene Brand Mark */}
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="7" fill="#111110" />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>{nav.brand}</span>
        </Link>

        <nav className="evaliene-nav-links" aria-label="Main navigation">
          <a href="#product">
            {nav.links.product} <i className="evaliene-chevron" />
          </a>
          <a href="#solutions">
            {nav.links.solutions} <i className="evaliene-chevron" />
          </a>
          <a href="#resources">
            {nav.links.resources} <i className="evaliene-chevron" />
          </a>
          <a href="#pricing">{nav.links.pricing}</a>
        </nav>

        <div className="evaliene-nav-actions">
          <Link
            href={isIndonesian ? "/en" : "/"}
            className="evaliene-lang-toggle"
            data-locale={isIndonesian ? "id" : "en"}
            aria-label={
              isIndonesian ? "Switch language to English" : "Ganti bahasa ke Indonesia"
            }
            title={isIndonesian ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
          >
            <span className="evaliene-lang-thumb" aria-hidden="true" />
            <span className={isIndonesian ? "active" : ""}>ID</span>
            <span className={!isIndonesian ? "active" : ""}>EN</span>
          </Link>
          <Link className="evaliene-pill" href={isIndonesian ? "/dosen" : "/en/login"}>
            {nav.startCta} <span className="evaliene-arrow">→</span>
          </Link>
        </div>

        <button
          type="button"
          className="evaliene-menu-toggle"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? "×" : "☰"}
        </button>

        <nav
          className={`evaliene-mobile-panel ${mobileOpen ? "open" : ""}`}
          aria-label="Mobile navigation"
        >
          <a href="#product" onClick={() => setMobileOpen(false)}>
            {nav.links.product}
          </a>
          <a href="#solutions" onClick={() => setMobileOpen(false)}>
            {nav.links.solutions}
          </a>
          <a href="#resources" onClick={() => setMobileOpen(false)}>
            {nav.links.resources}
          </a>
          <a href="#pricing" onClick={() => setMobileOpen(false)}>
            {nav.links.pricing}
          </a>
          <Link
            href={isIndonesian ? "/en" : "/"}
            className="evaliene-lang-toggle"
            data-locale={isIndonesian ? "id" : "en"}
            style={{ width: "fit-content" }}
            aria-label={
              isIndonesian ? "Switch language to English" : "Ganti bahasa ke Indonesia"
            }
            onClick={() => setMobileOpen(false)}
          >
            <span className="evaliene-lang-thumb" aria-hidden="true" />
            <span className={isIndonesian ? "active" : ""}>ID</span>
            <span className={!isIndonesian ? "active" : ""}>EN</span>
          </Link>
          <Link
            className="evaliene-pill"
            href={isIndonesian ? "/dosen" : "/en/login"}
            onClick={() => setMobileOpen(false)}
          >
            {nav.startCta} <span className="evaliene-arrow">→</span>
          </Link>
        </nav>
      </header>

      <section className="evaliene-hero" aria-labelledby="hero-title">
        <div className="evaliene-hero-copy">
          <div className="evaliene-eyebrow">
            <span className="evaliene-eyebrow-dot" /> {hero.eyebrow}
          </div>

          <h1 id="hero-title" className="evaliene-h1">
            <span>{hero.headlineLine1}</span>
            <span>{hero.headlineLine2}</span>
          </h1>

          <p className="evaliene-intro">{hero.subtext}</p>

          <div className="evaliene-hero-ctas">
            <Link
              className="evaliene-pill evaliene-primary-cta"
              href={isIndonesian ? "/dosen" : "/en/login"}
            >
              {hero.primaryCta} <span className="evaliene-arrow">→</span>
            </Link>
            <a className="evaliene-secondary-cta" href="#resources">
              <span className="evaliene-play">↓</span> {hero.secondaryCta}
            </a>
          </div>

          <div className="evaliene-trust">
            <div className="evaliene-trust-rule" />
            <div className="evaliene-trust-content">
              <span className="evaliene-trust-label">{hero.trustLabel}</span>
              <div className="evaliene-logos" aria-label="Evaliene core capabilities">
                {hero.pillars.map((pillar) => (
                  <span key={pillar} className="evaliene-logo-word">
                    {pillar}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {hero.indexLabel && (
            <span className="evaliene-hero-index" aria-hidden="true">
              {hero.indexLabel}
            </span>
          )}
        </div>

        <div
          className="evaliene-hero-art"
          aria-label="Illustration of the Evaliene lecturer grading workspace"
        >
          <div className="evaliene-orb" />
          <div className="evaliene-arc" />
          <div className="evaliene-spark">✳</div>
          <div className="evaliene-stone" />

          <div className="evaliene-dashboard">
            <aside className="evaliene-dash-sidebar">
              <div className="evaliene-dash-brand">
                <span className="evaliene-dash-brand-symbol">e.</span>
                <span>evaliene</span>
              </div>
              <div className="evaliene-workspace-switch">
                <span className="evaliene-workspace-avatar">L</span>
                <span>
                  <b>{dashboard.workspaceName}</b>
                  <small>{dashboard.workspacePlan}</small>
                </span>
                <span className="evaliene-switch-caret">⌄</span>
              </div>

              <div className="evaliene-side-label">{dashboard.navWorkspace}</div>
              <div className="evaliene-side-item active">
                <span className="evaliene-side-icon">⌂</span> {dashboard.navOverview}{" "}
                <span className="evaliene-side-count">⌘1</span>
              </div>
              <div className="evaliene-side-item">
                <span className="evaliene-side-icon">▤</span> {dashboard.navAssignments}{" "}
                <span className="evaliene-side-badge">4</span>
              </div>
              <div className="evaliene-side-item">
                <span className="evaliene-side-icon">▦</span> {dashboard.navSchedule}
              </div>
              <div className="evaliene-side-item">
                <span className="evaliene-side-icon">◷</span> {dashboard.navReviewQueue}{" "}
                <span className="evaliene-inbox-dot" />
              </div>

              <div className="evaliene-side-label evaliene-side-label-spaced">
                {dashboard.navManage}
              </div>
              <div className="evaliene-side-item">
                <span className="evaliene-side-icon">⌁</span> {dashboard.navReports}
              </div>
              <div className="evaliene-side-item">
                <span className="evaliene-side-icon">⚙</span> {dashboard.navSettings}
              </div>

              <div className="evaliene-sidebar-bottom">
                <span className="evaliene-profile-avatar">R</span>
                <span>
                  <b>{dashboard.lecturerName}</b>
                  <small>{dashboard.lecturerRole}</small>
                </span>
                <span className="evaliene-switch-caret">···</span>
              </div>
            </aside>

            <div className="evaliene-dash-main">
              <div className="evaliene-dash-toolbar">
                <div className="evaliene-breadcrumb">
                  {dashboard.breadcrumbRoot} <span>/</span> {dashboard.breadcrumbCurrent}
                </div>
                <div className="evaliene-toolbar-actions">
                  <span>◷ &nbsp; {dashboard.dateLabel}</span>
                  <span className="evaliene-toolbar-icon">⌕</span>
                  <span className="evaliene-toolbar-icon">✓</span>
                </div>
              </div>

              <div className="evaliene-dash-top">
                <div>
                  <div className="evaliene-dash-kicker">{dashboard.kickerDate}</div>
                  <div className="evaliene-dash-title">
                    {dashboard.greeting} <span className="evaliene-wave">✳</span>
                  </div>
                  <div className="evaliene-dash-sub">{dashboard.greetingSub}</div>
                </div>
                <div className="evaliene-dash-top-right">
                  <div className="evaliene-avatars">
                    <span className="evaliene-avatar" />
                    <span className="evaliene-avatar" />
                    <span className="evaliene-avatar" />
                    <span className="evaliene-avatar more">+3</span>
                  </div>
                  <span className="evaliene-dash-invite">{dashboard.inviteBtn}</span>
                </div>
              </div>

              <div className="evaliene-dash-overview-head">
                <b>{dashboard.overviewHeading}</b>
                <span>{dashboard.overviewPeriod}&nbsp;⌄</span>
              </div>

              <div className="evaliene-metrics">
                {dashboard.metrics.map((m, idx) => (
                  <div key={m.label} className="evaliene-metric">
                    <div className="evaliene-metric-head">
                      <span className="evaliene-metric-label">{m.label}</span>
                      <span className="evaliene-metric-icon">
                        {idx === 0 ? "↗" : idx === 1 ? "◷" : "✓"}
                      </span>
                    </div>
                    <div className="evaliene-metric-value">
                      {m.value}
                      {m.unit && <span className="evaliene-metric-unit">{m.unit}</span>}
                    </div>
                    <div className="evaliene-metric-foot">
                      <span className="evaliene-positive">{m.delta}</span> <span>{m.foot}</span>
                    </div>
                    <div className="evaliene-metric-spark">
                      <svg viewBox="0 0 100 25" preserveAspectRatio="none">
                        <path
                          d={
                            idx === 0
                              ? "M1 21 C12 19 12 12 23 15 S38 20 49 11 S64 13 74 7 S89 10 99 2"
                              : idx === 1
                                ? "M1 19 C13 18 17 8 28 13 S43 17 53 8 S69 13 79 5 S90 8 99 3"
                                : "M1 22 C14 20 17 15 27 16 S40 7 52 12 S69 8 79 5 S91 5 99 2"
                          }
                          fill="none"
                          stroke={idx === 0 ? "#8c9c86" : idx === 1 ? "#a39ab9" : "#c09a79"}
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>

              <div className="evaliene-dash-lower">
                <section className="evaliene-project-panel">
                  <div className="evaliene-panel-heading">
                    <b>{dashboard.coursesHeading}</b>
                    <span>{dashboard.viewAll}</span>
                  </div>
                  {dashboard.courses.map((course, idx) => (
                    <div key={course.title} className="evaliene-project-row">
                      <span
                        className={`evaliene-project-thumb ${
                          idx === 0
                            ? "evaliene-thumb-one"
                            : idx === 1
                              ? "evaliene-thumb-two"
                              : "evaliene-thumb-three"
                        }`}
                      >
                        {course.code}
                      </span>
                      <span className="evaliene-project-info">
                        <b>{course.title}</b>
                        <small>{course.meta}</small>
                      </span>
                      <span className="evaliene-project-progress">
                        <i style={{ width: `${course.pct}%` }} />
                      </span>
                      <strong>{course.pct}%</strong>
                    </div>
                  ))}
                </section>

                <section className="evaliene-activity-panel">
                  <div className="evaliene-panel-heading">
                    <b>{dashboard.upcomingHeading}</b>
                    <span>•••</span>
                  </div>
                  <div className="evaliene-upcoming-date">
                    <b>{dashboard.upcomingDay}</b>
                    <span>{dashboard.upcomingMonth}</span>
                  </div>
                  {dashboard.upcomingItems.map((item, idx) => (
                    <div key={item.title} className="evaliene-upcoming-item">
                      <i
                        className={`evaliene-calendar-dot ${
                          idx === 0 ? "evaliene-dot-violet" : "evaliene-dot-amber"
                        }`}
                      />
                      <span>
                        <b>{item.title}</b>
                        <small>{item.time}</small>
                      </span>
                    </div>
                  ))}
                </section>
              </div>
            </div>
          </div>

          <div className="evaliene-dark-tile" />
          <div className="evaliene-art-caption">{hero.artCaption}</div>
        </div>
      </section>
    </main>
  );
}
