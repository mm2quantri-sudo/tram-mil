// Khi đang xem các mảng số liệu, hoạt cảnh 3D thu vào góc nên chỉ vẽ khoảng 8 hình mỗi giây cho nhẹ máy.
{ const g = window.requestAnimationFrame.bind(window); window.MIL_CHAM = false; window.MIL_VE = g; window.requestAnimationFrame = (f) => window.MIL_CHAM ? (setTimeout(() => g(f), 115), 0) : g(f); }
