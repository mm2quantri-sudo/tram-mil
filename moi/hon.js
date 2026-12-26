// Phần hồn của Mil: giữ sự chú ý, chọn việc, nhớ việc dở, và cử động lúc rảnh. Giao diện chỉ hỏi "lúc này thân mình phải thế nào".
// Luật chốt với GPT 27/12: cử động có chủ đích phải có nguyên nhân thật; mỗi lúc 1 đối tượng; nhìn trước, thân đi sau; bị ngắt thì nhớ quay lại;
// không diễn việc chưa xảy ra; anh chạm vào thì ngắt ngay; không có lý do thì được đứng yên.
window.MilHon = (() => {
  const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), R = Math.random, giua = (a, b) => a + R() * (b - a), giam = matchMedia('(prefers-reduced-motion:reduce)');
  // lò xo: x đuổi theo to, độ cứng k, hãm z (dưới 1 thì hơi nảy)
  const lo = (x = 0) => ({ x, v: 0 }), day = (s, to, k, z, dt) => { for (let d = dt; d > 0; d -= .012) { const h = Math.min(d, .012); s.v += ((to - s.x) * k * k - 2 * z * k * s.v) * h; s.x += s.v * h; } return s.x; };
  const th = { x: lo(), y: lo(), r: lo(1), nx: lo(), ny: lo(), vx: lo(), vy: lo(), voi: lo(), nghe: lo(), nghi: lo(), bung: lo() };
  let gio = 0, nhip = 1, dau = 1, moc = 0, cu = null, do_ = [], cham = 0, vang = 0, canh = null, canhCu = '', lich = 0, dem = [], songO = -9, hat = null, dauVet = {}, thu = null, nhay = 0, gat = 0;
  const dat = (loai, id, giu) => ({ loai, id, giu, tu: moc });
  // chọn 1 việc để ý theo thứ tự ưu tiên; việc đang để ý mà bị chen ngang thì cất vào chồng để quay lại
  function chon(q) {
    let m = null; if (q.nghe) m = dat('anh', 'nghe'); else if (q.nghi) m = dat('trong', 'nghi'); else if (q.noi) m = dat('anh', 'noi');
    else if (thu && moc < thu.het) m = thu; else if (q.chon) m = dat('viec', q.chon); else { const d = q.viec.find((x) => x.dang); if (d) m = dat('viec', d.id); }
    while (!m && do_.length) { const z = do_.pop(); if (moc - z.cat < 90 && q.viec.some((x) => x.id === z.id)) m = { ...z, giu: moc + 1.6, tu: moc, lai: 1 }; }
    if (!m && cu && cu.lai && moc < cu.giu) m = cu;
    const k = (z) => z ? z.loai + z.id : '';
    if (k(m) !== k(cu)) { if (cu && cu.loai === 'viec' && m && k(m) !== k(cu) && !cu.lai) { do_ = do_.filter((z) => z.id !== cu.id); do_.push({ ...cu, cat: moc }); } cu = m; if (m) { m.tu = moc; canh = null; } }
    return cu;
  }
  const RANH = { duoi: 2.5, hat: 4.2, go: 3, xep: 3.5, thu: 5 };
  function ranh(q, im) { // tối đa 6 lần mỗi giờ, không lặp lại cái vừa làm
    if (canh || cu || giam.matches || moc < lich) return; dem = dem.filter((x) => moc - x < 3600); if (dem.length >= 6) { lich = moc + 300; return; }
    const D = []; if (im > 45) D.push('hat', 'go', 'xep'); if (im > 1200) D.push('thu'); const L = D.filter((x) => x !== canhCu); if (!L.length) return; bat(L[Math.floor(R() * L.length)]); lich = moc + giua(260, 720);
  }
  const bat = (ten) => { canh = { ten, tu: moc, s: R() * 6.28 }; canhCu = ten; dem.push(moc); if (ten === 'hat') hat = { x: 0, y: 0 }; };
  const buoc = (q) => {
    const dt = Math.min(.05, q.dt); if (!dau2) { dau2 = 1; const d = q.viec.find((x) => x.dang); if (d) { const p = q.cho[d.id]; if (p) { th.x.x = (p.x - q.X) * .5; th.y.x = (p.y - q.Y) * .5; } } lich = moc + giua(50, 110); }
    moc += dt; if (q.chamMoi) { cham = moc; if (vang > 900) bat('duoi'); vang = 0; } const im = moc - cham; vang = im;
    // thư tới, việc đổi số: cảnh động trước, Mil nhận ra sau 0,2 giây
    for (const x of q.viec) { const k = x.dau, c = dauVet[x.id]; if (c !== undefined && c !== k && !x.dang) thu = { ...dat('viec', x.id), tu: moc, tre: moc + .2, het: moc + 3.2 }; dauVet[x.id] = k; }
    if (q.thuMoi && q.thuMoi !== nhay) { if (nhay) { thu = { ...dat('thu', q.thuMoi), tre: moc + .2, het: moc + 4 }; songO = moc; } nhay = q.thuMoi; }
    const c = chon(q); ranh(q, im); if (canh && moc - canh.tu > RANH[canh.ten]) { canh = null; hat = null; }
    // ngân sách cử động: 40 giây không ai đụng còn 15%, 3 phút còn 5%; đang có việc thì không giảm
    const muc = c || canh ? 1 : im < 40 ? 1 : im < 180 ? .15 : .05; nhip += (muc - nhip) * (1 - Math.exp(-dt * (muc > nhip ? 5 : .5)));
    let dx = 0, dy = 0, xa = 0, voi = 0, nghe = 0, nghi = 0, r = 1, toc = .35 + .65 * nhip, bung = 0; const tuoi = c ? moc - c.tu : 0;
    if (c && c.loai === 'viec') { const p = q.cho[c.id]; if (p) { dx = p.x - q.X; dy = p.y - q.Y; const l = Math.hypot(dx, dy) || 1, sau = tuoi > .28 ? 1 : 0, d = q.viec.find((x) => x.id === c.id); xa = sau * (d && d.dang ? Math.min(.42, Math.max(0, 1 - q.R * 1.5 / l)) : c.lai ? .1 : .2); voi = sau * (d && d.dang ? .8 + .2 * Math.sin(moc * 1.9) * Math.sin(moc * .73 + 1) : .6); toc = d && d.dang ? 1.25 : .9; } }
    else if (c && c.loai === 'thu') { dx = q.hop.x - q.X; dy = q.hop.y - q.Y; const s = tuoi > .28 ? 1 : 0; xa = .2 * s; voi = .8 * s * kep((4 - tuoi) / 1.2); toc = 1; }
    else if (c && c.loai === 'anh') { dx = 0; dy = q.H * .62 - 0 * q.Y; xa = c.id === 'nghe' ? .1 : .04; nghe = c.id === 'nghe' ? 1 : 0; toc = c.id === 'nghe' ? .28 : .7 + q.v * .9; r = c.id === 'nghe' ? 1.05 : 1 + q.v * .05; bung = c.id === 'noi' ? q.v * .16 : 0; if (nghe && q.nghiCau && moc - gat > 2.4) gat = moc; }
    else if (c && c.loai === 'trong') { nghi = 1; r = .93; toc = .16; }
    if (canh) { const u = (moc - canh.tu) / RANH[canh.ten], s = Math.sin(u * Math.PI); if (canh.ten === 'duoi') { bung = .3 * s; r = 1 + .1 * s - .06 * Math.sin(u * 6.28); } if (canh.ten === 'xep') { toc = .3 + 2.6 * s * s; r = 1 - .05 * s; } if (canh.ten === 'thu') { r = 1 - .2 * kep(u * 3); toc = .1; } if (canh.ten === 'go') { dx = Math.cos(canh.s) * q.R * 3; dy = Math.sin(canh.s) * q.R * 3; const w = kep(u * 4) * kep((1 - u) * 3); xa = .12 * w; voi = .7 * w; if (u > .4 && moc - songO > 3) songO = moc; }
      if (canh.ten === 'hat') { const g = canh.s + u * 5.4, k = q.R * (1.05 + 1.5 * Math.sin(u * Math.PI)); hat = { x: Math.cos(g) * k, y: Math.sin(g) * k * .8, a: kep(u * 8) * kep((1 - u) * 7) }; dx = hat.x; dy = hat.y; xa = .13; voi = u > .7 ? .85 * s * 1.6 : .12; } }
    if (!c && !canh && im < 40) { dx = q.chuot[0] * q.R * 1.2; dy = q.chuot[1] * q.R; xa = .06; }
    const l = Math.hypot(dx, dy) || 1, co = dx || dy ? 1 : 0, g = moc - gat, gd = g < .5 ? Math.sin(g / .5 * Math.PI) : 0;
    // mắt (hướng nghiêng, hướng vươn) đi trước, thân đi sau và hơi nảy
    day(th.nx, co * kep(dx / (q.R * 4), -.62, .62), 7, .85, dt); day(th.ny, co * kep(dy / (q.R * 4), -.5, nghe ? .16 : .4) + gd * .26, 7, .85, dt); day(th.vx, co * dx / l, 9, 1, dt); day(th.vy, co * dy / l, 9, 1, dt);
    day(th.x, dx * xa, 4.2, .62, dt); day(th.y, dy * xa, 4.2, .62, dt); day(th.voi, voi, 5, .55, dt); day(th.nghe, nghe, 5, .8, dt); day(th.nghi, nghi, 4, 1, dt); day(th.r, r, 6, .5, dt); day(th.bung, bung, 10, .6, dt);
    // hơi thở không đều: chu kỳ tự đổi chút một, lúc rảnh hít vào nhanh thở ra chậm
    dau += dt * (.9 + .25 * Math.sin(moc * .11) + .15 * Math.sin(moc * .047 + 2)); const tho = Math.pow(.5 + .5 * Math.sin(dau), 1.7) * .05 * (.35 + .65 * nhip); gio += dt * toc;
    return { x: th.x.x, y: th.y.x, r: th.r.x * (1 + tho), nx: th.nx.x + Math.sin(moc * .13) * .1 * nhip, ny: th.ny.x + .1, vx: th.vx.x, vy: th.vy.x, voi: th.voi.x, nghe: th.nghe.x, nghi: th.nghi.x, bung: th.bung.x, t: gio, hat, song: moc - songO, roi: kep(Math.hypot(th.x.x, th.y.x) / (q.R * .6)), nhip, y_: c ? c.loai + ':' + c.id : canh ? 'ranh:' + canh.ten : '' };
  };
  let dau2 = 0; return { buoc, thuCanh: (t) => { cu = null; bat(t); }, goi: () => { songO = moc; cham = moc; do_ = []; thu = null; canh = null; } };
})();
