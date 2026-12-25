// Menu riêng của từng giao diện, hình do ChatGPT vẽ
// MilMenu • Coordinates in CSS pixels. K.bottom is a y coordinate.
// K.bottom = K.H - bottomInset. K.R must be the visible core radius.
// Landscape preview radii as fractions of (K.bottom - K.top):
// jarvis .208, core .163, arch .153, earth .137. Shrink around (X,Y)
// during the host's opening transition. Portrait uses native radii.
// The host draws text at (lx,ly), horizontally centered, top aligned.
// Pick ONE active label (nearest d, break ties by index). At a half-step
// the other label is already small. Draw stage once, then the five items.
// The host owns swipe, task collapse, easing of item positions and text.
(() => {
  "use strict";
  const { sin, cos, PI, abs, min, max, sqrt, hypot } = Math,
    TAU = 2 * PI;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const mix = (a, b, t) => a + (b - a) * t;
  const fract = (x) => x - Math.floor(x);
  const brass = (K) => K.gold || [1, 0.6, 0.27];
  // Half-step control stations. Columns describe portrait elevation
  // and the bank of each track. A monotone cubic keeps each swipe continuous.
  const routes = [
    [[0.825, 0.74, 0.573, 0.39, 0.22, 0.08], 0],
    [[0.176, 0.214, 0.377, 0.548, 0.72, 0.866], 0],
    [[0.816, 0.73, 0.611, 0.405, 0.186, 0.079], 0.045],
    [[0.19, 0.25, 0.409, 0.58, 0.735, 0.86], -0.064],
  ];
  const heights = [
    [0.811, 0.75, 0.59, 0.423, 0.295, 0.22],
    [0.115, 0.15, 0.292, 0.48, 0.64, 0.73],
    [0.817, 0.762, 0.695, 0.623, 0.48, 0.32],
    [0.161, 0.197, 0.302, 0.47, 0.619, 0.693],
  ];
  const mobileX = [
    [0, 0.59, 0.927, 1, 0.84, 0.46],
    [0, 0.59, 0.99, 0.834, 0.563, 0.32],
    [0, 0.595, 0.812, 0.91, 1, 0.82],
    [0, 0.6, 0.96, 0.99, 0.82, 0.47],
  ];
  function path(a, t) {
    const i = min(4, Math.floor(t)),
      u = t - i;
    const slope = (j) => {
      if (j === 0) return a[1] - a[0];
      if (j === 5) return a[5] - a[4];
      const l = a[j] - a[j - 1],
        r = a[j + 1] - a[j];
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    };
    return mix(a[i], a[i + 1], smooth(u)) + u * (1 - u) * ((1 - u) * slope(i) - u * slope(i + 1));
  }
  function position(theme, K, d) {
    const w = K.W,
      h = K.bottom - K.top,
      t = min(abs(d), 2.5),
      side = Math.sign(d);
    const narrow = K.portrait || w < 720,
      mid = w / 2;
    const route = routes[theme],
      q = t * 2;
    const dx = narrow
      ? (mid - 49) * path(mobileX[theme], q)
      : min(mid - 52, h * 1.16) * path([0, 0.216, 0.43, 0.624, 0.814, 1], q);
    const bank = narrow ? route[1] * sin(t * 1.48) : [0, 0.021, 0.12, -0.147][theme] * sin(t * 1.14);
    const elevation = path(narrow ? route[0] : heights[theme], q) + side * bank;
    const unit = narrow
      ? min(w * 0.136, h * 0.081)
      : min(w * 0.058, h * [0.114, 0.099, 0.109, 0.108][theme]);
    const s = unit * path([1, 0.732, 0.596, 0.506, 0.445, 0.395], q);
    const x = mid + side * dx;
    const gap = clamp(s * 0.21, 7, 15);
    const above = theme === 3 || theme === 1;
    const y = clamp(
      K.top + h * elevation,
      K.top + s + (above ? gap + 52 : 5),
      K.bottom - s - (above ? 5 : gap + 52)
    );
    const lx = clamp(x, 47, w - 47);
    const ly = above ? y - s - gap - 48 + 30 * smooth((t - 0.5) / 0.37) : y + s + gap;
    return { x, y, s, alpha: (1 - 0.47 * smooth(t / 2.4)) * (1 - smooth((t - 2.035) / 0.465)), lx, ly };
  }
  // Local drawing coordinates are fractions of the item's radius.
  function pen(K, x, y, s, g, near, id) {
    const t = K.clock * 0.69 + K.time * 0.31,
      A = K.ice,
      B = K.white,
      C = id === "cho" ? K.red : brass(K);
    const hot = id === "cho" ? 1 + 0.22 * sin(K.time * 3.6) : 1;
    const n = clamp(near),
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
    function O(a, b, rx, ry, col = A, v = 0.8, rot = 0, start = 0, len = TAU, count = 28) {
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
  // 01 — filaments. Each strand follows a related, slightly out-of-phase path.
  function weave(K, id, x, y, s, g, near) {
    const { L, P, D, O, spark, sweep, t, A, B, C, n, rich, hot } = pen(K, x, y, s, g, near, id);
    const flow = t * (0.35 + 0.49 * n),
      thick = rich ? 7 : 4;
    function silk(curve, steps = 32, color = A, count = thick) {
      for (let i = 0; i < count; i++) {
        const k = i / (count - 1) - 0.5;
        sweep((u) => curve(u, k), steps, i === 0 ? B : color, i === 0 ? 0.97 : 0.44);
      }
      spark(...curve(fract(flow * 0.26), 0), C, 0.082);
    }
    if (id === "tram") {
      silk((u, k) => {
        const a = u * TAU,
          r = 0.606 + 0.19 * sin(3 * a + flow + k * 2.1) + k * 0.13;
        return [r * cos(a), r * sin(a)];
      }, 49);
      O(0, 0, 0.28, 0.28, C, 1.2, 0, flow, 5.4, 29);
      spark(0, 0, C, 0.17);
    } else if (id === "hom") {
      silk(
        (u, k) => {
          const a = PI + u * PI;
          return [(0.525 + k * 0.124) * cos(a), 0.128 + (0.55 + k * 0.142) * sin(a)];
        },
        20,
        C
      );
      for (let i = 0; i < 9; i++) {
        const a = PI + (i * PI) / 8,
          r = 0.78 + 0.078 * sin(flow + 3 * i);
        L(0.655 * cos(a), 0.12 + 0.655 * sin(a), r * cos(a), 0.12 + r * sin(a), C, 1.23);
      }
      silk((u, k) => [1.72 * u - 0.86, 0.231 + 0.103 * sin(u * TAU + flow + k * 2.8) + 0.17 * k], 26);
      L(-0.51, 0.456, 0.51, 0.456, B, 0.93);
      L(-0.19, 0.6, 0.19, 0.6, C, 1);
    } else if (id === "viec") {
      P(
        [
          [-0.79, 0.57],
          [-0.79, -0.55],
          [-0.24, -0.55],
          [-0.04, -0.31],
          [0.8, -0.31],
          [0.8, 0.57],
          [-0.79, 0.57],
        ],
        B,
        1.28
      );
      silk(
        (u, k) => [1.58 * u - 0.79, 0.23 - 0.48 * u + 0.145 * sin(6.28 * u + flow + k * 3) + 0.26 * k],
        24
      );
      P(
        [
          [-0.47, -0.59],
          [-0.47, -0.76],
          [0.59, -0.76],
          [0.59, -0.31],
        ],
        A,
        0.78
      );
      L(-0.56, 0.391, 0.33, 0.391, C, 1.26);
    } else if (id === "cho") {
      for (const sign of [-1, 1]) {
        silk(
          (u, k) => [sign * (0.6 * cos(PI * u) + k * 0.29 * sin(PI * u)), u * 1.34 - 0.67],
          20,
          K.red,
          4
        );
        O(0, sign * 0.68, 0.63, 0.12, B, 1.12, 0, 0, TAU, 25);
      }
      spark(0, 0.49, K.red, 0.26);
      D(0, 0.24 * sin(flow * 3), K.red, hot, 0.19);
    } else {
      for (let i = -1; i <= 1; i++) {
        const a = i * 0.508,
          b = abs(i) * 0.155,
          r = i ? 0.153 : 0.226;
        O(a, b - 0.4, r, r, i ? A : B, 1.24, 0, 0, TAU, 24);
        silk(
          (u, k) => [
            a + (i ? 0.352 : 0.485) * cos(PI * u),
            0.53 - 0.506 * sin(PI * u) + b * 0.53 + k * 0.125,
          ],
          19,
          i ? A : C,
          4
        );
      }
    }
  }
  // 02 — radial reactor mechanisms.
  function reactor(K, id, x, y, s, g, near) {
    const { L, P, D, O, spark, sweep, t, A, B, C, n, rich, hot } = pen(K, x, y, s, g, near, id);
    const spin = t * (0.18 + 0.28 * n);
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + spin;
      O(0, 0, 0.92, 0.92, i ? A : C, 0.89, 0, a, 1.46, 16);
      if (rich)
        for (let j = 0; j < 11; j++) {
          const h = a + j * 0.13;
          L(0.85 * cos(h), 0.85 * sin(h), 0.91 * cos(h), 0.91 * sin(h), A, 0.67);
        }
    }
    if (id === "tram") {
      for (let i = 0; i < 6; i++) {
        const a = -spin + (i * PI) / 3;
        const v = (r, a) => [r * cos(a), r * sin(a)];
        P(
          [v(0.34, a), v(0.69, a + 0.27), v(0.69, a + 0.98), v(0.37, a + 0.64), v(0.34, a)],
          i % 2 ? A : B,
          1.13
        );
        D(...v(0.53, a + 0.51), A, 1.1, 0.15);
      }
      O(0, 0, 0.24, 0.24, C, 1.33);
      spark(0, 0, C, 0.125);
    } else if (id === "hom") {
      O(0, 0.12, 0.62, 0.62, B, 1.16, 0, PI * 0.95, PI * 1.1, 43);
      for (let i = 0; i <= 14; i++) {
        const a = PI + (i * PI) / 14;
        L(
          0.5 * cos(a),
          0.12 + 0.5 * sin(a),
          0.61 * cos(a),
          0.12 + 0.61 * sin(a),
          i > 10 ? K.red : A,
          1.2
        );
      }
      const a = -0.78 + 0.28 * sin(t * 1.23);
      L(0, 0.12, 0.71 * cos(a), 0.12 + 0.71 * sin(a), C, 1.6);
      spark(0, 0.12, C, 0.1);
      for (let j = 0; j < 3; j++)
        L(-0.35 + 0.25 * j, 0.39, -0.16 + 0.25 * j, 0.39, j === 2 ? C : B, 1.3);
    } else if (id === "viec") {
      for (let i = 0; i < 3; i++) {
        const b = -0.41 + i * 0.398;
        P(
          [
            [-0.57, b],
            [-0.488, b + 0.072],
            [-0.333, b - 0.094],
          ],
          i === 2 ? C : B,
          1.46
        );
        L(-0.18, b, 0.5, b, A, 1.3);
        for (let j = 0; j < 8; j++)
          L(
            -0.16 + j * 0.081,
            b + 0.079,
            -0.119 + j * 0.081,
            b + 0.079,
            j < 7 - i * 2 ? B : A,
            j < 7 - i * 2 ? 0.99 : 0.27
          );
      }
      spark(0.37 * sin(spin * 3) + 0.04, -0.008, A, 0.105);
    } else if (id === "cho") {
      for (let i = 0; i < 3; i++) {
        const r = 0.76 - 0.058 * i;
        P(
          [
            [0, -r],
            [0.88 * r, 0.58 * r],
            [-0.88 * r, 0.58 * r],
            [0, -r],
          ],
          i ? K.red : B,
          hot * (i ? 0.93 : 1.29)
        );
      }
      L(0, -0.31, 0, 0.045, B, 1.58);
      spark(0, 0.24, K.red, 0.089);
    } else {
      const v = Array.from({ length: 5 }, (_, i) => [
        0.56 * cos((i * TAU) / 5 - spin * 0.37),
        0.56 * sin((i * TAU) / 5 - spin * 0.37),
      ]);
      v.forEach(([u, w], i) => {
        L(u * 0.31, w * 0.31, u * 0.78, w * 0.78, A, 1);
        O(u, w, 0.119, 0.119, i === 0 ? C : B, 1, 0, 0, TAU, 16);
        D(u, w, A, 1.32, 0.13);
      });
      O(0, 0, 0.202, 0.202, C, 1.3);
      spark(0, 0, B, 0.11);
    }
  }
  // 03 — a campus of five different structures in axonometric projection.
  function building(K, id, x, y, s, g, near) {
    const { L, P, D, O, spark, sweep, t, A, B, C, n, rich, hot } = pen(K, x, y, s, g, near, id);
    const a = 0.49 + 0.095 * sin(t * 0.56) * n + K.mx * 0.046;
    const iso = (u, v, h) => [u * cos(a) - v * sin(a), 0.34 * (u * sin(a) + v * cos(a)) - h];
    function edge(p, q, c = A, k = 0.84) {
      L(...iso(...p), ...iso(...q), c, k);
    }
    function floor(u, v, h, w, d, c, k) {
      const corners = [
        [-w, -d],
        [w, -d],
        [w, d],
        [-w, d],
        [-w, -d],
      ];
      P(
        corners.map(([a, b]) => iso(u + a, v + b, h)),
        c,
        k
      );
    }
    floor(0, 0, -0.521, 0.63, 0.43, B, 1);
    floor(0, 0, -0.566, 0.63, 0.43, A, 0.65);
    if (id === "tram") {
      // Gable, clerestory, recessed door.
      for (const v of [-0.362, 0.362]) {
        P(
          [
            [-0.5, -0.51],
            [-0.5, 0.216],
            [0, 0.68],
            [0.5, 0.216],
            [0.5, -0.51],
          ].map(([u, h]) => iso(u, v, h)),
          B,
          1.08
        );
      }
      for (let i = -6; i <= 6; i++) {
        const u = i * 0.093,
          h = 0.687 - 0.93 * abs(u);
        edge([u, -0.432, h], [u, 0.432, h], K.red, i % 3 ? 0.79 : 1.65);
      }
      for (let j = -2; j <= 2; j++) edge([0.5, 0.158 * j, -0.5], [0.5, 0.158 * j, 0.21], A, 0.87);
      P(
        [
          [-0.34, -0.51],
          [-0.34, 0.012],
          [-0.04, 0.012],
          [-0.04, -0.51],
        ].map(([u, h]) => iso(u, 0.369, h)),
        C,
        1.36
      );
      spark(...iso(0, 0.43, 0.68), K.red, 0.084);
    } else if (id === "hom") {
      // Three rising office volumes double as a bar chart.
      for (let i = 0; i < 3; i++) {
        const u = i * 0.414 - 0.414,
          h = 0.06 + i * 0.33 + 0.051 * n * sin(t + i);
        for (const j of [-1, 1])
          for (const k of [-1, 1])
            edge([u + 0.15 * j, 0.24 * k, -0.52], [u + 0.15 * j, 0.24 * k, h], B, 1.07);
        for (let z = -0.41; z < h; z += rich ? 0.097 : 0.183) floor(u, 0, z, 0.15, 0.24, A, 0.51);
        floor(u, 0, h, 0.15, 0.24, C, 1.41);
        if (i === 2) spark(...iso(u, 0.24, h), C);
      }
    } else if (id === "viec") {
      // An exploded set of slabs with a moving section cut.
      for (let i = 0; i < 4; i++) {
        const h = -0.31 + i * (0.302 + 0.027 * n * sin(t * 1.4)),
          offset = i % 2 ? 0.095 : -0.095;
        floor(offset, 0, h, 0.54, 0.38, i === 2 ? C : B, 1.27);
        for (let j = -2; j <= 2; j++)
          edge([offset + 0.2 * j, -0.38, h], [offset + 0.2 * j, 0.38, h], A, 0.58);
        edge([offset - 0.54, 0, h], [offset + 0.54, 0, h], A, 0.72);
      }
      for (const u of [-0.39, 0.39])
        for (const v of [-0.31, 0.31]) edge([u, v, -0.52], [u, v, 0.7], A, 0.77);
      const h = 0.37 * sin(t * 1.6) + 0.1;
      floor(0, 0, h, 0.68, 0.465, K.red, 1.62);
      spark(...iso(0.68, 0.46, h), K.red);
    } else if (id === "cho") {
      // Inspection gate with a suspended check mark.
      for (const j of [-1, 1]) {
        for (const k of [-1, 1]) edge([j * 0.52, k * 0.19, -0.5], [j * 0.52, k * 0.19, 0.55], B, 1);
        for (let i = 0; i < 5; i++) floor(j * 0.52, 0, -0.45 + i * 0.22, 0.054, 0.2, A, 0.55);
      }
      floor(0, 0, 0.59, 0.64, 0.27, B, 1.23);
      floor(0, 0, 0.51, 0.64, 0.27, K.red, hot);
      for (let i = 0; i < 3; i++)
        P(
          [
            [-0.341, -0.031 + i * 0.043],
            [-0.107, 0.17 + i * 0.043],
            [0.346, -0.321 + i * 0.043],
          ],
          i ? K.red : B,
          1.34 * hot
        );
      spark(0.346, -0.32, K.red);
    } else {
      // Forum: radial columns supporting a ribbed dome.
      O(0, 0.51, 0.624, 0.19, B, 1);
      O(0, 0.072, 0.7, 0.221, C, 1);
      for (let i = 0; i < 14; i++) {
        const th = (i * TAU) / 14;
        L(0.599 * cos(th), 0.51 + 0.19 * sin(th), 0.67 * cos(th), 0.07 + 0.21 * sin(th), A, 0.82);
        sweep(
          (u) => [
            0.69 * cos(th) * cos((u * PI) / 2),
            0.07 + 0.216 * sin(th) * cos((u * PI) / 2) - 0.66 * sin((u * PI) / 2),
          ],
          rich ? 13 : 7,
          i % 3 ? A : B,
          0.68
        );
      }
      spark(0, -0.59, C);
    }
  }
  // 04 — five free-flying instruments. Their silhouettes are intentionally
  // asymmetric; the angle of the arrays follows the Earth-facing receiver.
  function craft(K, id, x, y, s, g, near) {
    const { L, P, D, O, spark, sweep, t, A, B, C, n, rich, hot } = pen(K, x, y, s, g, near, id);
    function wing(a, b, w, h, theta) {
      const p = (u, v) => [a + u * cos(theta) - v * sin(theta), b + u * sin(theta) + v * cos(theta)];
      P([p(-w, -h), p(w, -h), p(w, h), p(-w, h), p(-w, -h)], A, 1.13);
      const N = rich ? 8 : 4;
      for (let j = 1; j < N; j++)
        L(...p(w * ((2 * j) / N - 1), -h), ...p(w * ((2 * j) / N - 1), h), A, 0.63);
      L(...p(-w, 0), ...p(w, 0), B, 0.87);
    }
    const turn = 0.1 * n * sin(t * 0.86);
    if (id === "tram") {
      for (const j of [-1, 1]) {
        L(j * 0.19, 0.03, j * 0.73, 0.03, C, 1.25);
        wing(j * 0.595, 0.03, 0.281, 0.241, turn);
      }
      P(
        [
          [-0.197, -0.35],
          [0.197, -0.35],
          [0.197, 0.38],
          [-0.197, 0.38],
          [-0.197, -0.35],
        ],
        B,
        1.18
      );
      for (let j = -2; j <= 2; j++) O(0, 0.141 * j, 0.196, 0.061, j ? A : C, 0.94, 0, 0, TAU, 15);
      L(0, -0.35, 0, -0.691, B, 1.1);
      spark(0, -0.691, C, 0.108);
      P(
        [
          [-0.177, 0.45],
          [-0.275, 0.61],
          [0.275, 0.61],
          [0.177, 0.45],
        ],
        C,
        1
      );
    } else if (id === "hom") {
      // Solar observatory.
      const angle = turn - 0.42;
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + angle;
        L(0.34 * cos(a), 0.34 * sin(a), 0.48 * cos(a), 0.48 * sin(a), C, 1.4);
        if (i % 2 === 0) wing(0.646 * cos(a), 0.646 * sin(a), 0.146, 0.191, a);
      }
      for (let j = 0; j < 3; j++) O(0, 0, 0.31 - j * 0.071, 0.31 - j * 0.071, j ? C : B, 0.97);
      spark(0, 0, C, 0.205);
    } else if (id === "viec") {
      // Lifting-body cargo shuttle with two engines.
      P(
        [
          [0, -0.91],
          [0.17, -0.48],
          [0.205, -0.12],
          [0.73, 0.37],
          [0.75, 0.573],
          [0.23, 0.391],
          [0.2, 0.56],
          [-0.2, 0.56],
          [-0.23, 0.391],
          [-0.75, 0.573],
          [-0.73, 0.37],
          [-0.205, -0.12],
          [-0.17, -0.48],
          [0, -0.91],
        ],
        B,
        1.29
      );
      for (const j of [-1, 1]) {
        L(j * 0.17, -0.424, j * 0.174, 0.52, A, 1.05);
        L(j * 0.205, 0.071, j * 0.684, 0.502, A, 0.84);
        const tail = 0.764 + 0.078 * sin(t * 5 + j);
        for (let k = -1; k <= 1; k++) L(j * 0.107 + k * 0.042, 0.58, j * 0.107, tail, C, 1.08);
        D(j * 0.11, 0.63, C, 1.6, 0.19);
      }
      wing(0, 0.081, 0.117, 0.201, 0);
      P(
        [
          [-0.107, -0.321],
          [0, -0.421],
          [0.107, -0.321],
        ],
        C,
        1.47
      );
    } else if (id === "cho") {
      // Relay dish with red carrier wave.
      const p = (u, v) => [0.8 * u + 0.6 * v - 0.146, -0.6 * u + 0.8 * v + 0.103];
      sweep((u) => p(1.44 * u - 0.72, 0.42 * sin(PI * u)), 28, B, 1.32);
      O(...p(0, 0), 0.72, 0.148, A, 1.2, -0.644);
      for (let j = -2; j <= 2; j++) L(...p(j * 0.31, 0), ...p(0, -0.46), j ? A : B, 0.85);
      spark(...p(0, -0.46), K.red, 0.151);
      for (let i = 0; i < 3; i++)
        O(...p(0, -0.46), 0.18 + i * 0.135, 0.18 + i * 0.135, K.red, hot, -0.644, -2.3, 1.46, 12);
      wing(0.227, 0.59, 0.213, 0.117, -0.644);
    } else {
      // Three crew capsules around a shared docking hub.
      for (let i = 0; i < 3; i++) {
        const a = (i * TAU) / 3 - PI * 0.5 + turn,
          u = cos(a),
          v = sin(a);
        L(0.18 * u, 0.18 * v, 0.43 * u, 0.43 * v, C, 1.45);
        O(0.578 * u, 0.578 * v, 0.201, 0.211, B, 1);
        O(0.592 * u, 0.592 * v, 0.106, 0.126, A, 0.98);
        D(0.596 * u, 0.596 * v, A, 1.3, 0.176);
        O(0, 0, 0.683, 0.683, A, 0.64, 0, a + 0.39, 1.3, 19);
      }
      O(0, 0, 0.22, 0.22, C, 1.17);
      spark(0, 0, C);
    }
  }
  // Stage coordinates use the host's instantaneous (already animated) positions.
  // All paths terminate at the near edge of a glyph, never at its label.
  function stage(theme, K, M) {
    const o = clamp(M.open);
    if (!o) return;
    const { X, Y, R, ice: A, white: B, red: C } = K;
    const T = K.time * 0.46 + K.clock * 0.54,
      G = brass(K),
      q = clamp(K.quality, 0, 2) | 0;
    const speed = clamp(M.spin, -3, 3),
      focus = M.focus,
      flare = 1 + 0.16 * K.level + 0.08 * abs(speed);
    function L(x, y, u, v, c, g) {
      K.line(x, y, u, v, c, g * o);
    }
    function D(x, y, c, g, r) {
      K.dot(x, y, c, g * o, r);
    }
    function arc(x, y, rx, ry, c, g, rot, start, len, N) {
      K.arc(x, y, rx, ry, start, len, c, g * o, rot, N);
    }
    function plot(fn, N, c, g) {
      let a = fn(0);
      for (let i = 1; i <= N; i++) {
        const b = fn(i / N);
        L(...a, ...b, c, g);
        a = b;
      }
    }
    if (theme === 1) {
      // Aperture of three coaxial discs with independent angular velocities.
      for (let j = -1; j <= 1; j++) {
        const r = R * (1.12 + 0.105 * j),
          y = Y + j * R * 0.192 * o;
        const rot = 0.057 + 0.04 * speed + K.my * 0.07;
        const v = r * (0.255 + 0.085 * j);
        const at = (a, f = 1) => [
          X + f * (r * cos(a) * cos(rot) - v * sin(a) * sin(rot)),
          y + f * (r * cos(a) * sin(rot) + v * sin(a) * cos(rot)),
        ];
        arc(X, y, r, v, A, 0.34, rot, 0, TAU, 72);
        for (let i = 0; i < 6; i++) {
          const a = T * (0.14 + 0.29 * j) + (i * PI) / 3;
          arc(X, y, r, v, i === 0 ? C : B, i === 0 ? 1.4 : 0.77, rot, a, 0.31, 10);
          D(...at(a), i ? A : C, 1.38, 6);
        }
        if (j === 0)
          for (let i = 0; i < 84; i++) {
            const a = (i * TAU) / 84 + T * 0.12;
            L(...at(a), ...at(a, i % 7 ? 1.025 : 1.08), i % 7 ? A : G, 0.86);
          }
      }
    } else if (theme === 2) {
      // Construction axes and survey marks around the city.
      for (const side of [-1, 1]) {
        for (let i = -2; i <= 2; i++) {
          const dx = R * (1.16 - 0.13 * abs(i)),
            v = i * 0.19 * R;
          L(X - dx, Y + v - side * dx * 0.34, X + dx, Y + v + side * dx * 0.34, A, 0.19);
        }
      }
      for (let j = 0; j < 2; j++)
        arc(X, Y + R * (0.45 + j * 0.046), R * 1.27, R * 0.37, j ? C : B, 0.53, 0, 0, PI, 54);
    } else if (theme === 3) {
      for (let j = 0; j < 2; j++) {
        const a = 0.53 - j * 1.19 + K.mx * 0.074,
          r = R * (1.26 + 0.33 * j),
          b = R * 0.47;
        const edge = Math.asin(sqrt((R * R - b * b) / (r * r - b * b)));
        for (let side = 0; side < 2; side++) {
          const start = side * PI - PI / 2 + edge;
          arc(X, Y, r, b, A, 0.51, a, start, PI - 2 * edge, 44);
          const u = start + (PI - 2 * edge) * fract(T * 0.17 + j * 0.58);
          D(
            X + r * cos(u) * cos(a) - b * sin(u) * sin(a),
            Y + r * cos(u) * sin(a) + b * sin(u) * cos(a),
            G,
            1.3,
            7
          );
        }
      }
    }
    for (const m of M.items) {
      if (m.alpha <= 0) continue;
      const dx = m.x - X,
        dy = m.y - Y,
        len = hypot(dx, dy);
      if (len < 1) continue;
      const u = dx / len,
        v = dy / len,
        w = m.alpha,
        c = m.id === "cho" ? C : theme === 3 ? G : A;
      const start = min(R * (theme === 0 ? 0.59 : 0.94) * o, len * 0.72);
      // Fade the last stretch out where a connection approaches a caption.
      const towardsCaption = theme === 1 || theme === 3 ? v : -v;
      const clearance = smooth((towardsCaption - 0.34) / 0.38) * smooth((abs(m.d) - 0.52) / 0.28);
      const end = len - m.s * 0.96 - min(max(0, len - m.s - start) * 0.72, 47) * clearance;
      if (end <= start) continue;
      const point = (a, b) => [X + u * a - v * b, Y + v * a + u * b];
      if (theme === 0) {
        const strands = 4 + q * 2;
        for (let j = 0; j < strands; j++) {
          const k = j / (strands - 1) - 0.5;
          const curve = (t) =>
            point(
              mix(start, end, t),
              sin(PI * t) *
                ((0.122 * sin(m.d * 2) + speed * 0.034) * (end - start) +
                  (0.154 * k + 0.076 * sin(5 * t - T * 1.17 + k * 5)) * R) +
                k * (1 - t) * 0.32 * R
            );
          plot(curve, 24, j === 0 ? B : c, w * (j === 0 ? 0.8 : 0.31));
          if (j % 3 === 0) D(...curve(fract(T * 0.29 + k)), j ? c : C, 1.3 * w, 8);
        }
      } else if (theme === 1) {
        const elbow = point(start + (end - start) * 0.41, 13 * sin(m.d * 2.1));
        for (let k = -1; k <= 1; k++) {
          const mid = [elbow[0] - v * k * 2.8, elbow[1] + u * k * 2.8];
          L(...point(start, k * 5), ...mid, c, w * (k ? 0.32 : 0.82));
          L(...mid, ...point(end, k * 2), c, w * (k ? 0.32 : 0.82));
        }
        D(...elbow, C, 1.4 * w, 9);
        for (let j = 0; j < 4; j++) {
          const a = start + (end - start) * (0.78 + j * 0.044);
          L(...point(a, -3), ...point(a, 3), B, 0.6 * w);
        }
      } else if (theme === 2) {
        const h = m.s * 0.92;
        for (const side of [-1, 1]) {
          const p = [m.x + side * h, m.y + h * 0.92];
          L(...p, m.x, m.y + h * 1.07, B, w * 0.83);
          L(...p, m.x, m.y + h * 0.76, A, w * 0.52);
          L(...p, p[0], p[1] - m.s * 0.22, G, w * 0.75);
        }
        const a = point(start, 0),
          b = point(end, 0);
        const jx = mix(a[0], b[0], 0.52);
        L(...a, jx, a[1], A, 0.54 * w);
        L(jx, a[1], jx, b[1], A, 0.46 * w);
        L(jx, b[1], ...b, c, w * 0.7);
        D(jx, b[1], C, w, 7);
        for (let i = 0; i < 9; i++) {
          const xx = m.x + h * (i / 4 - 1);
          L(xx, m.y + h * 0.92, xx, m.y + h * 0.92 - (i % 4 ? 2 : 5), A, w * 0.67);
        }
      } else {
        // Converging downlink cone, with a moving pulse on its central ray.
        const beam = min(R * 0.21, (end - start) * 0.26);
        for (let j = -5; j <= 5; j++)
          L(
            ...point(start, (j * beam) / 5),
            ...point(end, 0),
            abs(j) === 5 ? B : c,
            w * (abs(j) === 5 ? 0.77 : 0.125)
          );
        const landing = point(start, 0);
        arc(...landing, beam, beam * 0.31, c, w * 0.93, Math.atan2(v, u) + PI / 2, 0, TAU, 26);
        D(...landing, c, w * 1.7, 13);
        D(...point(mix(end, start, fract(T * 0.56 + m.d)), 0), B, w * 1.38, 6);
      }
    }
    if (focus && focus.s > 1) {
      const { x, y, s } = focus;
      const a = theme === 2 ? 0.085 : theme === 1 ? 0.24 : 0.18;
      for (const side of [-1, 1]) {
        const x0 = x + side * s * 1.04;
        const color = theme === 3 ? G : theme === 2 ? C : A;
        for (let j = 0; j < 3; j++) {
          const xx = x0 + side * (j * 5 + 2 + sin(T * 2) * 1.75);
          L(xx, y - a * s * 0.45, xx - side * 3, y, color, flare * (1 - j * 0.27));
          L(xx, y + a * s * 0.45, xx - side * 3, y, color, flare * (1 - j * 0.27));
        }
      }
    }
  }
  function family(index, item) {
    return { layout: (K, d) => position(index, K, d), stage: (K, M) => stage(index, K, M), item };
  }
  window.MilMenu = {
    jarvis: family(0, weave),
    core: family(1, reactor),
    arch: family(2, building),
    earth: family(3, craft),
  };
})();
