// Nhịp nghỉ khi Mil đọc: cắt đoạn lặng thừa của giọng đọc, đặt khoảng nghỉ theo dấu câu, và tính trước để câu sau kịp sẵn.
(() => {
  const TRAN = .2, NGUONG = .012, NGHI = { '.': .26, '!': .26, '?': .26, ':': .2, ';': .16, ',': .1 };
  const moi = () => ({ lang: TRAN, giu: [], k: 0 });
  // bỏ phần lặng dài hơn TRAN giây; giữ lại 30 ms trước tiếng kế tiếp để không cụt đầu chữ
  const gon = (s, hz, T) => { const n = Math.floor(hz * .01), ra = []; let dai = 0; const them = (x) => { ra.push(x); dai += x.length; }; for (let i = 0; i < s.length; i += n) { const f = s.subarray(i, i + n); let m = 0; for (let j = 0; j < f.length; j++) { const v = Math.abs(f[j]); if (v > m) m = v; } if (m < NGUONG) { T.lang += f.length / hz; if (T.lang <= TRAN) them(f); else { T.giu.push(f.slice()); if (T.giu.length > 3) T.giu.shift(); } } else { T.giu.forEach(them); T.giu = []; T.lang = 0; them(f); } } const o = new Float32Array(dai); let p = 0; for (const x of ra) { o.set(x, p); p += x.length; } return o; };
  // hết một câu: cần nghỉ thêm bao nhiêu giây nữa
  const het = (T, cau) => { const w = NGHI[(cau || '.').trim().slice(-1)] || .2, c = Math.min(T.lang, TRAN); T.lang = TRAN; T.giu = []; T.k++; return Math.max(0, w - c); };
  // chờ trước khi cất tiếng để giữa chừng không phải dừng. cau: các câu, d1: độ dài tiếng câu đầu, cham: giây tạo cho mỗi giây đọc
  const cho = (cau, d1, cham) => { const g = d1 / Math.max(1, cau[0].length); let tao = 0, doc = d1, w = 0; for (let i = 1; i < cau.length; i++) { const d = cau[i].length * g; tao += cham * d * 1.2; w = Math.max(w, tao - doc); doc += d + .1; } return Math.min(3.5, w); };
  // câu dài thì ngắt ở dấu phẩy để tạo tiếng kịp
  const chia = (c, tran) => c.length <= tran ? [c] : c.split(/(?<=[,;])\s+/).reduce((a, p) => { if (a.length && (a[a.length - 1].length < 30 || p.length < 18 || a[a.length - 1].length + p.length < tran * .85)) a[a.length - 1] += ' ' + p; else a.push(p); return a; }, []);
  window.MilNghi = { moi, gon, het, cho, chia };
})();
