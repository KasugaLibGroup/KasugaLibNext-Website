import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useViewNavigate } from "../hooks/useViewNavigate.js";

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

function renderHighlighted(text, terms) {
  if (!terms.length) return text;
  const escaped = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return text;
  const re = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = String(text).split(re);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? <mark key={idx}>{part}</mark> : part
  );
}

export function SearchDialog({ lang, isOpen, onClose }) {
  const isZh = lang === "zh";
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const viewNavigate = useViewNavigate();

  const [query, setQuery] = useState("");
  const [index, setIndex] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const loadedLangRef = useRef(null);

  const closeWithAnimation = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || dialog.hasAttribute("data-closing")) {
      onClose();
      return;
    }

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const anims = dialog.getAnimations({ subtree: true });
      if (anims.length > 0) {
        await Promise.race([
          Promise.allSettled(anims.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400))
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
  }, [onClose]);

  // Open / close native modal dialog cleanly via ref
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.removeAttribute("data-closing");
        dialog.showModal();
        inputRef.current?.focus();
      }
    } else if (dialog.open) {
      closeWithAnimation();
    }
  }, [isOpen, closeWithAnimation]);

  // Lazy load search index for active language when opened
  useEffect(() => {
    if (!isOpen || loadedLangRef.current === lang) return;
    const base = import.meta.env.BASE_URL || "/";
    fetch(`${base}search-index.${lang}.json`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        loadedLangRef.current = lang;
        setIndex(data);
      })
      .catch(() => setIndex([]));
  }, [isOpen, lang]);

  // Wire dialog native cancel / close + closedby="any" light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCancel = (event) => {
      event.preventDefault();
      closeWithAnimation();
    };
    const onNativeClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onNativeClose);

    let cleanupOutside = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) closeWithAnimation();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onNativeClose);
      cleanupOutside();
    };
  }, [closeWithAnimation, onClose]);

  const { results, terms } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        terms: [],
        results: index.slice(0, 8).map((entry) => ({
          ...entry,
          snippet: entry.headings?.slice(0, 4).join(" / ") || entry.summary?.slice(0, 150) || ""
        }))
      };
    }

    const termList = q.split(/\s+/).filter(Boolean);
    const scored = [];

    for (const entry of index) {
      const titleL = entry.title.toLowerCase();
      const headingsL = (entry.headings || []).join(" ").toLowerCase();
      const bodyL = (entry.summary || "").toLowerCase();
      const sectionL = (entry.section || "").toLowerCase();
      const urlL = entry.url.toLowerCase();

      let score = 0;
      let allMatched = true;
      for (const term of termList) {
        let hit = false;
        if (titleL.includes(term)) {
          score += titleL.startsWith(term) ? 14 : 9;
          hit = true;
        }
        if (headingsL.includes(term)) {
          score += 5;
          hit = true;
        }
        if (sectionL.includes(term) || urlL.includes(term)) {
          score += 3;
          hit = true;
        }
        if (bodyL.includes(term)) {
          score += 2;
          hit = true;
        }
        if (!hit) {
          allMatched = false;
          break;
        }
      }

      if (allMatched && score > 0) {
        let snippet = entry.summary || "";
        const firstIdx = bodyL.indexOf(termList[0]);
        if (firstIdx > 30) {
          snippet = "…" + snippet.slice(Math.max(0, firstIdx - 28), firstIdx + 135) + "…";
        } else {
          snippet = snippet.slice(0, 160);
        }
        scored.push({ ...entry, score, snippet });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return { terms: termList, results: scored.slice(0, 14) };
  }, [index, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, lang]);

  const selectResult = (event, url) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialogRef.current?.close();
    viewNavigate(url);
  };

  const onInputKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeWithAnimation();
      return;
    }
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && results[activeIdx]) {
      event.preventDefault();
      dialogRef.current?.close();
      viewNavigate(results[activeIdx].url);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="search-dialog"
      className="search-dialog"
      {...{ closedby: "any" }}
      aria-labelledby="search-dialog-title"
    >
      <div className="search-dialog-inner">
        <div className="search-dialog-head">
          <h1 id="search-dialog-title" className="visually-hidden">
            {isZh ? "搜索 KasugaLibNext 文档" : "Search KasugaLibNext Documentation"}
          </h1>
          <search>
            <label htmlFor="search-input" className="visually-hidden">
              {isZh ? "输入关键词搜索文档" : "Filter documentation pages"}
            </label>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              id="search-input"
              className="search-dialog-input inline-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={
                isZh
                  ? "搜索 120+ 篇双语文档：Shader DSL、WorldLights、ProxySession、VFS…"
                  : "Search 120+ bilingual docs: Shader DSL, WorldLights, ProxySession, VFS…"
              }
            />
          </search>
          <button
            type="button"
            className="search-dialog-close"
            onClick={closeWithAnimation}
            aria-label={isZh ? "关闭搜索框" : "Close search"}
          >
            Esc
          </button>
        </div>

        <div id="search-status" className="visually-hidden" aria-live="polite">
          {results.length === 0
            ? isZh
              ? "未找到匹配文档"
              : "No matching docs found"
            : isZh
              ? `找到 ${results.length} 条相关文档`
              : `${results.length} matching documents`}
        </div>

        <div id="search-results" className="search-results">
          {results.length === 0 ? (
            <p className="search-empty">
              {isZh
                ? "未找到匹配文档。试试搜索：Shader DSL、WorldLights、ProxySession、Box3D、VFS 或 Create。"
                : "No matching docs found. Try: Shader DSL, WorldLights, ProxySession, Box3D, VFS, or Create."}
            </p>
          ) : (
            results.map((item, i) => (
              <a
                key={item.url}
                href={item.url}
                className="search-result-item"
                aria-selected={i === activeIdx}
                onClick={(e) => selectResult(e, item.url)}
              >
                <div className="search-result-top">
                  <span className="search-result-title">{renderHighlighted(item.title, terms)}</span>
                  <span className="search-result-section">{item.section}</span>
                </div>
                <div className="search-result-snippet">{renderHighlighted(item.snippet, terms)}</div>
              </a>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
