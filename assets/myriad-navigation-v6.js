/* Route motion layer for Myriad's static-export preview.
   Navigation itself is always owned by the original Next.js links/router. */
(() => {
  if (window.__myriadNavigationV6) return;
  window.__myriadNavigationV6 = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const routeKey = url => url.pathname.replace(/\/+$/, "") || "/";
  const stateKey = "myriad-route-intent-v6";
  let path = routeKey(location), heading = null, timer = 0, raf = 0;
  let nav = null, activeLink = null, previousPosition = null;
  const eligible = new Set(["/myriad-preview","/myriad-preview/about","/myriad-preview/services","/myriad-preview/join","/myriad-preview/privacy","/myriad-preview/terms"]);

  // Use the first section with a heading, not a replacement or duplicate header.
  const pageHeading = () => document.querySelector("body > section h1, body > main h1, body h1");
  function clearMotion() {
    root.classList.remove("myriad-route-incoming");
    clearTimeout(timer);
  }
  function enter() {
    if (reduced.matches || location.hash || path === "/myriad-preview") { clearMotion(); return; }
    clearMotion();
    requestAnimationFrame(() => {
      if (reduced.matches) return;
      root.classList.add("myriad-route-incoming");
      timer = setTimeout(clearMotion, 340);
    });
  }

  // Measure the existing underline against its original link. No nav labels,
  // links or layout change, and no animation when the user's preference says so.
  function positionNav(force = false) {
    const el = document.querySelector('header nav[aria-label="Primary"]');
    if (!el || reduced.matches || !el.getBoundingClientRect().width) {
      if (nav) nav.removeAttribute("data-myriad-nav");
      if (el && el !== nav) el.removeAttribute("data-myriad-nav");
      nav = null; activeLink = null; previousPosition = null;
      return;
    }
    const active = el.querySelector('a[aria-current="page"] > .nav-link');
    if (el === nav && active === activeLink && !force) return;
    if (el !== nav && nav) nav.removeAttribute("data-myriad-nav");
    const newNav = el !== nav;
    nav = el; activeLink = active;
    el.setAttribute("data-myriad-nav","");
    if (!active) {
      el.style.setProperty("--myriad-nav-visible","0");
      return;
    }
    const outer = el.getBoundingClientRect(), inner = active.getBoundingClientRect();
    const p = { x: inner.left - outer.left, y: inner.bottom - outer.top + 4, w: inner.width };
    const apply = q => {
      el.style.setProperty("--myriad-nav-x", q.x + "px");
      el.style.setProperty("--myriad-nav-y", q.y + "px");
      el.style.setProperty("--myriad-nav-width", q.w + "px");
      el.style.setProperty("--myriad-nav-visible", "1");
    };
    if (newNav && previousPosition && !force) {
      apply(previousPosition);
      // Resolve previous position before the next render for a continuous glide.
      el.getBoundingClientRect();
      requestAnimationFrame(() => { if (nav === el && activeLink === active) apply(p); });
    } else apply(p);
    previousPosition = p;
  }

  function check() {
    raf = 0;
    const next = routeKey(location), current = pageHeading();
    if (next !== path && current && current !== heading) {
      path = next; heading = current;
      try { sessionStorage.removeItem(stateKey); } catch (_) {}
      enter();
    } else if (current && !heading) heading = current;
    positionNav();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(check); }
  function initial() {
    heading = pageHeading();
    // A normal hard reload stays instant; a real internal document navigation
    // gets the same entrance as an SPA navigation. Browser history is untouched.
    try {
      const intent = JSON.parse(sessionStorage.getItem(stateKey) || "null");
      sessionStorage.removeItem(stateKey);
      if (intent && intent.path === path && Date.now() - intent.at < 6000) enter();
    } catch (_) {}
    positionNav(true);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-current"]});
  }
  document.addEventListener("click", event => {
    const target = event.target instanceof Element && event.target;
    if (target) {
      const card = target.closest("button[data-card-head]");
      if (card) card.closest(".deck")?.setAttribute("data-myriad-interacted", "");
    }
    const a = target && target.closest("a[href]");
    if (!a || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.altKey || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    let url;
    try { url = new URL(a.href, location.href); } catch (_) { return; }
    const dest = routeKey(url);
    if (url.origin !== location.origin || !eligible.has(dest) || dest === routeKey(location)) return;
    try { sessionStorage.setItem(stateKey, JSON.stringify({path:dest, at:Date.now()})); } catch (_) {}
    // Not preventing default means Next retains prefetch/back/forward,
    // and direct links, external links and new tabs remain native.
    schedule();
  }, true);
  window.addEventListener("popstate", schedule);
  window.addEventListener("pageshow", schedule);
  window.addEventListener("resize", () => positionNav(true), {passive:true});
  document.fonts?.ready?.then(() => positionNav(true));
  reduced.addEventListener?.("change", () => {
    if (reduced.matches) clearMotion();
    positionNav(true);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",initial,{once:true});
  else initial();
})();
