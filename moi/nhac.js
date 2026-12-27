// Góc nhạc: bật nhạc trên máy tính của anh từ Trạm. Trạm chỉ gửi tên bài và nút bấm; máy tự tìm và mở 1 cửa sổ nhạc riêng.
window.MilNhac = (() => {
  const the = (t, a, ...c) => { const e = document.createElement(t); for (const k in a) k === 'on' ? e.addEventListener('click', a.on) : e.setAttribute(k, a[k]); e.append(...c); return e; };
  let cho = 0, tin = '', hen = 0, phat = false; const TEN = { dung: 'Tạm dừng', tiep: 'Phát tiếp', sau: 'Bài sau', nho: 'Nhỏ bớt', to: 'To lên', tat: 'Tắt nhạc' };
  const o = the('input', { type: 'text', 'aria-label': 'Tên bài hoặc ca sĩ', placeholder: 'Tên bài, ca sĩ hoặc kiểu nhạc', autocomplete: 'off', maxlength: '150' }), dong = the('p', { role: 'status' }), f = the('form', {}, o, the('button', { type: 'submit' }, 'Bật'));
  const nutL = the('div', { class: 'nut' }, ...Object.keys(TEN).map((k) => the('button', { type: 'button', 'data-n': k, on: () => gui({ lam: k }) }, TEN[k])));
  const hop = the('div', { id: 'nhacz', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nhạc trên máy tính', hidden: '' }, the('div', {}, the('h2', {}, 'Nhạc trên máy tính'), f, dong, nutL, the('button', { type: 'button', class: 'dong', on: () => dongHop() }, 'Đóng')));
  document.body.append(hop); hop.addEventListener('click', (e) => { if (e.target === hop) dongHop(); }); hop.addEventListener('keydown', (e) => { if (e.key === 'Escape') dongHop(); });
  const dongHop = () => { hop.hidden = true; const l = document.querySelector('#loa'); if (l) l.focus(); }, mo = () => { hop.hidden = false; ve(); if (!matchMedia('(pointer:coarse)').matches) o.focus(); };
  const nay = () => (So.d && So.d.nguoi && So.d.nguoi[0] && So.d.nguoi[0].nhac) || null;
  const ve = () => { const n = nay(); if (cho && n && n.luc > cho) { cho = 0; clearTimeout(hen); } const p = !!(n && n.tt === 'dang'); if (p !== phat) { phat = p; if (window.MilApp) MilApp.raGoi(); }
    dong.textContent = cho ? tin : n && n.loi ? 'Chưa được: ' + n.loi : n && n.tt === 'dang' ? 'Đang phát: ' + n.ten : n && n.tt === 'dung' ? 'Đang tạm dừng: ' + n.ten : n && n.tt === 'mo' ? 'Đã mở nhưng chưa thấy phát: ' + n.ten : 'Chưa bật nhạc.'; };
  async function gui(j) { cho = So.d ? Math.max(So.d.luc || 0, (nay() || {}).luc || 0) : 1; tin = j.lam === 'bat' ? `Đang tìm "${j.ten}", khoảng 30 giây` : `Đã gửi: ${TEN[j.lam].toLowerCase()}, chờ vài giây`; ve(); clearTimeout(hen); hen = setTimeout(() => { cho = 0; ve(); dong.textContent = 'Máy tính chưa trả lời. Kiểm tra máy còn bật không.'; }, 90000);
    try { await guiLenh({ loai: 'nhan', tin: '#nhac ' + JSON.stringify(j) }); } catch (e) { cho = 0; clearTimeout(hen); dong.textContent = e.message; throw e; } }
  f.addEventListener('submit', (e) => { e.preventDefault(); const t = o.value.trim(); if (t) { o.blur(); gui({ lam: 'bat', ten: t }).catch(() => { }); } }); So.nghe.push(ve);
  // gõ hoặc nói vào ô nhắn: "bật nhạc Trịnh", "tạm dừng nhạc", "tắt nhạc"
  const lenh = (x) => { x = String(x).normalize('NFC').trim().replace(/^mil\s*(ơi)?[\s,.!]*/i, '').replace(/[.!\s]+$/, ''); if (/nhạc nền/i.test(x)) return false; let m = /^(?:bật|mở|phát)\s+(?:cho (?:tôi|anh|a|tao)\s+)?(?:bài hát|bài|nhạc)\s+(.{2,150})$/iu.exec(x); if (m) { gui({ lam: 'bat', ten: (/^\S+\s+(?:cho \S+\s+)?nhạc/iu.test(x) ? 'nhạc ' : '') + m[1] }).catch(() => { }); mo(); return true; }
    m = /^(tạm dừng|dừng|phát tiếp|tiếp tục|chuyển|qua|tắt)\s+(nhạc|bài(?: khác| sau| tiếp)?)$/iu.exec(x); if (!m) return false; const k = { 'tạm dừng': 'dung', 'dừng': 'dung', 'phát tiếp': 'tiep', 'tiếp tục': 'tiep', 'chuyển': 'sau', qua: 'sau', 'tắt': 'tat' }[m[1].toLowerCase()]; gui({ lam: k }).catch(() => { }); mo(); return true; };
  return { mo, gui, lenh, dang: () => phat };
})();
