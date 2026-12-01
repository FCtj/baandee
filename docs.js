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
  nav_guide: ['ຄູ່ມື ແລະ ສັນຍາ', '거래 가이드·계약서', 'Guide & contracts', '指南与合同', 'คู่มือและสัญญา', 'Hướng dẫn & hợp đồng', 'ガイドと契約書'],
  write_contract: ['ຂຽນສັນຍາ', '계약서 쓰기', 'Write a contract', '写合同', 'เขียนสัญญา', 'Soạn hợp đồng', '契約書を作る'],
  deal_check: ['ລາຍການກວດກ່ອນຊື້-ເຊົ່າ', '거래 전 체크리스트', 'Pre-deal checklist', '交易前检查清单', 'เช็กลิสต์ก่อนตกลง', 'Danh sách kiểm tra', '取引前チェック'],
  my_contracts: ['ສັນຍາຂອງຂ້ອຍ', '내 계약서', 'My contracts', '我的合同', 'สัญญาของฉัน', 'Hợp đồng của tôi', '保存した契約書']
});

const UI = {
  title: ['ຄູ່ມືການຊື້-ເຊົ່າ ແລະ ສັນຍາ', '거래 가이드·계약서', 'Deal guide & contracts', '交易指南与合同', 'คู่มือซื้อเช่าและสัญญา', 'Hướng dẫn giao dịch & hợp đồng', '取引ガイドと契約書'],
  tab_check: ['ລາຍການກວດ', '체크리스트', 'Checklist', '检查清单', 'เช็กลิสต์', 'Kiểm tra', 'チェックリスト'],
  tab_docs: ['ເອກະສານດິນ', '서류 보는 법', 'Land papers', '看懂文件', 'อ่านเอกสาร', 'Giấy tờ đất', '書類の見方'],
  tab_write: ['ຂຽນສັນຍາ', '계약서 작성', 'Write', '填写合同', 'เขียนสัญญา', 'Soạn', '作成'],
  tab_mine: ['ສັນຍາຂອງຂ້ອຍ', '내 계약서', 'Saved', '我的合同', 'ที่บันทึก', 'Đã lưu', '保存済み'],
  buy: ['ຊື້', '매매(사는 쪽)', 'Buying', '购买', 'ซื้อ', 'Mua', '購入'],
  rent: ['ເຊົ່າ', '임대(세입자)', 'Renting', '租房', 'เช่า', 'Thuê', '賃借'],
  checked: ['ກວດແລ້ວ {n}/{m}', '확인 {n}/{m}', '{n} of {m} checked', '已确认 {n}/{m}', 'ตรวจแล้ว {n}/{m}', 'Đã kiểm {n}/{m}', '確認 {n}/{m}'],
  sources: ['ແຫຼ່ງຂໍ້ມູນ', '출처', 'Sources', '来源', 'แหล่งที่มา', 'Nguồn', '出典'],
  asof: ['ຂໍ້ມູນເດືອນ ທັນວາ 2026. ອາກອນ ແລະ ຄ່າທຳນຽມປ່ຽນໄດ້, ກະລຸນາກວດທີ່ຫ້ອງການທີ່ດິນ.', '2026년 12월 조사 기준이에요. 세율·수수료는 바뀔 수 있으니 토지사무소에서 확인하세요.', 'Researched December 2026. Taxes and fees change, so confirm at the land office.', '2026年12月整理。税费可能变化，请向土地办公室确认。', 'ข้อมูล ธ.ค. 2026 ภาษีและค่าธรรมเนียมอาจเปลี่ยน โปรดตรวจที่สำนักงานที่ดิน', 'Cập nhật 12/2026. Thuế, phí có thể thay đổi; hãy hỏi văn phòng đất đai.', '2026年12月時点。税・手数料は変わるので土地事務所で確認を。'],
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

/* ---------------- sources ---------------- */
const SRC = {
  ll: ['Land Law No.70/NA (2019), unofficial English translation', 'https://laolandinfo.org/wp-content/uploads/2021/05/Land-Law-2019_Eng-Unofficial-Translation.pdf'],
  wb: ['World Bank, Doing Business 2020: Lao PDR (Registering Property, Vientiane)', 'https://www.doingbusiness.org/content/dam/doingBusiness/country/l/lao-pdr/LAO.pdf'],
  ml: ['Multilaw Real Estate Guide: Laos (Tilleke & Gibbins)', 'https://www.multilaw.com/Multilaw/Multilaw/RealEstate/Real_Estate_Guide_Laos.aspx'],
  tg: ['Tilleke & Gibbins: Decree on Condominiums No. 352/GOV', 'https://www.tilleke.com/insights/laos-details-procedures-for-condominium-ownership-and-operations/'],
  jc: ['JCLao: Lease Agreements in Laos, Tips & Hints', 'https://jclao.com/?p=16833'],
  pwc: ['PwC Worldwide Tax Summaries: Lao PDR, individual income', 'https://taxsummaries.pwc.com/lao-pdr/individual/income-determination'],
  vdb: ['VDB Loi: Laos Tax Booklet 2022-2023', 'https://www.vdb-loi.com/wp-content/uploads/2022/09/Laos-Tax-Booklet_2022-2023.pdf'],
  kkc: ['KKC Real Estate: Understanding Land Titles in Laos', 'https://kkcrealestate.com/information/understanding-land-titles/'],
  pm: ['Prime Mekong Estate: Can foreigners own property in Laos?', 'https://prime-mekong.com/en/journal/can-foreigners-own-property-in-laos'],
  liwg: ['LIWG / NLMA: policy overview on land registration and titling', 'https://laolandinfo.org/wp-content/uploads/2019/09/Report-Policy-Overview-on-CLRT-LIWG.pdf']
};
const srcTag = (keys, art) => `<small>${art ? esc(art) + ' · ' : ''}${keys.map(k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0].split(':')[0].split(',')[0])}</a>`).join(', ')}</small>`;

/* ---------------- checklists: [id, [lo, ko, en], sources, article] ---------------- */
const CK = {
  buy: [
    [['ກົດລະບຽບທີ່ຄວນຮູ້ກ່ອນ', '먼저 알아둘 규칙', 'Rules first'], [
      ['b1', ['ຄົນຕ່າງປະເທດບໍ່ສາມາດຊື້ດິນ (ສິດນຳໃຊ້ທີ່ດິນ) ໄດ້. ສາມາດເຊົ່າດິນຂອງພົນລະເມືອງລາວໄດ້ບໍ່ເກີນ 30 ປີ (ຕໍ່ໄດ້) ໂດຍຕ້ອງໄດ້ຮັບອະນຸມັດຈາກອົງການປົກຄອງແຂວງ, ຢັ້ງຢືນໂດຍບ້ານ ຫຼື ຊ່າງຮັບຮອງ ແລະ ຂຶ້ນທະບຽນທີ່ຫ້ອງການຊັບພະຍາກອນທຳມະຊາດ ແລະ ສິ່ງແວດລ້ອມເມືອງ.', '외국인은 토지(토지사용권)를 살 수 없어요. 라오스 국민의 땅은 최대 30년까지 임차할 수 있고(갱신 가능), 도 행정기관 승인 → 마을 또는 공증 인증 → 군 토지사무소 등록을 거쳐야 해요.', 'Foreigners cannot buy land (land use rights). They may lease land from Lao citizens for up to 30 years (renewable), with provincial approval, village or notary certification and registration at the district land office.'], ['ll'], 'Art. 116–117'],
      ['b2', ['ການເຊົ່າ ຫຼື ສຳປະທານທີ່ດິນຂອງລັດ ບໍ່ເກີນ 50 ປີ. ການຊື້ສິດນຳໃຊ້ທີ່ດິນຂອງລັດທີ່ມີກຳນົດ (ບໍ່ເກີນ 50 ປີ) ແມ່ນສະເພາະການພັດທະນາຕົວເມືອງໃໝ່, ອາຄານຊຸດ ແລະ ທີ່ຢູ່ອາໄສ.', '국유지 임차·양허는 최대 50년이에요. 국가가 배분하는 기한부 토지사용권 매입도 최대 50년이고, 신도시·콘도·주택 개발 목적에만 해당돼요.', 'State land leases and concessions run up to 50 years. Buying term-limited State land use rights (also up to 50 years) is only for new-city, condominium and housing development.'], ['ll'], 'Art. 119–123'],
      ['b3', ['ຄົນຕ່າງປະເທດເປັນເຈົ້າຂອງຫ້ອງຄອນໂດໄດ້. ຕາມດຳລັດວ່າດ້ວຍອາຄານຊຸດ ເລກທີ 352/ລບ (ມີຜົນ ກຸມພາ 2024), ພະແນກຊັບພະຍາກອນທຳມະຊາດ ແລະ ສິ່ງແວດລ້ອມ ອອກໃບຢັ້ງຢືນການຂຶ້ນທະບຽນ ແລະ ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ; ທຸກການຊື້-ຂາຍ, ເຊົ່າ ຫຼື ຄ້ຳປະກັນ ຕ້ອງຂຶ້ນທະບຽນ.', '콘도 호실은 외국인도 소유할 수 있어요. 콘도 시행령(352/GOV, 2024년 2월 시행)에 따라 DONRE가 호실 소유 등록증과 소유 증명서를 발급하고, 매매·임대·담보 같은 모든 거래는 DONRE에 등록해야 해요.', 'Foreigners may own condominium units. Under Decree 352/GOV (in force February 2024) DONRE issues a unit registration certificate and a unit ownership certificate, and every sale, lease or security over the unit must be registered.'], ['tg', 'll'], 'Land Law Art. 4'],
      ['b4', ['ການໃຫ້ຄົນລາວຖືດິນແທນ (ໃສ່ຊື່ຄົນອື່ນ) ບໍ່ໄດ້ຮັບການປົກປ້ອງ ແລະ ອາດເປັນໂມຄະ.', '라오스 사람 이름을 빌려 땅을 사는 차명 약정은 보호받지 못하고 무효가 될 수 있어요.', 'Nominee deals, where land sits in a Lao person’s name for you, are not protected and can be void.'], ['pm']]
    ]],
    [['ກວດເອກະສານ', '서류 확인', 'Check the papers'], [
      ['d1', ['ກວດໃບຕາດິນສະບັບແທ້ດ້ວຍຕົນເອງ. ສະບັບແທ້ອອກໃຫ້ພຽງສະບັບດຽວ; ຮູບຖ່າຍ ຫຼື ສຳເນົາບໍ່ພຽງພໍ.', '토지증서(ໃບຕາດິນ) 원본을 직접 보세요. 원본은 1부만 발급되고, 사진·사본으로는 확인이 안 돼요.', 'Look at the original land title (ໃບຕາດິນ). Only one original is issued; a photo or copy proves nothing.'], ['ll', 'ml'], 'Art. 99'],
      ['d2', ['ກວດປະເພດເອກະສານ: ໃບຕາດິນເຂັ້ມແຂງທີ່ສຸດ; ໃບຢັ້ງຢືນການສຳຫຼວດ, ໃບຢັ້ງຢືນການນຳໃຊ້ທີ່ດິນ ຫຼື ເອກະສານບ້ານ ໃຫ້ສິດອ່ອນກວ່າ ຫຼື ຊົ່ວຄາວ.', '서류 종류를 확인하세요. 정식 토지증서가 가장 강하고, 측량증명서·토지사용증명서·마을 서류는 권리가 약하거나 임시예요.', 'Check what kind of paper it is. A land title is the strongest; a survey certificate, land use certificate or village paper gives weaker or temporary rights.'], ['kkc', 'pm']],
      ['d3', ['ປຽບທຽບຊື່ໃນໃບຕາດິນກັບບັດປະຈຳຕົວ ແລະ ປຶ້ມສຳມະໂນຄົວຂອງຜູ້ຂາຍ. ຖ້າເປັນນິຕິບຸກຄົນ ໃຫ້ກວດໃບທະບຽນ ແລະ ຜູ້ມີສິດລົງລາຍເຊັນ.', '증서의 이름을 매도인의 신분증·가족부(ສຳມະໂນຄົວ)와 맞춰 보세요. 법인이면 사업자등록과 서명 권한을 확인하세요.', 'Match the name on the title with the seller’s ID card and family book (ສຳມະໂນຄົວ). For a company, check its registration and who may sign.'], ['ll', 'kkc'], 'Art. 100'],
      ['d4', ['ຖ້າເປັນຊັບສົມລົດ ຫຼື ຖືຮ່ວມກັນ, ໃຫ້ຜູ້ມີສິດທຸກຄົນລົງລາຍເຊັນ ຫຼື ໃຫ້ຄຳຍິນຍອມ.', '부부 공동재산이거나 공동명의면 모든 권리자의 서명·동의를 받으세요.', 'If the land is conjugal or jointly held, get every right holder to sign or consent.'], ['ll'], 'Art. 4 (11)'],
      ['d5', ['ໄປພ້ອມຜູ້ຂາຍ ກວດໃບຕາດິນກັບປຶ້ມທະບຽນທີ່ຫ້ອງການທີ່ດິນ: ຖາມເລື່ອງການຈຳນອງ, ການເຊົ່າ, ຂໍ້ຂັດແຍ່ງ ຫຼື ການປ່ຽນແປງ ແລະ ຂໍໃບຢັ້ງຢືນຄວາມຖືກຕ້ອງຂອງໃບຕາດິນ. ຖ້າມີຂໍ້ຂັດແຍ່ງ ການຂຶ້ນທະບຽນຈະຖືກໂຈະ.', '매도인과 함께 토지사무소(DONRE)에서 증서를 대장과 대조하세요. 저당·임대·분쟁·진행 중인 변경이 있는지 묻고 「토지증서 정확성 확인서」를 받으세요. 분쟁이 있으면 등록이 멈춰요.', 'With the seller, check the title against the register at the land office (DONRE): ask about mortgages, leases, disputes or pending changes, and get the land title accuracy certificate. A dispute halts registration.'], ['wb', 'll'], 'Art. 101, 104–105'],
      ['d6', ['ຢູ່ສະຖານທີ່ຈິງ ໃຫ້ກວດເລກຕອນດິນ, ເນື້ອທີ່, ຫຼັກໝາຍເຂດ ແລະ ດິນໃກ້ຄຽງ ກັບແຜນຜັງຕອນດິນ, ດີທີ່ສຸດແມ່ນມີຊ່າງສຳຫຼວດ ແລະ ເພື່ອນບ້ານຢູ່ນຳ.', '현장에서 필지 번호·면적·경계표·이웃 땅을 필지도와 맞춰 보세요. 측량사와 이웃이 함께 있으면 더 좋아요.', 'On site, match parcel number, area, boundary markers and neighbours with the parcel plan, ideally with a surveyor and the neighbours present.'], ['kkc']],
      ['d7', ['ຂໍໃບຮັບເງິນອາກອນທີ່ດິນປະຈຳປີ ແລະ ກວດວ່າບໍ່ມີໜີ້ຄ້າງ.', '연간 토지세 납부 영수증을 받고 체납이 없는지 확인하세요.', 'Ask for the annual land tax receipts and confirm nothing is overdue.'], ['ml']],
      ['d8', ['ການມີໃບຕາດິນ ບໍ່ໄດ້ໝາຍຄວາມວ່າກໍ່ສ້າງຫຍັງກໍໄດ້. ໃຫ້ກວດແຜນຜັງເມືອງ ແລະ ຂໍ້ຈຳກັດການນຳໃຊ້ຕ່າງຫາກ.', '증서가 있어도 원하는 건축·용도가 허용된다는 뜻은 아니에요. 도시계획·용도 제한을 따로 확인하세요.', 'A valid title does not mean you can build what you want. Check planning and use restrictions separately.'], ['kkc']],
      ['d9', ['ສິ່ງປຸກສ້າງບໍ່ມີເອກະສານກຳມະສິດແຍກ; ໃບຕາດິນຢັ້ງຢືນສິດນຳໃຊ້ທີ່ດິນ.', '건물에는 별도 소유 증서가 없어요. 토지증서는 토지사용권만 증명해요.', 'There is no separate ownership paper for the building; the title covers the land use right.'], ['pm']]
    ]],
    [['ຂັ້ນຕອນສັນຍາ ແລະ ຂຶ້ນທະບຽນ (ນະຄອນຫຼວງວຽງຈັນ)', '계약·등록 절차 (비엔티안)', 'Contract and registration (Vientiane)'], [
      ['p1', ['ຊື້ຊຸດເອກະສານຊື້-ຂາຍ ທີ່ຂະແໜງຄຸ້ມຄອງທີ່ດິນ (ປະມານ 1 ວັນ).', '토지관리 부서에서 매매 서류 세트를 사요 (약 1일).', 'Buy the sale document set from the land management office (about 1 day).'], ['wb']],
      ['p2', ['ໃຫ້ນາຍບ້ານຢັ້ງຢືນໃບສະເໜີຂໍໃບຢັ້ງຢືນຄວາມຖືກຕ້ອງຂອງໃບຕາດິນ (1 ວັນ).', '마을장(ນາຍບ້ານ)에게 증서 정확성 확인 신청서를 확인받아요 (1일).', 'Have the village chief certify the application for the title accuracy certificate (1 day).'], ['wb']],
      ['p3', ['ຮັບໃບຢັ້ງຢືນຄວາມຖືກຕ້ອງຂອງໃບຕາດິນ (3 ວັນ).', '토지증서 정확성 확인서를 받아요 (3일).', 'Obtain the land title accuracy certificate (3 days).'], ['wb']],
      ['p4', ['ຂຽນສັນຍາຊື້-ຂາຍຕາມແບບຟອມ; ພະຍານ 3 ຄົນ ແລະ ນາຍບ້ານລົງລາຍເຊັນ (2 ວັນ).', '정해진 양식으로 매매계약서를 쓰고 증인 3명과 마을장이 서명해요 (2일).', 'Fill in the official sale form; three witnesses and the village chief sign (2 days).'], ['wb']],
      ['p5', ['ນຳສັນຍາໄປຮັບຮອງທີ່ຫ້ອງການຊ່າງຮັບຮອງ (3 ວັນ).', '공증사무소에서 계약서를 공증해요 (3일).', 'Have the contract notarised (3 days).'], ['wb']],
      ['p6', ['ຂຶ້ນທະບຽນທີ່ຫ້ອງການທີ່ດິນ ແລ້ວຈະໄດ້ໃບຕາດິນໃໝ່ໃນຊື່ຜູ້ຊື້ (ປະມານ 18 ວັນ). ກ່ອນຂຶ້ນທະບຽນ ສິດຍັງບໍ່ໂອນ.', '토지사무소에 등록하면 매수인 이름으로 새 토지증서가 나와요 (약 18일). 등록 전에는 권리가 넘어간 게 아니에요.', 'Register at the land office and a new title is issued to the buyer (about 18 days). Until then, the right has not passed.'], ['wb', 'll'], 'Art. 105']
    ]],
    [['ເງິນ ແລະ ອາກອນ', '돈·세금', 'Money and tax'], [
      ['m1', ['ຈ່າຍເງິນມັດຈຳໜ້ອຍ ແລະ ຈ່າຍສ່ວນທີ່ເຫຼືອຕອນຂຶ້ນທະບຽນ. ໂອນຜ່ານທະນາຄານແທນເງິນສົດ ເພື່ອມີຫຼັກຖານ.', '계약금은 적게, 잔금은 등록할 때 치르세요. 현금 대신 은행 송금으로 기록을 남기세요. 나중에 돈을 해외로 보낼 때도 필요해요.', 'Keep the deposit small and pay the balance at registration. Pay by bank transfer, not cash, so there is a record; you will need it to send money abroad later.'], ['pm']],
      ['m2', ['ອາກອນການໂອນ: 2% ຂອງມູນຄ່າທາງການ ສຳລັບບຸກຄົນ, 10% ສຳລັບນິຕິບຸກຄົນ, 1% ສຳລັບດິນກະສິກຳ. ຜູ້ຂາຍຈ່າຍ ເວັ້ນເສຍແຕ່ສັນຍາກຳນົດອື່ນ.', '양도세: 개인 매도인은 공시가의 2%, 법인은 10%, 농지는 1%예요. 원칙적으로 매도인이 내지만 계약서로 바꿀 수 있어요.', 'Transfer tax: 2% of the official value for an individual seller, 10% for a company, 1% for farmland. The seller pays unless the contract says otherwise.'], ['ml', 'vdb']],
      ['m3', ['ມີຄ່າທຳນຽມຂຶ້ນທະບຽນປະມານ 1% ແລະ ຄ່າແບບຟອມ, ອາກອນສະແຕມ. ກໍລະນີທະນາຄານໂລກ ປີ 2020 ລວມ 3,1% ແລະ 28 ວັນ.', '등록 수수료 약 1%와 서식·인지 비용이 더 들어요. 세계은행 2020년 조사 사례는 총 3.1%, 28일이었어요.', 'Add about 1% registration fee plus forms and stamps. The World Bank’s 2020 case came to 3.1% and 28 days in total.'], ['wb']],
      ['m4', ['ອາກອນທີ່ດິນ ແລະ ຊັບສິນປະຈຳປີ (ຈ່າຍ 1 ມັງກອນ ຫາ 31 ທັນວາ) ແມ່ນໜ້າທີ່ຂອງຜູ້ຖືສິດ.', '매년 토지·재산세(1월 1일~12월 31일 납부)는 권리자 몫이에요.', 'Annual land and property tax (payable 1 January to 31 December) is the holder’s.'], ['ml']]
    ]]
  ],
  rent: [
    [['ເຈົ້າຂອງ ແລະ ເອກະສານ', '집주인·서류', 'Landlord and papers'], [
      ['r1', ['ກວດວ່າຜູ້ໃຫ້ເຊົ່າແມ່ນເຈົ້າຂອງໃບຕາດິນ (ປຽບທຽບບັດປະຈຳຕົວ) ຫຼື ມີໜັງສືມອບສິດ.', '집주인이 증서 명의자인지 신분증으로 확인하고, 아니라면 위임장을 받으세요.', 'Check the landlord is the title holder (compare ID) or has a power of attorney.'], ['jc']],
      ['r2', ['ເບິ່ງໃບຕາດິນສະບັບແທ້ (ຫຼື ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງຄອນໂດ), ຖາມເລື່ອງການຈຳນອງ ຫຼື ການເຊົ່າອື່ນ ແລະ ໃສ່ການຮັບປະກັນວ່າບໍ່ມີສິດຂອງບຸກຄົນທີສາມໃນສັນຍາ.', '토지증서(콘도면 호실 소유 증명서) 원본을 보고 저당·다른 임대가 없는지 물어보세요. 계약서에 「제3자 권리 없음」 보증을 넣으세요.', 'See the original title (or the unit ownership certificate for a condo), ask about mortgages or other leases, and put a no-third-party-rights warranty in the contract.'], ['jc', 'tg']],
      ['r3', ['ຄົນຕ່າງປະເທດທີ່ເຊົ່າດິນໄລຍະຍາວ (ບໍ່ເກີນ 30 ປີ) ຕ້ອງໄດ້ຮັບອະນຸມັດຈາກແຂວງ, ຢັ້ງຢືນໂດຍບ້ານ ຫຼື ຊ່າງຮັບຮອງ ແລະ ຂຶ້ນທະບຽນທີ່ຫ້ອງການທີ່ດິນເມືອງ.', '외국인이 토지를 장기 임차하면(최대 30년) 도 승인, 마을 또는 공증 인증, 군 토지사무소 등록이 필요해요.', 'A foreigner leasing land long term (up to 30 years) needs provincial approval, village or notary certification and district land office registration.'], ['ll'], 'Art. 117'],
      ['r4', ['ເກັບສຳເນົາບັດປະຈຳຕົວ (ໜັງສືຜ່ານແດນ ແລະ ວີຊາ) ຂອງກັນ ແລະ ກັນ.', '양측 신분증(여권·비자) 사본을 서로 보관하세요.', 'Keep copies of each other’s ID (passport and visa).'], ['jc']]
    ]],
    [['ສິ່ງທີ່ຕ້ອງມີໃນສັນຍາ', '계약서에 넣을 것', 'Put it in the contract'], [
      ['r5', ['ຄ່າເຊົ່າ, ວັນຈ່າຍ ແລະ ວິທີຈ່າຍ; ເງິນມັດຈຳ ແລະ ເງື່ອນໄຂການສົ່ງຄືນ (ຫັກຫຍັງໄດ້, ພາຍໃນຈັກວັນ).', '월세·지급일·지급 방법, 보증금과 반환 조건(공제 가능한 항목, 반환 기한).', 'Rent, due date and payment method; the deposit and how it is returned (what can be deducted, by when).'], ['jc']],
      ['r6', ['ໄລຍະເວລາ ແລະ ການຕໍ່ສັນຍາ, ໄລຍະແຈ້ງລ່ວງໜ້າ ແລະ ການສົ່ງຄືນຄ່າເຊົ່າລ່ວງໜ້າ ເມື່ອຍົກເລີກກ່ອນກຳນົດ.', '기간·연장 조건, 해지 통지 기간, 중도 해지 때 선불 월세를 돌려주는지.', 'Term and renewal, notice period, and whether prepaid rent is refunded on early termination.'], ['jc']],
      ['r7', ['ຈຸດປະສົງການນຳໃຊ້, ຫ້າມໃຫ້ເຊົ່າຕໍ່, ຄວາມຮັບຜິດຊອບສ້ອມແປງ (ໃຫຍ່: ຜູ້ໃຫ້ເຊົ່າ; ນ້ອຍ: ຜູ້ເຊົ່າ) ແລະ ແຈ້ງລ່ວງໜ້າກ່ອນເຂົ້າກວດ.', '용도, 전대 금지, 수리 책임(큰 수리는 집주인, 소모성 수리는 세입자), 점검 전 사전 통지.', 'Permitted use, no subletting, who repairs what (major: landlord; minor: tenant), and notice before inspections.'], ['jc']],
      ['r8', ['ໃຜຈ່າຍຄ່າໄຟຟ້າ, ນ້ຳປະປາ, ອິນເຕີເນັດ, ຂີ້ເຫຍື້ອ ແລະ ຄ່າບໍລິການ; ບັນທຶກເລກມິເຕີໃນມື້ເຂົ້າຢູ່.', '전기·수도·인터넷·쓰레기·관리비를 누가 내는지 정하고, 입주 날 계량기 숫자를 적어 두세요.', 'Who pays electricity, water, internet, rubbish and service charges; note the meter readings on move-in day.'], []],
      ['r9', ['ອາກອນລາຍໄດ້ຈາກຄ່າເຊົ່າ (10%) ປົກກະຕິແມ່ນຂອງຜູ້ໃຫ້ເຊົ່າ; ຖ້າໃຫ້ຜູ້ເຊົ່າຈ່າຍ ຕ້ອງຂຽນໃນສັນຍາ.', '임대소득세(10%)는 원칙적으로 집주인 몫이에요. 세입자에게 넘기려면 계약서에 적어야 해요.', 'Rental income tax (10%) is normally the landlord’s; shifting it to the tenant must be written into the contract.'], ['pwc', 'ml']],
      ['r10', ['ຂັ້ນຕອນແກ້ໄຂຂໍ້ຂັດແຍ່ງ: ເຈລະຈາ → ໄກ່ເກ່ຍຢູ່ບ້ານ → ສູນແກ້ໄຂຂໍ້ຂັດແຍ່ງທາງດ້ານເສດຖະກິດ ຫຼື ສານປະຊາຊົນ.', '분쟁 해결 순서: 협의 → 마을 중재 → 경제분쟁해결센터 또는 인민법원.', 'Dispute steps: negotiation, then village mediation, then the Economic Dispute Resolution Centre or the People’s Court.'], ['jc']]
    ]],
    [['ລົງລາຍເຊັນ ແລະ ເຂົ້າຢູ່', '서명·입주', 'Signing and moving in'], [
      ['r11', ['ທັງສອງຝ່າຍລົງລາຍເຊັນ ພ້ອມພະຍານຝ່າຍລະ 2 ຄົນ ແລະ ນາຍບ້ານ, ຈາກນັ້ນນຳໄປຮັບຮອງທີ່ຫ້ອງການຊ່າງຮັບຮອງ ກະຊວງຍຸຕິທຳ.', '양측 서명에 각자 증인 2명과 마을장 서명을 받고, 법무부 공증사무소에서 인증을 받으세요.', 'Both parties sign with two witnesses each and the village chief, then have it certified at the Ministry of Justice notary office.'], ['jc']],
      ['r12', ['ຄັດຕິດຮູບຖ່າຍ ແລະ ລາຍການເຄື່ອງໃຊ້ກ່ອນເຂົ້າຢູ່ກັບສັນຍາ ແລະ ຂໍໃບຮັບເງິນທຸກຄັ້ງທີ່ຈ່າຍ.', '입주 전 사진과 비품 목록을 계약서에 붙이고, 월세를 낼 때마다 영수증을 받으세요.', 'Attach move-in photos and an inventory to the contract, and get a receipt for every payment.'], []]
    ]]
  ]
};

/* ---------------- land papers ---------------- */
const PAPERS = [
  ['ໃບຕາດິນ', ['ໃບຕາດິນ', '토지증서', 'Land title'], ['ຫຼັກຖານຫຼັກຂອງສິດນຳໃຊ້ທີ່ດິນ. ສະບັບແທ້ອອກໃຫ້ພຽງສະບັບດຽວ, ຄັດຈາກປຶ້ມທະບຽນທີ່ດິນ.', '토지사용권의 핵심 증거예요. 원본은 토지대장에서 옮겨 적은 1부만 발급돼요.', 'The main proof of a land use right. One original only, copied from the land register.'], ['ເປັນສະບັບແທ້ບໍ? ກົງກັບປຶ້ມທະບຽນບໍ?', '원본인가요? 대장과 일치하나요?', 'Is it the original, and does it match the register?'], ['ll', 'kkc']],
  ['ໃບຕາດິນຂອງລັດ', ['ໃບຕາດິນຂອງລັດ', '국유지 증서', 'State land title'], ['ສິດນຳໃຊ້ທີ່ດິນທີ່ລັດມອບໃຫ້ ມີກຳນົດເວລາ ແລະ ເງື່ອນໄຂ. ຄົນຕ່າງປະເທດທີ່ເຊົ່າ ຫຼື ສຳປະທານ ໄດ້ຮັບໃບນີ້ໃນຊື່ຕົນ.', '국가가 부여한 토지사용권으로 기간과 조건이 붙어요. 외국인이 임차·양허를 받으면 본인 이름으로 이 증서를 받아요.', 'Land use rights granted by the State, with a term and conditions. Foreign lessees or concessionaires receive one in their own name.'], ['ກຳນົດເວລາ ແລະ ເງື່ອນໄຂແມ່ນຫຍັງ?', '기간과 조건은요?', 'What are the term and conditions?'], ['ml', 'kkc']],
  ['ໃບຢັ້ງຢືນການສຳຫຼວດທີ່ດິນ', ['ໃບຢັ້ງຢືນການສຳຫຼວດທີ່ດິນ', '토지측량증명서', 'Land survey certificate'], ['ຢັ້ງຢືນສິດຫຼັງການສຳຫຼວດ ແລະ ພິຈາລະນາ, ກ່ອນໄດ້ໃບຕາດິນ.', '측량·판정 뒤 권리를 확인해 주는 서류로, 정식 증서 전 단계예요.', 'Confirms rights after survey and adjudication, before a title is issued.'], ['ໄດ້ ຫຼື ຂໍໃບຕາດິນແລ້ວບໍ?', '정식 증서를 받았거나 신청했나요?', 'Has a full title been issued or applied for?'], ['kkc']],
  ['ໃບຢັ້ງຢືນການນຳໃຊ້ທີ່ດິນ', ['ໃບຢັ້ງຢືນການນຳໃຊ້ທີ່ດິນ', '토지사용증명서', 'Land use certificate'], ['ອອກຕາມນະໂຍບາຍຈັດສັນດິນໃຫ້ປະຊາຊົນເພື່ອຢູ່ອາໄສ ແລະ ທຳການຜະລິດ.', '주거·농업용 토지 배분 정책에 따라 발급돼요.', 'Issued under the policy of allocating land to people for living and farming.'], ['ຂາຍ ຫຼື ໃຫ້ເຊົ່າໄດ້ບໍ?', '팔거나 임대할 수 있는 권리인가요?', 'Can these rights be sold or leased?'], ['kkc']],
  ['ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ', ['ໃບຢັ້ງຢືນກຳມະສິດຫ້ອງ', '콘도 호실 소유 증명서', 'Condo unit ownership certificate'], ['ຄັດຈາກໃບຢັ້ງຢືນການຂຶ້ນທະບຽນທີ່ເກັບໄວ້ທີ່ພະແນກຊັບພະຍາກອນທຳມະຊາດ ແລະ ສິ່ງແວດລ້ອມ. ຄົນຕ່າງປະເທດຖືໄດ້.', 'DONRE에 보관된 호실 등록증의 발췌본이에요. 외국인도 가질 수 있어요.', 'An extract of the unit registration certificate kept at DONRE. Foreigners may hold one.'], ['ກົງກັບທະບຽນຫ້ອງບໍ? ສິດນຳໃຊ້ທີ່ດິນຂອງອາຄານເຫຼືອຈັກປີ?', 'DONRE 등록부와 같나요? 건물 대지 사용권은 몇 년 남았나요?', 'Does it match the unit register, and how long is left on the building’s land rights?'], ['tg']],
  ['ເອກະສານບ້ານ', ['ເອກະສານຂອງບ້ານ / ການຄອບຄອງ', '마을·점유 서류', 'Village or possession papers'], ['ພົບຫຼາຍໃນເຂດຊົນນະບົດ ແຕ່ມີຄວາມສ່ຽງທີ່ສຸດ.', '농촌에 흔하지만 가장 위험해요.', 'Common in rural areas, and the riskiest of all.'], ['ປ່ຽນເປັນໃບຕາດິນໄດ້ບໍ? ມີໃຜອ້າງສິດຢູ່ບໍ?', '정식 증서로 바꿀 수 있나요? 다른 권리 주장은 없나요?', 'Can it be converted to a title, and does anyone else claim the land?'], ['pm']],
  ['ປຶ້ມສຳມະໂນຄົວ', ['ປຶ້ມສຳມະໂນຄົວ ແລະ ບັດປະຈຳຕົວ', '가족부·신분증', 'Family book and ID card'], ['ຕ້ອງໃຊ້ໃນການຂຶ້ນທະບຽນ ແລະ ໂອນ; ໃຊ້ກວດຜູ້ຖືສິດ ແລະ ຄອບຄົວ.', '증서 등록·이전에 필요하고, 명의자와 가족을 확인하는 데 써요.', 'Needed to register and transfer; used to identify the holder and family.'], ['ຊື່ ແລະ ເລກກົງກັບໃບຕາດິນບໍ?', '이름과 번호가 증서와 같나요?', 'Do names and numbers match the title?'], ['ll']]
];
const TITLE_FIELDS = [
  ['ອອກໃຫ້ (ຊື່ບຸກຄົນ ຫຼື ອົງການ)', '발급 대상(개인 또는 기관 이름)', 'Issued to (person or organisation)'],
  ['ປະເພດດິນ ແລະ ເຂດ (ດິນປຸກສ້າງ, ກະສິກຳ...; ທົ່ງພຽງ/ພູດອຍ; ຕົວເມືອງ/ຊົນນະບົດ)', '토지 종류와 구역(건축지·농지 등, 평야·고지, 도시·농촌)', 'Land type and zone (construction, agricultural...; lowland or upland; urban or rural)'],
  ['ເລກທີປຶ້ມທະບຽນ ແລະ ເລກໜ້າ', '등록부 번호와 장 번호', 'Register book number and sheet number'],
  ['ເລກແຜນທີ່, ເລກຕອນດິນ, ເນື້ອທີ່ ແລະ ມາດຕາສ່ວນ', '지적도 번호, 필지 번호, 면적, 축척', 'Cadastral map number, parcel number, area and scale'],
  ['ສະຖານທີ່ອອກ (ແຂວງ / ນະຄອນຫຼວງ)', '발급지(도·수도)', 'Place of issue (province or capital)'],
  ['ວັນທີອອກ, ລາຍເຊັນ ແລະ ກາຈ້ຳຂອງຫົວໜ້າອົງການຄຸ້ມຄອງທີ່ດິນ', '발급일, 토지관리기관장의 서명·직인', 'Date of issue, signature and seal of the head of the land authority'],
  ['ແຜນຜັງຕອນດິນ: ເລກຕອນດິນ, ທີ່ຕັ້ງ, ຂະໜາດ, ຫຼັກໝາຍເຂດ ແລະ ດິນໃກ້ຄຽງ', '필지도: 필지 번호, 위치, 치수, 경계표, 이웃 땅', 'Parcel plan: parcel number, location, dimensions, boundary markers and neighbouring land']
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
    ['cur', ['ສະກຸນເງິນ', '통화', 'Currency'], 'cur', 'USD'], ['price', ['ລາຄາທັງໝົດ', '총 매매대금', 'Total price'], 'num'],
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
      [['ລາຄາ ແລະ ການຈ່າຍ', '대금·지급', 'Price and payment'], ['ລາຄາທັງໝົດ: {price} (ເປັນຕົວໜັງສື: ______________________)\nເງິນມັດຈຳ: {deposit}, ຈ່າຍວັນທີ {depdate}.\nສ່ວນທີ່ເຫຼືອ: {balance}, ໂອນຜ່ານທະນາຄານ ໃນມື້ຍື່ນຂຶ້ນທະບຽນການໂອນ ທີ່ຫ້ອງການທີ່ດິນ.', '총 매매대금: {price} (문자로: ______________________)\n계약금: {deposit}, {depdate} 지급.\n잔금: {balance}, 토지사무소에 이전 등록을 신청하는 날 은행 송금으로 지급.', 'Total price: {price} (in words: ______________________)\nDeposit: {deposit}, paid on {depdate}.\nBalance: {balance}, paid by bank transfer on the day the transfer is filed at the land office.']],
      [['ການຮັບຮອງ ແລະ ຂຶ້ນທະບຽນ', '공증·이전 등록', 'Notarisation and registration'], ['ພາຍໃນ {regdays} ວັນ ນັບແຕ່ວັນເຊັນສັນຍາ, ທັງສອງຝ່າຍຮັບຮອງສັນຍາທີ່ຫ້ອງການຊ່າງຮັບຮອງ ແລະ ຂຶ້ນທະບຽນການໂອນ ທີ່ຫ້ອງການຊັບພະຍາກອນທຳມະຊາດ ແລະ ສິ່ງແວດລ້ອມ. ຜູ້ຂາຍມອບ{docname}ສະບັບແທ້, ບັດປະຈຳຕົວ, ປຶ້ມສຳມະໂນຄົວ, ໃບຮັບເງິນອາກອນທີ່ດິນ ແລະ ເອກະສານອື່ນທີ່ຈຳເປັນ.', '양측은 계약일부터 {regdays}일 안에 공증을 받고 토지사무소(DONRE)에 이전 등록을 한다. 매도인은 {docname} 원본, 신분증, 가족부, 토지세 영수증 등 필요한 서류를 낸다.', 'Within {regdays} days of signing, the parties have this agreement notarised and register the transfer at the Office of Natural Resources and Environment. The seller provides the original {docname}, ID card, family book, land tax receipts and other required papers.']],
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
const V = { open: false, tab: 'check', ck: 'buy', type: 'lease', sub: 'form', vals: null, id: null };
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
  const tabs = ['check', 'docs', 'write', 'mine'].map(k => `<button type="button" role="tab" data-dtab="${k}" aria-selected="${V.tab === k}">${esc(U(UI['tab_' + k]))}${k === 'mine' && D.drafts.length ? ` <em>${D.drafts.length}</em>` : ''}</button>`).join('');
  el.innerHTML = `<div class="dw" role="dialog" aria-modal="true" aria-label="${esc(U(UI.title))}"><div class="dhd"><button type="button" data-dclose aria-label="${esc(U(UI.close))}"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><h2>${esc(U(UI.title))}</h2></div>
<nav class="dtabs" role="tablist">${tabs}</nav><div class="dbody" id="dbody">${body()}</div></div>`;
  const b = $('#dbody'); if (b) b.scrollTop = V.scroll || 0; V.scroll = 0;
}
function body() {
  if (V.tab === 'check') return checkHTML();
  if (V.tab === 'docs') return papersHTML();
  if (V.tab === 'write') return writeHTML();
  return mineHTML();
}
function checkHTML() {
  const secs = CK[V.ck], all = secs.flatMap(s => s[1]), done = all.filter(i => D.checks[i[0]]).length;
  const used = new Set(all.flatMap(i => i[2]));
  return `<div class="seg dseg" role="group">${['buy', 'rent'].map(k => `<button type="button" data-dck="${k}" aria-pressed="${V.ck === k}">${esc(U(UI[k]))}</button>`).join('')}</div>
<div class="prog"><span style="width:${Math.round(done / all.length * 100)}%"></span></div><p class="progt">${esc(U(UI.checked).replace('{n}', done).replace('{m}', all.length))}</p>
${secs.map(([h, items]) => `<section class="ck-sec"><h3>${esc(G(h))}</h3>${items.map(([id, txt, src, art]) => `<label class="ck"><input type="checkbox" data-ckid="${id}"${D.checks[id] ? ' checked' : ''}><span><p>${esc(G(txt))}</p>${src.length ? srcTag(src, art) : ''}</span></label>`).join('')}</section>`).join('')}
<p class="dnote">${esc(U(UI.asof))} ${esc(U(UI.notlegal))}</p>${srcList([...used])}`;
}
function srcList(keys) { return `<h3 class="srch">${esc(U(UI.sources))}</h3><ol class="srcs">${keys.map(k => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ol>`; }
function papersHTML() {
  return `<p class="dnote">${esc(G(['ເອກະສານທີ່ດິນໃນລາວ ມີຫຼາຍປະເພດ ແລະ ສິດບໍ່ເທົ່າກັນ. ກ່ອນເຮັດສັນຍາ ໃຫ້ເບິ່ງສະບັບແທ້ ແລະ ປຽບທຽບກັບປຶ້ມທະບຽນທີ່ຫ້ອງການທີ່ດິນ.', '라오스 부동산 서류는 종류마다 권리의 세기가 달라요. 계약 전에 원본을 보고 토지사무소 대장과 맞춰 보세요.', 'Lao land papers come in several kinds with different strength. Before signing, see the original and compare it with the register at the land office.']))}</p>
<h3 class="srch">${esc(U(UI.types_t))}</h3>
${PAPERS.map(([lo, nm, what, ask, src]) => `<div class="pcard"><div class="ph"><b>${esc(G(nm))}</b>${ci() !== 0 ? `<span lang="lo">${esc(lo)}</span>` : ''}</div><p>${esc(G(what))}</p><p class="ask"><em>${esc(U(UI.ask))}</em>${esc(G(ask))}</p>${srcTag(src)}</div>`).join('')}
<h3 class="srch">${esc(U(UI.fields_t))}</h3>
<ol class="tfields">${TITLE_FIELDS.map(f => `<li>${esc(G(f))}</li>`).join('')}</ol>
<p class="dnote">${esc(G(['ຂຽນເລກປຶ້ມທະບຽນ, ເລກໜ້າ, ເລກແຜນທີ່ ແລະ ເລກຕອນດິນ ລົງໃນສັນຍາໃຫ້ຖືກຕ້ອງຕາມໃບຕາດິນ.', '등록부·장·지적도·필지 번호는 계약서에 증서 그대로 옮겨 적으세요.', 'Copy the register book, sheet, map and parcel numbers into the contract exactly as on the title.']))}</p>
<h3 class="srch">${esc(U(UI.links))}</h3><ol class="srcs">${['kkc', 'liwg', 'll', 'ml', 'tg'].map(k => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ol>`;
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
