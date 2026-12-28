// Portfolio windows share an address bar. The items are real app controls
// so filtering never needs to clone the gallery, forms or external links.
const folderItems = {
  projects: ".projectRow",
  github: ".repo",
  social: ".contacts .buddy",
  skills: ".skillGroup span",
  cert: ".certs > div",
  wish: ".wishRow",
};
const folderNames = [
  ...Object.keys(folderItems),
  "book",
  "contact",
  "about",
  "setup",
  "settings",
  "bin",
];
function updateFrame(w) {
  const k = w.id;
  if (k === "notes") return updateNoteStatus();
  if (!folderNames.includes(k)) return;
  let bar = w.querySelector(".addressBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "addressBar";
    w.querySelector(".caption").after(bar);
  }
  if (bar.lang !== locale()) {
    const query = bar.querySelector("input")?.value || "";
    const back = t("Voltar à janela anterior", "Back to previous window");
    const find = t("Pesquisar", "Search"),
      browse = t("Ir para a pasta", "Browse folders");
    bar.lang = locale();
    bar.innerHTML = `<button data-do="backWindow" class="backWindow" title="${back}" aria-label="${back}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 3L2 10l8 7v-5h8V8h-8Z" fill="white"/></svg></button>
    <div class="pathBox"><button data-go="home">${art(0)}<span>pilulaazul</span></button><i></i>
    <label><span>${title(k)}</span><select aria-label="${browse}" title="${browse}">${folderNames.map((id) => `<option value="${id}" ${id === k ? "selected" : ""}>${title(id)}</option>`).join("")}</select></label></div>
    ${folderItems[k] ? `<label class="folderSearch"><input type="search" aria-label="${find} · ${title(k)}" placeholder="${find}" value="${esc(query)}">${mark("search", 15)}</label>` : ""}
    <button data-do="clippy" class="helpOrb" title="Clippy" aria-label="${t("Ajuda do Clippy", "Clippy help")}">?</button>`;
  }
  if (!folderItems[k]) return;
  if (!w.querySelector(".folderStatus")) {
    w.insertAdjacentHTML(
      "beforeend",
      '<div role="status" class="folderStatus"></div>',
    );
  }
  filterFolder(w);
}
function filterFolder(w) {
  const input = w.querySelector(".folderSearch input");
  const normalize = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const query = normalize(input.value.trim());
  const rows = [...w.querySelectorAll(folderItems[w.id])];
  let n = 0;
  for (const row of rows) {
    row.hidden = !normalize(row.textContent).includes(query);
    if (!row.hidden) n++;
  }
  if (w.id === "wish" || w.id === "skills") {
    for (const heading of w.querySelectorAll(".inside > h3")) {
      let row = heading.nextElementSibling;
      if (w.id === "skills") {
        heading.hidden = !row.querySelector("span:not([hidden])");
      } else {
        while (row?.matches(".wishRow[hidden]")) row = row.nextElementSibling;
        heading.hidden = !row?.matches(".wishRow");
      }
    }
  }
  const count = n === 1 ? t("1 item", "1 item") : n + t(" itens", " items");
  w.querySelector(".folderStatus").textContent = !n
    ? t("Nenhum item encontrado.", "No items found.")
    : query
      ? count + " / " + rows.length
      : count;
}
function noteTools() {
  return `<div class="noteTools">
    <button data-do="saveNote">${t("Salvar como…", "Save as…")}</button>
    <button data-do="selectNote">${t("Selecionar tudo", "Select all")}</button>
    <button data-do="wrapNote" aria-pressed="${store.wrapNote !== "off"}">${t("Quebrar linhas", "Word wrap")}</button>
  </div>`;
}
function updateNoteStatus() {
  const memo = $("#memo");
  if (!memo) return;
  memo.wrap = store.wrapNote === "off" ? "off" : "soft";
  const lines = memo.value.slice(0, memo.selectionStart).split("\n");
  $(".noteStatus").textContent =
    t("Ln ", "Ln ") +
    lines.length +
    ", Col " +
    (lines.at(-1).length + 1) +
    "    |    UTF-8";
}
document.addEventListener("change", (e) => {
  if (!e.target.matches(".pathBox select")) return;
  const key = e.target.value;
  e.target.value = e.target.closest(".win").id;
  openApp(key);
});
document.addEventListener("input", (e) => {
  if (!e.target.matches(".folderSearch input")) return;
  const w = e.target.closest(".win");
  filterFolder(w);
  w.querySelector(".inside").scrollTop = 0;
});
document.addEventListener("selectionchange", () => {
  if (document.activeElement.id === "memo") updateNoteStatus();
});
function saveNote() {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(
    new Blob([$("#memo").value.replaceAll("\n", "\r\n")], {
      type: "text/plain;charset=utf-8",
    }),
  );
  anchor.download = t("Anotações.txt", "Notes.txt");
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 5000);
}

// The title icon and the title-bar context menu use the same window actions.
function contextAt(x, y, w = null) {
  menu.hidden = true;
  context.hidden = false;
  if (w) {
    front(w);
    context.dataset.window = w.id;
    const max = w.classList.contains("max");
    const expand = max ? t("Restaurar", "Restore") : t("Maximizar", "Maximize");
    context.innerHTML = `
     <button data-frame="min"><i>━</i>${t("Minimizar", "Minimize")}</button>
     ${w.id === "music" ? "" : `<button data-frame="max"><i>${max ? "❐" : "□"}</i>${expand}</button>`}
     <hr><button data-frame="close"><i>×</i>${t("Fechar", "Close")}</button>`;
  } else {
    delete context.dataset.window;
    context.innerHTML =
      launch("home") +
      launch("terminal") +
      `<hr><button data-do="fullscreen">${mark("expand", 16)}${t("Tela cheia", "Full screen")}</button>
      <button data-do="showdesk">${art(0)}${t("Mostrar área de trabalho", "Show desktop")}</button><hr>` +
      launch("settings") +
      `<button data-do="clippy">${art("clippy")}Clippy</button>`;
  }
  pos(context, x, y);
}
