import { useState } from "react";
import { MODULES_CATALOG } from "../data/site-content.mjs";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

export function ModuleExplorer({ lang }) {
  const isZh = lang === "zh";
  const viewNavigate = useViewNavigate();
  const [filter, setFilter] = useState("all");
  const docsBase = isZh ? "/docs" : "/en/docs";

  const categories = [
    { id: "all", zh: `全部 (${MODULES_CATALOG.length})`, en: `All (${MODULES_CATALOG.length})` },
    { id: "core", zh: "核心与 DI", en: "Core & DI" },
    { id: "rendering", zh: "渲染与 Shader", en: "Rendering & Shaders" },
    { id: "modelling", zh: "模型与物理", en: "Modelling & Physics" },
    { id: "data", zh: "数据驱动与脚本", en: "Data & Scripting" },
    { id: "ecosystem", zh: "Create / UI / 光影兼容", en: "Create / UI / Iris" },
    { id: "tooling", zh: "Gradle 与代码生成", en: "Tooling & Codegen" }
  ];

  const visibleModules = MODULES_CATALOG.filter(
    (m) => filter === "all" || m.categories.includes(filter)
  );

  return (
    <div>
      <div className="filter-bar" role="group" aria-label={isZh ? "按架构层筛选模块" : "Filter modules by layer"}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className="filter-pill"
            aria-pressed={filter === cat.id}
            onClick={() => setFilter(cat.id)}
          >
            {isZh ? cat.zh : cat.en}
          </button>
        ))}
      </div>

      <p className="muted" aria-live="polite" style={{ fontSize: "0.86rem", marginBlockEnd: "1rem" }}>
        {isZh ? `显示 ${visibleModules.length} 个模块` : `Showing ${visibleModules.length} modules`}
      </p>

      <div className="modules-grid">
        {visibleModules.map((m) => {
          const href = `${docsBase}/${m.docSlug}`;
          return (
            <article key={m.coord} className="module-card">
              <div className="module-card-head">
                <span className="module-coord">{m.coord}</span>
                <span className="module-side-badge">{m.side}</span>
              </div>
              <p className="module-desc">{isZh ? m.zh : m.en}</p>
              <a
                className="pillar-link"
                href={href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  viewNavigate(href);
                }}
              >
                {isZh ? "查看文档 →" : "Read Docs →"}
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
