// ===== Shared bits (also used by article.html) =====
document.querySelectorAll("#year").forEach(el => (el.textContent = new Date().getFullYear()));

// Mobile nav toggle
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", e => { if (e.target.tagName === "A") links.classList.remove("open"); });
}

// ===== Background: a faint, still circuit trace =====
(function background() {
  const canvas = document.getElementById("bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Seeded random, so the pattern is the same on every visit
  let seed;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const w = innerWidth, h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    seed = 7;
    const count = Math.min(60, Math.floor((w * h) / 26000));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.round((rand() * w) / 8) * 8,
      y: Math.round((rand() * h) / 8) * 8,
    }));

    // Right-angle traces, like a PCB
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(238,240,245,0.035)";
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 150) {
          ctx.beginPath();
          ctx.moveTo(a.x + 0.5, a.y + 0.5);
          ctx.lineTo(b.x + 0.5, a.y + 0.5);
          ctx.lineTo(b.x + 0.5, b.y + 0.5);
          ctx.stroke();
        }
      }
    }
    // Solder pads
    ctx.fillStyle = "rgba(95,217,154,0.14)";
    for (const n of nodes) ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
  }

  let t;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(draw, 150); });
  draw();
})();

// ===== Everything below is for the home page only =====
if (document.getElementById("home")) {
  // Active nav link
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll(".nav__links a").forEach(a =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".section").forEach(el => io.observe(el));

  // Posts list
  let posts = [];
  const postsEl = document.getElementById("posts");
  fetch("posts/posts.json")
    .then(r => r.json())
    .then(list => {
      posts = list.sort((a, b) => b.date.localeCompare(a.date));
      postsEl.innerHTML = posts.length ? "" : '<p class="muted">No notes yet</p>';
      for (const p of posts) {
        const a = document.createElement("a");
        a.className = "post";
        a.href = `article.html?post=${encodeURIComponent(p.slug)}`;
        a.innerHTML = `<time></time><div><h3></h3><p></p></div>`;
        a.querySelector("time").textContent = p.date;
        a.querySelector("h3").textContent = p.title;
        a.querySelector("p").textContent = p.summary || "";
        postsEl.appendChild(a);
      }
    })
    .catch(() => { postsEl.innerHTML = '<p class="muted">Couldn\'t load notes. Opening the file directly? Run serve.ps1 instead.</p>'; });

  // ===== Interactive terminal =====
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const out = document.getElementById("termOut");
  const form = document.getElementById("termForm");
  const input = document.getElementById("termIn");
  const history = []; let hIdx = 0;

  const print = (text, cls = "out") => {
    const div = document.createElement("div");
    div.className = "line " + cls;
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  };
  const go = id => { document.getElementById(id).scrollIntoView(); return `→ jumping to ./${id}`; };

  const commands = {
    help: () => [
      "available commands:",
      "  whoami     who is this guy",
      "  about      short intro",
      "  skills     what I work with",
      "  projects   things I've built",
      "  journey    milestones so far",
      "  posts      latest notes",
      "  contact    how to reach me",
      "  github     open my GitHub",
      "  clear      clear the screen",
    ].join("\n"),
    whoami: () => "Anik Das: EEE student at the University of Dhaka (59th batch), Dhaka, Bangladesh.",
    about: () => { go("about"); return "I study EEE, build games and web tools, teach, and write down what I learn."; },
    skills: () => "C · Python · HTML · GDScript · Git · Godot · PSpice · LaTeX (learning) · Canva · Photoshop",
    projects: () => { go("work"); return "• Srabon Syndicate: 2D platformer in Godot (team of 5)\n• Pomodoro Timer: web focus timer"; },
    journey: () => { go("journey"); return "SSC 5.00 (2022) → HSC 5.00 (2024) → EEE @ DU (2025) → learning in public (now)"; },
    posts: () => { go("explore"); return posts.length ? posts.map(p => `${p.date}  ${p.title}`).join("\n") : "no posts loaded"; },
    ls: () => commands.posts(),
    contact: () => { go("connect"); return "email: anikdas.eee59@gmail.com\ngithub: github.com/aniqix"; },
    github: () => { window.open("https://github.com/aniqix", "_blank", "noopener"); return "opening github.com/aniqix …"; },
    date: () => new Date().toString(),
    sudo: () => "nice try. permission denied",
    clear: () => { out.innerHTML = ""; return null; },
  };

  form.addEventListener("submit", e => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    history.push(raw); hIdx = history.length;
    print("guest@anik:~$ " + raw, "cmd");
    const fn = commands[raw.split(/\s+/)[0].toLowerCase()];
    if (!fn) return print(`command not found: ${raw}. type "help"`, "err");
    const res = fn();
    if (res) print(res);
  });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
  });
  document.getElementById("terminal").addEventListener("click", () => input.focus({ preventScroll: true }));

  // Boot sequence
  const boot = ["booting anik.os v1.0 …", "loading modules: eee, code, games, notes … ok", 'type "help" to see what you can do'];
  boot.forEach((l, i) => setTimeout(() => print(l), reduceMotion ? 0 : 300 * (i + 1)));
}
