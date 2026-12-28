let blocked = false;
let playbackAttempt = 0, playbackTimer, playbackPending = false;
let playbackFailure = "";
function showSound() {
  const b = $("#unlock");
  b.hidden = !blocked;
  b.textContent = playbackFailure === "gesture"
    ? t("♫ Ativar som", "♫ Enable sound")
    : t("♫ Tentar tocar novamente", "♫ Retry playback");
  b.title = playbackFailure === "gesture"
    ? t("Toque para permitir a reprodução.", "Tap to allow playback.")
    : t("A faixa não iniciou. Toque para recarregar.", "The track did not start. Tap to reload.");
}
function cancelPlayback() {
  playbackAttempt++;
  playbackPending = false;
  clearTimeout(playbackTimer);
  blocked = false;
  playbackFailure = "";
  showSound();
}
function attempt({ reload = false, retried = false } = {}) {
  const token = ++playbackAttempt;
  clearTimeout(playbackTimer);
  blocked = false;
  playbackFailure = "";
  playbackPending = true;
  showSound();
  if (reload || audio.error) {
    // A fresh request also recovers from a partial, cached or stalled response.
    audio.src = songSource(track, true);
    audio.load();
  }
  const initialTime = audio.currentTime;
  function fail(reason) {
    if (token !== playbackAttempt) return;
    clearTimeout(playbackTimer);
    playbackPending = false;
    blocked = true;
    playbackFailure = reason;
    showSound();
    paintPlayer();
  }
  function retryOrFail() {
    if (token !== playbackAttempt) return;
    if (!retried && !audio.muted) {
      attempt({ reload: true, retried: true });
    } else fail("media");
  }
  // A pending play() promise alone cannot distinguish slow media from a stall.
  playbackTimer = setTimeout(() => {
    if (token !== playbackAttempt) return;
    if (audio.currentTime > initialTime + 0.05 && !audio.paused) {
      playbackPending = false;
      return;
    }
    retryOrFail();
  }, 7000);
  try {
    const result = audio.play();
    Promise.resolve(result).catch((err) => {
      if (token !== playbackAttempt) return;
      if (err.name === "AbortError") return;
      if (err.name === "NotAllowedError") fail("gesture");
      else retryOrFail();
    });
  } catch {
    retryOrFail();
  }
}
audio.addEventListener("timeupdate", () => {
  if ((playbackPending || blocked) && !audio.paused && audio.currentTime > 0.05) {
    clearTimeout(playbackTimer);
    playbackPending = false;
    blocked = false;
    playbackFailure = "";
    showSound();
  }
});
audio.addEventListener("pause", () => {
  if (!playbackPending && !blocked) clearTimeout(playbackTimer);
});
function fx(type = "click") {
  if (store.fx === "off" || !window.AudioContext || document.hidden) return;
  const ctx = (audioCtx ??= new AudioContext());
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  if (ctx.state === "closed") return;
  const gain = Number(store.fxVolume ?? 0.65);
  // Separate short transients and resonances give each interaction a distinct sound.
  function chime(freq, to, duration, volume, delay = 0, shape = "sine") {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      a = ctx.currentTime + delay;
    o.type = shape;
    o.frequency.setValueAtTime(freq, a);
    o.frequency.exponentialRampToValueAtTime(to, a + duration * 0.75);
    g.gain.setValueAtTime(0, a);
    g.gain.linearRampToValueAtTime(volume * gain, a + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, a + duration);
    o.connect(g).connect(ctx.destination);
    o.start(a);
    o.stop(a + duration + 0.01);
  }
  switch (type) {
    case "boot":
      [392, 587.33, 783.99, 1174.66].forEach((n, i) => {
        chime(n * 0.997, n, 1.45, 0.16, i * 0.105);
        chime(2 * n, 2 * n, 0.65, 0.033, i * 0.105);
      });
      break;
    case "open":
      chime(320, 820, 0.29, 0.21);
      chime(880, 896, 0.47, 0.12, 0.067);
      chime(1320, 1330, 0.34, 0.07, 0.081);
      break;
    case "close":
      chime(810, 325, 0.29, 0.18);
      chime(430, 211, 0.3, 0.1, 0.06);
      break;
    case "pop": {
      const n = 410 + Math.random() * 180;
      chime(n, n * 3.2, 0.22, 0.25);
      chime(n * 2, n * 3.5, 0.13, 0.09, 0.03);
      break;
    }
    case "hit":
      chime(340, 175, 0.12, 0.2, 0, "triangle");
      chime(1220, 720, 0.16, 0.13);
      break;
    case "bonus":
      chime(784, 797, 0.37, 0.16);
      chime(1175, 1180, 0.52, 0.13, 0.07);
      break;
    case "hover":
      chime(920, 1160, 0.1, 0.045);
      break;
    default:
      chime(720, 260, 0.11, 0.28, 0, "triangle");
      chime(1450, 950, 0.09, 0.08, 0.025);
  }
}
let hoverAt = 0;
document.addEventListener("pointerover", (e) => {
  if (
    !started ||
    e.pointerType !== "mouse" ||
    !e.target.closest(
      ".navigator button,#shortcuts button,.menuitems button,.cabinet",
    )
  )
    return;
  if (performance.now() - hoverAt < 135) return;
  hoverAt = performance.now();
  fx("hover");
});
