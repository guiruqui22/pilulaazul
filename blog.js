// Blog for the desktop. Credentials live only in a short-lived Firebase Auth
// instance. The Realtime Database rules make the authorization decision.
(() => {
  const ROOT = "pilulaazulBlog";
  const PAGE = 6;
  apps.blog = ["diary", "Blog", "Blog"];
  folderNames.unshift("blog");
  secretApps.blog = () => "<felipe-blog></felipe-blog>";

  // Keep an unfinished post in memory only until its window closes.
  const drafts = new WeakMap();
  let reader,
    serial = 0;
  async function openClient(writer) {
    const [{ PROJECT }, core, sdk, authSdk] = await Promise.all([
      import("./firebase-book.js?v=blog1"),
      import("https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js"),
      writer &&
        import("https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js"),
    ]);
    const app = core.initializeApp(
      PROJECT,
      writer ? "blog-editor-" + ++serial : "blog-feed",
    );
    const auth =
      writer &&
      authSdk.initializeAuth(app, { persistence: authSdk.inMemoryPersistence });
    const db = sdk.getDatabase(app);
    const at = (path) => sdk.ref(db, ROOT + "/" + path);
    return {
      async load(before) {
        const filters = [sdk.orderByKey(), sdk.limitToLast(PAGE + 1)];
        if (before) filters.push(sdk.endBefore(before));
        const snap = await sdk.get(sdk.query(at("posts"), ...filters));
        const list = [];
        snap.forEach((item) => {
          list.unshift({ ...item.val(), key: item.key });
        });
        return { rows: list.slice(0, PAGE), more: list.length > PAGE };
      },
      async login(email, password) {
        await authSdk.signInWithEmailAndPassword(auth, email, password);
        // This path is readable only by the UID authorized in the rules.
        await sdk.get(at("autor"));
      },
      newKey() {
        return sdk.push(at("posts")).key;
      },
      async publish(key, fields) {
        await sdk.set(at("posts/" + key), {
          ...fields,
          created: sdk.serverTimestamp(),
        });
      },
      async close() {
        try {
          await authSdk.signOut(auth);
        } finally {
          await core.deleteApp(app);
        }
      },
    };
  }

  function picture(src) {
    return (
      typeof src === "string" &&
      src.length <= 400000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(src)
    );
  }
  async function thumbnail(file) {
    if (!/^image\/(webp|png|jpeg)$/i.test(file.type) || file.size > 12000000)
      throw Error();
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      for (const width of [1280, 960, 720, 480]) {
        const scale = Math.min(
          1,
          width / Math.max(bitmap.width, bitmap.height),
        );
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const src = canvas.toDataURL("image/jpeg", 0.82);
        if (picture(src)) return src;
      }
      throw Error();
    } finally {
      bitmap.close();
    }
  }
  function postHtml({ heading, body, photo, created }) {
    const when = new Date(created);
    if (
      !Number.isFinite(when.getTime()) ||
      typeof heading !== "string" ||
      typeof body !== "string"
    )
      return "";
    const text = body
      .split(/(https?:\/\/[^\s<>"']+)/gi)
      .map((part) => {
        if (/^https?:\/\//i.test(part)) {
          try {
            return link(new URL(part).href, esc(part));
          } catch {}
        }
        return esc(part);
      })
      .join("");
    return `<article class="blogPost">
      <div class="blogDate"><b>${when.getDate()}</b>${esc(when.toLocaleString(locale(), { month: "short" }).replace(".", ""))}</div>
      <h3>${esc(heading)}</h3>
      <small>${t("Por", "By")} Felipe · <time datetime="${when.toISOString()}">${when.toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" })}</time></small>
      <p dir="auto">${text}</p>
      ${picture(photo) ? `<img class="blogPhoto" loading="lazy" src="${photo}" alt="${esc(heading)}">` : ""}
    </article>`;
  }
  const pencil = `<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
    <defs><linearGradient id="pencilGold" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ff9000"/><stop offset=".4" stop-color="#fff995"/><stop offset=".55" stop-color="#ffce0b"/><stop offset="1" stop-color="#eb7100"/></linearGradient></defs>
    <path d="M2 30 5 20 23 2Q25 0 29 4Q32 7 30 9L12 27Z" fill="#ffdea3" stroke="#724112"/>
    <path d="M5 20 20 5 27 12 12 27Z" fill="url(#pencilGold)" stroke="#8a520d"/>
    <path d="M22 4 24 2Q26 1 29 4T30 9L28 11Z" fill="#fb7998" stroke="#8c3a50"/>
    <path d="M18 7 21 4 28 11 25 14Z" fill="#d8edf8" stroke="#59778a"/>
    <path d="M2 30 4 24 8 28Z" fill="#222"/>
  </svg>`;

  class Blog extends HTMLElement {
    connectedCallback() {
      this.window = this.closest(".win");
      this.addEventListener("click", (e) => this.clickButton(e));
      this.addEventListener("submit", (e) => this.submitForm(e));
      this.addEventListener("change", (e) => this.changePhoto(e));
      this.guard = new MutationObserver(() => {
        if ($("#desktop").inert || this.closest(".win")?.hidden) {
          if (this.querySelector("form") && !this.saving) this.cancel(true);
        }
      });
      this.guard.observe($("#desktop"), {
        attributes: true,
        attributeFilter: ["inert"],
      });
      this.guard.observe(this.closest(".win"), {
        attributes: true,
        attributeFilter: ["hidden"],
      });
      this.posts = [];
      this.showFeed();
    }
    disconnectedCallback() {
      this.guard?.disconnect();
      if (!this.saving) {
        this.saveDraft();
        this.lock();
      }
    }
    lock() {
      clearTimeout(this.expiry);
      this.author?.close().catch(() => {});
      this.author = null;
    }
    notice(text) {
      const status = this.querySelector('[role="status"]');
      if (status) status.textContent = text;
    }
    render(html) {
      this.innerHTML = html;
      this.closest(".inside").scrollTop = 0;
    }
    showFeed(message = "") {
      this.render(`<header class="blogSky">${art("diary")}
        <div><h2>${t("Blog do Felipe", "Felipe’s blog")}</h2><span>@guiruqui2</span></div>
        <button class="btn blogWrite" data-blog="write" title="${t("Nova postagem", "New post")}" aria-label="${t("Nova postagem", "New post")}">${pencil}<span>${t("Escrever", "Write")}</span></button></header>
        <div class="blogBar"><strong>${t("Últimas postagens", "Latest posts")}</strong>
        <button data-blog="reload"><span aria-hidden="true">⟳</span> ${t("Atualizar", "Refresh")}</button></div>
        <div role="status"></div><div class="blogFeed"></div>
        <button class="btn blogMore" data-blog="more" hidden>${t("Postagens anteriores", "Older posts")}</button>`);
      this.load(false, message);
    }
    async load(append, message) {
      const feed = this.querySelector(".blogFeed"),
        more = this.querySelector(".blogMore");
      const reload = this.querySelector('[data-blog="reload"]');
      if (reload.disabled) return;
      more.disabled = reload.disabled = true;
      this.notice(message || t("Buscando postagens…", "Loading posts…"));
      try {
        reader ||= openClient(false).catch((e) => {
          reader = null;
          throw e;
        });
        const result = await (
          await reader
        ).load(append ? this.posts.at(-1)?.key : null);
        if (!feed.isConnected) return;
        this.posts = append ? this.posts.concat(result.rows) : result.rows;
        if (!append) feed.replaceChildren();
        feed.insertAdjacentHTML(
          "beforeend",
          result.rows.map(postHtml).join(""),
        );
        more.hidden = !result.more;
        if (!this.posts.length)
          feed.innerHTML = `<div class="blogEmpty">${art("diary")}<h3>${t("Ainda não há postagens", "No posts yet")}</h3><p>${t("As novas publicações do Felipe vão aparecer aqui.", "Felipe’s new posts will appear here.")}</p></div>`;
        this.notice(message || "");
      } catch {
        if (feed.isConnected)
          this.notice(
            (message ? message + " " : "") +
              t(
                "Não consegui ler o blog. Confira a conexão e toque em Atualizar.",
                "Could not load the blog. Check your connection and select Refresh.",
              ),
          );
      } finally {
        more.disabled = reload.disabled = false;
      }
    }
    askPassword() {
      this.render(`<form class="blogGate">
        <header>${art("felipe")}<div><h2>${t("Nova postagem", "New post")}</h2>
        <span>${mark("lock", 14)} ${t("Acesso do autor", "Author sign-in")} · Felipe</span></div></header>
        <label>${t("E-mail", "Email")}<input type="email" name="email" autocomplete="username" maxlength="254" required></label>
        <label>${t("Senha", "Password")}<input type="password" name="password" autocomplete="current-password" maxlength="128" required></label>
        <div role="status"></div>${this.actions(t("Entrar", "Sign in"))}</form>`);
      this.querySelector("input").focus({ preventScroll: true });
    }
    actions(label) {
      return `<div class="blogActions"><button class="btn" type="button" data-blog="cancel">${t("Cancelar", "Cancel")}</button><button class="btn blogConfirm" type="submit">${label}</button></div>`;
    }
    edit() {
      this.key = this.author.newKey();
      this.render(`<form class="blogEditor">
        <header class="blogBar"><strong>${art("diary")}${t("Nova postagem", "New post")}</strong><span>${mark("lock", 14)} Felipe</span></header>
        <label>${t("Título", "Title")}<input name="heading" maxlength="120" required></label>
        <label>${t("Texto", "Text")}<textarea rows="7" name="body" maxlength="10000" required placeholder="${t("O que você quer contar?", "What’s on your mind?")}"></textarea></label>
        <label class="blogFile">${t("Foto opcional", "Optional photo")}<input type="file" accept="image/jpeg,image/png,image/webp"></label>
        <div class="blogPreview" hidden><img alt=""><button type="button" class="btn" data-blog="remove">${t("Retirar foto", "Remove photo")}</button></div>
        <div role="status"></div>${this.actions(t("Publicar", "Publish"))}</form>`);
      const draft = drafts.get(this.window);
      if (draft) {
        this.querySelector("[name=heading]").value = draft.heading;
        this.querySelector("[name=body]").value = draft.body;
        this.photo = draft.photo;
        if (this.photo) {
          this.querySelector(".blogPreview img").src = this.photo;
          this.querySelector(".blogPreview").hidden = false;
        }
        this.notice(t("Rascunho recuperado.", "Draft restored."));
      }
      this.querySelector("input").focus({ preventScroll: true });
      this.expiry = setTimeout(() => {
        if (this.saving) return;
        this.cancel(true);
      }, 30 * 60000);
    }
    async changePhoto(e) {
      const input = e.target;
      if (input.type !== "file") return;
      const file = input.files[0],
        preview = this.querySelector(".blogPreview");
      const button = input.form.querySelector('[type="submit"]');
      preview.hidden = true;
      this.photo = null;
      if (!file) return;
      button.disabled = input.disabled = true;
      this.notice(t("Preparando foto…", "Preparing photo…"));
      try {
        const src = await thumbnail(file);
        if (!input.isConnected) return;
        this.photo = src;
        preview.querySelector("img").src = src;
        preview.hidden = false;
        this.notice("");
      } catch {
        input.value = "";
        if (input.isConnected)
          this.notice(
            t(
              "Escolha uma foto JPG, PNG ou WebP de até 12 MB.",
              "Choose a JPG, PNG or WebP photo up to 12 MB.",
            ),
          );
      } finally {
        input.disabled = false;
        button.disabled = !this.author;
      }
    }
    clickButton(e) {
      const action = e.target.closest("button")?.dataset.blog;
      if (action === "write") this.askPassword();
      if (action === "more" || action === "reload")
        this.load(action === "more");
      if (action === "cancel") this.cancel();
      if (action === "remove") {
        this.photo = null;
        this.querySelector('[type="file"]').value = "";
        this.querySelector(".blogPreview").hidden = true;
      }
    }
    saveDraft() {
      const form = this.querySelector(".blogEditor");
      if (form)
        drafts.set(this.window, {
          heading: form.elements.heading.value,
          body: form.elements.body.value,
          photo: this.photo,
        });
    }
    cancel(keepDraft = false) {
      if (keepDraft) this.saveDraft();
      else if (this.querySelector(".blogEditor")) drafts.delete(this.window);
      this.lock();
      this.photo = null;
      this.showFeed();
    }
    async submitForm(e) {
      e.preventDefault();
      const form = e.target;
      const button = form.querySelector('[type="submit"]');
      if (button.disabled) return;
      if (form.classList.contains("blogGate")) {
        button.disabled = true;
        const field = form.elements.password;
        let client;
        this.notice(t("Verificando senha…", "Checking password…"));
        try {
          client = await openClient(true);
          if (!form.isConnected) return;
          const pending = client.login(form.elements.email.value.trim(), field.value);
          field.value = "";
          await pending;
          if (!form.isConnected) return;
          this.author = client;
          this.edit();
        } catch (err) {
          if (!form.isConnected) return;
          field.value = "";
          field.focus();
          this.notice(
            [
              "auth/invalid-credential",
              "auth/wrong-password",
              "auth/user-not-found",
            ].includes(err.code)
              ? t("E-mail ou senha incorretos.", "Incorrect email or password.")
              : err.code === "auth/too-many-requests"
                ? t(
                    "Muitas tentativas. Aguarde um pouco.",
                    "Too many attempts. Please wait.",
                  )
                : t(
                    "Acesso indisponível. Confira a conexão e a configuração do autor no Firebase.",
                    "Sign-in unavailable. Check your connection and Firebase author settings.",
                  ),
          );
        } finally {
          if (client && client !== this.author) client.close().catch(() => {});
          button.disabled = false;
        }
        return;
      }
      if (!this.author) return;
      const heading = form.elements.heading.value.trim(),
        body = form.elements.body.value.trim();
      if (!heading || !body)
        return this.notice(
          t(
            "Preencha o título e o texto.",
            "Fill in both the title and the text.",
          ),
        );
      this.saving = true;
      for (const el of form.elements) el.disabled = true;
      this.notice(t("Publicando…", "Publishing…"));
      try {
        await this.author.publish(this.key, {
          heading,
          body,
          ...(this.photo ? { photo: this.photo } : {}),
        });
        this.lock();
        drafts.delete(this.window);
        this.photo = null;
        if (this.isConnected)
          this.showFeed(t("Postagem publicada!", "Post published!"));
      } catch {
        if (
          !this.isConnected ||
          $("#desktop").inert ||
          this.closest(".win")?.hidden
        ) {
          this.saveDraft();
          this.lock();
          if (this.isConnected) this.showFeed();
          return;
        }
        for (const el of form.elements) el.disabled = false;
        this.notice(
          t(
            "Não foi possível publicar. Seu texto continua aqui.",
            "Could not publish. Your text is still here.",
          ),
        );
      } finally {
        this.saving = false;
      }
    }
  }
  customElements.define("felipe-blog", Blog);
})();
