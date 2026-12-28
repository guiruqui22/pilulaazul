// Drawing precomputed levels leaves mobile playback and the device's
// media controls on the native audio element even if Web Audio is unavailable.
{
  const frames = new Map();
  let clock;
  const drawLevels = () => {
    const canvas = $("#vu");
    if (!canvas || !canvas.offsetWidth || document.hidden || !$("#veil").hidden)
      return;
    const ctx = canvas.getContext("2d");
    const [id] = songs[track];
    if (!frames.has(id)) frames.set(id, atob(energyLevels[id] || ""));
    const data = frames.get(id);
    const frame = Math.floor(audio.currentTime * 16) * 8;
    const idle = audio.paused || audio.muted || audio.volume === 0;
    ctx.clearRect(0, 0, 128, 32);
    for (let i = 0; i < 16; i++) {
      const pair = data.charCodeAt(frame + (i >> 1));
      const count = idle
        ? 1
        : Math.max(1, Math.ceil((i % 2 ? pair & 15 : pair >> 4) / 2));
      for (let j = 0; j < 8; j++) {
        ctx.fillStyle =
          j >= count
            ? "#bfe9ff1c"
            : j === 7
              ? "#fbffad"
              : j >= 5
                ? "#a7fc36"
                : j >= 3
                  ? "#26ffda"
                  : "#10ceff";
        ctx.fillRect(i * 8, 29 - 4 * j, 6, 3);
      }
    }
  };
  function syncMeter() {
    clearInterval(clock);
    drawLevels();
    if (
      !audio.paused &&
      !audio.muted &&
      !document.hidden &&
      !skipMotion() &&
      $("#vu")?.offsetWidth
    )
      clock = setInterval(drawLevels, 62);
  }
  for (const name of [
    "play",
    "pause",
    "volumechange",
    "seeked",
    "loadedmetadata",
  ])
    audio.addEventListener(name, syncMeter);
  document.addEventListener("visibilitychange", syncMeter);
  document.addEventListener("change", (e) => {
    if (e.target.dataset.pref === "motion") syncMeter();
  });
  reduced.addEventListener("change", syncMeter);
  const resize = new ResizeObserver(syncMeter);
  const reconnect = () => {
    resize.disconnect();
    const meter = $("#vu");
    if (meter) resize.observe(meter);
    syncMeter();
  };
  new MutationObserver((changes) => {
    if (
      changes.some(
        (change) =>
          change.target.id === "windows" ||
          change.target.matches("#music .inside"),
      )
    )
      reconnect();
  }).observe($("#windows"), { childList: true, subtree: true });
  new MutationObserver(syncMeter).observe($("#veil"), {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  reconnect();
}
