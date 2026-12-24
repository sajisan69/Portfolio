/* Interactive shell. Reads live site state (config + GitHub data) from window.SITE. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FILES = ["about.txt", "skills.json", "projects.md", "experience.log", "contact.txt"];
  const SECTIONS = ["stack", "projects", "log", "terminal", "contact", "top"];

  const commands = {
    help: {
      desc: "list commands",
      run: () => Object.entries(commands)
        .filter(([, c]) => !c.hidden)
        .map(([k, c]) => `  <span class="ok">${k.padEnd(12)}</span><span class="muted">${c.desc}</span>`)
        .join("\n") + `\n\n<span class="muted">There are also a few hidden commands. Good luck.</span>`,
    },
    whoami: { desc: "who is this person", run: (S) => `${esc(S.name)}: ${esc(window.PORTFOLIO.title || S.roles[0])}\n${esc(S.bio)}` },
    neofetch: { desc: "system info", run: (S) => S.neofetchText() },
    ls: { desc: "list files", run: () => FILES.map((f) => `<span class="ok">${f}</span>`).join("  ") },
    cat: {
      desc: "read a file: cat about.txt",
      args: FILES,
      run: (S, [f]) => {
        if (!f) return err("usage: cat <file>");
        const map = {
          "about.txt": () => commands.whoami.run(S),
          "skills.json": () => commands.skills.run(S),
          "projects.md": () => commands.projects.run(S),
          "experience.log": () => commands.experience.run(S),
          "contact.txt": () => commands.contact.run(S),
        };
        return map[f] ? map[f]() : err(`cat: ${esc(f)}: No such file or directory`);
      },
    },
    skills: {
      desc: "tech stack",
      run: (S) => Object.entries(S.stack())
        .map(([group, deps]) => `<span class="ok">${group}</span>\n  ${Object.keys(deps).join(", ")}`)
        .join("\n"),
    },
    projects: {
      desc: "list projects",
      run: (S) => S.projectList()
        .map((p, i) => `<span class="ok">[${i + 1}]</span> ${esc(p.name)}${p.stars != null ? ` <span class="muted">★${p.stars}</span>` : ""}\n    <span class="muted">${esc(p.desc || "no description")}</span>`)
        .join("\n") + `\n\n<span class="muted">open &lt;number&gt; to view one</span>`,
    },
    open: {
      desc: "open a project: open 1",
      run: (S, [n]) => {
        const p = S.projectList()[parseInt(n, 10) - 1];
        if (!p) return err("usage: open <project number>  (see `projects`)");
        const url = p.live || p.repo;
        if (url) window.open(url, "_blank", "noopener");
        return `Opening ${esc(p.name)}…`;
      },
    },
    experience: {
      desc: "career log",
      run: (S) => S.experience.map((e) => `<span style="color:var(--warn)">${e.hash}</span> ${esc(e.title)} @ ${esc(e.org)} <span class="muted">(${esc(e.date)})</span>`).join("\n"),
    },
    github: {
      desc: "live GitHub stats",
      run: (S) => {
        const g = S.gh;
        if (!g) return `<span class="muted">GitHub not connected. Set \`github\` in js/config.js.</span>`;
        return [
          `<span class="ok">@${esc(g.user.login)}</span>  ${esc(g.user.html_url)}`,
          `repos      ${g.user.public_repos}`,
          `followers  ${g.user.followers}`,
          `deployed   ${g.deployed} live sites`,
          `top langs  ${g.langs.slice(0, 5).map((l) => l[0]).join(", ")}`,
        ].join("\n");
      },
    },
    codeforces: {
      desc: "competitive programming stats",
      run: (S) => S.cf
        ? `<span class="ok">${esc(S.cf.handle)}</span>  rank: ${esc(S.cf.rank)}\nrating     ${S.cf.rating ?? "unrated"}  (max ${S.cf.maxRating ?? "-"})\nsolved     ${S.cf.solved} unique problems`
        : S.cpCount ? `${S.cpCount} Codeforces solutions committed in C++.` : `<span class="muted">Codeforces not connected yet.</span>`,
    },
    contact: {
      desc: "how to reach me",
      run: (S) => Object.entries(S.links).filter(([, v]) => v)
        .map(([k, v]) => `${k.padEnd(10)} <a href="${k === "email" ? "mailto:" + esc(v) : esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>`)
        .join("\n"),
    },
    cd: {
      desc: "jump to a section: cd projects",
      args: SECTIONS,
      run: (S, [d]) => {
        const id = (d || "top").replace(/^\.?\//, "");
        const el = document.getElementById(id);
        if (!el) return err(`cd: ${esc(d)}: No such directory`);
        el.scrollIntoView({ behavior: "smooth" });
        return "";
      },
    },
    theme: {
      desc: "theme dark|light|mint|blue|violet|amber",
      args: ["dark", "light", "mint", "blue", "violet", "amber"],
      run: (S, [t]) => {
        if (t === "dark" || t === "light") { S.setTheme(t); return `<span class="ok">${t} mode on</span>`; }
        if (!["mint", "blue", "violet", "amber"].includes(t)) return err("usage: theme dark|light|mint|blue|violet|amber");
        S.setAccent(t);
        return `<span class="ok">accent set to ${t}</span>`;
      },
    },
    uptime: { desc: "career uptime", run: (S) => S.uptimeText() },
    date: { desc: "current date", run: () => new Date().toString() },
    echo: { desc: "print text", run: (S, a) => esc(a.join(" ")) },
    history: { desc: "command history", run: () => hist.map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n") },
    clear: { desc: "clear screen", run: () => { out.innerHTML = ""; return null; } },

    // hidden
    sudo: {
      hidden: true,
      run: (S, a) => {
        const sub = a.join(" ");
        if (sub === "hire-me" || sub === "hire me") {
          S.confetti();
          return `<span class="ok">[sudo] password for recruiter: ********\nAccess granted. Offer letter accepted.\nRedirecting to contact form…</span>`;
        }
        if (sub.startsWith("rm -rf")) return err("Nice try. This portfolio is immutable. 🛡️");
        return err(`${esc(S.handle)} is not in the sudoers file. This incident will be reported.`);
      },
    },
    matrix: { hidden: true, run: (S) => { S.matrix(); return "Wake up, Neo…"; } },
    coffee: { hidden: true, run: () => "    ( (\n     ) )\n  ........\n  |      |]\n  \\      /\n   `----'\n<span class=\"ok\">Brewing… productivity +200%</span>" },
    vim: { hidden: true, run: () => err("You are now trapped forever. (try :q)") },
    ":q": { hidden: true, run: () => "<span class=\"ok\">Escaped vim. Put that on the résumé.</span>" },
    exit: { hidden: true, run: () => "There is no escape. Try `cd contact` instead." },
    ping: { hidden: true, run: () => "PONG — 0.42ms (I'm fast)" },
    "42": { hidden: true, run: () => "The answer. But what was the question?" },
  };

  function err(m) { return `<span class="err">${m}</span>`; }

  let out, input, termEl, S;
  const hist = [];
  let hIdx = 0;

  function print(html, cls) {
    if (html == null) return;
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    out.appendChild(d);
    termEl.scrollTop = termEl.scrollHeight;
  }

  function exec(line) {
    const raw = line.trim();
    print(`${S.ps1()} ${esc(raw)}`, "cmd");
    if (!raw) return;
    hist.push(raw); hIdx = hist.length;
    const [name, ...args] = raw.split(/\s+/);
    const cmd = commands[name.toLowerCase()];
    if (!cmd) return print(err(`command not found: ${esc(name)}. Type <span class="ok">help</span>.`));
    try { print(cmd.run(S, args)); } catch (e) { print(err(esc(e.message))); }
    if (name === "sudo" && /hire/.test(args.join(" "))) setTimeout(() => document.getElementById("contact").scrollIntoView({ behavior: "smooth" }), 1600);
  }

  function complete() {
    const v = input.value;
    const parts = v.split(/\s+/);
    if (parts.length === 1) {
      const m = Object.keys(commands).filter((k) => !commands[k].hidden && k.startsWith(parts[0]));
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length) print(m.join("  "), "muted");
    } else {
      const c = commands[parts[0]];
      if (!c || !c.args) return;
      const m = c.args.filter((a) => a.startsWith(parts[1]));
      if (m.length === 1) input.value = `${parts[0]} ${m[0]}`;
      else if (m.length) print(m.join("  "), "muted");
    }
  }

  window.Terminal = {
    init(state) {
      S = state;
      out = document.getElementById("term-out");
      input = document.getElementById("term-in");
      termEl = document.getElementById("term");
      document.getElementById("ps1").innerHTML = S.ps1();
      document.getElementById("term-title").textContent = `${S.handle}@portfolio: ~`;
      print(`<span class="ok">Hi, welcome to ${esc(S.name)}'s playground</span>\n<span class="muted">Type <span class="ok">help</span> to see available commands. Try <span class="ok">neofetch</span>.</span>`);

      termEl.addEventListener("click", () => input.focus({ preventScroll: true }));
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { exec(input.value); input.value = ""; }
        else if (e.key === "Tab") { e.preventDefault(); complete(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = hist[--hIdx]; }
        else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] || ""; }
        else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
      });
    },
    run(line) { exec(line); },
  };
})();
