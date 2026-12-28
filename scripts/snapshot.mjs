// Saves a snapshot of real GitHub + contribution data to assets/data/github.json.
// The site uses it whenever the live GitHub API is unreachable or rate-limited.
// Run: node scripts/snapshot.mjs   (optionally set GITHUB_TOKEN for a higher rate limit)
import { readFileSync, writeFileSync } from "node:fs";
const U = "sajisan69", CP_REPO = "CodeForces-Solve", OUT = new URL("../assets/data/github.json", import.meta.url);
const H = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-snapshot", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
const get = async (url, headers = H) => { const r = await fetch(url, { headers }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
let snap = {}; try { snap = JSON.parse(readFileSync(OUT, "utf8")); } catch {}
const failed = [];
const step = async (name, fn) => { try { snap[name] = await fn(); console.log("✓", name); } catch (e) { failed.push(name); console.log("✗", name, "-", e.message); } };

await step("github", async () => {
  const user = await get(`https://api.github.com/users/${U}`);
  const repos = await get(`https://api.github.com/users/${U}/repos?per_page=100&sort=pushed`);
  const pick = (o, k) => Object.fromEntries(k.map((x) => [x, o[x]]));
  return {
    user: pick(user, ["login", "name", "bio", "location", "avatar_url", "html_url", "blog", "email", "twitter_username", "public_repos", "followers", "following", "created_at"]),
    repos: repos.map((r) => ({ ...pick(r, ["name", "description", "html_url", "homepage", "language", "stargazers_count", "forks_count", "fork", "archived", "size", "pushed_at"]), topics: r.topics || [] })),
  };
});
await step("events", async () => (await get(`https://api.github.com/users/${U}/events/public?per_page=30`)).map((e) => ({
  type: e.type, repo: e.repo?.name, at: e.created_at,
  p: { size: e.payload?.size ?? e.payload?.commits?.length, msg: e.payload?.commits?.at?.(-1)?.message, ref_type: e.payload?.ref_type, ref: e.payload?.ref, action: e.payload?.action },
})));
await step("cpCount", async () => (await get(`https://api.github.com/repos/${U}/${CP_REPO}/contents`)).filter((f) => f.type === "file" && /\.(cpp|cc|c|py|java|kt|rs|go|js)$/i.test(f.name)).length);
await step("contrib", () => get(`https://github-contributions-api.jogruber.de/v4/${U}?y=last`, {}));
// Never save a partial snapshot: the site would silently fall back to missing data.
if (failed.length) {
  console.error(`\nNot saved, failed: ${failed.join(", ")}. If GitHub rate-limited you (403), set GITHUB_TOKEN or retry in an hour.`);
  process.exit(1);
}
snap.generatedAt = new Date().toISOString();
writeFileSync(OUT, JSON.stringify(snap));
console.log("saved", OUT.pathname, Math.round(JSON.stringify(snap).length / 1024), "KB");
