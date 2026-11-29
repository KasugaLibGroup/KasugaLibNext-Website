import { Link } from "react-router-dom";
import { SITE_META } from "../data/site-content.mjs";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

export function Footer({ lang }) {
  const isZh = lang === "zh";
  const viewNavigate = useViewNavigate();
  const docsBase = isZh ? "/docs" : "/en/docs";
  const modulesPath = isZh ? "/modules" : "/en/modules";

  const onNav = (e, to) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    viewNavigate(to);
  };

  return (
    <footer id="app-footer" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h2>KasugaLibNext</h2>
            <p>
              {isZh
                ? `面向 Minecraft ${SITE_META.mcVersion} / NeoForge ${SITE_META.neoVersion}（Java ${SITE_META.javaVersion}）的模块化渲染、骨骼物理、数据驱动与 Create 集成基础库。`
                : `Modular rendering, skeletal physics, data-driven content, and Create 6 integration toolkit for Minecraft ${SITE_META.mcVersion} / NeoForge ${SITE_META.neoVersion} (Java ${SITE_META.javaVersion}).`}
            </p>
          </div>

          <div className="footer-col">
            <h2>{isZh ? "文档中心" : "Documentation"}</h2>
            <ul>
              <li>
                <a href={`${docsBase}/getting-started/README`} onClick={(e) => onNav(e, `${docsBase}/getting-started/README`)}>
                  {isZh ? "快速入门" : "Getting Started"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/guides/README`} onClick={(e) => onNav(e, `${docsBase}/guides/README`)}>
                  {isZh ? "任务指南" : "Guides"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/reference/README`} onClick={(e) => onNav(e, `${docsBase}/reference/README`)}>
                  API Reference
                </a>
              </li>
              <li>
                <a href={`${docsBase}/explanation/README`} onClick={(e) => onNav(e, `${docsBase}/explanation/README`)}>
                  {isZh ? "原理与设计" : "Explanations"}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>{isZh ? "核心生态" : "Ecosystem"}</h2>
            <ul>
              <li><Link to={isZh ? "/showcase" : "/en/showcase"}>{isZh ? "能力展示" : "Showcase"}</Link></li>
              <li>
                <a href={modulesPath} onClick={(e) => onNav(e, modulesPath)}>
                  {isZh ? "18+ 模块架构" : "18+ Module Stack"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/guides/nebula-demo`} onClick={(e) => onNav(e, `${docsBase}/guides/nebula-demo`)}>
                  {isZh ? "Nebula 4K60 演示" : "Nebula 4K60 Demo"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/guides/world-lights`} onClick={(e) => onNav(e, `${docsBase}/guides/world-lights`)}>
                  {isZh ? "世界空间光源" : "World-Space Lights"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/meta/users`} onClick={(e) => onNav(e, `${docsBase}/meta/users`)}>
                  {isZh ? "使用方（KuaYue）" : "Consumers (KuaYue)"}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>{isZh ? "仓库与授权" : "Project & Legal"}</h2>
            <ul>
              <li>
                <a href={SITE_META.repoUrl} target="_blank" rel="noopener noreferrer">
                  KasugaLibNext on GitHub ↗
                </a>
              </li>
              <li>
                <a href={SITE_META.docsRepoUrl} target="_blank" rel="noopener noreferrer">
                  {isZh ? "GitHub 上的文档 ↗" : "Documentation on GitHub ↗"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/meta/compatibility`} onClick={(e) => onNav(e, `${docsBase}/meta/compatibility`)}>
                  {isZh ? "版本兼容矩阵" : "Compatibility Matrix"}
                </a>
              </li>
              <li>
                <a href={`${docsBase}/meta/licensing`} onClick={(e) => onNav(e, `${docsBase}/meta/licensing`)}>
                  {isZh ? "许可证与再分发" : "Licensing & Redistribution"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            {isZh
              ? "KasugaLibGroup。核心模组保留所有权利。Box3D JNI 使用 LGPL-3.0-or-later，内嵌的 Box3D 和 Caliko 使用 MIT。"
              : "KasugaLibGroup. The core mod is All Rights Reserved. Box3D JNI uses LGPL-3.0-or-later, and the bundled Box3D and Caliko use MIT."}
          </span>
        </div>
      </div>
    </footer>
  );
}
