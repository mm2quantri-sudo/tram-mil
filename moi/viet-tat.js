// Bảng viết tắt cho giọng của Mil. Chỉ đổi lúc ĐỌC, chữ hiện trên màn hình giữ nguyên.
// Thêm chữ mới: thêm một cặp vào HOA (viết hoa) hoặc THUONG (gõ tắt khi nhắn tin).
(() => {
  const HOA = {
    // người, chức danh
    KTS: 'kiến trúc sư', KS: 'kỹ sư', GS: 'giám sát', TVGS: 'tư vấn giám sát', CHT: 'chỉ huy trưởng', CTTK: 'chủ trì thiết kế', TVTK: 'tư vấn thiết kế', CĐT: 'chủ đầu tư', CDT: 'chủ đầu tư',
    GĐCN: 'giám đốc chi nhánh', GDCN: 'giám đốc chi nhánh', GĐVP: 'giám đốc văn phòng', GDVP: 'giám đốc văn phòng', GĐXD: 'giám đốc xây dựng', GĐKD: 'giám đốc kinh doanh', TGĐ: 'tổng giám đốc', PGĐ: 'phó giám đốc', BGĐ: 'ban giám đốc', HĐQT: 'hội đồng quản trị',
    NV: 'nhân viên', NS: 'nhân sự', CTV: 'cộng tác viên', KH: 'khách hàng', NCC: 'nhà cung cấp', AE: 'anh em', ACE: 'anh chị em', TTS: 'thực tập sinh', CNV: 'công nhân viên',
    // phòng ban, nơi chốn
    PXD: 'phòng xây dựng', PKD: 'phòng kinh doanh', PKT: 'phòng kế toán', PKC: 'phòng kết cấu', HCNS: 'hành chính nhân sự', CSKH: 'chăm sóc khách hàng', QLHS: 'quản lý hồ sơ', QLDA: 'quản lý dự án', BQL: 'ban quản lý', KD: 'kinh doanh', KT: 'kiến trúc', KC: 'kết cấu', ĐN: 'Đà Nẵng', XD: 'xây dựng', VP: 'văn phòng', NB: 'nội bộ', QL: 'quản lý', MKT: 'marketing',
    HCM: 'Hồ Chí Minh', TPHCM: 'thành phố Hồ Chí Minh', HN: 'Hà Nội', SG: 'Sài Gòn', LC: 'Liên Chiểu', HX: 'Hòa Xuân',
    // giấy tờ, tiền nong
    SĐT: 'số điện thoại', SDT: 'số điện thoại', ĐT: 'điện thoại', HĐ: 'hợp đồng', HD: 'hợp đồng', HĐLĐ: 'hợp đồng lao động', PLHĐ: 'phụ lục hợp đồng', HS: 'hồ sơ', BV: 'bản vẽ', BG: 'báo giá', BC: 'báo cáo', QT: 'quyết toán', QĐ: 'quyết định', STK: 'số tài khoản', MST: 'mã số thuế', CCCD: 'căn cước công dân', CMND: 'chứng minh nhân dân', GPXD: 'giấy phép xây dựng', GPKD: 'giấy phép kinh doanh', UBND: 'ủy ban nhân dân', SXD: 'sở xây dựng',
    YCTK: 'yêu cầu thiết kế', YCĐC: 'yêu cầu điều chỉnh', CPTC: 'chi phí thi công', CP: 'chi phí', DT: 'doanh thu', LN: 'lợi nhuận', VNĐ: 'đồng', VND: 'đồng', GTGT: 'giá trị gia tăng', VAT: 'vát', TNCN: 'thu nhập cá nhân', BHXH: 'bảo hiểm xã hội', BHYT: 'bảo hiểm y tế', TNHH: 'trách nhiệm hữu hạn', TSCĐ: 'tài sản cố định', CCDC: 'công cụ dụng cụ',
    // xây dựng, bản vẽ
    TK: 'thiết kế', TC: 'thi công', TKTC: 'thiết kế thi công', BVTC: 'bản vẽ thi công', BVKT: 'bản vẽ kỹ thuật', CT: 'công trình', VT: 'vật tư', VLXD: 'vật liệu xây dựng', BTCT: 'bê tông cốt thép', BT: 'bê tông', PCCC: 'phòng cháy chữa cháy', MB: 'mặt bằng', MĐ: 'mặt đứng', MC: 'mặt cắt', PN: 'phòng ngủ', PK: 'phòng khách', WC: 'nhà vệ sinh', VSN: 'vệ sinh', TCVN: 'tiêu chuẩn Việt Nam', QCVN: 'quy chuẩn Việt Nam', BĐS: 'bất động sản', STT: 'số thứ tự', ĐVT: 'đơn vị tính',
    // chữ nước ngoài hay gặp
    AI: 'ây ai', ERP: 'i a pi', PDF: 'pê đê ép', CAD: 'cát', DWG: 'đê vê kép gờ', KPI: 'ca pi ai', GPT: 'gi pi ti', OK: 'ô kê', OKE: 'ô kê', NAS: 'nát', QA: 'quy a', QC: 'quy xê', ME: 'em i', MEP: 'em i pi', MM2: 'mi li mét vuông', 'MM²': 'mi li mét vuông'
  };
  const THUONG = {
    ko: 'không', k: 'không', kg: 'không', hok: 'không', khg: 'không', đc: 'được', dc: 'được', trc: 'trước', r: 'rồi', vs: 'với', j: 'gì', ntn: 'như thế nào', cx: 'cũng', lm: 'làm', bn: 'bao nhiêu', bt: 'bình thường', mn: 'mọi người', mng: 'mọi người', ng: 'người', ae: 'anh em', ace: 'anh chị em', a: 'anh', e: 'em', h: 'giờ', oke: 'ô kê', ok: 'ô kê', okie: 'ô kê',
    hs: 'hồ sơ', hđ: 'hợp đồng', sdt: 'số điện thoại', sđt: 'số điện thoại', đt: 'điện thoại', kts: 'kiến trúc sư', cty: 'công ty', cv: 'công việc', nv: 'nhân viên', kh: 'khách hàng', ktra: 'kiểm tra', ctrinh: 'công trình', tk: 'tài khoản', stk: 'số tài khoản', bv: 'bản vẽ', vp: 'văn phòng', ib: 'nhắn tin', tn: 'tin nhắn', ck: 'chuyển khoản', gđ: 'giám đốc', xd: 'xây dựng', ncc: 'nhà cung cấp', ctv: 'cộng tác viên', cskh: 'chăm sóc khách hàng', mkt: 'marketing', trg: 'trường', nc: 'nói chuyện', tl: 'trả lời', sn: 'sinh nhật', pdf: 'pê đê ép', cad: 'cát', chatgpt: 'chát gi pi ti'
  };
  const D = '(?<![\\p{L}\\p{N}_])', C = '(?![\\p{L}\\p{N}_])', L = (s, c = 'gu') => new RegExp(s, c), TEN = '(?=\\p{Lu}\\p{Ll})';
  // sau các chữ này thì A, C, E là tên gọi, không phải anh, chị, em: khối A, trục E, Nguyễn Văn A
  const NHAN = '(?<!(?:^|[^\\p{L}])(?:người|nhóm|khối|nhà|lô|phương án|loại|hạng|block|tòa|mục|phần|khu|căn|trục|trục số|tổ|điểm|lớp|bảng|mẫu|dãy|cửa|văn|thị|đội|bên|khổ|phiếu|tờ|Người|Nhóm|Khối|Nhà|Lô|Phương án|Loại|Hạng|Block|Tòa|Mục|Phần|Khu|Căn|Trục|Trục số|Tổ|Điểm|Lớp|Bảng|Mẫu|Dãy|Cửa|Văn|Thị|Đội|Bên|Khổ|Phiếu|Tờ) )';
  const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'], CHU = { B: 'bê', C: 'xê', D: 'đê', Đ: 'đê', F: 'ép', G: 'gờ', H: 'hát', K: 'ca', L: 'lờ', M: 'mờ', N: 'nờ', P: 'pê', Q: 'quy', R: 'rờ', S: 'ét', T: 'tê', V: 'vê', X: 'ích', Z: 'dét' };
  const LUAT = [
    // số điện thoại: đọc từng số, ngắt 4-3-3
    [L('(?<!\\d)0\\d{2}[ .-]?\\d[ .-]?\\d{2}[ .-]?\\d[ .-]?\\d{2}[ .-]?\\d(?!\\d)'), (m) => { const d = m.replace(/\D/g, ''); return [d.slice(0, 4), d.slice(4, 7), d.slice(7)].map((x) => [...x].map((c) => SO[c]).join(' ')).join(', '); }],
    // xưng hô
    [L(D + 'a\\s?\\/\\s?c' + C, 'giu'), 'anh chị'],
    [L(NHAN + D + 'A(?:\\.\\s?|\\s)' + TEN), 'anh '], [L(NHAN + D + '[Cc](?:\\.\\s?|\\s)' + TEN), 'chị '], [L(NHAN + D + 'E(?:\\.\\s?|\\s)' + TEN), 'em '], [L(D + 'Ng\\.?\\s' + TEN), 'Nguyễn '],
    [L(NHAN + D + 'A(?= (?:\\p{Ll}|$)|[,!?]|$)'), 'anh'], [L(NHAN + D + 'E(?= (?:\\p{Ll}|$)|[,!?]|$)'), 'em'],
    // giờ, đơn vị
    [L('(?<![\\d.,])(\\d{1,2})\\s?[hg](\\d{2})(?![\\p{L}\\d])'), (_, a, b) => +a + ' giờ ' + (+b || '')], [L('(?<![\\d.,])(\\d{1,2})\\s?h' + C), '$1 giờ'], [L('(\\d)\\s?(?:ty|tỷ|tỉ)' + C), '$1 tỷ'],
    [L('(\\d)\\s?(mm|cm|km|kg|m3|m³|md|ha)' + C), (_, a, b) => a + ' ' + { mm: 'mi li mét', cm: 'xen ti mét', km: 'ki lô mét', kg: 'ki lô gam', m3: 'mét khối', 'm³': 'mét khối', md: 'mét dài', ha: 'héc ta' }[b]], [L('(\\d)\\s?(?:m2|m²)' + C), '$1 mét vuông'], [L('\\/(?:m2|m²)' + C), ' một mét vuông'],
    [L('(\\d)\\s?m(?![\\p{L}\\d²³])'), '$1 mét'],
    // chữ một nghĩa khi đứng cạnh chữ khác
    [L(D + 'G[ĐD]\\s?(\\d)(?=\\s+\\d)'), 'giai đoạn $1,'], [L(D + 'G[ĐD]\\s?(\\d)'), 'giai đoạn $1'], [L('(\\d)\\s?(tr|k|đ)' + C), (_, a, b) => a + ' ' + { tr: 'triệu', k: 'nghìn', đ: 'đồng' }[b]], [L(D + 'G[ĐD]' + C), 'giám đốc'], [L(D + 'Q([1-4])(?=\\s?\\/\\s?20|\\s+(?:năm|này|sau|trước))'), 'quý $1'], [L(D + 'T(1[0-2]|[1-9])\\s?\\/\\s?(20\\d\\d)'), 'tháng $1 năm $2'],
    [L(D + 'TP\\.?\\s?(?=HCM|HN|ĐN|\\p{Lu}\\p{Ll})'), 'thành phố '], [L(D + 'TP' + C), 'trưởng phòng'], [L(D + 'CN(?= \\p{Lu})'), 'chi nhánh'], [L(D + 'CN' + C), 'chủ nhật'],
    [L(D + 'ĐN(?= tờ| trang|,? K[TC]' + C + ')'), 'điện nước'], [L('(?<=K[TC],? (?:và |với )?)ĐN' + C), 'điện nước'], [L(D + 'KT(?= Xây Dựng| trưởng| thuế)', 'giu'), 'kế toán'], [L(D + 'DT(?= sàn| đất| xây| sử dụng| \\d+ mét)'), 'diện tích'], [L(D + 'TK(?= \\d)'), 'tài khoản'], [L(D + 'MM(?:2|²)(?![\\p{L}\\d])'), HOA.MM2],
    // tra bảng
    [L(NHAN + D + '[\\p{Ll}]{1,7}' + C), (m, i, x) => !Object.hasOwn(THUONG, m) || /^(k|kg|h|r)$/.test(m) && /\d ?$/.test(x.slice(0, i)) ? m : THUONG[m]],
    [L(D + '[\\p{Lu}]{2,6}' + C), (m) => HOA[m] || (/^[BCDĐFGHKLMNPQRSTVXZ]{2,5}$/.test(m) ? [...m].map((c) => CHU[c]).join(' ') : m)],
    [L(D + '(?:Ko|K|Đc|Dc|Hs|Kts|Sdt|Sđt|Cty|Oke?|Ae|Ace|Mn|Trc|Chatgpt|ChatGPT|Kh|Hđ|Vp)' + C), (m) => m === 'K' ? m : THUONG[m.toLowerCase()] || m]
  ];
  window.MilDoc = (x) => { x = String(x).normalize('NFC').replace(/KH0*(\d{3,})/g, 'K H $1'); for (const [a, b] of LUAT) x = x.replace(a, b); return x.replace(/ {2,}/g, ' ').trim(); };
})();
