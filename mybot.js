// Our own chatbot for Million AI Technology. No outside AI, no API key, no server.
(function () {
  const SITE = "https://millionaitechnology.in/";
  const CONTACT = "Please contact our counsellor: +91 70383 15904";

  // ===== 1. THE BOT'S KNOWLEDGE (add or edit entries here) =====
  // k = words a visitor may type, a = the answer
  const KNOWLEDGE = [
    { k: "hello hi hey namaste", a: "Hello! How can I help you today?" },
    { k: "course courses program programs training offer available", a: "We offer: MERN Full Stack Development, Java Full Stack, Python Programming, Data Science and Machine Learning, Cloud and DevOps, Software Testing, UI/UX Design, AI and Generative AI, SQL and Data Analytics.\nAll are 12 weeks, \u20b930,000 each. Ask \"syllabus of Java\" for details." },
    { top: true, k: "fee fees fes price cost charges payment emi discount", a: "The fee is ₹30,000 for each of our listed courses." },
    { top: true, k: "duration long months weeks length", a: "Every course runs for 12 weeks." },
    { top: true, k: "batch timing timings schedule start date demo", a: "Batch dates and timings are not listed on our website. " + CONTACT },
    { k: "online offline mode classes remote", a: "You can join either online or offline, whichever suits you." },
    { k: "certificate certification", a: "You get a course completion certificate. Internship participants also get an experience letter." },
    { k: "eligibility eligible enroll join admission fresher student experience beginner qualification", a: "Students, fresh graduates and working professionals can join. Beginner programs need no prior experience." },
    { k: "placement placements job jobs hiring package salary company", a: "We help with resume building, mock interviews, technical and HR preparation, aptitude practice, job assistance and referrals. Placement is not guaranteed." },
    { k: "internship internships intern", a: "Internship areas: Web Development, MERN, Java, Python, Data Analytics, AI/ML, Software Testing, UI/UX.\nSteps: Apply, Learn, Build, Submit, Certify. You also get an experience letter. For internship fee and duration, please contact a counsellor." },
    { k: "contact phone number call email mail reach enquiry", a: "Phone / WhatsApp: +91 70383 15904\nEmail: info@milliontechnology.in" },
    { k: "address location located where city pune visit", a: "Our address: 2nd floor, Uttam Shanti Building, Dange Chowk Road, above HDFC Bank, opposite Sudama Pohe, Tathawade, Hinjawadi, Pimpri-Chinchwad, Maharashtra 411033" },
    { k: "about institute company who million technology", a: "Million AI Technology is an IT training institute in Pune focused on practical learning, projects and career preparation." },
    { k: "recommend suggest best which confused guide suitable", top: true, a: "Happy to help you choose.", quiz: true },
    { k: "enquiry enquire apply register registration counselling callback interested", top: true, a: "Sure. Share your name and course, and send it to our team on WhatsApp.", form: true },
    { k: "how many students placed rate record statistics", a: "Our website reports 300+ students placed, an 80%+ placement rate and 25+ hiring companies." },
    { k: "companies recruiters hire tcs wipro infosys google amazon", a: "Our placements page names companies where students work, including TCS, Wipro, Tech Mahindra, Infosys, Capgemini and Oracle.\n" + SITE + "placements.html" },
    { k: "mock interview resume cv aptitude preparation hr", a: "Placement support includes resume building, mock interviews, technical and HR preparation, and aptitude practice." },
    { k: "project projects practical hands lab labs", a: "Courses are built around practical exercises and real projects, which you can add to your portfolio." },
    { k: "gallery photos campus classroom classrooms", a: "See our classrooms, labs and internship moments here:\n" + SITE + "gallery.html" },
    { k: "blog blogs article articles read tips", a: "Our blogs cover starting full stack development, JavaScript practice and technical interview preparation.\n" + SITE + "blogs.html" },
    { k: "why choose benefits special different good", a: "We focus on practical learning, mentor-led sessions, real projects and career preparation." },
    { k: "whatsapp chat talk human counsellor person", a: "Use the WhatsApp or Call button below to reach our team." },
    { k: "guarantee guaranteed sure confirm job", top: true, a: "We do not promise guaranteed placement. We provide resume building, mock interviews, job referrals and job assistance." },
    { k: "trained total learning programs how many students trained", a: "5000+ students trained and 20+ learning programs." },
    { k: "thanks thank bye", a: "You're most welcome. All the best!" }
  ];

  // ===== 2. HOW THE BOT UNDERSTANDS A QUESTION =====
  const SKIP = new Set("a an the is are am do does can i you your we our me my of for to in on at and or what which how when there any about tell please give with it be will get have want know teach learn".split(" "));
  const words = text => text.toLowerCase().replace(/full[ -]stack/g, "fullstack").split(/[^a-z0-9]+/).filter(w => w && !SKIP.has(w));

  // A word in more entries counts for less, so "java" beats "course".
  const count = {};
  KNOWLEDGE.forEach(e => new Set(words(e.k)).forEach(w => count[w] = (count[w] || 0) + 1));
  const df = w => count[w] + (w.startsWith("course") || w.startsWith("program") ? 3 : 0);

  // Fix small spelling mistakes, e.g. "placment" becomes "placement".
  const VOCAB = Object.keys(count);
  function distance(a, b) {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  }
  const fix = w => {
    if (count[w] || w.length < 5) return w;
    let best = w, lowest = (w.length >= 8 ? 2 : 1) + 1; // pick the closest known word
    VOCAB.forEach(v => { const d = v.length >= 4 ? distance(w, v) : 9; if (d < lowest) { best = v; lowest = d; } });
    return best;
  };

  function fromKnowledge(question) {
    const asked = new Set(words(question).map(fix));
    let best = null, bestScore = 0;
    for (const e of KNOWLEDGE) {
      const known = new Set(words(e.k));
      let score = 0;
      asked.forEach(w => { if (known.has(w)) score += 1 / df(w); });
      if (e.top && score) score += 10; // fee, duration and batch questions come first
      if (score > bestScore) { best = e; bestScore = score; }
    }
    return best;
  }

  // ===== 3. BACKUP: SEARCH THE WEBSITE PAGES THEMSELVES =====
  const PAGES = ["index.html", "about.html", "courses.html", "placements.html"];
  let siteText = null;

  async function fromWebsite(question) {
    if (!siteText) {
      const found = await Promise.all(PAGES.map(async page => {
        try {
          const res = await fetch(page);
          if (!res.ok) return [];
          const doc = new DOMParser().parseFromString(await res.text(), "text/html");
          return [...doc.querySelectorAll("p, li")].map(el => el.textContent.replace(/\s+/g, " ").trim())
            .filter(t => t.length > 40 && t.length < 300 && !/weeks|months/i.test(t));
        } catch (err) { return []; }
      }));
      siteText = found.flat();
    }
    const asked = [...new Set(words(question))];
    let best = null, bestScore = 1; // needs at least 2 matching words
    for (const line of siteText) {
      const has = new Set(words(line));
      const score = asked.filter(w => has.has(w)).length;
      if (score > bestScore) { best = line; bestScore = score; }
    }
    return best;
  }

  // ===== COURSES AND SYLLABUS =====
  const COURSES = [["MERN Full Stack Development", "mern|react|mongo ?db|node ?js", ["HTML5", "CSS3", "JavaScript", "React.js", "Node.js", "Express.js", "MongoDB", "REST APIs", "JWT Authentication", "Git and GitHub", "Deployment"]], ["Java Full Stack", "java(?! ?script)", ["Core Java", "Advanced Java", "OOP Concepts", "JDBC", "Servlets", "JSP", "Spring Framework", "Spring Boot", "Hibernate", "REST APIs", "SQL", "HTML", "CSS", "JavaScript", "Git and GitHub", "Project Development"]], ["Python Programming", "python", ["Python Fundamentals", "Variables and Data Types", "Operators", "Conditional Statements", "Loops", "Functions", "OOP in Python", "Lists", "Tuples", "Sets", "Dictionaries", "File Handling", "Exception Handling", "Modules and Packages", "Libraries", "Database Connectivity", "Project Development"]], ["Data Science and Machine Learning", "data science|machine learning|\\bml\\b", ["Python", "NumPy", "Pandas", "Matplotlib", "Seaborn", "Data Cleaning", "Data Preprocessing", "Exploratory Data Analysis", "Statistics", "Probability", "Machine Learning", "Supervised Learning", "Unsupervised Learning", "Model Evaluation", "Scikit-learn", "Data Visualization", "Practical Projects"]], ["Cloud and DevOps", "cloud|devops", ["Linux", "Shell Scripting", "Networking Basics", "Git", "GitHub", "Docker", "Containerization", "Kubernetes", "CI/CD", "Jenkins", "AWS Cloud Fundamentals", "Cloud Deployment", "Infrastructure Basics", "Monitoring", "DevOps Practices", "Practical Projects"]], ["Software Testing", "testing|tester|\\bqa\\b", ["Software Testing Fundamentals", "SDLC", "STLC", "Manual Testing", "Test Cases", "Test Scenarios", "Bug Reporting", "Test Documentation", "API Testing", "Postman", "SQL Basics", "Automation Testing Fundamentals", "JavaScript Basics", "Playwright", "Git and GitHub", "Practical Testing Projects"]], ["UI/UX Design", "\\bui\\b|\\bux\\b|figma|design", ["UI Design Fundamentals", "UX Design Fundamentals", "Design Principles", "Color Theory", "Typography", "Layout and Composition", "Wireframing", "Prototyping", "User Research", "User Personas", "User Journey Mapping", "Responsive Design", "Figma", "Design Systems", "Usability Testing", "Portfolio Projects"]], ["AI and Generative AI", "\\bai\\b(?! technology)|gen ?ai|generative|artificial intelligence", ["Python Fundamentals", "Artificial Intelligence Basics", "Machine Learning Fundamentals", "Deep Learning Basics", "Natural Language Processing", "Generative AI", "Large Language Models", "Prompt Engineering", "AI APIs", "Chatbot Development", "Retrieval-Augmented Generation (RAG)", "Vector Databases Fundamentals", "AI Application Development", "Practical AI Projects"]], ["SQL and Data Analytics", "\\bsql\\b|analytics|analyst|power ?bi|excel", ["SQL Fundamentals", "Database Concepts", "MySQL", "PostgreSQL", "SELECT Queries", "Filtering and Sorting", "Joins", "Subqueries", "Aggregate Functions", "Window Functions", "Data Cleaning", "Excel", "Power BI", "Data Visualization", "Dashboard Development", "Practical Analytics Projects"]]];

  // Hinglish: Roman-script Hindi words that show the visitor's language
  const HINDI = /\b(kya|hai|hain|kitni|kitna|kitne|kaise|kab|kahan|kaha|chahiye|batao|bataye|milega|milegi|mujhe|aap|karna|sikhna)\b/i;
  const HINGLISH = [
    [/guarant|pakk?[ai]/, "Hum guaranteed placement ka promise nahi karte. Resume, mock interview aur job referral mein madad milti hai."],
    [/fee|paisa|paise|price|cost/, "Har listed course ki fee ₹30,000 hai."],
    [/duration|time|mahine|hafte|lamb|din\b/, "Sabhi courses 12 weeks ke hain."],
    [/kahan|kaha|address|location/, "Hamara address: 2nd floor, Uttam Shanti Building, Dange Chowk Road, above HDFC Bank, opposite Sudama Pohe, Tathawade, Hinjawadi, Pimpri-Chinchwad, Maharashtra 411033"],
    [/placement|job|naukri/, "Resume building, mock interview, preparation aur job referral milta hai. Placement guaranteed nahi hai."],
    [/certificate/, "Haan, course completion certificate milta hai."],
    [/online|offline/, "Online aur offline dono batches available hain."],
    [/course|sikh/, "Courses: " + COURSES.map(c => c[0]).join(", ") + ". Har course 12 weeks, ₹30,000."]
  ];

  const namedCourse = q => COURSES.find(c => new RegExp(c[1], "i").test(q));

  function fromCourses(q) {
    const low = q.toLowerCase().replace(/million ai technology/g, "");
    if (/intern/.test(low) && /fee|price|cost|duration|long|weeks|kitn/.test(low))
      return "Internship fee and duration are not available here. Please contact a counsellor: +91 70383 15904";
    const course = namedCourse(low);
    if (HINDI.test(low)) {
      if (course && /syllabus|topic|sikh|kya/.test(low) && !/fee|duration|kitn|placement|job/.test(low))
        return course[0] + " mein yeh sikhaya jata hai: " + course[2].join(", ") + ".";
      const hit = HINGLISH.find(h => h[0].test(low));
      return hit ? hit[1] : "Is ki jankari ke liye counsellor se baat karein: +91 70383 15904";
    }
    // other topics are answered by the general list
    if (/placement|job|intern|certificat|online|offline|enquir|enrol|admission|apply|batch|timing/.test(low)) return null;
    if (course) {
      if (/fee|price|cost|duration|long|weeks/.test(low)) return course[0] + ": fee ₹30,000, duration 12 weeks.";
      return course[0] + "\n12 weeks · ₹30,000\n\nYou will learn:\n• " + course[2].join("\n• ");
    }
    // a single technology, e.g. "do you teach docker?"
    for (const tech of new Set(COURSES.flatMap(c => c[2]))) {
      const name = tech.toLowerCase().replace(".js", "");
      if ((" " + low.replace(/[^a-z0-9+ /-]/g, " ") + " ").includes(" " + name + " "))
        return tech + " is taught in: " + COURSES.filter(c => c[2].includes(tech)).map(c => c[0]).join(", ") + ".";
    }
    if (/syllabus|technologies|topics|curriculum/.test(low)) return "Which course? Type for example \"syllabus of Python\".\n" + COURSES.map(c => c[0]).join(", ");
    return null;
  }

  async function answer(question) {
    const direct = fromCourses(question);
    if (direct) return { a: direct };
    const entry = fromKnowledge(question);
    if (entry) return entry;
    const found = await fromWebsite(question);
    return { a: found || "Sorry, I don't have that detail with me. " + CONTACT };
  }

  if (typeof document === "undefined") { globalThis.botAnswer = async q => (await answer(q)).a; return; } // for testing

  // ===== 4. THE CHAT WINDOW =====
  // Copy the colour of the website's "Enroll Now" button, so the bot matches the design.
  const siteButton = [...document.querySelectorAll("a, button")].find(el => el.textContent.trim() === "Enroll Now");
  const look = siteButton && getComputedStyle(siteButton);
  const solid = look && look.backgroundColor !== "rgba(0, 0, 0, 0)";
  const gradient = look && look.backgroundImage !== "none";
  const colour = gradient ? look.backgroundImage : solid ? look.backgroundColor : "#1d4ed8";
  const textColour = gradient || solid ? look.color : "#fff";
  const font = getComputedStyle(document.body).fontFamily;
  const PHONE = "917038315904";

  const style = document.createElement("style");
  style.textContent = `
    #mt-box *,#mt-btn{box-sizing:border-box}
    #mt-btn,#mt-head,.mt-user,#mt-send,.mt-main{background:${colour};color:${textColour}}
    #mt-btn{position:fixed;right:20px;bottom:20px;z-index:99999;display:flex;align-items:center;gap:9px;border:0;border-radius:28px;padding:14px 20px;font:600 15px ${font};cursor:pointer;box-shadow:0 6px 18px rgba(15,23,42,.25)}
    #mt-box{position:fixed;right:20px;bottom:84px;z-index:99999;width:380px;max-width:calc(100vw - 32px);height:580px;max-height:calc(100vh - 104px);display:none;flex-direction:column;background:#fff;color:#1f2937;border:1px solid #e5e7eb;border-radius:16px;box-shadow:0 16px 48px rgba(15,23,42,.2);overflow:hidden;font:14px/1.5 ${font}}
    #mt-box.open{display:flex;animation:mt-up .2s ease-out}
    #mt-head{padding:14px 16px;display:flex;align-items:center;gap:11px}
    #mt-avatar{width:38px;height:38px;border-radius:50%;background:#fff;color:#1e293b;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px}
    #mt-title{flex:1;min-width:0;line-height:1.3}
    #mt-title b{display:block;font-size:15px}
    #mt-title small{opacity:.85;font-size:12px}
    #mt-head button{border:0;background:transparent;color:inherit;padding:6px;border-radius:8px;cursor:pointer;display:flex}
    #mt-head button:hover{background:rgba(255,255,255,.18)}
    #mt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}
    .mt-msg{padding:10px 14px;border-radius:16px;max-width:86%;white-space:pre-wrap;word-break:break-word;flex-shrink:0;animation:mt-up .18s}
    .mt-msg a{color:inherit;text-decoration:underline}
    .mt-bot{background:#fff;border:1px solid #e5e7eb;border-bottom-left-radius:5px;align-self:flex-start}
    .mt-user{border-bottom-right-radius:5px;align-self:flex-end}
    .mt-dots{color:#94a3b8;letter-spacing:3px;animation:mt-blink 1s infinite}
    .mt-choices{display:flex;flex-wrap:wrap;gap:6px}
    .mt-choices span{width:100%}
    .mt-choices button,#mt-quick button,#mt-quick a{border:1px solid #d7dde5;background:#fff;color:#334155;border-radius:18px;padding:6px 12px;cursor:pointer;font:13px ${font};text-decoration:none}
    .mt-choices button:hover,#mt-quick button:hover,#mt-quick a:hover{background:#f1f5f9;border-color:#94a3b8}
    #mt-quick{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-top:1px solid #e5e7eb}
    #mt-form{display:flex;align-items:center;gap:8px;padding:0 12px 10px;margin:0}
    #mt-input,.mt-lead input,.mt-lead select{border:1px solid #d7dde5;border-radius:22px;padding:10px 14px;background:#fff;color:#1f2937;font:14px ${font}}
    #mt-input{flex:1;min-width:0}
    #mt-send,#mt-mic{border:0;width:40px;height:40px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    #mt-mic{background:#f1f5f9;color:#475569}
    #mt-mic.on{background:#dc2626;color:#fff}
    .mt-main{border:0;border-radius:22px;padding:10px 14px;cursor:pointer;font:600 14px ${font}}
    .mt-lead{display:flex;flex-direction:column;gap:8px;margin:0;min-width:230px}
    #mt-note{text-align:center;color:#94a3b8;font-size:11px;padding:0 12px 8px}
    @keyframes mt-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes mt-blink{50%{opacity:.35}}
  `;
  document.head.appendChild(style);
  const icon = path => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const ICONS = {
    chat: icon('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    close: icon('<path d="M18 6 6 18M6 6l12 12"/>'),
    soundOff: icon('<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6"/>'),
    soundOn: icon('<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>'),
    mic: icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    send: icon('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>')
  };
  document.body.insertAdjacentHTML("beforeend", `
    <div id="mt-box" role="dialog" aria-label="Chat assistant">
      <div id="mt-head">
        <div id="mt-avatar">MT</div>
        <div id="mt-title"><b>Million AI Technology</b><small>Course help desk · Automated</small></div>
        <button type="button" id="mt-sound" title="Read answers aloud">${ICONS.soundOff}</button>
        <button type="button" id="mt-close" title="Close">${ICONS.close}</button>
      </div>
      <div id="mt-log" aria-live="polite"></div>
      <div id="mt-quick">
        <button type="button">Courses</button><button type="button">Fees</button>
        <button type="button">Suggest a course</button><button type="button">Placements</button>
        <button type="button">Enquiry</button>
        <a href="https://wa.me/${PHONE}" target="_blank" rel="noopener">WhatsApp</a>
        <a href="tel:+${PHONE}">Call</a>
      </div>
      <form id="mt-form">
        <button type="button" id="mt-mic" title="Speak your question">${ICONS.mic}</button>
        <input id="mt-input" maxlength="300" placeholder="Write your question" autocomplete="off">
        <button id="mt-send" type="submit" title="Send">${ICONS.send}</button>
      </form>
      <div id="mt-note">For admission details, please confirm with our counsellor.</div>
    </div>
    <button id="mt-btn" type="button">${ICONS.chat}<span>Ask us</span></button>
  `);

  const $ = id => document.getElementById(id);
  const scroll = () => { $("mt-log").scrollTop = $("mt-log").scrollHeight; };
  let speak = false;

  // Chat is remembered while the visitor moves between pages.
  let saved = [];
  try { saved = JSON.parse(sessionStorage.getItem("mt-chat")) || []; } catch (e) {}

  function add(role, content) {
    const div = document.createElement("div");
    div.className = "mt-msg mt-" + role;
    if (typeof content === "string") {
      // turns web addresses into clickable links
      content.split(/(https:\/\/\S+)/).forEach(part => {
        if (!part.startsWith("https://")) return div.append(part);
        const link = document.createElement("a");
        link.href = link.textContent = part;
        div.append(link);
      });
    } else div.append(content);
    $("mt-log").appendChild(div);
    scroll();
    return div;
  }
  function remember(role, text) {
    saved = [...saved, [role, text]].slice(-30);
    try { sessionStorage.setItem("mt-chat", JSON.stringify(saved)); } catch (e) {}
  }

  function showQuiz() {
    const picks = {
      "Building websites": "Try MERN Full Stack or Java Full Stack.",
      "Working with data": "Try Data Analytics with Generative AI, or SQL & Data Analytics.",
      "Artificial intelligence": "Try AI & Generative AI, or Data Science & Machine Learning.",
      "Finding mistakes": "Try Software Testing.",
      "Designing screens": "Try UI/UX Design.",
      "Servers and cloud": "Try Cloud & DevOps."
    };
    const box = document.createElement("div");
    box.className = "mt-choices";
    const title = document.createElement("span");
    title.textContent = "What do you enjoy most?";
    box.append(title);
    Object.keys(picks).forEach(label => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.onclick = () => { add("user", label); add("bot", picks[label]); remember("user", label); remember("bot", picks[label]); };
      box.append(b);
    });
    add("bot", box);
  }

  function showForm() {
    const form = document.createElement("form");
    form.className = "mt-lead";
    form.innerHTML = `
      <input name="n" placeholder="Your name" required>
      <select name="c">${COURSES.map(c => `<option>${c[0]}</option>`).join("")}</select>
      <button class="mt-main">Send on WhatsApp</button>`;
    form.onsubmit = e => {
      e.preventDefault();
      const msg = `Hello, I am ${form.n.value}. I want to know about the ${form.c.value} course.`;
      window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    };
    add("bot", form);
  }

  async function ask(text) {
    add("user", text);
    remember("user", text);
    const waiting = add("bot", "● ● ●");
    waiting.classList.add("mt-dots");
    const [reply] = await Promise.all([answer(text), new Promise(r => setTimeout(r, 500))]);
    waiting.remove();
    add("bot", reply.a);
    remember("bot", reply.a);
    if (reply.quiz) showQuiz();
    if (reply.form) showForm();
    if (speak && window.speechSynthesis) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(reply.a.replace(/https:\S+/g, "")));
    }
  }

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  add("bot", greet + ", and welcome! I can help you with courses, fees, internships and placements. What would you like to know?");
  saved.forEach(([role, text]) => add(role, text));

  const toggle = () => { $("mt-box").classList.toggle("open"); scroll(); };
  $("mt-btn").onclick = toggle;
  $("mt-close").onclick = toggle;
  $("mt-sound").onclick = () => {
    speak = !speak;
    $("mt-sound").innerHTML = speak ? ICONS.soundOn : ICONS.soundOff;
    if (!speak && window.speechSynthesis) speechSynthesis.cancel();
  };
  $("mt-quick").onclick = e => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); };
  $("mt-form").onsubmit = e => {
    e.preventDefault();
    const text = $("mt-input").value.trim();
    $("mt-input").value = "";
    if (text) ask(text);
  };

  // Voice input (works in browsers such as Chrome and Edge)
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) $("mt-mic").remove();
  else {
    const mic = new Speech();
    mic.lang = "en-IN";
    mic.onresult = e => ask(e.results[0][0].transcript);
    mic.onend = () => $("mt-mic").classList.remove("on");
    $("mt-mic").onclick = () => { try { mic.start(); $("mt-mic").classList.add("on"); } catch (e) {} };
  }
})();
