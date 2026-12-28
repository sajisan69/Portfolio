/* First screen: the name stretches near the pointer, the photo is built from squares. Runs last. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = $(".hero"), right = $(".duo-right"), cut = $(".cutout", right), photo = $("img", cut), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let mx = -1e4, my = -1e4, seen = -1e9;
  hero.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; seen = performance.now(); } }, { passive: true });
  hero.addEventListener("pointerleave", () => { mx = my = -1e4; });

  /* ---- name ---- */
  const chars = [...document.querySelectorAll(".duo-left .char")].map((el, i) => ({ el, i, f: 0, last: "" }));
  const stretch = (now) => {
    const live = now - seen < 2500 && mx > -1e3, size = parseFloat(getComputedStyle(chars[0].el).fontSize), reach = size * 1.7;
    const box = chars.map((c) => c.el.getBoundingClientRect()); // read everything first, then write
    chars.forEach((c, n) => {
      const b = box[n], d = Math.hypot(b.left + b.width / 2 - mx, (b.top + b.height / 2 - my) * 1.2);
      const goal = live ? Math.pow(clamp(1 - d / reach, 0, 1), 1.4) : Math.pow(Math.max(0, Math.sin(now / 900 - c.i * .55 - (n > 5 ? .8 : 0))), 3) * .55;
      c.f += (goal - c.f) * .12; const v = c.f.toFixed(2);
      if (v !== c.last) c.el.style.setProperty("--f", c.last = v);
    });
  };

  /* ---- photo ---- */
  const N = 44, cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.className = "bits"; cv.setAttribute("aria-hidden", "true"); cut.append(cv);
  const tones = ["#1c230b", "#3b4a14", "#6c8628", "#a3c83b", "#d4ff4f"];
  let cells = null, born = 0, S = 0, dirty = true;
  const sample = () => {
    const t = document.createElement("canvas"); t.width = t.height = N; const x = t.getContext("2d", { willReadFrequently: true });
    x.drawImage(photo, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const i = (r * N + c) * 4; if (d[i + 3] < 40) continue;
      const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
      cells.push({ r, c, tone: clamp(Math.floor(l * 5.4), 0, 4), rnd: Math.random(), heat: 0, out: 1000 + (r / N) * 900 + Math.random() * 900 });
    }
    born = performance.now();
  };
  const paint = (now) => {
    const w = cut.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    if (Math.round(w * dpr) !== S) { S = cv.width = cv.height = Math.round(w * dpr); }
    cv.style.translate = photo.style.translate;
    const age = now - born, intro = age < 3200, b = cv.getBoundingClientRect(), px = (mx - b.left) / b.width * N, py = (my - b.top) / b.height * N;
    const near = !intro && now - seen < 120 && px > -4 && px < N + 4 && py > -4 && py < N + 4;
    if (!intro && !near && !dirty) return;
    dirty = false; g.clearRect(0, 0, S, S); const u = S / N;
    for (const q of cells) {
      let k;
      if (intro) k = clamp((q.out - age) / 260, 0, 1);
      else {
        if (near) { const d = Math.hypot(q.c - px, q.r - py); if (d < 6.5 && q.rnd < 1.05 - d / 6.5) q.heat = 1; }
        q.heat = Math.max(0, q.heat - .022); k = Math.min(1, q.heat * 1.6);
      }
      if (k <= 0) continue; dirty = true;
      const s = u * .9 * k; g.fillStyle = tones[q.tone]; g.fillRect((q.c + .5) * u - s / 2, (q.r + .5) * u - s / 2, s, s);
    }
    if (intro) dirty = true;
  };
  const ready = () => { try { sample(); } catch { cells = null; cv.remove(); } };
  if (photo.complete && photo.naturalWidth) ready(); else photo.addEventListener("load", ready, { once: true });
  // tap (or click) the photo to build it again
  right.addEventListener("click", () => { if (cells && performance.now() - born > 3200) { born = performance.now(); dirty = true; } });

  const frame = (now) => {
    if (scrollY < hero.offsetHeight) { stretch(now); if (cells) paint(now); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
