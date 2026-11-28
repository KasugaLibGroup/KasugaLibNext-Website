import { useEffect, useMemo } from "react";
import { ArchitectureFlow } from "../components/ArchitectureFlow.jsx";
import { CodeTabs } from "../components/CodeTabs.jsx";
import { ModStarter } from "../components/ModStarter.jsx";
import { NebulaBackground } from "../components/NebulaBackground.jsx";
import { ModuleExplorer } from "../components/ModuleExplorer.jsx";
import { BENCHMARKS, HERO_CODE_TABS, PILLARS, SITE_META } from "../data/site-content.mjs";
import navData from "../generated/nav-data.json";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

export function HomePage({ lang }) {
  const isZh = lang === "zh";
  const viewNavigate = useViewNavigate();

  useEffect(() => {
    document.title = isZh
      ? "KasugaLibNext — 面向 Minecraft 1.21.1 NeoForge 的模块化引擎"
      : "KasugaLibNext — Modular Toolkit for Minecraft 1.21.1 NeoForge";
  }, [isZh]);

  const docsBase = isZh ? "/docs" : "/en/docs";
  const docStats = navData.stats;
  const pillars = PILLARS[lang];
  const benchmarks = BENCHMARKS[lang];

  const heroTabItems = useMemo(
    () =>
      HERO_CODE_TABS.map((t) => ({
        id: t.id,
        label: t.label[lang],
        lang: t.lang,
        filename: t.filename,
        code: t.code
      })),
    [lang]
  );

  const docsEntries = isZh
    ? [
        { title: "入门与最小工程", count: `${docStats.gettingStarted} 篇`, desc: "依赖与运行环境、Composite Build 接入、最小 Mod 模板与部署说明。", slug: "getting-started/README" },
        { title: "任务向实践指南", count: `${docStats.guides} 篇`, desc: "数据驱动上手、WorldLights、Nebula 4K60、蓝图显示、Proxy 接入与 Create 车厢。", slug: "guides/README" },
        { title: "API Reference 全景", count: `${docStats.reference} 篇`, desc: "Core/Inject、Shader DSL、Modelling、物理 IK、VFS、ScriptTicket 与 Create 签名参考。", slug: "reference/README" },
        { title: "原理与架构设计", count: `${docStats.explanation} 篇`, desc: "线程封闭模型、Proxy Kernel、AnimationScope、渲染后端边界与 Mermaid 流程图。", slug: "explanation/README" },
        { title: "项目元数据与基线", count: `${docStats.meta} 篇`, desc: "版本兼容矩阵、Git 里程碑、许可证边界、已知限制、KuaYue 与性能基线。", slug: "meta/README" }
      ]
    : [
        { title: "Getting Started", count: `${docStats.gettingStarted} pages`, desc: "Toolchain baselines, Gradle Composite Build wiring, minimal example mod, and deployment.", slug: "getting-started/README" },
        { title: "Task Guides", count: `${docStats.guides} pages`, desc: "Data-driven walkthroughs, WorldLights, Nebula 4K60, blueprints, Proxy, and Create carriages.", slug: "guides/README" },
        { title: "API Reference", count: `${docStats.reference} pages`, desc: "Full signatures and schemas for Core, Inject, Shader DSL, Modelling, VFS, Scripting, and Create.", slug: "reference/README" },
        { title: "Explanations & Design", count: `${docStats.explanation} pages`, desc: "Thread confinement, Proxy Kernel, AnimationScope, render backend boundaries, and diagrams.", slug: "explanation/README" },
        { title: "Project & Metadata", count: `${docStats.meta} pages`, desc: "Compatibility matrix, changelog milestones, licensing, limitations, KuaYue, and benchmarks.", slug: "meta/README" }
      ];

  const onNavClick = (event, to) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    viewNavigate(to);
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <NebulaBackground isZh={isZh} guideHref={docsBase + "/guides/nebula-demo"} onNavigate={onNavClick}>
          <div className="container hero-content">
            <p className="project-versions">
              Minecraft {SITE_META.mcVersion} / NeoForge {SITE_META.neoVersion} / Java {SITE_META.javaVersion}
            </p>
            <h1 id="hero-heading">KasugaLibNext</h1>

            <p className="hero-lead">
              {isZh
                ? "KasugaLibNext 是一套面向 Minecraft 1.21.1 NeoForge 的基础设施套件而非强约束框架：你可以按需组合声明式注册树、Micronaut DI、Java/GraalJS Shader DSL、多格式骨骼物理、世界空间光源、数据驱动 v2 与 Create 6 铁路扩展。"
                : "KasugaLibNext is an unopinionated, composable toolkit for Minecraft 1.21.1 NeoForge: pick declarative registry trees, Micronaut DI, Java/GraalJS Shader DSL, multi-format skeletal physics, world-space lights, strict Data-Driven v2, and Create 6 railway extensions."}
            </p>

            <div className="hero-cta-group">
              <a
                className="btn btn-primary"
                href={`${docsBase}/getting-started/minimal-example`}
                onClick={(e) => onNavClick(e, `${docsBase}/getting-started/minimal-example`)}
              >
                {isZh ? "快速开始" : "Get Started"}
              </a>
              <a
                className="btn btn-secondary"
                href={`${docsBase}/README`}
                onClick={(e) => onNavClick(e, `${docsBase}/README`)}
              >
                {isZh ? `浏览全站文档 (${docStats.total} 篇)` : `Explore Docs (${docStats.total} pages)`}
              </a>
              <a className="btn btn-secondary" href="#starter">
                {isZh ? "生成 Gradle 配置" : "Mod Starter"}
              </a>
            </div>

          </div>
        </NebulaBackground>
      </section>

      <div className="container home-intro">
        <dl className="hero-stats">
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "Gradle 子模块" : "Gradle Modules"}</dt>
            <dd className="hero-stat-value">18+</dd>
          </div>
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "双语工程文档" : "Bilingual Docs"}</dt>
            <dd className="hero-stat-value">{docStats.total} × 2</dd>
          </div>
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "原生格式管线" : "Model Pipelines"}</dt>
            <dd className="hero-stat-value">8+</dd>
          </div>
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "核心依赖注入" : "Compile-Time DI"}</dt>
            <dd className="hero-stat-value">Micronaut 4.9</dd>
          </div>
        </dl>

        <section className="home-code" aria-labelledby="home-code-heading">
          <h2 id="home-code-heading">{isZh ? "代码示例" : "Code examples"}</h2>
          <CodeTabs
            items={heroTabItems}
            ariaLabel={isZh ? "KasugaLibNext 代码示例切换" : "KasugaLibNext code examples"}
            isZh={isZh}
          />
        </section>
      </div>

      <section className="home-section" aria-labelledby="pillars-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="pillars-heading">{isZh ? "核心能力" : "Core capabilities"}</h2>
            <p className="section-sub">
              {isZh
                ? "像 Eclipse Vert.x 一样只取所需：核心与渲染抽象保持零 MC 污染，物理、脚本、数据驱动和 Create 集成之间通过明确接口协作。"
                : "Like Eclipse Vert.x, pick only the building blocks you need: pure JVM rendering & formula cores stay decoupled from Minecraft, bridged through explicit contracts."}
            </p>
          </header>

          <div className="pillars-grid">
            {pillars.map((p) => {
              const href = `${docsBase}/${p.docSlug}`;
              return (
                <article key={p.id} className="pillar-card">
                  <h3>{p.title}</h3>
                  <p className="muted">{p.body}</p>
                  <div className="pillar-meta">
                    <span className="pillar-modules">{p.modules}</span>
                    <a className="pillar-link" href={href} onClick={(e) => onNavClick(e, href)}>
                      {p.linkText} →
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="arch-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="arch-heading">{isZh ? "从游戏 Tick 到 GPU 绘制" : "From game tick to GPU draw"}</h2>
            <p className="section-sub">
              {isZh
                ? "遵循线程封闭 + 有界无锁移交 + 分代原子发布三条原则，拒绝主线程卡顿与渲染帧污染逻辑状态。点击下方任意阶段查看源码级契约。"
                : "Built on thread confinement, bounded non-blocking handoff, and atomic generation swaps. Click any stage below to inspect its exact invariants."}
            </p>
          </header>

          <ArchitectureFlow lang={lang} />
        </div>
      </section>

      <section id="starter" className="home-section" tabIndex={-1} aria-labelledby="starter-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="starter-heading">{isZh ? "生成模组配置" : "Configure a mod"}</h2>
            <p className="section-sub">
              {isZh
                ? "参考 start.vertx.io 的模块化选择体验：根据你的模组需要勾选能力，实时生成对齐当前仓库基线（MC 1.21.1 · NeoForge 21.1.268）的 settings.gradle、build.gradle 与主类。"
                : "Inspired by start.vertx.io: choose your build strategy and capabilities to generate ready-to-run settings.gradle, build.gradle, and @Mod bootstrap code aligned with MC 1.21.1 / NeoForge 21.1.268."}
            </p>
          </header>

          <ModStarter lang={lang} />
        </div>
      </section>

      <section className="home-section" aria-labelledby="ecosystem-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="ecosystem-heading">{isZh ? "模块生态" : "Modules and integrations"}</h2>
            <p className="section-sub">
              {isZh
                ? "聚合产物 kasuga-library-*-all.jar 通过 builder.kasuga.monorepo 与 Shadow 重定位打包为单一模组层，同时允许纯 JVM 模块独立运行单测与验证。"
                : "The unified kasuga-library-*-all.jar merges runtime modules cleanly via builder.kasuga.monorepo & Shadow relocation, while pure-JVM cores execute tests outside Minecraft."}
            </p>
          </header>

          <ModuleExplorer lang={lang} />
        </div>
      </section>

      <section className="home-section" aria-labelledby="evidence-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="evidence-heading">{isZh ? "基准测试与下游项目" : "Benchmarks and downstream usage"}</h2>
            <p className="section-sub">
              {isZh
                ? "每一项性能数据均取自仓库内可复现的基准脚本（scripts/benchmark-vfs.py、WardrobeExample、Nebula 4K60 烟测），不做空泛宣传。"
                : "Every metric below comes from reproducible benchmark harnesses inside the repository — zero marketing fluff."}
            </p>
          </header>

          <div className="benchmarks-grid">
            <div className="bench-card">
              <h3>{isZh ? "代表性子系统实测指标" : "Representative Subsystem Metrics"}</h3>
              <div className="bench-list">
                {benchmarks.map((b) => (
                  <div key={b.label}>
                    <div className="bench-row-top">
                      <span>{b.label}</span>
                      <span className="bench-metric">{b.metric}</span>
                    </div>
                    <div className="bench-track" aria-hidden="true">
                      <div className="bench-fill" style={{ "--fill": b.fill }} />
                    </div>
                    <p className="muted" style={{ fontSize: "0.8rem", marginBlockStart: "0.28rem" }}>
                      {b.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <article className="consumer-card">
              <h3>KuaYue（跨越）2.0.0</h3>
              <p className="muted" style={{ fontSize: "0.85rem", fontFamily: "var(--font-mono)", marginBlockStart: "0.25rem" }}>
                cn.kycraft.kuayue · Minecraft 1.21.1 · NeoForge 21.1.268
              </p>
              <blockquote className="consumer-quote">
                {isZh
                  ? 'KuaYue 通过 Gradle includeBuild("../KasugaLibNext") 直接消费 KasugaLibNext 源码树，覆盖 core、decoration、train-parts、scheduling 与 ui 五大子模块。'
                  : 'KuaYue consumes KasugaLibNext directly via Gradle composite build across its core, decoration, train-parts, scheduling, and ui subprojects.'}
              </blockquote>
              <ul className="arch-inspector-list">
                <li>ModApplicationContext + RegistryGroup / BlockReg / RpcApi / @BeanOnlyIn</li>
                <li>DataDrivenRegistrationProviders v2 + {isZh ? "自定义 TrackTypeHandler" : "custom TrackTypeHandler"}</li>
                <li>Create RailwayData / BogeySizeReg / ProxyBogeyVisual</li>
                <li>BlueprintBlockRenderer {isZh ? "消费 BlockDimensions 与 BlockModelSource" : "consuming BlockDimensions & BlockModelSource"}</li>
              </ul>
              <p style={{ marginBlockStart: "1.15rem" }}>
                <a className="pillar-link" href={`${docsBase}/meta/users`} onClick={(e) => onNavClick(e, `${docsBase}/meta/users`)}>
                  {isZh ? "查看完整集成证据 →" : "Inspect full consumer evidence →"}
                </a>
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="docs-portal-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="docs-portal-heading">
              {isZh ? `${docStats.total} 篇技术文档，从入门到渲染原理` : `${docStats.total} Engineering Docs, From Quickstart to Internals`}
            </h2>
            <p className="section-sub">
              {isZh
                ? "全站文档直接由 KasugaLibNext/doc 编译生成，内建跨页全文搜索（⌘K）、Mermaid 架构图渲染、代码高亮与中英文精确互跳。"
                : "Compiled straight from KasugaLibNext/doc with instant modal search (⌘K), Mermaid diagrams, highlight.js syntax colors, and exact ZH/EN pairing."}
            </p>
          </header>

          <div className="docs-entry-grid">
            {docsEntries.map((d) => {
              const href = `${docsBase}/${d.slug}`;
              return (
                <a key={d.slug} className="docs-entry-card" href={href} onClick={(e) => onNavClick(e, href)}>
                  <span className="docs-entry-count">{d.count}</span>
                  <h3>{d.title}</h3>
                  <p className="muted" style={{ fontSize: "0.9rem" }}>
                    {d.desc}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
