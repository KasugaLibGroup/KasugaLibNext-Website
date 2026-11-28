import { useEffect } from "react";
import { ModuleExplorer } from "../components/ModuleExplorer.jsx";

export function ModulesPage({ lang }) {
  const isZh = lang === "zh";

  useEffect(() => {
    document.title = isZh ? "模块生态 — KasugaLibNext" : "Modules & Ecosystem — KasugaLibNext";
  }, [isZh]);

  return (
    <section className="home-section" aria-labelledby="modules-page-title">
      <div className="container">
        <header className="section-head">
          <h1 id="modules-page-title">
            {isZh ? "KasugaLibNext 模块架构与依赖边界" : "KasugaLibNext Module Architecture & Boundaries"}
          </h1>
          <p className="section-sub">
            {isZh
              ? "全部子工程均以 Java 21 工具链编译；纯 JVM 核心严格隔离 Minecraft 与 OpenGL 依赖，客户端扩展通过条件 Mixin 与 @BeanOnlyIn 隔离。"
              : "Compiled on Java 21 toolchains: pure-JVM cores strictly isolate Minecraft/OpenGL dependencies while client adapters isolate via conditional Mixins and @BeanOnlyIn."}
          </p>
        </header>

        <ModuleExplorer lang={lang} />
      </div>
    </section>
  );
}
