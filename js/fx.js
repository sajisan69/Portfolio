/* Motion & interaction layer for the v5 design. Runs after main.js. */
(() => {
  "use strict";
  const C = window.PORTFOLIO || {}, S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- hero: split letters, then reveal ---------- */
  let n = 0;
  $$("[data-split]").forEach((w) => {
    w.innerHTML = [...w.textContent].map((ch) => `<span class="char" style="--i:${n++}">${esc(ch)}</span>`).join("");
  });
  const yt = $("#year-top"); if (yt) yt.textContent = new Date().getFullYear();
  // start the intro on the next frame; fonts swap in when ready (never block on them)
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("loaded")));

  /* ---------- hero JSON (sits behind the photo), typed in ---------- */
  const jsonEl = $("#hero-json");
  if (jsonEl) {
    const skills = (C.skills || []).flatMap((g) => g.items).filter((x) => /^(JavaScript|TypeScript|React|Node\.js|PHP|MySQL|MongoDB|C\+\+)$/.test(x));
    const repoUser = (S.links?.github || C.links?.github || "").replace(/^https?:\/\/(www\.)?/, "");
    const data = [
      ["name", C.name], ["role", C.title || (C.roles || [])[0] || "Developer"], ["location", "Dhaka, Bangladesh"],
      ["education", "B.Sc. CSE @ SMUCT"], ["stack", skills.slice(0, 4)], ["projects", (C.githubImport?.pinned || []).length || 6],
      ["github", repoUser], ["openTo", ["internships", "freelance"]],
    ];
    const T = [];
    const t = (c, x) => T.push([c, x]);
    t("p", "{\n");
    data.forEach(([k, v], i) => {
      t("", "  "); t("k", `"${k}"`); t("p", ": ");
      if (Array.isArray(v)) { t("p", "["); v.forEach((x, j) => { t("s", `"${x}"`); if (j < v.length - 1) t("p", ", "); }); t("p", "]"); }
      else if (typeof v === "number") t("n", String(v));
      else t("s", `"${v}"`);
      t("p", i < data.length - 1 ? ",\n" : "\n");
    });
    t("p", "}");
    const total = T.reduce((a, [, x]) => a + x.length, 0);
    const paint = (n) => {
      let left = n, out = "";
      for (const [c, x] of T) { if (left <= 0) break; const part = x.slice(0, left); left -= part.length; out += c ? `<span class="${c}">${esc(part)}</span>` : esc(part); }
      jsonEl.innerHTML = out + '<span class="cur"></span>';
    };
    if (reduce) paint(total);
    else { let i = 0; paint(0); setTimeout(function step() { i = Math.min(total, i + 3); paint(i); if (i < total) setTimeout(step, 18); }, 900); }
  }

  /* ---------- hero: keep photo + "JISAN" locked together ----------
     Photo is centred on the "S"; "JISAN" is centred vertically on the eye-to-chin area of the photo. */
  const duoR = $(".duo-right"), jWord = $(".jisan .word"), photo = $(".duo-right .cutout img");
  const placeHero = () => {
    if (!duoR || !jWord || !photo) return;
    const chars = jWord.querySelectorAll(".char");
    const S = chars[2] || jWord;                        // J I [S] A N
    const d = duoR.getBoundingClientRect(), sR = S.getBoundingClientRect();
    duoR.style.setProperty("--cx", `${sR.left + sR.width / 2 - d.left}px`);
    const p = photo.getBoundingClientRect();
    if (!p.height) return;
    const faceY = p.top + p.height * 0.44 - d.top;        // between eyes (~0.33) and chin (~0.55)
    duoR.style.setProperty("--jy", `${faceY}px`);
  };
  // Positions are computed in CSS (v6.3) so nothing moves while loading; placeHero() is kept for debugging only.
  window.__placeHero = placeHero;

  /* ---------- big email button ---------- */
  const mail = $("#big-mail");
  const email = S.links?.email || C.links?.email;
  if (mail && email) { mail.href = `mailto:${email}`; mail.textContent = `${email} ↗`; mail.style.overflowWrap = "anywhere"; }
  else if (mail) mail.remove();

  /* ---------- statement: words light up while scrolling ---------- */
  const st = $("#statement");
  if (st && C.statement) {
    const HL = /^(live|e-commerce|android|api|real-time|multiplayer|shipping|end)$/i;
    st.setAttribute("aria-label", C.statement);
    st.innerHTML = C.statement.split(/\s+/).map((w) => `<span class="w${HL.test(w.replace(/[,:.]/g, "")) ? " hl" : ""}" aria-hidden="true">${esc(w)}</span>`).join(" ");
  }
  const words = st ? $$(".w", st) : [];

  /* ---------- projects: count + stacking index ---------- */
  const grid = $("#proj-grid");
  const indexCards = () => {
    const cards = $$(".proj:not(.more)", grid);
    cards.forEach((c, i) => c.style.setProperty("--i", i));
    const pc = $("#proj-count"); if (pc) pc.textContent = `(${String(cards.length).padStart(2, "0")})`;
  };
  if (grid) { indexCards(); new MutationObserver(indexCards).observe(grid, { childList: true }); }

  /* ---------- scroll-driven effects ---------- */
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    document.documentElement.classList.toggle("scrolled", scrollY > 60);
    // statement words
    if (words.length) {
      const r = st.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const lit = reduce ? words.length : Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < lit));
    }
    // stacked project cards shrink + dim as the next one slides over
    if (grid && innerWidth > 1024 && !reduce) {
      const cards = $$(".proj:not(.more)", grid);
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) { c.style.transform = ""; c.style.filter = ""; return; }
        const a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
        const o = clamp((a.bottom - b.top) / a.height, 0, 1);
        c.style.transform = `scale(${1 - o * 0.06})`;
        if (document.documentElement.dataset.theme === "light") { c.style.filter = ""; c.style.opacity = String(1 - o * 0.35); }
        else { c.style.opacity = ""; c.style.filter = `brightness(${1 - o * 0.45})`; }
      });
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    document.documentElement.classList.add("has-cursor");
    const cur = $(".cursor"), dot = $(".cursor-dot"), ring = $(".cursor-ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      const t = e.target;
      cur.classList.toggle("view", !!t.closest?.(".proj-shot, .resume-thumb, .pill-photo"));
      cur.classList.toggle("hover", !!t.closest?.("a, button, summary, .chip-group span, input, textarea"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => (cur.style.opacity = 0));
    document.addEventListener("mouseenter", () => (cur.style.opacity = 1));
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();

    /* magnetic buttons */
    const magnet = () => $$(".magnetic, .socials a, .scroll-badge");
    addEventListener("pointermove", (e) => {
      magnet().forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const d = Math.hypot(dx, dy), reach = Math.max(r.width, r.height) * 0.9;
        el.style.transform = d < reach ? `translate(${dx * 0.22}px, ${dy * 0.3}px)` : "";
      });
    }, { passive: true });

    /* certificate preview follows the cursor */
    const float = $(".cert-float"), fimg = $("img", float), list = $("#cert-list");
    if (list && float) {
      let fx = 0, fy = 0, tx = 0, ty = 0, on = false;
      list.addEventListener("pointerover", (e) => {
        const row = e.target.closest(".cert-row"); if (!row) return;
        const i = +($("[data-i]", row)?.dataset.i ?? -1);
        const cert = (C.certifications || [])[i]; if (!cert?.image) return;
        if (fimg.getAttribute("src") !== cert.image) fimg.src = cert.image;
        float.classList.add("show"); on = true;
      });
      list.addEventListener("pointerleave", () => { float.classList.remove("show"); on = false; });
      list.addEventListener("pointermove", (e) => { tx = e.clientX + 170; ty = e.clientY; });
      list.addEventListener("contextmenu", (e) => e.preventDefault());
      const floop = () => {
        fx += (tx - fx) * 0.15; fy += (ty - fy) * 0.15;
        if (on) float.style.left = `${fx}px`, float.style.top = `${fy}px`;
        requestAnimationFrame(floop);
      };
      floop();
    }
  }
})();
