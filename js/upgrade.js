/* Upgrade layer: runs after main.js and fx.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

  document.body.append(el(`<div class="tint" aria-hidden="true">${["#8a1420", "#7a5cff", "#2f7df6", "#14b8a6", "#6d4bd8", "#12a150"].map((c) => `<i style="--tint:${c}"></i>`).join("")}</div>`));
  if (!reduce) {
    const c = el(`<div class="curtain" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((n) => `<i style="--n:${n}"></i>`).join("")}</div>`);
    document.body.append(c); setTimeout(() => c.remove(), 1500);
  }

  /* contact becomes the last thing on the page */
  const contact = $("#contact"); $("main").append(contact);

  /* ---------- menu ---------- */
  const L = [["projects", "Projects"], ["log", "Experience"], ["stack", "Skills"], ["resume", "Résumé"], ["contact", "Contact"]];
  const links = L.map(([id, t], n) => `<a href="#${id}" style="--n:${n}">${t}</a>`).join("");
  const nav = el(`<nav class="unav" aria-label="Main"><i></i>${links}</nav>`), menu = el(`<nav class="umenu" id="umenu" aria-label="Main">${links}</nav>`);
  const burger = el('<button class="uburger" aria-label="Menu" aria-expanded="false" aria-controls="umenu"><span></span></button>');
  document.body.append(nav, menu, burger);
  const toggle = (on) => { menu.classList.toggle("open", on); burger.setAttribute("aria-expanded", on); document.body.style.overflow = on ? "hidden" : ""; };
  burger.onclick = () => toggle(!menu.classList.contains("open"));
  menu.onclick = (e) => e.target.closest("a") && toggle(false);
  addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));
  const pill = $("i", nav);
  const spy = () => {
    let cur = null;
    $$("a", nav).forEach((a) => { const s = $(a.hash).getBoundingClientRect(); if (s.top < innerHeight * .45 && s.bottom > innerHeight * .3) cur = a; });
    $$("a", nav).forEach((a) => a.classList.toggle("on", a === cur));
    pill.classList.toggle("show", !!cur);
    if (cur) { pill.style.width = `${cur.offsetWidth}px`; pill.style.transform = `translateX(${cur.offsetLeft}px)`; }
  };

  /* ---------- hero ---------- */
  const duo = $(".duo-right"), base = $(".jisan:not(.jisan-over)"), hero = $(".hero");
  const fill = base.cloneNode(true); fill.classList.add("jisan-fill"); fill.setAttribute("aria-hidden", "true"); base.after(fill);
  const word = $(".word", fill), photo = $(".cutout img"), left = $(".duo-left"), over = $(".jisan-over");
  const m = { x: 0, y: 0, tx: 0, ty: 0, cx: 0, cy: 0, last: -1e9 };
  if (fine) addEventListener("pointermove", (e) => { m.tx = e.clientX / innerWidth - .5; m.ty = e.clientY / innerHeight - .5; m.cx = e.clientX; m.cy = e.clientY; m.last = performance.now(); }, { passive: true });
  let sx = 50, sy = 50;

  /* ---------- ribbons ---------- */
  const rib = (cls, words) => `<div class="ribbon ${cls}"><div>${Array(4).fill(words.map((w) => `<span>${w}</span>`).join("")).join("")}</div></div>`;
  const ribbons = el(`<div class="ribbons" aria-hidden="true">${rib("b", ["React", "Node.js", "TypeScript", "MongoDB", "PHP", "MySQL"])}${rib("a", ["Full-stack", "Android apps", "REST APIs", "E-commerce"])}</div>`);
  $("#about-me").after(ribbons);
  const tracks = $$(".ribbon > div", ribbons); let run = 0, lastY = scrollY, vel = 0;

  /* ---------- projects: sideways gallery ---------- */
  const sec = $("#projects"), grid = $("#proj-grid"), pin = el('<div class="pin"><div class="pin-view"></div></div>'), view = pin.firstChild;
  const bar = el('<div class="pin-bar" aria-hidden="true"><span>01</span><div><i></i></div><span>06</span></div>');
  sec.prepend(pin); view.append($(".sec-head", sec), grid, bar);
  sec.classList.add("in");
  let travel = 0;
  const cards = () => $$(".proj", grid);
  const measure = () => {
    root.style.setProperty("--vw", `${root.clientWidth}px`);
    if (innerWidth > 1024) { travel = Math.max(0, grid.scrollWidth - root.clientWidth); pin.style.height = `${travel + innerHeight}px`; }
    else { travel = 0; pin.style.height = ""; grid.style.transform = ""; cards().forEach((c, i) => c.style.setProperty("--top", `${Math.min(76 + i * 8, innerHeight - c.offsetHeight - 14)}px`)); }
  };
  new ResizeObserver(measure).observe(document.body); new MutationObserver(measure).observe(grid, { childList: true });
  addEventListener("resize", measure); measure();
  // keyboard users: bring the focused card into view
  grid.addEventListener("focusin", (e) => {
    if (!travel || !e.target.matches(":focus-visible")) return;
    view.scrollLeft = 0;
    const list = cards(), i = list.indexOf(e.target.closest(".proj"));
    scrollTo({ top: pin.getBoundingClientRect().top + scrollY + travel * i / (list.length - 1) });
  });
  if (fine && !reduce) grid.addEventListener("pointermove", (e) => {
    const s = e.target.closest(".proj-shot"); if (!s) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty("--ty", `${((e.clientX - r.left) / r.width - .5) * 9}deg`); s.style.setProperty("--tx", `${((e.clientY - r.top) / r.height - .5) * -9}deg`);
  });

  /* ---------- one loop drives everything ---------- */
  let gx = 0, n = 0, prev = 0, shown = -1, lastK = "";
  const tints = $$(".tint i"), set = (e, k, v) => { if (e["_" + k] !== v) { e["_" + k] = v; e.style.setProperty(k, v); } };
  const frame = (now) => {
    const dt = Math.min(4, (now - prev) / 16.7 || 1); prev = now;
    const y = scrollY, vh = innerHeight;
    vel += ((y - lastY) - vel) * .12; lastY = y;
    if (!reduce && y < hero.offsetHeight) {
      m.x += (m.tx - m.x) * .07; m.y += (m.ty - m.y) * .07;
      const s = y / hero.offsetHeight;
      photo.style.translate = `${m.x * 26}px ${m.y * 14 + s * 60}px`;
      [base, fill, over].forEach((j) => (j.style.translate = `${m.x * -34}px ${m.y * -18 - s * 50}px`));
      left.style.translate = `${m.x * -14 - s * 90}px 0`;
      const r = word.getBoundingClientRect(), idle = now - m.last > 2500;
      const px = idle ? 50 + Math.sin(now / 1100) * 52 : (m.cx - r.left) / r.width * 100, py = idle ? 45 : (m.cy - r.top) / r.height * 100;
      sx += (px - sx) * .1; sy += (py - sy) * .1;
      word.style.setProperty("--mx", `${sx}%`); word.style.setProperty("--my", `${sy}%`);
    }
    const rb = ribbons.getBoundingClientRect();
    if (!reduce && rb.top < vh && rb.bottom > 0) {
      run += 1.1 + Math.abs(vel) * .35;
      const lean = clamp(vel * -.35, -14, 14);
      tracks.forEach((t, i) => { const w = t.scrollWidth / 4; const x = run % w; t.style.transform = `translateX(${i ? -x : x - w}px) skewX(${lean}deg)`; });
    }
    const p = pin.getBoundingClientRect(), inside = p.top < vh * .5 && p.bottom > vh * .5;
    root.classList.toggle("in-projects", inside);
    const list = cards(); let near = 0, best = 1e9;
    if (travel) {
      const goal = clamp(-p.top, 0, travel); gx = reduce ? goal : gx + (goal - gx) * (1 - Math.pow(.86, dt));
      grid.style.transform = `translate3d(${-gx}px,0,0)`;
      bar.style.setProperty("--p", gx / travel);
    }
    if (p.top < vh && p.bottom > 0) {
      list.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = travel ? (r.left + r.width / 2 - innerWidth / 2) / innerWidth : (r.top + r.height / 2 - vh / 2) / vh;
        if (Math.abs(d) <= best) { best = Math.abs(d); near = i; }
        if (travel) { const k = clamp(d, -1, 1); set(c, "--d", k.toFixed(2)); set(c, "--ad", Math.abs(k).toFixed(2)); }
      });
      if (near !== shown && list[near]) { shown = near; tints.forEach((t, i) => t.classList.toggle("on", i === near)); bar.firstChild.textContent = String(near + 1).padStart(2, "0"); bar.lastChild.textContent = String(list.length).padStart(2, "0"); }
    }
    const c = contact.getBoundingClientRect();
    if (c.top < vh) { const k = clamp(c.top / (vh * .75), 0, 1).toFixed(2); if (k !== lastK) contact.style.setProperty("--k", lastK = k); }
    if (n++ % 6 === 0) { spy(); root.classList.toggle("on-lime", c.top < m.cy && c.bottom > m.cy); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
