// Extracts the complete bilingual navigation tree from KasugaLib-Documentation/mkdocs.yml
// (with a deterministic fallback) and registers newly added public pages such as data-driven/shapes.md.

import fs from "node:fs";
import path from "node:path";

function parseMkdocsConfig(mkdocsPath) {
  const raw = fs.readFileSync(mkdocsPath, "utf-8");
  const lines = raw.split(/\r?\n/);

  // 1. Parse nav_translations
  const translations = {};
  let inTrans = false;
  for (const line of lines) {
    if (/^\s+nav_translations:\s*$/.test(line)) {
      inTrans = true;
      continue;
    }
    if (inTrans) {
      if (/^\S/.test(line) || /^\s{0,8}markdown_extensions:/.test(line)) {
        inTrans = false;
        continue;
      }
      const m = line.match(/^\s{12}([^:#][^:]*):\s*(.+?)\s*$/);
      if (m) {
        let key = m[1].trim();
        let val = m[2].trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        translations[key] = val;
      }
    }
  }

  // 2. Parse nav YAML subtree
  const navStart = lines.findIndex((l) => /^nav:\s*$/.test(l));
  const navEnd = lines.findIndex((l, idx) => idx > navStart && /^markdown_extensions:\s*$/.test(l));
  const navLines = lines.slice(navStart + 1, navEnd > 0 ? navEnd : undefined);

  const root = [];
  const stack = [{ indent: -1, children: root }];

  for (const line of navLines) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const indent = line.match(/^(\s*)/)[1].length;
    const stripped = line.trim();
    if (!stripped.startsWith("- ")) continue;
    const itemText = stripped.slice(2).trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1];

    if (itemText.endsWith(":")) {
      const title = itemText.slice(0, -1).trim();
      const group = { type: "group", titleZh: title, titleEn: translations[title] || title, children: [] };
      parent.children.push(group);
      stack.push({ indent, children: group.children, group });
    } else if (itemText.includes(": ")) {
      const sepIdx = itemText.indexOf(": ");
      const label = itemText.slice(0, sepIdx).trim();
      const mdPath = itemText.slice(sepIdx + 2).trim();
      parent.children.push({
        type: "page",
        titleZh: label,
        titleEn: translations[label] || label,
        mdPath
      });
    } else {
      // Bare index path (e.g. getting-started/README.md)
      if (parent.group && !parent.group.indexPath) {
        parent.group.indexPath = itemText;
      } else {
        parent.children.push({
          type: "page",
          titleZh: itemText,
          titleEn: itemText,
          mdPath: itemText
        });
      }
    }
  }

  // Ensure reference/data-driven/shapes.md is included if missing from mkdocs.yml
  const ensureShapes = (nodes) => {
    for (const node of nodes) {
      if (node.type === "group" && node.indexPath === "reference/data-driven/README.md") {
        const hasShapes = node.children.some((c) => c.mdPath === "reference/data-driven/shapes.md");
        if (!hasShapes) {
          node.children.splice(2, 0, {
            type: "page",
            titleZh: "数据驱动形状（shapes）",
            titleEn: "Data-Driven Shapes",
            mdPath: "reference/data-driven/shapes.md"
          });
        }
      }
      if (node.children) ensureShapes(node.children);
    }
  };
  ensureShapes(root);

  return root;
}

export function loadNavTree(mkdocsPath, docRoot) {
  if (fs.existsSync(mkdocsPath)) {
    return parseMkdocsConfig(mkdocsPath);
  }

  // Fallback: auto-discover from docRoot
  const discover = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    const list = [];
    for (const entry of entries) {
      if (entry.name === "local") continue;
      const full = path.join(dir, entry.name);
      const rel = path.relative(docRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        const children = discover(full);
        const idx = children.find((c) => c.mdPath === `${rel}/README.md`);
        list.push({
          type: "group",
          titleZh: entry.name,
          titleEn: entry.name,
          indexPath: idx ? idx.mdPath : undefined,
          children: children.filter((c) => c.mdPath !== `${rel}/README.md`)
        });
      } else if (entry.name.endsWith(".md") && !entry.name.endsWith(".en.md")) {
        list.push({ type: "page", titleZh: entry.name, titleEn: entry.name, mdPath: rel });
      }
    }
    return list;
  };
  return discover(docRoot);
}

export function flattenNav(nodes, out = [], parents = []) {
  for (const node of nodes) {
    if (node.type === "page") {
      out.push({ ...node, parents });
    } else if (node.type === "group") {
      if (node.indexPath) {
        out.push({
          type: "page",
          titleZh: node.titleZh,
          titleEn: node.titleEn,
          mdPath: node.indexPath,
          parents
        });
      }
      flattenNav(node.children || [], out, [...parents, { titleZh: node.titleZh, titleEn: node.titleEn, indexPath: node.indexPath }]);
    }
  }
  return out;
}
