"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import "./workspace-section.css";

interface WorkspaceSectionProps {
  copy: LandingHeroCopy["workspace"];
}

type TabId = "overview" | "courses" | "queue" | "ledger" | "activity";

export function WorkspaceSection({ copy }: WorkspaceSectionProps) {
  const [activeTabId, setActiveTabId] = useState<TabId>("overview");
  const [tabProgress, setTabProgress] = useState<number>(1);
  const [manualLock, setManualLock] = useState<boolean>(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const tabs = copy.tabs;
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTabId),
  );
  const activeTab = tabs[activeIndex] ?? tabs[0];
  const isId = copy.eyebrow.toLowerCase().includes("ruang");

  // Window-scroll sticky story driver on desktop (zero nested scroll container)
  useEffect(() => {
    if (manualLock) return;
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let rafId = 0;
    const updateFromWindowScroll = () => {
      rafId = 0;
      if (!trackRef.current || !mqDesktop.matches || mqReduced.matches) {
        setTabProgress(1);
        return;
      }

      const rect = trackRef.current.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));

      const total = tabs.length;
      const scaled = raw * total;
      const idx = Math.min(total - 1, Math.floor(scaled));
      const localProgress = idx === total - 1 && raw >= 0.98 ? 1 : scaled - idx;

      setActiveTabId(tabs[idx].id);
      setTabProgress(Math.min(1, Math.max(0.08, localProgress)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromWindowScroll);
      }
    };

    updateFromWindowScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [manualLock, tabs]);

  const handleTabClick = (id: TabId) => {
    setManualLock(true);
    setActiveTabId(id);
    setTabProgress(1);
  };

  return (
    <EditorialSection
      id="workspace"
      titleId="workspace-title"
      eyebrow=""
      ornament="stone-left"
      headline={
        <>
          {copy.headlineLine1}
          <br />
          {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
        </>
      }
      introCopy={copy.introCopy}
    >
      {/* Scroll track on desktop; sticky stage inside without any overflow-y nested scroll */}
      <div ref={trackRef} className="evaliene-floo-track">
        <div className="evaliene-floo-sticky">
          <div className="evaliene-floo-grid">
            {/* Left Panel (#panel): Top Tabs + Scroll-driven Progress Bar + Copy + CTA */}
            <div className="evaliene-floo-panel">
              <div
                className="evaliene-floo-tabs"
                role="tablist"
                aria-label="Workspace modules"
              >
                {tabs.map((tab) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`evaliene-floo-tab ${isActive ? "active" : ""}`}
                      onClick={() => handleTabClick(tab.id)}
                    >
                      <b>{tab.label}</b>
                      <small>{tab.kicker.replace(/^\d+\s*\/\s*/, "")}</small>
                      <span className="evaliene-floo-tab-track">
                        <span
                          className="evaliene-floo-tab-bar"
                          style={{
                            width: isActive ? `${Math.round(tabProgress * 100)}%` : "0%",
                          }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="evaliene-floo-copy" role="tabpanel">
                <h3>{activeTab.title}</h3>
                <p>{activeTab.summary}</p>
                <Link href="/dosen" className="evaliene-floo-cta">
                  {isId ? "Buka Workspace Dosen" : "Open Lecturer Studio"}{" "}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right Panel (#pic): Deep Architectural Backdrop + Frosted Glass Live Module */}
            <div className="evaliene-floo-pic">
              <div
                className="evaliene-floo-glass"
                style={{
                  transform: `translateY(${((1 - tabProgress) * 6).toFixed(1)}px)`,
                }}
              >
                <div className="evaliene-floo-glass-head">
                  <span className="evaliene-floo-glass-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>evaliene.id / dosen / {activeTab.id}</span>
                </div>

                {activeTabId === "overview" && (
                  <div className="evaliene-floo-metrics">
                    {copy.overviewMetrics.map((m) => (
                      <div key={m.label} className="evaliene-floo-metric">
                        <span>{m.label}</span>
                        <b>{m.value}</b>
                        <small>{m.delta}</small>
                      </div>
                    ))}
                  </div>
                )}

                {activeTabId === "courses" && (
                  <div className="evaliene-floo-list">
                    {copy.coursesList.map((c) => (
                      <div key={c.code} className="evaliene-floo-row">
                        <div>
                          <b>
                            {c.code} — {c.name}
                          </b>
                          <small>{c.rubric}</small>
                        </div>
                        <span className="evaliene-floo-pill">{c.progress}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTabId === "queue" && (
                  <div className="evaliene-floo-list">
                    {copy.reviewQueue.map((q) => (
                      <div key={q.student} className="evaliene-floo-row">
                        <div>
                          <b>{q.student}</b>
                          <small>
                            {q.task} · {q.flag}
                          </small>
                        </div>
                        <span className="evaliene-floo-pill clay">
                          AI: {q.aiScore}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTabId === "ledger" && (
                  <div className="evaliene-floo-list">
                    {copy.gradeLedger.map((g) => (
                      <div key={g.nim} className="evaliene-floo-row">
                        <div>
                          <b>{g.name}</b>
                          <small>NIM {g.nim}</small>
                        </div>
                        <span className="evaliene-floo-pill">
                          {g.score} · {g.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTabId === "activity" && (
                  <div className="evaliene-floo-list">
                    {copy.activityLog.map((a) => (
                      <div
                        key={a.time + a.action}
                        className="evaliene-floo-row"
                      >
                        <div>
                          <b>{a.action}</b>
                          <small>{a.actor}</small>
                        </div>
                        <span className="evaliene-floo-pill">{a.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </EditorialSection>
  );
}
