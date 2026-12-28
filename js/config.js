/* ============================================================
   EDIT THIS FILE. Everything personal on the site comes from here.
   Lines marked TODO still need your real info.
   ============================================================ */
window.PORTFOLIO = {
  name: "Sabbir Ahmed Jisan",
  handle: "jisan",                 // terminal prompt: jisan@portfolio
  title: "Full-Stack Web Developer",          // main title (CV heading, terminal whoami)
  // Rotating words after "Full-stack developer &" in the hero: each adds something new.
  roles: [
    "CSE Student",
    "Competitive Programmer",
    "Android App Developer",
    "PHP & Node.js Backend Builder",
    "REST API Designer",
  ],
  location: "Uttara, Dhaka, Bangladesh",
  timezone: "Asia/Dhaka",
  avatar: "assets/images/jisan-cutout-560.webp",
  bio: "Computer Science & Engineering student at Shanto-Mariam University of Creative Technology, building full-stack web and mobile applications with JavaScript, TypeScript, React, Node.js, PHP and MySQL. I focus on clean, maintainable code and products that solve real problems.",
  status: "Open to internships & freelance",
  // Big statement shown in the About section; words light up as you scroll.
  statement: "I design and build software end to end, from responsive interfaces to REST APIs and databases. My work includes a live e-commerce store for a fashion brand, an Android app that helps students organise their day, a court-booking API with conflict detection and a real-time multiplayer game. I value clear code, thoughtful design and shipping products people actually use.",
  // First item of the terminal status line under the hero.
  currently: "building Nüdge v2",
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
        live: "https://www.artoffitting.com", liveLabel: "Visit artoffitting.com", image: "assets/images/project-aof.jpg?v=3",
        repo: "" },   // no "View code" button for this client project
      { name: "BookSwap", image: "assets/images/project-bookswap.jpg?v=3",
        desc: "A community library: share a book to earn points, spend points to unlock PDFs other readers share. Real accounts on a Supabase (PostgreSQL) backend, where row-level security keeps download links hidden until they're paid for. Cover uploads, wishlist, history and a light/dark editorial UI.",
        tech: ["JavaScript", "Supabase", "PostgreSQL", "Row-Level Security"],
        live: "https://sajisan69.github.io/BookSwap/" },
      { name: "Campus_Lost_Found", title: "Campus Lost & Found", image: "assets/images/project-campus.jpg?v=3",
        desc: "Web app for students to report and find lost items on campus: signup/login, report lost or found items, search & filters, an admin dashboard and reports. PHP REST API with a MySQL database.",
        tech: ["PHP", "MySQL", "JavaScript", "REST API"] },
      { name: "SyntaxHang", live: "", image: "assets/images/project-syntaxhang.jpg?v=3",           // TODO: live demo currently broken on GitHub Pages; add the URL back once rebuilt
        tech: ["React", "JavaScript", "Vite"] },
      { name: "Nudge-Mobile-App", title: "Nüdge", image: "assets/images/project-nudge.jpg?v=3",
        desc: "Daily-life app for Bangladeshi students: food and calories, Salah times, study routine, sleep, screen time and money, with a daily Nüdge Score. React + TypeScript, shipped to Android with Capacitor.",
        tech: ["React", "TypeScript", "Capacitor", "Android"] },
      { name: "Apex_MultiSport_Center", title: "Apex Multi Sport Center", image: "assets/images/project-apex.jpg?v=3",
        desc: "RESTful booking API and web client for a 24/7 multi-sport facility: court and reservation CRUD, overlap-based conflict detection, server-side pricing, JWT auth with an admin panel, validation and a full Postman test suite.",
        tech: ["Node.js", "Express", "MongoDB", "JWT", "REST API"] },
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
    languages: { "c++": "^1.0.0", javascript: "^1.0.0", typescript: "^0.5.0", python: "^0.8.0", php: "^0.8.0", sql: "^0.6.0" },
    frontend:  { html5: "^1.0.0", css3: "^1.0.0", react: "^0.5.0", capacitor: "^0.3.0", "responsive-design": "^1.0.0" },
    backend:   { "node.js": "^0.5.0", express: "^0.5.0", mongodb: "^0.5.0", php: "^0.8.0", mysql: "^0.6.0", "rest-api": "^0.5.0" },
    tools:     { git: "^1.0.0", postman: "^0.5.0", "android-studio": "^0.3.0", "github-pages": "^1.0.0", "vs-code": "^1.0.0" },
  },

  // Used only if GitHub import is off or unreachable.
  projects: [
    { name: "Art of Fitting", featured: true, image: "assets/images/project-aof.jpg?v=3", live: "https://www.artoffitting.com", liveLabel: "Visit artoffitting.com",
      desc: "Live production e-commerce site for a Bangladeshi clothing brand. Bangla-first UI, bundle pricing, colour and size picker, and cash-on-delivery ordering.",
      tech: ["HTML", "CSS", "JavaScript", "E-commerce"] },
    { name: "BookSwap", image: "assets/images/project-bookswap.jpg?v=3", desc: "Community library on a Supabase backend: share a book to earn points, spend points to unlock PDFs others share.",
      tech: ["JavaScript", "Supabase", "PostgreSQL"], repo: "https://github.com/sajisan69/BookSwap", live: "https://sajisan69.github.io/BookSwap/" },
    { name: "Campus Lost & Found", image: "assets/images/project-campus.jpg?v=3", desc: "Report and find lost items on campus: login, item reports, search & filters, admin dashboard. PHP REST API + MySQL.",
      tech: ["PHP", "MySQL", "JavaScript"], repo: "https://github.com/sajisan69/Campus_Lost_Found" },
    { name: "SyntaxHang", image: "assets/images/project-syntaxhang.jpg?v=3", desc: "A React-based word guessing game with single-player, multiplayer and theme customization.", tech: ["React", "JavaScript", "Vite"],
      repo: "https://github.com/sajisan69/SyntaxHang" },
    { name: "Nüdge", image: "assets/images/project-nudge.jpg?v=3", desc: "Daily-life app for Bangladeshi students: food and calories, Salah times, study routine, sleep, screen time and money, with a daily Nüdge Score. React + TypeScript, shipped to Android with Capacitor.", tech: ["React", "TypeScript", "Capacitor", "Android"],
      repo: "https://github.com/sajisan69/Nudge-Mobile-App" },
    { name: "Apex Multi Sport Center", image: "assets/images/project-apex.jpg?v=3", desc: "RESTful booking API and web client for a 24/7 multi-sport facility: court and reservation CRUD, overlap-based conflict detection, server-side pricing, JWT auth with an admin panel, validation and a full Postman test suite.", tech: ["Node.js", "Express", "MongoDB", "JWT"],
      repo: "https://github.com/sajisan69/Apex_MultiSport_Center" },
  ],

  // Certifications: shown as a list; "View certificate" opens an image preview (no download).
  certifications: [
    { title: "Cyber Security Awareness Workshop", event: "Science Spark", issuer: "Science Spark", date: "Sep 2026", kind: "Participation",
      image: "assets/images/cert-csa.jpg" },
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
  // Experience & Education timeline (newest first). type: "work" | "activity" | "education"
  experience: [
    { type: "work", hash: "a0f1771", date: "Aug 2026 – Present", title: "Digital & IT Manager", org: "Art Of Fitting",
      points: [
        "Designed, built and maintain artoffitting.com, the brand's e-commerce storefront with a Bangla-first interface, bundle pricing and cash-on-delivery ordering",
        "Manage the company's website, digital channels and IT operations",
      ] },
    { type: "work", hash: "5h1pp3d", date: "2025 – Present", title: "Full-Stack Developer (Independent Projects)", org: "Self-directed",
      points: [
        "Built REST APIs with Node.js, Express and MongoDB, and with PHP and MySQL, including authentication, role-based access and admin dashboards",
        "Developed Nüdge, a React + TypeScript Android app (Capacitor) for students' daily routines",
        "Created SyntaxHang, a React word game with real-time multiplayer over a WebSocket relay",
      ] },
    { type: "activity", hash: "cf00a01", date: "2025 – Present", title: "Competitive Programmer", org: "Codeforces · C++",
      points: ["Solved 50+ algorithmic problems, strengthening data structures, algorithms and problem-solving skills"] },
    { type: "activity", hash: "c5a0926", date: "Sep 2026", title: "Cyber Security Awareness Workshop", org: "Science Spark",
      points: ["Covered online safety, digital privacy and secure internet practices (Certificate of Participation)"] },
    { type: "activity", hash: "f35t026", date: "Jul 2026", title: "Participant & Volunteer, SMUCT CSE Fest v3.0", org: "Dept. of CSE & CSIT, SMUCT",
      points: ["Presented a hardware project and competed in the Line Follower Robot contest", "Recognised with a Certificate of Appreciation for volunteering"] },
    { type: "activity", hash: "c7b3r25", date: "Nov 2025", title: "Cyber Security Program", org: "Next Level Foundation",
      points: ["Completed a three-day cybersecurity training program (Certificate of Completion)"] },
    { type: "education", hash: "edu0001", date: "3rd year · In progress", title: "B.Sc. in Computer Science & Engineering", org: "Shanto-Mariam University of Creative Technology",
      points: ["CGPA 3.86 / 4.00"] },
  ],

  // Technical skills, grouped. Shown in the Skills section.
  skills: [
    { group: "Languages", items: ["JavaScript", "TypeScript", "C++", "Python", "PHP", "SQL"] },
    { group: "Frontend", items: ["React", "HTML5", "CSS3", "Responsive design", "Vite"] },
    { group: "Backend & Databases", items: ["Node.js", "Express", "REST APIs", "JWT auth", "MySQL", "MongoDB"] },
    { group: "Mobile", items: ["Capacitor", "Android"] },
    { group: "Tools & Platforms", items: ["Git & GitHub", "Postman", "VS Code", "Android Studio", "Vercel", "XAMPP"] },
    { group: "Computer Science", items: ["Data structures & algorithms", "Object-oriented programming", "Competitive programming"] },
  ],
};
