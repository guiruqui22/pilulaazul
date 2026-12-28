const audio = $("#audio");
// Keep the original local files; version the URL to clear stale mobile media caches.
function songSource(index = track, retry = false) {
  const path = "assets/" + songs[index][0] + ".mp3?v=8-audio-20261228";
  return retry ? path + "&retry=" + Date.now() : path;
}
// Extra files may be present in the static site but absent from a local export.
// Keep the same queue indexes in both copies, even in shuffle mode.
const available = new Set([0, 1, 2, 3]);
async function loadQueue() {
  const results = await Promise.all(
    songs.slice(4).map(async ([id], i) => {
      try {
        const r = await fetch("assets/" + id + ".mp3", { method: "HEAD" });
        return r.ok && !r.headers.get("content-type")?.includes("text/html")
          ? i + 4
          : -1;
      } catch {
        return -1;
      }
    }),
  );
  for (const i of results) if (i >= 0) available.add(i);
  if (!available.has(track)) {
    track = 0;
    audio.src = songSource();
    mediaInfo();
    if (started && !audio.muted) attempt();
  }
  if ($("#music")) {
    refresh("music");
    adjustPlayer();
  }
}
function queueRow([id, name, artist, duration], i) {
  const disabled = !available.has(i);
  const note = disabled ? t("MP3 ausente", "MP3 missing") : time(duration);
  return `<button data-song="${i}" ${disabled ? "disabled" : ""} class="${i === track ? "current" : ""}"><span>${String(i + 1).padStart(2, "0")}</span><span>${name}<small>${artist}</small></span><time>${note}</time></button>`;
}
let track = songs[Number(store.track)] ? Number(store.track) : 0,
  audioCtx,
  calendarDate = new Date(),
  stats = {};
let repos = ["dominiomundial", "Projeto-DW-I-", "visus"].map((name, i) => ({
    name,
    language: i === 1 ? "CSS" : "HTML",
  })),
  synced = false;
const ident = (store.visitor ||=
  Date.now() + "-" + Math.random().toString(36).slice(2));
let bookClient;
async function api(action = "check", fields = {}) {
  try {
    bookClient ||= import("./firebase-book.js")
      .then((m) => m.connectBook(store))
      .catch((error) => {
        bookClient = undefined;
        throw error;
      });
    stats = await (await bookClient).request(action, ident, fields);
    renderBook();
  } catch (error) {
    if (action === "check") {
      stats = { ...stats, unavailable: true };
      renderBook();
    }
    throw error;
  }
}
function renderBook() {
  for (const e of all(".stats")) e.textContent = visitors();
  for (const e of all(".hitCounter")) e.innerHTML = counterDigits();
  for (const e of all(".posts")) {
    const key =
      locale() +
      ":" +
      Boolean(stats.unavailable) +
      ":" +
      (stats.posts || []).map((p) => p.key || p.now).join(",");
    if (e.dataset.key !== key) {
      e.innerHTML = messages();
      e.dataset.key = key;
    }
  }
}
const visitors = () =>
  [
    Number.isFinite(stats.online) ? stats.online + " online" : "",
    Number.isFinite(stats.visits)
      ? stats.visits + " " + t("visitas", "visits")
      : "",
  ]
    .filter(Boolean)
    .join("  ·  ");
const counterDigits = () =>
  Number.isSafeInteger(stats.visits)
    ? `<span>${t("Visitas", "Visits")}</span> <b>${String(stats.visits)
        .padStart(6, "0")
        .split("")
        .map((d) => `<i>${esc(d)}</i>`)
        .join("")}</b>`
    : "";
const messages = () =>
  !stats.posts?.length
    ? `<p class="bookEmpty">${
        stats.unavailable
          ? t(
              "Livro de visitas temporariamente indisponível.",
              "Guestbook temporarily unavailable.",
            )
          : t(
              "O livro está em branco. Deixe o primeiro recado!",
              "Be the first to sign the guestbook!",
            )
      }</p>`
    : stats.posts
        .map(
          (p) =>
            `<article>${art(3)} <b>${esc(p.name)}</b> · ${new Date(p.now).toLocaleDateString(locale())}<p>${esc(p.message)}</p></article>`,
        )
        .join("");
const bio = () =>
  t(
    "Sou Felipe, desenvolvedor front-end júnior e estudante do ensino médio. Programo há um ano e quero me tornar full stack.",
    "I’m Felipe, a junior front-end developer and high school student. I’ve been coding for a year and I’m working toward becoming a full-stack developer.",
  );
function profile() {
  return `<header class="profile">
<button class="face" data-go="about" title="${title("about")}">${art("felipe")}<i></i></button>
<div><button class="felipe" data-go="about">Felipe</button>
<div class="job">${t("Desenvolvedor Front-end Júnior", "Junior Front-End Developer")}</div>
<div class="quote">“${quote}”</div></div>
${art(15, "fly")}</header>`;
}
function github() {
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  return `<div class="appHead">${art("felipe", "portrait")}<div><h2>${link(gh, "guiruqui22 " + mark("external", 15))}</h2>${repos.length} ${t("repositórios públicos", "public repositories")} · ${synced ? t("Atualizado", "Updated") : t("Última consulta salva", "Saved snapshot")}</div></div>
 <h3>${t("Linguagem principal por repositório", "Primary language by repository")}</h3>
 ${Object.entries(counts)
   .sort((a, b) => b[1] - a[1])
   .map(
     ([l, n]) =>
       `<div class="row">${esc(l)} <progress value="${n}" max="${repos.length}"></progress> ${n}</div>`,
   )
   .join("")}
 <article>${repos.map((r) => link(gh + "/" + encodeURIComponent(r.name), art(2) + esc(r.name) + mark("external", 15), "repo")).join("")}</article>${launch("terminal", "btn")}`;
}
async function githubUpdate() {
  try {
    let r = await fetch(
      "https://api.github.com/users/guiruqui22/repos?per_page=100&sort=updated",
    );
    if (r.ok) {
      repos = await r.json();
      synced = true;
      if ($("#github")) refresh("github");
    }
  } catch {}
}
function calendar() {
  const y = calendarDate.getFullYear(),
    m = calendarDate.getMonth(),
    today = new Date();
  return `<div class="row"><button class="btn" data-do="prevMonth">‹</button><h2>${calendarDate.toLocaleDateString(locale(), { month: "long", year: "numeric" })}</h2><button class="btn" data-do="nextMonth">›</button></div><div class="days">${[...t("DSTQQSS", "SMTWTFS")].map((s) => "<b>" + s + "</b>").join("")}${"<i></i>".repeat(new Date(y, m, 1).getDay())}${Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => `<span class="${new Date(y, m, i + 1).toDateString() === today.toDateString() ? "today" : ""}">${i + 1}</span>`).join("")}</div><button class="goToday" data-do="today">${t("Hoje", "Today")} · ${today.toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" })}</button>`;
}
function settings() {
  const options = [
    ["fx", "Efeitos sonoros", "Sound effects"],
    ["bubbles", "Bolhas", "Bubbles"],
    ["motion", "Animações e ondas", "Motion and ripples"],
    ["fish", "Peixes", "Fish"],
    ["pet", "Peixe-palhaço", "Clownfish"],
    ["saver", "Proteção de tela (3 min)", "Screensaver (3 min)"],
    ["clock", "Relógio", "Clock"],
  ];
  return `${earned.has("xp") ? secretButton("xp", document.body.classList.contains("xp") ? "Aero" : "Luna XP") : ""}<h2>${t("Papel de parede", "Wallpaper")}</h2>
 <div class="wallChoices">${wallpapers.map(([key, pt, us]) => `<button aria-pressed="${key === wallChoice() && !$("#sky").style.backgroundImage && store.desktopTheme !== "xp"}" class="wall ${key}" data-wall="${key}"><span>${t(pt, us)}</span></button>`).join("")}</div>
 <p><label>${t("Usar imagem local", "Use local image")} <input id="wallfile" type="file" accept="image/png,image/jpeg,image/webp"></label></p>
 <div class="row"><label for="color">${t("Cor do vidro", "Glass color")}</label> <input id="color" type="color" value="${store.color || "#65c6ff"}"> <label for="opacity">${t("Opacidade", "Opacity")}</label> <input type="range" id="opacity" value="${store.opacity || 54}" min="15" max="95"></div>
 <article class="grid">${options.map(([k, p, e]) => `<label><input type="checkbox" data-pref="${k}" ${store[k] !== "off" ? "checked" : ""}>${t(p, e)}</label>`).join("")}<label><input type="checkbox" id="clipPopups" ${store.hideClip !== "yes" ? "checked" : ""}>${t("Dicas do Clippy", "Clippy pop-ups")}</label></article>
 <label>${t("Volume dos efeitos", "Sound effects volume")} <input id="effects" type="range" max="1" step=".01" value="${store.fxVolume ?? 0.65}"></label><button class="btn" data-do="testFX">${t("Testar", "Test")}</button><br><button class="btn" data-do="lang">${en ? "Português" : "English"}</button> <button class="btn" data-do="fullscreen">${t("Tela cheia", "Full screen")}</button> <button class="btn" data-do="saveScreen">${t("Testar proteção", "Test screensaver")}</button>`;
}
function content(k) {
  if (Object.hasOwn(secretApps, k)) return secretApps[k]();
  switch (k) {
    case "home":
      return home();
    case "about":
      return (
        profile() +
        `<div class="pad"><h2>Felipe · @guiruqui2</h2><p>${bio()}</p><p>${t("Excêntrico, caótico e inesperado. Quando saio do terminal, gosto de cozinhar, assistir a filmes, séries e animes, ler mangás e jogar.", "Eccentric, chaotic and unpredictable. Away from the terminal, I like cooking, watching movies, shows and anime, reading manga and playing games.")}</p>${["projects", "skills", "setup", "contact"].map((a) => launch(a, "btn")).join("")}</div>`
      );
    case "social":
      return socialList();
    case "contact":
      return `<div class="appHead">${art(13)}<div><h2>Felipe</h2>${link("mailto:" + email, email)}</div></div><article>${link("mailto:" + email, t("Escrever e-mail", "Send email"), "btn")}<button data-do="copy" class="btn">${mark("copy", 15)} ${t("Copiar endereço", "Copy address")}</button></article>${launch("social", "btn")}`;
    case "projects":
      return projects
        .map(
          ([n, p, e, d, u, tech, url], i) =>
            `<article class="projectRow">${cover(i)}<div><small>${t(p, e)}</small><h2>${url ? link(url, n + " " + mark("external", 16)) : n}</h2><p>${t(d, u)}</p><strong>${tech}</strong></div></article>`,
        )
        .join("");
    case "cert":
      return `<div class="appHead">${art(4)}<div><h2>Aprenda Mais · MEC</h2><small>2026 · 7 ${t("cursos", "courses")} · 190 ${t("horas", "hours")}</small></div></div><div class="grid certs">${certificates.map(([n, h, f]) => `<div>${art(4)}<b>${n}</b><small>${f} · ${h} h</small></div>`).join("")}</div>`;
    case "wish":
      return wishList();
    case "github":
      return github();
    case "skills":
      return skillList();
    case "setup":
      return `<div class="appHead">${art(0)}<div><h2>${t("Meu computador", "My computer")}</h2><small>Felipe · guiruqui2</small></div></div><article class="systemInfo"><h2>ASUS K46CA</h2><p>${t("Sistema operacional", "Operating system")} <b>Linux Mint</b></p><p>${t("Ambiente gráfico", "Desktop environment")} <b>Cinnamon</b></p></article>${launch("skills", "btn")}${launch("terminal", "btn")}`;
    case "calendar":
      return calendar();
    case "settings":
      return settings();
    case "notes":
      return `${noteTools()}<textarea aria-label="${title("notes")}" id="memo" placeholder="${t("Salvo neste navegador", "Saved in this browser")}">${esc(store.memo || "")}</textarea><div class="noteStatus"></div>`;
    case "terminal":
      return `<div id="console"><pre>Linux Mint Cinnamon • pilulaazul\nhelp · about · projects · github · skills · setup · clear</pre><form id="shell">guiruqui2@mint:~$ <input aria-label="Terminal" autocomplete="off" spellcheck="false"></form></div>`;
    case "calc":
      return `<output id="result">0</output><div class="keys">${[..."C±%÷789×456−123+0.⌫="].map((s) => `<button class="btn" data-key="${s}">${s}</button>`).join("")}</div>`;
    case "book":
      return bookPage();
    case "fish":
      return aquarium(false);
    case "bin":
      return store.emptied
        ? `<p>${t("Lixeira vazia", "Empty recycle bin")}</p><button class="btn" data-do="restore">${t("Restaurar", "Restore")}</button>`
        : `<article class="recovered"><button class="btn" data-go="game">${art("bubbles")}bolhas.exe</button><small>${t("Aplicativo", "Application")}</small></article><button class="btn" data-do="empty">${t("Esvaziar lixeira", "Empty bin")}</button>`;
    case "game":
    case "breaker":
      return arcade(k);
    case "music":
      return player();
  }
}
let num = 0,
  op = "",
  replace = true;
function calculate(s) {
  const v = $("#result"),
    x = Number(v.textContent);
  if (/[.0-9]/.test(s)) {
    if (replace || (v.textContent === "0" && s !== ".")) v.textContent = "";
    if (s === "." && !v.textContent) v.textContent = "0";
    if (s !== "." || !v.textContent.includes(".")) v.textContent += s;
    replace = false;
    return;
  }
  if (s === "C") {
    op = "";
    replace = true;
    v.textContent = 0;
    return;
  }
  if (s === "⌫") {
    v.textContent = v.textContent.slice(0, -1) || 0;
    return;
  }
  if (s === "±" || s === "%") {
    v.textContent = s === "±" ? -x : x / 100;
    return;
  }
  if (s === "=" && !op && x === 2007) party();
  if (!replace || s === "=")
    num = { "+": num + x, "−": num - x, "×": num * x, "÷": num / x }[op] ?? x;
  op = s === "=" ? "" : s;
  replace = true;
  v.textContent = Number.isFinite(num) ? Number(num.toPrecision(11)) : "Error";
}
const time = (s) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function player() {
  const [, name, artist, duration] = songs[track];
  const href = track
    ? "https://open.spotify.com/search/" +
      encodeURIComponent(name + " " + artist)
    : "https://open.spotify.com/track/3yXrODF2Bdwno9NbLNctIL";
  return `<div class="now">${link(href, "<i></i><span>Spotify ↗</span>", "cd")}
 <div class="track"><button class="trackTitle" data-do="trackInfo" aria-label="${t("Mostrar lista de músicas", "Show playlist")} • ${name}"><b title="${name}"><span>${name}</span></b><small title="${artist}">${artist}</small>${mark("up", 15)}</button>
 <input id="seek" aria-label="${t("Posição", "Seek")}" type="range" min="0" step=".1" max="${duration}" value="0"><div class="times"><span id="elapsed">0:00</span><canvas id="vu" aria-hidden="true" width="128" height="32"></canvas><span id="duration">${time(duration)}</span></div></div></div>
 <div class="controls"><button data-do="list" aria-expanded="${store.list === "yes"}" aria-controls="queue" title="${t("Fila e volume", "Queue and volume")}">${mark("queue")}</button>
 <button data-do="prev" aria-label="${t("Anterior", "Previous")}"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 2h2v12H2zM5 8l9-6v12z"/></svg></button>
 <button data-do="play" aria-label="Play / Pause" id="play"></button>
 <button data-do="next" aria-label="${t("Próxima", "Next")}"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M12 2h2v12h-2zM11 8L2 2v12z"/></svg></button>
 <button data-do="mute" aria-pressed="${audio.muted}" aria-label="${t("Silenciar música", "Mute music")}">${speaker()}</button></div>
 <div id="queue" ${store.list === "yes" ? "" : "hidden"}>
 <div class="mixer"><label>Volume <input id="level" type="range" max="1" step=".01" value="${audio.volume}"></label>
 <button data-do="shuffle" aria-label="${t("Aleatório", "Shuffle")}" title="${t("Aleatório", "Shuffle")}" aria-pressed="${store.shuffle === "yes"}">${mark("shuffle")}</button>
 <button data-do="repeat" aria-label="${t("Repetir faixa", "Repeat track")}" title="${t("Repetir faixa", "Repeat track")}" aria-pressed="${store.repeat === "yes"}">${mark("repeat")}</button></div>
 ${songs.map(queueRow).join("")}
 ${link("https://open.spotify.com/playlist/5tHLi307wjZY2ePmVQSgkG", t("Abrir playlist no Spotify", "Open Spotify playlist") + " " + mark("external", 14))}</div>`;
}
function speaker() {
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M2 9h4l6-5v16l-6-5H2z"/><path d="${audio.muted ? "M16 9l6 6m0-6-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14"}" stroke="currentColor" fill="none" stroke-width="2"/></svg>`;
}
function paintPlayer() {
  if (!$("#play")) return;
  const playing = !audio.paused && !blocked;
  $("#play").classList.toggle("playing", playing);
  $(".cd").classList.toggle("spinning", playing);
  $("#elapsed").textContent = time(audio.currentTime);
  $("#seek").value = audio.currentTime;
  $("#play").setAttribute(
    "aria-label",
    playing ? t("Pausar", "Pause") : t("Tocar", "Play"),
  );
  $("#music").style.setProperty(
    "--progress",
    (100 * audio.currentTime) / (audio.duration || songs[track][3]) + "%",
  );
  if (Number.isFinite(audio.duration)) {
    $("#seek").max = audio.duration;
    $("#duration").textContent = time(Math.round(audio.duration));
  }
}
function playTrack(i) {
  track = (i + songs.length) % songs.length;
  store.track = track;
  audio.src = songSource();
  if ($("#music")) {
    const prior = document.activeElement;
    const control = prior?.dataset.do;
    const retain = $("#music").contains(prior);
    const scroll = $("#queue").scrollTop;
    refresh("music");
    $("#queue").scrollTop = scroll;
    if (retain) {
      const next = control
        ? $('#music [data-do="' + control + '"]')
        : $('#music [data-song="' + track + '"]');
      next?.focus({ preventScroll: true });
    }
  }
  mediaInfo();
  adjustPlayer();
  attempt();
}
