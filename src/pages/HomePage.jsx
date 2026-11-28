import { useEffect, useMemo } from "react";
import { ArchitectureFlow } from "../components/ArchitectureFlow.jsx";
import { CodeTabs } from "../components/CodeTabs.jsx";
import { ModStarter } from "../components/ModStarter.jsx";
import { NebulaBackground } from "../components/NebulaBackground.jsx";
import { ModuleExplorer } from "../components/ModuleExplorer.jsx";
import { BENCHMARKS, HERO_CODE_TABS, PILLARS } from "../data/site-content.mjs";
import navData from "../generated/nav-data.json";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

export function HomePage({ lang }) {
  const isZh = lang === "zh";
  const viewNavigate = useViewNavigate();

  useEffect(() => {
    document.title = isZh
      ? "KasugaLibNext | Minecraft 1.21.1 NeoForge 模组开发库"
      : "KasugaLibNext | Modding library for Minecraft 1.21.1 NeoForge";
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
        { title: "入门", count: `${docStats.gettingStarted} 篇`, desc: "准备开发环境，用 Gradle 接入 KasugaLibNext，跑起来一个最小模组。", slug: "getting-started/README" },
        { title: "使用指南", count: `${docStats.guides} 篇`, desc: "跟着示例加光源、显示蓝图、接入 Proxy 或制作 Create 车厢。也可以试试 Nebula 4K60 演示。", slug: "guides/README" },
        { title: "API 参考", count: `${docStats.reference} 篇`, desc: "查注册、着色器、模型、物理、资源文件、脚本和 Create 的接口。", slug: "reference/README" },
        { title: "实现原理", count: `${docStats.explanation} 篇`, desc: "看游戏线程、动画和渲染怎么配合，以及 Proxy 如何接入模型。", slug: "explanation/README" },
        { title: "项目说明", count: `${docStats.meta} 篇`, desc: "查版本兼容性、许可证、已知限制、测试结果和 KuaYue 的接入方式。", slug: "meta/README" }
      ]
    : [
        { title: "Getting started", count: `${docStats.gettingStarted} pages`, desc: "Set up your tools, add KasugaLibNext in Gradle, and run a minimal mod.", slug: "getting-started/README" },
        { title: "Guides", count: `${docStats.guides} pages`, desc: "Add lights, display blueprints, use Proxy, or build a Create carriage. You can also try the Nebula 4K60 demo.", slug: "guides/README" },
        { title: "API reference", count: `${docStats.reference} pages`, desc: "Look up APIs for registration, shaders, models, physics, resources, scripts, and Create.", slug: "reference/README" },
        { title: "How it works", count: `${docStats.explanation} pages`, desc: "See how the game thread, animation, and rendering work together, and how Proxy connects models to the game.", slug: "explanation/README" },
        { title: "Project notes", count: `${docStats.meta} pages`, desc: "Check compatible versions, licenses, known limits, test results, and how KuaYue uses the library.", slug: "meta/README" }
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
            <h1 id="hero-heading">KasugaLibNext</h1>

            <p className="hero-lead">
              {isZh
                ? "KasugaLibNext 是一个 Minecraft 1.21.1 NeoForge 模组开发库。你可以用它注册方块和物品、加载模型、做动画和光照，也可以给 Create 6 加轨道和转向架。需要哪部分，就用哪部分。"
                : "KasugaLibNext is a modding library for Minecraft 1.21.1 with NeoForge. Use it to register blocks and items, load and animate models, add lighting, or build tracks and bogeys for Create 6. Pick the parts your mod needs."}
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
                {isZh ? `看文档（${docStats.total} 篇）` : `Read the docs (${docStats.total} pages)`}
              </a>
              <a className="btn btn-secondary" href="#starter">
                {isZh ? "生成 Gradle 配置" : "Generate Gradle files"}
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
            <dt className="hero-stat-label">{isZh ? "中英文文档" : "Chinese and English docs"}</dt>
            <dd className="hero-stat-value">{docStats.total} × 2</dd>
          </div>
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "模型加载管线" : "Model pipelines"}</dt>
            <dd className="hero-stat-value">8+</dd>
          </div>
          <div className="hero-stat">
            <dt className="hero-stat-label">{isZh ? "依赖注入" : "Dependency injection"}</dt>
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
            <h2 id="pillars-heading">{isZh ? "能用它做什么" : "What you can build"}</h2>
            <p className="section-sub">
              {isZh
                ? "渲染核心和公式计算都可以脱离 Minecraft 运行。模组可以通过各自的接口接入物理、脚本、数据驱动和 Create。"
                : "The rendering core and formula evaluator can run outside Minecraft. Mods can use the APIs for physics, scripting, data-driven content, and Create integration."}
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
            <h2 id="arch-heading">{isZh ? "游戏是怎么画出这一帧的" : "How the game draws a frame"}</h2>
            <p className="section-sub">
              {isZh
                ? "游戏线程按固定节奏更新动画和物理。渲染线程用这些结果绘制每一帧。脚本任务单独排队，在另一个线程运行。"
                : "The game thread updates animation and physics at regular intervals. The render thread uses those results to draw each frame. Scripts run from a separate queue on their own thread."}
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
                ? "填好模组 ID，选一下怎么接入 KasugaLibNext，再勾选要用的功能。生成的 settings.gradle、build.gradle 和 Java 入口类会跟着更新。示例面向 Minecraft 1.21.1 和 NeoForge 21.1.268。"
                : "Enter your mod ID, choose how to add KasugaLibNext, and pick the features you want. The settings.gradle, build.gradle, and Java entry point update as you go. The examples target Minecraft 1.21.1 and NeoForge 21.1.268."}
            </p>
          </header>

          <ModStarter lang={lang} />
        </div>
      </section>

      <section className="home-section" aria-labelledby="ecosystem-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="ecosystem-heading">{isZh ? "模块列表" : "Modules"}</h2>
            <p className="section-sub">
              {isZh
                ? "发布时会把运行所需的模块打进同一个 kasuga-library-*-all.jar。只依赖 Java 的模块可以单独跑测试，省去启动游戏的步骤。"
                : "The release packages the runtime modules into one kasuga-library-*-all.jar. Modules that only need Java can run their tests without starting Minecraft."}
            </p>
          </header>

          <ModuleExplorer lang={lang} />
        </div>
      </section>

      <section className="home-section" aria-labelledby="evidence-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="evidence-heading">{isZh ? "测试结果和使用案例" : "Benchmarks and an example mod"}</h2>
            <p className="section-sub">
              {isZh
                ? "下面是虚拟文件系统（VFS）、模型缓存和 Nebula 演示的测试结果。测试用的脚本和示例都在 KasugaLibNext 仓库里。"
                : "These results come from tests of the virtual file system (VFS), the model cache, and the Nebula demo. The test scripts and examples are in the KasugaLibNext repository."}
            </p>
          </header>

          <div className="benchmarks-grid">
            <div className="bench-card">
              <h3>{isZh ? "性能测试" : "Performance tests"}</h3>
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
                cn.kycraft.kuayue / Minecraft 1.21.1 / NeoForge 21.1.268
              </p>
              <blockquote className="consumer-quote">
                {isZh
                  ? '跨越是一个铁路模组。它用 Gradle 的 includeBuild("../KasugaLibNext") 直接从源码构建 KasugaLibNext。'
                  : 'KuaYue is a railway mod. It uses Gradle’s includeBuild("../KasugaLibNext") to build the library from source.'}
              </blockquote>
              <ul className="arch-inspector-list">
                <li>{isZh ? "注册方块和网络消息，分别加载客户端和服务端组件。" : "Registers blocks and network messages and loads client and server components separately."}</li>
                <li>{isZh ? "用 Data-Driven v2 和自定义 TrackTypeHandler 从资源包读取轨道配置。" : "Loads track definitions from resource packs with Data-Driven v2 and a custom TrackTypeHandler."}</li>
                <li>{isZh ? "用 Create 的铁路接口添加轨道和转向架。" : "Adds tracks and bogeys through Create’s railway APIs."}</li>
                <li>{isZh ? "用模型和方块尺寸数据绘制蓝图预览。" : "Uses model and block dimensions to draw blueprint previews."}</li>
              </ul>
              <p style={{ marginBlockStart: "1.15rem" }}>
                <a className="pillar-link" href={`${docsBase}/meta/users`} onClick={(e) => onNavClick(e, `${docsBase}/meta/users`)}>
                  {isZh ? "看跨越怎么接入 →" : "See how KuaYue uses it →"}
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
              {isZh ? `${docStats.total} 篇开发文档` : `${docStats.total} developer docs`}
            </h2>
            <p className="section-sub">
              {isZh
                ? "文档来自 KasugaLibNext/doc，有代码示例和流程图。按 ⌘K 可以搜索全文，也可以在同一篇文档里切换中英文。"
                : "The docs come from KasugaLibNext/doc and include code examples and diagrams. Press ⌘K to search, or switch languages to open the same page in Chinese or English."}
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
