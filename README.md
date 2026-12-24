# Portfolio: Sabbir Ahmed Jisan

A modern developer portfolio that pulls live data from GitHub and Codeforces. No frameworks, no dependencies, no build step.

## Setup

1. Open `js/config.js` and set `github: "your-username"`.
2. Fill in your links, experience (`git log` section) and stack (`package.json` section).
3. Open `index.html`, or serve the folder: `npx serve .`

## What it pulls from GitHub (live, cached for 1 hour)

- Profile: avatar, bio, location, website and Twitter. These are used only where the matching `config.js` field is blank.
- Stats: repos, contributions in the last year, languages, live deployments (stars and followers appear once they are worth showing)
- Contribution heatmap
- Language breakdown, as a share of your repos
- Projects: the repos listed in `githubImport.pinned`, in that order (or the top `topN` by `sortBy` if empty)
- Skills taken from your repo languages and topics, added to the `package.json`

GitHub's API allows 60 unauthenticated requests per hour per visitor IP. Each visit uses 2–4 requests. Data is cached in the browser for an hour, and the last good copy is shown if GitHub is unreachable.

## Features

- Dark-first developer theme (light mode toggle), mint accent matched to the portrait, mobile menu, back-to-top
- Projects with real screenshots (`image` in a pinned entry) or an auto-generated code preview; pinned entries can override title, description, tags and live link
- Optional terminal playground (collapsed by default): `help`, `neofetch`, `projects`, `open 1`, `github`, `codeforces`, `theme dark`, plus hidden commands
- Command palette: `Ctrl+K` or `/`
- Konami code
- Developer flex: typing `jisan.ts` profile card (copy as JSON), live GitHub activity feed, achievement badges computed from live data (streaks, power day, polyglot…), tech marquee, and a "How this site is built" panel measuring page weight, load time, requests, DOM size and hand-written line count in the visitor's browser
- Keyboard shortcuts: `?` list, `g` + `a/p/s/j/c` to jump, `t` theme, `` ` `` terminal
- Codeforces: live rating and solved count once `codeforces` is set, otherwise solutions in `cpRepo` are counted
- Respects `prefers-reduced-motion`

## Deploy

Push to a GitHub repo named `<username>.github.io` and enable Pages. Vercel or Netlify also work as a static site.

The previous vCard template is kept in `legacy-vcard/`.

## Résumé / CV
`resume.html` builds a one-page A4 résumé from `js/config.js`, so it always matches the site.
The **Download CV** button serves `assets/Sabbir-Ahmed-Jisan-CV.pdf`, which is a snapshot. After editing the config, regenerate it:

```bash
npx serve . -l 5000        # in one terminal
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf=assets/Sabbir-Ahmed-Jisan-CV.pdf "http://localhost:5000/resume.html?embed"
```

## Certifications
Listed in `certifications` in `js/config.js` (title, issuer, date, image). Visitors get an image preview only, with no download link.

## GitHub data snapshot
`assets/data/github.json` holds a saved copy of the real GitHub data (profile, repos, recent activity,
contribution graph, Codeforces solution count). The site uses it whenever the live API is unreachable or
rate-limited, so every number comes from one source. Refresh it any time:

```bash
node scripts/snapshot.mjs          # set GITHUB_TOKEN=... first for a higher rate limit
```

## Contact form
Messages are sent through [FormSubmit](https://formsubmit.co) to the email in `js/config.js`.
The very first submission triggers a one-time activation email from FormSubmit; click its link once and
every later message arrives normally. If sending fails, the form offers a direct email link instead.
