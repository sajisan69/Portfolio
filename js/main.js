(() => {
  "use strict";
  const C = window.PORTFOLIO;
  const GI = Object.assign({ projects: "auto", topN: 6, sortBy: "stars", exclude: [], includeForks: false, useProfile: true }, C.githubImport);
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => Number(n).toLocaleString("en-US");

  const LANG_COLORS = {
    JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", Go: "#00ADD8", Rust: "#dea584", Java: "#b07219",
    "C++": "#f34b7d", C: "#555555", "C#": "#178600", PHP: "#4F5D95", Ruby: "#701516", Kotlin: "#A97BFF", Swift: "#F05138",
    Dart: "#00B4AB", HTML: "#e34c26", CSS: "#563d7c", SCSS: "#c6538c", Shell: "#89e051", Lua: "#000080", Vue: "#41b883",
    Svelte: "#ff3e00", "Jupyter Notebook": "#DA5B0B", Dockerfile: "#384d54", SQL: "#e38c00", Elixir: "#6e4a7e", Haskell: "#5e5086",
  };
  const langColor = (l, i) => LANG_COLORS[l] || ["#7aa2ff", "#ff9e64", "#bb9af7", "#2ac3de", "#e0af68", "#9ece6a"][i % 6];

  /* ================= STATE (shared with terminal) ================= */
  const S = {
    handle: C.handle || "dev",
    name: C.name,
    roles: C.roles?.length ? C.roles : ["Developer"],
    bio: C.bio,
    location: C.location,
    avatar: C.avatar,
    links: { ...C.links },
    experience: C.experience || [],
    gh: null,
    contrib: null,

    stack() {
      const s = { ...(C.stack || {}) };
      if (this.gh?.langs.length) {
        s["detected-on-github"] = Object.fromEntries(this.gh.langs.slice(0, 8).map(([l, p]) => [l.toLowerCase(), `${p.toFixed(1)}%`]));
      }
      if (this.gh?.topics.length) {
        s["repo-topics"] = Object.fromEntries(this.gh.topics.slice(0, 10).map(([t, n]) => [t, `×${n}`]));
      }
      return s;
    },
    projectList() {
      const mode = GI.projects === "auto" ? (this.gh ? "github" : "manual") : GI.projects;
      const manual = C.projects || [];
      const gh = this.gh?.projects || [];
      if (mode === "github") return gh.length ? gh : manual;
      if (mode === "both") return [...manual, ...gh];
      return manual;
    },
    ps1() { return `<span>${esc(this.handle)}@portfolio</span>:<span class="path">~</span>$`; },
    setAccent(t) { document.documentElement.dataset.accent = t; localStorage.setItem("accent", t); readAccent(); toast(`Accent: ${t}`); },
    setTheme(t) {
      t = t || (document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      document.documentElement.dataset.theme = t; localStorage.setItem("theme", t); readAccent();
      const envDl = document.getElementById("env"); if (envDl) envCard(); toast(`${t[0].toUpperCase() + t.slice(1)} mode`);
    },
    uptimeText() {
      const ms = Date.now() - new Date(C.careerStart).getTime();
      const d = Math.floor(ms / 864e5), y = Math.floor(d / 365), rd = d % 365;
      const h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      const p = (n) => String(n).padStart(2, "0");
      return `${y}y ${rd}d ${p(h)}:${p(m)}:${p(s)}`;
    },
    neofetchText,
    confetti,
    matrix,
  };
  window.SITE = S;

  /* ================= GITHUB IMPORT ================= */
  async function getJSON(url) {
    const r = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  }
  // Fresh cache -> use it. Otherwise fetch; if that fails (offline / rate-limited), fall back to the last good copy.
  async function cached(key, ttlMs, fn) {
    let c = null;
    try { c = JSON.parse(localStorage.getItem(key) || "null"); } catch {}
    if (c && Date.now() - c.t < ttlMs) return c.v;
    try {
      const v = await fn();
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch {}
      return v;
    } catch (e) {
      if (c) return c.v;
      throw e;
    }
  }
  const ago = (iso) => {
    const d = (Date.now() - new Date(iso)) / 864e5;
    if (d < 1) return "today";
    if (d < 30) return `${Math.floor(d)}d ago`;
    if (d < 365) return `${Math.floor(d / 30)}mo ago`;
    return `${Math.floor(d / 365)}y ago`;
  };

  // "Tenant-Management-" -> "Tenant Management", "AOF-LANDING-PAGE" -> "AOF Landing Page"
  function prettyName(n) {
    return n.replace(/[-_]+/g, " ").trim().split(" ").map((w, i, a) =>
      w === w.toUpperCase() && w.length > 3 ? w[0] + w.slice(1).toLowerCase() : w).join(" ");
  }

  // Saved copy of real GitHub data (assets/data/github.json, refreshed by scripts/snapshot.mjs).
  // Used whenever the live API can't be reached, so every number still comes from one real source.
  let snapP = null;
  const snapshot = () => (snapP ??= fetch("assets/data/github.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  const withSnapshot = async (live, key) => {
    try { return await live(); }
    catch (e) { const s = await snapshot(); if (s && s[key] != null) { S.fromSnapshot = s.generatedAt || true; return s[key]; } throw e; }
  };

  async function loadGitHub(u) {
    const raw = await withSnapshot(() => cached(`gh:${u}`, 36e5, async () => {
      const user = await getJSON(`https://api.github.com/users/${u}`);
      // up to 300 repos (3 requests), so popular-but-old repos aren't missed
      const pages = Math.min(3, Math.max(1, Math.ceil(user.public_repos / 100)));
      const repos = (await Promise.all(Array.from({ length: pages }, (_, i) =>
        getJSON(`https://api.github.com/users/${u}/repos?per_page=100&sort=pushed&page=${i + 1}`)))).flat();
      // keep only the fields used, so the cache stays small
      return {
        user: (({ login, name, bio, location, avatar_url, html_url, blog, email, twitter_username, public_repos, followers, following, created_at }) =>
          ({ login, name, bio, location, avatar_url, html_url, blog, email, twitter_username, public_repos, followers, following, created_at }))(user),
        repos: repos.map((r) => ({
          name: r.name, description: r.description, html_url: r.html_url, homepage: r.homepage, language: r.language,
          topics: r.topics || [], stargazers_count: r.stargazers_count, forks_count: r.forks_count, fork: r.fork,
          archived: r.archived, size: r.size, pushed_at: r.pushed_at,
        })),
      };
    }), "github");

    const { user, repos } = raw;
    const own = repos.filter((r) => !r.fork);
    const stars = own.reduce((a, r) => a + r.stargazers_count, 0);
    const forks = own.reduce((a, r) => a + r.forks_count, 0);

    const langW = {};
    own.forEach((r) => { if (r.language) langW[r.language] = (langW[r.language] || 0) + 1; });
    const total = Object.values(langW).reduce((a, b) => a + b, 0) || 1;
    const langs = Object.entries(langW).map(([l, w]) => [l, (w / total) * 100]).sort((a, b) => b[1] - a[1]);

    const topicC = {};
    own.forEach((r) => r.topics.forEach((t) => (topicC[t] = (topicC[t] || 0) + 1)));
    const topics = Object.entries(topicC).sort((a, b) => b[1] - a[1]);

    const excl = new Set(GI.exclude.map((s) => s.toLowerCase()));
    const pins = (GI.pinned || []).map((x) => (typeof x === "string" ? { name: x } : x));
    const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
    const picked = pins.length
      ? pins.map((pin) => {
          const r = byName.get(pin.name.toLowerCase());
          if (r) return { ...r, _pin: pin };
          // not a GitHub repo (e.g. a client site): show it from the config entry alone
          return pin.desc ? { name: pin.name, description: pin.desc, html_url: pin.repo || "", homepage: pin.live || "", language: null, topics: [],
            stargazers_count: 0, forks_count: 0, pushed_at: null, _pin: pin } : null;
        }).filter(Boolean)
      : repos
      .filter((r) => (GI.includeForks || !r.fork) && !r.archived && !excl.has(r.name.toLowerCase()) && r.name.toLowerCase() !== user.login.toLowerCase())
      .sort((a, b) => {
        const recent = new Date(b.pushed_at) - new Date(a.pushed_at);
        if (GI.sortBy === "updated") return recent;
        if (GI.sortBy === "stars") return b.stargazers_count - a.stargazers_count || recent;
        const score = (r) => r.stargazers_count * 10 + (r.homepage?.trim() ? 3 : 0) + (r.description ? 2 : 0) + (r.description?.length > 120 ? 1 : 0);
        return score(b) - score(a) || recent;
      })
      .slice(0, GI.topN);
    const projects = picked.map((r, i) => ({
        name: r._pin?.title || prettyName(r.name),
        desc: r._pin?.desc || r.description || "No description yet. The code speaks for itself.",
        tech: r._pin?.tech || [r.language, ...r.topics.slice(0, 4)].filter(Boolean),
        metrics: [
          r.stargazers_count > 0 && `★ ${fmt(r.stargazers_count)}`,
          r.forks_count > 0 && `${fmt(r.forks_count)} fork${r.forks_count > 1 ? "s" : ""}`,
          r.pushed_at && `updated ${ago(r.pushed_at)}`,
        ].filter(Boolean),
        repo: r._pin && "repo" in r._pin ? r._pin.repo : r.html_url,   // a pin can hide the code link with repo: ""
        live: r._pin && "live" in r._pin ? r._pin.live : r.homepage?.trim() || "",
        liveLabel: r._pin?.liveLabel,
        image: r._pin?.image || "",
        lang: r.language || r._pin?.tech?.[0] || "",
        stars: r.stargazers_count,
        featured: r._pin?.featured ?? (i === 0 && (r.stargazers_count > 0 || !!r.homepage?.trim())),
        fromGitHub: true,
      }));

    const deployed = own.filter((r) => r.homepage?.trim()).length;
    const recent = [...own].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 6)
      .map((r) => ({ name: r.name, url: r.html_url, at: r.pushed_at, lang: r.language }));
    S.gh = { user, stars, forks, langs, topics, projects, deployed, recent };

    if (GI.useProfile) {
      S.name = C.name || user.name || user.login;
      S.bio = C.bio || user.bio || "";
      S.location = C.location || user.location || "";
      S.avatar = C.avatar || user.avatar_url;
      if (!C.handle) S.handle = user.login.toLowerCase();
      const bare = (v) => !v || /^https?:\/\/(www\.)?[a-z]+\.com\/(in\/)?$/i.test(v);
      if (bare(S.links.github)) S.links.github = user.html_url;
      if (bare(S.links.twitter) && user.twitter_username) S.links.twitter = `https://x.com/${user.twitter_username}`;
      if (user.blog && !S.links.website) S.links.website = /^https?:/.test(user.blog) ? user.blog : `https://${user.blog}`;
      if ((!S.links.email || S.links.email === "you@example.com") && user.email) S.links.email = user.email;
    }
  }

  async function loadCodeforces(h) {
    S.cf = await cached(`cf:${h}`, 36e5, async () => {
      const [info, status] = await Promise.all([
        getJSON(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(h)}`),
        getJSON(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(h)}`),
      ]);
      const u = info.result[0];
      const solved = new Set(status.result.filter((x) => x.verdict === "OK").map((x) => `${x.problem.contestId}${x.problem.index}`)).size;
      return { handle: u.handle, rating: u.rating ?? null, maxRating: u.maxRating ?? null, rank: u.rank || "unrated", maxRank: u.maxRank || "", solved };
    });
  }

  async function loadCpRepo(u, repo) {
    S.cpCount = await withSnapshot(() => cached(`cp:${u}/${repo}`, 36e5, async () => {
      const files = await getJSON(`https://api.github.com/repos/${u}/${repo}/contents`);
      return files.filter((f) => f.type === "file" && /\.(cpp|cc|c|py|java|kt|rs|go|js)$/i.test(f.name)).length;
    }), "cpCount");
  }

  async function loadEvents(u) {
    S.events = await withSnapshot(() => cached(`gh-ev:${u}`, 15 * 6e4, async () => {
      const ev = await getJSON(`https://api.github.com/users/${u}/events/public?per_page=30`);
      return ev.map((e) => ({ type: e.type, repo: e.repo?.name, at: e.created_at, p: {
        size: e.payload?.size ?? e.payload?.commits?.length, msg: e.payload?.commits?.[e.payload.commits.length - 1]?.message,
        ref_type: e.payload?.ref_type, ref: e.payload?.ref, action: e.payload?.action } }));
    }), "events");
  }

  async function loadContrib(u) {
    return withSnapshot(() => cached(`gh-contrib:${u}`, 36e5, () => getJSON(`https://github-contributions-api.jogruber.de/v4/${u}?y=last`)), "contrib");
  }

  /* ================= RENDER ================= */
  function bindText() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const v = S[el.dataset.bind] ?? C[el.dataset.bind];
      el.textContent = v ?? "";
      if (el.classList.contains("glitch")) el.dataset.text = v;
    });
    const img = $("#avatar");
    if (S.avatar) { img.src = S.avatar; img.alt = `${S.name}`; }
    document.title = `${S.name} · ~/portfolio $`;
    $("#year").textContent = new Date().getFullYear();
  }

  function yearsCoding() {
    return Math.max(1, Math.floor((Date.now() - new Date(C.careerStart)) / (365.25 * 864e5)));
  }

  function renderStats() {
    const g = S.gh, fb = C.fallbackStats || {};
    const contribTotal = S.contrib?.total ? Object.values(S.contrib.total)[0] : null;
    const days = Math.floor((Date.now() - new Date(C.careerStart)) / 864e5);
    const cf = S.cf;
    // Only numbers worth showing: zero / tiny vanity metrics are skipped.
    const items = [
      { label: "Public repos", value: g ? g.user.public_repos : fb.repos },
      { label: "Contributions (1y)", value: contribTotal ?? fb.commits },
      cf ? { label: "CF problems solved", value: cf.solved } : S.cpCount ? { label: "CF problems solved", value: S.cpCount } : null,
      cf?.rating ? { label: `CF rating · ${cf.rank}`, value: cf.rating } : null,
      cf?.maxRating && cf.maxRating !== cf.rating ? { label: "CF max rating", value: cf.maxRating } : null,
      g ? { label: "Languages used", value: g.langs.length } : null,
      { label: "Live deployments", value: S.projectList().filter((p) => p.live).length },
      g && g.stars >= 5 ? { label: "GitHub stars", value: g.stars } : (!g && fb.stars) ? { label: "GitHub stars", value: fb.stars } : null,
      g && g.user.followers >= 10 ? { label: "Followers", value: g.user.followers } : null,
      { label: "Days of shipping", value: days },
      ...(C.extraStats || []),
    ].filter((s) => s && s.value != null && s.value !== 0);
    const show0 = (v) => (String(v).includes(".") ? String(v) : fmt(v));
    $("#stat-grid").innerHTML = items.map((s) => `<div class="stat"><div class="n" data-count="${s.value}">${show0(s.value)}</div><div class="l">${esc(s.label)}</div></div>`).join("");
    const src = $("#stats-source");
    src.textContent = !g ? "offline copy" : S.fromSnapshot ? `github.com/${g.user.login} · saved ${String(S.fromSnapshot).slice(0, 10)}` : `● live · github.com/${g.user.login}`;
    src.classList.toggle("live", !!g);
    observeCounters();
  }

  function renderLangs() {
    // Only real repo data: without it the card is hidden rather than showing invented percentages.
    const langs = S.gh?.langs || [];
    $("#langbar").closest(".card").hidden = !langs.length;
    if (!langs.length) return;
    const top = langs.slice(0, 8);
    $("#lang-src").textContent = `${langs.length} languages · share of repos`;
    $("#langbar").innerHTML = top.map(([l, p], i) => `<span title="${esc(l)} ${p.toFixed(1)}%" style="background:${langColor(l, i)}" data-w="${p}"></span>`).join("");
    $("#langlist").innerHTML = top.map(([l, p], i) => `<li><i style="background:${langColor(l, i)}"></i>${esc(l)}<em>${p.toFixed(1)}%</em></li>`).join("");
    setTimeout(() => document.querySelectorAll("#langbar span").forEach((s) => (s.style.width = s.dataset.w + "%")), 80);
  }

  function renderContrib() {
    const box = $("#contrib"); if (!box) return;
    const card = box.closest(".card");
    if (!S.contrib?.contributions?.length) { if (card) card.hidden = true; return; }
    if (card) card.hidden = false;
    const days = S.contrib.contributions.slice(-371);
    const pad = new Date(days[0].date).getDay(); // first column starts on Sunday
    box.innerHTML = "<i class='pad'></i>".repeat(pad) +
      days.map((d) => `<i class="l${d.level}" title="${d.date}: ${d.count} contribution${d.count === 1 ? "" : "s"}"></i>`).join("");
    box.classList.add("in");
    $("#contrib-total").textContent = `${fmt(Object.values(S.contrib.total)[0])} contributions in the last year`;
  }

  function renderPkg() {
    const st = S.stack();
    const years = yearsCoding();
    const q = (s) => `<span class="s">"${esc(s)}"</span>`;
    const k = (s) => `<span class="k">"${esc(s)}"</span>`;
    const tip = (group, v) => {
      if (group === "detected-on-github") return "share of my public code";
      if (group === "repo-topics") return "repos tagged with this topic";
      const n = parseFloat(String(v).replace(/[^\d.]/g, ""));
      return isNaN(n) ? "" : `~${n} yr${n === 1 ? "" : "s"} in production`;
    };
    const lines = [
      `<span class="p">{</span>`,
      `  ${k("name")}: ${q(S.handle)},`,
      `  ${k("version")}: ${q(`${years}.${new Date().getMonth() + 1}.0`)},`,
      `  ${k("description")}: ${q(C.title || S.roles[0])},`,
      `  ${k("license")}: ${q("MIT")},`,
      `  ${k("scripts")}: <span class="p">{</span> ${k("dev")}: ${q("coffee && code")}, ${k("test")}: ${q("ship --on-friday")} <span class="p">}</span>,`,
    ];
    const groups = Object.entries(st);
    groups.forEach(([g, deps], gi) => {
      lines.push(`  ${k(g)}: <span class="p">{</span>`);
      const e = Object.entries(deps);
      e.forEach(([d, v], i) => {
        lines.push(`    <span class="dep" data-tip="${esc(tip(g, v))}">${k(d)}: <span class="v">"${esc(v)}"</span></span>${i < e.length - 1 ? "," : ""}`);
      });
      lines.push(`  <span class="p">}</span>${gi < groups.length - 1 ? "," : ""}`);
    });
    lines.push(`<span class="p">}</span>`);
    $("#pkg").innerHTML = lines.join("\n");
  }

  // Code-styled preview for projects without a screenshot
  function genPreview(p) {
    const l = (p.lang || p.tech?.[0] || "").toLowerCase();
    const cmd = /python/.test(l) ? "python main.py" : /php/.test(l) ? "php -S localhost:8000" : /react|javascript|typescript/.test(l) ? "npm run dev"
      : /c\+\+|cpp/.test(l) ? "g++ main.cpp && ./a.out" : "open index.html";
    return `<div class="proj-shot gen" aria-hidden="true">
      <div class="gen-inner mono">
        <div><span class="accent">➜</span> <span class="muted">~/${esc(p.repo ? p.repo.split("/").pop() : p.name)}</span></div>
        <div>$ ${esc(cmd)}</div>
        <div class="gen-name">${esc(p.name)}</div>
        <div class="muted">${esc((p.tech || []).join(" · "))}</div>
      </div>
    </div>`;
  }

  function renderProjects() {
    const list = S.projectList();
    const cards = list.map((p, i) => {
      const shot = p.image
        ? `<div class="proj-shot"><img src="${esc(p.image)}" alt="Screenshot of ${esc(p.name)}" decoding="async"></div>`
        : genPreview(p);
      return `
      <article class="proj${p.featured ? " featured" : ""}">
        ${shot}
        <div class="proj-body">
          <div class="proj-top"><span>${String(i + 1).padStart(2, "0")}</span>
            <span>${p.featured ? `<span class="badge-feat">Featured</span> ` : ""}${p.live ? `<span class="badge-live">● live</span>` : ""}</span></div>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="techs">${(p.tech || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          ${p.metrics?.length ? `<div class="proj-meta">${p.metrics.map(esc).join(" · ")}</div>` : ""}
          <div class="proj-links">
            ${p.live ? `<a class="primary" href="${esc(p.live)}" target="_blank" rel="noopener">${esc(p.liveLabel || "Visit live site")} ↗</a>` : ""}
            ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">View code ↗</a>` : ""}
          </div>
        </div>
      </article>`;
    });
    const gh = S.links.github;
    if (gh) {
      const more = S.gh ? Math.max(0, S.gh.user.public_repos - list.filter((p) => p.fromGitHub && p.repo).length) : null;
      cards.push(`
      <a class="proj more" href="${esc(gh)}" target="_blank" rel="noopener">
        <span class="big">${more != null ? `+${more}` : "→"}</span>
        <span><strong>${more != null ? "more repositories on GitHub" : "More on GitHub"}</strong><br><span class="muted">C++ solutions, PHP apps, assignments and experiments</span></span>
        <span class="btn">Open GitHub ↗</span>
      </a>`);
    }
    const more = cards.length > list.length ? cards.pop() : "";
    $("#proj-grid").innerHTML = cards.join("");
    const moreBox = $("#proj-more"); if (moreBox) moreBox.innerHTML = more;
  }

  function renderStackChips() {
    const box = $("#stack-chips"); if (!box) return;
    const groups = C.skills || Object.entries(C.stack || {}).map(([group, deps]) => ({ group, items: Object.keys(deps) }));
    box.innerHTML = groups.map((g, i) => `
      <div class="skill-row">
        <h4>${esc(g.group)}</h4>
        <div class="skill-items">${g.items.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      </div>`).join("");
  }

  function renderLog() {
    const TYPE = { work: "Experience", activity: "Activity", education: "Education" };
    $("#gitlog").innerHTML = S.experience.map((e) => `
      <div class="commit" data-type="${esc(e.type || "work")}">
        <div class="commit-head"><span class="when">${esc(e.date)}</span><span class="type">${esc(TYPE[e.type] || "Experience")}</span></div>
        <div class="commit-body">
          <h3>${esc(e.title)}</h3>
          <div class="org">${esc(e.org)}</div>
          ${(e.points || []).length ? `<ul>${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
        </div>
      </div>`).join("");
  }

  function renderSocial() {
    const el = $("#hero-social"); if (!el) return;
    const I = {
      github: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>',
      linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4z"/>',
      twitter: '<path d="M17.8 3h3.2l-7 8 8.2 10h-6.4l-5-6.1L5 21H1.8l7.5-8.6L1.5 3h6.6l4.5 5.6zm-1.1 16.2h1.8L7.4 4.7H5.5z"/>',
      email: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.1L4 7v.2l8 5.2 8-5.2V7z"/>',
    };
    const NAME = { github: "GitHub", linkedin: "LinkedIn", twitter: "X", email: "Email" };
    el.innerHTML = Object.keys(I).filter((k) => S.links[k]).map((k) => {
      const href = k === "email" ? `mailto:${S.links[k]}` : S.links[k];
      return `<li><a href="${esc(href)}" ${k === "email" ? "" : 'target="_blank" rel="noopener"'} aria-label="${NAME[k]}" title="${NAME[k]}"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${I[k]}</svg></a></li>`;
    }).join("");
  }

  function renderLinks() {
    const icons = { email: "Email", github: "GitHub", linkedin: "LinkedIn", twitter: "X / Twitter", website: "Website", resume: "Résumé" };
    $("#links").innerHTML = Object.entries(S.links).filter(([, v]) => v && !/^https?:\/\/(www\.)?[a-z]+\.com\/(in\/)?$/i.test(v))
      .map(([k, v]) => `<li><a href="${k === "email" ? "mailto:" + esc(v) : esc(v)}" target="_blank" rel="noopener">${icons[k] || k} <span class="muted">↗</span></a></li>`).join("");
  }

  function neofetchText() {
    const g = S.gh;
    const langs = (g?.langs.map((l) => l[0]) || Object.keys(C.stack?.languages || {})).slice(0, 4).join(", ");
    const rows = [
      [`${S.handle}@portfolio`, null],
      ["-".repeat(S.handle.length + 10), null],
      ["OS", "Human 2.0 (Caffeinated)"],
      ["Host", S.location],
      ["Uptime", S.uptimeText().split(" ").slice(0, 2).join(" ")],
      ["Shell", C.shell || "zsh"],
      ["Role", C.title || S.roles[0]],
      ["Langs", langs],
      ["Editor", C.editor || "VS Code"],
      g ? ["GitHub", `@${g.user.login} · ${g.user.public_repos} repos${g.stars >= 5 ? ` · ${fmt(g.stars)}★` : ""}`] : null,
      S.cf ? ["Codeforces", `${S.cf.handle} · ${S.cf.rating ?? "unrated"} (${S.cf.rank}) · ${S.cf.solved} solved`] : S.cpCount ? ["Codeforces", `${S.cpCount} problems solved in C++`] : null,
      ["Building", C.currentlyBuilding],
    ].filter(Boolean).filter(([, v]) => v !== "");
    const sw = ["#ff5f6d", "#ffcc4d", "#39ff88", "#22d3ee", "#7aa2ff", "#ff4fd8", "#d6dde6"].map((c) => `<i style="background:${c}"></i>`).join("");
    return rows.map(([k, v]) => (v === null ? `<b>${esc(k)}</b>` : `<b>${esc(k)}</b>: ${esc(v)}`)).join("\n") + `\n<span class="swatches">${sw}</span>`;
  }

  function renderCP() {
    const el = $("#cp-card"); if (!el) return;
    const cf = S.cf;
    const profile = cf ? `https://codeforces.com/profile/${encodeURIComponent(cf.handle)}` : C.cpRepo && C.github ? `https://github.com/${C.github}/${C.cpRepo}` : "";
    const solved = cf?.solved ?? S.cpCount;
    el.innerHTML = `
      <div><span class="label">Codeforces</span></div>
      <div>
        <div class="big">${solved ? fmt(solved) : "C++"}</div>
        <div class="muted small">${solved ? "problems solved" : "competitive programming"}</div>
      </div>
      <div>${cf?.rating ? `<span class="rank">${esc(cf.rank)} · ${cf.rating}</span>` : `<span class="rank">grinding daily</span>`}</div>
      ${profile ? `<a href="${esc(profile)}" target="_blank" rel="noopener">${cf ? "View profile" : "See solutions"} ↗</a>` : ""}`;
    const g = S.gh;
    $("#chip-repos").textContent = g ? `${g.user.public_repos} repos shipped` : "always shipping";
    if (solved) $("#chip-cf").textContent = `${solved}+ CF problems`;
  }


  /* ================= DEVELOPER FLEX ================= */
  const NICE = { "c++": "C++", javascript: "JavaScript", typescript: "TypeScript", python: "Python", php: "PHP", sql: "SQL", html5: "HTML5", css3: "CSS3",
    react: "React", "responsive-design": "Responsive design", mysql: "MySQL", "rest-api": "REST APIs", xampp: "XAMPP", git: "Git", typescript: "TypeScript", capacitor: "Capacitor", "node.js": "Node.js", express: "Express", mongodb: "MongoDB", postman: "Postman", "android-studio": "Android Studio",
    "github-pages": "GitHub Pages", tkinter: "Tkinter", "vs-code": "VS Code" };
  const nice = (k) => NICE[k] || k.replace(/(^|[-\s])\w/g, (m) => m.toUpperCase()).replace(/-/g, " ");

  // Terminal-style status line built from the same data as the rest of the page.
  function renderMarquee() {
    const el = $("#marquee"); if (!el) return;
    const solved = S.cf?.solved ?? S.cpCount;
    const live = S.projectList().filter((p) => p.live).length;
    const repos = S.gh?.user.public_repos ?? C.fallbackStats?.repos;
    const facts = [
      C.currently && ["currently", C.currently],
      solved && ["solved", `${solved}+ CF problems`],
      live && ["deployed", `${live} live site${live > 1 ? "s" : ""}`],
      repos && ["shipped", `${repos} public repos`],
      C.status && ["status", C.status.toLowerCase()],
      C.location && ["based in", C.location.split(",").slice(-2).join(",").trim()],
    ].filter(Boolean);
    const line = `<span class="mq-line"><span class="mq-prompt">$</span>${facts.map(([k, v]) =>
      `<span class="mq-fact"><span class="mq-k">${esc(k)}:</span> <span class="mq-v">${esc(v)}</span></span>`).join('<span class="mq-sep">·</span>')}</span>`;
    el.innerHTML = line + line.replace('<span class="mq-line">', '<span class="mq-line" aria-hidden="true">');
    el.closest(".marquee")?.setAttribute("aria-label", facts.map(([k, v]) => `${k}: ${v}`).join(", "));
  }

  // contribution streaks from the heatmap data
  function streaks() {
    const days = S.contrib?.contributions; if (!days) return null;
    let longest = 0, run = 0;
    for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
    let current = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) current++;
      else if (i === days.length - 1) continue; // today may not have a commit yet
      else break;
    }
    const best = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);
    return { longest, current, best };
  }

  function renderBadges() {
    const el = $("#badges"); if (!el) return;
    const g = S.gh, st = streaks();
    const solved = S.cf?.solved ?? S.cpCount;
    const liveSites = S.projectList().filter((p) => p.live).length;
    const cgpa = (C.extraStats || []).find((x) => /cgpa/i.test(x.label));
    const langs = g?.langs.length ?? Object.keys(C.stack?.languages || {}).length;
    const repos = g?.user.public_repos ?? C.fallbackStats?.repos;
    const list = [
      C.profile?.role && ["💼", "Professional", C.profile.role],
      liveSites && ["🌐", "In production", `${liveSites} live site${liveSites > 1 ? "s" : ""} deployed, incl. a real store`],
      repos >= 10 && ["🚀", "Shipper", `${repos} public repositories`],
      langs >= 4 && ["🧠", "Polyglot", `${langs} languages in my repos`],
      solved >= 25 && ["⚔️", "Problem solver", `${solved}+ Codeforces problems in C++`],
      st?.best?.count >= 5 && ["⚡", "Power day", `${st.best.count} contributions on ${new Date(st.best.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`],
      C.certifications?.length && ["🏅", "Certified", `${C.certifications.length} certificates incl. cybersecurity`],
      ["🧩", "Full-stack", "From UI to REST API to MySQL"],
      (C.certifications || []).some((c) => /appreciation/i.test(c.kind)) && ["🤝", "Volunteer", "Recognised for volunteering at SMUCT CSE Fest v3.0"],
      ["📱", "Mobile + API", "Android app (Nüdge) and a Node/MongoDB REST API (Apex)"],
    ].filter(Boolean);
    el.innerHTML = list.map(([i, t, d]) => `<div class="badge-ach"><span class="medal" aria-hidden="true">${i}</span><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></div>`).join("");
  }

  function renderActivity() {
    const el = $("#activity"); if (!el) return;
    const link = (full) => `<a href="https://github.com/${esc(full)}" target="_blank" rel="noopener">${esc(full.split("/").pop())}</a>`;
    let rows = [];
    if (S.events?.length) {
      for (const e of S.events) {
        const r = e.repo || "";
        if (e.type === "PushEvent") rows.push(["↑", `Pushed ${e.p.size ? `${e.p.size} commit${e.p.size > 1 ? "s" : ""} ` : ""}to ${link(r)}`, e.p.msg, e.at]);
        else if (e.type === "CreateEvent") rows.push(["+", e.p.ref_type === "repository" ? `Created repo ${link(r)}` : `Created ${esc(e.p.ref_type)} <code>${esc(e.p.ref)}</code> in ${link(r)}`, "", e.at]);
        else if (e.type === "WatchEvent") rows.push(["★", `Starred ${link(r)}`, "", e.at]);
        else if (e.type === "ForkEvent") rows.push(["⑂", `Forked ${link(r)}`, "", e.at]);
        else if (e.type === "PullRequestEvent") rows.push(["⇄", `${esc(e.p.action || "Updated")} a pull request in ${link(r)}`, "", e.at]);
        else if (e.type === "IssuesEvent") rows.push(["!", `${esc(e.p.action || "Updated")} an issue in ${link(r)}`, "", e.at]);
        else if (e.type === "ReleaseEvent") rows.push(["◆", `Published a release of ${link(r)}`, "", e.at]);
        if (rows.length >= 6) break;
      }
      $("#activity-src").textContent = "github events";
      // short public history? top up with recently pushed repos
      if (rows.length < 5 && S.gh?.recent) {
        const seen = new Set(S.events.map((e) => (e.repo || "").split("/").pop()));
        S.gh.recent.filter((r) => !seen.has(r.name)).slice(0, 5 - rows.length)
          .forEach((r) => rows.push(["↑", `Pushed to ${link(`${S.gh.user.login}/${r.name}`)}`, r.lang || "", r.at]));
      }
    } else if (S.gh?.recent) {
      rows = S.gh.recent.map((r) => ["↑", `Pushed to ${link(`${S.gh.user.login}/${r.name}`)}`, r.lang || "", r.at]);
      $("#activity-src").textContent = "latest pushes";
    }
    const card = el.closest(".card"), langCard = $("#langbar")?.closest(".card");
    if (card) card.hidden = !rows.length;
    if (langCard) langCard.classList.toggle("span-4", !rows.length);
    el.innerHTML = rows.length ? rows.map(([i, t, m, at]) => `<li><span class="ico">${i}</span><div>${t}${m ? `<span class="msg">${esc(String(m).split("\n")[0])}</span>` : ""}</div><span class="when">${ago(at)}</span></li>`).join("")
      : `<li class="muted">Activity appears here once GitHub is reachable.</li>`;
  }

  let typed = false;
  function typeCode() {
    const el = $("#code-type"); if (!el || typed) return;
    const P = C.profile || {};
    const repos = S.gh?.user.public_repos ?? C.fallbackStats?.repos ?? 0;
    const solved = S.cf?.solved ?? S.cpCount;
    const T = [];
    const t = (cls, txt) => T.push([cls, txt]);
    const str = (v) => t("s", JSON.stringify(v));
    const arr = (a) => { t("p", "["); a.forEach((v, i) => { str(v); if (i < a.length - 1) t("p", ", "); }); t("p", "]"); };
    t("c", "// hello, recruiter 👋\n"); t("kw", "const "); t("", `${S.handle} `); t("p", "= {\n");
    const line = (k, fn, cmt) => { t("", "  "); t("k", k); t("p", ": "); fn(); t("p", ","); if (cmt) t("c", `  // ${cmt}`); t("", "\n"); };
    if (P.role) line("role", () => str(P.role));
    if (P.study) line("study", () => str(P.study));
    if (P.stack) line("stack", () => arr(P.stack));
    line("shipped", () => t("n", String(repos)), S.gh ? "public repos, live" : "public repos");
    if (solved) line("cfSolved", () => t("n", String(solved)), "C++");
    if (P.live) line("inProduction", () => str(P.live));
    if (P.openTo) line("openTo", () => arr(P.openTo));
    t("p", "}"); t("kw", " as const"); t("p", ";\n\n");
    t("", S.handle); t("p", "."); t("k", "hire"); t("p", "()"); t("c", "  // → scroll to contact ✉");

    const total = T.reduce((a, [, x]) => a + x.length, 0);
    const render = (n) => {
      let left = n, html = "";
      for (const [cls, txt] of T) {
        if (left <= 0) break;
        const part = txt.slice(0, left); left -= part.length;
        html += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
      }
      el.innerHTML = html + `<span class="type-caret"></span>`;
    };
    const start = () => {
      typed = true;
      if (reduce) return render(total);
      let n = 0;
      const step = () => { n = Math.min(total, n + 2 + (Math.random() * 3 | 0)); render(n); if (n < total) setTimeout(step, 22); };
      step();
    };
    render(0);
    const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { o.disconnect(); start(); } }, { threshold: 0.3 });
    o.observe(el);

    $("#copy-json").onclick = () => {
      const json = JSON.stringify({ name: S.name, ...P, publicRepos: repos, codeforcesSolved: solved || undefined, links: S.links }, null, 2);
      navigator.clipboard?.writeText(json).then(() => toast("Profile copied as JSON ✓"), () => toast("Copy failed"));
    };
  }

  function renderHood() {
    const el = $("#hood-grid"); if (!el) return;
    const nav = performance.getEntriesByType("navigation")[0];
    const res = performance.getEntriesByType("resource");
    const own = res.filter((r) => r.name.startsWith(location.origin));
    const bytes = [nav, ...res].filter(Boolean).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
    const items = [
      ["0", "JS frameworks & npm deps", 0],
      [bytes ? `${Math.round(bytes / 1024)} KB` : "—", "total page weight (budget 1 MB)", bytes / (1024 * 1024)],
      [nav ? `${Math.round(nav.domContentLoadedEventEnd)} ms` : "—", "to interactive (DOMContentLoaded)", nav ? nav.domContentLoadedEventEnd / 2500 : 0],
      [`${res.length + 1}`, "network requests", (res.length + 1) / 50],
      [`${document.getElementsByTagName("*").length}`, "DOM nodes (budget 1,500)", document.getElementsByTagName("*").length / 1500],
    ];
    const draw = (extra) => {
      el.innerHTML = [...items, ...(extra || [])].map(([v, k, m]) => `<div class="hood-item"><div class="v">${esc(v)}</div><div class="k">${esc(k)}</div><div class="meter"><i data-w="${Math.min(100, Math.max(2, m * 100))}"></i></div></div>`).join("");
      setTimeout(() => el.querySelectorAll(".meter i").forEach((i) => (i.style.width = i.dataset.w + "%")), 60);
    };
    draw();
    // count the hand-written source lines of this very site
    getSources().then((files) => {
      const lines = files.reduce((a, { t }) => a + (t ? t.split("\n").length : 0), 0);
      if (lines) draw([[fmt(lines), "lines written by hand", Math.min(1, lines / 4000)]]);
      renderWc(files); renderPeek(files);
    });
  }


  /* ---------- certifications: list + preview only ---------- */
  function renderCerts() {
    const el = $("#cert-list"); if (!el) return;
    const list = C.certifications || [];
    el.closest("section").hidden = !list.length;
    const cnt = $("#cert-count"); if (cnt) cnt.textContent = `(${String(list.length).padStart(2, "0")})`;
    el.innerHTML = list.map((c, i) => `
      <li class="cert-card">
        <button type="button" data-i="${i}" aria-label="View ${esc(c.title)} certificate">
          <span class="cert-thumb"><img src="${esc(c.image)}" alt="" loading="lazy" draggable="false"></span>
          <span class="cert-info">
            <span class="cert-kind mono">${esc(c.kind || "Certificate")} · ${esc(c.date || "")}</span>
            <strong>${esc(c.title)}</strong>
            <span class="meta">${esc(c.issuer || c.event || "")}</span>
          </span>
        </button>
      </li>`).join("");
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => openCert(+b.dataset.i)));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  function openCert(i) {
    const c = (C.certifications || [])[i]; if (!c) return;
    const lb = $("#lightbox"), img = $("#lightbox-img");
    img.src = c.image; img.alt = `${c.title} certificate`;
    $("#lightbox-cap").textContent = `${c.title} · ${c.issuer || c.event || ""}`;
    lb.hidden = false; $("#lightbox-close").focus();
  }
  (function lightboxes() {
    const lb = $("#lightbox"), rm = $("#resume-modal");
    const close = () => { lb.hidden = true; rm.hidden = true; };
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    rm.addEventListener("click", (e) => { if (e.target === rm) close(); });
    $("#lightbox-close").onclick = close; $("#resume-close").onclick = close;
    lb.addEventListener("contextmenu", (e) => e.preventDefault()); // preview only, no "save image"
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    document.querySelectorAll(".open-resume").forEach((b) => b.addEventListener("click", openResume));
  })();
  function openResume() {
    const f = $("#resume-frame");
    if (!f.src) f.src = (C.resume?.page || "resume.html") + "?embed";
    $("#resume-modal").hidden = false; $("#resume-close").focus();
  }

  /* ---------- hood: source files, wc, code peek ---------- */
  const SRC = ["index.html", "css/style.css", "css/upgrade.css", "css/sections.css", "css/finish.css", "css/ending.css", "css/hero.css", "css/panels.css", "js/main.js", "js/fx.js", "js/upgrade.js", "js/sections.js", "js/finish.js", "js/ending.js", "js/hero.js", "js/panels.js", "js/terminal.js", "js/config.js"];
  let srcP = null;
  const getSources = () => (srcP ??= location.protocol.startsWith("http")
    ? Promise.all(SRC.map((f) => fetch(f).then((r) => (r.ok ? r.text() : "")).catch(() => ""))).then((t) => SRC.map((f, i) => ({ f, t: t[i] })))
    : Promise.resolve([]));
  S.sources = getSources;

  function renderWc(files) {
    const el = $("#wc-out"); if (!el) return;
    if (!files.some((x) => x.t)) { el.innerHTML = `<span class="c">open the site over http to see live source stats</span>`; return; }
    const rows = files.map(({ f, t }) => [t.split("\n").length, new Blob([t]).size, f]);
    const tl = rows.reduce((a, r) => a + r[0], 0), tb = rows.reduce((a, r) => a + r[1], 0);
    const pad = (v, n) => String(v).padStart(n);
    const funcs = (files.find((x) => x.f === "js/main.js")?.t.match(/^\s*(async )?function \w+/gm) || []).length;
    el.innerHTML = [
      `<span class="ok">$</span> wc -l -c ${esc(SRC.join(" "))}`,
      ...rows.map(([l, b, f]) => `${pad(l, 6)} ${pad(b, 8)} ${esc(f)}`),
      `<span class="ok">${pad(tl, 6)} ${pad(tb, 8)} total</span>`,
      ``,
      `<span class="ok">$</span> grep -c "function" js/main.js`,
      `${funcs}`,
      ``,
      `<span class="ok">$</span> cat package.json | jq .dependencies`,
      `<span class="ok">{}</span>   <span class="c"># zero. everything is hand-written.</span>`,
      ``,
      `<span class="ok">$</span> <span class="type-caret"></span>`,
    ].join("\n");
  }

  function hl(line) {
    // tiny JS highlighter: comments, strings, keywords, numbers
    const re = /(\/\/.*$)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(const|let|var|function|return|if|else|for|of|in|new|async|await|try|catch|throw|typeof|null|true|false|this)\b|\b(\d+(?:\.\d+)?)\b/g;
    let out = "", last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "kw" : "n";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }

  let peekFns = [], peekIdx = -1;
  function renderPeek(files) {
    const el = $("#peek"); if (!el) return;
    const src = files.find((x) => x.f === "js/main.js")?.t;
    if (!src) { el.innerHTML = `<span class="c">open the site over http to peek at its source</span>`; return; }
    const lines = src.split(/\r?\n/);
    peekFns = [];
    lines.forEach((l, i) => {
      if (!/^  (async )?function \w+\(.*\) \{$/.test(l)) return;
      const end = lines.findIndex((x, j) => j > i && x === "  }");
      if (end > i && end - i >= 6 && end - i <= 34) peekFns.push([i, end]);
    });
    const show = () => {
      if (!peekFns.length) return;
      let k; do { k = Math.floor(Math.random() * peekFns.length); } while (peekFns.length > 1 && k === peekIdx);
      peekIdx = k;
      const [a, b] = peekFns[k];
      $("#peek-file").textContent = `js/main.js:${a + 1}–${b + 1}`;
      el.innerHTML = lines.slice(a, b + 1).map((l, i) => `<span class="ln">${a + i + 1}</span>${hl(l.replace(/^  /, ""))}`).join("\n");
      el.scrollTop = 0;
    };
    show();
    $("#peek-next").onclick = show;
  }

  /* ---------- hood: Core Web Vitals (live) ---------- */
  function vitals() {
    const el = $("#vitals"); if (!el) return;
    const V = { LCP: null, CLS: 0, FCP: null, TTFB: null, INP: null };
    const T = { LCP: [2500, 4000], CLS: [0.1, 0.25], FCP: [1800, 3000], TTFB: [800, 1800], INP: [200, 500] };
    const NAME = { LCP: "Largest paint", CLS: "Layout shift", FCP: "First paint", TTFB: "Server response", INP: "Interaction delay" };
    const card = el.closest(".card");
    const draw = () => {
      const measured = ["LCP", "FCP", "CLS"].filter((k) => V[k] != null);
      const allGood = measured.length === 3 && measured.every((k) => V[k] <= T[k][0]);
      if (card) card.hidden = !allGood;
      el.innerHTML = Object.keys(T).filter((k) => k !== "TTFB" || V.TTFB != null).slice(0, 4).map((k) => {
        const v = V[k];
        if (v == null) return `<div class="vital wait"><div class="v">—</div><div class="k">${k} · ${NAME[k]}<span class="r">${k === "INP" ? "click anything" : "measuring"}</span></div></div>`;
        const r = v <= T[k][0] ? ["good", "good"] : v <= T[k][1] ? ["ni", "ok"] : ["poor", "slow"];
        const shown = k === "CLS" ? v.toFixed(3) : `${Math.round(v)} ms`;
        return `<div class="vital ${r[0]}"><div class="v">${shown}</div><div class="k">${k} · ${NAME[k]}<span class="r">${r[1]}</span></div></div>`;
      }).join("");
    };
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav) V.TTFB = nav.responseStart;
    const obs = (type, cb, extra) => { try { new PerformanceObserver((l) => { l.getEntries().forEach(cb); draw(); }).observe({ type, buffered: true, ...extra }); } catch {} };
    obs("paint", (e) => { if (e.name === "first-contentful-paint") V.FCP = e.startTime; });
    obs("largest-contentful-paint", (e) => (V.LCP = e.startTime));
    obs("layout-shift", (e) => { if (!e.hadRecentInput) V.CLS += e.value; });
    obs("event", (e) => { if (e.interactionId) V.INP = Math.max(V.INP || 0, e.duration); }, { durationThreshold: 16 });
    // show INP instead of TTFB once the visitor interacts
    const origKeys = Object.keys(T);
    draw();
    addEventListener("pointerdown", () => setTimeout(() => { if (V.INP != null) { delete V.TTFB; } draw(); }, 300), { once: true });
  }

  /* ---------- hood: visitor's setup (local only) ---------- */
  function themeRow() {
    const site = document.documentElement.dataset.theme || "dark";
    const chosen = !!localStorage.getItem("theme");
    const sys = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return `${site} (${chosen ? "chosen" : "default"}) · system prefers ${sys}`;
  }
  function envCard() {
    const el = $("#env"); if (!el) return;
    const ua = navigator.userAgent;
    const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
    const ver = (ua.match(/(?:Edg|OPR|Firefox|Chrome|Version)\/(\d+)/) || [])[1];
    const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Unknown OS";
    const conn = navigator.connection;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hoursFrom = (zone) => { const d = new Date(); const f = (z) => new Date(d.toLocaleString("en-US", { timeZone: z })); return Math.round((f(zone) - f(C.timezone || "UTC")) / 36e5); };
    const diff = C.timezone ? hoursFrom(tz) : 0;
    const rows = [
      ["browser", `${browser}${ver ? " " + ver : ""} on ${os}`],
      ["screen", `${screen.width}×${screen.height} @ ${devicePixelRatio}x · viewport ${innerWidth}×${innerHeight}`],
      ["theme", themeRow()],
      navigator.hardwareConcurrency && ["cpu", `${navigator.hardwareConcurrency} logical cores${navigator.deviceMemory ? ` · ~${navigator.deviceMemory} GB RAM` : ""}`],
      conn?.effectiveType && ["network", `${conn.effectiveType.toUpperCase()}${conn.downlink ? ` · ~${conn.downlink} Mbps` : ""}`],
      ["timezone", `${tz}${C.timezone ? diff === 0 ? " · same time as me" : ` · ${Math.abs(diff)}h ${diff > 0 ? "ahead of" : "behind"} me` : ""}`],
    ].filter(Boolean);
    el.innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  }

  function shortcuts() {
    const box = $("#keys"); if (!box) return;
    const go = (id) => $(id)?.scrollIntoView({ behavior: "smooth" });
    const map = [
      [["Ctrl", "K"], "Search & command palette"],
      [["?"], "Show these shortcuts"],
      [["g", "a"], "Go to About"], [["g", "p"], "Go to Projects"], [["g", "s"], "Go to Stack"],
      [["g", "j"], "Go to Journey"], [["g", "r"], "Go to Certifications"], [["g", "c"], "Go to Contact"],
      [["t"], "Toggle light / dark"],
      [["`"], "Open the terminal playground"],
      [["Esc"], "Close dialogs"],
    ];
    $("#keys-list").innerHTML = map.map(([k, d]) => `<dt>${k.map((x) => `<kbd>${esc(x)}</kbd>`).join("")}</dt><dd>${esc(d)}</dd>`).join("");
    const toggle = (o) => (box.hidden = o === undefined ? !box.hidden : !o);
    box.addEventListener("click", (e) => { if (e.target === box) toggle(false); });
    let gPending = 0;
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
      if (e.key === "Escape") return toggle(false);
      if (e.key === "?") { e.preventDefault(); return toggle(); }
      if (Date.now() - gPending < 1000) {
        gPending = 0;
        const dest = { a: "#about", p: "#projects", s: "#stack", j: "#log", r: "#certs", c: "#contact" }[e.key];
        if (dest) { e.preventDefault(); toggle(false); go(dest); }
        return;
      }
      if (e.key === "g") { gPending = Date.now(); return; }
      if (e.key === "t") return S.setTheme();
      if (e.key === "`") {
        e.preventDefault();
        const d = $("#terminal details"); if (d) d.open = true;
        go("#terminal"); setTimeout(() => $("#term-in")?.focus({ preventScroll: true }), 500);
      }
    });
  }

  function renderAll() {
    bindText(); renderStats(); renderLangs(); renderContrib(); renderCP(); renderPkg(); renderStackChips(); renderProjects(); renderLog(); renderLinks(); renderSocial();
    const nf = $("#neofetch"); if (nf) nf.innerHTML = neofetchText();
    renderMarquee(); renderBadges(); renderActivity(); renderCerts();
  }

  /* ================= INTERACTION ================= */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: "0px 0px -8% 0px" });

  function observeCounters() { /* numbers render at their final value; no count-up (avoids mismatched mid-animation values) */ }

  function typewriter() {
    const el = $("#role-type");
    if (reduce) return (el.textContent = S.roles[0]);
    let ri = 0, ci = 0, del = false;
    const step = () => {
      const w = S.roles[ri];
      el.textContent = w.slice(0, ci);
      if (!del && ci < w.length) { ci++; return setTimeout(step, 65); }
      if (!del) { del = true; return setTimeout(step, 2800); }
      if (ci > 1) { ci--; return setTimeout(step, 28); }
      del = false; ci = 1; ri = (ri + 1) % S.roles.length; setTimeout(step, 120);
    };
    step();
  }

  function clocks() {
    const tEl = $("#local-time"), uEl = $("#uptime");
    const fmtT = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: C.timezone || undefined });
    const tick = () => { tEl.textContent = fmtT.format(new Date()); uEl.textContent = S.uptimeText(); };
    tick(); setInterval(tick, 1000);
  }

  function scrollFx() {
    const bar = $("#progress");
    const navLinks = [...document.querySelectorAll(".nav nav a")];
    addEventListener("scroll", () => {
      const h = document.documentElement;
      bar.style.width = `${(h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100}%`;
    }, { passive: true });
    const so = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => so.observe(s));
    document.querySelectorAll("main > section:not(.hero)").forEach((s) => { s.classList.add("reveal"); io.observe(s); });
  }

  /* ---------- background: particle network ---------- */
  let accentRGB = "61,220,151";
  function readAccent() { accentRGB = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim().replace(/\s/g, ""); }

  function background() {
    const cv = $("#bg-lines"); if (!cv) return; const ctx = cv.getContext("2d");
    let W, H, pts = [], mouse = { x: -999, y: -999 };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      if (W === innerWidth && Math.abs(H - innerHeight) < 120) return; // ignore mobile address-bar show/hide
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor((W * H) / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
    };
    resize(); addEventListener("resize", resize);
    addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 120) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
        }
        ctx.fillStyle = `rgba(${accentRGB},.5)`;
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(${accentRGB},${0.18 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (!reduce && !document.hidden) requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !reduce) requestAnimationFrame(draw); });
    draw();
  }

  /* ---------- boot sequence ---------- */
  function boot() {
    const el = $("#boot"), log = $("#boot-log");
    if (!el || reduce || sessionStorage.getItem("booted")) { el?.remove(); return Promise.resolve(); }
    sessionStorage.setItem("booted", "1");
    const lines = [
      `[    0.000000] Booting ${S.handle}OS 1.0.0-LTS x86_64`,
      `[    0.004211] Command line: BOOT_IMAGE=/vmlinuz-portfolio root=/dev/brain ro quiet coffee=max`,
      `[    0.018930] Memory: 640K should be enough for anybody... allocating 32G anyway`,
      `[    0.052114] <ok>[  OK  ]</ok> Mounted /dev/creativity`,
      `[    0.081337] <ok>[  OK  ]</ok> Started Caffeine Daemon (caffeined.service)`,
      `[    0.103990] <ok>[  OK  ]</ok> Loaded ${Object.values(C.stack || {}).reduce((a, g) => a + Object.keys(g).length, 0)} skill modules`,
      `[    0.129001] <warn>[ WARN ]</warn> imposter_syndrome.ko: module loaded but ignored`,
      `[    0.150442] <ok>[  OK  ]</ok> Reached target Ship It.`,
      `[    0.161000] ${C.github ? `Connecting to api.github.com/users/${esc(C.github)} ...` : "Running in offline mode"}`,
      `[    0.188000] Starting portfolio.service...`,
      ``,
      `${S.handle}-portfolio login: <ok>guest</ok>`,
    ];
    return new Promise((res) => {
      let i = 0, done = false;
      const finish = () => {
        if (done) return; done = true;
        el.classList.add("done"); setTimeout(() => el.remove(), 500);
        removeEventListener("keydown", finish); el.removeEventListener("click", finish);
        res();
      };
      addEventListener("keydown", finish); el.addEventListener("click", finish);
      const next = () => {
        if (done) return;
        if (i >= lines.length) return setTimeout(finish, 450);
        log.innerHTML += lines[i++].replace(/<ok>(.*?)<\/ok>/g, '<span class="ok">$1</span>').replace(/<warn>(.*?)<\/warn>/g, '<span class="warn">$1</span>') + "\n";
        setTimeout(next, 70 + Math.random() * 110);
      };
      next();
    });
  }

  /* ---------- command palette ---------- */
  function palette() {
    const pal = $("#palette"), inp = $("#palette-in"), ul = $("#palette-list");
    const go = (id) => () => $(id).scrollIntoView({ behavior: "smooth" });
    const term = (c) => () => { const d = $("#terminal details"); if (d) d.open = true; $("#terminal").scrollIntoView({ behavior: "smooth" }); setTimeout(() => window.Terminal.run(c), 400); };
    const actions = () => [
      ["About me", "section", go("#about")],
      ["Projects", "section", go("#projects")],
      ["Tech stack", "section", go("#stack")],
      ["Journey", "section", go("#log")],
      ["Certifications", "section", go("#certs")],
      ["View résumé", "resume", openResume],
      ["Download CV (PDF)", "resume", () => { const a = document.createElement("a"); a.href = C.resume?.pdf || "assets/Sabbir-Ahmed-Jisan-CV.pdf"; a.download = ""; a.click(); }],
      ["Contact me", "section", go("#contact")],
      ...S.projectList().map((p) => [`Open ${p.name}`, "project", () => open(p.live || p.repo, "_blank", "noopener")]),
      ["Open terminal playground", "fun", () => { const d = $("#terminal details"); if (d) d.open = true; go("#terminal")(); setTimeout(() => $("#term-in").focus(), 500); }],
      S.links.email && ["Copy email", "action", () => navigator.clipboard?.writeText(S.links.email).then(() => toast("email copied ✓"))],
      S.links.github && ["Open GitHub", "link", () => open(S.links.github, "_blank", "noopener")],
      S.links.linkedin && ["Open LinkedIn", "link", () => open(S.links.linkedin, "_blank", "noopener")],
      S.links.resume && ["Download résumé", "link", () => open(S.links.resume, "_blank")],
      ["Run neofetch", "terminal", term("neofetch")],
      ["sudo hire-me", "terminal", term("sudo hire-me")],
      ["Toggle dark mode", "theme", () => S.setTheme()],
      ["Enter the Matrix", "fun", matrix],
    ].filter(Boolean);
    let items = [], sel = 0;
    const render = () => {
      const q = inp.value.toLowerCase();
      items = actions().filter(([n]) => n.toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, items.length - 1));
      ul.innerHTML = items.map(([n, t], i) => `<li class="${i === sel ? "sel" : ""}" data-i="${i}">${esc(n)}<small>${t}</small></li>`).join("") || `<li class="dim">no results</li>`;
    };
    const show = () => { pal.hidden = false; inp.value = ""; sel = 0; render(); inp.focus(); };
    const hide = () => (pal.hidden = true);
    const run = (i) => { const a = items[i]; if (a) { hide(); a[2](); } };
    S.openPalette = show;
    $("#open-palette").addEventListener("click", show);
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) $("#open-palette kbd").textContent = "Ctrl K";
    inp.addEventListener("input", () => { sel = 0; render(); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % items.length; render(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; render(); }
      if (e.key === "Enter") run(sel);
      if (e.key === "Escape") hide();
    });
    ul.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) run(+li.dataset.i); });
    pal.addEventListener("click", (e) => { if (e.target === pal) hide(); });
    addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? show() : hide(); }
      else if (e.key === "/" && !typing && pal.hidden) { e.preventDefault(); show(); }
      else if (e.key === "Escape" && !pal.hidden) hide();
    });
  }

  /* ---------- fun ---------- */
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }

  function matrix() {
    const cv = $("#matrix"), ctx = cv.getContext("2d");
    cv.hidden = false; cv.width = innerWidth; cv.height = innerHeight;
    const fs = 16, cols = Math.ceil(cv.width / fs), drops = Array(cols).fill(0).map(() => Math.random() * -50);
    const chars = "アイウエオカキクケコサシスセソ01<>/{}[]=+*$#@&ﾊﾋﾌﾍﾎ";
    let raf, stop = false;
    const end = () => { stop = true; cancelAnimationFrame(raf); cv.hidden = true; removeEventListener("keydown", end); cv.removeEventListener("click", end); };
    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = `rgb(${accentRGB})`; ctx.font = `${fs}px monospace`;
      drops.forEach((y, i) => {
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * fs, y * fs);
        drops[i] = y * fs > cv.height && Math.random() > 0.975 ? 0 : y + 1;
      });
      if (!stop) raf = requestAnimationFrame(draw);
    };
    draw();
    setTimeout(() => { addEventListener("keydown", end); cv.addEventListener("click", end); }, 300);
    setTimeout(end, 8000);
    toast("press any key to exit the Matrix");
  }

  function confetti() {
    if (reduce) return;
    const glyphs = ["{", "}", "<", "/>", ";", "=>", "()", "[]", "&&", "★", "0", "1"];
    for (let i = 0; i < 70; i++) {
      const s = document.createElement("span");
      s.textContent = glyphs[i % glyphs.length];
      s.style.cssText = `position:fixed;left:50%;top:40%;z-index:195;pointer-events:none;font:700 ${12 + Math.random() * 14}px var(--mono);color:hsl(${Math.random() * 360},90%,65%)`;
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, v = 200 + Math.random() * 400;
      s.animate([
        { transform: "translate(-50%,-50%) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v + 300}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 800, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => s.remove();
    }
  }

  function konami() {
    const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let i = 0;
    addEventListener("keydown", (e) => {
      i = e.key === code[i] ? i + 1 : e.key === code[0] ? 1 : 0;
      if (i === code.length) { i = 0; matrix(); confetti(); }
    });
  }

  function contactForm() {
    const f = $("#contact-form"), out = $("#form-out"), btn = $("button[type=submit]", f);
    const setState = (cls, html) => { out.className = `form-out ${cls}`; out.innerHTML = html; };
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      if (d._honey) return; // bot trap
      const to = S.links.email;
      if (!to) return setState("err", "Email isn't configured yet. Please use the links on the left.");
      const label = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = "Sending…"; setState("", "");
      try {
        const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: d.name, email: d.email, message: d.msg, _subject: `Portfolio message from ${d.name}`, _template: "table", _captcha: "false", _replyto: d.email }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) !== "true") throw new Error(j.message || `HTTP ${r.status}`);
        f.reset();
        setState("ok", "✓ Thanks! Your message was sent. I'll reply within a day.");
      } catch (err) {
        const mail = `mailto:${to}?subject=${encodeURIComponent(`Hello from ${d.name}`)}&body=${encodeURIComponent(`${d.msg}\n\n— ${d.name} (${d.email})`)}`;
        setState("err", `Couldn't send right now. <a href="${esc(mail)}">Email me directly instead</a>.`);
      } finally {
        btn.disabled = false; btn.innerHTML = label;
      }
    });
  }

  function footerFlex() {
    addEventListener("load", () => setTimeout(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const bytes = performance.getEntriesByType("resource").concat(nav || []).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
      $("#weight").textContent = bytes ? `${(bytes / 1024).toFixed(0)} KB` : "a few KB";
      $("#perf").textContent = nav ? `${Math.round(nav.domContentLoadedEventEnd)}ms` : "—";
    }, 0));
  }

  function consoleFlex() {
    const css = `color:#3ddc97;font:700 14px monospace;`;
    console.log(`%c\n  ┌──────────────────────────────────────────┐\n  │  Hey, fellow dev 👋 Snooping the console? │\n  │  I like you already. Let's talk:         │\n  │  ${(S.links.email || S.links.github || "").slice(0, 40).padEnd(40)}│\n  └──────────────────────────────────────────┘\n`, css);
    console.log("%cProtip: try window.SITE, Ctrl+K, or the Konami code.", "color:#3ddc97");
  }

  /* ================= INIT ================= */
  readAccent();
  $("#theme-toggle").addEventListener("click", () => S.setTheme());
  background();
  (() => {
    const top = $("#to-top");
    addEventListener("scroll", () => top.classList.toggle("show", scrollY > 700), { passive: true });
  })();

  renderAll();
  scrollFx();
  palette();
  konami();
  contactForm();
  footerFlex();
  window.Terminal.init(S);

  const ghReady = C.github
    ? Promise.allSettled([
        loadGitHub(C.github),
        loadContrib(C.github).then((c) => (S.contrib = c)),
        loadEvents(C.github),
        C.codeforces ? loadCodeforces(C.codeforces) : C.cpRepo ? loadCpRepo(C.github, C.cpRepo) : null,
      ])
        .then((r) => { r.forEach((x) => x.status === "rejected" && console.info("GitHub data unavailable (using saved copy where possible):", String(x.reason?.message || x.reason))); renderAll(); })
    : Promise.resolve();

  boot().then(() => { typewriter(); clocks(); consoleFlex(); });
  shortcuts();
  if (!reduce && matchMedia("(hover: hover)").matches) {
    addEventListener("pointermove", (e) => {
      const el = e.target.closest?.(".proj, .card, .stat, .commit, .chip-group, .hood-item");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }
  vitals();
  envCard();
  ghReady.then(typeCode);
  addEventListener("load", () => setTimeout(renderHood, 50));
})();
