/* GitHub panels, highlights, code map and visitor's screen. Redraws whenever main.js refreshes its data. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], S = window.SITE, C = window.PORTFOLIO;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const mk = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), plural = (n, w) => `${n} ${w}${n === 1 ? "" : /sh$/.test(w) ? "es" : "s"}`;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { threshold: .25 });

  /* ---- Codeforces ---- */
  const cp = $("#cp-card");
  const codeforces = () => {
    const n = S.cf?.solved ?? S.cpCount; if (!n || $(".cf-num", cp)) return;
    const link = $("a", cp), rank = $(".rank", cp), wall = Math.min(n, 120);
    cp.replaceChildren(mk("div", "cf-num", `<strong>${n}</strong><span>Codeforces<br>problems solved</span>`), mk("div", "", `<div class="cf-wall" aria-hidden="true">${Array.from({ length: wall }, (_, i) => `<i style="--n:${i}"></i>`).join("")}</div><div class="cf-foot"></div>`));
    $(".cf-foot", cp).append(...[rank, link].filter(Boolean)); cp.classList.add("tiled"); io.observe(cp);
  };

  /* ---- languages ---- */
  const lang = $("#langbar").closest(".card"), waffle = mk("div", "waffle"); lang.classList.add("lang-card"); lang.append(waffle); io.observe(lang);
  const languages = () => {
    const rows = $$("#langlist li").map((li) => ({ name: li.childNodes[1].textContent, p: parseFloat($("em", li).textContent), c: $("i", li).style.background }));
    if (!rows.length) return;
    const rest = 100 - rows.reduce((a, r) => a + r.p, 0); if (rest > .9) rows.push({ name: "Other", p: rest, c: "#8b897f" });
    // whole squares that always add up to 100 (largest remainders get the spare ones)
    rows.forEach((r) => { r.n = Math.floor(r.p); }); let spare = 100 - rows.reduce((a, r) => a + r.n, 0);
    [...rows].sort((a, b) => b.p % 1 - a.p % 1).forEach((r) => { if (spare > 0) { r.n++; spare--; } });
    let k = 0;
    waffle.innerHTML = `<div class="waffle-sq" aria-hidden="true">${rows.map((r, j) => `<i data-j="${j}" style="--c:${r.c};--n:_"></i>`.repeat(r.n)).join("").replace(/--n:_/g, () => `--n:${k++}`)}</div><ul>${rows.map((r, j) => `<li data-j="${j}" style="--c:${r.c}"><b></b>${esc(r.name)}<em>${Math.round(r.p)}%</em></li>`).join("")}</ul>`;
  };
  const pick = (e) => { const j = e.type === "pointerleave" ? null : e.target.closest("[data-j]")?.dataset.j; waffle.classList.toggle("pick", j != null); $$("[data-j]", waffle).forEach((x) => x.classList.toggle("on", x.dataset.j === j)); };
  waffle.addEventListener("pointerover", pick); waffle.addEventListener("pointerleave", pick);

  /* ---- activity ---- */
  const act = $("#activity").closest(".card"), lanes = mk("div", ""); act.classList.add("lane-card"); act.append(lanes); io.observe(act);
  const KIND = { PushEvent: "push", PullRequestEvent: "pull request", ForkEvent: "fork", ReleaseEvent: "release", IssuesEvent: "issue", WatchEvent: "star" };
  const activity = () => {
    const ev = S.events?.length ? S.events : (S.gh?.recent || []).map((r) => ({ type: "PushEvent", repo: `${S.gh.user.login}/${r.name}`, at: r.at }));
    const mid = (d) => new Date(d).setHours(0, 0, 0, 0), now = mid(Date.now()), by = new Map();
    ev.forEach((e) => {
      if (!e.repo || !KIND[e.type]) return;
      const age = Math.round((now - mid(e.at)) / 864e5), r = by.get(e.repo) || by.set(e.repo, { repo: e.repo, last: 1e9, days: Array(14).fill(0), kinds: {} }).get(e.repo);
      r.last = Math.min(r.last, age); if (age >= 0 && age < 14) { r.days[13 - age]++; r.kinds[KIND[e.type]] = (r.kinds[KIND[e.type]] || 0) + 1; }
    });
    const list = [...by.values()].filter((r) => r.last < 14).sort((a, b) => a.last - b.last).slice(0, 5);
    if (!list.length) { $("#activity").style.display = "grid"; return; }
    const top = Math.max(...list.flatMap((r) => r.days));
    $("#activity-src").textContent = "last 14 days";
    lanes.innerHTML = `<ul class="lanes">${list.map((r) => { const [kind, n] = Object.entries(r.kinds).sort((a, b) => b[1] - a[1])[0];
      return `<li><div><a href="https://github.com/${esc(r.repo)}" target="_blank" rel="noopener">${esc(r.repo.split("/").pop().replace(/[_-]+/g, " "))}</a><span>${plural(n, kind)}, ${r.last ? `${plural(r.last, "day")} ago` : "today"}</span></div><div class="lane" aria-hidden="true">${r.days.map((d, i) => `<i style="--n:${i};--a:${d ? (.45 + .55 * d / top).toFixed(2) : 0}"></i>`).join("")}</div></li>`; }).join("")}</ul><div class="lane-days" aria-hidden="true"><span>2 weeks ago</span><span>Today</span></div>`;
  };

  /* ---- highlights ---- */
  const ART = {
    Professional: "..XXXXX../..X...X../XXXXXXXXX/XXXXXXXXX/XXXX.XXXX/XXX...XXX/XXXX.XXXX/XXXXXXXXX/XXXXXXXXX",
    "In production": "..XXXXX../.XX.X.XX./XX..X..XX/X...X...X/XXXXXXXXX/X...X...X/XX..X..XX/.XX.X.XX./..XXXXX..",
    Shipper: "....X..../...XXX.../..XXXXX../..XX.XX../..XXXXX../.XXXXXXX./XXXXXXXXX/X..X.X..X/...X.X...",
    Polyglot: "XXXXXXXXX/XXXXXXXXX/X.XX.XX.X/XXXXXXXXX/XXXXXXXXX/.XXX...../.XX....../.X.......",
    "Problem solver": "XXXXXXXXX/X.XXXXX.X/X.XXXXX.X/XXXXXXXXX/..XXXXX../...XXX.../....X..../....X..../..XXXXX..",
    "Power day": ".....XXX./....XXX../...XXX.../..XXXXXX./.XXXXXX../....XXX../...XXX.../..XXX..../..X......",
    Certified: "XXXXXXXXX/XXXXXXXXX/XXXXXXX.X/XXXXXX.XX/X.XXX.XXX/XX.X.XXXX/XXX.XXXXX/.XXXXXXX./...XXX...",
    "Full-stack": "XXXXXXXXX/XXXXXXX.X/........./XXXXXXXXX/XXXXXXX.X/........./XXXXXXXXX/XXXXXXX.X",
    Volunteer: ".XX...XX./XXXX.XXXX/XXXXXXXXX/XXXXXXXXX/.XXXXXXX./..XXXXX../...XXX.../....X....",
    "Mobile + API": "..XXXXX../..X...X../..X...X../..X...X../..X...X../..X...X../..XXXXX../..XX.XX../..XXXXX..",
  };
  const highlights = () => $$("#badges .badge-ach").forEach((b) => {
    if ($("rect", b)) return;
    const name = $("strong", b).textContent, text = $("span", b.lastElementChild).textContent, m = text.match(/^(\d+\+?)\s+(.*)/);
    let s = ""; (ART[name] || ART["Full-stack"]).split("/").forEach((row, y) => [...row].forEach((c, x) => { if (c === "X") s += `<rect x="${x + .05}" y="${y + .05}" width=".9" height=".9" rx=".14" style="--dx:${((x - 4) * .22 + (Math.random() - .5) * .9).toFixed(2)}px;--dy:${((y - 4) * .22 + (Math.random() - .5) * .9).toFixed(2)}px"/>`; }));
    $(".medal", b).innerHTML = `<svg viewBox="0 0 9 9">${s}</svg>`;
    b.lastElementChild.innerHTML = `${m ? `<span class="n">${m[1]}</span>` : ""}<strong>${esc(name)}</strong><span class="d">${esc(m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : text)}</span>`;
  });
  $(".badges-card .card-head .muted").textContent = "From my real GitHub numbers";

  let queued = 0;
  const draw = () => { queued = 0; codeforces(); languages(); activity(); highlights(); };
  const mo = new MutationObserver(() => { queued ||= requestAnimationFrame(draw); });
  [cp, $("#langlist"), $("#activity"), $("#badges")].forEach((e) => mo.observe(e, { childList: true })); draw();

  /* ---- code map ---- */
  const more = $(".hood-more"), xray = mk("div", "xray", '<div class="map" role="group" aria-label="Files of this website"></div><div class="reader"><div class="reader-top"><div><strong></strong><span></span></div><button type="button">Another part</button></div><pre tabindex="0" aria-label="Source code"></pre></div>');
  const key = mk("p", "map-key", '<span><i class="html"></i>HTML</span><span><i class="css"></i>CSS</span><span><i class="js"></i>JavaScript</span><span>Bigger block, more lines. Click one to read it.</span>');
  const colour = (l, js) => {
    const re = js ? /(\/\/.*$|\/\*.*?(?:\*\/|$))|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(const|let|var|function|return|if|else|for|of|in|new|async|await|try|catch|throw|typeof|null|true|false)\b|\b(\d+(?:\.\d+)?)\b/g : /(\/\*.*?(?:\*\/|$)|<!--.*?(?:-->|$))|("[^"]*")|(^\s*[^{}:;<>]+(?=\{)|<\/?[\w-]+)|(#[\da-f]{3,8}\b|-?\d*\.?\d+(?:px|vw|vh|em|deg|s|ms|%)?)/gi;
    let o = "", at = 0, m; while ((m = re.exec(l))) { if (!m[0]) { re.lastIndex++; continue; } o += esc(l.slice(at, m.index)) + `<span class="${m[1] ? "c" : m[2] ? "s" : m[3] ? "kw" : "n"}">${esc(m[0])}</span>`; at = re.lastIndex; } return o + esc(l.slice(at));
  };
  // squarified treemap: keeps every block as close to square as it can
  const treemap = (items, x, y, w, h, out = []) => {
    if (!items.length) return out;
    const sum = items.reduce((a, i) => a + i.v, 0), side = Math.min(w, h), k = w * h / sum; let row = [], best = Infinity;
    for (const it of items) { const t = [...row, it], a = t.reduce((p, i) => p + i.v, 0) * k, worst = Math.max(...t.map((i) => { const r = side * side * i.v * k / (a * a); return Math.max(r, 1 / r); })); if (worst > best) break; best = worst; row = t; }
    const thick = row.reduce((p, i) => p + i.v, 0) * k / side; let o = 0;
    row.forEach((i) => { const len = i.v * k / thick; out.push({ ...i, r: w >= h ? [x, y + o, thick, len] : [x + o, y, len, thick] }); o += len; });
    return w >= h ? treemap(items.slice(row.length), x + thick, y, w - thick, h, out) : treemap(items.slice(row.length), x, y + thick, w, h - thick, out);
  };
  S.sources().then((files) => {
    files = files.filter((f) => f.t).map((f) => ({ ...f, lines: f.t.split(/\r?\n/) })); if (!files.length) return;
    more.before(xray, key);
    const map = $(".map", xray), pre = $("pre", xray), title = $(".reader-top strong", xray), sub = $(".reader-top span", xray); let cur, W = 0;
    const read = (f) => {
      const LEN = Math.min(34, f.lines.length), avg = (a) => { const p = f.lines.slice(a, a + LEN); return p.reduce((s, l) => s + Math.max(0, l.length - 60), 0) + p.filter((l) => !l.trim()).length * 20; };
      const tries = Array.from({ length: 14 }, () => Math.floor(Math.random() * (f.lines.length - LEN + 1))).filter((a) => !(f === cur && a === f.at));
      f.at = (tries.length ? tries : [0]).sort((a, b) => avg(a) - avg(b))[0]; cur = f;
      const js = f.f.endsWith(".js"), part = f.lines.slice(f.at, f.at + LEN), cut = Math.min(...part.filter((l) => l.trim()).map((l) => l.search(/\S/)));
      title.textContent = f.f.split("/").pop(); sub.textContent = `Lines ${f.at + 1} to ${f.at + LEN} of ${f.lines.length.toLocaleString("en")}`;
      pre.innerHTML = part.map((l, i) => `<div style="--n:${i}"><b>${f.at + i + 1}</b>${colour(l.slice(cut), js)}</div>`).join(""); pre.scrollTo(0, 0);
      $$("button", map).forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === f.f));
    };
    const lay = () => {
      if (map.clientWidth === W) return; W = map.clientWidth; const H = map.clientHeight;
      map.innerHTML = treemap(files.map((f) => ({ f: f.f, v: Math.max(f.lines.length, 60), n: f.lines.length })).sort((a, b) => b.v - a.v), 0, 0, W, H).map((b) => {
        const [x, y, w, h] = b.r, nm = b.f.split("/").pop();
        return `<button type="button" data-f="${b.f}" aria-pressed="${cur?.f === b.f}" aria-label="${b.f}, ${b.n} lines" title="${b.f}, ${b.n} lines" class="${b.f.split(".").pop()}${w < nm.length * 8.4 + 26 || h < 34 ? " tiny" : ""}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><span>${nm}${h > 58 ? `<small>${b.n.toLocaleString("en")} lines</small>` : ""}</span></button>`;
      }).join("");
    };
    map.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) read(files.find((f) => f.f === b.dataset.f)); });
    $(".reader-top button", xray).addEventListener("click", () => read(cur));
    new ResizeObserver(lay).observe(map); lay(); read(files.find((f) => f.f === "js/main.js") || files[0]);
  });

  /* ---- visitor's screen ---- */
  const env = $("#env"), card = env.closest(".card"), box = mk("div", "setup-in", '<div class="mon" aria-hidden="true"><div class="mon-s"><div class="mon-v"><strong></strong><span>this window</span><i></i><u></u></div></div><div class="mon-f"></div></div><div><h3>You, right now</h3><p>Read by your own browser and never sent anywhere.</p></div>');
  card.classList.add("setup"); $(".card-head", card).remove(); card.prepend(box); box.lastChild.append(env);
  const NAMES = { cpu: "Processor", timezone: "Time zone" };
  const eo = new MutationObserver(() => setup());
  const setup = () => { // main.js rewrites this list when the theme or window changes
    if ($("dt", env)?.parentNode !== env) return;
    const rows = [["screen", `${screen.width} × ${screen.height}`], ...$$("dt", env).map((d) => [d.textContent, d.nextElementSibling.textContent]).filter(([k]) => k !== "screen" && k !== "theme")];
    env.innerHTML = rows.map(([k, v]) => `<div><dt>${esc(NAMES[k] || k)}</dt><dd>${esc(v.replace(/ · /g, ", "))}</dd></div>`).join("");
  };
  setup(); eo.observe(env, { childList: true });
  const mon = $(".mon", box), view = $(".mon-v", box), dot = $("i", view), bar = $("u", view);
  const size = () => {
    const land = innerWidth > innerHeight, a = Math.max(screen.width, innerWidth), b = Math.max(screen.height, innerHeight);
    mon.style.setProperty("--ar", a / b); mon.classList.toggle("phone", !land && a < b);
    view.style.width = `${innerWidth / a * 100}%`; view.style.height = `${innerHeight / b * 100}%`; $("strong", view).textContent = `${innerWidth} × ${innerHeight}`; scroll();
  };
  const scroll = () => { const h = document.documentElement.scrollHeight; bar.style.height = `${Math.max(8, innerHeight / h * 100)}%`; bar.style.top = `${clamp(scrollY / (h - innerHeight), 0, 1) * 92}%`; };
  addEventListener("resize", size); addEventListener("scroll", scroll, { passive: true });
  addEventListener("pointermove", (e) => { dot.style.left = `${e.clientX / innerWidth * 100}%`; dot.style.top = `${e.clientY / innerHeight * 100}%`; }, { passive: true }); size();
})();
