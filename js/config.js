/* ============================================================
   EDIT THIS FILE. Everything personal on the site comes from here.
   Lines marked TODO still need your real info.
   ============================================================ */
window.PORTFOLIO = {
  name: "Sabbir Ahmed Jisan",
  handle: "jisan",                 // terminal prompt: jisan@portfolio
  roles: [
    "Digital & IT Manager",
    "CS Student",
    "Full-Stack Web Developer",
    "Competitive Programmer",
    "PHP + MySQL Backend Builder",
    "Learning Daily",
  ],
  location: "Uttara, Dhaka, Bangladesh",
  timezone: "Asia/Dhaka",
  avatar: "assets/images/jisan-portrait.jpg",
  bio: "Digital & IT Manager at Art Of Fitting and 3rd-year CSE student at Shanto-Mariam University of Creative Technology (CGPA 3.86). I build full-stack web apps with JavaScript, React, PHP and MySQL, and sharpen my problem-solving on Codeforces in C++. I learn by shipping: every project below is something I designed, coded and pushed myself.",
  status: "Digital & IT Manager @ Art Of Fitting",
  currentlyBuilding: "problem-solving skills, one Codeforces round at a time",
  editor: "VS Code",
  shell: "PowerShell + Git Bash",

  // Typed out in the "jisan.ts" code card. Keep it short.
  profile: {
    role: "Digital & IT Manager @ Art Of Fitting",
    study: "B.Sc. CSE @ SMUCT · CGPA 3.86",
    stack: ["JavaScript", "React", "PHP", "MySQL", "Python", "C++"],
    live: "artoffitting.com",
    openTo: ["collabs", "freelance", "hard problems"],
  },

  careerStart: "2025-01-11",       // first day on GitHub; drives the live "uptime" counter

  // ---------------- GITHUB IMPORT ----------------
  github: "sajisan69",
  githubImport: {
    // Shown in this order, live from GitHub. A string is a repo name; use an object to override
    // the title / description / tags shown on the card. Leave empty to auto-pick with sortBy.
    pinned: [
      { name: "AOF-LANDING-PAGE", title: "Art of Fitting", featured: true,
        desc: "The live e-commerce store I built and run for Art Of Fitting, where I'm Digital & IT Manager. Bangla-first UI, bundle pricing (3 Henleys for ৳990 + a free tee), colour and size picker, and cash-on-delivery ordering. Hand-built with HTML, CSS and JavaScript.",
        tech: ["HTML", "CSS", "JavaScript", "E-commerce", "Bangla UI"],
        live: "https://www.artoffitting.com", liveLabel: "Visit artoffitting.com", image: "assets/images/project-aof.jpg" },
      { name: "BookSwap", image: "assets/images/project-bookswap.jpg",
        desc: "Book-sharing platform: upload a book to earn points, spend points to download what others share. Search, trending, wishlist, history and dark mode.",
        tech: ["JavaScript", "HTML", "CSS"] },
      { name: "Campus_Lost_Found", title: "Campus Lost & Found", image: "assets/images/project-campus.jpg",
        desc: "Web app for students to report and find lost items on campus: signup/login, report lost or found items, search & filters, an admin dashboard and reports. PHP REST API with a MySQL database.",
        tech: ["PHP", "MySQL", "JavaScript", "REST API"] },
      { name: "SyntaxHang", live: "", image: "assets/images/project-syntaxhang.jpg",           // TODO: live demo currently broken on GitHub Pages; add the URL back once rebuilt
        tech: ["React", "JavaScript", "Vite"] },
      { name: "MusicMelody", image: "assets/images/project-musicmelody.jpg", tech: ["Python", "Tkinter", "NLP"] },
      { name: "Tenant-Management-", title: "Tenant Management System", image: "assets/images/project-tenant.jpg",
        desc: "Tenant & building management system in Python with a Tkinter admin panel and CLI: role-based login, flats & occupancy, rent verification, maintenance tickets, notices, receipts and CSV financial reports.",
        tech: ["Python", "Tkinter", "OOP", "JSON / CSV"] },
    ],
    projects: "auto",         // "auto" = repos if github is set, else the list below | "github" | "manual" | "both"
    topN: 6,
    sortBy: "best",           // "best" (stars, then live demo, then description, then recent) | "stars" | "updated"
    exclude: ["NextLevel-Assignments", "book_store", "CodeForces-Solve"],
    includeForks: false,
    useProfile: true,         // fill blank fields from your GitHub profile
  },

  // ---------------- COMPETITIVE PROGRAMMING ----------------
  codeforces: "",                  // TODO: your Codeforces handle. Enables live rating / rank / solved count
  cpRepo: "CodeForces-Solve",      // repo of solutions; its .cpp files are counted as "problems solved"

  links: {
    email: "sabbir.smuct.cse@gmail.com",
    github: "https://github.com/sajisan69",
    linkedin: "https://www.linkedin.com/in/sabbir-ahmed-jisan/",
    twitter: "https://x.com/SAJisan99",
    resume: "assets/Sabbir-Ahmed-Jisan-CV.pdf",
  },

  // Only used if GitHub is unreachable.
  fallbackStats: { repos: 17 },

  extraStats: [
    { label: "CGPA (out of 4.00)", value: 3.86 },
  ],

  // Rendered as a package.json. 0.x versions = still learning, shipping anyway.
  stack: {
    languages: { "c++": "^1.0.0", javascript: "^1.0.0", python: "^0.8.0", php: "^0.8.0", sql: "^0.6.0" },
    frontend:  { html5: "^1.0.0", css3: "^1.0.0", react: "^0.5.0", "responsive-design": "^1.0.0" },
    backend:   { php: "^0.8.0", mysql: "^0.6.0", "rest-api": "^0.5.0", xampp: "^0.8.0" },
    tools:     { git: "^1.0.0", "github-pages": "^1.0.0", tkinter: "^0.5.0", "vs-code": "^1.0.0" },
  },

  // Used only if GitHub import is off or unreachable.
  projects: [
    { name: "Art of Fitting", featured: true, image: "assets/images/project-aof.jpg", live: "https://www.artoffitting.com", liveLabel: "Visit artoffitting.com",
      desc: "Live production e-commerce site for a Bangladeshi clothing brand. Bangla-first UI, bundle pricing, colour and size picker, and cash-on-delivery ordering.",
      tech: ["HTML", "CSS", "JavaScript", "E-commerce"], repo: "https://github.com/sajisan69/AOF-LANDING-PAGE" },
    { name: "BookSwap", image: "assets/images/project-bookswap.jpg", desc: "Book-sharing platform: upload a book to earn points, spend points to download what others share.",
      tech: ["JavaScript", "HTML", "CSS"], repo: "https://github.com/sajisan69/BookSwap", live: "https://sajisan69.github.io/BookSwap/" },
    { name: "Campus Lost & Found", image: "assets/images/project-campus.jpg", desc: "Report and find lost items on campus: login, item reports, search & filters, admin dashboard. PHP REST API + MySQL.",
      tech: ["PHP", "MySQL", "JavaScript"], repo: "https://github.com/sajisan69/Campus_Lost_Found" },
    { name: "SyntaxHang", image: "assets/images/project-syntaxhang.jpg", desc: "A React-based word guessing game with single-player, multiplayer and theme customization.", tech: ["React", "JavaScript", "Vite"],
      repo: "https://github.com/sajisan69/SyntaxHang" },
    { name: "MusicMelody", image: "assets/images/project-musicmelody.jpg", desc: "Python Tkinter app that detects mood from text input and recommends songs, with a mood analyzer and optional audio playback.", tech: ["Python", "Tkinter", "NLP"],
      repo: "https://github.com/sajisan69/MusicMelody" },
    { name: "Tenant Management System", image: "assets/images/project-tenant.jpg", desc: "Tenant & building management in Python with a Tkinter admin panel: role-based login, flats & occupancy, rent verification, maintenance, notices and CSV reports.", tech: ["Python", "Tkinter", "OOP"],
      repo: "https://github.com/sajisan69/Tenant-Management-" },
  ],

  // Certifications: shown as a list; "View certificate" opens an image preview (no download).
  certifications: [
    { title: "Volunteer, SMUCT CSE Fest v3.0", event: "SMUCT CSE Fest v3.0", issuer: "Dept. of CSE & CSIT, SMUCT", date: "Jul 2026", kind: "Appreciation",
      image: "assets/images/cert-volunteer.jpg" },
    { title: "Hardware Project Showcasing", event: "SMUCT CSE Fest v3.0", issuer: "Dept. of CSE & CSIT, SMUCT", date: "Jul 2026", kind: "Participation",
      image: "assets/images/cert-hardware.jpg" },
    { title: "Line Follower Robot", event: "SMUCT CSE Fest v3.0", issuer: "Dept. of CSE & CSIT, SMUCT", date: "Jul 2026", kind: "Participation",
      image: "assets/images/cert-robot.jpg" },
    { title: "Cyber Security Course", event: "Next Level Foundation", issuer: "Next Level Foundation", date: "Nov 2025", kind: "Completion",
      image: "assets/images/cert-cybersecurity.jpg" },
  ],

  // Résumé: generated from this file (resume.html). PDF is the downloadable copy.
  resume: { page: "resume.html", pdf: "assets/Sabbir-Ahmed-Jisan-CV.pdf" },

  // Rendered as `git log --graph`. Newest first.
  experience: [
    { hash: "a0f1771", branch: "HEAD -> main", date: "Aug 2026 — present", title: "Digital & IT Manager", org: "Art Of Fitting",
      points: [
        "Built and run artoffitting.com, the brand's live e-commerce store (Bangla-first UI, bundle pricing, cash-on-delivery orders)",
        "Own the company's website, digital presence and IT",
      ] },
    { hash: "5h1pp3d", date: "2025 — now", title: "Building & Shipping", org: "github.com/sajisan69",
      points: [
        "Full-stack apps with PHP/MySQL REST APIs and auth (Campus Lost & Found, Student-Teacher portal)",
        "React game with multiplayer + theming (SyntaxHang)",
        "Python OOP projects: CLI tenant management system, Tkinter mood-based music recommender",
      ] },
    { hash: "f35t026", branch: "tag: cse-fest-v3", date: "18 Jul 2026", title: "SMUCT CSE Fest v3.0", org: "Shanto-Mariam University of Creative Technology",
      points: ["Showcased a hardware project at the Hardware Project Showcasing segment", "Competed in the Line Follower Robot event",
        "Volunteered for the fest (Certificate of Appreciation)"] },
    { hash: "cf00a01", date: "2025 — now", title: "Competitive Programming", org: "Codeforces · C++",
      points: ["Solving problems daily and committing every solution to CodeForces-Solve"] },
    { hash: "c7b3r25", date: "Nov 2025", title: "Cyber Security Course", org: "Next Level Foundation",
      points: ["Completed the CyberSecurity Program (Certificate of Completion)"] },
    { hash: "0000001", branch: "tag: v0.1.0", date: "Jan 2025", title: "git init", org: "Joined GitHub",
      points: ["Initial commit. Never stopped pushing since."] },
    { hash: "edu0001", branch: "3rd year", date: "in progress", title: "B.Sc. in Computer Science & Engineering", org: "Shanto-Mariam University of Creative Technology",
      points: ["CGPA 3.86 / 4.00", "Currently in 3rd year"] },
  ],
};
