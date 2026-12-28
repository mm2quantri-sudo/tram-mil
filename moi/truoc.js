// Khi đang xem các mảng số liệu, hoạt cảnh 3D thu vào góc nên chỉ vẽ khoảng 8 hình mỗi giây cho nhẹ máy.
{ const g = window.requestAnimationFrame.bind(window); window.MIL_CHAM = false; window.MIL_VE = g; window.requestAnimationFrame = (f) => window.MIL_CHAM ? (setTimeout(() => g(f), 115), 0) : g(f); }

// 3 cảnh có menu mọc ra từ lõi dùng bản riêng trong moi/, app gốc vẫn dùng file cũ
{ const d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src'); Object.defineProperty(HTMLScriptElement.prototype, 'src', { ...d, set(u) { d.set.call(this, /^mil-(core|arch|earth|noel|nam2027|xua|xom|ben|ben2|giaitri|dem|ga|tg)\.js$|^vn\.js$/.test(u) ? 'moi/' + u + '?v=29e' : u); } }); }
// Bến sông có 2 bản: bản đang dùng và bản thử MM2 (mil-ben2.js), đổi bằng nút trong cảnh
window.MIL_BEN2 = false; try { window.MIL_BEN2 = localStorage.getItem('mil-ben-thu') === '1'; } catch (e) { }
