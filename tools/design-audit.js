/* Design audit for the Webjoy house style (BLOG-STIJL.md). Run in the browser: window.__audit() -> list of violations. */
window.__audit = () => {
  // Rules: BLOG-STIJL.md and DESIGN-SYSTEM.md (huisstijl). Spacing is a 4pt grid; type comes from a fixed scale.
  const SPACE = [0, 4, 8, 12, 16, 20, 24, 32, 36, 48, 64, 80, 96, 128];
  const SIZES = [12, 14, 16, 17, 18, 19, 20, 24, 28, 32, 40, 52, 72];
  const PAIRS = new Set(["12/16", "14/16", "14/20", "14/24", "16/20", "16/24", "18/28", "20/24", "20/28", "24/28", "28/32", "28/36", "32/36", "40/44", "52/56", "72/72"]);
  const PROSE_RATIOS = [1.1, 1.2, 1.3, 1.6];                  // prose and the headings inside it follow ratios (19/1.6, 32/1.1 ...)
  const RADII = [0, 4, 12, 25.6, 38.4];                       // + pill and circle
  const WEIGHTS = [400, 500, 700];
  // colours of the house style (tokens.css) as r,g,b, plus black (hover on the dark button), footer text and the form-message colours
  const COLORS = new Set(["243,239,234", "255,255,255", "26,26,26", "50,50,50", "255,134,74", "207,224,255", "255,231,163", "204,238,229",
    "255,217,247", "204,180,230", "227,220,210", "255,214,195", "246,244,239", "0,0,0", "179,38,30", "31,107,79", "255,180,171"]);
  const TARGET = 44;

  const out = {};
  const add = (kind, detail, el) => {
    const key = kind + " :: " + detail;
    const sel = (el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
    (out[key] ||= { n: 0, ex: [] });
    out[key].n++;
    if (out[key].ex.length < 3 && !out[key].ex.includes(sel)) out[key].ex.push(sel);
  };
  const px = (v) => parseFloat(v);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return (r.width > 0 && r.height > 0) && getComputedStyle(el).visibility !== "hidden";
  };

  const all = [...document.querySelectorAll("body *")].filter((el) => !["SCRIPT", "STYLE", "TEMPLATE", "PATH", "CIRCLE", "SVG", "g", "defs", "rect", "ellipse", "clipPath"].includes(el.tagName) && !(el instanceof SVGElement && el.tagName !== "svg"));

  for (const el of all) {
    if (!visible(el) || el.closest(".sr-only")) continue; // visually hidden (e.g. the spam-trap field) has no design to check
    const cs = getComputedStyle(el);

    // typography: only for elements that directly own text
    const ownsText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownsText) {
      const fs = px(cs.fontSize);
      const lh = cs.lineHeight === "normal" ? NaN : px(cs.lineHeight);
      const pair = `${fs}/${+lh.toFixed(1)}`;
      const inProse = el.closest(".prose, .hero__title, .section__title, .page-hero h1, .card--featured, .price__amount, .notfound, .article-hero h1, .band, .split__body, .footer__cta, .popup h2, .end__title");
      const ratioOk = inProse && SIZES.includes(fs) && [...PROSE_RATIOS, 1.1, 1.08].some((r) => Math.abs(r - lh / fs) < 0.012);
      const inlineCode = el.matches(".prose code");
      if (!PAIRS.has(`${fs}/${lh}`) && !ratioOk && !inlineCode) add("TYPE size/line-height", pair, el);
      if (!WEIGHTS.includes(parseInt(cs.fontWeight))) add("WEIGHT", cs.fontWeight, el);
      const ls = cs.letterSpacing;
      if (ls !== "normal" && !["0px"].includes(ls)) {
        const em = (px(ls) / fs).toFixed(3);
        if (!["-0.040", "-0.030", "-0.020", "-0.010", "0.000"].includes(em)) add("TRACKING (em)", em, el);
      }
    }

    // spacing
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      let p = px(cs["padding" + side]);
      if (side === "Top" && el.matches(".hero, .page-hero")) p -= document.querySelector(".site-header").getBoundingClientRect().height;
      if (!SPACE.includes(p) && !el.matches(".prose code")) add("PADDING", p + "px", el);
      const m = px(cs["margin" + side]);
      if (m && Math.abs(m) <= 128 && !el.matches(".sr-only, .byline, .card__cta") && !SPACE.includes(Math.abs(m))) {
        const l = px(cs.marginLeft), r = px(cs.marginRight);
        const centred = (side === "Left" || side === "Right") && Math.abs(l - r) < 1;
        if (!centred) add("MARGIN", m + "px", el);
      }
    }
    if (cs.display.includes("flex") || cs.display.includes("grid")) {
      for (const g of [cs.rowGap, cs.columnGap]) {
        if (g !== "normal" && !SPACE.includes(px(g))) add("GAP", g, el);
      }
    }

    // radius
    for (const corner of ["TopLeft", "TopRight", "BottomRight", "BottomLeft"]) {
      const v = cs["border" + corner + "Radius"].split(" ")[0];
      if (v.endsWith("%")) continue;
      const r = px(v);
      if (r >= 200) continue; // pill
      if (!RADII.includes(r)) add("RADIUS", r + "px", el);
    }

    // colours
    for (const prop of ["color", "backgroundColor"]) {
      const m = cs[prop].match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) continue;
      if (m[4] === "0") continue;
      const key = `${m[1]},${m[2]},${m[3]}`;
      if (!COLORS.has(key)) add("COLOUR " + prop, `rgb(${key})`, el);
    }

    // touch targets
    const interactive = el.matches("button, a.btn, input:not([type=hidden]), summary, .chip, .nav a, .palette__item, .toc a, .footer__socials a, .share__icon, .socials a, .link-arrow, .crumbs a, .footer__legal a, .linkbtn, .palette__all, .toast button") && !el.matches(".pill");
    if (interactive && cs.pointerEvents !== "none") {
      const r = el.getBoundingClientRect();
      if (Math.min(r.width, r.height) < TARGET - 0.5) add("TARGET <44", `${Math.round(r.width)}x${Math.round(r.height)}`, el);
    }

    // sub-pixel sizes on controls with a fixed height (text blocks follow the guide's ratios and may be fractional)
    if (el.matches(".btn, .chip, input, .pillbtn, .bookmark, .topic, .nav a, .tile__cta")) {
      const r = el.getBoundingClientRect();
      if (Math.abs(r.height - Math.round(r.height)) > 0.01) add("SUBPIXEL height", r.height.toFixed(2), el);
    }
  }
  return Object.entries(out).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `${v.n}× ${k}  (${v.ex.join(", ")})`);
};

/* WCAG contrast check: text vs. the colour behind it. Returns a list of failures. */
window.__contrast = () => {
  const parse = (c) => { const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, bg) => [0, 1, 2].map((i) => Math.round(fg[i] * fg[3] + bg[i] * (1 - fg[3])));
  const bgOf = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    let base = [255, 255, 255];
    for (const l of layers.reverse()) base = blend(l, base);
    return base;
  };
  const fails = {};
  document.querySelectorAll("body *").forEach((el) => {
    if (!([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el); if (el.closest(".sr-only, template, script, style")) return;
    const fg = parse(cs.color); if (!fg) return;
    const bg = bgOf(el);
    const text = fg[3] < 1 ? blend(fg, bg) : fg;
    const L1 = lum(text), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && parseInt(cs.fontWeight) >= 700);
    const need = big ? 3 : 4.5;
    if (ratio < need) { const k = `${ratio.toFixed(2)}:1 (<${need}) rgb(${text.join(",")}) on rgb(${bg.join(",")})`; (fails[k] ||= []).push(el.tagName.toLowerCase() + "." + (el.className || "").toString().split(" ")[0] + ' "' + el.textContent.trim().slice(0, 24) + '"'); }
  });
  return Object.entries(fails).map(([k, v]) => `${v.length}× ${k} e.g. ${v.slice(0, 2).join(" | ")}`);
};


/* Typesetting check: capitals, italics, wrapping, line length, orphans, Title Case headings. */
window.__type = () => {
  const out = { uppercase: [], italic: 0, notBalanced: [], titleCase: [], orphans: [], tooLong: [] };
  const els = [...document.querySelectorAll("body *")].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getBoundingClientRect().width > 0 && !el.closest("template, script, style, .sr-only"));
  for (const el of els) {
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), tag = el.tagName, txt = el.textContent.trim();
    if (cs.textTransform === "uppercase" && !/mono/i.test(cs.fontFamily)) out.uppercase.push(txt.slice(0, 20)); // capitals are for mono labels only
    if (cs.fontStyle === "italic" && !el.closest("em, i, cite")) out.italic++;
    if (/^H[1-4]$/.test(tag)) {
      if (!cs.textWrap.includes("balance")) out.notBalanced.push(txt.slice(0, 20));
      const w = txt.split(/\s+/);
      if (w.length > 2 && w.slice(1).filter((x) => /^[A-Z][a-z]/.test(x) && !/^(I|I’m|Jesse|Groot|Webjoy|Satoshi|Design|Mastery|Course|Playbook|Starter|Kit|Google|Sans|Flex)$/.test(x)).length >= Math.ceil((w.length - 1) * 0.6)) out.titleCase.push(txt.slice(0, 30));
    }
    if (/^(P|LI|H[1-4]|BLOCKQUOTE)$/.test(tag) && !(cs.webkitLineClamp && cs.webkitLineClamp !== "none")) { // clamped teasers end in an ellipsis, not a widow
      const r = document.createRange(); r.selectNodeContents(el);
      const lines = new Map();
      [...r.getClientRects()].filter((q) => q.width > 2).forEach((q) => { const k = Math.round(q.top / 4); lines.set(k, (lines.get(k) || 0) + q.width); });
      const arr = [...lines.values()];
      if (arr.length > 1) {
        if (arr[arr.length - 1] < fs * 3.2) out.orphans.push(txt.slice(-26));
        const cpl = Math.round(txt.length / arr.length);
        if (/^(P|LI)$/.test(tag) && cpl > 75) out.tooLong.push(cpl + " chars/line: " + txt.slice(0, 24));
      }
    }
  }
  return Object.entries(out).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length + (v.length ? " → " + v.slice(0, 4).join(" | ") : "") : v}`);
};
