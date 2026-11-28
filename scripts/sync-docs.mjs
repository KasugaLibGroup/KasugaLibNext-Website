// Compiles all bilingual KasugaLibNext/doc Markdown pages + Mermaid diagrams
// into chunked JSON payloads for the React SPA and search index.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mdPathToSlug, renderMarkdown } from "./markdown.mjs";
import { flattenNav, loadNavTree } from "./nav-data.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, "..");
const docRoot = path.resolve(process.argv[2] ?? path.join(websiteRoot, "../KasugaLibNext/doc"));
const mkdocsPath = path.resolve(process.argv[3] ?? path.join(websiteRoot, "../KasugaLib-Documentation/mkdocs.yml"));

if (!fs.existsSync(path.join(docRoot, "README.md"))) {
  throw new Error(`No KasugaLibNext documentation found in ${docRoot}. Pass the path to its doc directory.`);
}

const generatedDir = path.join(websiteRoot, "src", "generated");
const publicDocsDir = path.join(websiteRoot, "public", "docs-data");
const publicDir = path.join(websiteRoot, "public");

fs.rmSync(publicDocsDir, { recursive: true, force: true });
fs.mkdirSync(generatedDir, { recursive: true });
fs.mkdirSync(path.join(publicDocsDir, "zh"), { recursive: true });
fs.mkdirSync(path.join(publicDocsDir, "en"), { recursive: true });

const navTree = loadNavTree(mkdocsPath, docRoot);
const flatPages = flattenNav(navTree);

// Collect any extra public doc pages not explicitly listed in navTree
const listedSet = new Set(flatPages.map((p) => p.mdPath));
const allDocPages = [...flatPages];
function walkDocs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "local") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDocs(full);
    } else if (entry.name.endsWith(".md") && !entry.name.endsWith(".en.md")) {
      const rel = path.relative(docRoot, full).replace(/\\/g, "/");
      if (!listedSet.has(rel)) {
        allDocPages.push({ type: "page", titleZh: rel, titleEn: rel, mdPath: rel, parents: [], unlisted: true });
      }
    }
  }
}
walkDocs(docRoot);

// Compute section stats for homepage
const stats = {
  total: flatPages.length,
  gettingStarted: flatPages.filter((p) => p.mdPath.startsWith("getting-started/")).length,
  guides: flatPages.filter((p) => p.mdPath.startsWith("guides/")).length,
  reference: flatPages.filter((p) => p.mdPath.startsWith("reference/")).length,
  explanation: flatPages.filter((p) => p.mdPath.startsWith("explanation/")).length,
  meta: flatPages.filter((p) => p.mdPath.startsWith("meta/")).length
};

// Annotate navTree nodes with slugs so React sidebar links work directly
function mapTreeSlugs(nodes) {
  return nodes.map((node) => {
    if (node.type === "page") {
      return {
        type: "page",
        slug: mdPathToSlug(node.mdPath),
        titleZh: node.titleZh,
        titleEn: node.titleEn
      };
    }
    return {
      type: "group",
      titleZh: node.titleZh,
      titleEn: node.titleEn,
      indexSlug: node.indexPath ? mdPathToSlug(node.indexPath) : null,
      children: mapTreeSlugs(node.children || [])
    };
  });
}

const searchIndex = { zh: [], en: [] };

for (const lang of ["zh", "en"]) {
  for (let idx = 0; idx < allDocPages.length; idx++) {
    const entry = allDocPages[idx];
    const slug = mdPathToSlug(entry.mdPath);
    const enCandidate = entry.mdPath.slice(0, -3) + ".en.md";
    const sourceFile = lang === "en" && fs.existsSync(path.join(docRoot, enCandidate)) ? enCandidate : entry.mdPath;
    const rawMd = fs.readFileSync(path.join(docRoot, sourceFile), "utf-8");

    const parsed = renderMarkdown(rawMd, { currentRelPath: entry.mdPath, lang });
    const navIdx = flatPages.findIndex((p) => p.mdPath === entry.mdPath);
    const prev = navIdx > 0 ? flatPages[navIdx - 1] : null;
    const next = navIdx >= 0 && navIdx < flatPages.length - 1 ? flatPages[navIdx + 1] : null;
    const displayTitle = parsed.title || (lang === "zh" ? entry.titleZh : entry.titleEn);

    const payload = {
      slug,
      lang,
      title: displayTitle,
      sourceMdFile: sourceFile,
      toc: parsed.toc,
      summary: parsed.summary,
      html: parsed.html,
      breadcrumbs: entry.parents.map((p) => ({
        title: lang === "zh" ? p.titleZh : p.titleEn,
        slug: p.indexPath ? mdPathToSlug(p.indexPath) : null
      })),
      prev: prev ? { slug: mdPathToSlug(prev.mdPath), title: lang === "zh" ? prev.titleZh : prev.titleEn } : null,
      next: next ? { slug: mdPathToSlug(next.mdPath), title: lang === "zh" ? next.titleZh : next.titleEn } : null
    };

    const outJsonPath = path.join(publicDocsDir, lang, `${slug}.json`);
    fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });
    fs.writeFileSync(outJsonPath, JSON.stringify(payload), "utf-8");

    if (!entry.unlisted) {
      const topSection = entry.parents[0]
        ? lang === "zh"
          ? entry.parents[0].titleZh
          : entry.parents[0].titleEn
        : lang === "zh"
          ? "文档首页"
          : "Docs";

      searchIndex[lang].push({
        slug,
        title: displayTitle,
        section: topSection,
        url: lang === "zh" ? `/docs/${slug}` : `/en/docs/${slug}`,
        headings: parsed.toc.map((t) => t.text),
        summary: parsed.summary
      });
    }
  }
}

fs.writeFileSync(
  path.join(generatedDir, "nav-data.json"),
  JSON.stringify(
    {
      stats,
      tree: mapTreeSlugs(navTree),
      slugs: allDocPages.map((p) => ({
        slug: mdPathToSlug(p.mdPath),
        titleZh: p.titleZh,
        titleEn: p.titleEn,
        unlisted: Boolean(p.unlisted)
      }))
    },
    null,
    2
  ),
  "utf-8"
);

fs.writeFileSync(path.join(publicDir, "search-index.zh.json"), JSON.stringify(searchIndex.zh), "utf-8");
fs.writeFileSync(path.join(publicDir, "search-index.en.json"), JSON.stringify(searchIndex.en), "utf-8");

console.log(`Synced ${allDocPages.length} ZH + ${allDocPages.length} EN docs (${flatPages.length} in sidebar tree).`);
