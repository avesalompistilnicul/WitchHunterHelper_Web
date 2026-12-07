// Rulebook viewer: the bundled PDF, opened at the referenced page with the source text highlighted.
// Uses PDF.js (vendor/pdfjs), loaded on first use.

const PDF_URL = "assets/rulebook/WitchHunter_Rulebook.pdf";
let pdfjsPromise = null;
let docPromise = null;
const textCache = new Map();

function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("../vendor/pdfjs/pdf.min.mjs").then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
      return lib;
    });
  }
  return pdfjsPromise;
}

export function loadDoc() {
  if (!docPromise) {
    docPromise = loadPdfjs().then((lib) =>
      lib.getDocument({
        url: new URL(`../${PDF_URL}`, import.meta.url).href,
        wasmUrl: new URL("../vendor/pdfjs/wasm/", import.meta.url).href,
      }).promise);
    docPromise.catch(() => { docPromise = null; });
  }
  return docPromise;
}

export const pdfUrl = (page) => `${PDF_URL}#page=${page}`;

// ----- Text search, tolerant of spacing, line breaks, hyphens, case and quote style -----

const SKIP = new Set(["-", "–", "—", "‐", "­"]);
function normChar(ch) {
  if (/\s/.test(ch) || SKIP.has(ch)) return "";
  if (ch === "’" || ch === "‘" || ch === "`") return "'";
  if (ch === "“" || ch === "”") return '"';
  return ch.toLowerCase();
}
const normalize = (s) => [...s].map(normChar).join("");

async function pageText(doc, n) {
  if (!textCache.has(n)) {
    textCache.set(n, doc.getPage(n).then(async (page) => {
      const content = await page.getTextContent();
      const items = content.items.filter((it) => typeof it.str === "string");
      // Normalized characters, each mapped back to its item and position in that item.
      const chars = [];
      const map = [];
      items.forEach((it, ii) => {
        [...it.str].forEach((ch, ci) => {
          const c = normChar(ch);
          for (const x of c) { chars.push(x); map.push([ii, ci]); }
        });
      });
      return { page, items, hay: chars.join(""), map };
    }));
  }
  return textCache.get(n);
}

/** Finds the quote, trying the expected page first. Returns { page: n, rects: [[x, y, w, h] as fractions of the page] }. */
export async function findQuote(doc, quote, preferred) {
  const needle = normalize(quote);
  if (!needle) return null;
  const order = [preferred, ...Array.from({ length: doc.numPages }, (_, i) => i + 1).filter((n) => n !== preferred)]
    .filter((n) => n >= 1 && n <= doc.numPages);
  for (const n of order) {
    const t = await pageText(doc, n);
    const at = t.hay.indexOf(needle);
    if (at < 0) continue;
    const [i0, c0] = t.map[at];
    const [i1, c1] = t.map[at + needle.length - 1];
    const vp = t.page.getViewport({ scale: 1 });
    const rects = [];
    for (let ii = i0; ii <= i1; ii++) {
      const it = t.items[ii];
      const len = [...it.str].length;
      if (!len || !it.width) continue;
      const from = ii === i0 ? c0 : 0;
      const to = ii === i1 ? c1 + 1 : len;
      const [, b, , d, e, f] = it.transform;
      const fontH = Math.hypot(b, d) || it.height || 8;
      const x0 = e + (it.width * from) / len;
      const x1 = e + (it.width * to) / len;
      const r = [...toViewport(vp, x0, f - fontH * 0.25), ...toViewport(vp, x1, f + fontH * 0.9)];
      const x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]);
      rects.push([x / vp.width, y / vp.height, Math.abs(r[2] - r[0]) / vp.width, Math.abs(r[3] - r[1]) / vp.height]);
    }
    return { page: n, rects: mergeLines(rects) };
  }
  return null;
}

function toViewport(vp, x, y) {
  const [a, b, c, d, e, f] = vp.transform;
  return [a * x + c * y + e, b * x + d * y + f];
}

/** Joins pieces on the same line into one highlight per line. */
function mergeLines(rects) {
  const out = [];
  for (const r of rects) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[1] - r[1]) < 0.006 && r[0] >= last[0] - 0.01) {
      const x1 = Math.max(last[0] + last[2], r[0] + r[2]);
      last[1] = Math.min(last[1], r[1]);
      last[3] = Math.max(last[3], r[3]);
      last[2] = x1 - last[0];
    } else out.push([...r]);
  }
  return out;
}

// ----- Viewer -----

/**
 * Renders the rulebook into `scroller` (a scrolling element) and reports progress with `status(kind, page)`.
 * Returns a cleanup function.
 */
export function mountViewer(scroller, ref, status) {
  let disposed = false;
  let zoom = 1;
  let observer = null;
  const pages = [];

  const pageWidth = () => Math.min(scroller.clientWidth - 16, 860) * zoom;

  function layout(aspect) {
    const w = pageWidth();
    for (const p of pages) {
      p.el.style.width = `${w}px`;
      p.el.style.height = `${w * aspect}px`;
    }
  }

  async function renderPage(doc, p) {
    if (p.rendering || p.renderedWidth === pageWidth()) return;
    p.rendering = true;
    const width = pageWidth();
    try {
      const page = await doc.getPage(p.n);
      const base = page.getViewport({ scale: 1 });
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const vp = page.getViewport({ scale: (width / base.width) * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      await page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
      if (disposed) return;
      p.el.querySelector("canvas")?.remove();
      p.el.prepend(canvas);
      p.renderedWidth = width;
    } catch (e) {
      console.warn("Page render failed", p.n, e);
    } finally {
      p.rendering = false;
    }
  }

  const ready = (async () => {
    status("searching");
    let doc;
    try {
      doc = await loadDoc();
    } catch (e) {
      console.error(e);
      status("missing");
      return null;
    }
    if (disposed) return null;
    const first = await doc.getPage(1);
    const v = first.getViewport({ scale: 1 });
    const aspect = v.height / v.width;
    const wrap = document.createElement("div");
    wrap.className = "pdf-pages";
    for (let n = 1; n <= doc.numPages; n++) {
      const el = document.createElement("div");
      el.className = "pdf-page";
      el.dataset.page = n;
      el.innerHTML = `<span class="pdf-page-num">${n}</span>`;
      wrap.append(el);
      pages.push({ n, el, renderedWidth: 0, rendering: false });
    }
    scroller.append(wrap);
    layout(aspect);

    observer = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) renderPage(doc, pages[Number(en.target.dataset.page) - 1]);
      }
    }, { root: scroller, rootMargin: "800px 0px" });
    pages.forEach((p) => observer.observe(p.el));

    const target = Math.min(Math.max(ref.page, 1), doc.numPages);
    let found = null;
    try { found = await findQuote(doc, ref.quote, target); } catch (e) { console.warn(e); }
    if (disposed) return null;
    const page = found ? found.page : target;
    const p = pages[page - 1];
    if (found) {
      for (const [x, y, w, h] of found.rects) {
        const mark = document.createElement("div");
        mark.className = "pdf-mark";
        Object.assign(mark.style, { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` });
        p.el.append(mark);
      }
      status("found", page);
    } else {
      status("notFound", page);
    }
    await renderPage(doc, p);
    const top = found && found.rects.length ? found.rects[0][1] : 0;
    scroller.scrollTop = p.el.offsetTop + p.el.offsetHeight * top - scroller.clientHeight * 0.3;
    return { doc, aspect };
  })();

  const onResize = () => ready.then((r) => {
    if (!r || disposed) return;
    const anchor = anchorFraction();
    layout(r.aspect);
    restoreAnchor(anchor);
    pages.forEach((p) => { if (isNear(p.el)) renderPage(r.doc, p); });
  });

  function anchorFraction() {
    return scroller.scrollHeight ? scroller.scrollTop / scroller.scrollHeight : 0;
  }
  function restoreAnchor(f) {
    scroller.scrollTop = f * scroller.scrollHeight;
  }
  function isNear(el) {
    const a = el.offsetTop, b = a + el.offsetHeight;
    return b > scroller.scrollTop - 800 && a < scroller.scrollTop + scroller.clientHeight + 800;
  }

  window.addEventListener("resize", onResize);

  return {
    zoomBy(factor) {
      zoom = Math.min(Math.max(zoom * factor, 0.6), 3);
      onResize();
    },
    destroy() {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
    },
  };
}
