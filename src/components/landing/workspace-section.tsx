"use client";

import { useState } from "react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./workspace-section.css";

interface WorkspaceSectionProps {
  copy: LandingHeroCopy["workspace"];
}

export function WorkspaceSection({ copy }: WorkspaceSectionProps) {
  const [activeTabId, setActiveTabId] = useState<
    "overview" | "courses" | "queue" | "ledger" | "activity"
  >("overview");

  const activeTab =
    copy.tabs.find((t) => t.id === activeTabId) ?? copy.tabs[0];

  return (
    <section
      id="workspace"
      className="evaliene-ws-section"
      aria-labelledby="workspace-title"
    >
      <div className="evaliene-ws-inner">
        <div className="evaliene-ws-eyebrow">{copy.eyebrow}</div>

        <div className="evaliene-ws-intro">
          <h2 id="workspace-title" className="evaliene-ws-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-ws-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-ws-stage">
          <div className="evaliene-ws-tabs" role="tablist" aria-label="Workspace modules">
            {copy.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.id === activeTabId}
                className={`evaliene-ws-tab ${
                  tab.id === activeTabId ? "active" : ""
                }`}
                onClick={() => setActiveTabId(tab.id)}
              >
                <span className="evaliene-ws-tab-kicker">{tab.kicker}</span>
                <span className="evaliene-ws-tab-label">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="evaliene-ws-preview-wrap" role="tabpanel">
            <div className="evaliene-ws-preview-head">
              <div>
                <h3>{activeTab.title}</h3>
                <p>{activeTab.summary}</p>
              </div>
            </div>

            <div className="evaliene-ws-frame">
              <div className="evaliene-ws-frame-bar">
                <span className="evaliene-ws-frame-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>evaliene.id / dosen / {activeTab.id}</span>
              </div>

              {activeTabId === "overview" && (
                <div className="evaliene-ws-metrics">
                  {copy.overviewMetrics.map((m) => (
                    <div key={m.label} className="evaliene-ws-metric-card">
                      <span>{m.label}</span>
                      <b>{m.value}</b>
                      <small>{m.delta}</small>
                    </div>
                  ))}
                </div>
              )}

              {activeTabId === "courses" && (
                <div className="evaliene-ws-list">
                  {copy.coursesList.map((c) => (
                    <div key={c.code} className="evaliene-ws-list-row">
                      <div>
                        <b>
                          {c.code} — {c.name}
                        </b>
                        <small>{c.rubric}</small>
                      </div>
                      <span className="evaliene-ws-badge">{c.progress}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTabId === "queue" && (
                <div className="evaliene-ws-list">
                  {copy.reviewQueue.map((q) => (
                    <div key={q.student} className="evaliene-ws-list-row">
                      <div>
                        <b>{q.student}</b>
                        <small>
                          {q.task} · {q.flag}
                        </small>
                      </div>
                      <span className="evaliene-ws-badge clay">
                        AI: {q.aiScore}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTabId === "ledger" && (
                <div className="evaliene-ws-list">
                  {copy.gradeLedger.map((g) => (
                    <div key={g.nim} className="evaliene-ws-list-row">
                      <div>
                        <b>{g.name}</b>
                        <small>NIM {g.nim}</small>
                      </div>
                      <span className="evaliene-ws-badge">
                        {g.score} · {g.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTabId === "activity" && (
                <div className="evaliene-ws-list">
                  {copy.activityLog.map((a) => (
                    <div key={a.time + a.action} className="evaliene-ws-list-row">
                      <div>
                        <b>{a.action}</b>
                        <small>{a.actor}</small>
                      </div>
                      <span className="evaliene-ws-badge">{a.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="evaliene-ws-closing">
          <div>
            <div className="evaliene-ws-closing-label">{copy.closingLabel}</div>
            <p className="evaliene-ws-closing-statement">
              {copy.closingStatement}
            </p>
          </div>
          <div className="evaliene-ws-closing-mark">
            <span /> {copy.closingMark}
          </div>
        </div>
      </div>
    </section>
  );
}
