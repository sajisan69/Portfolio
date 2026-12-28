/* Contact letter and footer. Runs after finish.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mk = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const C = window.PORTFOLIO, contact = $("#contact"), form = $("#contact-form");

  /* ---- title with a changing word ---- */
  const title = $(".contact-title");
  title.setAttribute("aria-label", "Let's work together.");
  title.innerHTML = `<span aria-hidden="true">Let's <span class="roll"><span>work</span></span><br><em>together</em>.</span>`;
  const word = $(".roll span", title), words = ["work", "build", "ship", "grow"]; let wi = 0;
  let titleSeen = false; new IntersectionObserver((es) => { titleSeen = es[es.length - 1].isIntersecting; }).observe(title);
  if (!reduce) setInterval(async () => {
    if (!titleSeen || document.hidden) return;
    word.classList.add("out"); await wait(320);
    word.textContent = words[wi = (wi + 1) % words.length]; word.className = "pre"; void word.offsetWidth; word.className = "";
  }, 2600);

  /* ---- Dhaka time and email ---- */
  const left = $(".contact-grid > div", contact);
  const clock = mk("div", "clock", "<strong></strong><span>my time, in Dhaka</span>"); left.prepend(clock);
  const tick = () => { $("strong", clock).textContent = new Date().toLocaleTimeString("en-US", { timeZone: C.timezone, hour: "numeric", minute: "2-digit" }); };
  tick(); setInterval(tick, 5000);
  const mail = mk("button", "copy-mail", "<span></span><b>Copy</b>"); mail.type = "button"; mail.firstChild.textContent = C.links.email;
  $("#links").before(mail);
  mail.addEventListener("click", async () => {
    const b = $("b", mail);
    try { await navigator.clipboard.writeText(C.links.email); b.textContent = "Copied"; } catch { location.href = `mailto:${C.links.email}`; }
    setTimeout(() => { b.textContent = "Copy"; }, 1800);
  });

  /* ---- the form, rewritten as a letter ---- */
  const inp = (n) => form.elements[n], out = $("#form-out"), btn = $("button[type=submit]", form), honey = inp("_honey");
  const nm = inp("name"), em = inp("email"), msg = inp("msg");
  nm.placeholder = "your name"; em.placeholder = "your email"; msg.placeholder = "Tell me about it…"; msg.rows = 3;
  nm.setAttribute("aria-label", "Your name"); em.setAttribute("aria-label", "Your email"); msg.setAttribute("aria-label", "Message");
  const p = (cls, ...kids) => { const e = mk("p", cls); e.append(...kids); return e; };
  const topics = mk("div", "topics");
  [["Internship", "an internship"], ["Freelance work", "a freelance project"], ["Collaboration", "a collaboration"], ["Just code", "code"]].forEach(([label, text]) => {
    const b = mk("button", "", label); b.type = "button"; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      topics.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const line = `I'd like to talk about ${text}. `, old = /^I'd like to talk about [^.]*\. ?/;
      msg.value = old.test(msg.value) ? msg.value.replace(old, line) : line + msg.value; msg.focus({ preventScroll: true });
    });
    topics.append(b);
  });
  btn.textContent = "Send letter";
  form.replaceChildren(honey, p("hi", "Hi Jisan,"), p("", "I'm ", nm, " and I'd like to talk about"), topics, p("", msg), p("", "Write back to me at ", em), btn, out);
  const mailBox = mk("div", "mail"), inner = mk("div", "mail-in", '<div class="env-back"></div><div class="env-flap"></div><div class="env-front" aria-hidden="true"><i></i><i></i><i></i><span>To: Jisan, Dhaka</span></div>');
  const done = mk("div", "mail-done", '<strong></strong><span></span><button type="button">Write another</button>'); done.setAttribute("role", "status");
  form.before(mailBox); inner.insertBefore(form, $(".env-front", inner)); mailBox.append(inner, done);
  const fly = async (head, text) => {
    $("strong", done).textContent = head; $("span", done).textContent = text;
    if (!reduce) for (const [c, ms] of [["s1", 650], ["s2", 550], ["s3", 1150]]) { mailBox.classList.add(c); await wait(ms); }
    mailBox.classList.add("s4"); $("button", done).focus({ preventScroll: true });
  };
  $("button", done).addEventListener("click", () => { form.reset(); out.textContent = ""; out.className = "form-out mono"; topics.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false")); mailBox.className = "mail"; nm.focus({ preventScroll: true }); });
  /* main.js sends the message and marks the result "ok": only then does the letter fly */
  new MutationObserver(() => { if (out.classList.contains("ok") && !mailBox.classList.contains("s1") && !mailBox.classList.contains("s4")) fly("Off it goes!", "Thanks! I'll reply within a day."); }).observe(out, { attributes: true, attributeFilter: ["class"] });

  /* ---- footer ---- */
  const foot = $("footer"), nav = [["#projects", "Projects"], ["#log", "Experience"], ["#stack", "Skills"], ["#certs", "Certificates"], ["#resume", "Résumé"], ["#contact", "Contact"]];
  const top = mk("div", "foot-top", `<p class="foot-status"></p><nav class="foot-nav" aria-label="Footer">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>`);
  $(".foot-status", top).textContent = `${C.status}.`; foot.prepend(top);
  const cv = mk("canvas", "squares"); cv.setAttribute("aria-hidden", "true"); $(".wordmark").after(cv);
  const g = cv.getContext("2d"); let W = 0, H = 0, cell = 6, bits = [], awake = false, played = reduce, theme = "", mx = -1e4, my = -1e4;
  const build = () => {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = Math.max(4.5, W / 170); const cols = Math.floor(W / cell), rows = Math.floor(H / cell), t = document.createElement("canvas"); t.width = cols * 4; t.height = rows * 4;
    const x = t.getContext("2d", { willReadFrequently: true }), font = (s) => `800 ${s}px "Bricolage Grotesque", Arial, sans-serif`;
    x.font = font(100); const m = x.measureText("JISAN"), size = 100 * Math.min(t.width * .94 / m.width, t.height * .94 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    x.font = font(size); x.textAlign = "center"; const mm = x.measureText("JISAN"); x.fillText("JISAN", t.width / 2, (t.height + mm.actualBoundingBoxAscent - mm.actualBoundingBoxDescent) / 2);
    const d = x.getImageData(0, 0, t.width, t.height).data, ox = (W - cols * cell) / 2; bits = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let a = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) a += d[((r * 4 + j) * t.width + c * 4 + i) * 4 + 3];
      if (a > 16 * 118) { const hx = ox + c * cell, hy = r * cell, q = Math.random(); bits.push({ hx, hy, x: played ? hx : hx + (Math.random() - .5) * W * .5, y: played ? hy : -Math.random() * H * 1.6 - 20, vx: 0, vy: 0, s: q < .12 ? 0 : q < .3 ? 1 : q < .55 ? 2 : 3 }); }
    }
    bits.sort((a, b) => a.s - b.s); draw(); awake = played ? awake : false;
  };
  const draw = () => {
    const col = theme === "light" ? ["#b7cf8a", "#86a94c", "#5d8a20", "#426c0a"] : ["#4d5f1d", "#7f9e2f", "#acd23f", "#d4ff4f"], s = cell * .84; let k = -1;
    g.clearRect(0, 0, W, H);
    for (const b of bits) { if (b.s !== k) g.fillStyle = col[k = b.s]; g.fillRect(b.x, b.y, s, s); }
  };
  const step = () => {
    const R = clamp(W * .085, 46, 120), R2 = R * R; let move = false;
    for (const b of bits) {
      const dx = b.x - mx, dy = b.y - my, d = dx * dx + dy * dy;
      if (d < R2) { const l = Math.sqrt(d) || 1, f = (1 - l / R) * 5; b.vx += dx / l * f; b.vy += dy / l * f; }
      b.vx = (b.vx + (b.hx - b.x) * .035) * .84; b.vy = (b.vy + (b.hy - b.y) * .035) * .84; b.x += b.vx; b.y += b.vy;
      if (Math.abs(b.vx) + Math.abs(b.vy) > .04) move = true;
    }
    awake = move; draw();
  };
  const at = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; awake = played; };
  if (!reduce) {
    cv.addEventListener("pointermove", at); cv.addEventListener("pointerleave", () => { mx = my = -1e4; awake = played; });
    cv.addEventListener("pointerdown", (e) => { at(e); for (const b of bits) { const dx = b.x - mx, dy = b.y - my, l = Math.hypot(dx, dy) || 1, f = 34 * Math.exp(-l / (W * .16)); b.vx += dx / l * f + (Math.random() - .5) * f * .6; b.vy += dy / l * f + (Math.random() - .5) * f * .6; } });
    ["pointerup", "pointercancel"].forEach((n) => cv.addEventListener(n, (e) => { if (e.pointerType !== "mouse") { mx = my = -1e4; awake = played; } }));
  }
  build(); new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) build(); }).observe(cv);
  root.classList.add("has-squares"); addEventListener("load", () => document.fonts.load('800 100px "Bricolage Grotesque"').then(build).catch(() => {}));

  let last = 0, u = "";
  const frame = (now) => {
    const vh = innerHeight, r = cv.getBoundingClientRect(), m = mailBox.getBoundingClientRect();
    if (m.top < vh && m.bottom > 0 && !reduce) { const v = clamp((vh * .95 - m.top) / (vh * .55), 0, 1).toFixed(3); if (v !== u) form.style.setProperty("--u", u = v); }
    if (r.top < vh && r.bottom > 0) {
      if (!played && r.top < vh * .86) { played = true; awake = true; }
      if (root.dataset.theme !== theme) { theme = root.dataset.theme; draw(); }
      if (awake && now - last > 12) { last = now; step(); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
