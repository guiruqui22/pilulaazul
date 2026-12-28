const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const skipMotion = () => reduced.matches || store.motion === "off";
function highScore(k) {
  const best = Number(store["record" + k] || 0);
  return best
    ? t("Recorde", "Best") + " · " + best.toLocaleString(locale()) + " pts"
    : "";
}
function home() {
  const entries = [
    [
      t("Comunicação pelo olhar", "Communicating through gaze"),
      t(
        "No VISUS, estou trabalhando em uma forma de escrever e falar usando o olhar. A família pode cadastrar frases e ajustar o tempo de seleção. O processamento acontece no próprio computador.",
        "With VISUS, I’m exploring how to write and speak using eye movements. Families can add phrases and set the selection time. Processing stays on the device.",
      ),
    ],
    [
      t(
        "Um mapa, vários países e um pouco de caos",
        "One map, many countries and a little chaos",
      ),
      t(
        "Transformei o mapa-múndi em um tabuleiro de estratégia. Dá para escolher um país, investir em comércio, fortalecer as tropas e jogar com amigos no navegador.",
        "I turned the world map into a strategy board. Choose a country, invest in trade, build an army and play with friends in the browser.",
      ),
    ],
    [
      t("Trabalho em equipe na Web I", "A team project for Web I"),
      t(
        "Nesse trabalho em trio, cuidei do HTML. A gente praticou a estrutura das páginas e a separação entre conteúdo e estilo.",
        "In this three-person project I took care of the HTML. We practiced structuring pages and keeping content and styles separate.",
      ),
    ],
    [
      t("Da calçada aos palcos", "From the sidewalk to the stage"),
      t(
        "Você começa tocando violão na rua, monta uma equipe e lança músicas. O jogo já funciona e o próprio navegador gera a trilha e os efeitos.",
        "Start playing guitar in the street, hire musicians and release songs. The game works already, with audio generated right in the browser.",
      ),
    ],
  ];
  const anchors = [
    ["intro", 1, t("Início", "Home")],
    ["blog", apps.blog[0], title("blog")],
    ["log", 2, title("projects")],
    ["arcade", 14, t("Jogos", "Games")],
    ["extras", 5, t("Mais", "More")],
  ];
  return `<div class="brand" id="intro"><button data-go="about" aria-label="pilulaazul">${wordmark()}</button></div>
 <nav class="navigator glass">${anchors.map(([id, i, label]) => `<button ${id === "blog" ? "data-go" : "data-scroll"}="${id}">${art(i)}${label}</button>`).join("")}<button data-do="lang" aria-label="${t("Switch to English", "Mudar para português")}" title="${t("English", "Português")}">${en ? "EN" : "PT"} ${mark("down", 12)}</button><div id="read"></div></nav>
 <section class="sheet glass reveal profileWindow">
 <div class="cap">${art(3)}${t("Meu perfil", "My profile")}<div class="buttons"><button class="profileHelp" data-do="clippy" aria-controls="buddy" title="Clippy" aria-label="${t("Ajuda do Clippy","Clippy help")}">?</button><button data-do="min" aria-label="${t("Minimizar", "Minimize")}">━</button><button data-do="close" aria-label="${t("Fechar", "Close")}">×</button></div></div>
 <div class="intro paper">
 <div class="portraitbox"><button data-go="about" class="face" aria-label="${title("about")}">${art("felipe")}<i></i></button></div>
 <div class="introText"><h1>Felipe <small>@guiruqui2</small></h1>
 <strong>${t("Desenvolvedor Front-end Júnior", "Junior Front-End Developer")}</strong>
 <p>${t("Estou no ensino médio e programo há um ano. Adoro C++, estudo Python e quero me tornar dev full stack.", "I’m in high school and I’ve been coding for a year. I love C++, I’m learning Python and I want to become a full-stack developer.")}</p>
 <em>“${quote}”</em></div><i class="globeLight" aria-hidden="true"></i></div>
 <div class="foot">${["social", "github", "contact", "about"].map((k) => launch(k)).join("")}</div></section>
 <section class="sheet glass" id="log"><div class="cap">${art(2)}${t("Diário de projetos", "Project journal")}<button data-go="projects">${t("Abrir pasta", "Open folder")} <span class="external"></span></button></div>
 <div class="paper"><div class="journalBar"><span>${art(9)}${t("Postado por Felipe", "Posted by Felipe")}</span><button data-go="book">${art(13)}${t("Deixar recado", "Leave a message")}</button></div>${projects
   .map(
     ([name, p, u, d, eng, stack, url], i) => `<article class="story reveal">
 <div class="print">${cover(i)}</div>
 <div class="copy"><div class="meta"><b>${name}</b><span class="pin pin${i}"></span>${t(p, u)}</div>
 <h2>${entries[i][0]}</h2><p>${entries[i][1]}</p>
 ${!i ? `<small>${t("Versão beta, sem validação clínica.", "Beta version, not clinically validated.")}</small>` : ""}
 <details><summary>${t("Tecnologias", "Technologies")}</summary><small>${stack}</small></details>
 ${url ? link(url, t(i === 2 ? "Ver código" : "Visitar projeto", i === 2 ? "View code" : "Visit project") + ' <span class="external"></span>', "more") : ""}</div></article>`,
   )
   .join("")}</div></section>
 <section class="sheet glass reveal" id="arcade"><div class="cap">${art("pad")}${t("Sala de jogos", "Arcade")}<button data-go="awards">${title("awards")} <span class="scoreCount">${earned.size}/${ids.length}</span></button></div>
 <div class="arcade paper">${["game", "breaker"].map((k, i) => `<button data-go="${k}" class="cabinet"><img class="gameArt" alt="" src="assets/${i ? "bricks" : "orbs"}.svg"><b>${title(k)}</b><small data-best="${k}">${highScore(k)}</small><span>${t("Jogar", "Play")}</span></button>`).join("")}</div></section>
 <section class="sheet glass reveal" id="extras"><div class="cap">${art(1)}${t("Meu cantinho", "My corner")}<button data-go="settings">${title("settings")} ${art(7)}</button></div>
 <div class="paper links">${["cert", "skills", "wish", "setup", "fish", "book"]
   .map((k, i) => {
     const notes = [
       t("7 cursos · 190 h", "7 courses · 190 h"),
       "C++ · React · Firebase",
       t("Mangás e jogos", "Manga & games"),
       "ASUS K46CA",
       t("Alimente os peixes", "Feed the fish"),
       t("Deixe um recado", "Leave a message"),
     ];
     return `<button data-go="${k}">${art(apps[k][0])}<span>${title(k)}<small>${notes[i]}</small></span>${mark("next", 17)}</button>`;
   })
   .join("")}</div>
 <div class="foot"><span class="hitCounter">${counterDigits()}</span><button data-scroll="intro">↑ ${t("Voltar ao topo", "Back to top")}</button></div></section>`;
}
const revealObserver = new IntersectionObserver(
  (items) =>
    items.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add("seen");
        revealObserver.unobserve(target);
      }
    }),
  { threshold: 0.06 },
);
function watchBlog() {
  revealObserver.disconnect();
  all(".reveal").forEach((el) => revealObserver.observe(el));
  scrollState();
}
let lastJump = null;
function scrollState() {
  if (!$("#read")) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#read").style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  let current = "intro";
  for (const key of ["log", "arcade", "extras"])
    if ($("#" + key).getBoundingClientRect().top < innerHeight * 0.45)
      current = key;
  if (max > 0 && scrollY >= max - 2)
    current = lastJump === "arcade" ? "arcade" : "extras";
  if (
    lastJump === "arcade" &&
    Math.abs($("#arcade").getBoundingClientRect().top - 78) < 4
  )
    current = "arcade";
  all(".navigator button").forEach((b) => {
    const on = b.dataset.scroll === current;
    if (b.classList.contains("on") !== on) {
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    }
  });
}
window.addEventListener("scroll", scrollState, { passive: true });
for (const name of ["wheel", "touchmove", "keydown"])
  window.addEventListener(
    name,
    () => {
      lastJump = null;
    },
    { passive: true },
  );
function focusJournal() {
  const journal = $("#home");
  if (!journal) return;
  if (inPortal) leavePortal();
  for (const other of all("#windows>.win:not(#music,[hidden])")) {
    other.classList.remove("focus");
    other.hidden = true;
  }
  front(journal);
  tasks();
}
function jump(key) {
  focusJournal();
  lastJump = key;
  scrollState();
  const el = $("#" + key);
  if (el)
    scrollTo({
      top: key === "intro" ? 0 : el.getBoundingClientRect().top + scrollY - 78,
      behavior: skipMotion() ? "instant" : "smooth",
    });
}
function dust(x, y, count = 11) {
  if (skipMotion()) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.28,
      r = 20 + Math.random() * 60;
    const drop = document.createElement("i");
    drop.className = "droplet";
    drop.style.left = x + "px";
    drop.style.top = y + "px";
    document.body.append(drop);
    drop.animate(
      [
        { transform: "translate(-50%,-50%) scale(.3)" },
        {
          transform: `translate(${r * Math.cos(a)}px,${r * Math.sin(a)}px) scale(1)`,
          offset: 0.52,
        },
        {
          transform: `translate(${r * 1.4 * Math.cos(a)}px,${r * 1.4 * Math.sin(a) + 35}px) scale(.12)`,
          opacity: 0,
        },
      ],
      { duration: 390 + Math.random() * 300, easing: "ease-out" },
    ).onfinish = () => drop.remove();
  }
}
function glint(w) {
  if (skipMotion() || w.id === "home") return;
  const target = w.querySelector(".inside");
  target.animate(
    [{ filter: "brightness(1.45)" }, { filter: "brightness(1)" }],
    320,
  );
}
function swoop(w, reverse = false) {
  if (skipMotion() || w.id === "home" || !w.isConnected) return;
  const btn = $('[data-task="' + w.id + '"]');
  if (!btn) return;
  const a = w.getBoundingClientRect(),
    b = btn.getBoundingClientRect();
  w.animate(
    [
      { transform: "none", opacity: 1 },
      {
        transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top - a.height / 2}px) scale(.13,.04)`,
        opacity: 0.15,
      },
    ],
    {
      duration: 260,
      easing: "cubic-bezier(.24,.71,.33,1)",
      direction: reverse ? "reverse" : "normal",
    },
  );
}
