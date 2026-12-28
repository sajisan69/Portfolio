/* Experience and Skills. Runs after upgrade.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.PORTFOLIO, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mk = (cls, tag = "div") => { const e = document.createElement(tag); e.className = cls; return e; };

  /* ================= EXPERIENCE ================= */
  const log = $("#gitlog"), xp = mk("xp"), side = mk("xp-side"), main = mk("xp-main"), rail = mk("xp-rail");
  const year = mk("xp-year"), now = mk("xp-now", "p");
  side.setAttribute("aria-hidden", "true"); side.append(year, now);
  rail.setAttribute("aria-hidden", "true"); rail.innerHTML = "<i></i><b></b>";
  log.before(xp); main.append(rail, log); xp.append(side, main);
  let cur = -1, last = "";
  const show = (e) => {
    const y = (e.date.match(/\d{4}/) || e.date.match(/^\S+/))[0];
    if (y !== last) {
      $$("span:not(.out)", year).forEach((s) => { s.classList.add("out"); setTimeout(() => s.remove(), 500); });
      const s = document.createElement("span"); s.textContent = last = y; year.append(s);
    }
    const o = document.createElement("small"); o.textContent = e.org; now.replaceChildren(e.date, o);
  };
  const story = () => {
    const r = main.getBoundingClientRect(), mid = innerHeight * .5;
    if (r.top > innerHeight || r.bottom < 0) return;
    rail.style.setProperty("--p", clamp((mid - r.top) / r.height, 0, 1).toFixed(4));
    const items = $$(".commit", log); let best = 0, dist = 1e9;
    items.forEach((c, i) => { const b = c.getBoundingClientRect(), d = b.top <= mid && b.bottom >= mid ? 0 : Math.min(Math.abs(b.top - mid), Math.abs(b.bottom - mid)); if (d < dist) { dist = d; best = i; } });
    items.forEach((c, i) => c.classList.toggle("now", i === best));
    if (best !== cur) { cur = best; show(C.experience[best]); }
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; story(); }); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  new MutationObserver(ask).observe(log, { childList: true });
  show(C.experience[0]); story();

  /* ================= SKILLS ================= */
  if (reduce) return;                                   // the plain list stays for reduced motion
  const list = $("#stack-chips"), pit = mk("pit"), tabs = mk("pit-tabs");
  list.classList.add("sr"); list.before(tabs, pit); pit.setAttribute("aria-hidden", "true");
  const touch = !matchMedia("(hover: hover) and (pointer: fine)").matches;
  $("#stack .sec-note").textContent = touch ? "Tap the pile to toss it, or pick a group to light it up." : "Grab one and throw it, or pick a group to light it up.";
  const P = [];
  C.skills.forEach((g, gi) => g.items.forEach((t, i) => { const e = mk(`pill k${(gi + i) % 4}`); e.textContent = t; pit.append(e); P.push({ e, g: gi, t, x: 0, y: 0, px: 0, py: 0, w: 0, h: 0 }); }));
  let W = 0, H = 0, live = false, visible = false, calm = 0, held = null, hx = 0, hy = 0, mx = -999, my = -999, mvx = 0, mvy = 0;
  const size = () => {
    W = pit.clientWidth; H = pit.clientHeight; const small = W < 861;
    P.forEach((p) => {
      const f = small ? (p.g === 0 ? 20 : 15.5) : clamp(W / 1366, .8, 1.35) * (p.g === 0 ? 46 : p.g < 3 ? 34 : 25);
      p.e.style.fontSize = `${f}px`; p.e.style.padding = `${f * .5}px ${f * .85}px`;
      p.w = p.e.offsetWidth; p.h = p.e.offsetHeight;
    });
  };
  const wake = () => { calm = 0; if (live && visible && !running) { running = true; requestAnimationFrame(tick); } };
  let running = false, slip = 1;
  const start = () => {
    live = true; slip = 1; size();
    P.forEach((p, i) => { p.x = p.w / 2 + ((i * .618 + .1) % 1) * Math.max(1, W - p.w); p.y = -40 - i * 34; p.px = p.py = 0; });
    wake();
  };
  const solve = () => {
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dy = b.y - a.y, min = (a.h + b.h) / 2 + 2;
        if (dy > min || dy < -min) continue;
        const dx = b.x - a.x, gap = Math.max(0, Math.abs(dx) - (a.w - a.h + b.w - b.h) / 2);
        if (gap >= min) continue;
        let nx = Math.sign(dx || 1) * gap, ny = dy, d = Math.hypot(nx, ny);
        if (d < .01) { ny = i % 2 ? 1 : -1; d = 1; }
        if (d >= min) continue;
        const m = (min - d) / d * .5, ma = a === held ? 0 : b === held ? 2 : 1, mb = 2 - ma;
        a.x -= nx * m * ma; a.y -= ny * m * ma; b.x += nx * m * mb; b.y += ny * m * mb;
        a.hit = b.hit = true;
        // resting on top of another pill: slip off sideways instead of balancing in a tower
        if (k === 0 && slip > 0 && gap < min * .4) {
          const up = dy > 0 ? a : b, low = up === a ? b : a, off = up.x - low.x;
          if (up !== held) up.x += (off >= 0 ? 1 : -1) * 1.5 * slip;
        }
      }
      P.forEach((p) => {
        if (p === held) return;
        p.x = clamp(p.x, p.w / 2, W - p.w / 2);
        if (p.y > H - p.h / 2) { p.y = H - p.h / 2; p.hit = true; }
      });
    }
  };
  let acc = 0, prev = 0;
  const step = () => {
    let move = 0;
    P.forEach((p) => {
      p.ox = p.x; p.oy = p.y; p.hit = false;
      if (p === held) { p.x += (hx - p.x) * .45; p.y += (hy - p.y) * .45; return; }
      p.x += p.px; p.y += p.py = Math.min(p.py + .75, 26);
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(clamp(Math.abs(dx) - p.w / 2 + p.h / 2, 0, 1e4), dy), sp = Math.hypot(mvx, mvy);
      if (!held && d < p.h * .8 && sp > 2) { p.x += clamp(mvx, -30, 30) * .3; p.y += clamp(mvy, -30, 30) * .3; }
    });
    solve();
    P.forEach((p) => {
      const f = p.hit ? .9 : .995;
      p.px = clamp((p.x - p.ox) * f, -34, 34); p.py = clamp((p.y - p.oy) * (p.hit ? .82 : 1), -34, 26);
      move = Math.max(move, Math.abs(p.x - p.ox), Math.abs(p.y - p.oy));
    });
    slip = Math.max(0, slip - .0035);
    mvx *= .6; mvy *= .6;
    calm = move < .25 && !held ? calm + 1 : 0;
  };
  const tick = (t) => {
    if (!visible || calm > 45) { running = false; prev = 0; return; }
    acc += Math.min(50, prev ? t - prev : 16.7); prev = t;
    while (acc >= 16.6) { step(); acc -= 16.6; }
    P.forEach((p) => (p.e.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px, ${(p.y - p.h / 2).toFixed(1)}px) rotate(${clamp(p.px * 1.3, -16, 16).toFixed(1)}deg)`));
    requestAnimationFrame(tick);
  };
  const toss = (f, power = 1) => { slip = 1; P.forEach((p) => { if (f(p)) { p.py = -(13 + Math.random() * 13) * power; p.px = (Math.random() - .5) * 20 * power; } }); wake(); };

  /* group buttons */
  const btn = (t, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.className = cls; tabs.append(b); return b; };
  const all = btn("All"), groups = C.skills.map((g) => btn(g.group));
  const pick = (gi) => {
    [all, ...groups].forEach((b, i) => b.setAttribute("aria-pressed", String(i - 1 === gi)));
    pit.classList.toggle("pick", gi >= 0); P.forEach((p) => p.e.classList.toggle("on", p.g === gi));
  };
  all.onclick = () => { pick(-1); toss(() => true, .6); };
  groups.forEach((b, i) => (b.onclick = () => { pick(i); toss((p) => p.g === i, 1.1); }));
  btn("Shake it", "shake").onclick = () => toss(() => true, 1.25);
  pick(-1);

  /* pointer */
  const at = (e) => { const r = pit.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pit.addEventListener("pointerdown", (e) => {
    const [x, y] = at(e);
    if (e.pointerType === "touch") return;
    held = P.find((p) => p.e === e.target) || null;
    if (held) { hx = x; hy = y; held.e.classList.add("held"); pit.setPointerCapture(e.pointerId); wake(); }
  });
  pit.addEventListener("click", (e) => { if (e.pointerType === "touch") { const [x, y] = at(e); toss((p) => Math.hypot(p.x - x, p.y - y) < 170, 1); } });
  pit.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const [x, y] = at(e); if (mx > -900) { mvx = x - mx; mvy = y - my; } mx = hx = x; my = hy = y; wake();
  });
  const drop = () => { if (held) { held.e.classList.remove("held"); held = null; slip = 1; wake(); } };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  pit.addEventListener("pointerleave", () => { mx = my = -999; mvx = mvy = 0; });
  new IntersectionObserver((es) => { const e = es[es.length - 1]; visible = e.isIntersecting; if (visible) live ? wake() : e.intersectionRatio > .2 && document.fonts.ready.then(() => live || start()); }, { threshold: [0, .25] }).observe(pit);
  let pw = innerWidth;
  addEventListener("resize", () => { if (live && innerWidth !== pw) { pw = innerWidth; size(); toss(() => true, .3); } });
})();
