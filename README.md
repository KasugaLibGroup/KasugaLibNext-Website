# KasugaLibNext Website

Modern React 19 + Vite introduction website and bilingual documentation hub (`zh-CN` / `en`) for **KasugaLibNext**.

## Features

- **Developer overview**: Swiss-style grid and a muted Nebula background that plays once and holds on a selected still. The page includes a code switcher (`Registry DSL`, `WorldLights`, `Shader DSL`, `Data-Driven v2`), 6 capability pillars, interactive 4-stage architecture pipeline inspector, **Start a KasugaLibNext Mod** Gradle/Java configurator, filterable 18+ module explorer, reproducible subsystem benchmarks, and `KuaYue` consumer spotlight.
- **Full Bilingual Documentation Hub (248 pages: 124 ZH + 124 EN)**:
  - Compiled from KasugaLibNext's bilingual Markdown into checked-in page data and search indexes. Code examples and documentation use Cascadia Code and share the same syntax colors.
  - Interactive **Mermaid** diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`) dynamically lazy-loaded via official `mermaid` only when needed.
  - Modal full-text search (`⌘K` / `/`) built on native `<dialog>`.
  - Responsive 3-column reader with collapsible sidebar, mobile swipeable navigation drawer (`popover="manual"` + `scroll-snap-type: x mandatory`), and right-hand TOC scrollspy (`scroll-target-group: auto` + `:target-current`).
- **Modern Web Standards**:
  - Paper-colored documentation and module index by default, with dark and system modes.
  - Keyboard navigation, focus indicators, reduced-motion and forced-colors support.

## Commands

```bash
npm ci
npm run dev      # Start the Vite development server
npm run build    # Bundle the site and generate static route entry points
npm run preview  # Preview production dist/ locally
```

The website builds from the documentation snapshot in this repository. Run `npm run sync-docs` to refresh it from sibling checkouts of KasugaLibNext and KasugaLib-Documentation. For custom checkout locations, pass the source directory and navigation file explicitly.

```bash
npm run sync-docs -- /path/to/KasugaLibNext/doc /path/to/KasugaLib-Documentation/mkdocs.yml
```

Commit the updated `public/docs-data/`, `public/search-index.*.json`, and `src/generated/nav-data.json` with each snapshot refresh.
