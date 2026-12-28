function wordmark() {
  return `<span class="aeroMark"><img class="wing" src="assets/i15.webp" alt=""><img class="signature" src="assets/pilula7.svg" alt="pilulaazul 7"><i></i></span>`;
}
function signInPanel() {
  return `<div class="atmosphere" aria-hidden="true">${[
    [12, 59, 9],
    [8, 53, 3],
    [24, 68, 2.2],
    [77, 23, 5.7],
    [85, 18, 2.6],
    [90, 36, 1.9],
    [19, 29, 1.4],
  ]
    .map(
      ([x, y, r], i) =>
        `<i style="--x:${x}%;--y:${y}%;--r:${r}vmin;--delay:-${i * 2.7}s"></i>`,
    )
    .join("")}
 ${Array.from({ length: 25 }, (_, i) => `<s style="left:${(i * 31 + 3) % 99}%;top:${((27 + i * 7.2 + 19 * Math.sin(i)) % 76) + 11}%;animation-delay:-${i * 0.73}s"></s>`).join("")}</div>
 
 <div class="identity">
 <div class="userTile">${art("felipe")}<i class="flash" aria-hidden="true"></i></div><h1 class="accountName">Felipe</h1>
 <div class="loginRole">${t("Desenvolvedor front-end júnior", "Junior front-end developer")}</div>
 <button class="loginKey" data-do="enter"><span>${t("Entrar", "Sign in")}</span><svg viewBox="0 0 32 32" width="32" height="32"><path d="M7 16h17m-8-8 8 8-8 8" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 </div>
 <div id="loginTools">
 <button data-do="loginlang" title="${t("Idioma", "Language")}">${t("PT", "EN")}</button>
 <button data-do="loginmute" title="${t("Música", "Music")}" aria-pressed="${audio.muted}" aria-label="${t("Música", "Music")}">${speaker()}<span>${audio.muted ? t("Sem música", "Music off") : t("Com música", "Music on")}</span></button></div>
 <button class="systemBrand" data-secret="wings" aria-label="pilulaazul 7">${wordmark()}</button>
 <button id="power" data-do="off" aria-label="${t("Desligar", "Shut down")}"><svg viewBox="0 0 24 24" width="21" height="21" stroke="white" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M12 3v9M6 6a9 9 0 1 0 12 0"/></svg></button>`;
}
function showLogin() {
  document.documentElement.lang = locale();
  $("#desktop").inert = true;
  $("#veil").innerHTML = signInPanel();
  $("#veil").className = "lock";
  $("#veil").hidden = false;
  $("#veil").classList.toggle("still", skipMotion());
}
function signIn() {
  if (!veil.classList.contains("lock") || veil.classList.contains("opening"))
    return;
  const firstEntry = !started;
  started = true;
  scheduleClip();
  // Keep playback in the activation event, before any async work.
  if (!audio.muted) {
    if (!audio.volume) audio.volume = Number((store.volume = 0.28));
    attempt();
    fx("boot");
  }
  veil.className = "lock opening";
  for (const element of veil.children) element.inert = true;
  veil.insertAdjacentHTML(
    "beforeend",
    `<div class="greeting" role="status"><i></i>${t("Bem-vindo", "Welcome")}</div>`,
  );
  if (!$("#music")) openApp("music");
  if (firstEntry || !$("#home")) openApp("home");
  else if (!inPortal && !$(".win:not([hidden])")) openApp("home");
  showSound();
  all('[data-do="mute"]').forEach((v) => (v.innerHTML = speaker()));
  resetIdle();
  setTimeout(
    () => {
      veil.hidden = true;
      veil.className = "";
      veil.replaceChildren();
      $("#desktop").inert = false;
      if (firstEntry) {
        scrollTo(0, 0);
        if (new URLSearchParams(location.search).get("area") === "07") {
          enterPortal();
          return;
        }
        $("#home .navigator button")?.focus({
          preventScroll: true,
          focusVisible: false,
        });
      }
    },
    skipMotion() ? 0 : 850,
  );
}
function loginAction(action) {
  if (action === "loginlang") {
    en = !en;
    store.lang = t("pt", "en");
    shell();
    showLogin();
  }
  if (action === "loginmute") {
    audio.muted = !audio.muted;
    store.mute = String(audio.muted);
    const toggle = $('[data-do="loginmute"]');
    toggle.setAttribute("aria-pressed", String(audio.muted));
    toggle.innerHTML =
      speaker() +
      "<span>" +
      (audio.muted
        ? t("Sem música", "Music off")
        : t("Com música", "Music on")) +
      "</span>";
  }
  if (action === "enter") signIn();
}
document.addEventListener("keydown", (e) => {
  if (
    !$("#veil").hidden &&
    $("#veil").classList.contains("lock") &&
    e.key === "Enter" &&
    !e.target.closest("button")
  ) {
    e.preventDefault();
    signIn();
  }
});
