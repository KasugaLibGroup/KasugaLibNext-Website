import { useRef } from "react";
import { useQueryChoice } from "../hooks/useQueryChoice.js";
import { MODULES_CATALOG } from "../data/site-content.mjs";
import { Link } from "react-router-dom";

export function ModuleExplorer({ lang, embedded = false }) {
  const isZh = lang === "zh";
  const directoryRef = useRef(null);
  const Heading = embedded ? "h3" : "h2";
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

  const [filter, setFilter] = useQueryChoice("category", categories.map((category) => category.id));
  const visibleModules = MODULES_CATALOG.filter(
    (m) => filter === "all" || m.categories.includes(filter)
  );

  function chooseCategory(id) {
    const directory = directoryRef.current;
    if (directory.getBoundingClientRect().top < 0) {
      directory.scrollIntoView({ block: "start" });
    }
    setFilter(id);
  }

  const groups = categories.slice(1).map(category => ({
    ...category,
    modules: filter === "all"
      ? visibleModules.filter(item => item.categories[0] === category.id)
      : visibleModules
  })).filter(group => group.modules.length && (filter === "all" || group.id === filter));
  const filterLabel = isZh ? "按功能筛选模块" : "Filter modules by function";

  return (
    <div className="module-directory" ref={directoryRef}>
      <div className="module-filters">
        <div className="filter-bar" role="group" aria-label={filterLabel}>
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              className="filter-pill"
              aria-pressed={filter === cat.id}
              onClick={() => chooseCategory(cat.id)}
            >
              {cat[lang]}
            </button>
          ))}
        </div>
        <select aria-label={filterLabel} name="category" value={filter} onChange={e => chooseCategory(e.target.value)}>
          {categories.map(cat => <option key={cat.id} value={cat.id}>{cat[lang]}</option>)}
        </select>
        <p className="visually-hidden" role="status">
          {isZh ? `显示 ${visibleModules.length} 个模块` : `Showing ${visibleModules.length} modules`}
        </p>
      </div>

      <div className="module-groups" key={filter}>
        {groups.map(group => (
          <section key={group.id} aria-labelledby={`modules-${group.id}`}>
            <Heading id={`modules-${group.id}`}>{group[lang]} <span>({group.modules.length})</span></Heading>
            <div className="modules-grid">
              {group.modules.map(item => (
                <Link key={item.coord} className="module-card" to={`${docsBase}/${item.docSlug}`}>
                  <div className="module-card-head">
                    <strong translate="no" className="module-coord">{item.coord}</strong>
                    <span className="module-side-badge" translate="no">{item.side}</span>
                  </div>
                  <p className="module-desc">{item[lang]}</p>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M4 12h16m-7-7 7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
