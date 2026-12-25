// Nạp sau mil-menu.js. Host đặt nhãn HTML, điều khiển vuốt và nội suy MilGoc.
(() => {
  "use strict";
  const { sin, cos, PI, min, max, abs, sqrt } = Math,
    tau = 2 * PI;
  const unit = (x) => max(0, min(1, x)),
    mix = (a, b, t) => a + (b - a) * t;
  function position(K, d) {
    const p = K.portrait || K.W < 720,
      h = K.bottom - K.top,
      t = min(abs(d), 2.5);
    const u = t * PI * 0.4,
      x = K.W / 2 + Math.sign(d) * sin(u) * (p ? K.W / 2 - 51 : K.W * 0.391);
    const s = min(K.W * 0.124, h * 0.089) * (1 - 0.49 * unit(t));
    const y = max(K.top + s + (26 + 32 * unit((0.9 - t) / 0.37)), K.top + h * (0.477 - 0.308 * cos(u)));
    return {
      x,
      y,
      s,
      alpha: (1 - 0.14 * t) * (1 - unit((t - 2.05) / 0.45)),
      lx: x,
      ly: y - s - 9 - (18 + 30 * unit((0.9 - t) / 0.37)),
    };
  }
  function ring(K, M) {
    const { X, Y, R, ice: I, gold: G } = K;
    for (const b of M.items) {
      const dx = b.x - X,
        dy = b.y - Y,
        l = Math.hypot(dx, dy) || 1,
        g = M.open * b.alpha;
      const point = (t) => [X + t * dx, Y + t * dy];
      const a = R / l,
        z = 1 - (b.s * 1.1) / l;
      if (z <= a) continue;
      K.line(...point(a), ...point(z), G, 0.53 * g);
      for (let j = 0; j < 17; j++) K.dot(...point(mix(a, z, (j + (K.time % 1)) / 17)), j % 3 ? I : G, g, 4);
    }
  }
  function pen(K, x, y, s, g, near, id) {
    const t = K.clock * 0.69 + K.time * 0.31,
      A = K.ice,
      B = K.white,
      C = id === "cho" ? K.red : K.gold;
    const hot = id === "cho" ? 1 + 0.22 * sin(K.time * 3.6) : 1;
    const n = unit(near),
      rich = n > 0.54 && s > 31;
    function L(a, b, c, d, col = A, v = 1) {
      K.line(x + a * s, y + b * s, x + c * s, y + d * s, col, v * g);
    }
    function P(points, col = A, v = 1) {
      for (let i = 1; i < points.length; i++) L(...points[i - 1], ...points[i], col, v);
    }
    function D(a, b, col = B, v = 1, r = 0.098) {
      K.dot(x + s * a, y + s * b, col, g * v, max(2.4, r * s));
    }
    function O(a, b, rx, ry, col = A, v = 0.8, rot = 0, start = 0, len = tau, count = 28) {
      K.arc(x + s * a, y + s * b, rx * s, ry * s, start, len, col, v * g, rot, count);
    }
    function spark(a, b, c = C, k = 0.13) {
      D(a, b, c, hot * 1.45, k * 2);
      D(a, b, B, 1.42, 0.068);
      L(a - k, b, a + k, b, c, 0.92);
      L(a, b - k * 0.57, a, b + k * 0.57, B, 0.78);
    }
    function sweep(f, N, col, v) {
      let last = f(0);
      for (let i = 1; i <= N; i++) {
        const next = f(i / N);
        L(...last, ...next, col, v);
        last = next;
      }
    }
    return { L, P, D, O, spark, sweep, t, A, B, C, n, rich, hot };
  }
  function item(K, id, x, y, s, g, near = 0) {
    const { L, P, D, O, spark, t, A, B, C } = pen(K, x, y, s, g, near, id);
    O(0, 0, 1, 1, C, 0.64, 0, 0, tau, 64);
    for (let i = 0; i < 36; i++) {
      const u = (i * tau) / 36 + t * 0.08;
      if (i % 3 === 0) D(cos(u), sin(u), C, 1, 0.16);
      L(0.91 * cos(u), 0.91 * sin(u), 0.96 * cos(u), 0.96 * sin(u), A, 0.69);
    }
    if (id === "tram") {
      P(
        [
          [-0.56, 0.45],
          [-0.56, -0.12],
          [0, -0.57],
          [0.56, -0.12],
          [0.56, 0.45],
          [-0.56, 0.45],
        ],
        B,
        1.35,
      );
      P(
        [
          [-0.7, -0.12],
          [0, -0.7],
          [0.7, -0.12],
        ],
        K.red,
        2,
      );
      for (let j = -2; j <= 2; j++) L(j * 0.17, 0, j * 0.17, 0.31, C, 1.4);
      L(-0.34, 0, 0.34, 0, C, 1.6);
      spark(0.57, -0.52);
    } else if (id === "hom") {
      O(0, 0, 0.64, 0.64, B, 1.2);
      for (let i = 0; i < 12; i++)
        L(
          0.51 * cos((i * PI) / 6),
          0.51 * sin((i * PI) / 6),
          0.6 * cos((i * PI) / 6),
          0.6 * sin((i * PI) / 6),
          C,
        );
      P(
        [
          [-0.28, -0.21],
          [0, 0],
          [0.1, -0.46],
        ],
        C,
        1.8,
      );
      spark(0, 0);
      L(0, 0, 0.53 * sin(t), -0.53 * cos(t), K.red);
    } else if (id === "viec") {
      for (const k of [-1, 1]) {
        P(
          [
            [0, 0.51],
            [k * 0.59, 0.51],
            [k * 0.59, -0.12],
            [k * 0.68, -0.12],
            [k * 0.68, -0.32],
            [0, -0.32],
          ],
          B,
          1.35,
        );
        L(k * 0.1, -0.32, k * 0.1, 0.51, C, 1.7);
        O(k * 0.21, -0.48, 0.24, 0.13, K.red, 1.65, k * -0.5);
      }
      L(-0.6, -0.12, 0.6, -0.12, C);
      spark(0, -0.32);
    } else if (id === "cho") {
      for (let i = 1; i <= 3; i++) O(0, -0.11, i * 0.19, 0.48, C, 1.2);
      for (const j of [-1, 1]) L(-0.31, -0.11 + j * 0.46, 0.31, -0.11 + j * 0.46, B, 1.6);
      L(0, 0.36, 0, 0.74, C, 2);
      spark(0, 0.52);
    } else {
      for (let j = 0; j < 3; j++) {
        const u = (j - 1) * 0.43,
          v = j === 1 ? -0.36 : 0;
        O(u, v, 0.16, 0.16, B, 1.5);
        O(u, v + 0.54, 0.26, 0.29, C, 1.45, 0, PI, PI);
        spark(u, v - 0.31, C, 0.071);
      }
    }
  }
  function layout(K, n) {
    const W = K.W,
      X = W / 2,
      p = K.portrait || W < 820,
      top = K.top,
      H = K.bottom - top;
    const rows = p && n > 2 ? 2 : 1,
      cols = p ? min(2, n) : n;
    const s = min(p ? 34 : 51, H * 0.045),
      title = { x: X, y: top + 6 },
      sat = { x: X, y: top + 61 + s, s };
    const start = sat.y + s + 22,
      gap = p ? 14 : 19;
    const h = p
      ? min(rows === 2 ? 187 : 219, max(138, (K.bottom - start - 168 - gap * (rows - 1)) / rows))
      : min(224, H * 0.34);
    const end = start + rows * h + (rows - 1) * gap;
    const r = p ? min(W * 0.18, (K.bottom - end - 12) / 2.58) : min(W * 0.081, H * 0.151);
    const core = { x: X, y: p ? end + 1.4 * r + 5 : top + H * 0.56, r: max(1, r) };
    const space = r * 2.54;
    const w = p
      ? (W - 32 - gap) / 2
      : min(n === 3 ? (W - 76) / 3 : 342, (W - space - 68 - gap * (n - 2)) / n);
    const blocks = Array.from({ length: n }, (_, i) => {
      const j = Math.floor(i / cols),
        m = min(cols, n - j * cols),
        u = (i % cols) - (m - 1) / 2;
      if (p) return { x: X + u * (w + gap) - w / 2, y: start + j * (h + gap), w, h };
      const mid = u === 0;
      return {
        x: mid
          ? X - w / 2
          : X + Math.sign(u) * (space / 2 + (Math.ceil(abs(u)) - 1) * (w + gap) + w / 2) - w / 2,
        y: mid ? K.bottom - h - 5 : core.y - h / 2 + 18 * abs(u),
        w,
        h,
      };
    });
    if (!p && n === 3) {
      core.r = min(r, (K.bottom - h - start - 20) / 2.6);
      core.y = start + core.r * 1.37;
      blocks[2].x = X + max(space / 2, w / 2 + gap);
      blocks[0].x = W - blocks[2].x - w;
    }
    return { sat, title, core, blocks };
  }
  function stage(K, M) {
    const { sat: s, blocks } = M;
    for (const b of blocks) {
      const g = unit(M.open) * unit(b.open),
        x = b.x + b.w / 2,
        y = b.y;
      if (y > blocks[0].y + b.h * 0.82 || (!K.portrait && blocks.length === 3 && x === s.x)) continue;
      for (let j = -1; j <= 1; j++) K.line(s.x, s.y + s.s, x + j * 7, y, K.gold, g * (j ? 0.29 : 0.75));
      const a = (K.time * 0.51 + x * 0.007) % 1;
      K.dot(mix(s.x, x, a), mix(s.y + s.s, y, a), K.white, g, 7);
      K.dot(x, y, K.gold, g * 1.9, 11);
    }
  }
  function block(K, b, data, g, hot) {
    const { x, y, w, h } = b,
      f = unit(b.open);
    if (!f) return;
    const { white: W, ice: I, red: R } = K,
      C = data.xau ? R : [0.36, 0.84, 0.95],
      G = data.xau ? R : K.gold;
    const t = K.time,
      gain = g * f * (1 + 0.55 * hot);
    const L = (a, b, c, d, col = C, k = 1) => K.line(x + a, y + b, x + c, y + d, col, gain * k);
    const D = (a, b, col, k, r) => K.dot(x + a, y + b, col, gain * k, r);
    const A = (a, b, r, start, len, col, k, N = 48) =>
      K.arc(x + a, y + b, r, r, start, len, col, gain * k, 0, N);
    for (const j of [-1, 1]) {
      const e = w / 2 + j * (w / 2 - 11),
        v = w / 2 + (j * w) / 2;
      const q = unit(f * 3),
        z = unit(f * 3 - 1),
        l = unit(f * 3 - 2);
      L(w / 2, 0, mix(w / 2, e, q), 0, C, 0.72);
      L(e, 0, mix(e, v, z), 11 * z, C, 1.4);
      L(v, 11, v, 11 + (h - 22) * z, C, 0.42);
      L(v, h - 11, mix(v, e, l), h - 11 + 11 * l, C, 1.5);
      L(e, h, mix(e, w / 2, l), h, C, 0.72);
      L(v, 11, v, 11 + 18 * z, W, 0.97);
      L(e, h, e - j * 22 * l, h, G, 1.2);
      D(e, 0, C, z, 5);
      const scan = 14 + (h - 28) * ((t * 0.23 + x * 0.001) % 1);
      D(v, scan, C, z * 1.45, 8);
      for (let i = 0; i < 7; i++) L(v, h - 20 - i * 4, v - j * (i % 3 ? 3 : 6), h - 20 - i * 4, C, l * 0.6);
    }
    for (let j = -6; j <= 6; j++) {
      const u = w * 0.5 + j * 4;
      L(u, 0, u, -(8 - abs(j)), G, 0.98);
    }
    for (const j of [-1, 1]) {
      const u = (w * (1 + j)) / 2;
      L(u - j * 4, 14, u - j * 4, 46, G, 0.8);
      L(u - j * 4, 14, u - j * 14, 4, G, 1);
      L(u - j * 14, 4, u - j * 40, 4, G, 0.8);
      D(u - j * 5, h - 13, G, 1.4, 6);
    }
    L(14, 107, w - 14, 107, G, 0.33);
    const a = unit((f - 0.38) / 0.62);
    if (!a) return;
    const X = w / 2,
      Y = (h + 108) / 2,
      r = min(35, (h - 126) / 2),
      m = w - 38;
    const raw = data.v || [],
      kind = data.kieu;
    const v =
      raw.length > 240
        ? Array.from({ length: 240 }, (_, i) => raw[Math.round((i * (raw.length - 1)) / 239)])
        : raw;
    const n = v.length;
    const bottom = Y + r * 0.82;
    const polar = (angle, d = r) => [X + d * cos(angle), Y + d * sin(angle)];
    for (let i = 0; i < 5; i++) L(w - 43 + i * 5, 7, w - 40 + i * 5, 4, C, a * (0.4 + i * 0.15));
    if (kind === "cot" || kind === "song") {
      const peak = max(0.000001, ...v),
        bars = kind === "cot";
      const dx = m / max(1, n - (bars ? 0 : 1));
      L(19, bottom, w - 19, bottom, C, 0.5 * a);
      let prev;
      v.forEach((value, i) => {
        const x = 19 + (i + (bars ? 0.5 : 0)) * dx,
          y = bottom - (a * 1.68 * r * value) / peak;
        const last = i === n - 1;
        if (bars) {
          const d = min(10, Math.floor(420 / n), max(2, Math.floor(dx * 0.68)));
          for (let j = 0; j < d; j++)
            L(x + j - d / 2, y, x + j - d / 2, bottom, last ? G : C, last ? 1.18 : 0.53);
          L(x - d / 2, y, x + d / 2, y, last ? G : W, 1);
        } else {
          if (prev) L(...prev, x, y, C, 1.35);
          if (i % max(1, Math.ceil(n / 32)) === 0) L(x, y, x, bottom, C, 0.26);
          prev = [x, y];
        }
        if (last) D(x, y, G, 1.7 * a, 9);
      });
    } else if (kind === "vong" || kind === "gio") {
      const clock = kind === "gio",
        start = clock ? -PI / 2 : PI * 0.73,
        len = clock ? tau : PI * 1.54;
      A(X, Y, r, start, len * a, C, 0.76);
      for (let i = 0; i <= 40 * a; i++) {
        const angle = start + (len * i) / 40;
        L(...polar(angle, r * 0.83), ...polar(angle, r * (i % 5 ? 0.94 : 1.06)), C, 0.8);
      }
      if (clock) {
        const minute = v[1] / 60,
          hour = (v[0] + minute) / 12;
        L(X, Y, ...polar(start + hour * tau, r * 0.51), W, 1.65);
        L(X, Y, ...polar(start + minute * tau, r * 0.76), G, 1.6);
      } else {
        const q = len * unit(data.pct) * a;
        for (let i = 0; i < 3; i++) A(X, Y, r * 0.74 - i, start, q, C, 1.05);
        L(...polar(start + len, r * 0.54), ...polar(start + len, r * 1.16), G, 2);
        D(...polar(start + q, r * 0.74), W, 1.65, 7);
      }
      D(X, Y, G, 1.5, 6);
    } else if (kind === "chong") {
      const n = min(8, v[0]);
      for (let j = 0; j < n; j++) {
        const y = Y + (0.5 * (n - 1) - j) * r * 0.18 * a;
        for (const k of [-1, 1]) {
          L(X - r * 1.34, y, X, y + k * r * 0.39, j === n - 1 ? G : C, 1);
          L(X, y + k * r * 0.39, X + r * 1.34, y, j === n - 1 ? G : C, 1);
        }
      }
    } else {
      const net = kind === "mang",
        count = min(360, v[1]);
      const cols = Math.ceil(sqrt((count * m) / (2 * r))),
        rows = Math.ceil(count / cols);
      let prev;
      for (let i = 0; i < count; i++) {
        const on = i < Math.round(v[0] * a);
        const u = net
          ? polar((i * tau) / count, r * 0.82)
          : [
              X + (((i % cols) - (cols - 1) / 2) * m) / cols,
              Y + ((Math.floor(i / cols) - (rows - 1) / 2) * 2 * r) / rows,
            ];
        if (net && i < 240) {
          L(X, Y, ...u, C, on ? 0.9 : 0.28);
          if (prev) L(...prev, ...u, C, 0.55);
          prev = u;
        }
        D(...u, on ? G : C, on ? 1.75 : 0.46, net ? 9 : min(10, m / cols));
      }
      if (net && prev) {
        L(...prev, ...polar(0, r * 0.82), C, 0.55);
        D(X, Y, W, 2, 12);
      }
    }
  }
  window.MilMenu = window.MilMenu || {};
  window.MilMenu.nam2027 = { layout: position, stage: ring, item };
  window.MilTang2 = window.MilTang2 || {};
  window.MilTang2.nam2027 = { layout, stage, block };
})();

