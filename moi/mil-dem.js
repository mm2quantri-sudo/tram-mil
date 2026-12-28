// Earth ban đêm: Việt Nam nhìn từ quỹ đạo lúc nửa đêm. Mỗi văn phòng là 1 thành phố, vùng sáng là tiền về tháng này, vòng tròn là điểm hòa vốn.
(() => {
  const N = window.MilNhin, { h, so, cot } = N, { sin, cos, PI, sqrt, max, min, hypot, floor } = Math, V = window.MIL_VN;
  const doc = (s) => s.split('|').map((r) => r.split(' ').map((p) => p.split(',').map((x) => x / 50)));
  // chỗ đặt: kinh độ, vĩ độ. Hai văn phòng ở Đà Nẵng tách ra một chút cho khỏi đè nhau
  const CHO = { 'Hà Nội': [105.8, 21], 'Liên Chiểu': [107.95, 16.42], 'Hòa Xuân': [108.42, 15.72], 'Quảng Ngãi': [108.8, 14.92], 'Gia Lai': [107.75, 13.98], 'Quy Nhơn': [109.05, 13.72], 'Đăk Lăk': [108.1, 12.6], 'HCM': [106.75, 10.8] };
  const HOANG = [[111.2, 15.8], [111.6, 16.5], [112, 16.7], [112.3, 16.9], [111.7, 16.05], [112.7, 16.1]], TRUONG = [[111.9, 8.65], [112.9, 8.9], [113.8, 9.6], [114.3, 10.4], [114.4, 11.1], [115.2, 9.9], [113, 7.9], [114.1, 7.5], [115.8, 10.3]];
  let r0 = 1, X0 = 0, Y0 = 0, S = 30, L = [], kieu = 0, giong = 3; const ngau = () => (giong = giong * 16807 % 2147483647) / 2147483647;
  // phối cảnh nhẹ: phía nam gần mắt nhìn, phía bắc xa dần về chân trời
  const p = (lo, la) => { const u = 1 / (1 + .022 * max(-9, la - 8.4)); return [X0 + (lo - 107.6) * S * u * .97, Y0 - (1 - u) / .022 * S]; };
  const duong = (c, R) => { c.beginPath(); for (const r of R) { r.forEach((q, i) => { const [x, y] = p(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); } };
  const gia = (x) => kieu ? x[3].reduce((a, b) => a + b, 0) / x[3].length : x[2], tl = (x) => gia(x) / x[1], nhip = (k) => kieu ? 1 : k.ngayTrong / k.soNgay;
  const muc = (x, k) => tl(x) >= 1 ? 0 : tl(x) >= nhip(k) * .95 ? 1 : tl(x) >= nhip(k) * .7 ? 2 : 3, MUC = ['Tự nuôi được', 'Đúng nhịp', 'Hơi hụt', 'Hụt nhiều'];
  // chữ ký MM2: trạm bay là logo, văn phòng đạt thì logo sáng trên đó
  const CAT = LOGO.indexOf('M673.8'), CHU_M = new Path2D(LOGO.slice(0, CAT)), SO_2 = new Path2D(LOGO.slice(CAT));
  function tramBay(c, x, y, w, t) { const k = w / 789; c.save(); c.translate(x, y); c.rotate(-.12 + .02 * sin(t * .3)); c.translate(-w / 2, -w * .28); c.scale(k, k); c.fillStyle = '#8FA3BC'; c.fillRect(-60, 205, 860, 12); c.shadowColor = 'rgba(255,90,60,.7)'; c.shadowBlur = 14; c.fillStyle = '#D9362A'; c.fill(CHU_M); c.shadowBlur = 0; c.save(); c.clip(CHU_M); c.strokeStyle = 'rgba(255,220,190,.35)'; c.lineWidth = 5; c.beginPath(); for (let i = 170; i < 450; i += 40) { c.moveTo(0, i); c.lineTo(680, i); } c.stroke(); const q = (t * 90) % 2200 - 300, G = c.createLinearGradient(q, 0, q + 200, 60); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(.5, 'rgba(255,246,225,.75)'); G.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(0, 140, 690, 320); c.restore(); c.fillStyle = `rgba(255,232,180,${.8 + .2 * sin(t * 2.2)})`; c.fill(SO_2); c.restore(); }
  const T = {
    tenGiai: 'Đọc Earth ban đêm thế nào', can: (d) => !!d.kd && d.kd.vp.length > 0, nhip: 50, mil: (g) => ({ x: g.w * .85, y: g.top + 60, r: 16 }),
    xep(g, d) {
      const cao = g.end - g.top - (g.to ? 20 : 34); S = cao / ((1 - 1 / (1 + .022 * 15)) / .022 + .6); if (!g.to) S = min(S, g.w / 10.6); X0 = g.to ? g.w * .4 : g.w * .325; Y0 = g.end - 10; r0 = S * (g.to ? .034 : .03);
      L = !d || !d.kd ? [] : d.kd.vp.filter((x) => CHO[x[0]]).map((x) => { const [a, b] = p(...CHO[x[0]]); return { x: a, y: b, r: r0 * sqrt(x[1]), d: x, vp: x[0] }; });
      // cột chữ bên phải, xếp theo thứ tự bắc nam, không đè nhau
      const cx = g.to ? min(g.w - 260, X0 + S * 7.2) : g.w - 138, U = [...L].sort((a, b) => a.y - b.y), k = g.to ? 46 : max(37, min(44, (cao - 10) / 9)); U.forEach((t, i) => { t.lx = cx; t.ly = max(t.y - 16, i ? U[i - 1].ly + k : g.top + 6); }); let m = g.end - 34; for (let i = U.length - 1; i >= 0; i--) { U[i].ly = min(U[i].ly, m); m = U[i].ly - k; }
    },
    nen(c, g, d) {
      const G = c.createLinearGradient(0, 0, 0, g.H); G.addColorStop(0, '#02040B'); G.addColorStop(.5, '#050B1A'); G.addColorStop(1, '#03060F'); c.fillStyle = G; c.fillRect(0, 0, g.W, g.H);
      giong = 77; const cy = p(107.6, 27.5)[1], R = max(g.w, g.H) * 1.9, sx = g.w * .55; // chân trời
      for (let i = 0; i < g.w / 3; i++) { c.fillStyle = `rgba(220,232,255,${.15 + ngau() * .5})`; c.fillRect(ngau() * g.W, ngau() * max(20, cy + 10), 1.1, 1.1); }
      c.save(); c.beginPath(); c.arc(sx, cy + R, R, 0, 7); let q = c.createLinearGradient(0, cy, 0, g.H); q.addColorStop(0, '#16325A'); q.addColorStop(.12, '#0C1E3C'); q.addColorStop(1, '#071226'); c.fillStyle = q; c.fill(); c.clip();
      const D = doc(V.l), W = doc(V.v); c.lineJoin = 'round'; duong(c, D); c.fillStyle = '#0F1C30'; c.fill('nonzero'); c.strokeStyle = 'rgba(120,160,210,.2)'; c.lineWidth = .8; c.stroke();
      duong(c, W); c.shadowColor = 'rgba(255,190,110,.45)'; c.shadowBlur = 16; c.fillStyle = '#22304A'; c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,214,150,.62)'; c.lineWidth = 1.1; c.stroke();
      // ánh đèn dân cư lấm tấm dọc nước
      c.save(); duong(c, W); c.clip(); for (let i = 0; i < 900; i++) { const lo = 102 + ngau() * 7.6, la = 8.4 + ngau() * 15; const [x, y] = p(lo, la), v = ngau(); c.fillStyle = `rgba(255,206,140,${v * v * .42})`; c.fillRect(x, y, 1.3, 1.3); } c.restore();
      for (const [lo, la] of [...HOANG, ...TRUONG]) { const [x, y] = p(lo, la); c.fillStyle = 'rgba(255,220,160,.2)'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); c.fillStyle = '#FFE2A8'; c.fillRect(x - .9, y - .9, 1.8, 1.8); }
      if (g.to) { c.fillStyle = 'rgba(214,226,246,.62)'; c.font = "italic 13px 'Be Vietnam Pro',system-ui,sans-serif"; let [x, y] = p(112.9, 17.3); c.fillText('Hoàng Sa', x, y); [x, y] = p(112.4, 11.9); c.fillText('Trường Sa', x, y); }
      // mây đêm mỏng
      for (let i = 0; i < 26; i++) { const x = ngau() * g.W, y = cy + 30 + ngau() * (g.H - cy), w = 60 + ngau() * 170, z = c.createRadialGradient(0, 0, 0, 0, 0, w); z.addColorStop(0, 'rgba(150,180,220,.045)'); z.addColorStop(1, 'rgba(150,180,220,0)'); c.save(); c.translate(x, y); c.scale(1, .2); c.fillStyle = z; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); }
      c.restore();
      for (const [w, a] of [[26, .07], [13, .12], [5, .25], [1.4, .8]]) { c.strokeStyle = `rgba(126,190,255,${a})`; c.lineWidth = w; c.beginPath(); c.arc(sx, cy + R, R + w * .3, 0, 7); c.stroke(); }
      const e = c.createLinearGradient(0, g.end - 6, 0, g.H); e.addColorStop(0, 'rgba(3,6,14,0)'); e.addColorStop(.3, 'rgba(3,6,14,.86)'); e.addColorStop(1, 'rgba(3,6,14,.96)'); c.fillStyle = e; c.fillRect(0, g.end - 6, g.W, g.H);
    },
    ve(c, g, d) {
      if (!d.kd) return; const nh = nhip(d.kd);
      for (const t of L) { const q = sqrt(max(.01, tl(t.d))), R = t.r * q, m = muc(t.d, d.kd), th = 1 + .035 * sin(g.t * 1.3 + t.x); c.save(); c.strokeStyle = 'rgba(214,226,246,.34)'; c.lineWidth = 1; c.beginPath(); c.moveTo(t.x + max(t.r, R) + 3, t.y); const k = t.lx - 9; c.lineTo(k - 10, t.ly + 17); c.lineTo(k, t.ly + 17); c.stroke();
        c.globalCompositeOperation = 'lighter'; const G = c.createRadialGradient(t.x, t.y, 0, t.x, t.y, R * 1.65 * th); G.addColorStop(0, 'rgba(255,244,214,.95)'); G.addColorStop(.28, 'rgba(255,205,120,.75)'); G.addColorStop(.6, 'rgba(255,150,54,.34)'); G.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = G; c.beginPath(); c.arc(t.x, t.y, R * 1.65 * th, 0, 7); c.fill();
        giong = 100 + floor(t.d[1]); for (let i = 0; i < R * R * .5; i++) { const a = ngau() * 6.283, z = sqrt(ngau()) * R, ph = ngau() * 9; if (sin(g.t * .9 + ph * 5) > .97) continue; c.fillStyle = ngau() < .2 ? 'rgba(255,255,240,.95)' : 'rgba(255,214,140,.7)'; c.fillRect(t.x + cos(a) * z, t.y + sin(a) * z * .92, 1.2, 1.2); } c.globalCompositeOperation = 'source-over';
        c.lineWidth = m ? 1.3 : 2.2; c.strokeStyle = m ? 'rgba(255,255,255,.85)' : '#FFE08A'; if (m) c.setLineDash([3, 3]); c.beginPath(); c.arc(t.x, t.y, t.r, 0, 7); c.stroke(); c.setLineDash([]);
        if (!kieu && m) { const a = t.r * sqrt(nh); c.strokeStyle = 'rgba(120,200,255,.75)'; c.lineWidth = 1; c.beginPath(); c.arc(t.x, t.y, a, 0, 7); c.stroke(); } c.restore(); }
      for (const t of L) if (tl(t.d) >= 1) { const w = g.to ? 54 : 36, k = w / 789, y = t.y - max(t.r, t.r * sqrt(tl(t.d))) - w * .74 - 3, z = .8 + .2 * sin(g.t * 1.6); c.save(); c.translate(t.x - w * .46, y); c.scale(k, k); c.shadowColor = '#FFC861'; c.shadowBlur = 12 * z; c.fillStyle = '#FFF0C4'; c.fill(CHU_M); c.fill(SO_2); c.restore(); }
      { const u = (g.t * .006 + .36) % 1, w = g.to ? 92 : 58, x9 = -w + u * (g.w * (g.to ? .42 : .62) + w), y9 = (g.to ? g.top + g.H * .2 : g.top + 34) + 14 * sin(u * 3.1); c.globalAlpha = min(1, u * 12, (1 - u) * 12); tramBay(c, x9, y9, w, g.t); c.globalAlpha = 1; }
      const [x, y] = p(103 + (g.t * .16) % 16, 24.4 - (g.t * .13) % 16); if (y > g.top + 10 && y < g.end) { c.fillStyle = '#fff'; c.fillRect(x, y, 1.6, 1.6); } // vệ tinh
    },
    chu(d) { const k = d.kd, D = k.vp.filter((x) => tl(x) >= 1).length, t = k.vp.reduce((a, x) => a + gia(x), 0), m = k.vp.reduce((a, x) => a + x[1], 0); return { tieu: D ? `${D}/${k.vp.length} văn phòng tự nuôi được` : 'Chưa văn phòng nào tới vòng', phu: `Cả khối ${so(t / m * 100)}%` + (kieu ? ' hòa vốn, 12 tháng trước' : `, tháng đã đi ${so(nhip(k) * 100)}%`) }; },
    nhan: (g, d) => L.map((t) => ({ id: t.vp, x: t.lx, y: t.ly, ten: `${t.vp} ${so(tl(t.d) * 100)}%`, phu: `${so(gia(t.d))} trên ${so(t.d[1])} triệu`, cls: 'm' + muc(t.d, d.kd) })),
    o: (d) => [0, 1, 2, 3].map((i) => ({ so: d.kd.vp.filter((x) => muc(x, d.kd) === i).length, ten: ['Đạt', 'Đúng nhịp', 'Hơi hụt', 'Hụt nhiều'][i], mau: i, on: () => ds(d, i) })).concat({ so: kieu ? '12T' : 'T' + +d.kd.nay.slice(5, 7), ten: 'đổi kỳ', mau: 'k', on: () => { kieu = 1 - kieu; } }),
    cham: (x, y) => { const t = L.map((t) => [t, hypot(t.x - x, t.y - y)]).sort((a, b) => a[1] - b[1])[0]; return t && t[1] < max(24, t[0].r + 8) ? t[0].vp : null; },
    mo(vp, d) { const x = d.kd.vp.find((z) => z[0] === vp); if (!x) return; const t = x[2] / x[1], n = x[3].filter((z) => z >= x[1]).length, tb = x[3].reduce((a, b) => a + b, 0) / x[3].length, con = d.kd.soNgay - d.kd.ngayTrong, thieu = x[1] - x[2];
      MilBang.mo('dem' + vp, 'dai', vp, [h('p', { cls: 'lon' }, so(t * 100) + '%'), h('p', { cls: 'dau' }, `Tháng này về ${so(x[2])} triệu, điểm hòa vốn ${so(x[1])} triệu.`), h('p', {}, thieu <= 0 ? `Đã qua điểm hòa vốn ${so(-thieu)} triệu.` : `Còn thiếu ${so(thieu)} triệu, tháng còn ${con} ngày.`), h('h3', {}, `12 tháng trước: ${n} tháng qua vòng`), cot(d.kd.thang.map((m) => `T${+m.slice(5)}/${m.slice(2, 4)}`), x[3], x[1], 'triệu'), h('p', {}, `Trung bình ${so(tb)} triệu một tháng, bằng ${so(tb / x[1] * 100)}% điểm hòa vốn. Vạch ngang là điểm hòa vốn.`), h('p', { cls: 'nho' }, `${x[4] ? `Lần tiền về gần nhất: ${x[4].slice(8)}/${x[4].slice(5, 7)}. ` : ''}Tiền về trước VAT theo app. Điểm hòa vốn ${d.kd.hvKy}.`)]); },
    moTieu() { const d = N.hd(); ds(d, -1); },
    giai: (d) => [h('p', { cls: 'dau' }, 'Mỗi thành phố sáng là 1 văn phòng thiết kế. Vùng sáng là tiền về, vòng nét đứt là điểm hòa vốn.'), h('ul', { cls: 'gt9' }, h('li', {}, h('b', {}, 'Sáng tràn qua vòng: '), 'tiền về đủ nuôi văn phòng tháng đó, vòng đổi sang vàng.'), h('li', {}, h('b', {}, 'Logo MM² sáng trên thành phố: '), 'văn phòng đó đã đạt hòa vốn.'), h('li', {}, h('b', {}, 'Vòng xanh bên trong: '), 'mức cần có tới hôm nay nếu tiền về đều. Sáng chưa tới vòng xanh là đang chậm hơn nhịp.'), h('li', {}, h('b', {}, 'Vòng to, vòng nhỏ: '), 'văn phòng nào tốn nhiều chi phí thì vòng to.'), h('li', {}, h('b', {}, 'Hơi hụt: '), 'được từ 70% nhịp cần có trở lên. Dưới nữa là hụt nhiều.'), h('li', {}, h('b', {}, 'Nút đổi kỳ: '), 'xem trung bình 12 tháng trước, đỡ bị lệch vì 1 tháng may hay rủi.')), h('p', {}, 'Tiền về thường dồn cuối tháng, nên đầu tháng tối là chuyện bình thường.'), h('p', { cls: 'nho' }, `Điểm hòa vốn ${d.kd ? d.kd.hvKy : ''}, đã gồm phần chi phí trung tâm chia cho từng văn phòng. Có sổ chi phí mới thì phải tính lại. Không tính khối xây dựng.`)]
  };
  function ds(d, i) { const X = d.kd.vp.filter((x) => i < 0 || muc(x, d.kd) === i).sort((a, b) => tl(a) - tl(b)); MilBang.mo('demds', 'dai', i < 0 ? 'Các văn phòng, yếu nhất trước' : MUC[i], [h('p', { cls: 'dau' }, X.length ? `${X.length} văn phòng.` : 'Không có văn phòng nào.'), h('ul', { cls: 'viecds' }, X.map((x) => h('li', {}, h('button', { type: 'button', cls: 'ten', on: () => T.mo(x[0], d) }, h('b', {}, `${x[0]}, ${so(tl(x) * 100)}%`), h('span', {}, `${so(gia(x))} trên ${so(x[1])} triệu`)))))]); }
  N.canh('dem', T);
})();
