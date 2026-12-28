// The portfolio player uses its own decoded music buffer, independent of
// browser byte-range streaming. The existing HTML audio element is fallback.
// Only the selected, locally hosted track is downloaded; no external services.
class PortfolioAudio extends EventTarget {
  constructor(native, getContext) {
    super();
    this.native = native;
    this.getContext = getContext;
    this._src = "";
    this._volume = 0.27;
    this._muted = false;
    this._paused = true;
    this.loading = false;
    this.mode = "buffer";
    this.offset = 0;
    this._duration = NaN;
    this.generation = 0;
    this.error = null;
    this.onended = null;
    this.native.preload = "none";
    for (const event of ["timeupdate", "loadedmetadata", "seeked", "volumechange", "playing", "play", "pause"]) {
      native.addEventListener(event, () => {
        if (this.mode !== "native") return;
        if (event === "playing") {
          this.loading = false;
          this.error = null;
        }
        if (event === "play" || event === "playing") this._paused = false;
        if (event === "pause") this._paused = true;
        this.emit(event);
      });
    }
    native.addEventListener("ended", () => {
      if (this.mode === "native") {
        this._paused = true;
        this.end();
      }
    });
    native.addEventListener("error", () => {
      if (this.mode === "native" && !this.loading) {
        this.error = new Error("MP3: " + (native.error?.code || "erro"));
        this._paused = true;
        this.emit("error");
      }
    });
  }
  emit(type) { this.dispatchEvent(new Event(type)); }
  end() {
    this.emit("timeupdate");
    this.emit("pause");
    this.emit("ended");
    this.onended?.();
  }
  get src() { return this._src; }
  set src(value) {
    if (this._src === value) return;
    this.pause();
    this.mode = "buffer";
    this.native.removeAttribute("src");
    this.native.load();
    if (this.blobURL) URL.revokeObjectURL(this.blobURL);
    this.blobURL = "";
    this.encoded = null;
    this.buffer = null;
    this._src = value;
    // AAC fast-start files keep mobile traffic small and avoid MP3 range/format issues.
    this.preferred = this.native.canPlayType?.('audio/mp4; codecs="mp4a.40.2"')
      ? value.replace(/\.mp3$/i, ".m4a")
      : value;
    this.offset = 0;
    this._duration = NaN;
    this.error = null;
    this.emit("timeupdate");
  }
  get volume() { return this._volume; }
  set volume(value) {
    this._volume = Math.max(0, Math.min(1, Number(value) || 0));
    this.native.volume = this._volume;
    this.applyGain();
    this.emit("volumechange");
  }
  get muted() { return this._muted; }
  set muted(value) {
    this._muted = !!value;
    this.native.muted = this._muted;
    this.applyGain();
    this.emit("volumechange");
  }
  applyGain() {
    if (this.gain) this.gain.gain.value = this._muted ? 0 : this._volume;
  }
  get paused() { return this._paused; }
  get duration() { return this.mode === "native" ? this.native.duration : this._duration; }
  get currentTime() {
    if (this.mode === "native") return this.native.currentTime || 0;
    return this.node && !this._paused ? Math.min(this._duration, this.offset + Math.max(0, this.ctx.currentTime - this.startedAt)) : this.offset;
  }
  set currentTime(value) {
    const next = Math.max(0, Math.min(Number.isFinite(this.duration) ? this.duration : Infinity, Number(value) || 0));
    if (this.mode === "native") {
      try { this.native.currentTime = next; } catch {}
    } else {
      const playing = !this._paused && !!this.node;
      this.stopNode();
      this.offset = next;
      if (playing && this.buffer) this.startBuffer();
    }
    this.emit("seeked");
    this.emit("timeupdate");
  }
  stopNode() {
    const node = this.node;
    this.node = null;
    clearInterval(this.ticker);
    if (node) {
      node.onended = null;
      try { node.stop(); } catch {}
      node.disconnect();
    }
  }
  pause() {
    const time = this.currentTime;
    this.generation++;
    this.abort?.abort();
    this.abort = null;
    this.loading = false;
    if (this.mode === "native") this.native.pause();
    else {
      this.stopNode();
      this.offset = Number.isFinite(time) ? time : 0;
    }
    this._paused = true;
    this.emit("pause");
    this.emit("timeupdate");
  }
  startBuffer() {
    if (this.offset >= this._duration) this.offset = 0;
    const node = this.ctx.createBufferSource();
    node.buffer = this.buffer;
    node.connect(this.gain);
    this.node = node;
    this.startedAt = this.ctx.currentTime;
    this._paused = false;
    this.loading = false;
    this.error = null;
    node.onended = () => {
      if (this.node !== node) return;
      this.stopNode();
      this.offset = this._duration;
      this._paused = true;
      this.end();
    };
    try { node.start(0, this.offset); }
    catch (err) { this.stopNode(); this._paused = true; throw err; }
    this.ticker = setInterval(() => this.emit("timeupdate"), 200);
    this.emit("play");
    this.emit("playing");
    this.emit("timeupdate");
  }
  async waitFor(promise, ms, message) {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      })]);
    } finally { clearTimeout(timer); }
  }
  assertCurrent(id) {
    if (id !== this.generation) throw new DOMException("Playback cancelled", "AbortError");
  }
  async play() {
    if (!this._src || this.loading || !this._paused) return;
    const id = ++this.generation;
    this.loading = true;
    this.error = null;
    this.emit("loading");
    try {
      if (this.mode === "native") {
        await this.playNative(id);
        return;
      }
      // Resume in the actual tap handler, before any asynchronous download.
      const ctx = this.getContext();
      if (!ctx) throw new Error("Web Audio indisponível");
      this.ctx = ctx;
      await this.waitFor(ctx.resume(), 5000, "Áudio bloqueado pelo navegador");
      this.assertCurrent(id);
      if (!this.gain) {
        this.gain = ctx.createGain();
        this.gain.connect(ctx.destination);
        this.applyGain();
      }
      if (!this.buffer) {
        this.abort = new AbortController();
        const signal = this.abort.signal;
        // Complete-file request avoids stalled Range requests in Android.
        const source = new URL(this.preferred || this._src, location.href);
        source.searchParams.set("audio", "compact-20261228");
        const response = await this.waitFor(fetch(source, {signal, cache:"default"}), 12000, "Conexão lenta");
        if (!response.ok) throw new Error("HTTP " + response.status);
        const bytes = await this.waitFor(response.arrayBuffer(), 18000, "Download incompleto");
        this.assertCurrent(id);
        if (!bytes.byteLength) throw new Error("Arquivo vazio");
        this.encoded = new Blob([bytes], {type:source.pathname.endsWith(".m4a") ? "audio/mp4" : "audio/mpeg"});
        const decoded = await this.waitFor(ctx.decodeAudioData(bytes), 8000, "Não foi possível decodificar áudio");
        this.assertCurrent(id);
        this.buffer = decoded;
        this._duration = decoded.duration;
        this.emit("loadedmetadata");
      }
      this.assertCurrent(id);
      this.abort = null;
      this.startBuffer();
    } catch (err) {
      if (id !== this.generation || err.name === "AbortError") throw err;
      this.abort?.abort();
      this.abort = null;
      this.stopNode();
      this._paused = true;
      try {
        await this.playNative(id);
      } catch (nativeErr) {
        if (id !== this.generation) throw new DOMException("Playback cancelled", "AbortError");
        this.error = new Error(err.message + " / " + nativeErr.message);
        this.loading = false;
        this._paused = true;
        this.native.pause();
        if (this.preferred !== this._src) {
          this.preferred = this._src;
          this.mode = "buffer";
          this.native.removeAttribute("src");
          this.native.load();
          if (this.blobURL) URL.revokeObjectURL(this.blobURL);
          this.blobURL = "";
          this.encoded = null;
          this.buffer = null;
        }
        this.emit("error");
        this.emit("pause");
        throw this.error;
      }
    }
  }
  async playNative(id) {
    this.assertCurrent(id);
    this.mode = "native";
    if (this.encoded && !this.blobURL) this.blobURL = URL.createObjectURL(this.encoded);
    const path = this.blobURL || new URL(this.preferred || this._src, location.href).href;
    if (this.native.src !== path) {
      this.native.src = path;
      this.native.load();
    }
    this.native.volume = this._volume;
    this.native.muted = this._muted;
    await this.waitFor(this.native.play(), 12000, "Reprodução não iniciou");
    this.assertCurrent(id);
    this.loading = false;
    this._paused = false;
    this.error = null;
    this.emit("playing");
  }
}
