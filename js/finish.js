/* GitHub city, certificates, résumé and "how it's built". Runs after sections.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => 1 - Math.pow(1 - t, 4);
  const mk = (cls, html = "") => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; return e; };
  const set = (e, k, v) => { if (e["$" + k] !== v) { e["$" + k] = v; e.style.setProperty(k, v); } };
  let mx = 0, my = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  /* ================= GITHUB CITY ================= */
  const sky = mk("sky", '<canvas role="img"></canvas><div class="sky-n" aria-hidden="true"><strong>0</strong><span>contributions in the last year</span></div><div class="sky-tip"></div>');
  const cv = $("canvas", sky), g = cv.getContext("2d"), tip = $(".sky-tip", sky), num = $("strong", sky);
  let days = null, total = 0, max = 1, grow = 0, yaw = .5, W = 0, H = 0, boxes = [], hot = null, px = -1, py = -1, colours = null, theme = "";
  const feed = (c) => {
    if (!c?.contributions?.length || days?.src === c) return;
    days = c.contributions.slice(-371); days.src = c; total = Object.values(c.total)[0]; max = Math.max(1, ...days.map((d) => d.count));
    cv.setAttribute("aria-label", `${total} GitHub contributions in the last year, shown as a 3D city with one tower per day`);
    if (!sky.isConnected) { $("#stat-grid").before(sky); root.classList.add("has-sky"); }
    if (reduce) grow = 1;
  };
  const poll = setInterval(() => { feed(window.SITE?.contrib); if (days) clearInterval(poll); }, 300);
  setTimeout(() => { if (!days) fetch("assets/data/github.json").then((r) => r.json()).then((d) => feed(d.contrib)).catch(() => {}); }, 4000);
  const quad = (a, b, c, d, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); };
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
  const city = (now) => {
    const dpr = Math.min(2, devicePixelRatio || 1), w = sky.clientWidth, h = sky.clientHeight;
    if (w !== W || h !== H) { W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; sky.style.setProperty('--inset', `${$('#stat-grid').getBoundingClientRect().left - sky.getBoundingClientRect().left}px`); }
    if (root.dataset.theme !== theme) { theme = root.dataset.theme; colours = theme === "light" ? { base: [208, 205, 196], lo: [178, 205, 120], hi: [66, 108, 10], dark: [40, 60, 10] } : { base: [38, 39, 34], lo: [84, 104, 30], hi: [212, 255, 79], dark: [10, 12, 6] }; }
    const small = W < 861, list = small ? days.slice(-182) : days, off = new Date(list[0].date).getDay(), weeks = Math.ceil((list.length + off) / 7);
    const goal = (small ? .62 : .46) + mx * (small ? 0 : .5) + Math.sin(now / 5200) * .05;
    yaw += (goal - yaw) * .05;
    const c = Math.cos(yaw), s = Math.sin(yaw), u = W * (small ? .9 : .84) / (weeks * c + 7 * s), k = .52, tall = H * (small ? .3 : .4), b = u * .42;
    const cx = W / 2, cy = H * (small ? .66 : .6);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    boxes = list.map((d, i) => { const n = i + off, x = (Math.floor(n / 7) - (weeks - 1) / 2) * u, z = (n % 7 - 3) * u; return { d, x, z, wk: Math.floor(n / 7) / weeks, depth: z * c - x * s }; }).sort((p, q) => p.depth - q.depth);
    hot = null;
    const P = (x, z, y) => [cx + x * c + z * s, cy + (z * c - x * s) * k - y];
    boxes.forEach((o) => {
      const t = ease(clamp(grow * 2 - o.wk, 0, 1)), y = 2 + (o.d.count ? (.1 + .9 * Math.sqrt(o.d.count / max)) * tall * t : 0);
      o.top = P(o.x, o.z, y); o.bot = P(o.x, o.z, 0);
      if (px >= 0 && Math.abs(px - o.top[0]) < u * .55 && py > o.top[1] - u * .35 && py < o.bot[1] + u * .35) hot = o;
      o.y = y; o.t = t;
    });
    boxes.forEach((o) => {
      const { x, z, y, d } = o, f = d.count ? .35 + .65 * Math.sqrt(d.count / max) : 0;
      let col = d.count ? colours.lo.map((v, i) => v + (colours.hi[i] - v) * f) : colours.base;
      if (o === hot) col = theme === "light" ? [12, 12, 11] : [255, 255, 255];
      const A = P(x - b, z - b, y), B = P(x + b, z - b, y), C = P(x + b, z + b, y), D = P(x - b, z + b, y), D0 = P(x - b, z + b, 0), C0 = P(x + b, z + b, 0), A0 = P(x - b, z - b, 0);
      if (y > 3) { quad(D, C, C0, D0, mix(col, colours.dark, .42)); quad(A, D, D0, A0, mix(col, colours.dark, .66)); }
      quad(A, B, C, D, mix(col, colours.dark, 0));
    });
    if (hot) {
      const n = hot.d.count; tip.textContent = `${n || "No"} contribution${n === 1 ? "" : "s"}, ${new Date(hot.d.date + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`;
      tip.style.transform = `translate(${clamp(hot.top[0] - tip.offsetWidth / 2, 8, W - tip.offsetWidth - 8)}px, ${Math.max(0, hot.top[1] - 52)}px)`;
    }
    tip.style.opacity = hot ? 1 : 0;
    num.textContent = Math.round(total * ease(grow));
  };
  sky.addEventListener("pointermove", (e) => { const r = sky.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  sky.addEventListener("pointerleave", () => { px = py = -1; });

  /* ================= CERTIFICATES ================= */
  const certs = $("#cert-list");
  const deal = () => { const c = $$(".cert-card", certs), m = (c.length - 1) / 2; c.forEach((e, i) => { e.style.setProperty("--r", i - m); e.style.setProperty("--a", Math.abs(i - m)); }); };
  new MutationObserver(deal).observe(certs, { childList: true }); deal();
  $("#certs .sec-note").textContent = "Pick a card to see the full certificate.";

  /* ================= RÉSUMÉ ================= */
  const thumb = $(".resume-thumb"), paper = mk("paper", "<i></i><i></i>"); thumb.before(paper); paper.append(thumb);

  /* ================= HOW IT'S BUILT ================= */
  const hg = $("#hood-grid"), blow = mk("blow", `<div class="stage" aria-hidden="true"><div class="stack3">
    <div class="layer html" style="--z:0"><b style="inset:16px 16px auto;height:26px"></b><b style="left:16px;top:58px;width:48%;height:120px"></b><b style="right:16px;top:58px;width:36%;height:172px"></b><b style="left:16px;top:194px;width:30%;height:34px"></b><em>HTML</em></div>
    <div class="layer css" style="--z:1"><b style="inset:16px 16px auto;height:26px;background:var(--text);opacity:.25"></b><b style="left:16px;top:58px;width:48%;height:120px;background:var(--text);opacity:.85"></b><b style="right:16px;top:58px;width:36%;height:172px;background:linear-gradient(140deg,#d4ff4f,#14b8a6)"></b><b style="left:16px;top:194px;width:30%;height:34px;border-radius:99px;background:var(--accent)"></b><em>CSS</em></div>
    <div class="layer js" style="--z:2"><pre>const frame = (now) =&gt; {
  light.x += (mouse.x - light.x) * .1;
  city.draw(contributions);
  pills.forEach(fall);
  requestAnimationFrame(frame);
};</pre><em>JavaScript</em></div>
    <div class="layer done" style="--z:3"><span>JISAN</span></div></div></div>`);
  hg.before(blow); blow.append(hg);
  const stack = $(".stack3", blow), stage = $(".stage", blow);

  /* ================= LOOP ================= */
  const badges = $("#badges");
  const at = (e) => e.getBoundingClientRect();
  let last = 0;
  const frame = (now) => {
    const vh = innerHeight, dt = Math.min(50, now - last); last = now;
    if (days) { const r = at(sky); if (r.top < vh && r.bottom > 0) { if (r.top < vh * .6 && grow < 1) grow = Math.min(1, grow + dt / 2600); city(now); } }
    let r = at(badges);
    if (innerWidth > 1024 && r.top < vh && r.bottom > 0) { const room = Math.max(0, badges.scrollWidth - $('#stat-grid').clientWidth); set(badges, "transform", `translateX(${(-room * clamp((vh * .9 - r.top) / (vh * .75), 0, 1)).toFixed(1)}px)`); }
    r = at(certs); if (r.top < vh && r.bottom > 0) set(certs, "--o", clamp((vh * .95 - r.top) / (vh * .5), 0, 1).toFixed(3));
    const card = paper.parentElement; r = at(card);
    if (r.top < vh && r.bottom > 0) { set(paper, "--k", reduce ? 0 : clamp((r.top + r.height * .45 - vh * .55) / (vh * .6), 0, 1).toFixed(3)); if (!reduce) { set(paper, "--ry", `${(mx * 16).toFixed(1)}deg`); set(paper, "--rx", `${(my * -10).toFixed(1)}deg`); } }
    r = at(stage);
    if (r.top < vh && r.bottom > 0) { set(stack, "--e", reduce ? 1 : ease(clamp((vh * .9 - r.top) / (vh * .75), 0, 1)).toFixed(3)); if (!reduce) set(stack, "--spin", `${(mx * -14).toFixed(1)}deg`); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
