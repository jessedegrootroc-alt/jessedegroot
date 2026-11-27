(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Forgiving match: "price" also finds "pricing"
  const has = (hay, w) => hay.includes(w) || (w.length >= 5 && hay.includes(w.slice(0, -1)));
  const slugify = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  document.documentElement.classList.add("js");

  /* ------------------------------------------------------------------ storage */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: ignore */ } },
  };
  const saved = new Set(store.get("wj:saved", []));
  const read = new Set(store.get("wj:read", []));

  /* ------------------------------------------------------------------ toast */
  let toastEl, toastTimer;
  const hideToast = () => toastEl && toastEl.classList.remove("is-on");
  function toast(msg, action) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.append(toastEl);
    }
    toastEl.textContent = "";
    const span = document.createElement("span");
    span.textContent = msg;
    toastEl.append(span);
    if (action) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = action.label;
      b.addEventListener("click", () => { hideToast(); action.fn(); });
      toastEl.append(b);
    }
    requestAnimationFrame(() => toastEl.classList.add("is-on"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 4200 : 2400);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.append(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
      return ok;
    }
  }

  /* ------------------------------------------------------------------ basics */
  // Placeholder links (href="#") should not jump to the top
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  const header = $(".site-header");
  const onScrollHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  onScrollHeader();

  const toggle = $(".nav-toggle");
  const setNav = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  $$(".nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $$("[data-kbd]").forEach((k) => (k.textContent = isMac ? "⌘ K" : "Ctrl K"));

  /* ------------------------------------------------------------------ typography: no one-word last lines
     Glue the last two words together (non-breaking space) in running text, so a line never ends on a lone word. */
  $$(".prose p, .prose li, .takeaways li, .section__sub, .hero__lead, .page-hero__lead, .about__body p, .split__body > p, .fcard p, .feature p, .accordion .answer p").forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let last = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.textContent.trim()) last = n;
    if (!last) return;
    const m = last.textContent.match(/^([\s\S]*\S)\s+(\S+\s*)$/);
    if (m && m[1].trim().split(/\s+/).length >= 3) last.textContent = m[1] + " " + m[2];
  });

  /* ------------------------------------------------------------------ newsletter forms inside articles
     Markdown can't hold a form, so a placeholder in the text is swapped for the page's template:
       <div data-newsletter="inline"></div>   a compact email field + button
       <div data-newsletter="box" data-heading="…" data-text="…"></div>   a box with a heading
     (<div data-newsletter-callout></div> from older letters still works and means "box"). */
  let formCount = 0;
  $$("[data-newsletter], [data-newsletter-callout]").forEach((el) => {
    const kind = el.dataset.newsletter === "inline" ? "inline" : "box";
    const tpl = $(`#newsletter-${kind}-tpl`);
    if (!tpl) return;
    const node = tpl.content.cloneNode(true);
    formCount += 1;
    const input = $('input[type="email"]', node);
    const label = $("label", node);
    if (input) { input.id = `email-${kind}-${formCount}`; if (label) label.htmlFor = input.id; }
    const heading = $('[data-slot="heading"]', node);
    const text = $('[data-slot="text"]', node);
    if (heading && el.dataset.heading) heading.textContent = el.dataset.heading;
    if (text && el.dataset.text) text.textContent = el.dataset.text;
    el.replaceWith(node);
  });

  /* ------------------------------------------------------------------ subscribe forms
     Sends the address to /api/subscribe (see server/subscribe.mjs and docs/EMAIL-SETUP.md). The email service sends the
     confirmation mail (double opt-in), so the message only says "check your inbox"; it never claims someone is subscribed
     before they confirm. Errors keep what the person typed. */
  const COMMON_DOMAINS = ["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "live.nl", "ziggo.nl", "kpnmail.nl", "proton.me", "me.com", "hotmail.nl", "outlook.nl"];
  const distance = (a, b) => {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = row[0]; row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return row[b.length];
  };
  // "jesse@gmial.com" -> "jesse@gmail.com" (only for near misses of well-known providers)
  const suggestion = (value) => {
    const [name, domain] = value.trim().toLowerCase().split("@");
    if (!name || !domain || COMMON_DOMAINS.includes(domain)) return "";
    const best = COMMON_DOMAINS.find((d) => distance(domain, d) <= 2 && Math.abs(domain.length - d.length) <= 1);
    return best ? `${name}@${best}` : "";
  };
  const ERRORS = {
    invalid_email: "That email doesn’t look right. Check for typos.",
    rate_limited: "Too many attempts. Please try again in a few minutes.",
  };
  const GENERIC_ERROR = "Something went wrong on our side. Please try again in a moment.";

  $$("form.subscribe").forEach((form) => {
    const input = $('input[type="email"]', form);
    const honeypot = $('input[name="hp"]', form);
    const btn = $('button[type="submit"]', form);
    const msg = form.nextElementSibling && form.nextElementSibling.classList.contains("form-msg")
      ? form.nextElementSibling : form.parentElement.querySelector(".form-msg");
    const noteHtml = msg ? msg.innerHTML : "";
    const openedAt = Date.now();
    let warnedAbout = "";
    const say = (cls, text) => { if (msg) { msg.className = "form-msg " + cls; msg.textContent = text; } };
    const sayNote = () => { if (msg) { msg.className = "form-msg is-note"; msg.innerHTML = noteHtml; } };
    const valid = () => input.value.trim() !== "" && input.checkValidity();
    const bad = () => (input.value.trim() ? ERRORS.invalid_email : "Please enter your email address.");

    // "Did you mean jesse@gmail.com?" with a one-click fix
    const offer = (fix) => {
      if (!msg) return;
      msg.className = "form-msg is-note";
      msg.textContent = "Did you mean ";
      const use = document.createElement("button");
      use.type = "button"; use.className = "link-button"; use.textContent = fix;
      use.addEventListener("click", () => { input.value = fix; warnedAbout = fix; sayNote(); input.focus(); });
      msg.append(use, "?");
    };

    input.addEventListener("blur", () => {
      if (input.value.trim() && !valid()) { input.setAttribute("aria-invalid", "true"); say("is-error", bad()); return; }
      const fix = valid() ? suggestion(input.value) : "";
      if (fix) { warnedAbout = input.value.trim(); offer(fix); }
    });
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true" && valid()) input.removeAttribute("aria-invalid");
      if (valid() || !input.value.trim()) sayNote();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      if (!valid()) { input.setAttribute("aria-invalid", "true"); say("is-error", bad()); input.focus(); return; }
      input.removeAttribute("aria-invalid");
      // A likely typo gets one chance to be corrected; pressing the button again sends it as typed.
      const fix = suggestion(input.value);
      if (fix && warnedAbout !== input.value.trim()) { warnedAbout = input.value.trim(); offer(fix); input.focus(); return; }

      const label = btn.textContent;
      btn.classList.add("is-loading");
      btn.disabled = true;
      btn.textContent = "Sending…";
      try {
        const res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: input.value.trim(),
            source: form.dataset.source || "other",
            page: location.pathname,
            hp: honeypot ? honeypot.value : "",
            t: Date.now() - openedAt,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw Object.assign(new Error(data.error || "failed"), { code: data.error });
        btn.classList.remove("is-loading");
        btn.textContent = data.confirm === false ? "✓ Subscribed" : "✓ Check your inbox";
        input.value = "";
        say("is-ok", data.confirm === false && form.dataset.success ? form.dataset.success : data.message);
        document.dispatchEvent(new Event("wj:subscribed"));
        setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 6000);
      } catch (err) {
        btn.classList.remove("is-loading");
        btn.textContent = label;
        btn.disabled = false;
        if (err.code === "invalid_email") input.setAttribute("aria-invalid", "true");
        say("is-error", ERRORS[err.code] || GENERIC_ERROR);
      }
    });
  });

  /* ------------------------------------------------------------------ newsletter popup
     Opens once the visitor has spent 10 seconds on the site (counted across pages, paused while the tab is in the
     background). Never shown to subscribers, and not again for 14 days after "Maybe later" or closing it.
     It waits while something else is going on (search, mobile menu, typing in a field). */
  const popup = $("#newsletter-popup");
  if (popup) {
    const KEY = "wj:popup";
    const AFTER_SECONDS = 10;
    const SNOOZE_DAYS = 14;
    const memory = () => store.get(KEY, {});
    const remember = (patch) => store.set(KEY, { ...memory(), ...patch });
    const isBlocked = () => { const m = memory(); return !!m.subscribed || (m.until && m.until > Date.now()); };
    let opener = null;
    let closedByUser = true;

    const closePopup = (snooze = true) => {
      closedByUser = snooze;
      if (popup.open) popup.close();
    };
    popup.addEventListener("close", () => {
      document.documentElement.classList.remove("lock");
      if (closedByUser && !memory().subscribed) remember({ until: Date.now() + SNOOZE_DAYS * 864e5 });
      closedByUser = true;
      if (opener && document.contains(opener)) opener.focus();
    });
    $$("[data-popup-close]", popup).forEach((b) => b.addEventListener("click", () => closePopup(true)));
    popup.addEventListener("click", (e) => { if (e.target === popup) closePopup(true); }); // backdrop

    const openPopup = () => {
      opener = document.activeElement;
      document.documentElement.classList.add("lock");
      popup.showModal();
      if (matchMedia("(hover: hover)").matches) $("input", popup).focus(); // no keyboard pop-up on touch screens
    };

    // Any newsletter form on the site counts: subscribers are never asked again.
    document.addEventListener("wj:subscribed", () => {
      remember({ subscribed: true });
      if (popup.open) setTimeout(() => closePopup(false), 2400);
    });

    if (!isBlocked()) {
      let seconds = 0;
      try { seconds = +sessionStorage.getItem("wj:seconds") || 0; } catch { /* ignore */ }
      const busy = () => {
        const a = document.activeElement;
        return document.querySelector("dialog[open]") || document.body.classList.contains("nav-open") ||
          (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
      };
      const timer = setInterval(() => {
        if (document.hidden) return; // only count time the page is actually visible
        seconds += 1;
        try { sessionStorage.setItem("wj:seconds", String(seconds)); } catch { /* ignore */ }
        if (seconds >= AFTER_SECONDS && !busy() && !isBlocked()) { clearInterval(timer); openPopup(); }
      }, 1000);
    }
  }

  /* ------------------------------------------------------------------ saved + read state */
  const bookmarkIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2h9v12L8 10.5 3.5 14z" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  $$(".card[data-slug]").forEach((card) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bookmark";
    b.innerHTML = bookmarkIcon;
    card.append(b);
    card.classList.toggle("is-read", read.has(card.dataset.slug));
  });

  function paintSaves() {
    $$(".bookmark").forEach((b) => {
      const on = saved.has(b.closest(".card").dataset.slug);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Remove from saved" : "Save for later");
    });
    const slug = document.body.dataset.slug;
    $$("[data-save]").forEach((b) => {
      const on = saved.has(slug);
      b.setAttribute("aria-pressed", String(on));
      const label = $("span", b);
      if (label) label.textContent = on ? "Saved" : "Save for later";
    });
    $$("[data-saved-count]").forEach((c) => {
      c.textContent = saved.size;
      if (c.hasAttribute("data-hide-zero")) c.hidden = saved.size === 0;
    });
  }
  function toggleSave(slug) {
    const on = !saved.has(slug);
    if (on) saved.add(slug); else saved.delete(slug);
    store.set("wj:saved", [...saved]);
    paintSaves();
    document.dispatchEvent(new Event("wj:change"));
    toast(on ? "Saved for later" : "Removed from saved", { label: "Undo", fn: () => toggleSave(slug) });
  }
  paintSaves();

  // Phones and tablets: offer the system share sheet (WhatsApp, Messages, AirDrop, Mail…)
  if (navigator.share) {
    $$("[data-native-share]").forEach((b) => {
      b.hidden = false;
      b.addEventListener("click", () => navigator.share({ title: document.title, url: location.origin + location.pathname }).catch(() => {}));
    });
  }
  document.addEventListener("click", (e) => {
    const bm = e.target.closest(".bookmark");
    if (bm) { e.preventDefault(); toggleSave(bm.closest(".card").dataset.slug); return; }
    const sv = e.target.closest("[data-save]");
    if (sv) { toggleSave(document.body.dataset.slug); return; }
    const cp = e.target.closest("[data-copy]");
    // Always the clean address of the page: no #section, no ?filters
    if (cp) copy(location.origin + location.pathname).then((ok) => toast(ok ? "Link copied" : "Couldn’t copy the link"));
  });

  /* ------------------------------------------------------------------ letters grid
     Home page: featured grid + "load more". letters.html: sticky filters, search, counts, URL state. */
  const grid = $("#letters-grid");
  if (grid) {
    const cards = $$(".card", grid);
    const bar = $("#filterbar");
    const qInput = $("#letters-q");
    const countEl = $("#result-count");
    const clearBtn = $("#clear-filters");
    const empty = $("#letters-empty");
    const loadBtn = $("#load-more");
    const loadWrap = loadBtn && loadBtn.parentElement;
    const chips = $$(".chip[data-filter]");
    const hasMore = cards.some((c) => c.hasAttribute("data-more"));
    const params = new URLSearchParams(location.search);
    const state = { cat: params.get("cat") || "all", q: (params.get("q") || "").trim(), expanded: false };
    if (!chips.some((c) => c.dataset.filter === state.cat)) state.cat = "all";
    if (grid.dataset.preset) state.cat = grid.dataset.preset; // e.g. the Saved page always shows saved letters
    if (qInput) qInput.value = state.q;

    const render = (animate) => {
      const terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const filtering = state.cat !== "all" || terms.length > 0;
      let matching = 0, shown = 0;
      const fresh = [];
      cards.forEach((c) => {
        const okCat = state.cat === "all" || (state.cat === "saved" ? saved.has(c.dataset.slug) : c.dataset.cat === state.cat);
        const hay = c.dataset.search || "";
        const match = okCat && terms.every((w) => has(hay, w));
        if (match) matching++;
        const folded = c.hasAttribute("data-more") && !state.expanded && !filtering;
        const show = match && !folded;
        const was = !c.hidden;
        c.hidden = !show;
        if (show) shown++;
        if (show && !was) fresh.push(c);
      });
      if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        fresh.forEach((c, i) => { c.classList.add("reveal"); setTimeout(() => c.classList.add("is-in"), 20 + i * 35); });
      }
      if (empty) {
        empty.hidden = matching > 0;
        const t = $("[data-empty-text]", empty);
        if (t && matching === 0) {
          t.textContent = state.cat === "saved" && !terms.length
            ? "You haven’t saved any letters yet. Tap the bookmark on a card to save it for later."
            : "No letters match your filters. Try a different word or topic.";
        }
      }
      if (countEl) countEl.textContent = `Showing ${shown} of ${matching} letter${matching === 1 ? "" : "s"}`;
      if (clearBtn) clearBtn.hidden = !filtering;
      if (loadWrap) loadWrap.hidden = !hasMore || state.expanded || filtering;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === state.cat)));
      if (bar) {
        const p = new URLSearchParams();
        if (state.cat !== "all") p.set("cat", state.cat);
        if (state.q) p.set("q", state.q);
        const qs = p.toString();
        try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch { /* file:// */ }
      }
      return fresh;
    };

    chips.forEach((chip) => chip.addEventListener("click", () => {
      state.cat = chip.dataset.filter;
      render(true);
      chip.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }));
    let qTimer;
    if (qInput) qInput.addEventListener("input", () => {
      clearTimeout(qTimer);
      qTimer = setTimeout(() => { state.q = qInput.value.trim(); render(false); }, 120);
    });
    const reset = () => { state.cat = "all"; state.q = ""; if (qInput) qInput.value = ""; render(false); };
    if (clearBtn) clearBtn.addEventListener("click", reset);
    $$("[data-reset]").forEach((b) => b.addEventListener("click", reset));
    document.addEventListener("wj:change", () => render(false));
    if (loadBtn) loadBtn.addEventListener("click", () => {
      state.expanded = true;
      const fresh = render(true);
      const first = fresh[0] && $(".card__title a", fresh[0]);
      if (first) first.focus({ preventScroll: true });
    });
    if (bar) {
      const stick = () => bar.classList.toggle("is-stuck", bar.getBoundingClientRect().top <= header.offsetHeight + 1);
      window.addEventListener("scroll", stick, { passive: true });
      stick();
    }
    render(false);
  }

  /* ------------------------------------------------------------------ article tools */
  const articleEl = $("[data-article]");
  let onScrollArticle = () => {};
  if (articleEl) {
    const slug = document.body.dataset.slug;
    const minutes = +document.body.dataset.read || 5;
    const prose = $(".prose", articleEl);
    const barFill = $(".progress span");
    const tocList = $("#toc");
    const left = $("[data-time-left]");
    const heads = $$("h2", prose);
    const used = new Set();

    heads.forEach((h) => {
      let id = h.id || slugify(h.textContent);
      while (used.has(id)) id += "-2";
      used.add(id);
      h.id = id;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + id;
      a.textContent = h.textContent;
      li.append(a);
      tocList.append(li);
      const anchor = document.createElement("a");
      anchor.className = "anchor";
      anchor.href = "#" + id;
      anchor.textContent = "#";
      anchor.setAttribute("aria-label", "Link to this section");
      anchor.addEventListener("click", () => copy(location.href.split("#")[0] + "#" + id).then((ok) => ok && toast("Section link copied")));
      h.prepend(anchor);
    });
    if (!heads.length) $(".toc-wrap").hidden = true;
    // Wide screens: TOC always open in the sticky rail. Narrow: collapsed accordion.
    const tocBox = $(".toc");
    const mq = matchMedia("(max-width: 1179px)");
    const syncToc = () => { if (tocBox) tocBox.open = !mq.matches; };
    syncToc();
    mq.addEventListener("change", syncToc);

    const links = $$("a", tocList);
    onScrollArticle = () => {
      const r = prose.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / r.height));
      barFill.style.transform = `scaleX(${p})`;
      if (left) {
        left.textContent = p < 0.03 ? `${minutes} min read` : p > 0.97 ? "Finished" : `~${Math.max(1, Math.ceil(minutes * (1 - p)))} min left`;
      }
      let current = -1;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= vh * 0.3) current = i; });
      links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      if (p > 0.55 && !read.has(slug)) { read.add(slug); store.set("wj:read", [...read]); }
    };
    onScrollArticle();
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollHeader(); onScrollArticle(); ticking = false; });
  }, { passive: true });

  /* ------------------------------------------------------------------ command palette (⌘K or /) */
  const palette = (() => {
    const TABS = [["all", "All"], ["letter", "Letters"], ["resource", "Resources"], ["page", "Pages"]];
    const LABEL = { letter: "Letters", resource: "Resources", page: "Pages" };
    // Lucide, 24px grid, 2px line, round caps
    const ICON = {
      letter: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
      resource: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      page: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
    };
    const ORDER = { letter: 0, resource: 1, page: 2 };
    let dlg, input, listEl, allLink, tab = "all", count = 0, active = 0, opener = null;

    const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const hl = (text, terms) => {
      if (!terms.length) return esc(text);
      const re = new RegExp("(" + terms.map(rx).join("|") + ")", "ig");
      return text.split(re).map((part, i) => (i % 2 ? "<mark>" + esc(part) + "</mark>" : esc(part))).join("");
    };

    function query() {
      const q = input.value.trim();
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      let items = (window.WJ_INDEX || []).filter((it) => tab === "all" || it.k === tab);
      if (!terms.length) return { q, terms, items: items.filter((it) => it.p) };
      items = items.map((it) => {
        const title = it.t.toLowerCase();
        const hay = (it.t + " " + it.s + " " + it.x).toLowerCase();
        let sc = 0;
        for (const w of terms) {
          if (!has(hay, w)) return null;
          sc += title.startsWith(w) ? 6 : title.includes(w) ? 4 : 1;
        }
        return { it, sc };
      }).filter(Boolean).sort((a, b) => b.sc - a.sc).map((o) => o.it);
      if (tab === "all") items.sort((a, b) => ORDER[a.k] - ORDER[b.k]);
      return { q, terms, items };
    }

    function render() {
      const { q, terms, items } = query();
      let html = "";
      let n = 0, last = null;
      if (!items.length) {
        html = `<p class="palette__empty">No results for “${esc(q)}”. Try another word.</p>`;
      } else {
        if (!q) html += '<div class="palette__group">Suggested</div>';
        items.forEach((it) => {
          if (q && tab === "all" && it.k !== last) { html += `<div class="palette__group">${LABEL[it.k]}</div>`; last = it.k; }
          html += `<a class="palette__item" role="option" id="pal-${n}" data-i="${n}" aria-selected="${n === 0}" href="${it.u}">` +
            `<span class="icon icon--${it.k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[it.k]}</svg></span>` +
            `<span><strong>${hl(it.t, terms)}</strong><small>${hl(it.s, terms)}</small></span><span class="go">Open →</span></a>`;
          n++;
        });
      }
      count = n; active = 0;
      listEl.innerHTML = html;
      input.setAttribute("aria-activedescendant", n ? "pal-0" : "");
      allLink.href = "/letters/" + (q ? "?q=" + encodeURIComponent(q) : "");
      allLink.textContent = q ? "Show all results →" : "Browse all letters →";
    }

    function setActive(i) {
      if (!count) return;
      active = (i + count) % count;
      $$(".palette__item", listEl).forEach((el, idx) => el.setAttribute("aria-selected", String(idx === active)));
      const el = $("#pal-" + active, listEl);
      input.setAttribute("aria-activedescendant", "pal-" + active);
      if (el) el.scrollIntoView({ block: "nearest" });
    }

    function build() {
      dlg = document.createElement("dialog");
      dlg.className = "palette";
      dlg.setAttribute("aria-label", "Search");
      dlg.innerHTML =
        '<div class="palette__top"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" fill="none" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<input class="palette__input" type="search" placeholder="Search letters, courses and more" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="palette-list" autocomplete="off" spellcheck="false">' +
        '<button class="palette__close" type="button" aria-label="Close search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></button></div>' +
        '<div class="palette__tabs" role="group" aria-label="Filter results"></div>' +
        '<div class="palette__list" id="palette-list" role="listbox" aria-label="Results"></div>' +
        '<div class="palette__foot"><span><kbd>↑</kbd><kbd>↓</kbd>navigate</span><span><kbd>↵</kbd>open</span><a class="palette__all" href="#"></a></div>';
      document.body.append(dlg);
      input = $(".palette__input", dlg);
      listEl = $(".palette__list", dlg);
      allLink = $(".palette__all", dlg);
      const tabsEl = $(".palette__tabs", dlg);
      TABS.forEach(([key, label]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = label;
        b.dataset.tab = key;
        b.setAttribute("aria-pressed", String(key === tab));
        b.addEventListener("click", () => {
          tab = key;
          $$(".chip", tabsEl).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
          render();
          input.focus();
        });
        tabsEl.append(b);
      });
      input.addEventListener("input", render);
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
        else if (e.key === "Enter") {
          e.preventDefault();
          const el = $$(".palette__item", listEl)[active];
          location.href = el ? el.href : allLink.href;
        }
      });
      listEl.addEventListener("mousemove", (e) => {
        const el = e.target.closest(".palette__item");
        if (el && +el.dataset.i !== active) setActive(+el.dataset.i);
      });
      $(".palette__close", dlg).addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // backdrop
      dlg.addEventListener("close", () => {
        document.documentElement.classList.remove("lock");
        if (opener && document.contains(opener)) opener.focus();
      });
    }

    function open(prefill = "") {
      if (!dlg) build();
      if (dlg.open) return;
      opener = document.activeElement;
      document.documentElement.classList.add("lock");
      dlg.showModal();
      input.value = prefill;
      render();
      input.focus();
    }
    return { open };
  })();

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-search]")) { setNav(false); palette.open(); }
  });
  window.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.open(); }
    else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); palette.open(); }
  });

  /* ------------------------------------------------------------------ reveal on scroll */
  // Content already on screen is shown instantly; only content below the fold fades in, just before it arrives.
  const targets = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      }),
      { rootMargin: "0px 0px 15% 0px", threshold: 0 }
    );
    targets.forEach((t) => {
      if (t.getBoundingClientRect().top < vh) return; // above the fold: no animation
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  /* ------------------------------------------------------------------ title colours in word by word (huisstijl: .v2-w)
     Once per page, on the main title only: each word goes from 22% ink to full ink, .04s apart. */
  (() => {
    const h = $(".hero__title, .page-hero h1");
    if (!h || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const s = document.createElement("span");
          s.className = "w"; s.style.setProperty("--w", (i++ * 0.04).toFixed(2) + "s"); s.textContent = part;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    h.setAttribute("data-words", "");
    walk(h);
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add("is-in")));
  })();
})();
