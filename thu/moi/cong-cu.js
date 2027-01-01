// Mở nhanh: gom các nút mở màn (Mil Cabin, Họp, Khách tới, Bàn phím, Giao việc) vào khung ở góc trên, khỏi nằm sát mép dưới điện thoại
{
  const o = document.querySelector('#mocong'), $ = (s) => document.querySelector(s), nut = (id, chu, f) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = chu; b.addEventListener('click', f); return b; };
  // đang xem bảng số thì về Trạm trước, vì mấy màn này nằm trên Trạm
  o.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('#hopkieu').hidden = true; $('#chonkieu').setAttribute('aria-expanded', 'false'); if (document.body.dataset.phu && window.MilTab && !['pdich', 'banphim', 'cai'].includes(b.id)) MilTab.mo('tram'); }, true);
  const giao = $('#giaov');
  o.append(...[$('#pdich'), $('#phopn'), $('#solieun'), $('#khachn'), nut('banphim', 'Bàn phím', () => { location.href = 'ban/'; }), giao && nut('giaov2', 'Giao việc', () => giao.click()), $('#cai')].filter(Boolean));
}
