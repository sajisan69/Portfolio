<a href="https://sabbirahmedjisan.vercel.app"><img src="assets/og-image.jpg" width="100%" alt="Sabbir Ahmed Jisan, full-stack developer. Open to internships and freelance." /></a>

# Sabbir Ahmed Jisan

**Full-stack developer, competitive programmer and CSE student in Dhaka, Bangladesh.**

I build web and mobile apps from start to finish: the interface, the API and the database. I'm a third-year Computer Science & Engineering student at Shanto-Mariam University of Creative Technology, and Digital & IT Manager at Art Of Fitting, where I built and run the online store.

I'm **open to internships and freelance work**.

[**Visit the live site**](https://sabbirahmedjisan.vercel.app) · [Résumé](https://sabbirahmedjisan.vercel.app/resume.html) · [Download CV](assets/Sabbir-Ahmed-Jisan-CV.pdf) · [Email me](mailto:sabbir.smuct.cse@gmail.com)

## Projects

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://www.artoffitting.com"><img src="assets/images/project-aof.jpg" width="100%" alt="Art of Fitting online store" /></a>
      <h3>Art of Fitting</h3>
      <p>A live online store for a Bangladeshi clothing brand, with a Bangla-first interface, bundle pricing, a colour and size picker, and cash on delivery.</p>
      <p><code>HTML</code> <code>CSS</code> <code>JavaScript</code></p>
      <p><a href="https://www.artoffitting.com">Visit the store</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://sajisan69.github.io/BookSwap/"><img src="assets/images/project-bookswap.jpg" width="100%" alt="BookSwap community library" /></a>
      <h3>BookSwap</h3>
      <p>A community library. Share a book to earn points, then spend them on PDFs from other readers. Database rules keep download links hidden until they're unlocked.</p>
      <p><code>JavaScript</code> <code>Supabase</code> <code>PostgreSQL</code></p>
      <p><a href="https://sajisan69.github.io/BookSwap/">Live site</a> · <a href="https://github.com/sajisan69/BookSwap">Code</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/sajisan69/Nudge-Mobile-App"><img src="assets/images/project-nudge.jpg" width="100%" alt="Nüdge Android app" /></a>
      <h3>Nüdge</h3>
      <p>An Android app that helps Bangladeshi students run their day: food, Salah times, study, sleep, screen time and money, summed up in a daily score.</p>
      <p><code>React</code> <code>TypeScript</code> <code>Capacitor</code></p>
      <p><a href="https://github.com/sajisan69/Nudge-Mobile-App">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/sajisan69/Apex_MultiSport_Center"><img src="assets/images/project-apex.jpg" width="100%" alt="Apex Multi Sport Center booking" /></a>
      <h3>Apex Multi Sport Center</h3>
      <p>A court-booking API and web client that blocks overlapping bookings and works out prices on the server. Includes an admin panel and a Postman test suite.</p>
      <p><code>Node.js</code> <code>Express</code> <code>MongoDB</code> <code>JWT</code></p>
      <p><a href="https://github.com/sajisan69/Apex_MultiSport_Center">Code</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/sajisan69/Campus_Lost_Found"><img src="assets/images/project-campus.jpg" width="100%" alt="Campus Lost and Found" /></a>
      <h3>Campus Lost &amp; Found</h3>
      <p>A web app where students report and search for lost items on campus, with accounts, filters and an admin dashboard.</p>
      <p><code>PHP</code> <code>MySQL</code> <code>JavaScript</code></p>
      <p><a href="https://github.com/sajisan69/Campus_Lost_Found">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/sajisan69/SyntaxHang"><img src="assets/images/project-syntaxhang.jpg" width="100%" alt="SyntaxHang word game" /></a>
      <h3>SyntaxHang</h3>
      <p>A word-guessing game with single-player and real-time multiplayer modes, plus custom themes.</p>
      <p><code>React</code> <code>JavaScript</code> <code>Vite</code></p>
      <p><a href="https://github.com/sajisan69/SyntaxHang">Code</a></p>
    </td>
  </tr>
</table>

[See all my repositories](https://github.com/sajisan69?tab=repositories)

## Skills

| Area | What I use |
| --- | --- |
| Languages | JavaScript, TypeScript, C++, Python, PHP, SQL |
| Frontend | React, HTML, CSS, Vite |
| Backend and databases | Node.js, Express, REST APIs, MySQL, MongoDB |
| Mobile | Android with Capacitor |
| Tools | Git and GitHub, Postman, VS Code, Android Studio, Vercel, XAMPP |

## Experience and education

- **Digital & IT Manager, Art Of Fitting** (Aug 2026 to present): built and maintain the brand's online store, and manage its digital channels and IT.
- **B.Sc. in Computer Science & Engineering**, Shanto-Mariam University of Creative Technology (third year): CGPA 3.86 out of 4.00.
- **Competitive programming** on [Codeforces](https://codeforces.com/profile/sajisan_09) in C++: 50+ problems solved.
- **SMUCT CSE Fest v3.0** (Jul 2026): showed a hardware project, competed in the line-follower robot contest and volunteered.
- **Cyber security training**: Next Level Foundation (Nov 2025) and Science Spark (Sep 2026).

## About this site

This repo is the code for [my portfolio](https://sabbirahmedjisan.vercel.app). I built it with plain HTML, CSS and JavaScript, with no framework and no build step. It shows live data from GitHub and falls back to a saved copy if GitHub can't be reached.

Things to try: press `Ctrl+K` for the command palette, `t` to switch theme, or `` ` `` to open the terminal.

<details>
<summary>Running and updating it</summary>

**Run it locally**

```bash
npx serve . -l 5000
```

**Update the content.** Everything personal is in `js/config.js`: projects, experience, skills, certifications and links.

**Refresh the saved GitHub data**

```bash
node scripts/snapshot.mjs
```

Set `GITHUB_TOKEN` first if you need a higher rate limit.

**Rebuild the CV.** `resume.html` is generated from `js/config.js`. After editing it, start the local server, then print a new PDF:

```bash
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf=assets/Sabbir-Ahmed-Jisan-CV.pdf "http://localhost:5000/resume.html?embed"
```

</details>

## Contact

[Email](mailto:sabbir.smuct.cse@gmail.com) · [LinkedIn](https://www.linkedin.com/in/sabbir-ahmed-jisan-895126345) · [GitHub](https://github.com/sajisan69) · [X](https://x.com/SAJisan99)
