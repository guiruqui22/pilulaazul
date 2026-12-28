let z = 4,
  drag = null,
  idle,
  started = false;
const desk = $("#desk"),
  veil = $("#veil"),
  menu = $("#menu"),
  context = $("#context");
new MutationObserver(() => {
  $("#start")?.setAttribute("aria-expanded", String(!menu.hidden));
}).observe(menu, { attributes: true, attributeFilter: ["hidden"] });
const mobile = () => matchMedia("(max-width:810px)").matches;
const names = () => all(".win").map((w) => w.id);
const pos = (node, x, y) => {
  const w = desk.clientWidth,
    h = desk.clientHeight;
  node.style.left = Math.max(0, Math.min(x, w - node.offsetWidth)) + "px";
  node.style.top = Math.max(0, Math.min(y, h - node.offsetHeight)) + "px";
};
function layout(w) {
  if (w.classList.contains("max")) return;
  const width = desk.clientWidth,
    height = desk.clientHeight;
  if (w.id === "home") return;
  if (inPortal && w.id === "welcome98" && width <= 810) {
    const offset = height > 605 ? 154 : 0;
    return pos(
      w,
      (width - w.offsetWidth) / 2,
      offset + (height - offset - w.offsetHeight) / 2,
    );
  }
  if (w.id === "music")
    pos(
      w,
      width - w.offsetWidth - (mobile() ? 8 : 18),
      mobile()
        ? height - w.offsetHeight - 6
        : Math.min(226, Math.max(10, height * 0.32)),
    );
  else pos(w, (width - w.offsetWidth) / 2, (height - w.offsetHeight) / 2);
}
function refresh(k) {
  const w = $("#" + k);
  if (!w) return;
  if (k !== "home") {
    w.querySelector(".inside").innerHTML = content(k);
    updateFrame(w);
  }
  if (k === "home") {
    w.innerHTML = home();
    watchBlog();
    return;
  }
  const icon = w.querySelector(".systemMenu");
  if (icon) icon.innerHTML = inPortal ? ico98(k) : art(apps[k][0]);
  if (k === "paint") initPaint(w);
  if (k === "fish") initTank(w.querySelector("canvas"));
  if (k === "game" || k === "breaker") setupGame(k);
  if (k === "music") {
    paintPlayer();
    updateTrackSize();
  }
  if (k === "github") {
    const img = w.querySelector(".portrait"),
      remote = new Image();
    remote.onload = () => (img.src = remote.src);
    remote.src = gh + ".png?size=96";
  }
}
function front(w) {
  if (w.id === "home" && inPortal) leavePortal();
  if (inPortal) {
    classicOpen.add(w.id);
    const icon = w.querySelector(".systemMenu");
    if (icon && !icon.querySelector(".ico98")) icon.innerHTML = ico98(w.id);
  }
  const restoring = w.hidden;
  w.hidden = false;
  if (restoring) {
    if (w.id !== "home" && !w.classList.contains("max"))
      pos(w, w.offsetLeft, w.offsetTop);
    swoop(w, true);
  }
  if (w.id === "home" && restoring) watchBlog();
  const prior = $(".win.focus");
  if (prior === w && !restoring) return;
  w.style.zIndex = ++z;
  all(".win").forEach((v) => v.classList.toggle("focus", v === w));
  if (w.id === "music" || prior?.id === "music") {
    if (mobile() && w.id === "music") layout(w);
    adjustPlayer();
  }
  tasks();
}
function openApp(k) {
  if (k === "home" && inPortal) leavePortal();
  if (k === "awards") award("album");
  if (k === "vault") award("vault");
  if (k === "paint") award("paint");

  menu.hidden = context.hidden = true;
  let w = $("#" + k);
  if (!w) {
    w = document.createElement("section");
    w.className = "win";
    w.setAttribute("aria-label", title(k));
    w.id = k;
    w.innerHTML = `<div class="caption"><button class="systemMenu" data-do="systemMenu" aria-label="${t("Menu da janela", "Window menu")}">${art(apps[k][0])}</button><span>${title(k)}</span>
 <div class="buttons"><button data-do="min" aria-label="${t("Minimizar", "Minimize")}">━</button>${k === "music" ? "" : '<button data-do="max" aria-label="' + t("Maximizar", "Maximize") + '">▢</button>'}<button data-do="close" aria-label="${t("Fechar", "Close")}">×</button></div></div><div class="inside"></div>`;
    $(k === "home" ? "#journal" : "#windows").append(w);
    refresh(k);
    layout(w);
    glint(w);
    if (k === "calc") {
      op = "";
      replace = true;
    }
    if (k === "book") api().catch(() => {});
  }
  if (
    inPortal &&
    !classicOpen.has(k) &&
    ["vault", "paint", "awards", "stars"].includes(k) &&
    w.hidden
  )
    refresh(k);
  front(w);
  if (k === "home") jump("intro");
  if (k === "terminal") $("#shell input").focus();
  return w;
}
function tasks() {
  const tasksHost = $("#tasks");
  const offset = tasksHost.scrollLeft;
  tasksHost.innerHTML = names()
    .filter((k) => !inPortal || classicOpen.has(k))
    .map(
      (k) =>
        `<button class="${$("#" + k).hidden ? "low" : ""} ${$("#" + k).classList.contains("focus") ? "active" : ""}" data-task="${k}" title="${title(k)}">${inPortal ? ico98(k) : art(apps[k][0])}<span>${title(k)}</span></button>`,
    )
    .join("");
  tasksHost.scrollLeft = offset;
  const focused = tasksHost.querySelector(".active");
  if (focused) {
    if (
      focused.offsetLeft - offset + focused.offsetWidth >
      tasksHost.clientWidth
    )
      tasksHost.scrollLeft =
        focused.offsetLeft + focused.offsetWidth - tasksHost.clientWidth;
    if (focused.offsetLeft < tasksHost.scrollLeft)
      tasksHost.scrollLeft = focused.offsetLeft;
  }
}
function unfront(w, closed, animated = false) {
  if (!animated && !skipMotion() && w.id !== "home" && !w.hidden) {
    if (w.classList.contains("leaving")) return;
    w.classList.add("leaving");
    if (closed)
      w.animate(
        [
          { opacity: 1 },
          {
            opacity: 0,
            transform:
              "perspective(800px) rotateX(12deg) translateY(15px) scale(.9)",
          },
        ],
        160,
      );
    else swoop(w);
    setTimeout(
      () => {
        w.classList.remove("leaving");
        if (w.isConnected) unfront(w, closed, true);
      },
      closed ? 150 : 245,
    );
    return;
  }

  if (closed) {
    if (w.id === "music") {
      blocked = false;
      showSound();
      audio.pause();
    }
    w.remove();
  } else {
    w.hidden = true;
    w.classList.remove("focus");
  }
  const top = all(".win:not([hidden])").sort(
    (a, b) => b.style.zIndex - a.style.zIndex,
  )[0];
  if (top && !top.classList.contains("focus")) front(top);
  else tasks();
}
function maximize(w) {
  w.classList.toggle("max");
  w.querySelector("[data-do=max]")?.setAttribute(
    "aria-label",
    w.classList.contains("max")
      ? t("Restaurar", "Restore")
      : t("Maximizar", "Maximize"),
  );
  if (!w.classList.contains("max")) pos(w, w.offsetLeft, w.offsetTop);
}
function drawShellBars() {
  menu.hidden = true;
  if (inPortal) {
    $("#bar").innerHTML = classicBar();
    menu.innerHTML = classicMenu();
    tick();
    return;
  }
  $("#bar").innerHTML =
    `<button id="start" data-do="start" aria-controls="menu" aria-expanded="${!menu.hidden}" title="${t("Iniciar", "Start")}">${art(15)}</button>
 <div class="quick">${["home", "music", "settings"].map((k) => `<button data-go="${k}" title="${title(k)}">${art(apps[k][0])}</button>`).join("")}</div>
 <div id="tasks"></div><div id="tray"><button class="clipLaunch" data-do="clippy" aria-controls="buddy" title="${t("Chamar o Clippy", "Call Clippy")}" aria-label="Clippy">${art("clippy")}</button><button class="trayStar" data-go="awards" aria-label="${title("awards")}" title="${title("awards")}">${art(14)}</button><button data-do="lang">${t("PT", "EN")}</button>
 <button data-go="book" title="${title("book")}">${art(1)}</button><button data-do="mute" aria-pressed="${audio.muted}" aria-label="${t("Silenciar música", "Mute music")}" title="Volume">${speaker()}</button><button data-go="calendar" id="time"></button><button data-do="showdesk" title="${t("Mostrar área de trabalho", "Show desktop")}"></button></div>`;
  menu.innerHTML = menuMarkup();
  tick();
}
function shell() {
  document.documentElement.lang = locale();
  document.title =
    "pilulaazul — Felipe • " +
    t("Desenvolvedor front-end júnior", "Junior front-end developer");
  $("#shortcuts").innerHTML = [
    "home",
    "setup",
    "projects",
    "social",
    "github",
    "book",
    "bin",
  ]
    .map((k) => launch(k))
    .join("");
  drawShellBars();
  context.hidden = true;
  for (const b of all(".systemMenu"))
    b.setAttribute("aria-label", t("Menu da janela", "Window menu"));
  $("#viewer").setAttribute("aria-label", t("Galeria", "Gallery"));
  $("#clock").setAttribute("aria-label", title("calendar"));
  const pending = $("#guest")
    ? Object.fromEntries(new FormData($("#guest")))
    : null;
  const terminalState = $("#shell")
    ? [$("#shell input").value, $("#console pre").textContent]
    : null;
  for (const k of names()) {
    const w = $("#" + k);
    w.setAttribute("aria-label", title(k));
    if (k !== "home") w.querySelector(".caption span").textContent = title(k);
    ["min", "max", "close"].forEach((a, i) =>
      w
        .querySelector('[data-do="' + a + '"]')
        ?.setAttribute(
          "aria-label",
          t(
            [
              "Minimizar",
              w.classList.contains("max") ? "Restaurar" : "Maximizar",
              "Fechar",
            ][i],
            [
              "Minimize",
              w.classList.contains("max") ? "Restore" : "Maximize",
              "Close",
            ][i],
          ),
        ),
    );
    const scroller = w.querySelector(".inside");
    const offset = scroller?.scrollTop;
    const expanded = all("#" + k + " details").map((v) => v.open);
    if (w.translateGame) w.translateGame();
    else refresh(k);
    if (scroller) scroller.scrollTop = offset;
    all("#" + k + " details").forEach((v, i) => (v.open = !!expanded[i]));
  }
  if (pending) {
    $("#guest input").value = pending.name;
    $("#guest textarea").value = pending.message;
    $("#guest small").textContent = pending.message.length + " / 240";
  }
  if (terminalState) {
    $("#shell input").value = terminalState[0];
    $("#console pre").textContent = terminalState[1];
  }
  tasks();
  syncSecrets();
  showSound();
  tick();
}
let lastMinute = "";
function tick() {
  const d = new Date(),
    minute = locale() + Math.floor(d.getTime() / 60000);
  if (lastMinute !== minute || !$("#time").textContent) {
    lastMinute = minute;
    $("#time").textContent = d.toLocaleTimeString(locale(), {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    $("#date").textContent = d.toLocaleDateString(locale(), {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  }
  const clock = $("#clock");
  if (!clock.childElementCount)
    clock.innerHTML =
      Array.from(
        { length: 12 },
        (_, i) => `<span style="--n:${i}">${i || 12}</span>`,
      ).join("") +
      '<i class="hand h0"></i><i class="hand h1"></i><i class="hand h2"></i><b></b>';
  const turns = [
    d.getHours() * 30 + d.getMinutes() / 2,
    d.getMinutes() * 6 + d.getSeconds() / 10,
    d.getSeconds() * 6,
  ];
  clock
    .querySelectorAll("i")
    .forEach((el, i) => (el.style.transform = "rotate(" + turns[i] + "deg)"));
}
function chooseWallpaper() {
  if (store.desktopTheme === "xp") {
    store.desktopTheme = "aero";
    syncSecrets();
    const button = $("#settings [data-extra=xp]");
    if (button) button.textContent = "Luna XP";
    if ($("#awards")) refresh("awards");
  }
  prefs("wall");
}
function prefs(key) {
  $("#sky").className = wallChoice();
  document.body.classList.toggle("motion", store.motion !== "off");
  document.body.style.setProperty("--glass", store.color || "#65c6ff");
  document.body.style.setProperty("--alpha", (store.opacity || 54) + "%");
  $("#gadget").hidden = store.clock === "off";
  all("[data-wall]").forEach((el) =>
    el.setAttribute(
      "aria-pressed",
      String(
        el.dataset.wall === wallChoice() &&
          !$("#sky").style.backgroundImage &&
          store.desktopTheme !== "xp",
      ),
    ),
  );
  $("#sunDust").hidden =
    store.bubbles === "off" ||
    skipMotion() ||
    !!$("#sky").style.backgroundImage;
  if (key === "motion") $("#veil").classList.toggle("still", skipMotion());
  if (key && !["fish", "bubbles"].includes(key)) return;
  if (!key || key === "bubbles")
    $("#waves").innerHTML =
      store.bubbles === "off"
        ? ""
        : Array.from(
            { length: 6 },
            (_, i) =>
              `<button aria-label="Pop" data-do="pop" class="bubble rise" style="left:${[7, 15, 40, 63, 79, 91][i]}%;animation-delay:-${i * 4 + 2}s;width:${[38, 24, 46, 28, 52, 66][i]}px"></button>`,
          ).join("");
  if (key === "bubbles") return;
  const reef = $("#reef");
  reef.hidden = store.fish === "off";
  reef.innerHTML = aquarium(true);
  if (!reef.hidden) initTank(reef.querySelector("canvas"));
}
function sleep(type) {
  $("#buddy").hidden = true;
  menu.hidden = true;
  context.hidden = true;
  if (type !== "saveScreen") audio.pause();
  if (type === "lock") return showLogin();
  if (type === "off") $("#desktop").inert = true;
  veil.hidden = false;
  veil.className = type;
  veil.innerHTML =
    type === "saveScreen"
      ? art(15)
      : `<button data-do="boot">⏻<small>${t("Ligar", "Power on")}</small></button>`;
}
function resetIdle() {
  clearTimeout(idle);
  if (veil.className === "saveScreen") veil.hidden = true;
  idle = setTimeout(() => {
    if (
      veil.hidden &&
      !$("#viewer").open &&
      !$("#prank").open &&
      store.saver !== "off"
    )
      sleep("saveScreen");
  }, 180000);
}
document.addEventListener("pointerdown", (e) => {
  resetIdle();
  if (!e.target.closest("#menu,#start")) menu.hidden = true;
  if (!e.target.closest("#context")) context.hidden = true;
  const w = e.target.closest(".win");
  if (!w || w.id === "home") {
    const mini = $("#music.focus");
    if (mobile() && mini && e.target.closest("#home")) front($("#home"));
    return;
  }
  if (mobile() && w.id === "music" && !w.classList.contains("focus")) return;
  front(w);
  if (
    !(w.id === "music" && mobile()) &&
    e.target.closest(".caption") &&
    !e.target.closest("button") &&
    !w.classList.contains("max") &&
    e.button === 0
  ) {
    drag = { w, x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop };
    e.target.setPointerCapture(e.pointerId);
  }
});
let lastRipple = 0;
document.addEventListener("pointermove", (e) => {
  resetIdle();
  if (drag) return pos(drag.w, e.clientX - drag.x, e.clientY - drag.y);
  if (e.pointerType === "mouse" && !skipMotion()) {
    const chrome = e.target.closest(".caption,.cap,#bar");
    if (chrome) {
      const x = e.clientX - chrome.getBoundingClientRect().left;
      chrome.style.setProperty("--reflection", Math.round(x) + "px");
    }
  }
  if (
    e.pointerType === "mouse" &&
    store.motion !== "off" &&
    (e.target === $("body") || e.target === $("#sky") || e.target === desk) &&
    Date.now() - lastRipple > 130
  ) {
    lastRipple = Date.now();
    let el = document.createElement("i");
    el.className = "ripple";
    el.style.cssText = "left:" + e.clientX + "px;top:" + e.clientY + "px";
    $("#waves").append(el);
    setTimeout(() => el.remove(), 710);
  }
});
for (const ev of ["pointerup", "pointercancel"])
  document.addEventListener(ev, () => (drag = null));
document.addEventListener("dblclick", (e) => {
  const w = e.target.closest(".win");
  if (
    w &&
    w.id !== "music" &&
    e.target.closest(".caption") &&
    !e.target.closest("button")
  )
    maximize(w);
});
document.addEventListener("contextmenu", (e) => {
  if (!veil.hidden || $("dialog[open]")) return;
  const w = e.target.closest(".caption")?.closest(".win");
  if (!w && e.target.closest(".win,#bar,input,textarea,a,#buddy")) return;
  e.preventDefault();
  if (inPortal && !w) {
    menu.hidden = false;
    return;
  }
  contextAt(e.clientX, e.clientY, w);
});
document.addEventListener("keydown", (e) => {
  resetIdle();
  if ($("#viewer").open || $("#prank").open) return;
  if (e.key === "Escape") {
    if (!menu.hidden || !context.hidden) {
      menu.hidden = context.hidden = true;
      $("#start").focus({ preventScroll: true });
    } else if (veil.hidden && $(".win.focus")) unfront($(".win.focus"), false);
  }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,a");
  const action = b?.dataset.do;
  if (!b && mobile() && e.target.closest("#music:not(.focus)"))
    return front($("#music"));
  if (["loginlang", "loginmute", "enter"].includes(action))
    return loginAction(action);
  if (!veil.hidden && !["off", "boot"].includes(action)) return;
  if (!b) return;
  if (action === "play" && blocked) fx("boot");
  const { go, task, key, song, wall } = b.dataset,
    w = b.closest(".win");
  if (!b.closest("#menu") && action !== "start") menu.hidden = true;
  context.hidden = true;
  fx(
    go
      ? "open"
      : ["close", "min"].includes(action)
        ? "close"
        : action === "pop"
          ? "pop"
          : "click",
  );
  if (b.dataset.frame) {
    const target = document.getElementById(context.dataset.window);
    return target
      ?.querySelector('.buttons [data-do="' + b.dataset.frame + '"]')
      ?.click();
  }
  if (b.dataset.scroll) return jump(b.dataset.scroll);
  if (go === "game" && w?.id === "bin") award("bin");
  if (go) return openApp(go);
  if (task) {
    let v = $("#" + task);
    if (task === "home" && !v.classList.contains("focus"))
      return focusJournal();
    return v.classList.contains("focus") ? unfront(v, false) : front(v);
  }
  if (key) return calculate(key);
  if (song != null) {
    listening.length = upcoming.length = 0;
    if (audio.muted) setMuted(false);
    if (!audio.volume) audio.volume = Number((store.volume = 0.28));
    started = true;

    return playTrack(Number(song));
  }
  if (wall) {
    store.wall = wall;
    if (localWall) URL.revokeObjectURL(localWall);
    localWall = null;
    $("#sky").style.backgroundImage = "";
    $("#wallfile").value = "";
    chooseWallpaper();
  }
  switch (action) {
    case "clippy":
      if ($("#buddy").hidden) showClip();
      else $("#buddy").hidden = true;
      break;
    case "systemMenu": {
      const rect = b.getBoundingClientRect();
      contextAt(rect.left, rect.bottom + 1, w);
      context.querySelector("button").focus({ preventScroll: true });
      break;
    }
    case "backWindow":
      if (!$(".win:not(.focus,[hidden],#music)")) openApp("home");
      else unfront(w, false);
      break;
    case "wrapNote":
      store.wrapNote = store.wrapNote === "off" ? "on" : "off";
      b.setAttribute("aria-pressed", store.wrapNote === "on");
      updateNoteStatus();
      break;
    case "selectNote":
      $("#memo").select();
      break;
    case "saveNote":
      saveNote();
      break;
    case "unlock":
      beginPlayback();
      break;
    case "testFX":
      store.fx = "on";
      $("[data-pref=fx]").checked = true;
      fx("boot");
      break;
    case "start":
      $("#buddy").hidden = true;
      menu.hidden = !menu.hidden;
      if (!menu.hidden && !inPortal) {
        resetMenu();
        if (e.detail === 0) $("#findApp").focus({ preventScroll: true });
      }
      break;
    case "min":
      if (w.id === "music" && mobile() && $("#home:not([hidden])"))
        front($("#home"));
      else unfront(w, false);
      break;
    case "close":
      unfront(w, true);
      break;
    case "max":
      maximize(w);
      break;
    case "showdesk": {
      const list = all(".win:not([hidden])");
      if (list.length) {
        list.forEach((v) => {
          v.hidden = true;
          v.dataset.show = 1;
          v.classList.remove("focus");
        });
        tasks();
      } else
        all(".win[data-show]").forEach((v) => {
          delete v.dataset.show;
          front(v);
        });
      break;
    }
    case "lang":
      $("#buddy").hidden = true;
      en = !en;
      store.lang = t("pt", "en");

      shell();
      const feedLabel = $("#reef .pool span");
      if (feedLabel)
        feedLabel.textContent = t("Clique para alimentar", "Click to feed");
      const tankButton = $("#reef [data-go=fish]");
      if (tankButton) tankButton.firstChild.textContent = title("fish") + " ";

      break;
    case "mute":
      setMuted(!audio.muted);
      if (!audio.muted && audio.paused && $("#music")) beginPlayback();
      break;
    case "play":
      started = true;
      if (audio.paused && !audio.loading) {
        beginPlayback();
      } else {
        audio.pause();
      }
      break;
    case "prev":
    case "next":
      started = true;
      if (audio.paused && audio.muted) setMuted(false);
      advance(action === "next" ? 1 : -1);
      break;
    case "shuffle":
    case "repeat":
      soundMode(action, b);
      break;
    case "trackInfo":
      if (mobile() && !w.classList.contains("focus")) {
        front(w);
        break;
      }
    // The expanded title and list button share the same action.
    case "list":
      store.list = $("#queue").hidden ? "yes" : "no";
      $("#queue").hidden = !$("#queue").hidden;
      $("[data-do=list]").setAttribute("aria-expanded", !$("#queue").hidden);
      adjustPlayer();
      break;
    case "today":
      calendarDate = new Date();
      refresh("calendar");
      break;
    case "prevMonth":
    case "nextMonth":
      calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + (action === "prevMonth" ? -1 : 1),
        1,
      );
      refresh("calendar");
      break;
    case "fullscreen":
      menu.hidden = true;
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        const text = t(
          "Tela cheia indisponível neste navegador.",
          "Full screen is unavailable in this browser.",
        );
        const toast = $("#prize");
        toast.textContent = text;
        toast.hidden = false;
        clearTimeout(prizeTimer);
        prizeTimer = setTimeout(() => (toast.hidden = true), 3200);
      }
      break;
    case "copy":
      try {
        await navigator.clipboard.writeText(email);
        b.textContent = t("Copiado!", "Copied!");
      } catch {
        b.textContent = email;
      }
      break;
    case "feed":
      feed(b.querySelector("canvas"), e);
      fx("pop");
      break;
    case "empty":
      store.emptied = "yes";
      refresh("bin");
      break;
    case "restore":
      delete store.emptied;
      refresh("bin");
      break;
    case "pop":
      dust(e.clientX, e.clientY);
      b.style.visibility = "hidden";
      setTimeout(() => (b.style.visibility = ""), 5000);
      break;
    case "lock":
    case "off":
    case "saveScreen":
      sleep(action);
      break;
    case "boot":
      veil.className = "boot";
      veil.innerHTML =
        "<div>" +
        art(15) +
        '<h2>pilulaazul</h2><div class="loading"></div></div>';
      setTimeout(() => sleep("lock"), 1150);
      break;
  }
});
let localWall;
document.addEventListener("input", (e) => {
  const a = e.target;
  if (a.id === "seek") {
    audio.currentTime = +a.value;
    paintPlayer();
  }
  if (a.id === "level") {
    audio.volume = Number((store.volume = a.value));
    if (audio.volume && audio.muted) setMuted(false);
  }
  if (a.id === "effects") store.fxVolume = a.value;
  if (a.id === "memo") {
    store.memo = a.value;
    updateNoteStatus();
  }
  if (["color", "opacity"].includes(a.id)) {
    store[a.id] = a.value;
    prefs(a.id);
  }
  if (a.id === "clipPopups") setClipPopups(a.checked);
  if (a.dataset.pref) {
    store[a.dataset.pref] = a.checked ? "on" : "off";
    prefs(a.dataset.pref);
  }
  if (a.id === "wallfile" && a.files[0]) {
    if (localWall) URL.revokeObjectURL(localWall);
    localWall = URL.createObjectURL(a.files[0]);
    $("#sky").style.backgroundImage = "url(" + localWall + ")";
    chooseWallpaper();
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "guest") {
    const msg = f.querySelector("span");
    const send = f.querySelector("button");
    if (send.disabled) return;
    if (
      !f.elements.namedItem("name").value.trim() ||
      !f.elements.namedItem("message").value.trim()
    ) {
      msg.textContent = t("Preencha os dois campos.", "Fill out both fields.");
      return;
    }
    send.disabled = true;
    try {
      await api("post", Object.fromEntries(new FormData(f)));
      f.reset();
      f.querySelector("small").textContent = "0 / 240";
      msg.textContent = t("Recado publicado!", "Message posted!");
    } catch (err) {
      msg.textContent =
        err.message === "429"
          ? t(" Aguarde 30 s", " Wait 30 s")
          : t(" Não foi possível publicar", " Could not publish");
    } finally {
      send.disabled = false;
    }
  }
  if (f.id === "shell") {
    const input = f.querySelector("input"),
      line = input.value.trim().toLowerCase(),
      out = $("#console pre");
    input.value = "";
    const commands = {
      help: "about · projects · github · skills · setup · clear · exit",
      about: bio(),
      projects: projects.map((p) => p[0]).join(" / "),
      github: gh,
      skills: skills.join(", "),
      setup: "ASUS K46CA / Linux Mint Cinnamon",
      whoami: "guiruqui2",
    };
    if (
      [
        "paint",
        "paint.exe",
        "mspaint",
        "xp",
        "azul",
        "konami",
        "clipe",
        "clippy",
        "2007",
        "confidencial",
      ].includes(line)
    ) {
      out.textContent += "\n$ " + line + "\n✓";
      if (line === "konami") openApp("pad");
      else if (line === "clipe" || line === "clippy") showClip();
      else if (line === "2007") party();
      else if (line === "confidencial") openApp("vault");
      else if (line === "azul") fakeError("blue");
      else if (line === "xp") toggleXP();
      else openApp("paint");
      return;
    }
    if (line === "tux" || line === "sudo tux") {
      award("tux");
      out.textContent +=
        "\n$ " +
        line +
        "\n     .--.\n    |o_o |\n    |:_/ |\n   //   \\ \\ \n  (|     | )\n /\\_   _/\\\n \\___)=(___/\n  Linux Mint • K46CA\n";
      butterflies();
    } else if (line === "clear") out.textContent = "";
    else if (line === "exit") unfront($("#terminal"), true);
    else
      out.textContent +=
        "\n$ " +
        line +
        "\n" +
        (Object.hasOwn(commands, line) ? commands[line] : "? help");
    f.scrollIntoView({ block: "nearest" });
  }
});
window.addEventListener("resize", () =>
  all(".win").forEach((w) => {
    if (!w.hidden) layout(w);
    if (w.id === "music") updateTrackSize();
  }),
);
audio.volume = Number(store.volume || 0.27);
audio.muted = store.mute === "true";
for (const event of ["timeupdate", "loadedmetadata", "play", "pause", "loading", "error", "playing"])
  audio.addEventListener(event, paintPlayer);
audio.onended = () => {
  if (store.repeat === "yes") {
    audio.currentTime = 0;
    attempt();
  } else advance(1);
};
mediaInfo();
shell();
prefs();
resetIdle();
setInterval(tick, 1000);
audio.src = "assets/" + songs[track][0] + ".mp3";
showLogin();
githubUpdate();
setInterval(githubUpdate, 600000);
const heartbeat = () => {
  if (!document.hidden) api().catch(() => {});
};
heartbeat();
setInterval(heartbeat, 25000);
document.addEventListener("visibilitychange", heartbeat);
