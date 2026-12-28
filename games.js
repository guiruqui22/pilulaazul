function gameHelp(k) {
  return k === "game"
    ? t(
        "Mire e solte para lançar. Junte 3 bolhas da mesma cor.",
        "Aim and release to launch. Match 3 of the same color.",
      )
    : t(
        "Mova com o mouse, o dedo ou as setas. Toque para lançar.",
        "Move with touch, the mouse or arrow keys. Tap to launch.",
      );
}
function arcade(k) {
  return `<div class="hud"><output></output><button data-pause aria-label="${t("Pausar", "Pause")}">❚❚</button><button data-restart aria-label="${t("Reiniciar", "Restart")}">↻</button></div>
 <div class="board"><canvas width="840" height="960" tabindex="0" aria-label="${title(k)}"></canvas>
 <div class="gameover"><b></b><p></p><button class="btn"></button></div></div>
 <small>${gameHelp(k)}</small>`;
}
function setupGame(k) {
  const root = $("#" + k),
    canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const overlay = root.querySelector(".gameover"),
    hud = root.querySelector("output"),
    pause = root.querySelector("[data-pause]");
  const bubbleMode = k === "game",
    bestKey = "record" + k;
  const colors = [
    "#00c8fa",
    "#ff4390",
    "#9ae413",
    "#fba913",
    "#9962ff",
    "#0be5be",
  ];
  ctx.scale(2, 2);
  let level,
    score,
    combo,
    lives,
    paused,
    ready,
    world,
    previous = 0,
    particles = [],
    keys = {},
    lastHUD = "";
  function splash(x, y, color, n = 10) {
    for (let i = 0; i < n; i++)
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 180,
        vy: -Math.random() * 180,
        color,
        age: 0,
      });
  }
  function pearl(x, y, r, index) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(-r * 0.36, -r * 0.58, 0, 0, 0, r);
    g.addColorStop(0, "white");
    g.addColorStop(0.26, colors[index]);
    g.addColorStop(0.78, colors[index]);
    g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.4, r * 0.76, r * 0.45, 0, 0, 7);
    ctx.fillStyle = "#ffffff52";
    ctx.fill();
    ctx.restore();
  }
  let mode = "start";
  function panel(state, fn) {
    mode = state;
    paused = true;
    keys = {};
    pause.classList.add("resume");
    overlay.hidden = false;
    root.translateGame();
    const go = overlay.querySelector("button");
    go.onclick = () => {
      overlay.hidden = true;
      paused = false;
      pause.classList.remove("resume");
      pause.setAttribute("aria-label", t("Pausar", "Pause"));
      canvas.focus({ preventScroll: true });
      fn?.();
    };
  }
  function record() {
    if (score <= Number(store[bestKey] || 0)) return;
    store[bestKey] = score;
    const badge = $('[data-best="' + k + '"]');
    if (badge) badge.textContent = highScore(k);
  }
  function newLevel() {
    combo = 0;
    particles = [];
    ready = true;
    world = bubbleMode ? shooter() : breaker();
  }
  function reset() {
    score = 0;
    level = 1;
    lives = 3;
    paused = false;
    pause.classList.remove("resume");
    pause.setAttribute("aria-label", t("Pausar", "Pause"));
    overlay.hidden = true;
    newLevel();
  }
  function won() {
    fx("bonus");
    record();
    panel("won", () => {
      level++;
      newLevel();
    });
  }
  function lost() {
    fx("close");
    record();
    panel("lost", reset);
  }
  function togglePause() {
    if (!paused) panel("pause");
    else if (!overlay.hidden) overlay.querySelector("button").click();
  }
  function shooter() {
    let balls = [],
      angle = -Math.PI / 2,
      shot = null,
      misses = 0,
      offset = 0;
    const rowStep = 31,
      r = 18,
      limit = 6 - Math.min(3, Math.floor(level / 2));
    const center = (row, col) => ({
      row,
      col,
      x: 30 + 36 * col + 18 * ((row + offset) % 2),
      y: 20 + row * rowStep,
    });
    const count = Math.min(6, 3 + Math.floor(level / 2));
    function fillRow(row) {
      for (let c = 0; c < 11 - ((row + offset) % 2); c++)
        balls.push({
          ...center(row, c),
          color: Math.floor(Math.random() * count),
        });
    }
    for (let row = 0; row < Math.min(8, 4 + Math.floor(level / 2)); row++)
      fillRow(row);
    const pick = () =>
      balls[Math.floor(Math.random() * balls.length)]?.color ?? 0;
    let color = pick(),
      next = pick();
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 37;
    function group(seed, match) {
      const seen = new Set(seed);
      for (const a of seen)
        for (const b of balls)
          if (!seen.has(b) && near(a, b) && (!match || a.color === b.color))
            seen.add(b);
      return seen;
    }
    function snap() {
      const occupied = new Set(balls.map((b) => b.row * 12 + b.col));
      let best = Infinity,
        spot;
      for (let row = 0; row < 14; row++) {
        for (let c = 0; c < 11 - ((row + offset) % 2); c++) {
          if (occupied.has(row * 12 + c)) continue;
          const a = center(row, c),
            dist = Math.hypot(a.x - shot.x, a.y - shot.y);
          if (dist < best && (row === 0 || balls.some((b) => near(a, b)))) {
            best = dist;
            spot = a;
          }
        }
      }
      shot = null;
      ready = true;
      if (!spot || best > 52) return lost();
      const ball = { ...spot, color };
      balls.push(ball);
      const set = group([ball], true);
      if (set.size >= 3) {
        balls = balls.filter((b) => !set.has(b));
        const supported = group(
          balls.filter((b) => !b.row),
          false,
        );
        for (const b of balls) if (!supported.has(b)) set.add(b);
        balls = [...supported];
        combo++;
        score += set.size * 10 * Math.min(combo, 6);
        for (const b of set) splash(b.x, b.y, colors[b.color], 6);
        fx(set.size > 4 ? "bonus" : "pop");
        if (!balls.length) return won();
      } else {
        combo = 0;
        fx("hit");
        misses++;
        if (misses === limit) {
          misses = 0;
          offset = 1 - offset;
          balls.forEach((b) => {
            b.row++;
            b.y += rowStep;
          });
          fillRow(0);
        }
      }
      if (balls.some((b) => b.y + r >= 392)) return lost();
      color = balls.some((b) => b.color === next) ? next : pick();
      next = pick();
    }
    function aim(x, y) {
      angle = Math.max(
        -2.85,
        Math.min(-0.29, Math.atan2(Math.min(-1, y - 438), x - 210)),
      );
    }
    function fire() {
      if (!ready) return;
      shot = {
        x: 210,
        y: 438,
        vx: Math.cos(angle) * 665,
        vy: Math.sin(angle) * 665,
      };
      ready = false;
      fx("pop");
    }
    function move(dt) {
      if (keys.ArrowRight) angle = Math.min(-0.29, angle + dt * 1.8);
      if (keys.ArrowLeft) angle = Math.max(-2.85, angle - dt * 1.8);
      if (!shot) return;
      for (let i = 0; i < 4 && shot; i++) {
        shot.x += (shot.vx * dt) / 4;
        shot.y += (shot.vy * dt) / 4;
        if (shot.x < 30 || shot.x > 390) {
          shot.x = Math.max(30, Math.min(390, shot.x));
          shot.vx *= -1;
          fx("hit");
        }
        if (
          shot.y <= 20 ||
          balls.some((b) => Math.hypot(b.x - shot.x, b.y - shot.y) <= 35.3)
        )
          snap();
      }
    }
    function paint() {
      ctx.fillStyle = "#ffabb7";
      ctx.fillRect(10, 392, 400, 1);
      for (const b of balls) pearl(b.x, b.y, r - 0.6, b.color);
      if (shot) pearl(shot.x, shot.y, r, color);
      else {
        let x = 210,
          y = 438,
          vx = Math.cos(angle) * 12;
        for (let i = 0; i < 58; i++) {
          x += vx;
          y += Math.sin(angle) * 12;
          if (x < 30 || x > 390) {
            vx = -vx;
            x += vx;
          }
          if (y <= 18 || balls.some((b) => Math.hypot(x - b.x, y - b.y) < 35))
            break;
          ctx.fillStyle = "#d9faffab";
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, 7);
          ctx.fill();
        }
        pearl(210, 438, 21, color);
      }
      pearl(364, 438, 14, next);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.font = "13px Arial";
      ctx.fillText(t("Próxima", "Next"), 364, 469);
      for (let i = 0; i < limit; i++)
        pearl(23 + i * 16, 438, 6, i < limit - misses ? 2 : 1);
    }
    return { aim, fire, move, paint };
  }
  function breaker() {
    let blocks = [],
      px = 210,
      target = 210,
      width = 96,
      x = 210,
      y = 419,
      vx = 0,
      vy = 0,
      bonuses = [],
      boost = 0;
    for (let j = 0; j < Math.min(8, 4 + level); j++)
      for (let i = 0; i < 8; i++) {
        if (level % 2 === 0 && i === j) continue;
        blocks.push({
          x: 13 + i * 50,
          y: 35 + j * 25,
          hp: level > 1 && j === 0 ? 2 : 1,
          c: (j + level) % 6,
        });
      }
    function aim(x) {
      target = x;
    }
    function fire() {
      if (ready) {
        ready = false;
        vx = 130;
        vy = -Math.min(445, 265 + level * 19);
        fx("pop");
      }
    }
    function move(dt) {
      if (keys.ArrowLeft) target -= dt * 485;
      if (keys.ArrowRight) target += dt * 485;
      width = (boost -= dt) > 0 ? 144 : 96;
      target = Math.min(410 - width / 2, Math.max(width / 2 + 10, target));
      px += (target - px) * (1 - Math.exp(-22 * dt));
      for (const b of bonuses) {
        b.y += dt * 134;
        if (b.y >= 428 && b.y <= 449 && Math.abs(b.x - px) < width / 2 + 9) {
          boost = 10;
          b.y = 580;
          score += 60;
          fx("bonus");
        }
      }
      bonuses = bonuses.filter((b) => b.y < 490);
      if (ready) {
        x = px;
        y = 419;
        return;
      }
      for (let i = 0; i < 4; i++) {
        const oldY = y;
        x += (vx * dt) / 4;
        y += (vy * dt) / 4;
        if ((x < 11 && vx < 0) || (x > 409 && vx > 0)) {
          vx *= -1;
          fx("hit");
        }
        if (y < 10 && vy < 0) {
          vy *= -1;
          fx("hit");
        }
        if (y > 420 && y < 436 && vy > 0 && Math.abs(x - px) < width / 2 + 6) {
          const speed = Math.hypot(vx, vy);
          vx =
            Math.min(0.88, Math.max(-0.88, (x - px) / (width * 0.55))) * speed;
          vy = -Math.sqrt(speed * speed - vx * vx);
          combo = 0;
          fx("hit");
          splash(x, y, "#acf", 4);
        }
        if (y > 492) {
          ready = true;
          fx("close");
          combo = 0;
          boost = 0;
          if (--lives === 0) lost();
          return;
        }
        const b = blocks.find(
          (b) => x > b.x - 8 && x < b.x + 54 && y > b.y - 8 && y < b.y + 28,
        );
        if (b) {
          if (oldY <= b.y - 8 || oldY >= b.y + 28) vy *= -1;
          else vx *= -1;
          fx("pop");
          splash(x, y, colors[b.c]);
          score += 10 * Math.min(++combo, 8);
          if (--b.hp <= 0) {
            blocks.splice(blocks.indexOf(b), 1);
            if (blocks.length % 7 === 3) bonuses.push({ x: b.x + 23, y: b.y });
          }
          if (!blocks.length) {
            won();
            return;
          }
        }
      }
    }
    function paint() {
      for (const b of blocks) {
        const g = ctx.createLinearGradient(0, b.y, 0, b.y + 20);
        g.addColorStop(0, "white");
        g.addColorStop(0.55, colors[b.c]);
        g.addColorStop(1, "#043c82");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, 46, 20, 5);
        ctx.fill();
        ctx.strokeStyle = b.hp > 1 ? "white" : "#affaff80";
        ctx.lineWidth = b.hp > 1 ? 3 : 1;
        ctx.stroke();
      }
      for (const b of bonuses) pearl(b.x, b.y, 10, 2);
      ctx.fillStyle = boost > 0 ? "#bfff4f" : "#aefbff";
      ctx.beginPath();
      ctx.roundRect(px - width / 2, 430, width, 14, 7);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.fillRect(px - width / 2 + 7, 432, width - 14, 3);
      pearl(x, y, 9, 0);
      ctx.fillStyle = "white";
      ctx.font = "14px Arial";
      ctx.textAlign = "left";
      ctx.fillText("♥ ".repeat(lives), 15, 467);
      if (ready) {
        ctx.textAlign = "center";
        ctx.fillText(t("Clique para lançar", "Click to launch"), 210, 391);
      }
    }
    return { aim, fire, move, paint };
  }
  function point(e) {
    const box = canvas.getBoundingClientRect();
    world.aim(
      ((e.clientX - box.left) * 420) / box.width,
      ((e.clientY - box.top) * 480) / box.height,
    );
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    point(e);
  };
  canvas.onpointermove = point;
  canvas.onpointerup = (e) => {
    if (!paused) {
      point(e);
      world.fire();
    }
  };
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
      keys[e.key] = true;
      if (e.key === " " && !paused) world.fire();
    }
  };
  canvas.onkeyup = (e) => (keys[e.key] = false);
  canvas.onblur = () => (keys = {});
  root.onkeydown = (e) => {
    if (e.key.toLowerCase() === "p" && !e.repeat) togglePause();
  };

  pause.onclick = togglePause;
  root.querySelector("[data-restart]").onclick = reset;
  function frame(now) {
    if (!canvas.isConnected) return;
    requestAnimationFrame(frame);
    if (
      document.hidden ||
      root.hidden ||
      !menu.hidden ||
      $("dialog[open]") ||
      !veil.hidden ||
      !root.classList.contains("focus")
    ) {
      if (!paused) togglePause();
      return;
    }
    if (paused && previous) return;
    const dt = Math.min(0.032, (now - previous) / 1000);
    previous = now;
    if (!paused) world.move(dt);
    ctx.clearRect(0, 0, 420, 480);
    world.paint();
    particles = particles.filter((p) => p.age < 0.62);
    for (const p of particles) {
      p.age += dt;
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      p.vy += dt * 460;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.age / 0.62);
      ctx.fillRect(p.x, p.y, 5, 5);
    }
    ctx.globalAlpha = 1;
    const text =
      t("Fase ", "Level ") +
      level +
      "  ·  " +
      score +
      " pts   ×" +
      Math.max(1, Math.min(combo, bubbleMode ? 6 : 8));
    if (text !== lastHUD) {
      record();
      hud.textContent = lastHUD = text;
    }
  }
  root.translateGame = () => {
    const pts = score + " pts";
    const [heading, body, label] = {
      start: [
        title(k),
        bubbleMode
          ? t(
              "Junte três bolhas da mesma cor. Use as paredes e derrube grupos suspensos. A cada sequência de erros o teto desce.",
              "Match three of the same color. Bank shots and drop hanging groups. Misses lower the ceiling.",
            )
          : t(
              "Quebre os blocos, pegue as esferas verdes e controle o ângulo da bola com a raquete. Você tem três vidas.",
              "Break bricks, catch green orbs and steer the ball with the paddle. You have three lives.",
            ),
        t("Jogar", "Play"),
      ],
      won: [
        t("Fase completa!", "Level complete!"),
        pts,
        t("Próxima fase", "Next level"),
      ],
      lost: [
        t("Fim de jogo", "Game over"),
        pts + " · " + highScore(k),
        t("Recomeçar", "Play again"),
      ],
      pause: [t("Pausa", "Paused"), pts, t("Continuar", "Resume")],
    }[mode];
    root.querySelector("small").textContent = gameHelp(k);
    root
      .querySelector("[data-restart]")
      .setAttribute("aria-label", t("Reiniciar", "Restart"));
    canvas.setAttribute("aria-label", title(k));
    pause.setAttribute("aria-label", paused ? label : t("Pausar", "Pause"));
    overlay.querySelector("b").textContent = heading;
    overlay.querySelector("p").textContent = body;
    overlay.querySelector("button").textContent = label;
    hud.textContent = lastHUD = lastHUD.replace(
      /^(Level|Fase)/,
      t("Fase", "Level"),
    );
  };
  reset();
  panel("start");
  requestAnimationFrame(frame);
}
