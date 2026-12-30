// Màn Phiên dịch họp đang mở ở thẻ khác trên máy này thì Trạm nhường hẳn: chuyển sang trang chờ im lặng, không nghe, không nói, không nhạc
{ const di = () => location.replace('dich/cho.html'); let m = 0; try { m = +localStorage.getItem('mil-dich-mo') || 0; } catch (e) { } if (window.top === window) { if (Date.now() - m < 45000) di(); if ('BroadcastChannel' in window) new BroadcastChannel('mil-dich').onmessage = (e) => { if (e.data === 'mo') di(); }; } }
// Khi đang xem các mảng số liệu, hoạt cảnh 3D thu vào góc nên chỉ vẽ khoảng 8 hình mỗi giây cho nhẹ máy.
{ const g = window.requestAnimationFrame.bind(window); window.MIL_CHAM = false; window.MIL_VE = g; window.requestAnimationFrame = (f) => window.MIL_CHAM ? (setTimeout(() => g(f), 115), 0) : g(f); }

// 3 cảnh có menu mọc ra từ lõi dùng bản riêng trong moi/, app gốc vẫn dùng file cũ
{ const d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src'); Object.defineProperty(HTMLScriptElement.prototype, 'src', { ...d, set(u) { d.set.call(this, /^mil-(core|arch|earth|noel|nam2027|xua|xom|ben|ben2|giaitri|dem|ga|tg)\.js$|^vn\.js$/.test(u) ? 'moi/' + u + '?v=29j' : u); } }); }
// Bến sông có 2 bản: bản đang dùng và bản thử MM2 (mil-ben2.js), đổi bằng nút trong cảnh
window.MIL_BEN2 = false; try { window.MIL_BEN2 = localStorage.getItem('mil-ben-thu') === '1'; } catch (e) { }
