// Giao diện Giải trí: nối cảnh GPT vẽ (mil-giaitri.js) với nhạc thật của Trạm. Màn chiếu trong tranh là chỗ đặt khung YouTube,
// phổ âm của file trong máy được tính sẵn lúc bắt đầu bài để hình đung đưa đúng theo nhạc mà không đụng vào đường phát.
window.MilGiaiTri = (() => {
  const B = document.body, M = () => B.dataset.m === 'giaitri' && !B.dataset.phu && window.MilKieu && MilKieu.giaitri, mini = document.querySelector('#nhacmini');
  let truoc = '', khoa = '', pho = null, phoCho = 0, bat = true; try { bat = localStorage.getItem('mil-tu-giaitri') !== '0'; truoc = sessionStorage.getItem('mil-kieu-truoc') || ''; } catch (e) { }
  // ---- phổ âm tính sẵn: giải mã bài ở 8 kHz, mỗi 50 ms một cột 24 dải
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let s = 2; s <= n; s <<= 1) { const a = -2 * Math.PI / s; for (let i = 0; i < n; i += s) for (let k = 0; k < s / 2; k++) { const c = Math.cos(a * k), d = Math.sin(a * k), x = i + k, y = x + s / 2, tr = re[y] * c - im[y] * d, ti = re[y] * d + im[y] * c; re[y] = re[x] - tr; im[y] = im[x] - ti; re[x] += tr; im[x] += ti; } } }
  async function tinhPho(blob, ma) { try { const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, ab = await blob.arrayBuffer(), buf = await new OC(1, 1, 8000).decodeAudioData(ab), x = buf.getChannelData(0), N = 256, buoc = 400, so = Math.max(0, Math.floor((x.length - N) / buoc)), ra = new Uint8Array(so * 24), re = new Float32Array(N), im = new Float32Array(N), cua = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), mep = Array.from({ length: 25 }, (_, i) => Math.round(1 + 126 * Math.pow(i / 24, 1.8))); let dinh = 1e-6;
      const tam = new Float32Array(so * 24); for (let f = 0; f < so; f++) { for (let i = 0; i < N; i++) { re[i] = x[f * buoc + i] * cua[i]; im[i] = 0; } fft(re, im); for (let b = 0; b < 24; b++) { let s = 0; const a = mep[b], z = Math.max(a + 1, mep[b + 1]); for (let k = a; k < z; k++) s += Math.hypot(re[k], im[k]); const v = Math.sqrt(s / (z - a)) * (1 + b * .09); tam[f * 24 + b] = v; if (v > dinh) dinh = v; } if (f % 400 === 399) await new Promise((r) => setTimeout(r)); if (ma !== phoCho) return; }
      for (let i = 0; i < tam.length; i++) ra[i] = Math.min(255, tam[i] / dinh * 330); if (ma === phoCho) pho = ra; } catch (e) { if (ma === phoCho) pho = null; } }
  const cot = new Array(24).fill(0), layPho = (t) => { if (!pho) return null; const f = t * 20, i = Math.floor(f), u = f - i, n = pho.length / 24; if (i < 0 || i >= n - 1) return null; for (let b = 0; b < 24; b++) cot[b] = (pho[i * 24 + b] * (1 - u) + pho[(i + 1) * 24 + b] * u) / 255; return cot; };
  // ---- đổi giao diện theo nhạc: bật nhạc thì sang Giải trí, tắt hẳn thì về giao diện đang dùng trước đó
  const sang = () => { if (!bat || !window.MilApp || B.dataset.m === 'giaitri' || B.dataset.m === 'so') return; truoc = B.dataset.m; try { sessionStorage.setItem('mil-kieu-truoc', truoc); } catch (e) { } MilApp.doi('giaitri', 1); };
  const ve = () => { if (!truoc || B.dataset.m !== 'giaitri' || !window.MilApp) return; const t = truoc; truoc = ''; try { sessionStorage.removeItem('mil-kieu-truoc'); } catch (e) { } MilApp.doi(t, 1); };
  addEventListener('mil-nhac', (e) => { const l = e.detail && e.detail.lam; if (window.MilNhac && ['dung', 'tiep', 'sau', 'lui'].includes(l)) MilNhac.tay(l); });
  function buoc() { requestAnimationFrame(buoc); const m = M(), n = window.MilNhac && MilNhac.tinh ? MilNhac.tinh() : { ten: '', choi: false, loai: '' };
    if (!m) { if (mini.classList.contains('rap')) { mini.classList.remove('rap'); mini.style.cssText = ''; } return; }
    const k = n.ten + '|' + n.choi + '|' + n.loai; if (k !== khoa) { khoa = k; if (m.setNhac) m.setNhac({ ten: n.ten, choi: n.choi, loai: n.loai }); }
    if (m.setPho) m.setPho(n.loai === 'may' && n.choi ? layPho(n.luc) : null);
    // màn chiếu: khung YouTube nằm đúng chỗ tranh để trống
    const r = n.loai === 'yt' && m.getKhung && m.getKhung(), coRap = !!(r && r.w > 80 && !mini.hidden); if (coRap) { mini.classList.add('rap'); mini.style.cssText = `left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;right:auto`; } else if (mini.classList.contains('rap')) { mini.classList.remove('rap'); mini.style.cssText = ''; } }
  requestAnimationFrame(buoc);
  // mở lại app mà còn kẹt ở Giải trí từ lần trước, không có nhạc: về giao diện cũ
  setTimeout(() => { const n = window.MilNhac && MilNhac.tinh(); if (truoc && n && !n.loai) ve(); }, 4000);
  return { sang, ve, baiMoi: (blob) => { pho = null; const ma = ++phoCho; if (blob) tinhPho(blob, ma); }, get bat() { return bat; }, datBat: (v) => { bat = !!v; try { localStorage.setItem('mil-tu-giaitri', bat ? '1' : '0'); } catch (e) { } } };
})();
