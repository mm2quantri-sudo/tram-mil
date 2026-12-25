// Nhà mẫu: khối hộp theo mét, l = tầng. Dùng chung cho 3 kiểu vẽ.
const NHA = (() => { const H = [], B = (l, x, y, z, w, h, d, c, k) => H.push({ l, x, y, z, w, h, d, c, k: k || 0 });
  B(0, -1.8, -.35, -1, 14, .35, 11.2, 'san', -3); B(0, 0, 0, 0, 10, .12, 7, 'go', -2); B(0, .9, .12, 4.6, 3.2, .03, 1.9, 'do', -1);
  for (let i = 0; i < 8; i++) B(0, i * 1.25, .12, -.2, 1.25, 2.9, .2, i % 3 === 2 ? 'kinh' : 'be'); for (let i = 0; i < 5; i++) B(0, -.2, .12, i * 1.4, .2, 2.9, 1.4, i === 2 ? 'kinh' : 'be');
  B(0, 6.5, .12, 0, .15, 2.9, 1.3, 'be'); for (let i = 0; i < 9; i++) B(0, 3.5 + i * .32, .12, .35, .32, (i + 1) * .34, 1, 'do');
  B(0, 1.2, .12, 4.1, 2.5, .95, .25, 'kem'); B(0, 1.2, .12, 4.35, 2.5, .45, .8, 'kem'); B(0, 1.35, .57, 4.4, .6, .35, .3, 'do'); B(0, 2.9, .57, 4.4, .6, .35, .3, 'do'); B(0, 1.8, .15, 5.6, 1.3, .35, .6, 'nau');
  B(0, 1, .8, 1.6, 1.9, .1, 1, 'nau'); B(0, 1.1, .12, 1.7, .1, .68, .1, 'nau'); B(0, 2.7, .12, 2.4, .1, .68, .1, 'nau'); [[1.2, 1], [2, 1], [1.2, 2.8], [2, 2.8]].forEach(p => B(0, p[0], .12, p[1], .45, .5, .4, 'nau'));
  B(0, 7, .12, .1, 2.2, .9, .65, 'do'); B(0, 7, 1.9, .05, 2.2, .6, .4, 'do'); B(0, 9.2, .12, .1, .7, 1.9, .7, 'kem'); B(0, 7.2, .12, 1.9, 1.7, .9, .55, 'kem');
  B(0, 4.55, .12, 6.7, .25, 3.05, .25, 'be'); B(0, 9.75, .12, 3.4, .25, 3.05, .25, 'be'); B(0, 6.9, 0, 4.7, 2.8, .4, 2.1, 'be');
  for (let i = 0; i < 4; i++) B(0, 5 + i * .95, 0, 7.9, .7, .05, .8, 'be', -1); for (let i = 0; i < 4; i++) B(0, -1.6 + i * 1.4, 0, 9.7, 1.4, 1, .2, 'be');
  [[-.2, 3.4], [4.5, 0]].forEach((p, i) => B(1, p[0], 0, i ? -.2 : -.2, i ? 5.6 : 4.9, .3, i ? 3.8 : 7.4, 'san', -3));
  for (let i = 0; i < 8; i++) B(1, i * 1.25, .3, -.2, 1.25, 2.6, .2, i % 3 === 1 ? 'kinh' : 'be'); for (let i = 0; i < 5; i++) B(1, -.2, .3, i * 1.4, .2, 2.6, 1.4, i === 3 ? 'kinh' : 'be');
  B(1, 5, .3, 0, .15, 2.6, 2, 'be'); B(1, 1, .3, .1, 2, 1, .15, 'nau'); B(1, 1, .3, .25, 2, .5, 1.9, 'kem'); B(1, 1.2, .8, .35, .7, .15, .45, 'do'); B(1, 2.1, .8, .35, .7, .15, .45, 'do'); B(1, 3.4, .3, .1, 1.3, 2.1, .55, 'nau');
  B(1, 7.2, 1, .3, 1.7, .1, .7, 'nau'); B(1, 7.3, .3, .4, .1, .7, .5, 'nau'); B(1, 8.7, .3, .4, .1, .7, .5, 'nau'); B(1, 7.8, .3, 1.2, .5, .5, .45, 'do'); B(1, 1, .3, 4.6, 1.6, .7, .7, 'nau'); B(1, 1, .3, 5.6, .5, .5, .5, 'do');
  for (let i = 0; i < 5; i++) B(1, 4.8 + i * 1.06, .3, 3.5, 1.04, .95, .05, 'lan'); for (let i = 0; i < 4; i++) B(1, i * 1.16, .3, 7.05, 1.14, .95, .05, 'lan'); for (let i = 0; i < 3; i++) B(1, 4.6, .3, 3.8 + i * 1.08, .05, .95, 1.06, 'lan');
  B(2, -.6, 0, -.6, 11.2, .35, 4.5, 'mai', -3); B(2, -.6, 0, 3.9, 5.7, .35, 3.8, 'mai', -3); B(2, 6.6, .35, .4, 2.1, 1, 1.4, 'be'); B(2, -.6, .35, -.6, 11.2, .3, .15, 'be'); B(2, -.6, .35, -.45, .15, .3, 8.1, 'be');
  return H; })();
const CAY = (() => { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, S = [], L = []; const go = (p, a, b, l, n) => { const q = [p[0] + Math.sin(a) * Math.cos(b) * l, p[1] + Math.cos(a) * l, p[2] + Math.sin(a) * Math.sin(b) * l]; S.push([p, q, n]); if (n < 1) { for (let i = 0; i < 9; i++) L.push([q[0] + (r() - .5) * .9, q[1] + (r() - .4) * .7, q[2] + (r() - .5) * .9]); return; } const k = n > 3 ? 3 : 2; for (let i = 0; i < k; i++) go(q, a * .6 + .35 + r() * .45, b + i / k * 6.28 + r(), l * .74, n - 1); }; go([8.3, .4, 5.7], .05, 0, 1.25, 4); return { S, L }; })();
const LOIS = (() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = []; for (let i = 0; i < 41; i++) { const l = r() < .5 ? 0 : r() < .7 ? 1 : 2, n = r() < .55; P.push({ so: i + 1, m: i < 5 ? 0 : i < 27 ? 1 : 2, l, x: n ? r() * 9.5 : r() * 4, y: l === 2 ? .4 : .2 + r() * 2.4, z: n ? r() * (l ? 3 : 1) : r() * 6.5 }); } return P; })();
class May3D { // chiếu trục đo, tách tầng, mặt cắt laser
  constructor(o) { Object.assign(this, o); }
  dat(a, tach) { this.a = a; this.t = tach; this.ca = Math.cos(a); this.sa = Math.sin(a); this.cp = Math.cos(this.p); this.sp = Math.sin(this.p); }
  y(l, y) { return y + l * (3.05 + this.t); }
  c(x, y, z) { x -= 4.6; z -= 3.6; return [this.X + (x * this.ca - z * this.sa) * this.S, this.Y - y * this.S * this.cp + (x * this.sa + z * this.ca) * this.S * this.sp]; }
  d(b) { return (b.x + b.w / 2) * this.sa + (b.z + b.d / 2) * this.ca + b.y * .02; }
  xep() { return NHA.slice().sort((a, b) => a.l - b.l || a.k - b.k || (a.k < 0 ? 0 : this.d(a) - this.d(b))); }
  mat(b) { const y0 = this.y(b.l, b.y), y1 = y0 + b.h, X = b.x + b.w, Z = b.z + b.d, x = b.x, z = b.z; return [[[x, y0, Z], [X, y0, Z], [X, y1, Z], [x, y1, Z]], [[X, y0, Z], [X, y0, z], [X, y1, z], [X, y1, Z]], [[x, y1, Z], [X, y1, Z], [X, y1, z], [x, y1, z]]]; }
  cat(b, L) { const y0 = this.y(b.l, b.y); if (L < y0 || L > y0 + b.h) return null; const X = b.x + b.w, Z = b.z + b.d; return [[b.x, L, Z], [X, L, Z], [X, L, b.z], [b.x, L, b.z]].map(p => this.c(...p)); }
}
