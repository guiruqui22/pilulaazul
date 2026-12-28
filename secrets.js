// Extras share the desktop's window manager. All discoveries stay in this browser.
Object.assign(apps, {
  awards: ["trophy", "Conquistas", "Achievements"],
  pad: ["pad", "Controle", "Controller"],
  vault: ["vault", "Confidencial", "Confidential"],
  paint: ["paint", "Pixel Paint", "Pixel Paint"],
  stars: ["stars", "Constelação", "Constellation"],
});
const badges = {
  album: [
    14,
    "Colecionador",
    "Collector",
    "Abra a estrela da barra.",
    "Open the taskbar star.",
  ],
  wings: [
    15,
    "Efeito borboleta",
    "Butterfly effect",
    "Três toques na foto antes de entrar.",
    "Tap the login photo three times.",
  ],
  night: [
    1,
    "Coruja",
    "Night owl",
    "Toque na hora três vezes. Vale o relógio da barra.",
    "Tap the time three times. The taskbar clock counts.",
  ],
  tux: [
    8,
    "Olá, Tux!",
    "Hello, Tux!",
    "Chame o mascote do Linux no terminal.",
    "Name the Linux mascot in the terminal.",
  ],
  gold: [
    11,
    "Disco de ouro",
    "Gold record",
    "Venda sete discos na capa ampliada de Gravadora Tycoon.",
    "Sell seven records on the enlarged Tycoon cover.",
  ],
  bin: [
    6,
    "Arquivo recuperado",
    "Recovered file",
    "Abra bolhas.exe na Lixeira.",
    "Launch bolhas.exe from the Recycle Bin.",
  ],
  portal: [
    "pad",
    "Área 07",
    "Area 07",
    "Use o Controle no menu Iniciar. ↑ ↑ ↓ ↓ ← → ← → B A",
    "Open Controller from Start. ↑ ↑ ↓ ↓ ← → ← → B A",
  ],
  vault: [
    "vault",
    "Acesso reservado",
    "Clearance granted",
    "Procure a pasta amarela na Área 07.",
    "Look for the yellow folder in Area 07.",
  ],
  blue: [
    0,
    "Azul demais",
    "Too blue",
    "Digite azul no terminal.",
    "Type azul in the terminal.",
  ],
  bug: [
    12,
    "Peixe suspeito",
    "Fishy business",
    "Abra fotos_da_festa.exe na pasta secreta.",
    "Open fotos_da_festa.exe in the secret folder.",
  ],
  xp: [
    1,
    "De volta a 2001",
    "Back to 2001",
    "Abra o arquivo de tema na Área 07.",
    "Open the theme file in Area 07.",
  ],
  clip: [
    "clippy",
    "Amigo de metal",
    "Metal buddy",
    "Toque no Clippy da barra de tarefas ou digite clippy no terminal.",
    "Tap Clippy on the taskbar or type clippy in the terminal.",
  ],
  paint: [
    "paint",
    "Artista de bolso",
    "Pocket artist",
    "Digite paint no terminal.",
    "Type paint in the terminal.",
  ],
  stars: [
    "stars",
    "Mapa do céu",
    "Sky map",
    "Ligue as estrelas da Área 07 em ordem.",
    "Connect the stars in Area 07 in order.",
  ],
  party: [
    11,
    "Sábado à noite",
    "Saturday night",
    "Digite 2007 e aperte = na calculadora.",
    "Enter 2007 and press = on the calculator.",
  ],
};
const ids = Object.keys(badges);
const earned = new Set(
  (store.discoveries || "").split(",").filter((id) => ids.includes(id)),
);
let prizeTimer,
  inPortal = false,
  returnWindows = [],
  returnScroll = 0,
  clipTimer,
  clipHide,
  partyTimer;
const secretButton = (action, caption, icon) =>
  `<button class="btn" data-extra="${action}">${icon === undefined ? "" : art(icon)}${caption}</button>`;
function award(id) {
  if (earned.has(id)) return;
  earned.add(id);
  store.discoveries = [...earned].join(",");
  if ($(".scoreCount"))
    $(".scoreCount").textContent = earned.size + "/" + ids.length;
  const prize = $("#prize"),
    [icon, pt, us] = badges[id];
  clearTimeout(prizeTimer);
  prize.innerHTML =
    art(icon) +
    `<div><small>${t("Conquista desbloqueada", "Achievement unlocked")} · ${earned.size}/${ids.length}</small><b>${t(pt, us)}</b></div>`;
  prize.hidden = false;
  if (!skipMotion())
    prize.animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      260,
    );
  prizeTimer = setTimeout(() => (prize.hidden = true), 3200);
  if ($("#awards")) refresh("awards");
  if ($("#viewer").open) {
    $("#viewer").appendChild(prize);
    $("#viewer").addEventListener(
      "close",
      () => document.body.appendChild(prize),
      { once: true },
    );
  }
  if (!$("#veil").hidden || $("#viewer").open) return;
  fx("bonus");
}
function awardsPage() {
  const total = earned.size;
  return `<div class="achHead">${art("trophy")}<div><b>${total} / ${ids.length} · ${t("Segredos encontrados", "Secrets discovered")}</b><progress value="${total}" max="${ids.length}"></progress></div></div>
 <div class="achNav">${launch("pad", "btn")}${secretButton("hint", "Clippy", "clippy")}${earned.has("portal") ? secretButton("portal", t("Área 07", "Area 07")) : ""}${earned.has("xp") ? secretButton("xp", document.body.classList.contains("xp") ? "Aero" : "Luna XP") : ""}</div>
 <div class="ribbons">${ids
   .map((k, i) => {
     const [n, pt, us, p, e] = badges[k],
       yes = earned.has(k);
     return `<details class="${yes ? "won" : ""}"><summary>${art(n)}<span>${yes ? t(pt, us) : t("Segredo ", "Secret ") + String(i + 1).padStart(2, "0")}<small>${yes ? "✓ " + t("Descoberto", "Unlocked") : t("Ver pista", "Show hint")}</small></span></summary><p>${t(p, e)}</p></details>`;
   })
   .join("")}</div>`;
}
const combination = "↑↑↓↓←→←→BA";
let entered = "";
function codePad() {
  return `<div class="controlCase"><div class="padDisplay" aria-live="polite">${entered || "••••••••••"}</div><div class="padKeys">${["↑", "←", "↓", "→", "B", "A"].map((key, i) => `<button class="p${i}" data-pad="${key}">${key}</button>`).join("")}</div><small>pilulaazul · 07</small></div>
 <details class="codehint"><summary>${t("Mostrar combinação", "Show combination")}</summary>↑ ↑ ↓ ↓ ← → ← → B A</details>`;
}
function enterCode(key) {
  entered = (entered + key).slice(-combination.length);
  if ($(".padDisplay")) $(".padDisplay").textContent = entered;
  if (entered === combination) {
    entered = "";
    if ($(".padDisplay")) $(".padDisplay").textContent = "★ 07 ★";
    if (inPortal) leavePortal();
    else enterPortal();
  }
}
document.addEventListener("keydown", (e) => {
  if (
    !$("#veil").hidden ||
    $("dialog[open]") ||
    e.target.closest("input,textarea,[contenteditable],canvas") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.repeat
  )
    return;
  const symbol = {
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
    b: "B",
    a: "A",
    A: "A",
    B: "B",
  }[e.key];
  if (!symbol) {
    entered = "";
    return;
  }
  if ($("#pad.focus") || combination.startsWith(entered + symbol))
    e.preventDefault();
  enterCode(symbol);
});
function enterPortal() {
  if (inPortal) return;
  $("#buddy").hidden = true;
  menu.hidden = context.hidden = true;
  award("portal");
  returnScroll = scrollY;
  returnWindows = all(".win:not([hidden])").sort(
    (a, b) => a.style.zIndex - b.style.zIndex,
  );
  for (const w of returnWindows) {
    w.hidden = true;
    w.classList.remove("focus");
  }
  inPortal = true;
  document.body.classList.add("secretMode");
  $("#portal").innerHTML = classicDesktop();
  $("#portal").hidden = false;
  classicOpen.clear();
  drawShellBars();
  if (store.first98 !== "off") {
    const welcome = openApp("welcome98");
    welcome
      .querySelector(".body98 img")
      .addEventListener("load", () => layout(welcome), { once: true });
  }
  tasks();
}
function leavePortal() {
  if (!inPortal) return;
  inPortal = false;
  $("#portal").hidden = true;
  $("#portal").replaceChildren();
  $("#welcome98")?.remove();
  $("#buddy").hidden = true;
  drawShellBars();
  document.body.classList.remove("secretMode");
  for (const w of all(".win:not([hidden])")) {
    w.hidden = true;
    w.classList.remove("focus");
  }
  for (const k of classicOpen) {
    const node = document.getElementById(k);
    if (!node) continue;
    if (["paint", "stars", "vault", "awards"].includes(k)) refresh(k);
    else node.querySelector(".systemMenu").innerHTML = art(apps[k][0]);
  }
  classicOpen.clear();
  const windows = returnWindows.filter((w) => w.isConnected);
  windows.forEach((w) => {
    w.hidden = false;
  });
  const last = windows
    .filter((w) => w.id !== "pad" && w.id !== "awards")
    .at(-1);
  for (const w of windows)
    if (w.id === "pad" || w.id === "awards") w.hidden = true;
  if (last) front(last);
  else openApp("home");
  tasks();
  scrollTo(0, returnScroll);
}
function toggleXP() {
  if (inPortal) leavePortal();
  const xp = document.body.classList.toggle("xp");
  store.desktopTheme = xp ? "xp" : "aero";
  award("xp");
  syncSecrets();
  if ($("#settings")) refresh("settings");
  if ($("#awards")) refresh("awards");
}
function syncSecrets() {
  document.body.classList.toggle("xp", store.desktopTheme === "xp");
  if (inPortal) $("#portal").innerHTML = classicDesktop();
  $("#start").setAttribute("data-label", t("iniciar", "start"));
}
function vault() {
  if (inPortal) return classicFolder();
  return `<div class="folderPath">${art("vault")} 07 &nbsp; › &nbsp; Felipe &nbsp; › &nbsp; ${title("vault")}</div>
 <div class="files">${[
   ["note", "leia_me.txt", 9],
   ["bug", "fotos_da_festa.exe", 12],
   ["memoir", "felipe_2037.eml", 13],
   ["starfile", "ceu.dat", "stars"],
   ["cassette", "lado_b.wav", 11],
   ["paintfile", "pixel.bmp", "paint"],
 ]
   .map(([k, n, i]) => secretButton(k, n, i))
   .join("")}</div>
 <div class="classified" aria-live="polite">${t("Escolha um arquivo para investigar.", "Pick a file to investigate.")}</div>`;
}
function fakeError(kind) {
  const screen = $("#prank"),
    blue = kind === "blue";
  award(kind);
  screen.className = kind;
  screen.innerHTML = blue
    ? `<div class="stopBox"><b>${inPortal ? "Windows" : "pilulaazul 7"}</b>${inPortal ? "" : "<h2>:(</h2>"}
 <p>${t("O sistema encontrou um excesso de nostalgia e precisou parar.", "The system encountered a nostalgia overload and had to stop.")}</p>
 <p>${inPortal ? "0028:C0000007 · VXD NOSTALGIA(07)" : "*** STOP 0x00002007<br>*** AERO_GLASS_OVERFLOW"}</p>
 <p>${t("É uma pegadinha. Seus arquivos estão intactos.", "Just a prank. Your files are safe.")}</p></div>`
    : `<div class="runaway" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<div style="--i:${i}">${art(12)} peixe_${i + 1}.exe</div>`).join("")}</div>
 <section><b>fotos_da_festa.exe</b><div>${art(12)}<h2>${t("O aquário vazou!", "The tank sprang a leak!")}</h2>
 <p>${t("Um cardume invadiu o desktop. É só uma pegadinha do site.", "Fish have taken over the desktop. It’s just a website prank.")}</p></div></section>`;
  screen.insertAdjacentHTML(
    "beforeend",
    `<button class="dismiss" data-extra="dismiss">${blue ? t("Voltar ao site", "Back to site") : t("Recolher peixes", "Catch the fish")} &nbsp; ×</button>`,
  );
  screen.showModal();
  clearTimeout(screen.timer);
  screen.timer = setTimeout(() => screen.close(), 12000);
  screen.onclose = () => clearTimeout(screen.timer);
}
function party() {
  award("party");
  clearTimeout(partyTimer);
  $("#disco")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "disco";
  overlay.innerHTML = `<div class="mirror"></div><div class="floor"></div><button class="btn" data-extra="stopParty">2007 · ${t("Encerrar festa", "End party")} ×</button>`;
  $("#desktop").append(overlay);
  if (!skipMotion())
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement("i");
      piece.style.cssText =
        "left:" +
        Math.random() * 100 +
        "%;background:hsl(" +
        Math.round(Math.random() * 360) +
        " 96% 67%)";
      overlay.appendChild(piece);
      piece.animate(
        [
          { transform: "translate(0,-5vh)" },
          { transform: "translate(4vw,110vh) rotate(630deg)" },
        ],
        {
          duration: 2500 + Math.random() * 5000,
          delay: -Math.random() * 3500,
          iterations: Infinity,
        },
      );
    }
  partyTimer = setTimeout(() => overlay.remove(), 14500);
}
const secretApps = {
  awards: awardsPage,
  pad: codePad,
  vault,
  paint: paintPage,
  stars: starPage,
};
const ink = [
  "#f8faff",
  "#172741",
  "#147fee",
  "#34deff",
  "#84d620",
  "#ffd13f",
  "#f45b22",
  "#ee508c",
  "#9035ce",
];
let pixels = /^[0-8]{256}$/.test(store.pixelArt)
    ? [...store.pixelArt].map(Number)
    : Array(256).fill(0),
  brush = 2;
const undoStack = [];
function paintPage() {
  return `${inPortal ? `<div class="toolStrip98"><button data-tool="pencil" aria-pressed="true">${t("Lápis", "Pencil")}</button><button data-tool="fill" aria-pressed="false">${t("Balde", "Fill")}</button><button data-tool="erase" aria-pressed="false">${t("Borracha", "Eraser")}</button></div>` : ""}<div class="ink">${ink.map((c, i) => `<button aria-label="${c}" data-ink="${i}" style="background:${c}" aria-pressed="${brush === i}"></button>`).join("")}</div>
 <canvas class="pixelSheet" width="320" height="320" aria-label="Pixel Paint"></canvas>
 <div class="paintTools">${secretButton("undo", t("Desfazer", "Undo"))}${secretButton("clearPaint", t("Limpar", "Clear"))}${secretButton("export", "PNG ↓")}</div>
 <small>${t("O desenho fica salvo neste navegador.", "Saved in this browser.")}</small>`;
}
function initPaint(w) {
  const canvas = w.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  function draw(grid = true) {
    pixels.forEach((c, i) => {
      ctx.fillStyle = ink[c];
      ctx.fillRect((i % 16) * 20, Math.floor(i / 16) * 20, 20, 20);
      if (grid) {
        ctx.strokeStyle = "#1c446520";
        ctx.strokeRect(
          (i % 16) * 20 + 0.5,
          Math.floor(i / 16) * 20 + 0.5,
          19,
          19,
        );
      }
    });
  }
  draw();
  let prev,
    tool = "pencil";
  const strip = w.querySelector(".toolStrip98");
  if (strip)
    strip.onclick = (ev) => {
      const choice = ev.target.closest("[data-tool]");
      if (!choice) return;
      tool = choice.dataset.tool;
      strip
        .querySelectorAll("button")
        .forEach((btn) => btn.setAttribute("aria-pressed", btn === choice));
    };
  function fill(index) {
    const base = pixels[index],
      pending = [index];
    if (base === brush) return;
    while (pending.length) {
      const p = pending.pop();
      if (pixels[p] !== base) continue;
      pixels[p] = brush;
      if (p % 16) pending.push(p - 1);
      if (p % 16 < 15) pending.push(p + 1);
      if (p >= 16) pending.push(p - 16);
      if (p < 240) pending.push(p + 16);
    }
  }
  function trace(e) {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const box = canvas.getBoundingClientRect();
    const x = Math.floor((16 * (e.clientX - box.left)) / box.width),
      y = Math.floor((16 * (e.clientY - box.top)) / box.height);
    if (Math.min(x, y) < 0 || Math.max(x, y) > 15) {
      prev = null;
      return;
    }
    if (tool === "fill") {
      if (e.type === "pointerdown") {
        fill(x + 16 * y);
        draw();
      }
      return;
    }
    const [a, b] = prev || [x, y],
      d = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
    for (let j = 0; j <= d; j++)
      pixels[
        Math.round(a + ((x - a) * j) / d) +
          16 * Math.round(b + ((y - b) * j) / d)
      ] = tool === "erase" ? 0 : brush;
    prev = [x, y];
    draw();
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    remember();
    prev = null;
    canvas.setPointerCapture(e.pointerId);
    trace(e);
  };
  canvas.onpointermove = trace;
  canvas.onlostpointercapture = () => (store.pixelArt = pixels.join(""));
  function remember() {
    undoStack.push(pixels.slice());
    if (undoStack.length > 35) undoStack.shift();
  }
  w.querySelector(".paintTools").onclick = (e) => {
    const action = e.target.closest("button")?.dataset.extra;
    if (action === "clearPaint") {
      remember();
      pixels.fill(0);
    }
    if (action === "undo" && undoStack.length) pixels = undoStack.pop();
    if (action === "export") {
      draw(false);
      const a = document.createElement("a");
      a.href = canvas.toDataURL();
      a.download = "pilulaazul-pixel.png";
      a.click();
    }
    store.pixelArt = pixels.join("");
    draw();
  };
}
const coords = [
  [50, 27],
  [34, 14],
  [17, 22],
  [12, 42],
  [25, 61],
  [50, 85],
  [75, 61],
  [88, 42],
  [83, 22],
  [66, 14],
];
function starPage() {
  return `<div class="skyCard"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="#cff7ff" stroke-width=".7"/></svg>${coords.map(([x, y], i) => `<button data-point="${i}" style="left:${x}%;top:${y}%">${i + 1}</button>`).join("")}</div>
 <p class="skyText">${t("Ligue as estrelas em ordem. Comece pelo 1.", "Connect the stars in order. Start at 1.")}</p>`;
}
function connectStar(b) {
  const next = all(".skyCard button.lit").length;
  if (+b.dataset.point !== next) {
    fx("hit");
    return;
  }
  b.classList.add("lit");
  const finished = next === coords.length - 1;
  const points = coords.slice(0, next + 1);
  if (finished) points.push(coords[0]);
  $(".skyCard polyline").setAttribute(
    "points",
    points.map((a) => a.join(",")).join(" "),
  );
  if (finished) {
    award("stars");
    $(".skyCard").classList.add("complete");
    $(".skyText").innerHTML =
      t("Um coração no céu de 2007.", "A heart in the sky of 2007.") +
      " " +
      secretButton("replayStars", t("Repetir", "Replay"));
  } else
    $(".skyText").textContent =
      t("Próxima estrela", "Next star") + " · " + (next + 2);
}
function scheduleClip() {
  clearTimeout(clipTimer);
  clipTimer = setTimeout(
    () => {
      if (
        !document.hidden &&
        $("#veil").hidden &&
        !$("dialog[open]") &&
        !inPortal &&
        !$(".win.focus canvas") &&
        !$("#menu:not([hidden])") &&
        !document.activeElement.matches("input,textarea") &&
        store.hideClip !== "yes"
      )
        showClip(false);
      scheduleClip();
    },
    (earned.has("clip") ? 125000 : 25000) + Math.random() * 48000,
  );
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || !$("#veil").hidden) return;
  const { pad, extra, point, ink: color } = b.dataset;
  if (pad) enterCode(pad);
  if (point != null) connectStar(b);
  if (color != null) {
    brush = Number(color);
    all("[data-ink]").forEach((v) =>
      v.setAttribute("aria-pressed", String(v === b)),
    );
  }
  const viewer = $(".classified");
  switch (extra) {
    case "leave":
      leavePortal();
      break;
    case "portal":
      enterPortal();
      break;
    case "xp":
      toggleXP();
      break;
    case "blue":
    case "bug":
      fakeError(extra);
      break;
    case "dismiss":
      $("#prank").close();
      break;
    case "note":
      viewer.textContent = t(
        "10/10/2007 — A calculadora guarda um ano. Tente 2007 e depois =.",
        "10/10/2007 — The calculator remembers a year. Try 2007 then =.",
      );
      break;
    case "memoir":
      viewer.textContent = t(
        "De Felipe, 2037 • Se esta mensagem chegou, o K46CA ainda liga. Não apague meu primeiro HTML.",
        "From Felipe, 2037 • If you can read this, the K46CA still boots. Please keep my first HTML file.",
      );
      break;
    case "starfile":
      openApp("stars");
      break;
    case "cassette":
      party();
      break;
    case "paintfile":
      openApp("paint");
      break;
    case "quiet":
      setClipPopups(store.hideClip === "yes");
      $("#buddy").hidden = true;
      break;
    case "bye":
      $("#buddy").hidden = true;
      break;
    case "hint":
      showClip();
      break;
    case "stopParty":
      $("#disco")?.remove();
      break;
    case "replayStars":
      refresh("stars");
      break;
  }
});
