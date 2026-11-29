# KasugaLibNext Website

Modern React 19 + Vite introduction website and bilingual documentation hub (`zh-CN` / `en`) for **KasugaLibNext**.

## Features

- **Developer overview**: Swiss-style grid and a muted rendering reel with pause and replay controls. The page includes a code switcher (`Registry DSL`, `WorldLights`, `Shader DSL`, `Data-Driven v2`), 6 capability pillars, an interactive architecture inspector, a Gradle/Java configurator, a module explorer, benchmarks, and the `KuaYue` consumer spotlight.
- **Rendering showcase** at `/showcase` and `/en/showcase`. Watch Nebula Warp Flight, Dustlight, and Gravity Reversal. Each demo links to its related guide.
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

## Rendering footage

The MP4 files and posters live in `public/media/` and are copied into `dist/media/` by the website build. The Minecraft client and FFmpeg are needed to record or replace footage.

- **Nebula Warp Flight** (15 seconds, 720p60) uses an OBJ starship and a custom volumetric nebula pipeline to render a warp sequence and its wake.
- **Dustlight** (20 seconds) uses a depth-aware GLSL pass to integrate light through the fog in a stone gallery.
- **Gravity Reversal** (14 seconds) uses Box3D to simulate 21 rigid bodies as gravity flips and returns. Minecraft block displays render the bodies under Iris.

The homepage reel uses footage from all three clips. Dustlight and Gravity Reversal are 1080p30 captures with Iris 1.8.12, Sodium 0.6.13, and Complementary Unbound r5.9.3. Nebula uses the capture workflow documented in the KasugaLibNext `examples/nebula-sim/README.md`.

To record Dustlight and Gravity Reversal from KasugaLibNext, use Java 21 and FFmpeg. In a disposable client directory, install the compatible Iris and Sodium JARs in `mods/` and place the shader pack in `shaderpacks/`.

```bash
scripts/run-headless-client.sh \
  -PkasugaFilm=dustlight,gravity \
  -PkasugaRendererMods=false \
  -PkasugaClientDirectory=/path/to/disposable-client \
  -PkasugaFilmShaderpack=shaderpacks/ComplementaryUnbound_r5.9.3.zip
```

The client creates a recording world and writes MP4s to `debug/films/` under the client directory. Pass `-PkasugaFilmPreview=true` to sample the start, middle, and end of each film. Set `-PkasugaFilmFfmpeg=/path/to/ffmpeg` when FFmpeg is outside the client's `PATH`.
