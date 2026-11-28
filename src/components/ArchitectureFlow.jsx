import { useState } from "react";
import { ARCH_NODES } from "../data/site-content.mjs";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

export function ArchitectureFlow({ lang }) {
  const isZh = lang === "zh";
  const viewNavigate = useViewNavigate();
  const [selectedKey, setSelectedKey] = useState("host");

  const nodes = ARCH_NODES[lang];
  const current = nodes[selectedKey] || nodes.host;
  const docsBase = isZh ? "/docs" : "/en/docs";

  const selectNode = (key) => {
    setSelectedKey(key);
  };

  const buttons = [
    { key: "host", tag: "01 · GAME", name: isZh ? "Proxy 宿主适配" : "Proxy Host" },
    { key: "scope", tag: "02 · LOGIC", name: isZh ? "动画域与物理" : "Scope & Physics" },
    { key: "render", tag: "03 · GPU", name: isZh ? "渲染与 Shader DSL" : "Render & DSL" },
    { key: "resources", tag: "04 · VFS", name: isZh ? "VFS 与脚本票据" : "VFS & Tickets" }
  ];

  return (
    <div className="arch-card">
      <div className="arch-body">
        <div className="arch-diagram-wrap">
          <svg aria-hidden="true" viewBox="0 0 640 120" width="640" height="120" xmlns="http://www.w3.org/2000/svg">
            <rect
              x="8"
              y="24"
              width="128"
              height="68"
              rx="4"
              fill={selectedKey === "host" ? "var(--bg-muted)" : "var(--bg-elevated)"}
              stroke={selectedKey === "host" ? "var(--brand)" : "var(--border-subtle)"}
              strokeWidth={selectedKey === "host" ? "2.2" : "1.6"}
            />
            <text x="72" y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)">
              Game Tick
            </text>
            <text x="72" y="72" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
              ProxySession
            </text>

            <path d="M 136 58 H 174" stroke="var(--text-muted)" strokeWidth="2" fill="none" />

            <rect
              x="174"
              y="24"
              width="128"
              height="68"
              rx="4"
              fill={selectedKey === "scope" ? "var(--bg-muted)" : "var(--bg-elevated)"}
              stroke={selectedKey === "scope" ? "var(--brand)" : "var(--border-subtle)"}
              strokeWidth={selectedKey === "scope" ? "2.2" : "1.6"}
            />
            <text x="238" y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)">
              AnimationScope
            </text>
            <text x="238" y="72" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
              IK + Box3D
            </text>

            <path d="M 302 58 H 340" stroke="var(--text-muted)" strokeWidth="2" fill="none" />

            <rect
              x="340"
              y="24"
              width="128"
              height="68"
              rx="4"
              fill={selectedKey === "render" ? "var(--bg-muted)" : "var(--bg-elevated)"}
              stroke={selectedKey === "render" ? "var(--brand)" : "var(--border-subtle)"}
              strokeWidth={selectedKey === "render" ? "2.2" : "1.6"}
            />
            <text x="404" y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)">
              Render Thread
            </text>
            <text x="404" y="72" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
              Batcher + Lights
            </text>

            <path d="M 468 58 H 506" stroke="var(--text-muted)" strokeWidth="2" fill="none" />

            <rect
              x="506"
              y="24"
              width="126"
              height="68"
              rx="4"
              fill={selectedKey === "resources" ? "var(--bg-muted)" : "var(--bg-elevated)"}
              stroke={selectedKey === "resources" ? "var(--brand)" : "var(--border-subtle)"}
              strokeWidth={selectedKey === "resources" ? "2.2" : "1.6"}
            />
            <text x="569" y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)">
              VFS &amp; Script
            </text>
            <text x="569" y="72" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
              Snapshot + Ticket
            </text>
          </svg>

          <div className="arch-node-grid" role="group" aria-label={isZh ? "选择管线阶段" : "Select pipeline stage"}>
            {buttons.map((b) => (
              <button
                key={b.key}
                type="button"
                className="arch-node-btn"
                data-arch-node={b.key}
                aria-pressed={selectedKey === b.key}
                onClick={() => selectNode(b.key)}
              >
                <span className="arch-node-tag">{b.tag}</span>
                <span className="arch-node-name">{b.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="arch-inspector" aria-live="polite">
          <div>
            <span className="arch-stage-label">
              {current.badge}
            </span>
            <h3>{current.title}</h3>
            <p className="muted" style={{ marginBlock: "0.65rem 0.9rem", fontSize: "0.93rem" }}>
              {current.summary}
            </p>
            <ul className="arch-inspector-list">
              {current.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
          <a
            className="pillar-link"
            href={`${docsBase}/${current.docSlug}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              viewNavigate(`${docsBase}/${current.docSlug}`);
            }}
          >
            {current.linkLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
