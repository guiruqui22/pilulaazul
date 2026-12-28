// Small inline marks keep the controls readable even without a symbol font.
function mark(name, size = 18) {
  const marks = {
    search: '<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    prev: '<path d="m15 5-7 7 7 7"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    expand: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    off: '<path d="M12 2v10M7 5a9 9 0 1 0 10 0"/>',
    queue:
      '<path d="M3 6h18M3 12h13M3 18h9"/><path d="M16 15l5 3-5 3Z" fill="currentColor"/>',
    zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    shuffle:
      '<path d="M3 6h2c6 0 7 12 13 12h3l-3 3m0-6 3 3M3 18h2q2 0 5-4m4-5q2-3 4-3h3l-3-3m0 6 3-3"/>',
    repeat:
      '<path d="M4 11V9q0-4 4-4h11l-3-3m0 6 3-3m1 8v2q0 4-4 4H5l3-3m0 6-3-3"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/>',
    external: '<path d="M13 4h7v7m0-7L9 15m1-10H4v15h15v-6"/>',
    check: '<path d="m5 12 5 5L20 6"/>',
  };
  return `<svg class="mark" aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`;
}
const networks = [
  '<rect x="4" y="4" width="24" height="24" rx="7"/><circle cx="16" cy="16" r="6"/><circle cx="23" cy="9" r="1" fill="white"/>',
  '<path d="M17 5v16a5.5 5.5 0 1 1-5.5-5.5m5.5-11q2 8 9 8" stroke-width="4"/>',
  '<g fill="white" stroke="none"><path d="M16 2a14 14 0 0 0-4.5 27v-3.8c-4.2.8-5.2-2-5.7-2.8-.7-1-1.6-1.5-1.5-1.8s2-.5 3 1c.9 1.4 2.6 2.2 4.2 1.2.3-1 .7-1.5 1.2-2-4.7-.5-7.1-2.7-7.1-7.3q0-2.7 2.1-4.2-.6-2 .2-4.1 1.8-.2 4.8 1.7 3.4-.9 6.8 0 2.6-1.8 4.7-1.7.9 2 .3 4 2.1 1.9 2.1 4.3c0 4.5-2.5 6.8-7 7.3 1.2 1 1.4 1.8 1.4 3.3v4.7A14 14 0 0 0 16 2Z"/></g>',
  '<circle cx="16" cy="16" r="13" fill="white" stroke="none"/><g stroke="#13975a"><path d="M7 12q10-3.6 18 1.2M8 16q8-3 15 1.2M9 20q7-2 12 1.2"/></g>',
  '<rect x="2" y="6" width="28" height="20" rx="6" fill="white" stroke="none"/><path d="M13 11v10l9-5Z" fill="#da2424" stroke="none"/>',
  '<path d="M5 5h6l16 22h-6zM26 5l-8 9m-5 5-8 8"/>',
  '<circle cx="21" cy="10" r="7"/><circle cx="21" cy="10" r="3"/><circle cx="11" cy="22" r="5"/><path d="m2 17 10 5m-2-5 5-10m1 15 10-7"/>',
  '<rect x="3" y="7" width="26" height="19" rx="2"/><path d="m4 9 12 9L28 9"/>',
];
function socialList() {
  return `<div class="appHead">${art(3)}<div><h2>${t("Meus contatos", "My contacts")}</h2><small>Felipe · @guiruqui2</small></div></div><div class="grid contacts">${socials.map(([n, h, url, color], i) => link(url, `<em style="--badge:${color}"><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round">${networks[i]}</svg></em><span>${n}<small>${h}</small></span>${mark("external", 14)}`, "buddy")).join("")}</div>`;
}
function wishList() {
  const lists = [
    [
      t("Mangás", "Manga"),
      [
        "Boa Noite Punpun · Vol. 6",
        "Boa Noite Punpun · Vol. 7",
        "Aku no Hana · Vol. 1",
        "A Garota à Beira-Mar",
        "Chainsaw Man · Vol. 1",
      ],
    ],
    [t("Jogos", "Games"), ["South Park: The Fractured But Whole"]],
  ];
  return `<div class="appHead">${art(5)}<div><h2>${t("Minha lista de desejos", "My wish list")}</h2><small>${t("Toque em um item para falar comigo por e-mail.", "Choose an item to email me about it.")}</small></div></div>
 ${lists.map(([label, items]) => `<h3>${label}</h3>${items.map((i) => link("mailto:" + email + "?subject=" + encodeURIComponent("Wishlist • " + i), esc(i) + mark("next", 16), "wishRow")).join("")}`).join("")}
 <article class="goal">${art(0)}<div><h3>${t("Melhorar meu PC", "Upgrade my PC")}</h3><small>ASUS K46CA · ${t("Em planejamento", "Planning")}</small><progress value="0" max="100" aria-label="PC"></progress></div></article>`;
}
function skillFile(name) {
  const [ext, ink] = {
    HTML: ["HTM", "#bc4b12"],
    CSS: ["CSS", "#2563b8"],
    JavaScript: ["JS", "#a26900"],
    TypeScript: ["TS", "#116db3"],
    TSX: ["TSX", "#1a91ba"],
    React: ["JSX", "#067c9d"],
    "Tailwind CSS": ["TW", "#0d8097"],
    "C++": ["C++", "#18569c"],
    Python: ["PY", "#277aa4"],
    "Node.js": ["JS", "#478211"],
    Firebase: ["FB", "#bd5803"],
    PostgreSQL: ["SQL", "#33548d"],
    Linux: ["OS", "#293844"],
    Bash: ["SH", "#294733"],
    Git: ["GIT", "#b34210"],
    Figma: ["FIG", "#6b4fb3"],
  }[name];
  return `<span><i aria-hidden="true" style="--ink:${ink}" data-ext="${ext}"></i>${name}</span>`;
}
function skillList() {
  const groups = [
    [
      t("Interface", "Interface"),
      [
        "HTML",
        "CSS",
        "JavaScript",
        "TypeScript",
        "TSX",
        "React",
        "Tailwind CSS",
      ],
    ],
    [
      t("Linguagens e serviços", "Languages & services"),
      ["C++", "Python", "Node.js", "Firebase", "PostgreSQL"],
    ],
    [t("Ferramentas", "Tools"), ["Linux", "Bash", "Git", "Figma"]],
  ];
  return `<div class="appHead">${art(7)}<div><h2>${title("skills")}</h2><small>${t("Minha linguagem favorita é C++. Estou aprendendo Python.", "C++ is my favorite language. I’m learning Python.")}</small></div></div>${groups.map(([title, items]) => `<h3>${title}</h3><div class="skillGroup">${items.map(skillFile).join("")}</div>`).join("")}<article>${launch("setup", "btn")}${launch("projects", "btn")}</article>`;
}
function bookPage() {
  return `<div class="appHead">${art(9)}<div><h2>${title("book")}</h2><small class="stats">${visitors()}</small></div></div>
 <form id="guest">
 <label>${t("Apelido", "Nickname")}<input name="name" required maxlength="32" autocomplete="nickname"></label>
 <label>${t("Mensagem pública", "Public message")}<textarea name="message" rows="3" required maxlength="240" placeholder="${t("Deixe um recado para o Felipe…", "Leave Felipe a note…")}"></textarea></label>
 <div class="guestActions"><button class="btn">${t("Assinar", "Sign")}</button><span role="status"></span><small>0 / 240</small></div>
 </form><div class="posts">${messages()}</div>`;
}
function menuMarkup() {
  const main = [
    "home",
    "projects",
    "social",
    "github",
    "music",
    "book",
    "awards",
    "pad",
    "game",
    "breaker",
    "fish",
  ];
  const side = [
    "about",
    "contact",
    "skills",
    "cert",
    "wish",
    "setup",
    "settings",
    "terminal",
    "notes",
    "calc",
    "calendar",
    "bin",
  ];
  const search = t("Pesquisar no menu", "Search menu");
  return `<div class="menuhead">${art("felipe")} Felipe <small class="stats">${visitors()}</small></div>
 <div class="menuitems"><div>${main.map((k) => launch(k)).join("")}</div><div>${side.map((k) => launch(k)).join("")}</div></div>
 <div class="menuBottom"><label>${mark("search", 16)}<input id="findApp" type="search" spellcheck="false" placeholder="${search}" aria-label="${search}"></label>
 <div class="menubar">${[
   ["fullscreen", "expand", t("Tela cheia", "Full screen")],
   ["lock", "lock", t("Bloquear", "Lock")],
   ["off", "off", t("Desligar", "Shut down")],
 ]
   .map(
     ([k, i, n]) =>
       `<button data-do="${k}" title="${n}" aria-label="${n}">${mark(i, 17)}</button>`,
   )
   .join("")}</div></div>
 <div id="emptyMenu" hidden>${t("Nenhum atalho encontrado.", "No shortcuts found.")}</div>`;
}
function filterMenu() {
  const normalize = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const term = normalize($("#findApp").value.trim());
  const allApps = all(".menuitems button");
  for (const b of allApps)
    b.hidden = !normalize(apps[b.dataset.go].slice(1, 3).join(" ")).includes(
      term,
    );
  for (const group of all(".menuitems > div"))
    group.hidden = !group.querySelector("button:not([hidden])");
  $(".menuitems").classList.toggle(
    "single",
    all(".menuitems > div:not([hidden])").length === 1,
  );
  const first = allApps.find((b) => !b.hidden);
  $("#emptyMenu").hidden = !!first;
  allApps.forEach((b) => b.classList.toggle("match", b === first && !!term));
}
document.addEventListener("input", (e) => {
  if (e.target.id === "findApp") filterMenu();
  if (e.target.closest("#guest")) {
    $("#guest small").textContent =
      $("#guest textarea").value.length + " / 240";
    $("#guest span").textContent = "";
  }
});
document.addEventListener("keydown", (e) => {
  if (e.target.id === "findApp" && e.key === "Enter") {
    e.preventDefault();
    $(".menuitems button:not([hidden])")?.click();
  }
});
function resetMenu() {
  $("#findApp").value = "";
  filterMenu();
  menu.scrollTop = 0;
  $(".menuitems").scrollTop = 0;
}
// Shuffle uses every track once per cycle. Previous retraces the user's path.
const listening = [],
  upcoming = [];
function advance(step) {
  if (store.shuffle !== "yes") {
    let next = track;
    do next = (next + step + songs.length) % songs.length;
    while (!available.has(next));
    return playTrack(next);
  }
  if (step < 0) {
    if (listening.length) {
      upcoming.push(track);
      playTrack(listening.pop());
    } else audio.currentTime = 0;
    return;
  }
  if (!upcoming.length) {
    songs.forEach((_, i) => {
      if (i !== track && available.has(i)) upcoming.push(i);
    });
    for (let i = upcoming.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [upcoming[i], upcoming[j]] = [upcoming[j], upcoming[i]];
    }
  }
  listening.push(track);
  if (listening.length > 50) listening.shift();
  playTrack(upcoming.pop());
}
function soundMode(mode, button) {
  store[mode] = store[mode] === "yes" ? "no" : "yes";
  button.setAttribute("aria-pressed", store[mode] === "yes");
  if (mode === "shuffle") listening.length = upcoming.length = 0;
}
function mediaInfo() {
  if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined")
    return;
  const [, title, artist] = songs[track];
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist,
    album: "pilulaazul",
    artwork: [{ src: "assets/i11.webp", sizes: "140x140", type: "image/webp" }],
  });
}
if ("mediaSession" in navigator) {
  for (const [action, handler] of Object.entries({
    previoustrack: () => advance(-1),
    nexttrack: () => advance(1),
    play: () => attempt(),
    pause: () => { cancelPlayback(); audio.pause(); },
    seekto: (e) => {
      audio.currentTime = e.seekTime;
    },
  })) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {}
  }
}
function updateTrackSize() {
  const el = $(".track b");
  if (!el || !el.clientWidth) return;
  const diff = el.querySelector("span").offsetWidth - el.clientWidth;
  el.style.setProperty("--shift", -diff + "px");
  el.classList.toggle("scrolltitle", diff > 2);
}
function adjustPlayer() {
  const w = $("#music");
  if (!w || w.hidden) return;
  if (!mobile()) pos(w, w.offsetLeft, w.offsetTop);
  updateTrackSize();
}
function setMuted(muted) {
  store.mute = audio.muted = muted;
  all('[data-do="mute"]').forEach((v) => {
    v.innerHTML = speaker();
    v.setAttribute("aria-pressed", muted);
    v.title = muted
      ? t("Ativar música", "Unmute")
      : t("Silenciar música", "Mute");
  });
}
function beginPlayback() {
  if (audio.muted) setMuted(false);
  if (!audio.volume) {
    audio.volume = Number((store.volume = 0.28));
    if ($("#level")) $("#level").value = audio.volume;
  }
  attempt({ reload: blocked && playbackFailure !== "gesture" });
}

// Keep Start search above the on-screen keyboard without moving the desktop.
function measureKeyboard() {
  const screen = window.visualViewport;
  if (!screen || screen.scale !== 1) return;
  menu.style.setProperty("--visible-height", screen.height + "px");
  menu.style.setProperty(
    "--keyboard",
    Math.max(0, innerHeight - screen.height - screen.offsetTop) + "px",
  );
}
window.visualViewport?.addEventListener("resize", measureKeyboard);
window.visualViewport?.addEventListener("scroll", measureKeyboard);
document.addEventListener("focusin", (e) => {
  if (e.target.id === "findApp") measureKeyboard();
});
