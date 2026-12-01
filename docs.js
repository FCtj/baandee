/* BaanDee: deal checklist, document guide, contract writer with print/PDF.
   Content rows are [lo, ko, en]; other interface languages fall back to English.
   Interface rows are [lo, ko, en, zh, th, vi, ja]. Needs window.BD from app.js. */
(function () {
'use strict';
const LIX = { lo: 0, ko: 1, en: 2, zh: 3, th: 4, vi: 5, ja: 6 };
const lang = () => (window.BD ? BD.S.lang : 'en');
const U = r => r[LIX[lang()]] || r[2];
const ci = () => (lang() === 'lo' ? 0 : lang() === 'ko' ? 1 : 2);
const G = r => r[ci()] || r[2];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const KEY = 'baandee-docs';
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } } };
const D = Object.assign({ checks: {}, drafts: [] }, store.get());
const save = () => store.set(D);

/* strings used by app.js too */
Object.assign(window.T, {
  nav_docs: ['ສັນຍາ', '계약', 'Contracts', '合同', 'สัญญา', 'Hợp đồng', '契約'],
  nav_guide: ['ສັນຍາ ແລະ ຄູ່ມື', '계약서·거래 가이드', 'Contracts & guide', '合同与指南', 'สัญญาและคู่มือ', 'Hợp đồng & hướng dẫn', '契約書とガイド'],
  write_contract: ['ຂຽນສັນຍາ', '계약서 쓰기', 'Write a contract', '写合同', 'เขียนสัญญา', 'Soạn hợp đồng', '契約書を作る'],
  deal_check: ['ຄູ່ມືຊື້-ເຊົ່າ', '거래 가이드', 'Deal guide', '交易指南', 'คู่มือซื้อเช่า', 'Hướng dẫn giao dịch', '取引ガイド'],
  my_contracts: ['ສັນຍາຂອງຂ້ອຍ', '내 계약서', 'My contracts', '我的合同', 'สัญญาของฉัน', 'Hợp đồng của tôi', '保存した契約書']
});

const UI = {
  title: ['ສັນຍາ ແລະ ຄູ່ມືຊື້-ເຊົ່າ', '계약서·거래 가이드', 'Contracts & deal guide', '合同与交易指南', 'สัญญาและคู่มือซื้อเช่า', 'Hợp đồng & hướng dẫn giao dịch', '契約書と取引ガイド'],
  tab_check: ['ຄູ່ມືຊື້-ເຊົ່າ', '거래 가이드', 'Deal guide', '交易指南', 'คู่มือซื้อเช่า', 'Hướng dẫn', '取引ガイド'],
  tab_docs: ['ເອກະສານດິນ', '서류 보는 법', 'Land papers', '看懂文件', 'อ่านเอกสาร', 'Giấy tờ đất', '書類の見方'],
  tab_write: ['ຂຽນສັນຍາ', '계약서 작성', 'Write', '填写合同', 'เขียนสัญญา', 'Soạn', '作成'],
  tab_mine: ['ສັນຍາຂອງຂ້ອຍ', '내 계약서', 'Saved', '我的合同', 'ที่บันทึก', 'Đã lưu', '保存済み'],
  buy: ['ຊື້', '매매(사는 쪽)', 'Buying', '购买', 'ซื้อ', 'Mua', '購入'],
  rent: ['ເຊົ່າ', '임대(세입자)', 'Renting', '租房', 'เช่า', 'Thuê', '賃借'],
  checked: ['ກວດແລ້ວ {n}/{m}', '확인 {n}/{m}', '{n} of {m} checked', '已确认 {n}/{m}', 'ตรวจแล้ว {n}/{m}', 'Đã kiểm {n}/{m}', '確認 {n}/{m}'],
  sources: ['ແຫຼ່ງຂໍ້ມູນ', '출처', 'Sources', '来源', 'แหล่งที่มา', 'Nguồn', '出典'],
  asof: ['ຂໍ້ມູນເດືອນ ທັນວາ 2026. ອ້າງອີງສະເພາະກົດໝາຍ, ຂໍ້ຕົກລົງ ແລະ ເວັບໄຊທາງການຂອງລັດຖະບານລາວ. ອາກອນ ແລະ ຄ່າທຳນຽມປ່ຽນໄດ້, ກະລຸນາກວດທີ່ຫ້ອງການທີ່ດິນ.', '2026년 12월 기준이에요. 근거는 라오스 정부의 법·결정·공식 포털 자료만 달았어요. 세율·수수료는 바뀔 수 있으니 토지사무소에서 확인하세요.', 'As of December 2026. Only Lao government laws, decisions and official portals are cited. Taxes and fees change, so confirm at the land office.', '截至2026年12月。仅引用老挝政府法律、决定和官方门户。税费可能变化，请向土地办公室确认。', 'ข้อมูล ธ.ค. 2026 อ้างอิงเฉพาะกฎหมาย ข้อตกลง และเว็บไซต์ทางการของรัฐบาลลาว ภาษีและค่าธรรมเนียมอาจเปลี่ยน โปรดตรวจที่สำนักงานที่ดิน', 'Cập nhật 12/2026. Chỉ trích dẫn luật, quyết định và cổng thông tin chính thức của Chính phủ Lào. Thuế, phí có thể thay đổi; hãy hỏi văn phòng đất đai.', '2026年12月時点。ラオス政府の法令・決定・公式ポータルのみを根拠にしています。税・手数料は変わるので土地事務所で確認を。'],
  notlegal: ['ນີ້ແມ່ນແບບຮ່າງເພື່ອອ້າງອີງ ບໍ່ແມ່ນຄຳແນະນຳທາງກົດໝາຍ. ກ່ອນລົງລາຍເຊັນ ໃຫ້ທະນາຍຄວາມ ຫຼື ຊ່າງຮັບຮອງໃນລາວກວດກາ.', '참고용 초안이며 법률 자문이 아니에요. 서명 전에 라오스 변호사나 공증사무소의 검토를 받으세요.', 'This is a reference draft, not legal advice. Have a Lao lawyer or notary review it before signing.', '这是参考草稿，不是法律意见。签字前请老挝律师或公证处审阅。', 'นี่เป็นร่างอ้างอิง ไม่ใช่คำแนะนำทางกฎหมาย ควรให้ทนายหรือโนตารีในลาวตรวจก่อนลงนาม', 'Đây là bản nháp tham khảo, không phải tư vấn pháp lý. Hãy nhờ luật sư hoặc công chứng tại Lào xem trước khi ký.', '参考用の下書きで法的助言ではありません。署名前にラオスの弁護士か公証役場で確認してください。'],
  laonote: ['ການຂຶ້ນທະບຽນ ແລະ ຮັບຮອງ ໃຊ້ພາສາລາວ. ສະບັບພາສາອື່ນແມ່ນສຳລັບອ່ານເຂົ້າໃຈ.', '등록·공증은 라오어 본으로 해요. 다른 언어는 이해를 돕는 번역이에요.', 'Registration and notarisation use the Lao text; the other language is for understanding.', '登记和公证使用老挝语文本，其他语言用于理解。', 'การจดทะเบียนและรับรองใช้ฉบับภาษาลาว ภาษาอื่นเพื่อความเข้าใจ', 'Đăng ký và công chứng dùng bản tiếng Lào; bản kia để đọc hiểu.', '登記・公証はラオ語版で行います。他言語は理解用の訳です。'],
  lease: ['ສັນຍາເຊົ່າ', '임대차 계약서', 'Lease', '租赁合同', 'สัญญาเช่า', 'Hợp đồng thuê', '賃貸借契約書'],
  sale: ['ສັນຍາຊື້-ຂາຍ', '매매 계약서', 'Sale', '买卖合同', 'สัญญาซื้อขาย', 'Hợp đồng mua bán', '売買契約書'],
  form: ['ປ້ອນຂໍ້ມູນ', '입력', 'Details', '填写', 'กรอกข้อมูล', 'Nhập', '入力'],
  preview: ['ເບິ່ງຕົວຢ່າງ', '미리보기', 'Preview', '预览', 'ดูตัวอย่าง', 'Xem trước', 'プレビュー'],
  save: ['ບັນທຶກ', '저장', 'Save', '保存', 'บันทึก', 'Lưu', '保存'],
  print: ['ພິມ / PDF', 'PDF 저장·인쇄', 'Print / PDF', '打印 / PDF', 'พิมพ์ / PDF', 'In / PDF', '印刷・PDF'],
  printnote: ['ໃນໜ້າຈໍພິມ ເລືອກ Save as PDF ເພື່ອບັນທຶກເປັນ PDF.', '인쇄 창에서 「PDF로 저장」을 고르면 PDF 파일로 받을 수 있어요.', 'In the print window, choose Save as PDF to get a PDF file.', '在打印窗口选择“另存为 PDF”即可得到 PDF。', 'ในหน้าต่างพิมพ์ เลือก บันทึกเป็น PDF', 'Trong cửa sổ in, chọn Lưu dưới dạng PDF.', '印刷画面で「PDFに保存」を選ぶとPDFになります。'],
  newdoc: ['ຂຽນໃໝ່', '새로 쓰기', 'Start over', '新建', 'เริ่มใหม่', 'Viết mới', '新規'],
  saved_ok: ['ບັນທຶກແລ້ວ', '저장했어요', 'Saved', '已保存', 'บันทึกแล้ว', 'Đã lưu', '保存しました'],
  empty_mine: ['ຍັງບໍ່ມີສັນຍາທີ່ບັນທຶກ', '저장한 계약서가 없어요', 'No saved contracts yet', '还没有保存的合同', 'ยังไม่มีสัญญาที่บันทึก', 'Chưa có hợp đồng nào', '保存した契約書はありません'],
  open: ['ເປີດ', '열기', 'Open', '打开', 'เปิด', 'Mở', '開く'],
  del: ['ລຶບ', '삭제', 'Delete', '删除', 'ลบ', 'Xóa', '削除'],
  del_q: ['ລຶບສັນຍານີ້ບໍ?', '이 계약서를 삭제할까요?', 'Delete this contract?', '删除此合同？', 'ลบสัญญานี้?', 'Xóa hợp đồng này?', 'この契約書を削除しますか?'],
  kind: ['ປະເພດ', '종류', 'Type', '类型', 'ประเภท', 'Loại', '種類'],
  close: ['ປິດ', '닫기', 'Close', '关闭', 'ปิด', 'Đóng', '閉じる'],
  links: ['ເບິ່ງຕົວຢ່າງ ແລະ ຕົ້ນສະບັບ', '실물 예시·원문 보기', 'Examples and originals', '实例与原文', 'ตัวอย่างและต้นฉบับ', 'Ví dụ và văn bản gốc', '実例と原文'],
  fields_t: ['ສິ່ງທີ່ຂຽນຢູ່ໃນໃບຕາດິນ', '토지증서에 적힌 것', 'What a land title shows', '土地证上写什么', 'สิ่งที่อยู่ในใบตาดิน', 'Trên sổ đất có gì', '土地証書の記載事項'],
  types_t: ['ປະເພດເອກະສານ ແລະ ຄຳຖາມທີ່ຄວນຖາມ', '서류 종류와 물어볼 것', 'Paper types and what to ask', '文件类型与要问的问题', 'ประเภทเอกสารและสิ่งที่ควรถาม', 'Loại giấy tờ và câu hỏi', '書類の種類と確認すること'],
  ask: ['ຖາມ', '물어볼 것', 'Ask', '要问', 'ถาม', 'Hỏi', '確認']
};

/* ---------------- sources: official Lao government documents only ---------------- */
const GZ = 'https://laoofficialgazette.gov.la/kcfinder/upload/files/';
const SRC = {
  ll: { s: ['ກົດໝາຍວ່າດ້ວຍທີ່ດິນ', '토지법', 'Land Law'], f: ['ກົດໝາຍວ່າດ້ວຍທີ່ດິນ (ສະບັບປັບປຸງ) ເລກທີ 70/ສພຊ, 21/06/2019', '토지법(개정) 제70/NA호, 2019.6.21', 'Land Law (amended) No. 70/NA, 21 June 2019'], o: 0, u: GZ + encodeURIComponent('70ສພຊ2019.pdf') },
  cc: { s: ['ປະມວນກົດໝາຍແພ່ງ', '민법전', 'Civil Code'], f: ['ປະມວນກົດໝາຍແພ່ງ ເລກທີ 55/ສພຊ, 06/12/2018 (ສະບັບແປພາສາອັງກິດ)', '민법전 제55/NA호, 2018.12.6 (관보 게재 영문 번역본)', 'Civil Code No. 55/NA, 6 December 2018 (English translation posted on the Gazette)'], o: 0, u: GZ + 'ilovepdf_merged%20(4).pdf' },
  itl: { s: ['ກົດໝາຍວ່າດ້ວຍອາກອນລາຍໄດ້', '소득세법', 'Income Tax Law'], f: ['ກົດໝາຍວ່າດ້ວຍອາກອນລາຍໄດ້ ເລກທີ 67/ສພຊ, 18/06/2019', '소득세법 제67/NA호, 2019.6.18', 'Law on Income Tax No. 67/NA, 18 June 2019'], o: 1, u: 'https://ftp.laotradeportal.gov.la/en-gb/site/display/1843' },
  ltl: { s: ['ກົດໝາຍວ່າດ້ວຍອາກອນທີ່ດິນ', '토지세법', 'Land Tax Law'], f: ['ກົດໝາຍວ່າດ້ວຍອາກອນທີ່ດິນ ເລກທີ 35/ສພຊ, 17/07/2023', '토지세법 제35/NA호, 2023.7.17', 'Law on Land Tax No. 35/NA, 17 July 2023'], o: 0, u: GZ + encodeURIComponent('35ສພຊ2023.pdf') },
  bank: { s: ['ຂໍ້ຕົກລົງ 0506', '결정 0506호', 'Decision 0506'], f: ['ຂໍ້ຕົກລົງວ່າດ້ວຍ ການຊຳລະເງິນ ຊື້ ຂາຍ ສິດນຳໃຊ້ທີ່ດິນ ຜ່ານລະບົບທະນາຄານ ເລກທີ 0506, 10/04/2025', '토지 사용권 매매대금의 은행 결제에 관한 결정 제0506호, 2025.4.10', 'Decision No. 0506 on paying for land use rights through the banking system, 10 April 2025'], o: 0, u: GZ + '0506.pdf' },
  form: { s: ['ຂໍ້ຕົກລົງແບບພິມໃບຕາດິນ', '땅 문서 양식 결정', 'Land title form decision'], f: ['ຂໍ້ຕົກລົງວ່າດ້ວຍ ການກຳນົດເນື້ອໃນແບບພິມ ແລະ ການພິມຕາມແບບພິມ ໃບທະບຽນທີ່ດິນ ແລະ ໃບຕາດິນ, 29/06/2026', '토지대장·땅 문서 양식에 관한 결정, 2026.6.29 (농업환경부)', 'Decision on the content and printing of land register and land title forms, 29 June 2026 (Ministry of Agriculture and Environment)'], o: 0, u: GZ + '2774-29-6-2026_0001.pdf' },
  ltp163: { s: ['ປະຕູການຄ້າລາວ: ຂຶ້ນທະບຽນທຸລະກຳທີ່ດິນ', '무역포털: 토지 거래 등록', 'Trade Portal: land transactions'], f: ['ເອກະສານຂັ້ນຕອນ "ການຂຶ້ນທະບຽນທຸລະກຳກ່ຽວກັບທີ່ດິນ" (ກະຊວງຊັບພະຍາກອນທຳມະຊາດ ແລະ ສິ່ງແວດລ້ອມ, 2017)', '업무안내서 「토지 관련 거래 등록」 (자원환경부, 2017)', 'Datasheet "Registration of Land-related Transactions" (MONRE, 2017)'], o: 1, u: 'https://ftp.laotradeportal.gov.la/upload/files/163.Registration_of_Land-related_Transactions.pdf' },
  ltp14: { s: ['ປະຕູການຄ້າລາວ: ການຮັບຮອງເອກະສານ', '무역포털: 공증', 'Trade Portal: notarisation'], f: ['ເອກະສານຂັ້ນຕອນ "ການຮັບຮອງເອກະສານ" (ກະຊວງຍຸຕິທຳ)', '업무안내서 「문서 공증」 (법무부)', 'Datasheet "Notarisation of Documents" (Ministry of Justice)'], o: 1, u: 'https://laotradeportal.gov.la/upload/files/14._Notarisation_of_Documents_to_confirm_its_Validity.pdf' },
  ipd: { s: ['ສົ່ງເສີມການລົງທຶນ: ຂຶ້ນທະບຽນຊັບສິນ', '투자진흥 포털: 부동산 등록', 'Invest Laos: registering property'], f: ['ຄຳຖາມ-ຄຳຕອບ "ການຂຶ້ນທະບຽນຊັບສິນ"', '「부동산 등록」 안내', '"For Registering Property" guide'], o: 2, u: 'https://db.investlaos.gov.la/en/?p=1047' }
};
const PUB = [['ຈົດໝາຍເຫດທາງລັດຖະການ (ກະຊວງຍຸຕິທຳ)', '라오스 관보 (법무부)', 'Lao Official Gazette (Ministry of Justice)'], ['ປະຕູການຄ້າລາວ (ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ)', '라오스 무역포털 (산업통상부)', 'Lao Trade Portal (Ministry of Industry and Commerce)'], ['ເວັບໄຊສົ່ງເສີມການລົງທຶນ ສປປ ລາວ', '라오스 투자진흥 포털', 'Invest Laos (government investment portal)']];
/* "117", "104·105", "141-6" → localized article label */
function artTxt(a) {
  const ps = String(a).split('·').map(p => p.split('-'));
  const c = ci();
  if (c === 1) return ps.map(([n, i]) => `제${n}조${i ? ' ' + i + '호' : ''}`).join(', ');
  if (c === 0) return ps.map(([n, i]) => `ມາດຕາ ${n}${i ? ' ຂໍ້ ' + i : ''}`).join(', ');
  return ps.map(([n, i]) => `Art. ${n}${i ? '(' + i + ')' : ''}`).join(', ');
}
/* cites: [[key, articles?], ...] */
const cite = cs => cs && cs.length ? `<small class="cite">${cs.map(([k, a]) => `<a href="${SRC[k].u}" target="_blank" rel="noopener">${esc(G(SRC[k].s))}${a ? ' ' + esc(artTxt(a)) : ''}</a>`).join(' · ')}</small>` : '';
const srcTag = keys => cite(keys.map(k => [k]));

/* ---------------- visual deal guide: plain words, [lo, ko, en] ---------------- */
const GI = {
  house: '<path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M9 20v-5h6v5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
  condo: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
  state: '<path d="M4 21h16M6 21V11M10 21V11M14 21V11M18 21V11M3 11h18L12 4z"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16c.8-1.6 2-2.4 3.5-2.4s2.7.8 3.5 2.4M15 10h3M15 13h3"/>',
  office: '<path d="M3 21h18M5 21V9h14v12M3 9l9-5 9 5"/><path d="M9 13v4M12 13v4M15 13v4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  stamp: '<path d="M9 3h6l-1 7h-4z"/><path d="M5 14h14v3H5zM7 20h10"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  done: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="m9 15 2 2 4-4"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  bank: '<path d="M3 21h18M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9M3 10h18L12 4z"/>',
  safe: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v1M15 12h-1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5M15 15c2.6-.3 4.6 1.3 5.5 4.5"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
  warn: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  ok: '<path d="m5 12 4 4 10-10"/>',
  no: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const gi = k => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${GI[k] || ''}</svg>`;
const L3 = {
  foreign: ['ຖ້າທ່ານເປັນຄົນຕ່າງປະເທດ', '외국인이라면', 'If you are a foreigner'],
  pre: ['ກ່ອນເຊັນສັນຍາ ກວດ 5 ຢ່າງນີ້', '계약 전에 꼭 확인할 5가지', 'Check these 5 things before signing'],
  flow: ['ຂັ້ນຕອນການຊື້ 6 ຂັ້ນ', '사는 순서 6단계', 'Buying in 6 steps'],
  money: ['ເງິນຈ່າຍແນວໃດ', '돈은 이렇게', 'How the money moves'],
  viabank: ['ໂອນຜ່ານທະນາຄານ', '은행 송금', 'bank transfer'],
  memo: ['ໃບຢັ້ງຢືນການໂອນຕ້ອງມີ', '송금 증빙에 꼭 들어갈 것', 'The transfer record must show'],
  costs: ['ຄ່າໃຊ້ຈ່າຍເພີ່ມ (ຕົວຢ່າງ ລາຄາ 2,000,000,000 ກີບ)', '추가로 드는 돈 (예: 땅값 20억 낍)', 'Extra costs (example: price LAK 2,000,000,000)'],
  careful: ['ຢ່າເຮັດ 3 ຢ່າງນີ້', '이것만은 하지 마세요', 'Never do these'],
  rentflow: ['ຂັ້ນຕອນການເຊົ່າ', '빌리는 순서', 'How renting works'],
  must: ['7 ຢ່າງທີ່ຕ້ອງມີໃນສັນຍາເຊົ່າ', '임대 계약서에 꼭 넣을 7가지', '7 things every lease needs'],
  depflow: ['ເງິນມັດຈຳ ເດີນທາງແນວໃດ', '보증금은 이렇게 돌아와요', 'How the deposit comes back'],
  deduct: ['ຫັກໄດ້ສະເພາະ', '뺄 수 있는 것만', 'Only these can be deducted'],
  good: ['ຮູ້ໄວ້', '알아두세요', 'Good to know'],
  write_sale: ['ຂຽນສັນຍາຊື້-ຂາຍ', '매매 계약서 쓰기', 'Write a sale contract'],
  write_lease: ['ຂຽນສັນຍາເຊົ່າ', '임대차 계약서 쓰기', 'Write a lease'],
  basis: ['ເອກະສານທາງການທີ່ອ້າງອີງ', '근거로 삼은 공식 자료', 'Official documents used'],
  tip: ['ຄຳແນະນຳພາກປະຕິບັດ', '실무 팁', 'Practical tip'],
  donebox: ['ເຮັດແລ້ວ', '했어요', 'Done'],
  strength: ['ເອກະສານໃດເຂັ້ມແຂງ?', '어떤 서류가 힘이 셀까?', 'Which paper is strong?'],
  schem: ['ອ່ານໃບຕາດິນແນວໃດ', '땅 문서(ໃບຕາດິນ) 읽는 법', 'How to read a land title'],
  schem_note: ['ຮູບອະທິບາຍໂຄງສ້າງຕາມຂໍ້ຕົກລົງແບບພິມ 2026 · ບໍ່ແມ່ນເອກະສານແທ້ · ໃບເກົ່າອາດຕ່າງກັນ', '2026년 양식 결정을 바탕으로 그린 구조도예요 · 실제 서류 아님 · 예전 문서는 모양이 다를 수 있어요', 'Layout drawn from the 2026 form decision · not a real document · older titles may look different'],
  front: ['ດ້ານໜ້າ', '앞면', 'Front'],
  back: ['ດ້ານຫຼັງ: ຕາຕະລາງການເຄື່ອນໄຫວສິດ', '뒷면: 거래 기록 표', 'Back: record of transactions'],
  idcard: ['ເອກະສານຕົວຕົນ', '신분 서류', 'Identity papers'],
  neighbour: ['ດິນໃກ້ຄຽງ', '이웃 땅', 'neighbour'],
  post: ['ຫຼັກໝາຍ', '경계 말뚝', 'boundary post'],
  noofficial: ['ບໍ່ມີເອກະສານທາງການ: ເປັນຄຳແນະນຳ', '공식 근거 없음 · 실무 조언', 'No official source: practical advice']
};
const GUIDE = {
  buy: {
    can: [
      ['house', false, ['ເປັນເຈົ້າຂອງດິນ', '땅 소유', 'Own land'], ['ສິດນຳໃຊ້ທີ່ດິນຖາວອນແມ່ນຂອງພົນລະເມືອງລາວ', '영구적인 땅 사용권은 라오스 국민만', 'Permanent land use rights are for Lao citizens only']],
      ['key', true, ['ເຊົ່າດິນຈາກຄົນລາວ', '라오스 국민의 땅 빌리기', 'Lease from a Lao citizen'], ['ສູງສຸດ 30 ປີ, ຕໍ່ໄດ້, ແຂວງອະນຸມັດ', '최대 30년·연장 가능·도 승인', 'Up to 30 years, renewable, provincial approval']],
      ['condo', true, ['ຊື້ຫ້ອງຄອນໂດ', '콘도 호실 사기', 'Buy a condo unit'], ['ເປັນເຈົ້າຂອງຕາມອາຍຸອາຄານ', '건물 수명 동안 소유', 'Owned for the life of the building']],
      ['state', true, ['ຊື້ສິດນຳໃຊ້ທີ່ດິນລັດແບບມີກຳນົດ', '국유지 사용권 기한부 구매', 'Buy a fixed-term State land right'], ['ສູງສຸດ 50 ປີ', '최대 50년', 'Up to 50 years']]
    ],
    canCite: [['ll', '3·117·123·131·132']],
    pre: [
      ['g_b1', 'doc', ['ເບິ່ງໃບຕາດິນສະບັບແທ້', '땅 문서 원본 보기', 'See the original title'], ['ໃບຕາດິນແມ່ນເອກະສານດຽວທີ່ຢັ້ງຢືນສິດ. ຮູບຖ່າຍ ຫຼື ສຳເນົາບໍ່ພຽງພໍ.', '땅 문서는 권리를 증명하는 단 하나의 서류예요. 사진·사본으로는 안 돼요.', 'The title is the one document that proves the right. A photo or copy is not enough.'], [['ll', '99']]],
      ['g_b2', 'id', ['ຊື່ ແລະ ຄູ່ສົມລົດ', '이름·배우자 확인', 'Names and spouse'], ['ໃບຕາດິນມີຊື່ເຈົ້າຂອງ, ຊື່ຜົວ ຫຼື ເມຍ ແລະ ຖານະເຈົ້າຂອງ. ຖ້າເປັນຂອງຮ່ວມ ທຸກຄົນຕ້ອງເຊັນ.', '땅 문서에는 주인 이름, 배우자 이름, 소유 형태가 적혀 있어요. 파는 사람 신분증과 같은지 보고, 공동 소유면 모두 서명해야 해요.', 'The title shows the holder, the spouse and the type of ownership. Match the seller’s ID; if jointly held, everyone signs.'], [['form', '4'], ['ipd']]],
      ['g_b3', 'office', ['ກວດດ້ານຫຼັງ ແລະ ຫ້ອງການທີ່ດິນ', '뒷면·토지사무소 확인', 'Back side and land office'], ['ດ້ານຫຼັງມີຕາຕະລາງການຈຳນອງ, ການເຊົ່າ. ຖ້າບໍ່ມີການລົບລ້າງ ແມ່ນຍັງມີຜົນ. ດິນຕ້ອງບໍ່ມີຂໍ້ຂັດແຍ່ງ.', '뒷면 표에 담보·임대 등록이 적혀요. 말소 기록이 없으면 아직 걸려 있는 거예요. 분쟁이 없는 땅이어야 등록돼요.', 'The back lists mortgages and leases; without a cancellation entry they still apply. The land must be free of disputes to register.'], [['form', '4'], ['ll', '104'], ['ltp163']]],
      ['g_b4', 'map', ['ໄປເບິ່ງສະຖານທີ່ຈິງ', '현장에서 경계 보기', 'Walk the boundaries'], ['ກວດຫຼັກໝາຍ ແລະ ເນື້ອທີ່ກັບແຜນທີ່ຕອນດິນ. ການຍ້າຍຫຼັກໝາຍແມ່ນຜິດກົດໝາຍ.', '문서의 땅 모양 그림·넓이와 현장의 경계 말뚝을 맞춰 봐요. 말뚝을 옮기는 건 불법이에요.', 'Match the boundary posts and area with the parcel plan. Moving boundary posts is illegal.'], [['ll', '95·159-4']]],
      ['g_b5', 'receipt', ['ອາກອນທີ່ດິນ', '땅 세금 영수증', 'Land tax receipts'], ['ອາກອນທີ່ດິນຈ່າຍທຸກປີ, ແລະ ຕ້ອງໃຊ້ໃບຮັບເງິນຕອນຂຶ້ນທະບຽນການໂອນ.', '땅 세금은 매년 내야 하고, 이전 등록할 때 영수증을 내요.', 'Land tax is paid every year, and the receipt is needed to register the transfer.'], [['ll', '141-6'], ['ltl'], ['ipd']]]
    ],
    steps: [
      ['g_s1', 'people', ['ນາຍບ້ານ', '마을장', 'Village chief'], ['ນາຍບ້ານ', '마을장', 'Village'], ['ຍື່ນຄຳຮ້ອງ', '신청서 내기', 'Apply'], ['ຍື່ນໜັງສືສະເໜີຕໍ່ນາຍບ້ານບ່ອນທີ່ດິນຕັ້ງຢູ່.', '땅이 있는 마을의 마을장에게 등록 신청서를 내요.', 'Submit the request to the chief of the village where the land is.'], [['ltp163']]],
      ['g_s2', 'shield', ['ຫ້ອງການເມືອງ/ພະແນກແຂວງ', '군·도 토지 부서', 'District / provincial office'], ['ກວດໃບຕາດິນ', '문서 확인', 'Check'], ['ກວດໃບຕາດິນ', '땅 문서 확인', 'Title check'], ['ຫ້ອງການເມືອງ ແລະ ພະແນກແຂວງກວດໃບຕາດິນວ່າແທ້ ແລະ ບໍ່ມີບັນຫາ.', '군·도 사무소가 땅 문서가 진짜이고 문제없는지 확인해요.', 'The district and provincial offices verify the title.'], [['ltp163'], ['ipd']]],
      ['g_s3', 'pen', ['ພະຍານ 3 ຄົນ + ນາຍບ້ານ ຫຼື ຊ່າງຮັບຮອງ', '증인 3명 + 마을장 또는 공증인', '3 witnesses + chief or notary'], ['ເຊັນ', '서명', 'Sign'], ['ເຊັນສັນຍາ', '계약서 서명', 'Sign the contract'], ['ເຊັນຕໍ່ໜ້າພະຍານຢ່າງໜ້ອຍ 3 ຄົນ ແລະ ນາຍບ້ານ ຫຼື ຊ່າງຮັບຮອງ.', '증인 3명 이상과 마을장(또는 공증인) 앞에서 서명해요.', 'Sign before at least three witnesses and the village chief or a notary.'], [['ltp163']]],
      ['g_s4', 'stamp', ['ຫ້ອງການຊ່າງຮັບຮອງ', '공증사무소', 'Notary office'], ['ຮັບຮອງ', '공증', 'Notarise'], ['ຮັບຮອງສັນຍາ', '공증 받기', 'Notarise'], ['ເອກະສານເປັນພາສາລາວ ແລະ ທຸກຝ່າຍຕ້ອງມາເອງ.', '계약서는 라오어로 쓰고, 당사자가 모두 직접 가야 해요.', 'Documents must be in Lao and every party must attend.'], [['ltp163'], ['ltp14']]],
      ['g_s5', 'bank', ['ທະນາຄານ', '은행', 'Bank'], ['ໂອນເງິນ', '송금', 'Pay'], ['ໂອນເງິນຜ່ານທະນາຄານ', '은행으로 대금 보내기', 'Pay through a bank'], ['ໂອນເຂົ້າບັນຊີຜູ້ຂາຍ. ຕ້ອງຄັດຕິດຫຼັກຖານການໂອນກັບຄຳຮ້ອງຂຶ້ນທະບຽນ, ຖ້າບໍ່ມີຈະບໍ່ຂຶ້ນທະບຽນໃຫ້.', '판 사람 계좌로 송금해요. 송금 증빙을 등록 신청서에 붙여야 하고, 없으면 등록해 주지 않아요.', 'Transfer to the seller’s account. Attach the proof to the registration application; without it the transfer is not registered.'], [['bank', '7·9']]],
      ['g_s6', 'done', ['ຫ້ອງການທີ່ດິນເມືອງ', '군 토지사무소', 'District land office'], ['ຂຶ້ນທະບຽນ', '등록', 'Register'], ['ຂຶ້ນທະບຽນ → ໃບຕາດິນໃໝ່', '등록 → 새 땅 문서', 'Register → new title'], ['ທັງສອງຝ່າຍມາພ້ອມກັນ. ກົດໝາຍກຳນົດ 5 ວັນລັດຖະການ. ຮອດຕອນນີ້ຈຶ່ງເປັນຂອງທ່ານ.', '두 사람이 함께 가요. 법정 처리기간은 5근무일, 새 문서가 나오면 그때부터 진짜 내 것이에요.', 'Both parties attend. The law sets 5 working days. Only then is it really yours.'], [['ll', '105'], ['ipd']]]
    ],
    pay: [
      ['money', ['ເງິນມັດຈຳ', '계약금', 'Deposit'], ['ມື້ເຊັນ', '서명할 때', 'At signing']],
      ['bank', ['ສ່ວນທີ່ເຫຼືອ', '잔금', 'Balance'], ['ກ່ອນຍື່ນຂຶ້ນທະບຽນ', '등록 신청 전', 'Before filing']],
      ['receipt', ['ຄັດຕິດຫຼັກຖານ', '증빙 붙여 등록', 'Attach proof'], ['ຂຶ້ນທະບຽນການປ່ຽນແປງສິດ', '이전 등록 신청', 'File the transfer'], 1]
    ],
    memo: [['ຊື່ ແລະ ບັນຊີຜູ້ຊື້', '산 사람 이름·계좌', 'Buyer’s name and account'], ['ຊື່ ແລະ ບັນຊີຜູ້ຂາຍ', '판 사람 이름·계좌', 'Seller’s name and account'], ['ວັນ, ເວລາ, ຈຳນວນເງິນ', '날짜·시간·금액', 'Date, time, amount'], ['ຈຸດປະສົງ: ຊຳລະເງິນຊື້ສິດນຳໃຊ້ທີ່ດິນ + ເລກທີສັນຍາ', '목적: 땅 사용권 매매대금 + 계약서 번호', 'Purpose: payment for land use right + contract no.']],
    memoCite: [['bank', '10']],
    cashNote: [['ເຂດຫ່າງໄກທີ່ບໍ່ມີບໍລິການທະນາຄານ ຈ່າຍເງິນສົດໄດ້ ແຕ່ຕ້ອງມີການຢັ້ງຢືນຈາກອົງການປົກຄອງບ້ານ.', '은행이 없는 외딴 지역 등은 현금도 되지만 마을 행정기관의 확인이 있어야 해요.', 'In remote areas without banking, cash is allowed with certification from the village authority.'], [['bank', '7']]],
    cost: [
      [40000000, ['ອາກອນລາຍໄດ້ຈາກການຂາຍ 2%', '양도 소득세 2%', 'Income tax on the sale 2%'], ['ຜູ້ມີລາຍໄດ້ (ຜູ້ຂາຍ) ຈ່າຍ. ດິນກະສິກຳ 1%.', '돈을 번 쪽(판 사람)이 내요. 농지는 1%.', 'Paid by the earner (the seller). 1% for farmland.'], [['itl', '34-10·39-2·39-3·44']]],
      [20000000, ['ຄ່າທຳນຽມຂຶ້ນທະບຽນ', '등록 수수료', 'Registration fee'], ['0,2–1% ຂອງມູນຄ່າ (ຂໍ້ມູນລັດ 2017). ກວດອັດຕາປະຈຸບັນທີ່ຫ້ອງການທີ່ດິນ.', '땅값의 0.2~1% (2017년 정부 자료). 지금 요율은 토지사무소에서 확인하세요.', '0.2–1% of value (2017 government data). Confirm the current rate at the land office.'], [['ltp163']], ['4,000,000 – 20,000,000 ₭', '400만 ~ 2,000만 ₭', 'LAK 4–20 million']],
      [60000, ['ຄ່າຮັບຮອງ', '공증료', 'Notary fee'], ['5,000 ກີບ/ໜ້າ + ໃບຢັ້ງຢືນ 20,000 ກີບ', '쪽당 5,000 ₭ + 확인서 20,000 ₭', 'LAK 5,000 per page + LAK 20,000 certificate'], [['ltp14']], ['≈ 60,000 ₭', '약 6만 ₭', '≈ LAK 60,000']]
    ],
    warn: [
      [['ໃຊ້ຊື່ຄົນລາວແທນ', '라오스 사람 이름을 빌려 사기', 'Buying in a Lao person’s name'], ['ຄົນຕ່າງປະເທດຖືສິດນຳໃຊ້ທີ່ດິນບໍ່ໄດ້. ອາດເປັນການຊື້ຂາຍສິດນຳໃຊ້ທີ່ດິນທີ່ຜິດກົດໝາຍ.', '외국인은 땅 사용권을 가질 수 없어요. 법이 금지한 불법 매매가 될 수 있어요.', 'Foreigners cannot hold land use rights. It can be an illegal sale of land use rights.'], [['ll', '131·159-5']]],
      [['ຈ່າຍເງິນສົດ', '현금으로 주고받기', 'Paying in cash'], ['ບໍ່ມີຫຼັກຖານການໂອນຜ່ານທະນາຄານ ຈະບໍ່ຂຶ້ນທະບຽນການໂອນໃຫ້.', '은행 송금 증빙이 없으면 이름을 바꿔 등록해 주지 않아요.', 'Without bank transfer proof the transfer is not registered.'], [['bank', '7']]],
      [['ເຊື່ອຮູບຖ່າຍເອກະສານ', '문서 사진만 믿기', 'Trusting a photo of the title'], ['ເບິ່ງສະບັບແທ້ ແລະ ກວດກັບຫ້ອງການທີ່ດິນ. ການປອມແປງໃບຕາດິນຖືກຫ້າມ.', '원본과 토지사무소 기록을 직접 확인하세요. 문서 위조는 법으로 금지돼 있어요.', 'See the original and check with the land office. Forging titles is prohibited.'], [['ll', '99·159-2']]]
    ],
    good: [
      ['info', ['ເມື່ອເອກະສານຄົບ ການຂຶ້ນທະບຽນການໂອນໃຊ້ 5 ວັນລັດຖະການ. ຖ້າມີຄົນຄັດຄ້ານ ຈະໂຈະໄວ້ກ່ອນ.', '서류가 갖춰지면 이전 등록은 법정 5근무일이에요. 누가 이의를 내면 해결될 때까지 멈춰요.', 'With complete papers, registration takes 5 working days by law; an objection suspends it.'], [['ll', '105']]],
      ['info', ['ໃຊ້ດິນຕາມປະເພດ ແລະ ຈຸດປະສົງເທົ່ານັ້ນ. ປ່ຽນປະເພດດິນຕ້ອງຂໍອະນຸຍາດກ່ອນ.', '땅은 문서에 적힌 종류·용도대로만 써요. 종류를 바꾸려면 미리 허가를 받아야 해요.', 'Use land only for its category and purpose; changing the category needs prior approval.'], [['ll', '141-1·141-2']]],
      ['info', ['ຜູ້ນຳໃຊ້ທີ່ດິນຈ່າຍອາກອນທີ່ດິນທຸກປີ.', '땅을 쓰는 사람은 매년 땅 세금을 내요.', 'Land users pay land tax every year.'], [['ll', '141-6'], ['ltl']]]
    ]
  },
  rent: {
    steps: [
      ['g_r1', 'id', ['ກວດເຈົ້າຂອງແທ້', '진짜 집주인인지', 'Is it the real owner?'], ['ຊື່ບັດປະຈຳຕົວ = ຊື່ໃນໃບຕາດິນ (ຄອນໂດ: ການຂຶ້ນທະບຽນກຳມະສິດຫ້ອງ).', '신분증 이름 = 땅 문서 이름 (콘도는 호실 소유 등록) 인지 봐요.', 'ID name = name on the title (condo: the unit ownership registration).'], [['ll', '99·132']], ['ຖ້າຊື່ບໍ່ກົງ ໃຫ້ຂໍໜັງສືມອບສິດ.', '이름이 다르면 위임장을 받아요.', 'If the names differ, ask for a power of attorney.']],
      ['g_r2', 'money', ['ຕົກລົງເງື່ອນໄຂ', '조건 정하기', 'Agree the terms'], ['ຄ່າເຊົ່າ ແລະ ການຈ່າຍ, ການນຳໃຊ້ ແລະ ການສ້ອມແປງ, ການໃຫ້ເຊົ່າຕໍ່.', '월세와 내는 방법, 사용·수리 책임, 다시 빌려주기(전대)를 정해요.', 'Rent and payment, use and repairs, sub-letting.'], [['cc', '434·435·436·438']]],
      ['g_r3', 'pen', ['ເຊັນ ແລະ ຢັ້ງຢືນ', '서명·확인', 'Sign and certify'], ['ຄົນຕ່າງປະເທດເຊົ່າດິນຈາກຄົນລາວ: ນາຍບ້ານ ຫຼື ຊ່າງຮັບຮອງຢັ້ງຢືນ ແລະ ຂຶ້ນທະບຽນທີ່ຫ້ອງການເມືອງ.', '외국인이 라오스 국민의 땅을 빌리면 마을장이나 공증인의 확인을 받고 군 사무소에 등록해야 해요.', 'A foreigner leasing land from a Lao citizen needs certification by the village or a notary and registration at the district office.'], [['ll', '104·117']], ['ເຊົ່າເຮືອນກໍຄວນມີການຢັ້ງຢືນໄວ້ເປັນຫຼັກຖານ.', '집 임대도 확인을 받아 두면 다툼이 생겼을 때 증거가 돼요.', 'For a house rental, certification is still good evidence.']],
      ['g_r4', 'camera', ['ມື້ເຂົ້າຢູ່', '입주하는 날', 'Move-in day'], ['ຖ່າຍຮູບ, ຂຽນລາຍການເຄື່ອງ, ຈົດເລກມິເຕີ ແລະ ຮັບໃບຮັບເງິນ.', '사진 찍기, 비품 목록 쓰기, 계량기 숫자 적기, 영수증 받기.', 'Take photos, list the items, note the meters, get receipts.'], [], null]
    ],
    must: [
      ['money', ['ຄ່າເຊົ່າ ແລະ ວັນຈ່າຍ', '월세·내는 날', 'Rent and due date']],
      ['safe', ['ເງິນມັດຈຳ ແລະ ວັນສົ່ງຄືນ', '보증금·돌려받는 날', 'Deposit and return date']],
      ['calendar', ['ໄລຍະເວລາ ແລະ ການຕໍ່', '기간·연장', 'Term and renewal']],
      ['bolt', ['ໃຜຈ່າຍຄ່ານ້ຳ-ໄຟ', '공과금은 누가', 'Who pays utilities']],
      ['wrench', ['ໃຜສ້ອມແປງ', '수리는 누가', 'Who repairs what']],
      ['bell', ['ແຈ້ງຍົກເລີກລ່ວງໜ້າ', '해지 통지 기간', 'Notice to end']],
      ['people', ['ຖ້າມີບັນຫາ', '문제가 생기면', 'If there is a dispute']]
    ],
    mustCite: [['cc', '434·435·436·437·438']],
    dep: [
      ['safe', ['ວາງເງິນມັດຈຳ', '보증금 맡기기', 'Pay the deposit'], ['ມື້ເຊັນສັນຍາ', '계약하는 날', 'On signing']],
      ['house', ['ສົ່ງຄືນເຮືອນ', '집 돌려주기', 'Hand the home back'], ['ມື້ໝົດສັນຍາ', '계약 끝나는 날', 'When the lease ends']],
      ['money', ['ໄດ້ເງິນຄືນ', '보증금 돌려받기', 'Get it back'], ['ພາຍໃນວັນທີ່ຕົກລົງ', '정한 날짜 안에', 'Within the agreed days']]
    ],
    deduct: [['ຄ່າເຊົ່າຄ້າງ', '밀린 월세', 'Unpaid rent'], ['ຄ່ານ້ຳ-ໄຟຄ້າງ', '밀린 공과금', 'Unpaid utilities'], ['ຄວາມເສຍຫາຍເກີນການໃຊ້ປົກກະຕິ', '평소 사용을 넘는 파손', 'Damage beyond normal wear']],
    good: [
      ['info', ['ອາກອນລາຍໄດ້ຈາກຄ່າເຊົ່າ 10% ແມ່ນຜູ້ໃຫ້ເຊົ່າແຈ້ງ ແລະ ມອບພາຍໃນ 15 ວັນລັດຖະການຫຼັງຮັບເງິນ. ຖ້າຜູ້ເຊົ່າເປັນຜູ້ພັດທະນາໂຄງການ ຫຼື ຜູ້ຮັບເໝົາ ຕ້ອງຫັກໄວ້ກ່ອນຈ່າຍ.', '월세 소득세 10%는 집주인이 받은 날부터 15근무일 안에 신고·납부해요. 빌리는 쪽이 개발사·시공사면 떼고 줘야 해요.', 'The 10% rental income tax is filed by the landlord within 15 working days of payment; project developers and contractors withhold it.'], [['itl', '39-5·42']]],
      ['warn', ['ຖ້າຈ່າຍລ່ວງໜ້າ 6 ເດືອນ ຫຼື 1 ປີ ໃຫ້ຂຽນວ່າຈະໄດ້ເງິນຄືນແນວໃດ ຖ້າຍົກເລີກກ່ອນ.', '6개월·1년치를 미리 내면, 중간에 나갈 때 얼마를 돌려받는지 꼭 적어요.', 'If you prepay 6 or 12 months, write down what is refunded if you leave early.'], []],
      ['info', ['ຄົນຕ່າງປະເທດເຊົ່າດິນຈາກຄົນລາວໄດ້ສູງສຸດ 30 ປີ ແລະ ຕໍ່ໄດ້, ຕ້ອງໄດ້ຮັບອະນຸມັດຈາກແຂວງ.', '외국인은 라오스 국민의 땅을 최대 30년 빌릴 수 있고 연장도 돼요. 도의 승인이 필요해요.', 'Foreigners may lease land from Lao citizens for up to 30 years, renewable, with provincial approval.'], [['ll', '117']]]
    ]
  }
};
const PAPER_LEVELS = [
  ['strong', ['ເຂັ້ມແຂງ', '힘이 세요', 'Strong'], [
    [['ໃບຕາດິນ', '땅 문서 (정식 증서)', 'Land title'], ['ເອກະສານດຽວທີ່ຢັ້ງຢືນສິດນຳໃຊ້ທີ່ດິນ.', '땅 사용권을 증명하는 단 하나의 서류.', 'The one document proving the land use right.']],
    [['ໃບຕາດິນລັດ', '국유지 문서', 'State land title'], ['ສະແດງເປົ້າໝາຍການນຳໃຊ້ຂອງລັດ. ຖາມເງື່ອນໄຂ ແລະ ໄລຍະເວລາ.', '국가 땅의 용도가 적혀요. 조건과 기간을 물어봐요.', 'Shows the State use purpose. Ask about conditions and term.']],
    [['ການຂຶ້ນທະບຽນກຳມະສິດຫ້ອງຄອນໂດ', '콘도 호실 소유 등록', 'Condo unit ownership registration'], ['ຄົນຕ່າງປະເທດຖືໄດ້ ຕາມອາຍຸອາຄານ.', '외국인도 건물 수명 동안 가질 수 있어요.', 'Foreigners may hold it for the life of the building.']]
  ], [['ll', '99·132'], ['form', '3·4']]],
  ['mid', ['ປານກາງ', '중간', 'Medium'], [
    [['ໃບຢັ້ງຢືນການສຳຫຼວດວັດແທກທີ່ດິນ', '측량 증명서', 'Land survey certificate'], ['ບໍ່ແມ່ນໃບຕາດິນ. ຖາມວ່າຂໍໃບຕາດິນແລ້ວບໍ.', '정식 땅 문서가 아니에요. 땅 문서를 신청했는지 물어봐요.', 'Not a title. Ask whether a title has been applied for.']],
    [['ໃບຢັ້ງຢືນການນຳໃຊ້ທີ່ດິນ', '토지 사용 증명서', 'Land use certificate'], ['ຢັ້ງຢືນການນຳໃຊ້ ບໍ່ແມ່ນໃບຕາດິນ.', '사용 사실을 확인하는 서류로, 땅 문서와 달라요.', 'Certifies use; it is not a title.']]
  ], [['ll', '4']]],
  ['weak', ['ອ່ອນ', '약해요', 'Weak'], [
    [['ເອກະສານບ້ານ / ການຄອບຄອງ', '마을·점유 서류', 'Village or possession papers'], ['ສ່ຽງທີ່ສຸດ. ບໍ່ຄວນຊື້ດ້ວຍເອກະສານນີ້ຢ່າງດຽວ.', '가장 위험해요. 이 서류만 믿고 사지 마세요.', 'Riskiest. Do not buy on this paper alone.']]
  ], null]
];
/* land title (individual) per the 2026 form decision, Art. 4 */
const TITLE_PARTS = [
  [['ອົງການອອກ, ເລກທີ, ບາໂຄດ', '발급 기관·번호·바코드', 'Issuer, number, barcode'], ['ກວດກັບປຶ້ມທະບຽນທີ່ຫ້ອງການທີ່ດິນ.', '토지사무소 기록과 번호가 같은지 봐요.', 'Match the number at the land office.']],
  [['ທີ່ຕັ້ງຕອນດິນ', '땅 위치 (도·군·마을)', 'Parcel location'], ['ຕ້ອງກົງກັບທີ່ຢູ່ແທ້.', '실제 주소와 같아야 해요.', 'Must match the real address.']],
  [['ອອກໃຫ້ແກ່', '받은 사람 (이름·생년월일·국적·주소)', 'Issued to'], ['ຕ້ອງກົງກັບບັດປະຈຳຕົວຜູ້ຂາຍ.', '파는 사람 신분증과 같아야 해요.', 'Must match the seller’s ID.']],
  [['ຊື່ຜົວ ຫຼື ເມຍ', '배우자 이름', 'Spouse'], ['ຖ້າມີຊື່ ຄົນນັ້ນກໍຕ້ອງເຂົ້າຮ່ວມສັນຍາ.', '이름이 있으면 그 사람도 계약에 참여해야 해요.', 'If named, that person must join the contract.']],
  [['ການໄດ້ມາ ແລະ ຖານະເຈົ້າຂອງສິດ', '얻은 방법·소유 형태', 'How acquired, ownership type'], ['ມໍລະດົກ, ຊື້ຂາຍ, ຂອງຮ່ວມ?', '상속·매매·공동 소유인지 봐요.', 'Inheritance, purchase, joint?']],
  [['ປະເພດທີ່ດິນ, ເຂດ', '땅 종류·구역', 'Land type, zone'], ['ໃຊ້ໄດ້ຕາມປະເພດເທົ່ານັ້ນ.', '종류대로만 쓸 수 있어요.', 'Use only as categorised.']],
  [['ປຶ້ມທະບຽນ, ໃບທີ, ແຜນທີ່ຕາດິນ', '장부·쪽·지적도 번호', 'Register book, sheet, cadastral map'], ['ຂຽນລົງສັນຍາໃຫ້ຄືກັນທຸກຕົວ.', '계약서에 그대로 옮겨 적어요.', 'Copy exactly into the contract.']],
  [['ຕອນດິນເລກທີ, ເນື້ອທີ່, ມາດຕາສ່ວນ', '필지 번호·넓이(㎡)·축척', 'Parcel no., area, scale'], ['ທຽບກັບເນື້ອທີ່ຕົວຈິງ.', '현장 넓이와 비교해요.', 'Compare with the real area.']],
  [['ແຜນທີ່ຕອນດິນ', '땅 모양 그림', 'Parcel plan'], ['ກວດຫຼັກໝາຍ ແລະ ດິນໃກ້ຄຽງຢູ່ສະຖານທີ່.', '경계 말뚝·이웃 땅을 현장에서 확인해요.', 'Check posts and neighbours on site.']],
  [['ວັນທີອອກ, ລາຍເຊັນ, ກາປະທັບ', '발급일·서명·도장', 'Date, signature, seal'], ['ຫົວໜ້າຫ້ອງການເມືອງ ຫຼື ພະແນກແຂວງ.', '군 사무소장이나 도 부서장이 서명·날인해요.', 'Head of the district office or provincial department.']],
  [['ຕາຕະລາງດ້ານຫຼັງ', '뒷면 거래 기록 표', 'Back-side record'], ['ການຈຳນອງ ຫຼື ການເຊົ່າທີ່ບໍ່ມີການລົບລ້າງ ແມ່ນຍັງມີຜົນ.', '말소 기록이 없는 담보·임대는 아직 살아 있어요.', 'Mortgages or leases without a cancellation still apply.']]
];

/* ---------------- contracts ---------------- */
const BL = '________';
const NAT = ['ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ', 'ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ'];
const NAME = ['ຊື່ ແລະ ນາມສະກຸນ', '이름', 'Full name'], IDNO = ['ເລກບັດປະຈຳຕົວ / ໜັງສືຜ່ານແດນ', '신분증·여권 번호', 'ID or passport no.'], ADDR = ['ທີ່ຢູ່', '주소', 'Address'], TEL = ['ເບີໂທ', '전화', 'Phone'];
const CUR = ['LAK', 'USD', 'THB'];
const OPT = {
  P_kind: [['house', ['ເຮືອນ', '주택', 'house']], ['condo', ['ຫ້ອງຄອນໂດ', '콘도', 'condominium unit']], ['room', ['ຫ້ອງພັກ', '방', 'room']], ['shop', ['ຕຶກແຖວ', '상가주택', 'shophouse']]],
  cycle: [['m1', ['ທຸກເດືອນ', '매월', 'monthly']], ['m3', ['ທຸກ 3 ເດືອນ', '3개월마다', 'every 3 months']], ['m6', ['ທຸກ 6 ເດືອນ', '6개월마다', 'every 6 months']], ['m12', ['ປີລະເທື່ອລ່ວງໜ້າ', '1년치 선불', 'yearly in advance']]],
  method: [['bank', ['ໂອນຜ່ານທະນາຄານ', '계좌이체', 'bank transfer']], ['cash', ['ເງິນສົດ', '현금', 'cash']]],
  who: [['tenant', ['ຜູ້ເຊົ່າ', '임차인', 'tenant']], ['landlord', ['ຜູ້ໃຫ້ເຊົ່າ', '임대인', 'landlord']]],
  use: [['home', ['ຢູ່ອາໄສ', '주거', 'residential']], ['biz', ['ທຸລະກິດ', '영업', 'business']]],
  kind: [['land', ['ທີ່ດິນ ແລະ ສິ່ງປຸກສ້າງ', '토지·건물', 'land and buildings']], ['condo', ['ຫ້ອງຄອນໂດ', '콘도 호실', 'condominium unit']]],
  payer: [['seller', ['ຜູ້ຂາຍ', '매도인', 'the seller']], ['buyer', ['ຜູ້ຊື້', '매수인', 'the buyer']], ['half', ['ທັງສອງຝ່າຍຄົນລະເຄິ່ງ', '양측 절반씩', 'both parties equally']]]
};
OPT.util = OPT.who; OPT.tax = OPT.who; OPT.taxp = OPT.payer; OPT.feep = OPT.payer;
const today = () => new Date().toISOString().slice(0, 10);

/* field: [key, label, type, default, cond] ; ['g', label] starts a group */
const FIELDS = {
  lease: [
    ['g', ['ສະຖານທີ່ ແລະ ວັນທີ', '작성 장소·날짜', 'Place and date']],
    ['place', ['ສະຖານທີ່ເຮັດສັນຍາ', '작성 장소', 'Place of signing'], 'text', 'Vientiane'], ['date', ['ວັນທີ', '작성일', 'Date'], 'date', today],
    ['g', ['ຜູ້ໃຫ້ເຊົ່າ', '임대인(집주인)', 'Landlord']],
    ['L_name', NAME, 'text'], ['L_id', IDNO, 'text'], ['L_addr', ADDR, 'text'], ['L_tel', TEL, 'tel'],
    ['g', ['ຜູ້ເຊົ່າ', '임차인(세입자)', 'Tenant']],
    ['T_name', NAME, 'text'], ['T_id', IDNO, 'text'], ['T_addr', ADDR, 'text'], ['T_tel', TEL, 'tel'],
    ['g', ['ຊັບທີ່ໃຫ້ເຊົ່າ', '임대 목적물', 'Property']],
    ['P_kind', ['ປະເພດ', '종류', 'Type'], 'sel', 'house'], ['P_addr', ['ທີ່ຕັ້ງ (ບ້ານ, ເມືອງ, ແຂວງ)', '소재지(마을·구·도)', 'Location (village, district, province)'], 'text'],
    ['P_title', ['ເລກໃບຕາດິນ / ໃບຢັ້ງຢືນກຳມະສິດ', '토지증서·소유 증명서 번호', 'Land title or ownership certificate no.'], 'text'], ['P_size', ['ເນື້ອທີ່ / ຈຳນວນຫ້ອງ', '면적·방 수', 'Size or rooms'], 'text'],
    ['P_items', ['ເຄື່ອງໃຊ້ທີ່ຕິດມາ', '포함 비품', 'Included furniture and items'], 'area'],
    ['g', ['ໄລຍະເວລາ ແລະ ເງິນ', '기간·금액', 'Term and money']],
    ['start', ['ວັນເລີ່ມ', '시작일', 'Start date'], 'date', today], ['months', ['ຈຳນວນເດືອນ', '개월 수', 'Months'], 'num', 12],
    ['cur', ['ສະກຸນເງິນ', '통화', 'Currency'], 'cur', 'USD'], ['rent', ['ຄ່າເຊົ່າຕໍ່ເດືອນ', '월 임대료', 'Monthly rent'], 'num'],
    ['cycle', ['ການຈ່າຍ', '지급 주기', 'Payment'], 'sel', 'm1'], ['due', ['ຈ່າຍພາຍໃນວັນທີ', '지급일(매월 며칠)', 'Due day of month'], 'num', 5],
    ['method', ['ວິທີຈ່າຍ', '지급 방법', 'Method'], 'sel', 'bank'], ['deposit', ['ເງິນມັດຈຳ', '보증금', 'Deposit'], 'num'],
    ['retdays', ['ສົ່ງເງິນມັດຈຳຄືນພາຍໃນ (ວັນ)', '보증금 반환 기한(일)', 'Deposit returned within (days)'], 'num', 30], ['notice', ['ແຈ້ງລ່ວງໜ້າ (ວັນ)', '해지·연장 통지(일)', 'Notice (days)'], 'num', 30],
    ['g', ['ເງື່ອນໄຂ', '조건', 'Terms']],
    ['util', ['ຜູ້ຈ່າຍຄ່ານ້ຳ-ໄຟ', '공과금 부담', 'Utilities paid by'], 'sel', 'tenant'], ['tax', ['ຜູ້ຈ່າຍອາກອນ', '세금 부담', 'Taxes paid by'], 'sel', 'landlord'],
    ['use', ['ຈຸດປະສົງ', '용도', 'Use'], 'sel', 'home'], ['extra', ['ຂໍ້ຕົກລົງເພີ່ມເຕີມ', '특약', 'Special terms'], 'area']
  ],
  sale: [
    ['g', ['ສະຖານທີ່ ແລະ ວັນທີ', '작성 장소·날짜', 'Place and date']],
    ['place', ['ສະຖານທີ່ເຮັດສັນຍາ', '작성 장소', 'Place of signing'], 'text', 'Vientiane'], ['date', ['ວັນທີ', '작성일', 'Date'], 'date', today],
    ['kind', ['ປະເພດຊັບ', '매매 대상', 'Property type'], 'sel', 'land'],
    ['g', ['ຜູ້ຂາຍ', '매도인', 'Seller']],
    ['S_name', NAME, 'text'], ['S_id', IDNO, 'text'], ['S_addr', ADDR, 'text'], ['S_tel', TEL, 'tel'],
    ['S_spouse', ['ຄູ່ສົມລົດ / ຜູ້ມີສິດຮ່ວມ', '배우자·공동권리자', 'Spouse or co-holder'], 'text'],
    ['g', ['ຜູ້ຊື້', '매수인', 'Buyer']],
    ['B_name', NAME, 'text'], ['B_id', IDNO, 'text'], ['B_addr', ADDR, 'text'], ['B_tel', TEL, 'tel'],
    ['g', ['ຊັບທີ່ຊື້-ຂາຍ', '매매 목적물', 'Property']],
    ['P_title', ['ເລກໃບຕາດິນ / ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ', '토지증서·호실 소유 증명서 번호', 'Land title or unit certificate no.'], 'text'],
    ['P_parcel', ['ເລກຕອນດິນ', '필지 번호', 'Parcel no.'], 'text', '', 'land'], ['P_map', ['ເລກແຜນທີ່', '지적도 번호', 'Map no.'], 'text', '', 'land'],
    ['P_proj', ['ຊື່ໂຄງການຄອນໂດ', '콘도 이름', 'Condominium name'], 'text', '', 'condo'], ['P_unit', ['ເລກຫ້ອງ', '호수', 'Unit no.'], 'text', '', 'condo'],
    ['P_area', ['ເນື້ອທີ່ (ຕາແມັດ)', '면적(㎡)', 'Area (m²)'], 'num'], ['P_addr', ['ທີ່ຕັ້ງ (ບ້ານ, ເມືອງ, ແຂວງ)', '소재지(마을·구·도)', 'Location (village, district, province)'], 'text'],
    ['P_bld', ['ສິ່ງປຸກສ້າງ', '지상 건물', 'Buildings on the land'], 'text', '', 'land'],
    ['g', ['ລາຄາ ແລະ ການຈ່າຍ', '대금·지급', 'Price and payment']],
    ['cur', ['ສະກຸນເງິນ', '통화', 'Currency'], 'cur', 'LAK'], ['price', ['ລາຄາທັງໝົດ', '총 매매대금', 'Total price'], 'num'],
    ['deposit', ['ເງິນມັດຈຳ', '계약금', 'Deposit'], 'num'], ['depdate', ['ວັນຈ່າຍເງິນມັດຈຳ', '계약금 지급일', 'Deposit date'], 'date', today],
    ['regdays', ['ຂຶ້ນທະບຽນພາຍໃນ (ວັນ)', '등록 기한(일)', 'Register within (days)'], 'num', 30], ['handover', ['ວັນສົ່ງມອບ', '인도일', 'Handover date'], 'date'],
    ['g', ['ອາກອນ ແລະ ເງື່ອນໄຂ', '세금·조건', 'Tax and terms']],
    ['taxp', ['ຜູ້ຈ່າຍອາກອນການໂອນ', '양도세 부담', 'Transfer tax paid by'], 'sel', 'seller'], ['feep', ['ຜູ້ຈ່າຍຄ່າທຳນຽມ', '등록·공증 비용 부담', 'Fees paid by'], 'sel', 'buyer'],
    ['extra', ['ຂໍ້ຕົກລົງເພີ່ມເຕີມ', '특약', 'Special terms'], 'area']
  ]
};

/* clause texts [lo, ko, en]; {key} is filled from the form */
const TPL = {
  lease: {
    title: () => ['ສັນຍາເຊົ່າເຮືອນ', '주택 임대차 계약서', 'Residential Lease Agreement'],
    at: ['ສັນຍາສະບັບນີ້ ເຮັດຂຶ້ນທີ່ {place}, ວັນທີ {date}.', '이 계약은 {date} {place}에서 작성했다.', 'This agreement is made at {place} on {date}.'],
    cl: [
      [['ຄູ່ສັນຍາ', '당사자', 'Parties'], ['ຜູ້ໃຫ້ເຊົ່າ: {L_name}, ເລກບັດປະຈຳຕົວ/ໜັງສືຜ່ານແດນ {L_id}, ທີ່ຢູ່ {L_addr}, ເບີໂທ {L_tel}.\nຜູ້ເຊົ່າ: {T_name}, ເລກບັດປະຈຳຕົວ/ໜັງສືຜ່ານແດນ {T_id}, ທີ່ຢູ່ {T_addr}, ເບີໂທ {T_tel}.\nທັງສອງຝ່າຍຕົກລົງເຮັດສັນຍາເຊົ່າ ດັ່ງລຸ່ມນີ້.', '임대인: {L_name} (신분증·여권 번호 {L_id}, 주소 {L_addr}, 전화 {L_tel})\n임차인: {T_name} (신분증·여권 번호 {T_id}, 주소 {T_addr}, 전화 {T_tel})\n양 당사자는 아래와 같이 임대차 계약을 맺는다.', 'Landlord: {L_name}, ID/passport no. {L_id}, address {L_addr}, tel. {L_tel}.\nTenant: {T_name}, ID/passport no. {T_id}, address {T_addr}, tel. {T_tel}.\nThe parties agree to the lease below.']],
      [['ຊັບທີ່ໃຫ້ເຊົ່າ', '임대 목적물', 'The property'], ['{P_kind} ຕັ້ງຢູ່ {P_addr}, ໃບຕາດິນ ຫຼື ໃບຢັ້ງຢືນກຳມະສິດ ເລກທີ {P_title}, ເນື້ອທີ່/ຈຳນວນຫ້ອງ {P_size}.\nເຄື່ອງໃຊ້ທີ່ຕິດມາ: {P_items}.', '{P_addr} 소재 {P_kind}, 토지증서 또는 소유 증명서 번호 {P_title}, 면적·방 {P_size}.\n포함 비품: {P_items}.', 'A {P_kind} at {P_addr}, land title or ownership certificate no. {P_title}, size or rooms {P_size}.\nIncluded items: {P_items}.']],
      [['ໄລຍະເວລາ', '임대 기간', 'Term'], ['{months} ເດືອນ, ເລີ່ມແຕ່ວັນທີ {start} ຫາວັນທີ {end}. ການຕໍ່ສັນຍາ ຕ້ອງຕົກລົງເປັນລາຍລັກອັກສອນ ລ່ວງໜ້າຢ່າງໜ້ອຍ {notice} ວັນ ກ່ອນໝົດສັນຍາ.', '{start}부터 {end}까지 {months}개월로 한다. 연장은 만료 {notice}일 전까지 서면으로 합의한다.', '{months} months, from {start} to {end}. Any renewal must be agreed in writing at least {notice} days before the end.']],
      [['ຄ່າເຊົ່າ', '임대료', 'Rent'], ['ຄ່າເຊົ່າຕໍ່ເດືອນ: {rent} (ເປັນຕົວໜັງສື: ______________________)\nການຈ່າຍ: {cycle}, ພາຍໃນວັນທີ {due} ຂອງເດືອນ, ໂດຍ{method}.\nຜູ້ໃຫ້ເຊົ່າຕ້ອງອອກໃບຮັບເງິນທຸກຄັ້ງທີ່ໄດ້ຮັບ.', '월 임대료: {rent} (문자로: ______________________)\n지급: {cycle}, 해당 월 {due}일까지, {method}.\n임대인은 받을 때마다 영수증을 준다.', 'Monthly rent: {rent} (in words: ______________________)\nPayment: {cycle}, by day {due} of the month, by {method}.\nThe landlord gives a receipt for every payment.']],
      [['ເງິນມັດຈຳ', '보증금', 'Deposit'], ['ຜູ້ເຊົ່າວາງເງິນມັດຈຳ {deposit} ໃນມື້ເຊັນສັນຍາ. ເມື່ອສິ້ນສຸດສັນຍາ ແລະ ສົ່ງມອບຊັບຄືນແລ້ວ, ຜູ້ໃຫ້ເຊົ່າສົ່ງເງິນມັດຈຳຄືນພາຍໃນ {retdays} ວັນ, ຫັກໄດ້ສະເພາະຄ່າເຊົ່າ ຫຼື ຄ່ານ້ຳ-ໄຟທີ່ຄ້າງ ແລະ ຄ່າສ້ອມແປງຄວາມເສຍຫາຍທີ່ເກີນການສວມໃຊ້ປົກກະຕິ.', '임차인은 계약일에 보증금 {deposit}을 낸다. 계약이 끝나 목적물을 돌려받으면 임대인은 {retdays}일 안에 보증금을 돌려주며, 밀린 임대료·공과금과 통상 사용을 넘는 손상의 수리비만 뺄 수 있다.', 'The tenant pays a deposit of {deposit} on signing. After the lease ends and the property is handed back, the landlord returns it within {retdays} days, deducting only unpaid rent or utilities and repairs for damage beyond normal wear.']],
      [['ຄ່າບໍລິການ ແລະ ອາກອນ', '공과금·세금', 'Utilities and tax'], ['ຄ່າໄຟຟ້າ, ນ້ຳປະປາ, ອິນເຕີເນັດ ແລະ ຂີ້ເຫຍື້ອ: {util} ເປັນຜູ້ຈ່າຍ.\nອາກອນລາຍໄດ້ຈາກການໃຫ້ເຊົ່າ ແລະ ອາກອນທີ່ດິນ: {tax} ເປັນຜູ້ຈ່າຍ.', '전기·수도·인터넷·쓰레기 요금: {util} 부담.\n임대소득세와 토지세: {tax} 부담.', 'Electricity, water, internet and rubbish: paid by the {util}.\nRental income tax and land tax: paid by the {tax}.']],
      [['ການນຳໃຊ້', '사용', 'Use'], ['ຜູ້ເຊົ່ານຳໃຊ້ຊັບເພື່ອ{use}ເທົ່ານັ້ນ. ຫ້າມໃຫ້ເຊົ່າຕໍ່, ໂອນສິດ ຫຼື ດັດແປງໂຄງສ້າງ ໂດຍບໍ່ມີການຍິນຍອມເປັນລາຍລັກອັກສອນຈາກຜູ້ໃຫ້ເຊົ່າ.', '임차인은 목적물을 {use} 용도로만 쓴다. 임대인의 서면 동의 없이 전대·양도하거나 구조를 바꿀 수 없다.', 'The tenant uses the property for {use} purposes only and may not sublet, assign or alter the structure without the landlord’s written consent.']],
      [['ການສ້ອມແປງ ແລະ ການກວດ', '수선·점검', 'Repairs and access'], ['ການສ້ອມແປງໃຫຍ່ (ໂຄງສ້າງ, ຫຼັງຄາ, ທໍ່ນ້ຳ, ລະບົບໄຟຟ້າ) ແມ່ນໜ້າທີ່ຂອງຜູ້ໃຫ້ເຊົ່າ; ການສ້ອມແປງນ້ອຍຈາກການນຳໃຊ້ປະຈຳວັນ ແມ່ນໜ້າທີ່ຂອງຜູ້ເຊົ່າ. ຜູ້ໃຫ້ເຊົ່າເຂົ້າກວດໄດ້ ເມື່ອແຈ້ງລ່ວງໜ້າຢ່າງໜ້ອຍ 24 ຊົ່ວໂມງ.', '구조·지붕·배관·전기 등 큰 수선은 임대인이, 일상 사용에 따른 작은 수선은 임차인이 한다. 임대인은 24시간 전에 알린 뒤 점검할 수 있다.', 'Major repairs (structure, roof, plumbing, wiring) are the landlord’s; minor repairs from daily use are the tenant’s. The landlord may inspect with at least 24 hours’ notice.']],
      [['ການຮັບປະກັນຂອງຜູ້ໃຫ້ເຊົ່າ', '임대인의 보증', 'Landlord’s warranty'], ['ຜູ້ໃຫ້ເຊົ່າຮັບປະກັນວ່າ ຕົນເປັນຜູ້ມີສິດທີ່ຖືກຕ້ອງ ຫຼື ໄດ້ຮັບມອບສິດ ແລະ ບໍ່ມີສິດຂອງບຸກຄົນທີສາມ ທີ່ຂັດຂວາງການນຳໃຊ້ຂອງຜູ້ເຊົ່າ ຕະຫຼອດໄລຍະສັນຍາ.', '임대인은 자신이 정당한 권리자이거나 권한을 위임받았고, 계약 기간 동안 임차인의 사용을 방해하는 제3자의 권리가 없음을 보증한다.', 'The landlord warrants that they are the lawful holder or authorised by them, and that no third-party right will interfere with the tenant’s use during the term.']],
      [['ການຍົກເລີກ ແລະ ສົ່ງມອບຄືນ', '해지·반환', 'Ending the lease'], ['ຝ່າຍໃດຝ່າຍໜຶ່ງ ຍົກເລີກສັນຍາໄດ້ ໂດຍແຈ້ງເປັນລາຍລັກອັກສອນລ່ວງໜ້າ {notice} ວັນ. ຖ້າມີການລະເມີດຮ້າຍແຮງ ແລະ ບໍ່ແກ້ໄຂພາຍໃນ 15 ວັນ ຫຼັງໄດ້ຮັບແຈ້ງ, ອີກຝ່າຍຍົກເລີກໄດ້ທັນທີ. ເມື່ອສິ້ນສຸດ ຜູ້ເຊົ່າສົ່ງຄືນຊັບ ແລະ ກະແຈ ໃນສະພາບເດີມ ຍົກເວັ້ນການສວມໃຊ້ປົກກະຕິ.', '어느 쪽이든 {notice}일 전에 서면으로 알리고 해지할 수 있다. 중대한 위반이 통지 후 15일 안에 고쳐지지 않으면 상대방은 즉시 해지할 수 있다. 끝나면 임차인은 통상 마모를 빼고 원래 상태로 목적물과 열쇠를 돌려준다.', 'Either party may end the lease with {notice} days’ written notice. If a serious breach is not fixed within 15 days of notice, the other party may terminate at once. At the end the tenant returns the property and keys in their original condition, apart from normal wear.']],
      'dispute', 'copies', 'extra'
    ],
    sign: [['ຜູ້ໃຫ້ເຊົ່າ', '임대인', 'Landlord'], ['ຜູ້ເຊົ່າ', '임차인', 'Tenant'], ['ພະຍານຝ່າຍຜູ້ໃຫ້ເຊົ່າ 1', '임대인 측 증인 1', 'Landlord’s witness 1'], ['ພະຍານຝ່າຍຜູ້ໃຫ້ເຊົ່າ 2', '임대인 측 증인 2', 'Landlord’s witness 2'], ['ພະຍານຝ່າຍຜູ້ເຊົ່າ 1', '임차인 측 증인 1', 'Tenant’s witness 1'], ['ພະຍານຝ່າຍຜູ້ເຊົ່າ 2', '임차인 측 증인 2', 'Tenant’s witness 2'], ['ຢັ້ງຢືນໂດຍນາຍບ້ານ', '마을장 확인', 'Village chief'], ['ຮັບຮອງໂດຍຊ່າງຮັບຮອງ', '공증', 'Notary']]
  },
  sale: {
    title: v => v.kind === 'condo' ? ['ສັນຍາຊື້-ຂາຍຫ້ອງຄອນໂດ', '콘도 호실 매매계약서', 'Condominium Unit Sale Agreement'] : ['ສັນຍາຊື້-ຂາຍສິດນຳໃຊ້ທີ່ດິນ ແລະ ສິ່ງປຸກສ້າງ', '부동산(토지사용권·건물) 매매계약서', 'Agreement for Sale of Land Use Rights and Buildings'],
    at: ['ສັນຍາສະບັບນີ້ ເຮັດຂຶ້ນທີ່ {place}, ວັນທີ {date}.', '이 계약은 {date} {place}에서 작성했다.', 'This agreement is made at {place} on {date}.'],
    cl: [
      [['ຄູ່ສັນຍາ', '당사자', 'Parties'], ['ຜູ້ຂາຍ: {S_name}, ເລກບັດປະຈຳຕົວ {S_id}, ທີ່ຢູ່ {S_addr}, ເບີໂທ {S_tel}; ຄູ່ສົມລົດ ຫຼື ຜູ້ມີສິດຮ່ວມ: {S_spouse}.\nຜູ້ຊື້: {B_name}, ເລກບັດປະຈຳຕົວ/ໜັງສືຜ່ານແດນ {B_id}, ທີ່ຢູ່ {B_addr}, ເບີໂທ {B_tel}.', '매도인: {S_name} (신분증 번호 {S_id}, 주소 {S_addr}, 전화 {S_tel}) / 배우자·공동권리자: {S_spouse}\n매수인: {B_name} (신분증·여권 번호 {B_id}, 주소 {B_addr}, 전화 {B_tel})', 'Seller: {S_name}, ID no. {S_id}, address {S_addr}, tel. {S_tel}; spouse or co-holder: {S_spouse}.\nBuyer: {B_name}, ID/passport no. {B_id}, address {B_addr}, tel. {B_tel}.']],
      [['ຊັບທີ່ຊື້-ຂາຍ', '매매 목적물', 'The property'], v => v.kind === 'condo'
        ? ['ຫ້ອງເລກທີ {P_unit} ໃນອາຄານຊຸດ {P_proj}, ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ ເລກທີ {P_title}, ເນື້ອທີ່ {P_area} ຕາແມັດ, ຕັ້ງຢູ່ {P_addr}.', '{P_proj} 콘도 {P_unit}호, 호실 소유 증명서 번호 {P_title}, 면적 {P_area}㎡, 소재지 {P_addr}.', 'Unit {P_unit} in the condominium {P_proj}, unit ownership certificate no. {P_title}, area {P_area} m², at {P_addr}.']
        : ['ສິດນຳໃຊ້ທີ່ດິນ ຕາມໃບຕາດິນເລກທີ {P_title}, ຕອນດິນເລກທີ {P_parcel}, ແຜນທີ່ເລກທີ {P_map}, ເນື້ອທີ່ {P_area} ຕາແມັດ, ຕັ້ງຢູ່ {P_addr}, ພ້ອມສິ່ງປຸກສ້າງ: {P_bld}.', '토지증서 번호 {P_title}, 필지 번호 {P_parcel}, 지적도 번호 {P_map}, 면적 {P_area}㎡, 소재지 {P_addr}의 토지사용권과 지상 건물({P_bld}).', 'The land use rights under land title no. {P_title}, parcel no. {P_parcel}, map no. {P_map}, area {P_area} m², at {P_addr}, with the buildings on it: {P_bld}.']],
      [['ລາຄາ ແລະ ການຈ່າຍ', '대금·지급', 'Price and payment'], ['ລາຄາທັງໝົດ: {price} (ເປັນຕົວໜັງສື: ______________________)\nເງິນມັດຈຳ: {deposit}, ຈ່າຍວັນທີ {depdate}.\nສ່ວນທີ່ເຫຼືອ: {balance}, ຈ່າຍກ່ອນຍື່ນຂຶ້ນທະບຽນການໂອນ ທີ່ຫ້ອງການທີ່ດິນ.\nທຸກການຈ່າຍແມ່ນໂອນຜ່ານທະນາຄານ ເຂົ້າບັນຊີຂອງຜູ້ຂາຍ ໂດຍລະບຸຈຸດປະສົງ: ຊຳລະເງິນຊື້ ຂາຍ ລະຫວ່າງ ຜູ້ຊື້ ແລະ ຜູ້ຂາຍ ພ້ອມຊື່ທັງສອງຝ່າຍ ແລະ ເລກທີສັນຍານີ້. ຫຼັກຖານການໂອນຈະຄັດຕິດກັບຄຳຮ້ອງຂຶ້ນທະບຽນ.', '총 매매대금: {price} (문자로: ______________________)\n계약금: {deposit}, {depdate} 지급.\n잔금: {balance}, 토지사무소에 이전 등록을 신청하기 전에 지급.\n모든 대금은 매도인 명의 계좌로 은행 송금하고, 송금 목적에 「매매대금」과 매수인·매도인 이름, 본 계약서 번호를 적는다. 송금 증빙은 이전 등록 신청서에 첨부한다.', 'Total price: {price} (in words: ______________________)\nDeposit: {deposit}, paid on {depdate}.\nBalance: {balance}, paid before the transfer is filed at the land office.\nAll payments are made by bank transfer to the seller’s account, stating the purpose (purchase payment) with the buyer’s and seller’s names and this contract’s number. The transfer records are attached to the registration application.']],
      [['ການຮັບຮອງ ແລະ ຂຶ້ນທະບຽນ', '공증·이전 등록', 'Notarisation and registration'], ['ພາຍໃນ {regdays} ວັນ ນັບແຕ່ວັນເຊັນສັນຍາ, ທັງສອງຝ່າຍຮັບຮອງສັນຍາທີ່ຫ້ອງການຊ່າງຮັບຮອງ ແລະ ຂຶ້ນທະບຽນການໂອນ ທີ່ຫ້ອງການກະສິກຳ ແລະ ສິ່ງແວດລ້ອມ ເມືອງ (ຫ້ອງການທີ່ດິນ). ຜູ້ຂາຍມອບ{docname}ສະບັບແທ້, ບັດປະຈຳຕົວ, ປຶ້ມສຳມະໂນຄົວ, ໃບຮັບເງິນອາກອນທີ່ດິນ ແລະ ເອກະສານອື່ນທີ່ຈຳເປັນ.', '양측은 계약일부터 {regdays}일 안에 공증을 받고 군 토지사무소(농업환경 사무소)에 이전 등록을 한다. 매도인은 {docname} 원본, 신분증, 가족부, 토지세 영수증 등 필요한 서류를 낸다.', 'Within {regdays} days of signing, the parties have this agreement notarised and register the transfer at the district Office of Agriculture and Environment (land office). The seller provides the original {docname}, ID card, family book, land tax receipts and other required papers.']],
      [['ອາກອນ ແລະ ຄ່າທຳນຽມ', '세금·비용', 'Tax and fees'], ['ຜູ້ຈ່າຍອາກອນການໂອນ: {taxp}\nຜູ້ຈ່າຍຄ່າທຳນຽມຂຶ້ນທະບຽນ, ຄ່າຮັບຮອງ ແລະ ຄ່າແບບຟອມ: {feep}', '양도세 부담: {taxp}\n등록 수수료·공증료·서식 비용 부담: {feep}', 'Transfer tax paid by: {taxp}\nRegistration, notary and form fees paid by: {feep}']],
      [['ການຮັບປະກັນຂອງຜູ້ຂາຍ', '매도인의 보증', 'Seller’s warranties'], ['ຜູ້ຂາຍຮັບປະກັນວ່າ ຕົນເປັນຜູ້ມີສິດທີ່ຖືກຕ້ອງ (ຫຼື ຮ່ວມກັບຜູ້ລົງລາຍເຊັນຂ້າງເທິງ); ຊັບນີ້ບໍ່ໄດ້ຈຳນອງ, ບໍ່ໄດ້ໃຫ້ເຊົ່າ, ບໍ່ຖືກຢຶດ ແລະ ບໍ່ມີຂໍ້ຂັດແຍ່ງ; ອາກອນທີ່ດິນຈ່າຍຄົບ; ແລະ ເຂດແດນກົງກັບແຜນຜັງ.', '매도인은 자신이 정당한 권리자(또는 위에 서명한 사람과 공동 권리자)이고, 목적물에 저당·임대·압류·분쟁이 없으며, 토지세를 모두 냈고, 경계가 도면과 같음을 보증한다.', 'The seller warrants that they are the lawful holder (or jointly with the co-signer above); that the property is not mortgaged, leased, seized or in dispute; that land tax is paid in full; and that the boundaries match the plan.']],
      [['ການສົ່ງມອບ', '인도', 'Handover'], ['ຜູ້ຂາຍສົ່ງມອບຊັບໃນສະພາບປັດຈຸບັນ ວັນທີ {handover}. ຄ່ານ້ຳ, ຄ່າໄຟ ແລະ ອາກອນ ຮອດວັນສົ່ງມອບ ແມ່ນຂອງຜູ້ຂາຍ.', '매도인은 {handover}에 현재 상태로 목적물을 넘겨준다. 인도일까지의 수도·전기 요금과 세금은 매도인이 낸다.', 'The seller hands over the property as it stands on {handover}. Water, electricity and taxes up to that day are the seller’s.']],
      [['ການຜິດສັນຍາ', '위약', 'Default'], ['ຖ້າຜູ້ຊື້ຜິດສັນຍາ ຜູ້ຂາຍມີສິດຮັບເອົາເງິນມັດຈຳ. ຖ້າຜູ້ຂາຍຜິດສັນຍາ ຕ້ອງສົ່ງເງິນມັດຈຳຄືນ ພ້ອມຈ່າຍຄ່າເສຍຫາຍເທົ່າກັບເງິນມັດຈຳ. ທັງສອງຝ່າຍອາດຕົກລົງເປັນຢ່າງອື່ນໃນຂໍ້ຕົກລົງເພີ່ມເຕີມ.', '매수인이 위약하면 매도인은 계약금을 가진다. 매도인이 위약하면 계약금을 돌려주고 같은 금액을 배상한다. 특약으로 달리 정할 수 있다.', 'If the buyer defaults, the seller keeps the deposit. If the seller defaults, they return the deposit and pay an equal amount as damages. The parties may agree otherwise in the special terms.']],
      [['ສິດຂອງຜູ້ຊື້', '매수인 자격', 'Buyer’s eligibility'], ['ຜູ້ຊື້ຢືນຢັນວ່າ ຕົນມີສິດຖືຊັບນີ້ຕາມ{law}. ຖ້າການຂຶ້ນທະບຽນຖືກປະຕິເສດ ໂດຍບໍ່ແມ່ນຍ້ອນຄວາມຜິດຂອງຝ່າຍໃດ, ຜູ້ຂາຍສົ່ງເງິນທີ່ໄດ້ຮັບທັງໝົດຄືນພາຍໃນ 15 ວັນ.', '매수인은 {law}상 이 권리를 가질 자격이 있음을 확인한다. 어느 쪽 잘못도 아닌 이유로 등록이 거부되면 매도인은 받은 돈 전부를 15일 안에 돌려준다.', 'The buyer confirms they may hold this property under {law}. If registration is refused through no party’s fault, the seller refunds everything received within 15 days.']],
      'dispute', 'copies', 'extra'
    ],
    sign: [['ຜູ້ຂາຍ', '매도인', 'Seller'], ['ຄູ່ສົມລົດ / ຜູ້ມີສິດຮ່ວມ', '배우자·공동권리자', 'Spouse or co-holder'], ['ຜູ້ຊື້', '매수인', 'Buyer'], ['ພະຍານ 1', '증인 1', 'Witness 1'], ['ພະຍານ 2', '증인 2', 'Witness 2'], ['ພະຍານ 3', '증인 3', 'Witness 3'], ['ຢັ້ງຢືນໂດຍນາຍບ້ານ', '마을장 확인', 'Village chief'], ['ຮັບຮອງໂດຍຊ່າງຮັບຮອງ', '공증', 'Notary']]
  }
};
const SHARED = {
  dispute: [['ການແກ້ໄຂຂໍ້ຂັດແຍ່ງ', '분쟁 해결', 'Disputes'], ['ຂໍ້ຂັດແຍ່ງໃດໆ ໃຫ້ແກ້ໄຂໂດຍການເຈລະຈາກ່ອນ, ຈາກນັ້ນໄກ່ເກ່ຍໂດຍອຳນາດການປົກຄອງບ້ານ; ຖ້າບໍ່ສຳເລັດ ໃຫ້ສະເໜີຕໍ່ສູນແກ້ໄຂຂໍ້ຂັດແຍ່ງທາງດ້ານເສດຖະກິດ ຫຼື ສານປະຊາຊົນ. ສັນຍານີ້ຢູ່ພາຍໃຕ້ກົດໝາຍຂອງ ສປປ ລາວ.', '분쟁은 먼저 협의로, 다음으로 마을 행정기관의 중재로 풀고, 그래도 안 되면 경제분쟁해결센터 또는 인민법원에 맡긴다. 이 계약은 라오스 법을 따른다.', 'Disputes are settled first by negotiation, then by village mediation, and failing that by the Centre for Economic Dispute Resolution or the People’s Court. This agreement is governed by the laws of the Lao PDR.']],
  copies: [['ສະບັບ ແລະ ພາສາ', '부수·언어', 'Copies and language'], ['ສັນຍານີ້ເຮັດເປັນ 2 ສະບັບ ເປັນພາສາລາວ ແລະ {lang2}, ແຕ່ລະຝ່າຍຖື 1 ສະບັບ ທີ່ມີຄຸນຄ່າເທົ່າກັນ. ຖ້າຄວາມໝາຍຕ່າງກັນ ໃຫ້ຖືພາສາລາວເປັນຫຼັກ. ສັນຍາມີຜົນນັບແຕ່ວັນທີ່ທັງສອງຝ່າຍລົງລາຍເຊັນ.', '이 계약서는 라오어와 {lang2}로 2부 만들어 각자 1부씩 가지며 효력은 같다. 뜻이 다르면 라오어 본을 따른다. 계약은 양측이 서명한 날부터 효력이 있다.', 'This agreement is made in two copies in Lao and {lang2}, one for each party, with equal force. If the texts differ, the Lao text prevails. It takes effect when both parties sign.']],
  extra: [['ຂໍ້ຕົກລົງເພີ່ມເຕີມ', '특약', 'Special terms'], ['{extra}', '{extra}', '{extra}']]
};
const LANG2 = { ko: ['ພາສາເກົາຫຼີ', '한국어', 'Korean'], en: ['ພາສາອັງກິດ', '영어', 'English'] };
const DOCNAME = { land: ['ໃບຕາດິນ', '토지증서', 'land title'], condo: ['ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ', '호실 소유 증명서', 'unit ownership certificate'] };
const LAW = { land: ['ກົດໝາຍວ່າດ້ວຍທີ່ດິນ', '토지법', 'the Land Law'], condo: ['ກົດໝາຍວ່າດ້ວຍທີ່ດິນ ແລະ ດຳລັດວ່າດ້ວຍອາຄານຊຸດ', '토지법과 콘도 시행령', 'the Land Law and the Decree on Condominiums'] };
const ART = ['ຂໍ້ {n}', '제{n}조', 'Article {n}'];

/* ---------------- state ---------------- */
const V = { open: false, tab: 'write', ck: 'buy', type: 'lease', sub: 'form', vals: null, id: null };
const defaults = type => { const o = {}; for (const f of FIELDS[type]) if (f[0] !== 'g') o[f[0]] = typeof f[3] === 'function' ? f[3]() : (f[3] ?? ''); return o; };
const compan = () => (lang() === 'ko' ? 'ko' : 'en');
const cidx = c => (c === 'ko' ? 1 : 2);
function fmtDate(s) { if (!s) return BL; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; }
function addMonths(s, n) { if (!s || !n) return ''; const d = new Date(s + 'T00:00:00'); d.setMonth(d.getMonth() + +n); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); }
const money = (v, c) => (v === '' || v == null || isNaN(+v)) ? BL : new Intl.NumberFormat('en-US').format(+v) + ' ' + c;
function valOf(type, vals, k, li) {
  const v = vals[k];
  if (k === 'end') return fmtDate(addMonths(vals.start, vals.months));
  if (k === 'balance') return vals.price !== '' && vals.deposit !== '' ? money((+vals.price || 0) - (+vals.deposit || 0), vals.cur) : BL;
  if (k === 'lang2') return LANG2[compan()][li];
  if (k === 'docname') return DOCNAME[vals.kind || 'land'][li];
  if (k === 'law') return LAW[vals.kind || 'land'][li];
  if (['rent', 'deposit', 'price'].includes(k)) return money(v, vals.cur);
  if (['date', 'start', 'depdate', 'handover'].includes(k)) return fmtDate(v);
  if (OPT[k]) { const o = OPT[k].find(x => x[0] === v); return o ? o[1][li] : BL; }
  if (k === 'extra') return (v || '').trim() || '-';
  return (v === '' || v == null) ? BL : String(v);
}
const fill = (type, vals, s, li) => esc(s.replace(/\{(\w+)\}/g, (_, k) => '\u0001' + k + '\u0002')).replace(/\u0001(\w+)\u0002/g, (_, k) => `<u>${esc(valOf(type, vals, k, li))}</u>`).replace(/\n/g, '<br>');

function contractHTML(type, vals) {
  const T = TPL[type], c = compan(), cx = cidx(c), title = T.title(vals);
  const cls = T.cl.map(x => typeof x === 'string' ? SHARED[x] : x).filter(x => !(x === SHARED.extra && !(vals.extra || '').trim()));
  let n = 0, h = `<article class="ct"><header class="ct-nat"><b>${NAT[0]}</b><span>${NAT[1]}</span><i>--------- ໐໐໐ ---------</i></header>
<h1 lang="lo">${esc(title[0])}<small>${esc(title[cx])}</small></h1>
<p class="ct-at"><span lang="lo">${fill(type, vals, T.at[0], 0)}</span><span class="tr">${fill(type, vals, T.at[cx], cx)}</span></p>`;
  for (const [hd, body] of cls) {
    n++; const b = typeof body === 'function' ? body(vals) : body;
    h += `<section><h2><span lang="lo">${esc(ART[0].replace('{n}', n))}. ${esc(hd[0])}</span><span class="tr">${esc(ART[cx].replace('{n}', n))}. ${esc(hd[cx])}</span></h2><p lang="lo">${fill(type, vals, b[0], 0)}</p><p class="tr">${fill(type, vals, b[cx], cx)}</p></section>`;
  }
  h += `<div class="ct-sign">${T.sign.map(s => `<div><b lang="lo">${esc(s[0])}</b><small>${esc(s[cx])}</small><span class="sgl"></span><span class="nm">(ຊື່ / ${esc(['', '이름', 'Name'][cx])}: ____________________)</span></div>`).join('')}</div>
<footer class="ct-foot">${esc(U(UI.laonote))} ${esc(U(UI.notlegal))} · BaanDee</footer></article>`;
  return h;
}

/* ---------------- rendering ---------------- */
function shell() {
  let el = $('#docs');
  if (!el) { el = document.createElement('div'); el.id = 'docs'; el.className = 'docs'; el.hidden = true; document.body.appendChild(el); }
  return el;
}
function render() {
  const el = shell(); if (!V.open) return;
  const tabs = ['write', 'check', 'docs', 'mine'].map(k => `<button type="button" role="tab" data-dtab="${k}" aria-selected="${V.tab === k}">${esc(U(UI['tab_' + k]))}${k === 'mine' && D.drafts.length ? ` <em>${D.drafts.length}</em>` : ''}</button>`).join('');
  el.innerHTML = `<div class="dw" role="dialog" aria-modal="true" aria-label="${esc(U(UI.title))}"><div class="dhd"><button type="button" data-dclose aria-label="${esc(U(UI.close))}"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><h2>${esc(U(UI.title))}</h2></div>
<nav class="dtabs" role="tablist">${tabs}</nav><div class="dbody" id="dbody">${body()}</div></div>`;
  const b = $('#dbody'); if (b) b.scrollTop = V.scroll || 0; V.scroll = 0;
}
function body() {
  if (V.tab === 'check') return guideHTML();
  if (V.tab === 'docs') return papersHTML();
  if (V.tab === 'write') return writeHTML();
  return mineHTML();
}
function guideHTML() {
  const buy = V.ck === 'buy', g = GUIDE[V.ck];
  const items = buy ? [...g.pre, ...g.steps] : g.steps, done = items.filter(i => D.checks[i[0]]).length;
  const used = new Set(); const C = cs => { (cs || []).forEach(c => used.add(c[0])); return cite(cs); };
  const tip = t => t ? `<span class="gtip">${gi('info')}${esc(G(t))}</span>` : '';
  const box = id => `<input type="checkbox" class="gck" data-ckid="${id}"${D.checks[id] ? ' checked' : ''} aria-label="${esc(G(L3.donebox))}">`;
  let h = `<div class="seg dseg" role="group">${['buy', 'rent'].map(k => `<button type="button" data-dck="${k}" aria-pressed="${V.ck === k}">${esc(U(UI[k]))}</button>`).join('')}</div>
<div class="prog"><span style="width:${Math.round(done / items.length * 100)}%"></span></div><p class="progt">${esc(U(UI.checked).replace('{n}', done).replace('{m}', items.length))}</p>`;
  if (buy) {
    h += `<h3 class="gh">${esc(G(L3.foreign))}</h3><div class="gcan">${g.can.map(([ic, ok, t, d]) => `<div class="${ok ? 'yes' : 'no'}"><span class="gic">${gi(ic)}<i>${gi(ok ? 'ok' : 'no')}</i></span><b>${esc(G(t))}</b><small>${esc(G(d))}</small></div>`).join('')}</div>${C(g.canCite)}`;
    h += `<h3 class="gh">${esc(G(L3.pre))}</h3><div class="gpre">${g.pre.map(([id, ic, t, d, cs], i) => `<label class="gitem"><span class="gnum">${i + 1}</span><span class="gb"><span class="gt">${gi(ic)}<b>${esc(G(t))}</b></span><span class="gd">${esc(G(d))}</span>${C(cs)}</span>${box(id)}</label>`).join('')}</div>`;
    h += `<h3 class="gh">${esc(G(L3.flow))}</h3><ol class="gstrip">${g.steps.map(([id, ic, , short], i) => `<li class="${D.checks[id] ? 'on' : ''}"><span>${gi(ic)}<i>${i + 1}</i></span><small>${esc(G(short))}</small></li>`).join('')}</ol>
<ol class="gsteps">${g.steps.map(([id, ic, where, , t, d, cs], i) => `<li class="${i === g.steps.length - 1 ? 'key' : ''}"><label class="gitem"><span class="gnum">${i + 1}</span><span class="gb"><span class="gt">${gi(ic)}<b>${esc(G(t))}</b></span><span class="gd">${esc(G(d))}</span><span class="gmeta"><em>${esc(G(where))}</em></span>${C(cs)}</span>${box(id)}</label></li>`).join('')}</ol>`;
    const maxc = Math.max(...g.cost.map(c => c[0]));
    h += `<h3 class="gh">${esc(G(L3.money))}</h3><div class="gflow gpay2">${g.pay.map(([ic, t, d, last]) => `<div>${gi(ic)}<b>${esc(G(t))}</b><small>${esc(G(d))}</small>${last ? '' : `<em>${esc(G(L3.viabank))}</em>`}</div>`).join(`<span class="garr">${gi('arrow')}</span>`)}</div>
<div class="gmemo"><p>${gi('receipt')}<b>${esc(G(L3.memo))}</b></p><ul>${g.memo.map(m => `<li>${esc(G(m))}</li>`).join('')}</ul>${C(g.memoCite)}</div>
<p class="gnote">${gi('info')}<span>${esc(G(g.cashNote[0]))}${C(g.cashNote[1])}</span></p>
<p class="gsub">${esc(G(L3.costs))}</p><div class="gcost">${g.cost.map(([v, t, d, cs, shown]) => `<div class="gc"><div class="gcl"><b>${esc(G(t))}</b><span>${esc(shown ? G(shown) : v.toLocaleString('en-US') + ' ₭')}</span></div><div class="gcb"><i style="width:${Math.max(2, v / maxc * 100)}%"></i></div><small>${esc(G(d))}</small>${C(cs)}</div>`).join('')}</div>`;
    h += `<h3 class="gh">${esc(G(L3.careful))}</h3><div class="gwarn">${g.warn.map(([t, d, cs]) => `<div><span class="gx">${gi('no')}</span><span><b>${esc(G(t))}</b><small>${esc(G(d))}</small>${C(cs)}</span></div>`).join('')}</div>`;
    h += `<h3 class="gh">${esc(G(L3.good))}</h3>${g.good.map(([ic, d, cs]) => `<p class="gnote">${gi(ic)}<span>${esc(G(d))}${C(cs)}</span></p>`).join('')}`;
    h += `<button type="button" class="btnp gcta" data-dgo="sale">${gi('pen')}${esc(G(L3.write_sale))}</button>`;
  } else {
    h += `<h3 class="gh">${esc(G(L3.rentflow))}</h3><ol class="gsteps">${g.steps.map(([id, ic, t, d, cs, tp], i) => `<li><label class="gitem"><span class="gnum">${i + 1}</span><span class="gb"><span class="gt">${gi(ic)}<b>${esc(G(t))}</b></span><span class="gd">${esc(G(d))}</span>${tip(tp)}${C(cs)}</span>${box(id)}</label></li>`).join('')}</ol>`;
    h += `<h3 class="gh">${esc(G(L3.must))}</h3><div class="gmust">${g.must.map(([ic, t]) => `<div>${gi(ic)}<span>${esc(G(t))}</span></div>`).join('')}</div>${C(g.mustCite)}`;
    h += `<h3 class="gh">${esc(G(L3.depflow))}</h3><div class="gflow">${g.dep.map(([ic, t, d]) => `<div>${gi(ic)}<b>${esc(G(t))}</b><small>${esc(G(d))}</small></div>`).join(`<span class="garr">${gi('arrow')}</span>`)}</div>
<p class="gsub">${esc(G(L3.deduct))}</p><div class="gtags">${g.deduct.map(t => `<span>${esc(G(t))}</span>`).join('')}</div><small class="cite none">${esc(G(L3.noofficial))}</small>`;
    h += `<h3 class="gh">${esc(G(L3.good))}</h3>${g.good.map(([ic, d, cs]) => `<p class="gnote ${ic === 'warn' ? 'w' : ''}">${gi(ic)}<span>${esc(G(d))}${cs.length ? C(cs) : `<small class="cite none">${esc(G(L3.noofficial))}</small>`}</span></p>`).join('')}`;
    h += `<button type="button" class="btnp gcta" data-dgo="lease">${gi('pen')}${esc(G(L3.write_lease))}</button>`;
  }
  h += `<details class="gsrc"><summary>${esc(G(L3.basis))}</summary>${srcList([...used])}<p class="note">${esc(U(UI.asof))} ${esc(U(UI.notlegal))}</p></details>`;
  return h;
}
function papersHTML() {
  const used = new Set(); const C = cs => { (cs || []).forEach(c => used.add(c[0])); return cite(cs); };
  const parcel = `<svg viewBox="0 0 200 120" class="tparcel" aria-hidden="true"><text x="8" y="16">${esc(G(L3.neighbour))}</text><text x="150" y="112">${esc(G(L3.neighbour))}</text><polygon points="40,30 160,22 172,92 52,100" /><g>${[[40, 30], [160, 22], [172, 92], [52, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g><text x="106" y="66" class="tnum">№ ··</text><text x="196" y="12" class="tpost">${esc(G(L3.post))}</text></svg>`;
  const P = i => G(TITLE_PARTS[i][0]), bx = (i, cls) => `<div class="tbx ${cls || ''}"><i>${i + 1}</i><span>${esc(P(i))}</span></div>`;
  let h = `<h3 class="gh">${esc(G(L3.strength))}</h3><div class="gstr">${PAPER_LEVELS.map(([lv, name, docs, cs]) => `<div class="lv ${lv}"><div class="lvh"><i></i><b>${esc(G(name))}</b></div>${docs.map(([n, d]) => `<div class="lvd"><b>${esc(G(n))}</b>${ci() !== 0 ? `<span lang="lo">${esc(n[0])}</span>` : ''}<small>${esc(G(d))}</small></div>`).join('')}<div class="lvc">${cs ? C(cs) : `<small class="cite none">${esc(G(L3.noofficial))}</small>`}</div></div>`).join('')}</div>`;
  h += `<h3 class="gh">${esc(G(L3.schem))}</h3><div class="tsch"><div class="tshd"><b lang="lo">ໃບຕາດິນ</b><small>${esc(G(L3.front))} · ${esc(G(L3.schem_note))}</small></div>
<div class="tsg">${bx(0, 'tfull')}${bx(1)}${bx(2)}${bx(3)}${bx(4)}${bx(5)}${bx(6)}${bx(7, 'tfull')}<div class="tbx tmap tfull"><i>9</i>${parcel}</div>${bx(9, 'tfull tsig')}</div></div>
<div class="tsch tbk"><div class="tshd"><b>${esc(G(L3.back))}</b></div><div class="tbx tfull"><i>11</i><table class="ttab"><tr><th>${esc(G(['ວັນທີ', '등록일', 'Date']))}</th><th>${esc(G(['ປະເພດສັນຍາ', '종류', 'Type']))}</th><th>${esc(G(['ຄູ່ສັນຍາ', '상대', 'Party']))}</th><th>${esc(G(['ລົບລ້າງ', '말소', 'Cancelled']))}</th></tr><tr><td>··</td><td>${esc(G(['ຈຳນອງ', '담보', 'Mortgage']))}</td><td>··</td><td>✔</td></tr><tr><td>··</td><td>${esc(G(['ເຊົ່າ', '임대', 'Lease']))}</td><td>··</td><td class="tlive">—</td></tr></table></div></div>
<ol class="tleg">${TITLE_PARTS.map(([t, d]) => `<li><b>${esc(G(t))}</b><span>${esc(G(d))}</span></li>`).join('')}</ol>${C([['form', '4'], ['ll', '94·99·104']])}`;
  h += `<h3 class="gh">${esc(G(L3.idcard))}</h3><div class="gmust two"><div>${gi('id')}<span>${esc(G(['ບັດປະຈຳຕົວ', '신분증', 'ID card']))}</span></div><div>${gi('people')}<span>${esc(G(['ປຶ້ມສຳມະໂນຄົວ', '가족부(ສຳມະໂນຄົວ)', 'Family book (ສຳມະໂນຄົວ)']))}</span></div></div>
<p class="gnote">${gi('info')}<span>${esc(G(['ຕ້ອງໃຊ້ຕອນຂຶ້ນທະບຽນ ແລະ ໂອນ, ພ້ອມໃບຢັ້ງຢືນຍາດພີ່ນ້ອງຂອງຜູ້ຊື້ ແລະ ຜູ້ຂາຍ.', '등록·이전할 때 필요해요. 산 사람과 판 사람의 친족 확인서도 함께 내요.', 'Needed to register and transfer, together with a next-of-kin certificate for buyer and seller.']))}${C([['ll', '100'], ['ipd']])}</span></p>
<details class="gsrc" open><summary>${esc(G(L3.basis))}</summary>${srcList([...used])}</details>`;
  return h;
}
function srcList(keys) {
  return `<ol class="srcs">${keys.map(k => `<li><a href="${SRC[k].u}" target="_blank" rel="noopener">${esc(G(SRC[k].f))}</a><small>${esc(G(PUB[SRC[k].o]))}</small></li>`).join('')}</ol>`;
}
function fieldHTML(f, vals) {
  const [k, lab, type, , cond] = f;
  if (cond && (vals.kind || 'land') !== cond) return '';
  const v = vals[k] ?? '', id = 'df_' + k, L = `<span>${esc(G(lab))}</span>`;
  if (type === 'area') return `<label class="w">${L}<textarea id="${id}" data-dk="${k}" rows="3">${esc(v)}</textarea></label>`;
  if (type === 'sel') return `<label>${L}<select id="${id}" data-dk="${k}">${OPT[k].map(([o, l]) => `<option value="${o}"${o === v ? ' selected' : ''}>${esc(G(l))}</option>`).join('')}</select></label>`;
  if (type === 'cur') return `<label>${L}<select id="${id}" data-dk="${k}">${CUR.map(c => `<option${c === v ? ' selected' : ''}>${c}</option>`).join('')}</select></label>`;
  const it = type === 'num' ? 'number" inputmode="decimal" min="0" step="any' : type;
  return `<label${k.endsWith('_addr') || k === 'P_addr' ? ' class="w"' : ''}>${L}<input id="${id}" type="${it}" data-dk="${k}" value="${esc(v)}"></label>`;
}
function writeHTML() {
  if (!V.vals) V.vals = defaults(V.type);
  const vals = V.vals; let groups = [], cur = null;
  for (const f of FIELDS[V.type]) { if (f[0] === 'g') { cur = [f[1], []]; groups.push(cur); } else cur[1].push(f); }
  const form = groups.map(([g, fs]) => { const inner = fs.map(f => fieldHTML(f, vals)).join(''); return inner ? `<fieldset><legend>${esc(G(g))}</legend><div class="frm">${inner}</div></fieldset>` : ''; }).join('');
  return `<div class="dtop2"><div class="seg dseg" role="group">${['lease', 'sale'].map(k => `<button type="button" data-dtype="${k}" aria-pressed="${V.type === k}">${esc(U(UI[k]))}</button>`).join('')}</div>
<div class="seg dseg" role="group">${['form', 'preview'].map(k => `<button type="button" data-dsub="${k}" aria-pressed="${V.sub === k}">${esc(U(UI[k]))}</button>`).join('')}</div></div>
<p class="dnote warn">${esc(U(UI.notlegal))} ${esc(U(UI.laonote))}</p>
${V.sub === 'form' ? `<form class="cform" id="cform" novalidate>${form}</form>` : `<div class="ctwrap">${contractHTML(V.type, vals)}</div>`}
<div class="cbar"><button type="button" class="btn2" data-dnew>${esc(U(UI.newdoc))}</button><button type="button" class="btn2" data-dsave>${esc(U(UI.save))}</button><button type="button" class="btnp" data-dprint>${esc(U(UI.print))}</button></div>
<p class="note">${esc(U(UI.printnote))}</p>`;
}
function mineHTML() {
  if (!D.drafts.length) return `<div class="empty"><p>${esc(U(UI.empty_mine))}</p><button type="button" class="btnp" data-dtab="write">${esc(U(UI.tab_write))}</button></div>`;
  return D.drafts.slice().sort((a, b) => b.at - a.at).map(d => {
    const v = d.vals, who = d.type === 'lease' ? [v.L_name, v.T_name] : [v.S_name, v.B_name], when = new Date(d.at);
    return `<div class="mine"><div><b>${esc(U(UI[d.type]))}</b><small>${esc(who.filter(Boolean).join(' · ') || BL)} · ${esc(v.P_addr || '')}</small><small>${when.toLocaleDateString()} ${when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>
<div class="mact"><button type="button" class="btn2" data-dopen="${d.id}">${esc(U(UI.open))}</button><button type="button" class="btn2" data-dprintid="${d.id}">PDF</button><button type="button" class="btn2 del" data-ddel="${d.id}">${esc(U(UI.del))}</button></div></div>`;
  }).join('');
}

/* ---------------- print ---------------- */
function printDoc(type, vals) {
  let p = $('#printDoc'); if (!p) { p = document.createElement('div'); p.id = 'printDoc'; document.body.appendChild(p); }
  p.innerHTML = contractHTML(type, vals);
  const t = document.title; document.title = (TPL[type].title(vals)[cidx(compan())] + ' ' + (vals.date || '')).trim();
  const done = () => { document.title = t; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}

/* ---------------- events ---------------- */
function saveDraft(silent) {
  const id = V.id || 'c' + Date.now().toString(36);
  const i = D.drafts.findIndex(d => d.id === id), rec = { id, type: V.type, vals: Object.assign({}, V.vals), at: Date.now() };
  if (i > -1) D.drafts[i] = rec; else D.drafts.push(rec);
  V.id = id; save(); if (!silent && window.BD) BD.toast(U(UI.saved_ok));
}
document.addEventListener('click', e => {
  const root = e.target.closest('#docs'); if (!root) return;
  if (e.target === root) return close();
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('dclose' in d) return close();
  if (d.dtab) { V.tab = d.dtab; return render(); }
  if (d.dck) { V.ck = d.dck; return render(); }
  if (d.dgo) { V.type = d.dgo; V.vals = null; V.id = null; V.sub = 'form'; V.tab = 'write'; return render(); }
  if (d.dtype) { if (d.dtype !== V.type) { V.type = d.dtype; V.vals = null; V.id = null; V.sub = 'form'; } return render(); }
  if (d.dsub) { V.sub = d.dsub; return render(); }
  if ('dnew' in d) { V.vals = null; V.id = null; V.sub = 'form'; return render(); }
  if ('dsave' in d) { saveDraft(); return render(); }
  if ('dprint' in d) { saveDraft(true); return printDoc(V.type, V.vals); }
  if (d.dopen) { const r = D.drafts.find(x => x.id === d.dopen); if (r) { V.type = r.type; V.vals = Object.assign(defaults(r.type), r.vals); V.id = r.id; V.tab = 'write'; V.sub = 'preview'; } return render(); }
  if (d.dprintid) { const r = D.drafts.find(x => x.id === d.dprintid); if (r) printDoc(r.type, Object.assign(defaults(r.type), r.vals)); return; }
  if (d.ddel) { if (confirm(U(UI.del_q))) { D.drafts = D.drafts.filter(x => x.id !== d.ddel); if (V.id === d.ddel) V.id = null; save(); } return render(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.ckid) { D.checks[t.dataset.ckid] = t.checked; save(); const y = $('#dbody').scrollTop; V.scroll = y; return render(); }
  if (t.dataset && t.dataset.dk && V.vals) { V.vals[t.dataset.dk] = t.value; if (t.dataset.dk === 'kind') { const y = $('#dbody').scrollTop; V.scroll = y; render(); } }
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.dk && V.vals) V.vals[t.dataset.dk] = t.value; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && V.open && document.getElementById('ov').hidden) close(); });

function open(tab) { V.open = true; if (tab) V.tab = tab; const el = shell(); el.hidden = false; render(); window.BD && BD.setBn('docs'); }
function close() { V.open = false; const el = shell(); el.hidden = true; el.innerHTML = ''; window.BD && BD.setBn('home'); }
function fromListing(l) {
  if (!l || !window.BD) return open('write');
  const rent = l.unit === 'month' || l.deal === 'rent' || l.sec === 'stay', person = l.seller.role !== 'agent';
  const note = person ? '' : (G(['ນາຍໜ້າ', '중개', 'Agent']) + ': ' + l.seller.name + ' ' + l.seller.phone);
  if (rent) {
    const v = defaults('lease');
    v.P_kind = /condo|apartment/.test(l.kind) ? 'condo' : l.kind === 'shophouse' ? 'shop' : /hotel|guest/.test(l.kind) ? 'room' : 'house';
    v.P_addr = BD.where(l); v.P_size = [l.area ? l.area + ' m²' : '', l.beds ? l.beds + ' BR' : ''].filter(Boolean).join(', ');
    if (l.unit === 'month') { v.rent = String(l.price); v.cur = l.cur; v.deposit = String(l.price); }
    if (person) { v.L_name = l.seller.name; v.L_tel = l.seller.phone; }
    v.extra = [note, 'BaanDee ' + l.code].filter(Boolean).join('\n');
    V.type = 'lease'; V.vals = v;
  } else {
    const v = defaults('sale');
    v.kind = /condo|apartment/.test(l.kind) ? 'condo' : 'land';
    v.P_addr = BD.where(l); v.P_area = l.area ? String(l.area) : '';
    v.price = String(l.unit === 'sqm' ? Math.round(l.price * (l.area || 0)) : l.price); v.cur = l.cur;
    if (person) { v.S_name = l.seller.name; v.S_tel = l.seller.phone; }
    v.extra = [note, 'BaanDee ' + l.code].filter(Boolean).join('\n');
    V.type = 'sale'; V.vals = v;
  }
  V.id = null; V.sub = 'form'; open('write');
}
window.Docs = { open, close, fromListing, isOpen: () => V.open, rerender: () => { if (V.open) { V.scroll = ($('#dbody') || {}).scrollTop || 0; render(); } } };
})();
