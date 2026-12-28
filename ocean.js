function aquarium(mini) {
  return (
    `<button class="pool" data-do="feed"><canvas></canvas><span>${t("Clique para alimentar", "Click to feed")}</span></button>` +
    (mini
      ? `<button data-go="fish">${title("fish")} <span class="external"></span></button>`
      : "")
  );
}
const tanks = new WeakMap();
function feed(canvas, e) {
  const state = tanks.get(canvas);
  if (!state) return;
  const box = canvas.getBoundingClientRect();
  if (state.food.length < 10)
    state.food.push({
      x: e.detail
        ? Math.min(box.width - 16, Math.max(16, e.clientX - box.left))
        : box.width / 2,
      age: 0,
      y: 4,
    });
}
function initTank(canvas) {
  const ctx = canvas.getContext("2d"),
    mini = !!canvas.closest("#reef");
  let w = 0,
    h = 0,
    last = 0,
    time = 0;
  const school = [],
    food = [],
    rings = [];
  tanks.set(canvas, { food });
  const colors = [
    ["#fff78f", "#ff9417", "#cc3213"],
    ["#ecffff", "#31ceef", "#085498"],
    ["#fcffc9", "#ffb235", "#c43b1f"],
    ["#fafaff", "#b3c7ff", "#5b57c6"],
    ["#f9ff9e", "#cfee21", "#368024"],
  ];
  function paintFish(f) {
    const [light, body, dark] = colors[f.i];
    const beat = Math.sin(f.phase),
      pulse = Math.sin(f.phase - 0.9);
    const turn = Math.cos(f.angle),
      tip = pulse * 4.5;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(Math.atan2(f.vy, Math.max(23, Math.abs(f.vx))) * turn * 0.86);
    ctx.scale(f.scale * (turn > 0 ? 1 : -1), f.scale);
    function path(d, paint, alpha = 1) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = paint;
      ctx.fill(new Path2D(d));
      ctx.globalAlpha = 1;
    }
    function dot(x, y, r, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    // Fins, torso and eyes are drawn in separate planes during a turn.
    const profile = Math.abs(turn);
    const squash = 0.12 + 0.88 * profile;
    if (profile < 0.7) {
      ctx.save();
      ctx.scale(1 - profile, 1);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        path(
          `M6 1Q15 ${-2 + beat * 3} 21 ${5 + beat * 3}Q14 12 6 6Z`,
          light,
          0.8,
        );
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.scale(squash, 1);
    ctx.transform(1, beat * 0.038, 0, 1, 0, 0);
    const fin = ctx.createLinearGradient(-39, 0, 2, 3);
    fin.addColorStop(0, light);
    fin.addColorStop(0.58, body);
    fin.addColorStop(1, dark);
    const fan = f.i === 0 || f.i === 3;
    if (fan) {
      path(
        `M-15 -1 Q-26 ${-18 + tip} -34 ${-11 + tip} Q-44 ${tip} -34 ${11 + tip} Q-26 ${17 + tip} -15 1`,
        "#132943",
        0.93,
      );
      path(
        `M-13 -1 Q-24 ${-16 + tip} -33 ${-9 + tip} Q-41 ${tip} -33 ${9 + tip} Q-24 ${15 + tip} -13 1`,
        fin,
      );
    } else {
      path(
        `M-11 -2 Q-23 ${-15 + tip} -38 ${-13 + tip} Q-30 ${tip} -39 ${15 + tip} Q-23 ${13 + tip} -11 2Z`,
        fin,
        0.92,
      );
    }
    for (let i = -2; i < 3; i++) {
      ctx.strokeStyle = "#ffffff66";
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-22, i * 3.6, -34, tip + i * (fan ? 4.2 : 6));
      ctx.stroke();
    }
    if (fan) {
      path("M-16 -3 Q-9 -19 0 -18 Q6 -17 11 -9Z", "#10253c");
      path("M-16 -3 Q-9 -17 0 -16 Q6 -15 11 -9Z", body);
    } else path("M-15 -3Q-12 -18 -16 -18Q-2 -19 9 -8L2 -4Z", body, 0.9);
    path("M-10 3Q-10 13 -16 15Q-2 16 5 7Z", body, 0.89);
    ctx.restore();
    ctx.save();
    ctx.scale(0.48 + 0.52 * Math.abs(turn), 1);
    const shade = ctx.createLinearGradient(0, -13, 0, 13);
    [dark, body, light, body, dark].forEach((v, i) =>
      shade.addColorStop([0, 0.31, 0.74, 0.95, 1][i], v),
    );
    path(
      "M-22 0C-11 -2 -11 -13 5 -12 Q19 -12 24 0 Q20 11 6 12 C-10 13 -10 3 -22 0",
      shade,
    );
    ctx.globalAlpha = 1;
    if (f.i === 2 || f.i === 4) {
      // Spots for the smaller fish.
      for (const [x, y, r] of [
        [-6, 1, 2.8],
        [0, -4, 2.2],
        [6, 3, 3.5],
        [7, -6, 1.6],
      ])
        dot(x, y, r, f.i === 2 ? "#ffefc7" : "#218e83");
    } else if (f.i === 1 || f.i === 3)
      path(
        "M-9 -7Q-5 0 -9 7L-4 10Q1 0 -3 -10ZM2 -12Q7 0 3 12L8 11Q13 0 7 -12Z",
        "#073359",
        0.73 * profile,
      );
    else {
      path(
        "M-11 -6Q-8 0 -11 6L-4 10Q2 4 -3 -11ZM4 -12Q9 0 5 12L11 11Q16 0 11 -11Z",
        "#222432",
        0.96 * profile,
      );
      path(
        "M-9 -8Q-6 0 -9 7L-5 10Q0 1 -4 -10ZM5 -12Q10 0 6 12L10 11Q15 0 10 -11Z",
        "#fffbe3",
        0.94 * profile,
      );
    }
    // Fine rows of scales catch the light when the flank turns.
    if (!mini) {
      ctx.lineWidth = 0.45;
      ctx.strokeStyle = "#ffffff4f";
      ctx.beginPath();
      for (let y = -5; y <= 5; y += 2.5) {
        for (let x = -7 + Math.abs(y); x < 9; x += 2) {
          ctx.moveTo(x, y - 1);
          ctx.quadraticCurveTo(x - 1.8, y, x, y + 1);
        }
      }
      ctx.stroke();
    }
    path("M-11 -5 Q2 -17 17 -7 Q6 -10 -11 -5", "#fff", 0.63);
    path(
      `M4 2 Q-2 ${6 + beat * 4} -8 ${9 + beat * 3} Q-6 0 4 2`,
      dark,
      0.67 * profile,
    );
    ctx.restore();
    function eye(x) {
      dot(x, -3, 3.6, "#fff7e3");
      dot(x + 0.3, -3, 2.65, "#09203c");
      dot(x + 1, -4, 0.96, "white");
    }
    eye(6 + 9 * profile);
    if (profile < 0.48) {
      ctx.globalAlpha = Math.min(1, (0.48 - profile) * 4);
      eye(-6 - 8 * profile);
      ctx.globalAlpha = 1;
    }
    const lip = 19 * profile;
    ctx.beginPath();
    ctx.moveTo(lip - 2, 2);
    ctx.quadraticCurveTo(lip, 5, lip + 2, 2);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  function ripple(x, y, age, scale) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      4 + age * scale,
      1.6 + age * scale * 0.41,
      0,
      0,
      Math.PI * 2,
    );
    ctx.globalAlpha = Math.max(0, 1 - age * 1.7);
    ctx.strokeStyle = "#ceffff";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }
  function tick(now) {
    if (!canvas.isConnected) return;
    requestAnimationFrame(tick);
    if (!veil.hidden || document.hidden || $("#prank").open) return;
    if (skipMotion() && last && food.length === 0 && now - last < 500) return;
    if (
      !canvas.clientWidth ||
      !canvas.clientHeight ||
      now - last < 1000 / (mini ? 32 : 50)
    )
      return;
    const dt = Math.min(0.044, (now - last) / 1000);
    last = now;
    time += dt;
    const ratio = Math.min(2, devicePixelRatio);
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.scale(ratio, ratio);
      school.length = 0;
      for (let i = 0; i < (mini ? 3 : 5); i++)
        school.push({
          x: w * [0.28, 0.68, 0.46, 0.73, 0.18][i],
          y: h * (0.23 + i * (mini ? 0.225 : 0.127)),
          i,
          scale:
            (mini ? 0.91 : Math.min(1.85, w / 305 + 0.2)) * (1 - i * 0.071),
          angle: i % 2 ? Math.PI : 0,
          phase: i * 4,
          vx: 0,
          vy: 0,
          timer: 0,
        });
    }
    // The reef is a still layer beneath the simulated school and caustics.
    ctx.clearRect(0, 0, w, h);
    const live = !skipMotion(),
      phase = live ? time : 0;
    for (let i = 0; i < 9; i++) {
      const x = w * (0.11 * i + 0.05 * Math.sin(phase * 0.5 + i));
      const ray = ctx.createLinearGradient(
        x - w * 0.065,
        0,
        x + w * 0.12,
        w * 0.045,
      );
      ray.addColorStop(0, "#efffff00");
      ray.addColorStop(0.49, "#e3ffff23");
      ray.addColorStop(1, "#efffff00");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.065, 0);
      ctx.lineTo(x + w * 0.12, 0);
      ctx.lineTo(x + w * 0.12 - h * 0.245, h);
      ctx.lineTo(x - w * 0.065 - h * 0.245, h);
      ctx.fill();
    }
    // Smooth, shallow caustics under the surface.
    ctx.lineWidth = 1;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      for (let col = 0; col <= 50; col++) {
        const y =
          3 +
          row * 3 +
          2.3 * Math.cos(col * 0.52 + phase * 1.8 + row) +
          1.8 * Math.sin(col * 0.93 - phase + row * 0.7);
        ctx.lineTo((w * col) / 50, y);
      }
      ctx.strokeStyle = "#e6ffff4a";
      ctx.stroke();
    }
    ctx.lineWidth = 0.95;
    for (let i = 0; i < (mini ? 23 : 54); i++) {
      const x = (i * 53) % w;
      const y = h - ((phase * (8 + (i % 11)) + i * 31) % h);
      const radius = (mini ? 0.68 : 1) * (0.8 + (i % 6) * 0.54);
      const bx = x + Math.sin(y * 0.05 + phase) * 4;
      ctx.beginPath();
      ctx.arc(bx, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "#e8ffff80";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(
        bx - radius * 0.35,
        y - radius * 0.46,
        radius * 0.22,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "#fff";
      ctx.fill();
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age > 0.62) rings.splice(i, 1);
      else ripple(r.x, r.y, r.age, 29);
    }
    for (let i = food.length - 1; i >= 0; i--) {
      const p = food[i];
      p.age += dt;
      p.y += dt * 25;
      if (live && p.age < 0.62) ripple(p.x, 6, p.age, 51);
      if (p.y > h - 5) {
        food.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, 7);
      ctx.fillStyle = "#ffd43a";
      ctx.fill();
      ctx.strokeStyle = "#ff922a";
      ctx.stroke();
    }
    // Assign each pellet to one swimmer and steer neighbors apart.
    const active = school.filter(
      (f) => !mini || f.i !== 0 || store.pet !== "off",
    );
    const chasing = new Map();
    for (const p of food) {
      let winner,
        distance = Infinity;
      for (const f of active) {
        if (chasing.has(f)) continue;
        const d = Math.hypot(p.x - f.x, p.y - f.y);
        if (d < distance) {
          distance = d;
          winner = f;
        }
      }
      if (winner) chasing.set(winner, p);
    }
    for (const f of active) {
      if (live || food.length) {
        const pellet = chasing.get(f);
        if ((f.timer -= dt) <= 0) {
          f.tx =
            f.x < w / 2
              ? w * (0.6 + Math.random() * 0.29)
              : w * (0.12 + 0.24 * Math.random());
          f.ty = h * (0.18 + Math.random() * 0.58);
          f.timer = 4 + Math.random() * 5;
        }
        let dx = (pellet?.x ?? f.tx) - f.x,
          dy = (pellet?.y ?? f.ty) - f.y;
        if (pellet && Math.hypot(dx, dy) < 21 * f.scale) {
          food.splice(food.indexOf(pellet), 1);
          if (live) rings.push({ x: pellet.x, y: pellet.y, age: 0 });
          fx("pop");
        }
        if (!pellet && Math.abs(dx) < 10) f.timer = 0;
        const a = 1 - Math.exp(-dt * (pellet ? 5 : 3.3));
        f.angle += ((dx > 0 ? 0 : Math.PI) - f.angle) * a;
        f.phase += dt * (pellet ? 13 : 6 + f.i * 0.9);
        const speed =
          (pellet ? 107 : mini ? 26 : 44) *
          (1 + 0.09 * Math.sin(f.phase) + 0.17 * Math.sin(time * 1.75 + f.i));
        f.vx += (Math.cos(f.angle) * speed - f.vx) * a;
        let avoid = 0;
        for (const other of active) {
          if (f === other) continue;
          const sep = f.y - other.y;
          const gap = Math.hypot((f.x - other.x) * 0.48, sep);
          const radius = (f.scale + other.scale) * 19;
          if (gap < radius)
            avoid += Math.sign(sep || f.i - other.i) * (radius - gap) * 4;
        }
        f.vy +=
          (Math.tanh(dy / 40) * speed * 0.66 +
            4 * Math.cos(f.phase * 0.34) +
            avoid * (pellet ? 0.28 : 1) -
            f.vy) *
          a;
        f.x = Math.min(
          w - 21 * f.scale,
          Math.max(21 * f.scale, f.x + f.vx * dt),
        );
        f.y = Math.min(h - 16, Math.max(15, f.y + f.vy * dt));
      }
      paintFish(f);
    }
  }
  requestAnimationFrame(tick);
}
