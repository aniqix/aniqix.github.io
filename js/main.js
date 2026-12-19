// ===== Shared bits (also used by article.html) =====
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

// ===== Background: drifting "circuit" nodes =====
(function background() {
  const canvas = document.getElementById("bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, nodes = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    const count = Math.min(70, Math.floor((w * h) / 22000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
    }));
  }
  addEventListener("resize", resize);
  addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
    }
    // links drawn as right-angle "traces" like a PCB
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(0,255,156,${0.12 * (1 - d / 140)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      const near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < 120;
      ctx.fillStyle = near ? "rgba(0,255,156,0.9)" : "rgba(0,255,156,0.35)";
      ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  draw();
})();

// ===== Everything below is for the home page only =====
if (document.getElementById("home")) {
  // Typed roles
  const roles = ["EEE student @ University of Dhaka", "aspiring software developer", "game dev with Godot", "tutor & note-taker", "learning in public"];
  const typed = document.getElementById("typed");
  if (reduceMotion) typed.textContent = roles[0];
  else {
    let r = 0, c = 0, deleting = false;
    (function tick() {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      if (!deleting && c === word.length) { deleting = true; return setTimeout(tick, 1600); }
      if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; }
      c += deleting ? -1 : 1;
      setTimeout(tick, deleting ? 35 : 70);
    })();
  }

  // Scroll reveal + active nav link
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        document.querySelectorAll(".nav__links a").forEach(a =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // Card tilt on hover
  if (!reduceMotion) {
    document.querySelectorAll(".tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  // Posts list
  let posts = [];
  const postsEl = document.getElementById("posts");
  fetch("posts/posts.json")
    .then(r => r.json())
    .then(list => {
      posts = list.sort((a, b) => b.date.localeCompare(a.date));
      postsEl.innerHTML = posts.length ? "" : '<p class="muted">No posts yet. Soon.</p>';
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
    .catch(() => { postsEl.innerHTML = '<p class="muted">Couldn\'t load posts. (Opening the file directly? Run serve.ps1 instead.)</p>'; });

  // ===== Interactive terminal =====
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
    projects: () => { go("work"); return "• Lal Bus: DU student bus finder (live)\n• Setly: workout tracker app\n• Srabon Syndicate: 2D platformer in Godot (team of 5)\n• EEE 59 Routine: class routine (live)\n• Budget Planner: monthly budget tool (live)\n• Pomodoro Timer: web focus timer"; },
    journey: () => { go("journey"); return "SSC 5.00 (2022) → HSC 5.00 (2024) → EEE @ DU (2025) → learning in public (now)"; },
    posts: () => { go("explore"); return posts.length ? posts.map(p => `${p.date}  ${p.title}`).join("\n") : "no posts loaded"; },
    ls: () => commands.posts(),
    contact: () => { go("connect"); return "email: anikdas.eee59@gmail.com\ngithub: github.com/aniqix"; },
    github: () => { window.open("https://github.com/aniqix", "_blank", "noopener"); return "opening github.com/aniqix …"; },
    date: () => new Date().toString(),
    sudo: () => "nice try. permission denied 😄",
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
  const boot = ["booting anik.os v1.0 …", "loading modules: eee, code, games, notes ✓", 'welcome! type "help" to see what you can do.'];
  boot.forEach((l, i) => setTimeout(() => print(l), reduceMotion ? 0 : 400 * (i + 1)));
}
