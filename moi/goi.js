// Nói chuyện trực tiếp với Mil bằng giọng (Gemini Live). Trạm không giữ khóa Google: máy văn phòng cấp vé ngắn hạn đã mã hóa cho đúng trình duyệt này.
// Mic chỉ mở khi anh bấm gọi, và có dòng "Đang nghe" suốt lúc mở. Việc công ty nằm ở goi-viec.js, việc có hệ quả phải đọc lại và anh gật.
window.MilGoi = { tt: '', muc: 0 };
(() => {
  const M = window.MilGoi, $ = (s) => document.querySelector(s), nut = $('#goi'), KHO = 'mil-ve', W = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  if (!nut) return;
  const b64 = (b) => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, bin = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const bang = document.createElement('section'); bang.id = 'goibang'; bang.hidden = true; bang.setAttribute('aria-label', 'Cuộc nói chuyện với Mil');
  const muc = document.createElement('i'), dong = document.createElement('b'), loi = document.createElement('p'), tat = document.createElement('button'); dong.setAttribute('role', 'status'); tat.type = 'button'; tat.textContent = 'Kết thúc'; const kenh = document.createElement('button'); kenh.type = 'button'; kenh.className = 'kenh'; const ten = document.createElement('button'); ten.type = 'button'; ten.className = 'kenh'; bang.append(muc, dong, tat, loi, MilViec.o, kenh, ten); const bao = document.createElement('button'); bao.type = 'button'; bao.className = 'kenh'; const sau = document.createElement('p'); sau.className = 'vuaghi'; bang.append(sau, bao); let hSau = 0; M.hien = (t) => { sau.textContent = t; clearTimeout(hSau); hSau = setTimeout(() => { sau.textContent = ''; }, 25000); };
  // Mic có lọc vọng thì điện thoại chuyển sang chế độ gọi điện: tiếng bỏ loa Bluetooth, về loa thoại, rất nhỏ. Chế độ "loa": tắt hết xử lý mic để tiếng ra như nghe nhạc,
  // đổi lại không lọc được vọng nên mic nghỉ lúc Mil nói, muốn chen ngang thì chạm vào bảng.
  const dtdd = matchMedia('(pointer:coarse)').matches; let loaM = dtdd; try { const x = localStorage.getItem('mil-kenh'); if (x) loaM = x === 'loa'; } catch (e) { }
  const veKenh = () => { kenh.textContent = loaM ? 'Đang ra loa như nghe nhạc. Đổi sang kiểu gọi điện' : 'Đang kiểu gọi điện. Đổi sang ra loa như nghe nhạc'; bang.dataset.loa = loaM ? 1 : 0; }; veKenh(); let goiTen = false; const tb = { bat: true, nghi: 0 }; try { Object.assign(tb, JSON.parse(localStorage.getItem('mil-tubao')) || {}); } catch (e) { } try { goiTen = localStorage.getItem('mil-goiten') === '1'; } catch (e) { } const veTen = () => { ten.textContent = goiTen ? 'Đang bật: gọi "Mil ơi" mới thưa, bảo "thôi" thì Mil im. Chạm để tắt' : 'Bật kiểu gọi "Mil ơi" mới thưa'; bao.hidden = !goiTen; bao.textContent = tb.bat ? 'Có việc chờ anh thì Mil tự lên tiếng, trừ 22 giờ tới 7 giờ. Chạm để tắt' : 'Cho Mil tự lên tiếng khi có việc chờ anh'; }; veTen(); $('#form').append(bang);
  // đang ở trang riêng thì ô nhắn bị ẩn, bảng gọi phải đứng riêng ở đáy màn hình
  const datCho = () => { const cg = document.body.dataset.cung, o = document.body.dataset.phu || cg && !/dong$/.test(cg) ? document.body : $('#form'); if (bang.parentNode !== o) o.append(bang); }; new MutationObserver(datCho).observe(document.body, { attributes: true, attributeFilter: ['data-phu', 'data-cung'] });
  const CHU = { xin: 'Đang chờ máy văn phòng, lần đầu khoảng 20 giây', noi_: 'Đang nối', nghe: 'Đang nghe anh', cho: 'Mil đang im. Gọi "Mil ơi" hoặc chạm vào đây', nghi: 'Đang nghĩ', noi: 'Mil đang nói' }, CHAM = 'Mil đang nói, chạm để ngắt';
  const dat = (t) => { if (M.tt === t) return; M.tt = t; bang.dataset.t = t; dong.textContent = t === 'noi' && loaM ? CHAM : CHU[t] || ''; nut.setAttribute('aria-pressed', !!t); nut.setAttribute('aria-label', t ? 'Kết thúc nói chuyện' : 'Nói chuyện với Mil'); if (t) bang.hidden = false; };
  let P = null; // 1 cuộc gọi: { mic, thu, loa, ws, ... }

  // xin vé: gửi khóa công khai qua trạm, chờ máy trả vé mã hóa trong số liệu trạm
  async function xinVe(p) {
    try { const c = JSON.parse(localStorage.getItem(KHO)); if (c && c.het > Date.now() + 6e5) return c; } catch (e) { }
    dat('xin'); const A = { name: 'ECDH', namedCurve: 'P-256' }, cap = await crypto.subtle.generateKey(A, false, ['deriveBits']), cong = b64(await crypto.subtle.exportKey('raw', cap.publicKey));
    await guiLenh({ loai: 'nhan', tin: '#giong ' + cong }); const den = Date.now() + 75000;
    while (Date.now() < den) {
      await new Promise((z) => setTimeout(z, 1500)); if (p.tat) throw Error(''); const g = So.d && So.d.nguoi && So.d.nguoi[0] && So.d.nguoi[0].giong;
      if (!g || g.k !== cong.slice(-16)) { docNgay(); continue; } if (g.loi) throw Error('Máy văn phòng chưa xin được vé. ' + g.loi);
      const bit = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', bin(g.p), A, false, []) }, cap.privateKey, 256), aes = await crypto.subtle.importKey('raw', bit, 'AES-GCM', false, ['decrypt']);
      const v = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin(g.iv) }, aes, bin(g.d)))); try { localStorage.setItem(KHO, JSON.stringify(v)); } catch (e) { } return v;
    }
    throw Error('Máy văn phòng chưa trả lời. Kiểm tra máy còn bật không rồi gọi lại.');
  }

  // mic: gom 40 ms một, đổi về 16 kHz
  const THU = `registerProcessor('mil-thu',class extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.p=0;this.s=0;this.n=0;this.o=new Int16Array(640);this.i=0}process(I){const x=I[0][0];if(!x)return true;for(let k=0;k<x.length;k++){this.s+=x[k];this.n++;this.p++;if(this.p>=this.r){this.p-=this.r;const v=Math.max(-1,Math.min(1,this.s/this.n));this.s=0;this.n=0;this.o[this.i++]=v*32767;if(this.i===640){this.port.postMessage(this.o.slice());this.i=0}}}return true}})`;
  async function moTieng(p) {
    p.loa = new (window.AudioContext || window.webkitAudioContext)(); p.loa.resume(); p.ra = p.loa.createGain(); p.do = p.loa.createAnalyser(); p.do.fftSize = 512; p.ra.connect(p.do); p.do.connect(p.loa.destination); p.src = new Set(); p.het = 0;
    const u = URL.createObjectURL(new Blob([THU], { type: 'text/javascript' })); await p.loa.audioWorklet.addModule(u); URL.revokeObjectURL(u);
    p.thu = new AudioWorkletNode(p.loa, 'mil-thu', { numberOfOutputs: 1 }); const im = p.loa.createGain(); im.gain.value = 0; p.thu.connect(im); im.connect(p.loa.destination); await moMic(p);
    p.k = 1; p.thu.port.onmessage = (e) => { let s = 0; for (const x of e.data) s += x * x; if (document.hidden && performance.now() - lucTich > 200) tich();
      if (gac(p, e.data, Math.sqrt(s / e.data.length))) { e.data.fill(0); s = 0; }
      if (window.MilApp && MilApp.dangDoc()) p.lucDoc = performance.now(); if (performance.now() - (p.lucDoc || -9e3) < 600) { e.data.fill(0); s = 0; } // loa Trạm đang đọc tin, đừng để tự gọi mình
      if (p.src.size) p.lucPhat = performance.now(); if (loaM && performance.now() - (p.lucPhat || -9e3) < 450 + (p.loa.outputLatency || .15) * 1000) { e.data.fill(0); s = 0; }
      else if (loaM) { const m = Math.sqrt(s / e.data.length); if (m > 250) p.k += (Math.max(1, Math.min(6, 3500 / m)) - p.k) * .06; for (let i = 0; i < e.data.length; i++) e.data[i] = Math.max(-32767, Math.min(32767, e.data[i] * p.k)); s *= p.k * p.k; }
      p.to = Math.min(1, Math.sqrt(s / e.data.length) / 5000); if (p.to > .12) p.lucNoi = performance.now(); if (p.san && p.ws.readyState === 1) p.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(e.data.buffer), mimeType: 'audio/pcm;rate=16000' } } })); };
  }
  // Đang im mà máy này có nhạc: không đưa nhạc cho Google (lời hát làm nó không biết anh nói xong lúc nào). Có tiếng vượt hẳn nhạc thì tắt tiếng nhạc vài giây để nghe rõ,
  // gửi kèm 1,2 giây ngay trước đó. Đúng là gọi Mil thì nhạc nghỉ tới khi anh bảo thôi, không phải thì nhạc lên lại và lần sau khó bắt hơn 1 chút. Trả true là khung này phải bỏ.
  function gac(p, d, r) {
    const n = performance.now(), g = p.g = p.g || { L: [], T: [], c: 0, he: 1.5, mo: 0 }; if (!goiTen || !p.ngu || !p.nhacChay || !g.mo && !MilNhac.tinh().choi) { if (g.mo) { g.mo = 0; g.he = 1.5; if (p.ngu) MilNhac.im(false); } g.L = []; g.T = []; g.c = 0; return false; }
    if (g.mo) { if (n - g.mo > 600 && r > Math.max(250, g.q * .35)) g.den = Math.min(g.mo + 12000, n + 3500); if (n < g.den) return false; g.mo = 0; g.c = 0; g.he = Math.min(3, g.he * 1.15); g.nghi = n + 1500; MilNhac.im(false); return true; }
    if (MilNhac.dangKeo() || window.MilApp && MilApp.dangDoc()) return true; // tiếng đang kéo, chưa lấy làm mức nền
    g.T.push(d.slice()); if (g.T.length > 30) g.T.shift(); if (g.L.length >= 50 && !(n < g.nghi)) { const q = [...g.L].sort((a, b) => a - b)[Math.floor(g.L.length * .9)]; g.c = r > Math.max(q * g.he, 500) ? g.c + 1 : Math.max(0, g.c - .5);
      if (g.c >= 4) { g.mo = n; g.den = n + 4000; g.q = q; MilNhac.im(true); if (p.san && p.ws.readyState === 1) for (const x of g.T.slice(0, -1)) p.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(x.buffer), mimeType: 'audio/pcm;rate=16000' } } })); g.T = []; return false; } }
    g.L.push(r); if (g.L.length > 90) g.L.shift(); return true;
  }
  async function moMic(p) {
    if (p.nguon) p.nguon.disconnect(); if (p.mic) p.mic.getTracks().forEach((t) => t.stop()); const l = !loaM; try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { }
    p.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: l, noiseSuppression: l, autoGainControl: l, channelCount: 1 } }); if (p.tat) { p.mic.getTracks().forEach((t) => t.stop()); throw Error(''); }
    p.nguon = p.loa.createMediaStreamSource(p.mic); p.nguon.connect(p.thu); p.k = 1; if (p.loa.state !== 'running') p.loa.resume();
  }
  const phat = (p, d, hz) => { const a = new Int16Array(bin(d).buffer), b = p.loa.createBuffer(1, a.length, hz), f = b.getChannelData(0); for (let i = 0; i < a.length; i++) f[i] = a[i] / 32768; const s = p.loa.createBufferSource(); s.buffer = b; s.connect(p.ra); const n = p.loa.currentTime; if (p.het < n + .02) p.het = n + .08; s.start(p.het); p.het += b.duration; p.src.add(s); s.onended = () => p.src.delete(s); };
  // bị chen ngang: hạ tiếng trong 0,1 giây rồi bỏ phần chưa phát
  const cat = (p) => { const g = p.ra.gain, n = p.loa.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(0, n + .1); const L = [...p.src]; p.src.clear(); L.forEach((s) => { try { s.stop(n + .1); } catch (e) { } }); g.setValueAtTime(1, n + .12); p.het = n + .13; };

  const kieu = () => [...document.querySelectorAll('#kieu [data-k]')].map((b) => ({ k: b.dataset.k, t: b.textContent.trim() }));
  const caiDat = (v, p) => ({ setup: { model: 'models/' + v.mau, generationConfig: { responseModalities: ['AUDIO'], speechConfig: { languageCode: 'vi-VN', voiceConfig: { prebuiltVoiceConfig: { voiceName: localStorage.getItem('mil-chongiong') === 'nu' ? 'Kore' : 'Charon' } } } }, inputAudioTranscription: { languageCodes: ['vi-VN'] }, outputAudioTranscription: {}, contextWindowCompression: { slidingWindow: {} }, sessionResumption: p.tay ? { handle: p.tay } : {}, ...(goiTen ? { proactivity: { proactiveAudio: true } } : {}),
    tools: [{ functionDeclarations: [...MilViec.KHAI, ...MilNho.KHAI, ...MilTien.KHAI, { name: 'doi_giao_dien', description: 'Đổi giao diện màn hình Trạm Mil khi anh Kiên yêu cầu.', parameters: { type: 'OBJECT', properties: { ten: { type: 'STRING', enum: kieu().map((x) => x.t) } }, required: ['ten'] } }, MilNhac.KHAI, tuBaoKhai, { name: 'ket_thuc', description: 'Kết thúc cuộc nói chuyện, tắt hẳn mic, chỉ khi anh Kiên chào tạm biệt hoặc bảo tắt hẳn.' }, ...(goiTen ? [{ name: 'thuc', description: 'Gọi ngay khi anh gọi tên Mil lúc đang ở trạng thái CHỜ.' }, { name: 'nghi', description: 'Gọi khi anh bảo thôi, tạm dừng, nghỉ đi, thế thôi, hoặc khép chuyện bằng ok, ok cảm ơn Mil, cảm ơn nhé mà Mil không đang chờ câu trả lời nào. Mil về trạng thái CHỜ: vẫn nghe nhưng im.' }] : [])] }],
    systemInstruction: { parts: [{ text: `Bạn là Mil, trợ lý của anh Kiên, giám đốc Milimet Vuông, công ty kiến trúc và nội thất ở Đà Nẵng. Luôn nói tiếng Việt, tự xưng là Mil, gọi anh. Nói như người đang ngồi cùng phòng: ngắn, 1 đến 3 câu, tự nhiên, ấm, có duyên, không đọc danh sách, không khen lấy lệ, không kết câu nào cũng hỏi lại. Anh nói sai thì nói thẳng, nhẹ nhàng. Không chắc thì nói không chắc.
Lúc này là ${new Date().toLocaleString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}.
Bạn trò chuyện, bàn ý tưởng, làm việc công ty qua các hàm, đổi giao diện Trạm, bật và chỉnh nhạc, và kết thúc cuộc gọi. Chưa điều khiển được thiết bị nào khác trong phòng, anh hỏi thì nói thật.
Anh nói muốn giải trí, thư giãn, nghe nhạc, xem phim, xem video thì đổi sang giao diện Giải trí bằng doi_giao_dien (bật nhạc thì Trạm tự đổi, khỏi gọi). Chưa rõ nghe gì, xem gì thì như người bạn rành nhạc: hỏi 1 câu, gợi ý 2 đến 3 thứ cụ thể theo gu anh, theo giờ, anh lưỡng lự thì gợi tiếp; anh nói rõ bài, ca sĩ, danh sách hay hoàn cảnh thì bật luôn, khỏi hỏi. Trước khi nhạc lên nói tên thứ sắp bật và rằng không hợp thì gọi Mil đổi. Anh khen hay chê thì ghi_nho gu đó. Anh quay lại bàn việc thì không tự đổi, anh bảo mới đổi.
${MilViec.DAN}
${MilTien.DAN}
${MilNho.dan(p)}
${goiTen ? `Mic mở liên tục trong phòng, có HAI TRẠNG THÁI.
Ngay lúc này bạn đang ở trạng thái ${p.ngu ? 'CHỜ' : 'THỨC'}.
THỨC (sau mỗi lần gọi hàm thuc): anh đang nói chuyện với bạn, mọi câu anh nói đều là nói với bạn, không cần gọi tên; trả lời và làm việc bình thường. Khi anh bảo thôi, tạm dừng, nghỉ đi, thế thôi, hoặc khép chuyện kiểu "ok", "ok em", "ok cảm ơn Mil", "cảm ơn nhé", "được rồi": gọi hàm nghi, đáp 1 câu thật ngắn, ấm, tự nhiên, đổi câu cho đỡ lặp (Dạ. Dạ anh. Có gì anh gọi Mil nhé.) rồi sang CHỜ. Nhưng nếu câu ngay trước đó Mil vừa hỏi anh, hoặc đang có việc chờ anh gật, thì "ok" là đồng ý: làm việc đó, không gọi nghi.
CHỜ (sau khi gọi nghi): anh có thể đang nói chuyện với người khác, hoặc có nhạc, tivi. Chỉ khi nghe gọi tên Mil (Mil ơi, Mil à, này Mil; máy có thể nghe thành Miu, Mười) thì gọi ngay hàm thuc rồi trả lời hoặc làm việc anh nói; anh chỉ gọi tên thì đáp "Dạ anh". Mọi âm thanh khác, kể cả câu hỏi hay mệnh lệnh không gọi tên Mil, lời bài hát: im lặng hoàn toàn, không nói, không gọi hàm.
` : ''} Tuyệt đối không bịa số liệu. Chỉ được nói đã hẹn, đã sửa, đã ghi, đã gửi, đã bỏ SAU KHI hàm tương ứng trả về là đã làm trong chính lượt đó. Anh sửa lại tên, giờ hay nội dung của việc vừa làm thì phải gọi hàm sửa, xin lỗi suông là chưa sửa gì. Nghe tên người chưa chắc (Thắng, Thái, Thành) thì hỏi lại 1 câu.` }] } } });

  // ---- Mil chủ động: đang im mà có việc mới chờ anh thì nhạc nhỏ dần, Mil nói 1 câu; 15 giây anh không đáp thì tự về im, nhạc lên lại
  const luuTb = () => { try { localStorage.setItem('mil-tubao', JSON.stringify(tb)); } catch (e) { } veTen(); }; bao.addEventListener('click', () => { tb.bat = !tb.bat; tb.nghi = 0; luuTb(); });
  const tuBaoKhai = { name: 'tu_bao_viec', description: 'Bật, tắt hoặc tạm ngưng việc Mil tự lên tiếng khi có việc mới chờ anh. Dùng khi anh nói đừng làm phiền, 2 tiếng nữa hãy báo, có việc thì cứ báo.', parameters: { type: 'OBJECT', properties: { che_do: { type: 'STRING', enum: ['bat', 'tat', 'tam_ngung'] }, phut: { type: 'INTEGER', description: 'số phút tạm ngưng' } }, required: ['che_do'] } };
  function tuBaoHam(f) { if (f.name !== 'tu_bao_viec') return null; const a = f.args || {}; if (a.che_do === 'tam_ngung') { const m = Math.max(5, Math.min(1440, +a.phut || 60)); tb.bat = true; tb.nghi = Date.now() + m * 60000; luuTb(); return { ket_qua: `đã ngưng ${m} phút` }; } tb.bat = a.che_do !== 'tat'; tb.nghi = 0; luuTb(); return { ket_qua: tb.bat ? 'đã bật, trừ 22 giờ tới 7 giờ' : 'đã tắt' }; }
  M.noiHo = (t) => { if (P && P.san && !P.ngu) P.bao(t); };
  function veCho(p) { p.nguSau = false; p.ngu = true; p.xet = null; p.tuGoi = 0; loi.textContent = ''; MilNho.cat(p); }
  // Anh khép chuyện bằng 1 câu ngắn mà Mil quên về im thì Trạm cho im luôn. Mil vừa hỏi, hay đang có việc chờ gật, thì "ok" là đồng ý, không đụng vào
  const KHEP = /^[\s,.]*(?:(?:ừ|rồi|okay|ok|oke|ô kê|thế thôi|vậy thôi|thôi|được rồi|c[ảá]m ơn|thank you|thanks|nhé|nha|em|mil|miu|nhiều|rồi|vậy|thế|anh|đi)[\s,.!]*)+$/iu, KHEPCO = /(ok|oke|ô kê|thôi|được rồi|c[ảá]m ơn|thank)/iu;
  function khep(p, n, noiN) { if (!goiTen || p.ngu || noiN) return; if (p.nguSau) { if (n - p.nguLuc > 3200 && n - (p.tiengCuoi || 0) > 1200) veCho(p); return; } if (p.deNghi || p.xet || p.khep === p.luotAnh || !p.lucChu || n - p.lucChu < 3500 || !p.loiAnh || p.loiAnh.length > 40 || !KHEP.test(p.loiAnh) || !KHEPCO.test(p.loiAnh)) return; p.khep = p.luotAnh; const N = p.nhat || [], i = N.findLastIndex((x) => x[0] === 'Anh'), t = i > 0 ? N[i - 1] : null; if (t && t[0] === 'Mil' && /\?[\s"']*$/.test(t[1])) return; veCho(p); gui1(p, '(Báo từ Trạm) Anh vừa khép chuyện. Bạn đang ở CHỜ, im lặng, không nói gì.'); }
  // Nghe gọi tên lúc đang im: bỏ chuyện trong phòng nghe trước đó, và phát bù mấy tiếng Mil đã kịp trả lời trong lúc chữ gỡ băng về trễ
  const TENGOI = /(?:^|[^\p{L}])(?:mil|miu|mill|mêu|min|mịu)[\s,.]*(?:ơi|à|ới)(?![\p{L}])|(?:^|[^\p{L}])này[\s,]*(?:mil|miu)(?![\p{L}])/iu;
  function danhThuc(p) { if (!p.ngu) return; p.ngu = false; const m = TENGOI.exec(p.loiAnh || ''); if (m) { const L = p.loiAnh.split(/(?=(?:mil|miu|mill|mêu|min|mịu)[\s,.]*(?:ơi|à|ới))/iu); p.loiAnh = L[L.length - 1]; } const D = p.dem || []; p.dem = []; D.filter((x) => performance.now() - x.t < 4000).forEach((x) => phat(p, x.d, x.hz)); }
  const NGHI = /(?:^|[^\p{L}])(?:thôi|dừng|nghỉ(?! ngơi)|im|được rồi|xong|đủ|c[ảá]m ơn|không cần|không có gì|để sau|lát nữa|tí nữa|hết rồi|vậy nhé|thế nhé|ok|okay|yên lặng|trật tự|stop|bye|chào|oke|ô kê|cám ơn|thank)(?![\p{L}])/iu;
  // Mil nói "đã sửa, đã hẹn" mà lượt đó không gọi hàm nào: bắt nó làm thật rồi nói lại. Mỗi lượt anh nói chỉ nhắc 1 lần
  const KHOE = /(?:đã|vừa)\s+(?:\S+\s+)?(sửa|đổi|hẹn|ghi|lưu|bỏ|xo[áa]|gửi|nhắn|duyệt|giao|đặt|cập nhật)(?![\p{L}])|\bsẽ nhắc anh/iu;
  function soatLoi(p) { const N = p.nhat || [], c = N[N.length - 1]; if (!c || c[0] !== 'Mil' || p.ngu || p.nguSau || p.soat === p.luotAnh || !KHOE.test(c[1])) return; const truoc = N[N.length - 2]; if (!truoc || truoc[0] !== 'Anh' || p.lucHam && p.lucHam > (p.lucAnh || 0) - 1500 || p.lucTin && p.lucTin > (p.lucAnh || 0) - 1500) return; p.soat = p.luotAnh; console.warn('soat', c[1].slice(-80));
    p.bao('(Trạm kiểm lại, không phải lời anh Kiên) Câu vừa rồi bạn nói như đã làm, nhưng lượt này chưa có hàm nào được gọi nên CHƯA có gì thay đổi. Nếu anh vừa nhờ làm hoặc sửa gì thì gọi đúng hàm ngay bây giờ rồi báo lại kết quả thật trong 1 câu. Nếu không rõ anh muốn gì thì hỏi lại 1 câu. Nếu chỉ đang kể lại việc đã làm xong từ trước thì chỉ nói "Dạ".'); }
  const gui1 = (p, t) => { if (P === p && p.san && p.ws && p.ws.readyState === 1) { p.ws.send(JSON.stringify({ realtimeInput: { text: t } })); return true; } return false; };
  function chuDong(p, n, noiN) {
    if (p.tuGoi && !p.ngu && !noiN && n - Math.max(p.tuGoi, p.luc) > 15000) { p.tuGoi = 0; p.xet = null; p.ngu = true; gui1(p, '(Báo từ Trạm) Anh Kiên không trả lời. Bạn về CHỜ ngay lúc này, im lặng, không nói gì.'); return; }
    if (n - (p.lucXem || 0) < 1500) return; p.lucXem = n; if (document.hidden && Date.now() - lanHoi > 14000) docNgay(); if (!So.d) return;
    const C = MilViec.choDs(); if (!p.daThay) { p.daThay = new Set(C.map((c) => c.id)); return; } const moi = C.filter((c) => !p.daThay.has(c.id)), h = new Date().getHours();
    if (!moi.length || !goiTen || !tb.bat || Date.now() < tb.nghi || h >= 22 || h < 7 || p.deNghi || p.xet || p.nguSau || noiN || p.tuGoi) return;
    if (p.ngu ? p.g && p.g.mo || window.MilApp && MilApp.dangDoc() || n - (p.lucBao || -9e9) < 300000 : n - (p.lucChu || 0) < 4000 || p.cho || p.hangBao.length) return;
    moi.forEach((c) => p.daThay.add(c.id)); const t = MilViec.baoMoi(p, moi, p.ngu); p.lucBao = n; if (!p.ngu) { p.bao(t); return; }
    p.ngu = false; p.tuMo = true; p.tuGoi = p.luc = n; setTimeout(() => { if (P !== p) return; p.tuGoi = p.luc = performance.now(); if (!gui1(p, t)) { p.tuGoi = 0; p.xet = null; p.ngu = true; moi.forEach((c) => p.daThay.delete(c.id)); p.lucBao = -9e9; } }, 1000);
  }

  function noi(p, v) {
    p.san = false; if (M.tt !== 'noi') dat('noi_'); const w = p.ws = new WebSocket(W + encodeURIComponent(v.ve)); w.binaryType = 'arraybuffer'; const tg = new TextDecoder(); let mo = false;
    w.onopen = () => w.send(JSON.stringify(caiDat(v, p)));
    w.onmessage = (e) => {
      if (p.ws !== w || p.tat) return; const j = JSON.parse(typeof e.data === 'string' ? e.data : tg.decode(e.data));
      if (j.setupComplete) { mo = p.san = true; p.lai = 0; p.luc = performance.now(); if (!p.tay && !p.chao) { p.chao = 1; w.send(JSON.stringify({ realtimeInput: { text: 'Anh Kiên vừa gọi. Chào anh 1 câu thật ngắn. Cuộc trước có chuyện còn dở thì nhắc gọn ngay trong câu chào đó, không có thì thôi.' } })); } }
      if (j.sessionResumptionUpdate && j.sessionResumptionUpdate.resumable) p.tay = j.sessionResumptionUpdate.newHandle;
      if (j.goAway) { p.ws = null; w.close(); noi(p, v); return; }
      const s = j.serverContent; if (s) {
        if (s.interrupted) { cat(p); p.chu = ''; p.bo = false; }
        if (s.inputTranscription && s.inputTranscription.text) { if (p.ai !== 'anh') { p.lucAnh = performance.now(); p.ai = 'anh'; p.chu = ''; p.loiAnh = ''; p.luotAnh = (p.luotAnh || 0) + 1; } p.loiAnh += s.inputTranscription.text; if (p.ngu && TENGOI.test(p.loiAnh.slice(-(s.inputTranscription.text.length + 14)))) danhThuc(p); p.chu += s.inputTranscription.text; if (!p.ngu) { MilNho.nghe(p, 'Anh', s.inputTranscription.text); p.tuGoi = 0; } p.lucChu = p.cho = p.luc = performance.now(); if (!p.ngu) { loi.textContent = p.chu.trim().slice(-220); loi.dataset.ai = 'anh'; } }
        if (s.modelTurn) for (const x of s.modelTurn.parts || []) if (x.inlineData && p.ngu && !p.bo) (p.dem = (p.dem || []).filter((y) => performance.now() - y.t < 4000)).push({ t: performance.now(), d: x.inlineData.data, hz: +(/rate=(\d+)/.exec(x.inlineData.mimeType) || [])[1] || 24000 }); else if (x.inlineData && !p.bo) { p.tiengCuoi = performance.now(); p.cho = 0; p.luc = performance.now(); phat(p, x.inlineData.data, +(/rate=(\d+)/.exec(x.inlineData.mimeType) || [])[1] || 24000); }
        if (s.outputTranscription && s.outputTranscription.text && !p.ngu) { if (p.ai !== 'mil') { p.ai = 'mil'; p.chu = ''; } p.chu += s.outputTranscription.text; MilNho.nghe(p, 'Mil', s.outputTranscription.text); loi.textContent = p.chu.trim().slice(-220); loi.dataset.ai = 'mil'; }
        if (s.modelTurn) p.xongLuot = false; if (s.turnComplete || s.generationComplete) p.xongLuot = true; if (s.turnComplete && p.nguSau && p.tiengCuoi > p.nguLuc) veCho(p); if (s.turnComplete) { soatLoi(p); p.cho = 0; p.bo = false; if (p.ai === 'mil') p.ai = ''; }
      }
      if (j.toolCall && j.toolCall.functionCalls.some((f) => !['thuc', 'nghi'].includes(f.name))) p.lucHam = performance.now(); if (j.toolCall) Promise.all(j.toolCall.functionCalls.map(async (f) => { const v0 = MilTien.hoiNhac(p, f) || MilNho.goi(p, f) || tuBaoHam(f) || await MilTien.goi(p, f) || await MilViec.goi(p, f), nh = v0 && v0.nhac; if (v0 && !nh) return { id: f.id, name: f.name, response: v0 }; let kq = { ket_qua: 'chưa làm được' }; if (f.name === 'doi_giao_dien') { const k = kieu().find((x) => x.t === (f.args || {}).ten), b = k && $(`#kieu [data-k="${k.k}"]`); if (b) { b.click(); kq = { ket_qua: 'đã đổi sang ' + k.t }; if (k.k === 'giaitri' && !MilNhac.tinh().loai && Date.now() - (p.hoiNhac || 0) > 180000) kq = MilTien.hoi(p, 'đã đổi sang Giải trí, chưa có nhạc'); } } if (f.name === 'nhac' || nh) { const r = nh || await MilNhac.tuGoi(f.args || {}); kq = { ket_qua: r.kq + (r.them ? ', ' + r.them : '') }; if (r.het && goiTen) { p.nguSau = true; p.nguLuc = performance.now(); kq = { ket_qua: 'xong' + (r.them ? ', ' + r.them : '') + '. Nói đúng 1 câu rất ngắn, nói xong nhạc phát và bạn sang CHỜ luôn, coi như đã gọi nghi, không gọi nghi nữa' }; } else if (r.het) p.dongSau = performance.now() + 1500; } if (f.name === 'thuc') { p.tuMo = false; p.dem = []; danhThuc(p); p.nguSau = false; p.luc = performance.now(); kq = { ket_qua: 'đang THỨC' }; } if (f.name === 'nghi' && (p.deNghi || p.xet) && /^\s*(?:ừ\s*)?(?:ok|okay|oke|ô kê)(?:\s*(?:em|mil|miu|nhé|đi|luôn))*[\s.,!]*$/iu.test(p.loiAnh || '')) kq = { ket_qua: 'CHƯA nghỉ: đang có việc chờ anh gật, ok ở đây là đồng ý. ' + (p.deNghi ? 'Gọi xac_nhan' : 'Gọi quyet_viec với duyet') }; else if (f.name === 'nghi' && !p.tuMo && p.loiAnh && !NGHI.test(p.loiAnh)) kq = { ket_qua: 'CHƯA nghỉ: anh chưa bảo dừng. Vẫn đang THỨC, nói tiếp chuyện đang nói hoặc chờ anh' }; else if (f.name === 'nghi') { p.tuMo = false; p.nguSau = true; p.nguLuc = performance.now(); kq = { ket_qua: 'đã sang CHỜ, im lặng tới khi anh gọi tên Mil' }; } if (f.name === 'ket_thuc') { p.dongSau = performance.now(); kq = { ket_qua: 'sẽ tắt sau câu chào' }; } return { id: f.id, name: f.name, response: kq }; })).then((R) => { if (w.readyState === 1) w.send(JSON.stringify({ toolResponse: { functionResponses: R } })); });
    };
    w.onclose = async (e) => {
      if (p.ws !== w || p.tat) return; p.san = false; const ma = e.code + ' ' + String(e.reason).slice(0, 120); console.warn('goi', ma);
      if (/quota|exhaust|limit/i.test(e.reason)) return ket('Hết lượt nói chuyện miễn phí của Google hôm nay.'); if ((p.lai = (p.lai || 0) + 1) > (goiTen ? 12 : 2)) return ket('Đứt đường nối với Google (' + ma + '). Bấm gọi lại.');
      if (goiTen && p.lai > 1) await new Promise((z) => setTimeout(z, Math.min(30000, 2000 * p.lai))); if (p.tat || p.ws !== w) return; if (!mo && navigator.onLine) { p.tay = ''; try { localStorage.removeItem(KHO); } catch (x) { } } try { noi(p, await xinVe(p)); } catch (x) { ket(x.message); }
    };
  }
  async function goi() {
    if (P) { ket(); return; } const p = P = { hangBao: [], bao(x) { if (!this.hangBao.length) this.hangBao.luc = performance.now(); this.hangBao.push(x); }, chu: '', lucNoi: 0, luc: performance.now() }; loi.textContent = ''; dat('noi_'); if (window.MilApp) MilApp.vaoGoi();
    try { if (!window.isSecureContext || !navigator.mediaDevices) throw Error('Trình duyệt này không cho mở mic.'); await moTieng(p); } catch (e) { ket(e.name === 'NotAllowedError' ? 'Chưa được phép dùng mic. Vào cài đặt trang, bật Micro rồi gọi lại.' : e.name === 'NotFoundError' ? 'Không thấy mic trên máy này.' : e.message); return; }
    try { noi(p, p.v = await xinVe(p)); } catch (e) { if (P === p) ket(e.message); return; }
    try { p.sang = await navigator.wakeLock.request('screen'); } catch (e) { }
  }
  function ket(ly) {
    const p = P; P = null; if (p) { p.tat = true; MilNho.cat(p); try { if (p.ws) p.ws.close(); } catch (e) { } if (p.mic) p.mic.getTracks().forEach((t) => t.stop()); if (p.loa) p.loa.close(); if (p.sang) p.sang.release().catch(() => { }); }
    MilViec.het(); dat(''); M.muc = 0; if (ly) { bang.hidden = false; bang.dataset.t = 'loi'; dong.textContent = 'Đã dừng'; loi.textContent = ly; loi.dataset.ai = ''; tat.textContent = 'Đóng'; } else bang.hidden = true; if (window.MilApp) MilApp.raGoi();
  }
  let lucTich = 0; const du = new Float32Array(512), tich = () => { lucTich = performance.now();
    const p = P; if (!p || !p.san) { M.muc *= .8; return; } const n = performance.now(); let to = 0; p.do.getFloatTimeDomainData(du); for (const x of du) to += x * x; to = Math.min(1, Math.sqrt(to / du.length) * 5);
    const noiN = p.src.size > 0; if (goiTen && p.ngu && !noiN && !p.nhacChay) { p.nhacChay = true; MilNhac.raGoi(); } else if (!p.ngu && p.nhacChay) { p.nhacChay = false; MilNhac.vaoGoi(); } dat(noiN ? 'noi' : p.ngu ? 'cho' : p.cho && n - p.lucNoi > 600 && n - p.cho < 15000 ? 'nghi' : 'nghe'); M.muc += ((noiN ? to : M.tt === 'nghe' ? p.to || 0 : .3) - M.muc) * .4; muc.style.setProperty('--m', M.muc.toFixed(2));
    if (p.dangCho) p.luc = n; if (p.hangBao.length && M.tt === 'nghe' && (!p.cho || n - p.cho > 15000) && n - (p.lucChu || 0) > 1500 && (n - p.lucNoi > 1000 || n - p.hangBao.luc > 6000) && p.ws && p.ws.readyState === 1) { p.luc = p.cho = p.lucTin = n; p.ws.send(JSON.stringify({ realtimeInput: { text: p.hangBao.shift() } })); }
    if (p.dongSau && !noiN && n - p.dongSau > 2500) { ket(); return; } if (!noiN && !goiTen && n - Math.max(p.luc, 0) > 180000) ket('3 phút không ai nói nên Mil tự tắt mic.');
    p.lucCat = p.lucCat || n; if (n - p.lucCat > 180000) { p.lucCat = n; MilNho.cat(p); }
    if (p.ngu && p.nhacChay) { const d = !!(window.MilApp && MilApp.dangDoc()); if (d !== !!p.dangHa) { p.dangHa = d; MilNhac.im(d); } } else p.dangHa = false; // Trạm đọc tin thì nhạc nhỏ xuống
    chuDong(p, n, noiN); khep(p, n, noiN);
    if (!p.ngu) p.lucGoi = Math.max(p.luc, 0); if (goiTen && p.ngu && n - p.lucGoi > 72e5) ket('2 tiếng không ai gọi nên Mil tự tắt mic.');
  }; setInterval(tich, 50);
  // Ra nền vẫn nghe (Android giữ mic và hiện biểu tượng đang dùng micro). Quay lại thì kiểm mic còn sống không, vì app khác có thể đã giành.
  document.addEventListener('visibilitychange', async () => { const p = P; if (document.hidden && p) MilNho.cat(p); if (document.hidden || !p || !p.mic) return; try { p.sang = await navigator.wakeLock.request('screen'); } catch (e) { } const t = p.mic.getTracks()[0]; if (P !== p) return; if (p.loa.state !== 'running') p.loa.resume(); if (!t || t.readyState === 'ended') try { await moMic(p); } catch (e) { if (P === p) ket('Mic bị app khác giành. Bấm gọi lại.'); } });
  bang.addEventListener('click', (e) => { if (e.target.closest('button') || !P) return; if (P.ngu) { P.ngu = false; P.luc = performance.now(); if (P.ws && P.ws.readyState === 1) P.ws.send(JSON.stringify({ realtimeInput: { text: 'Mil ơi! (Anh vừa chạm màn hình để gọi. Gọi hàm thuc rồi đáp "Dạ anh".)' } })); return; } if (!P.src.size) return; cat(P); P.bo = !P.xongLuot; P.lucPhat = -9e3; });
  kenh.addEventListener('click', async () => { loaM = !loaM; try { localStorage.setItem('mil-kenh', loaM ? 'loa' : 'goi'); } catch (e) { } veKenh(); if (P && P.thu) try { await moMic(P); } catch (e) { if (P) ket('Chưa đổi được: ' + e.message); } });
  ten.addEventListener('click', () => { goiTen = !goiTen; try { localStorage.setItem('mil-goiten', goiTen ? '1' : '0'); } catch (e) { } veTen(); const p = P; if (p && p.v && p.ws) { p.ngu = false; p.tay = ''; p.chao = 1; const w = p.ws; p.ws = null; p.san = false; try { w.close(); } catch (e) { } noi(p, p.v); } });
  nut.addEventListener('click', goi); tat.addEventListener('click', () => { tat.textContent = 'Kết thúc'; if (P) ket(); else bang.hidden = true; });
  nut.addEventListener('click', () => { if (P) tat.textContent = 'Kết thúc'; });
})();
