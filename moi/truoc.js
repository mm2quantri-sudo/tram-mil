// Khi đang xem các mảng số liệu, hoạt cảnh 3D thu vào góc nên chỉ vẽ khoảng 8 hình mỗi giây cho nhẹ máy.
{ const g = window.requestAnimationFrame.bind(window); window.MIL_CHAM = false; window.MIL_VE = g; window.requestAnimationFrame = (f) => window.MIL_CHAM ? (setTimeout(() => g(f), 115), 0) : g(f); }

// 3 cảnh có menu mọc ra từ lõi dùng bản riêng trong moi/, app gốc vẫn dùng file cũ
{ const d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src'); Object.defineProperty(HTMLScriptElement.prototype, 'src', { ...d, set(u) { d.set.call(this, /^mil-(core|arch|earth|noel|nam2027|xua|xom|ben|giaitri)\.js$/.test(u) ? 'moi/' + u + '?v=28k' : u); } }); }
