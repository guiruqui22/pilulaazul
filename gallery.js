const screens = [
  "visus-comunicador",
  "dominiomundial",
  "Projeto-DW-I-",
  null,
  "visus-frases",
];
function projectImage(i) {
  if (i === 3)
    return `<div class="record"><div><strong>GRAVADORA<br>TYCOON</strong><small>GT-001 · STEREO</small></div><i></i></div>`;
  const [width, height] = [
    [1366, 768],
    [960, 650],
    [1140, 650],
    null,
    [1366, 768],
  ][i];
  return `<img width="${width}" height="${height}" alt="${["VISUS · Comunicador", "Domínio Mundial · Brasil", "Brandão Som", "", "VISUS · Frases"][i]}" src="assets/${screens[i]}.webp">`;
}
function cover(i) {
  return `<button class="media" data-photo="${i}" aria-label="${t("Ampliar", "Enlarge")} ${projects[i][0]}">${projectImage(i)}<span class="zoom">${mark("zoom", 17)}</span>${i === 3 ? `<span class="credit">${t("Arte provisória", "Provisional artwork")}</span>` : ""}</button>`;
}
let photo = 0;
function displayPhoto(i) {
  photo = i;
  const viewer = $("#viewer");
  const heading = projects[i === 4 ? 0 : i][0];
  const info = [
    t("Comunicador", "Communicator"),
    t("Partida individual", "Solo game"),
    "Brandão Som",
    t("Arte provisória", "Provisional artwork"),
    t("Frases personalizadas", "Custom phrases"),
  ][i];
  if (viewer.contains($("#prize"))) document.body.appendChild($("#prize"));
  const focused = document.activeElement?.dataset.gallery;
  viewer.innerHTML = `<div class="cap">${art(2)}${heading} <div class="buttons"><button data-gallery="close" aria-label="${t("Fechar", "Close")}">×</button></div></div>
 <div class="photoArea">${projectImage(i)}</div><div class="photoTools"><button data-gallery="prev" aria-label="${t("Anterior", "Previous")}">${mark("prev")}</button><span>${info}<small>${[0, 4, 1, 2, 3].indexOf(i) + 1} / 5</small></span>${i === 3 ? "" : `<button data-gallery="zoom" aria-pressed="false" title="Zoom">${mark("zoom")}</button>`}<button data-gallery="next" aria-label="${t("Próximo", "Next")}">${mark("next")}</button></div>`;
  if (!viewer.open) viewer.showModal();
  else if (focused)
    viewer
      .querySelector('[data-gallery="' + focused + '"]')
      ?.focus({ preventScroll: true });
  if (!skipMotion())
    viewer
      .querySelector(".photoArea")
      .animate([{ opacity: 0.65 }, { opacity: 1 }], 190);
}
function stepPhoto(n) {
  const order = [0, 4, 1, 2, 3];
  displayPhoto(order[(order.indexOf(photo) + n + 5) % 5]);
}
function butterflies() {
  if ($(".flutter")) return;
  fx("bonus");
  for (let i = 0; i < 17; i++) {
    const el = document.createElement("img");
    el.src = "assets/i15.webp";
    el.className = "flutter";
    el.style.filter = `hue-rotate(${i * 28}deg) drop-shadow(0 2px 4px #00419655)`;
    el.style.width = 24 + Math.random() * 36 + "px";
    document.body.append(el);
    const x = Math.random() * 94;
    const frames = skipMotion()
      ? [
          { left: x + "%", top: i * 5 + "%", opacity: 1 },
          { left: x + "%", top: i * 5 + "%", opacity: 0 },
        ]
      : Array.from({ length: 19 }, (_, j) => ({
          left: x + 8 * Math.sin(i + j * 0.43) + "%",
          top: 104 - 6.6 * j + "%",
          transform: `perspective(220px) rotate(${22 * Math.sin(j * 0.6 + i)}deg) rotateY(${j % 2 ? 70 : 5}deg)`,
        }));
    el.animate(frames, {
      duration: skipMotion() ? 1200 : 3200 + Math.random() * 1750,
      delay: i * 60,
      fill: "both",
    }).onfinish = () => el.remove();
  }
}
function mintNight() {
  document.body.classList.toggle("moonlight");
  fx("bonus");
}
let taps = {},
  sales = 0;
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn?.dataset.photo != null) displayPhoto(Number(btn.dataset.photo));
  const move = btn?.dataset.gallery;
  if (move === "close" || e.target === $("#viewer")) $("#viewer").close();
  else if (move === "zoom" || e.target.closest(".photoArea img")) {
    const area = $(".photoArea");
    const expanded = area.classList.toggle("enlarged");
    $("[data-gallery=zoom]").setAttribute("aria-pressed", expanded);
    if (expanded) {
      area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
      area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
    }
  } else if (move) stepPhoto(move === "prev" ? -1 : 1);
  const spot = e.target.closest(
    "[data-secret],.userTile,#clock,#time,#viewer .record",
  );
  if (!spot) return;
  if (spot.matches(".record")) {
    sales++;
    spot.querySelector("small").textContent =
      sales >= 7
        ? t("DISCO DE OURO", "GOLD RECORD")
        : t("Discos vendidos: ", "Records sold: ") + sales;
    spot.classList.toggle("gold", sales >= 7);
    if (sales === 7) {
      award("gold");
      fx("bonus");
    } else fx("pop");
    if (!skipMotion())
      spot
        .querySelector("i")
        .animate(
          [{ transform: "rotate(-130deg)" }, { transform: "none" }],
          470,
        );
    return;
  }
  const key = spot.id || spot.dataset.secret || "avatar";
  const now = performance.now();
  const tap = (taps[key] ??= { n: 0, last: 0 });
  tap.n = now - tap.last < 1100 ? tap.n + 1 : 1;
  tap.last = now;
  if (tap.n === 3) {
    tap.n = 0;
    if (key === "clock" || key === "time") {
      award("night");
      mintNight();
    } else {
      award("wings");
      butterflies();
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (!$("#viewer").open) return;
  if ($(".photoArea.enlarged")) return;
  if (e.key === "ArrowLeft") stepPhoto(-1);
  if (e.key === "ArrowRight") stepPhoto(1);
});

// Browsers can suppress a click right after a swipe. Handle short, deliberate
// taps on the viewer controls here while keeping native keyboard and mouse clicks.
const photoViewer = $("#viewer");
let touchOrigin = null;
photoViewer.addEventListener("touchcancel", () => (touchOrigin = null), {
  passive: true,
});
photoViewer.addEventListener(
  "touchstart",
  (e) => {
    const point = e.touches[0];
    const button = e.target.closest("button[data-gallery]");
    const slide = e.target.closest(".photoArea:not(.enlarged)");
    touchOrigin =
      e.touches.length === 1 && (slide || button)
        ? { x: point.clientX, y: point.clientY, button }
        : null;
  },
  { passive: true },
);
photoViewer.addEventListener(
  "touchend",
  (e) => {
    if (!touchOrigin) return;
    const { x, y, button } = touchOrigin;
    touchOrigin = null;
    const point = e.changedTouches[0],
      dx = point.clientX - x,
      dy = point.clientY - y;
    if (button) {
      if (
        e.cancelable &&
        Math.hypot(dx, dy) < 12 &&
        document
          .elementFromPoint(point.clientX, point.clientY)
          ?.closest("button") === button
      ) {
        e.preventDefault();
        button.click();
      }
      return;
    }
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      stepPhoto(dx < 0 ? 1 : -1);
    }
  },
  { passive: false },
);
