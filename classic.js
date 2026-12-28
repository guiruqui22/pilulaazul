// Area 07 shares window management, audio and saved games with the Aero desktop.
const classicOpen = new Set();
const flag98 = `<svg class="flag98" aria-hidden="true" viewBox="0 0 54 44" shape-rendering="crispEdges">
<g transform="translate(12 3) skewX(-19)">
<path d="M13 1C27 10 30 -6 48 3V36C31 27 27 43 13 34Z" fill="black"/>
<path fill="#f22" d="M16 6Q22 9 29 6V18Q22 21 16 18Z"/><path fill="#00b441" d="M32 5Q39 2 45 6V17Q40 14 32 17Z"/>
<path fill="#0984ff" d="M16 21Q22 24 29 21V33Q22 36 16 33Z"/><path fill="#ffda00" d="M32 20Q39 17 45 21V32Q40 29 32 32Z"/>
${Array.from({ length: 9 }, (_, i) => [0, 1, 2, 3].map((x) => `<rect x="${9 - 4 * x}" y="${4 * i - 1 - x}" width="${3 - x * 0.55}" height="${3 - x * 0.45}" fill="${x === 1 || x === 3 ? (i < 4 ? "red" : "#1284ff") : "black"}"/>`).join("")).join("")}
</g></svg>`;
const ico98 = (k) => {
  const doc =
    '<path fill="white" d="M6 1H21L27 7V30H6Z"/><path fill="silver" d="M21 1V7H27"/>';
  const pc =
    '<path d="M4 2H23L27 5V20L23 23H4Z" fill="silver"/><path d="M4 2H23V21H4Z" fill="#ddd"/><path fill="#004068" d="M6 5H21V17H6Z"/><path fill="teal" d="M7 6H20V16H7Z"/><path stroke="white" d="M5 20V3H22M8 10V7H13"/><path fill="silver" d="M2 24L6 21H26L30 24V29H2Z"/><path fill="gray" d="M2 24H30M18 26H26"/><path stroke="lime" d="M5 27H8"/>';
  const folder =
    '<path fill="#ffda58" d="M3 6H12L15 9H29V26H3Z"/><path fill="#ffff93" d="M1 11H25L29 26H4Z"/><path stroke="white" d="M4 17L3 12H24"/><path stroke="#c28200" d="M4 25H28"/>';
  const drawing = {
    welcome98: pc,
    home: pc,
    setup: pc,
    vault:
      folder +
      '<path fill="none" stroke-width="3" d="M19 19V15A4 4 0 0 1 27 15V19"/><path stroke="white" fill="none" d="M19 19V15A4 4 0 0 1 27 15V19"/><path fill="#edaa00" d="M17 18H29V29H17Z"/><path stroke="#ffff8c" d="M18 27V19H28"/><path d="M22 22H24V24H23V26H22Z"/>',
    xp:
      pc +
      '<path fill="#003bff" stroke="none" d="M7 6H20V16H7Z"/><path fill="#6f2" stroke="none" d="M7 12L12 10L19 14L20 12V16H7Z"/><path stroke="white" d="M9 8H13M16 9H19"/>',
    notes:
      doc +
      '<path stroke="navy" d="M9 11H21M9 15H20M9 19H15M9 23H13"/><path fill="#ffc932" d="M13 26L15 21L27 6L31 9L18 25Z"/>',
    calc:
      '<path fill="silver" d="M4 1H27V30H4Z"/><path fill="white" d="M6 4H25V10H6Z"/><path fill="#555" d="M21 6H23V9H21Z"/>' +
      Array.from(
        { length: 12 },
        (_, i) =>
          `<rect x="${7 + (i % 4) * 5}" y="${13 + Math.floor(i / 4) * 5}" width="3" height="3" fill="${i === 3 ? "red" : "#fff"}"/>`,
      ).join(""),
    calendar:
      doc +
      '<path fill="red" d="M5 4H28V10H5Z"/><path fill="navy" d="M12 14H21V16L16 26H13L18 17H12Z"/>',
    blue:
      doc +
      '<path fill="#a00000" d="M12 8H21L26 14V21L21 26H12L7 21V14Z"/><path stroke="white" stroke-width="3" d="M12 12L21 22M21 12L12 22"/>',
    bug:
      doc +
      '<path fill="#f80" d="M4 17L11 20Q23 11 28 22Q22 30 11 24L4 27Z"/><path d="M23 20h1v1h-1Z"/>',
    note:
      doc +
      '<path stroke="#000080" d="M10 10H23M10 13H23M10 16H23M10 19H23M10 22H19"/>',
    memoir:
      '<path fill="#fff" d="M1 7H30V26H1Z"/><path fill="#fffea0" d="M1 26L16 14L30 26Z"/><path fill="white" d="M1 7L16 19L30 7Z"/>',
    stars:
      '<path fill="#000080" d="M2 2H29V29H2Z"/><path fill="yellow" d="M14 3L17 13L27 15L17 17L14 27L12 17L3 15L12 13Z"/><path stroke="white" d="M23 6V11M21 8H26M23 21V26M20 23H26M5 6H9M7 4V8"/>',
    awards:
      '<path fill="#e40016" d="M9 17L3 29L10 26L14 30L19 16L24 30L26 26L31 28L23 14Z"/><circle fill="#ffb800" cx="16" cy="12" r="11"/><circle fill="#ffff62" cx="16" cy="12" r="8"/><path fill="#fff" d="M16 5L18 10H23L19 14L21 19L16 16L11 19L13 14L9 10H14Z"/>',
    paint:
      '<path fill="#ffec9e" d="M4 9Q13 2 23 10Q36 21 23 29Q18 31 16 24Q15 21 9 23Q-3 22 4 9Z"/><circle fill="#f00" cx="7" cy="14" r="3"/><circle fill="#ff0" cx="14" cy="10" r="2"/><circle fill="#00f" cx="23" cy="24" r="3"/><path fill="#963" d="M14 19L29 1H31L19 21Z"/><path fill="teal" d="M12 24L14 18L19 20Q19 24 12 24Z"/>',
    music:
      '<circle fill="#ccc" cx="13" cy="17" r="12"/><path fill="aqua" stroke="none" d="M4 11L12 17L2 18Z"/><path fill="#f8f" stroke="none" d="M7 26L14 18L10 28Z"/><circle fill="white" cx="13" cy="17" r="3"/><path fill="navy" d="M18 7L30 3V22A4 3 0 1 1 28 20V10L20 13V26A4 3 0 1 1 18 24Z"/>',
    leave:
      '<path fill="#c0c0c0" d="M3 2H22V29H3Z"/><path fill="#008080" d="M6 5H20V29H6Z"/><path fill="yellow" d="M13 13H23V9L31 16L23 23V19H13Z"/><path fill="#ffce6b" d="M6 5L14 9V31L6 28Z"/><path d="M11 18H12V20H11Z"/>',
  };
  return `<svg class="ico98" viewBox="0 0 32 32" shape-rendering="crispEdges" stroke="black" stroke-linejoin="round" aria-hidden="true">${drawing[k] || doc}</svg>`;
};
const classicApp = (key, label = title(key)) =>
  `<button data-go="${key}">${ico98(key)}<span>${label}</span></button>`;
const classicAction = (key, label) =>
  `<button data-extra="${key}">${ico98(key)}<span>${label}</span></button>`;
const leaveText = () => t("Voltar ao portfólio", "Back to portfolio");
function classicDesktop() {
  return `<nav aria-label="${t("Área de trabalho", "Desktop")}">
    ${classicApp("welcome98", t("Área 07", "Area 07"))}
    ${classicApp("vault")}${classicApp("paint", "Paint")}${classicApp("stars")}
    ${classicAction("xp", document.body.classList.contains("xp") ? "Aero.theme" : "Luna.theme")}
    ${classicAction("blue", "STOP_07.sys")}${classicApp("awards")}
    ${classicAction("leave", leaveText())}
    </nav>`;
}
function classicMenu() {
  return `<div class="side98"><b>Windows</b>98</div><div class="links98">
 ${classicApp("welcome98")}${classicApp("vault")}${classicApp("paint")}${classicApp("stars")}${classicApp("awards")}
 <hr>${classicApp("music")}${classicApp("notes")}${classicApp("calc")}
 <button data-do="clippy">${art("clippy")}Clippy</button><hr>
 ${classicAction("leave", leaveText())}</div>`;
}
function classicBar() {
  return `<button id="start" data-do="start" aria-controls="menu" aria-expanded="false">${flag98}${t("Iniciar", "Start")}</button>
 <div class="quick"><button data-go="welcome98" title="${title("welcome98")}">${ico98("home")}</button><button data-go="music" title="${title("music")}">${ico98("music")}</button></div>
 <div id="tasks"></div><div id="tray">
 <button data-do="lang">${t("PT", "EN")}</button><button data-do="clippy" title="Clippy" aria-label="Clippy">${art("clippy")}</button>
 <button data-do="mute" title="Volume" aria-label="Volume" aria-pressed="${audio.muted}">${speaker()}</button><button data-go="calendar" id="time"></button></div>`;
}
function welcome98() {
  return `<header class="splash98">${flag98}<div><small>${t("Bem-vindo ao", "Welcome to")}</small><b>Windows</b> 98</div></header>
 <div class="body98"><nav>
 ${classicApp("vault")}${classicApp("paint")}${classicApp("stars")}${classicApp("awards")}
 </nav><section>
 <h2>${t("Você encontrou a Área 07!", "You found Area 07!")}</h2>
 <img alt="" src="assets/retro.webp">
 <p>${t("Abra a pasta Confidencial e procure uma mensagem do futuro.", "Open the Confidential folder and look for a message from the future.")}</p>
 </section></div>
 <footer><label><input type="checkbox" id="first98" ${store.first98 !== "off" ? "checked" : ""}>${t("Mostrar ao iniciar", "Show at startup")}</label>
 <button data-extra="leave">${leaveText()}</button><button class="default98" data-do="close">${t("Fechar", "Close")}</button></footer>`;
}
apps.welcome98 = [0, "Área 07", "Area 07"];
secretApps.welcome98 = welcome98;

function classicFolder() {
  const files = [
    ["note", "leia_me.txt", "note"],
    ["bug", "fotos_da_festa.exe", "bug"],
    ["memoir", "felipe_2037.eml", "memoir"],
    ["starfile", "ceu.dat", "stars"],
    ["cassette", "lado_b.wav", "music"],
    ["paintfile", "pixel.bmp", "paint"],
  ];
  return `<div class="folderTools98">${classicApp("welcome98", t("Início", "Home"))}
 <button data-view98>${t("Alternar exibição", "Change view")}</button><button data-do="clippy">${t("Ajuda", "Help")}</button></div>
 <div class="path98">${t("Endereço", "Address")}<span>${ico98("vault")} C:\\07\\Felipe\\${title("vault")}</span></div>
 <div class="files">${files.map(([cmd, label, art]) => `<button data-extra="${cmd}">${ico98(art)}<span>${label}</span></button>`).join("")}</div>
 <div class="classified" aria-live="polite">${t("Escolha um arquivo para investigar.", "Pick a file to investigate.")}</div>
 <div class="status98">6 ${t("objeto(s)", "object(s)")}<span>${t("Meu computador", "My Computer")}</span></div>`;
}
document.addEventListener("change", (e) => {
  if (e.target.id === "first98")
    store.first98 = e.target.checked ? "on" : "off";
});
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-view98]"))
    $("#vault .files").classList.toggle("list98");
});
