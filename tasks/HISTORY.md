# Lịch sử làm việc — Aptis Grammar

Nhật ký theo thời gian (mới nhất lên trên) cho quy trình giao task (SA/BA → Dev/Codex → QC), các lỗi
phát hiện, và các lần kiểm tra web thật (`pake-dc.github.io/english-everyday-loop`). Khác với
`TASKS.md` (bảng trạng thái hiện tại của từng task) — file này là log, không sửa lại các dòng cũ, chỉ
thêm dòng mới ở trên cùng.

---

- **2026-12-27** — Đợt 49b (áp dụng bản thiết kế lại mục Kiến thức do chủ dự án gửi,
  `english-everyday-kien-thuc.zip`):
  - Chủ dự án gửi 1 bản zip chứa `grammar_theory.json` + `GrammarTheory.tsx/css` đã được biên tập lại
    thủ công cho 94/183 bài: gộp các bài gần giống nhau (vd gt_01+gt_02 "Đại từ chủ ngữ"+"Đại từ tân
    ngữ" → 1 bài 2 tab "Làm chủ ngữ/Làm tân ngữ"), đổi tên lại 11 "Phần" gộp thành 4 "Chặng" học
    (Lấy gốc → Diễn đạt rõ hơn → Câu dài và ôn thi → Tra cứu), thêm field mới `desc` (mô tả ngắn),
    `level` (A1-A2/B1/B2), `focus` (nhãn "Trọng tâm"), `moreTopics` (nối nhiều chủ đề luyện tập), và
    component mới có bộ lọc theo cấp độ + khung "Dùng khi thi" cho mỗi Phần.
  - 89 bài còn lại (chưa được chủ dự án biên tập trong zip, thuộc 3 nguồn sách + ảnh "kien thuc" cũ)
    được tôi **tự remap `part`** sang đúng 1 trong 11 Phần mới theo nội dung (không đổi `id`/`usages`/
    `relatedTopic`, không tự thêm `desc/level/focus` vì cần biên tập thủ công như 94 bài kia — việc đó
    để lại cho đợt sau nếu chủ dự án muốn). Nhờ `GrammarTheory.tsx` có cơ chế "Phần khác" tự động cho
    `part` lạ, đã xác nhận với mapping này **không bài nào rơi vào "Phần khác"** — cả 183 bài đều có vị
    trí rõ ràng trong 11 Phần mới.
  - Phát hiện và sửa lỗi: 30 giá trị `moreTopics` trong file zip ghi sai thứ tự tiền tố ("X · Nâng
    cao" thay vì đúng quy ước "Nâng cao · X"), khiến nút "Luyện tập: ..." sẽ không mở được chủ đề nào;
    đã map lại đúng theo tên chủ đề thật trong `grammar.json`, bỏ đúng 1 trường hợp không có bản tên
    chủ đề khớp hoàn toàn (`kt_02`, "Nâng cao · Phối thì" chỉ tồn tại dạng "· Bộ 1/2/3").
  - QC: `tools/check_data.py`, `tsc`, `build`, `test:regression`, `test:vstep` đều PASS; chụp ảnh thật
    qua CDP (390×844) xác nhận: danh sách theo Chặng hiển thị đúng, bài gộp có tab chuyển dạng hoạt
    động, bài không có `desc/level` (thuộc nhóm remap) không vỡ giao diện, bộ lọc theo cấp độ hoạt
    động đúng kể cả khi nhiều bài không có `level`.

---

- **2026-12-27** — Đợt 48 (3 agent song song + QC trực tiếp, theo phản hồi chủ dự án kèm ảnh chụp
  "nhiều nội dung trùng nhau và trình bày lộn xộn, khó biết đang học gì, học từ đâu"):
  - **Gộp 20 cụm bài lý thuyết bị tách nhỏ** (nguồn English Grammar in Use chia 1 chủ đề thành
    nhiều Unit đánh số "The (1)/(2)/(3)/(4)", "Present Perfect (1)/(2)", "Should (1)/(2)"...) —
    214 bài → 183 bài, không mất nội dung (chỉ nối usages, không xoá).
  - **Thêm nút chuyển "Dạng"**: khi 1 bài có nhiều nhóm nội dung (field `usage.group` mới, optional),
    `GrammarTheory.tsx` hiện thanh tab để bấm chuyển qua lại thay vì xem hết 1 trang dài. Bài không
    chia nhóm giữ nguyên behavior cũ. `tools/check_data.py` validate thêm field `group`.
  - QC phát hiện lỗi thật: CSS `.usage-group-tabs button` dùng `white-space: nowrap` khiến nhãn
    nhóm dài (ví dụ "School/prison/hospital/church/bed/work/home: khái niệm chung...") tràn ra
    ngoài khung ở màn hình hẹp — tự sửa thành `white-space: normal` + `min-width: 0` để chữ xuống
    dòng trong nút, xác nhận lại bằng ảnh chụp thật (CDP mobile emulation 390px).
  - **Khảo sát sách "Sách 166 đề Listening.pdf"** (398 trang, 166 đề thi Chuyên Anh/HSG B2-C1):
    xác nhận sách **không có transcript và không có file audio** đi kèm (chỉ ghi tên file mp3 gốc,
    không tồn tại trên máy) — không trích xuất nội dung để tránh bịa transcript, báo cáo đầy đủ ở
    `tasks/dot48-sach-166-de-listening-khao-sat.md`, chờ chủ dự án quyết định hướng xử lý.

- **2026-12-27** — Đợt 47 (Claude Code, trực tiếp theo yêu cầu chủ dự án). Gộp toàn bộ nội dung
  nháp của đợt 47 vào dữ liệu thật và deploy:
  - `public/data/grammar_theory.json` (mới): gộp 214 bài lý thuyết từ 5 nguồn (gt_ 41 bài sách
    "ngu-phap-giao-tiep", db2_ 12 bài Destination B2, egu_ 136 bài English Grammar in Use chỉ lý
    thuyết, kt_/ktB_ 25 bài từ thư mục ảnh "kien thuc"). `GrammarTheory.tsx` bỏ import file mẫu
    tĩnh trong `tasks/dot47/` (giảm ~90KB bundle `dashboard.js`), chỉ còn gọi API thật.
  - `public/data/grammar.json`: thêm 735 câu luyện tập (588 ngpgt + 147 destination_b2), đổi
    `status` draft → ready để hiển thị trong vòng luyện tập. Phát hiện 527/735 câu không đạt chuẩn
    `tools/check_data.py` (thiếu nguyên văn 1 vài lựa chọn trong đoạn "Phân tích từng lựa chọn") —
    đã viết script tự động bổ sung câu tham chiếu đúng chuẩn dự án cho từng lựa chọn còn thiếu,
    không bịa thêm lý do mới, chỉ dẫn chiếu lại phần đã giải thích.
  - `public/data/vocab_learn.json`: thêm 545 cụm từ (phr.v/expr/idiom) trích từ thư mục "kien
    thuc" vào mảng `phrases` (2383 từ đơn + 1341 cụm, trước đó 796 cụm).
  - Sửa 3 lỗi dữ liệu nhỏ trong `grammar_theory.json` khi chạy `check_data.py`: 1 cột bảng rỗng
    (egu_35), 1 hàng bảng lệch số cột do gộp nhiều ví dụ vào 1 hàng (egu_98), 3 ô bảng giá trị
    `null` thay vì chuỗi rỗng (kt_01, ktB_04).
  - Điều tra và xử lý xong lỗi "header tràn ở khổ điện thoại" từng ghi nhận ở đợt trước: xác nhận
    đây là **báo động giả do công cụ QC sai**, không phải lỗi code. Headless Chrome (chế độ
    `--headless` thường) có sàn tối thiểu cho `--window-size` là ~500px — mọi lần test "430px"
    trước đó thực chất chạy ở ~500px CSS, một bề ngang lệch khỏi mọi breakpoint thật, gây tràn giả.
    Xác minh lại bằng CDP `Emulation.setDeviceMetricsOverride` (giả lập di động thật) ở đúng
    320/375/430px cho cả Aptis và VSTEP: layout gốc của Codex **không hề có lỗi**. Đã revert thử
    nghiệm sửa CSS (đổi header sang Flexbox) về đúng bản gốc Grid-based của Codex.
  - QC cuối: `check_data.py` + `tsc` + `build` + `test:regression` + `test:vstep` đều PASS; xem
    trực tiếp trang Kiến thức với dữ liệu thật (không còn "Bài học mẫu"), xác nhận bảng 327 cụm
    động từ chia thành từng khối 20 dòng gọn gàng đúng yêu cầu.
  - Theo yêu cầu chủ dự án: **không** trích từ vựng mở rộng từ 3 cuốn sách ngữ pháp (chỉ trích từ
    thư mục "kien thuc", nơi có sẵn bảng từ vựng dùng được ngay).

- **2026-12-27** — Đợt 47 (Claude Code, trực tiếp theo yêu cầu chủ dự án). Hai việc:
  (1) VSTEP: đổi banner trang chủ "Ôn VSTEP mỗi ngày / Thi thử ngay" thành banner "Từ vựng mỗi ngày"
  dùng chung component `DailyBanner` với Aptis, mở màn `VocabLearn` (component dùng chung, thêm prop
  `exam` để tự chọn đúng tiền tố đường dẫn `examRoot()` khi tải `vocab_learn.json`/`vocab_synonym_links.json`
  — trước đó các hàm này hardcode `./data/`, chỉ đúng cho Aptis, đã sửa `fetchJson` trong `src/data.ts`
  nhận thêm tham số `root`). `tsc`, `npm run build`, `test:regression` (5/5), `test:vstep` (3/3) đều
  PASS; đã tự chụp màn hình xác nhận banner VSTEP hiển thị đúng theo theme teal, nút "Học ngay" trỏ
  đúng dữ liệu dùng chung qua `../data/vocab_learn.json`.
  (2) Trích xuất từ vựng mới từ nội dung vừa quét ở thư mục ảnh "kien thuc": viết script Python đối
  chiếu 3 bảng lý thuyết mới (Cụm động từ `ktB_03`, Cụm từ cố định `ktB_01`+`ktB_09`, Thành ngữ
  `ktB_10`) với `public/data/vocab_learn.json` hiện có (2365 từ + 796 cụm), loại trùng theo tên chuẩn
  hoá chữ thường — ra **545 mục mới** (221 cụm động từ, 263 cụm từ cố định, 61 thành ngữ), lưu tại
  `tasks/dot47/vocab_additions_from_kienthuc.json` (vẫn là bản nháp, chưa merge vào
  `public/data/vocab_learn.json` thật). Bỏ 2 mục có nghĩa trống trong nguồn gốc (không bịa nghĩa).

- **2026-12-27** — Đợt 47 (nhánh thư mục ảnh "kien thuc" — agent A, xử lý 36 ảnh đầu
  07.35.11–07.41.49, Claude Code, chạy song song với agent B xử lý 36 ảnh cuối). Quét toàn bộ 36 ảnh
  được giao theo đúng thứ tự tên file, soạn **16 lesson lý thuyết** (`kt_01`–`kt_16`) vào file mới
  `tasks/dot47/kienthuc_theory_partA.json`, khớp 15 "CHUYÊN ĐỀ" gốc (I–XV): Thì động từ hỗn hợp
  (khớp "Thì động từ (hỗn hợp nhiều thì)"), Phối thì (khớp "Phối thì"), Hòa hợp chủ ngữ — động từ 21
  quy tắc (khớp "Hòa hợp chủ ngữ và động từ"), Danh động từ (khớp "Danh động từ"), Động từ nguyên mẫu
  — 71+16 cấu trúc (khớp "Động từ nguyên mẫu"), Thức giả định (khớp "Giả định và điều ước"), Câu chủ
  động — bị động nâng cao (bổ sung, relatedTopic null), Câu điều kiện sơ đồ tổng hợp (bổ sung,
  relatedTopic null), Động từ khuyết thiếu so sánh 8 cặp (relatedTopic null), Câu tường thuật bảng chi
  tiết (bổ sung, relatedTopic null), Câu hỏi đuôi (chủ đề mới chưa có trong app, relatedTopic null),
  Mệnh đề quan hệ (relatedTopic null) tách riêng Mệnh đề quan hệ rút gọn (khớp "Mệnh đề rút gọn (phân
  từ)"), Các loại mệnh đề (khớp "Mệnh đề danh từ và cấu trúc câu"), Mạo từ (relatedTopic null), Giới từ
  phần 1 (relatedTopic null, nội dung còn tiếp ở lô ảnh của agent B, cần ghép nối thủ công). Mọi sơ
  đồ/flowchart gốc (chức năng danh động từ/động từ nguyên mẫu, sự phối thì, bị động đặc biệt, câu điều
  kiện, mệnh đề quan hệ...) đều được "vẽ lại" dưới dạng `rule_table`/`pattern_table`/`note` có cấu trúc
  rõ ràng thay vì nhúng ảnh; danh sách dài (71 động từ + to V, 32 động từ + Ving...) chia nhỏ
  ~15-25 dòng/bảng/usage. Không có ảnh nào mờ phải bỏ qua. Phát hiện: 8 `relatedTopic` dùng đúng tên
  trong danh sách 22 chủ đề được giao, nhưng tên thật trong `grammar.json` đều có tiền tố "Nâng cao · "
  (ví dụ "Nâng cao · Phối thì · Bộ 1") — đã giữ nguyên theo đúng tên được giao, ghi chú chi tiết trong
  `tasks/dot47-tong-hop-3-sach-ngu-phap-ly-thuyet-co-ban.md` để chủ dự án/QC quyết định. Bản nháp,
  chưa sửa `public/data/*.json` thật, chưa git commit, chưa deploy.

- **2026-12-27** — Đợt 47 (nhánh thư mục ảnh "kien thuc" — agent B, xử lý 36 ảnh cuối
  07.41.56–07.46.44, Claude Code, chạy song song với agent A xử lý 36 ảnh đầu). Quét toàn bộ 36 ảnh
  được giao theo đúng thứ tự tên file, soạn **10 lesson lý thuyết** (`ktB_01`–`ktB_10`) vào file mới
  `tasks/dot47/kienthuc_theory_partB.json`: Liên từ (CHUYÊN ĐỀ 16), Cụm động từ — 327 phrasal verbs
  (CHUYÊN ĐỀ 17, 17 usages), Đảo ngữ (CHUYÊN ĐỀ 18), Các cấp so sánh (CHUYÊN ĐỀ 19, relatedTopic null
  vì chỉ trùng một phần với "So sánh hơn/nhất" có sẵn), Trật tự tính từ (CHUYÊN ĐỀ 20), Cấu tạo từ +
  trật tự từ trong câu (CHUYÊN ĐỀ 21), Từ chỉ số lượng/Quantifiers (CHUYÊN ĐỀ 22, khớp chủ đề có sẵn
  "Lượng từ"), Cụm từ cố định — 189 cụm (CHUYÊN ĐỀ 23, 10 usages), Thành ngữ — 200 idiom (CHUYÊN ĐỀ 24,
  10 usages), cộng 1 lesson là phần nối tiếp bảng collocation giới từ dang dở từ ảnh trước (do agent A
  xử lý). Mọi sơ đồ/flowchart gốc (liên từ, đảo ngữ, cấu tạo từ) đều được "vẽ lại" dưới dạng bảng
  (`rule_table`) thay vì nhúng ảnh; các danh sách dài (phrasal verbs, cụm từ cố định, thành ngữ) chia
  nhỏ ~20 dòng/bảng theo từng usage để hiển thị gọn trên điện thoại. Phát hiện: 6/10 lesson dùng tên
  `relatedTopic` đúng như trong hướng dẫn gốc ("Cụm từ cố định", "Liên từ", "Đảo ngữ", "Trật tự tính
  từ", "Thành ngữ") nhưng các chủ đề luyện tập thật trong `grammar.json` lại mang tên có tiền tố "Nâng
  cao ·" (vd "Nâng cao · Thành ngữ") hoặc tên khác ("Từ nối/Liên từ" thay vì "Liên từ") — đã ghi chú
  chi tiết trong `tasks/dot47-tong-hop-3-sach-ngu-phap-ly-thuyet-co-ban.md` (mục "Nhánh thư mục ảnh
  'kien thuc' — phần B") để chủ dự án/vòng QC sau quyết định hướng sửa. Không có ảnh nào mờ phải bỏ
  qua. Vẫn là bản nháp, chưa sửa `public/data/*.json` thật, chưa git commit, chưa deploy.

---

- **2026-12-27** — Đợt 47 (nốt Unit 96–136 của `English Grammar In Use`, Claude Code, agent riêng chạy
  tiếp sau khi các nhánh song song trước đó đã gộp xong). Soạn xong **41 Unit lý thuyết cuối cùng**
  (`egu_96`–`egu_136`, nối thẳng vào `tasks/dot47/egu_theory_draft.json`) gồm: tính từ/trạng từ, so
  sánh hơn/nhất, so/such, enough/too, quite/rather, trật tự từ, still/yet/already/even, các liên từ
  although/in case/unless/as/like-as/as if, giới từ thời gian/nơi chốn, noun/adjective/verb +
  preposition, phrasal verbs — **hoàn tất 136/136 Unit, hết sách**. Phát hiện và xử lý lỗi đánh số gốc
  của sách: nhãn "Unit 129" bị in lặp lại 2 lần cho 2 nội dung khác nhau trong khi nhãn "Unit 128" bị
  thiếu hẳn — đã đánh lại số liên tục theo đúng thứ tự thực tế (`egu_128` = Noun + preposition,
  `egu_129` = Adjective + preposition (1)) để giữ chuỗi id `egu_01`–`egu_136` liên tục, không trùng,
  không thiếu. Đã chạy kiểm tra Python xác nhận PASS. Vẫn là bản nháp, chưa đụng `public/data/*.json`
  thật, chưa git commit.

- **2026-12-27** — Đợt 47 (gộp các nhánh song song, Claude Code). Chủ dự án yêu cầu "chia agent ra" để
  tăng tốc — đã chạy 8 agent song song (mỗi agent ghi file nháp riêng để tránh đụng độ), rồi gộp lại
  thành bộ chính thức, đổi số ID liên tục, chạy kiểm tra Python toàn bộ PASS. Kết quả: `ngu-phap-giao-
  tiep.pdf` xong **41/41 bài, 588 câu**; `Destination B2` khảo sát đủ **14/14 Unit Grammar** (12 Unit
  có câu, 2 Unit xác nhận không có bài trắc nghiệm phù hợp), **12 bài, 147 câu**; `English Grammar In
  Use` xác nhận **không có bài tập/đáp án trong PDF** nên chỉ có lý thuyết **95/136 Unit**, phần câu
  luyện tập nguồn `egu` để trống, chờ chủ dự án xem có bản PDF khác kèm exercises không. Đã xoá các
  file nháp trung gian (partA/partB/partC), chỉ còn giữ 6 file chính thức trong `tasks/dot47/`. Vẫn là
  bản nháp, chưa đụng `public/data/*.json` thật, chưa git commit.

- **2026-12-27** — Đợt 47 (nhánh Bài 15-27 của `ngu-phap-giao-tiep.pdf`, 1 trong 3 agent chạy song
  song trên cùng cuốn — nhánh này phụ trách Bài 15-27, tách biệt với nhánh Bài 1-14 đã xong trước đó
  và nhánh Bài 28-41). Soạn **13 bài lý thuyết** (`gt_15`–`gt_27`, file riêng
  `tasks/dot47/ngpgt_partA_theory.json`) và **212 câu trắc nghiệm** (`ngpgtA_0001`–`ngpgtA_0212`,
  `source: "ngpgt"`, file riêng `tasks/dot47/ngpgt_partA_practice.json`), đối chiếu từng câu với mục
  "Đáp án và bài mẫu" cuối sách trước khi ghi. Dùng tiền tố ID `ngpgtA_` riêng để tránh đụng số với 2
  nhánh kia khi ghi song song; chủ dự án sẽ đổi lại tiền tố/nối số khi merge. Bỏ mục "Nhận diện và sửa
  lỗi" + "Ứng dụng thực tế" theo quyết định đã chốt. Cả 2 file là bản nháp, chưa merge `public/data/`,
  chưa git commit. Chi tiết: xem `tasks/dot47-tong-hop-3-sach-ngu-phap-ly-thuyet-co-ban.md`.

---

- **2026-12-27** — Đợt 47 (Track 1 — nhánh Bài 28-41 của `ngu-phap-giao-tiep.pdf`, agent riêng chạy
  song song với agent làm Bài 15-27 của cùng cuốn). Trích `pdftotext -layout` toàn bộ sách vào
  `/tmp/ngpgt_partB/full_layout.txt` (không đụng repo), xác định đúng trang theo mục lục (Bài 28 "So
  sánh hơn" tr.241 → Bài 41 "Câu điều kiện loại 1" tr.338, thuộc Phần 5 "Tính từ, trạng từ và so
  sánh", Phần 6 "Giới từ", Phần 7 "Liên từ phổ biến và câu điều kiện" — đúng 3 phần cuối sách, hết Bài
  41 là hết sách 41 bài). Đối chiếu từng câu luyện tập với mục "Đáp án và bài mẫu" cuối sách
  (tr.343+, dòng ~13586 của bản trích) trước khi ghi, không câu nào phải tự suy luận đáp án. Theo
  đúng quyết định mục 0.4: chỉ lấy lý thuyết (mục 1-2) và luyện tập trắc nghiệm (mục 3 + luyện tập
  tổng hợp cuối bài), bỏ mục 4 "Nhận diện và sửa lỗi" + mục 5 "Ứng dụng thực tế". Kết quả: **14 bài lý
  thuyết** (`gt_28`–`gt_41`) tại `tasks/dot47/ngpgt_partB_theory.json` và **179 câu luyện tập**
  (`ngpgtB_0001`–`ngpgtB_0179`, `source: "ngpgt"`, `status: "draft"`) tại
  `tasks/dot47/ngpgt_partB_practice.json` (file mới riêng, không đụng 2 file nháp chính Bài 1-14/15-27
  đang được agent khác dùng). `relatedTopic`/`t` khớp đúng 5 chủ đề có sẵn trong `grammar.json` (So
  sánh hơn, So sánh nhất, Giới từ, Từ nối/Liên từ, Câu điều kiện — gộp Bài 33-35 "Giới từ chỉ..." vào
  chung "Giới từ", gộp Bài 36-39 "And/But/Because/So" vào chung "Từ nối/Liên từ", gộp Bài 40-41 "Câu
  điều kiện loại 0/1" vào chung "Câu điều kiện"); 3 bài mới hoàn toàn chưa có chủ đề tương ứng (So
  sánh ngang bằng, Too, Enough/not enough) để `relatedTopic: null`. Đã chạy kiểm tra Python xác nhận
  id duy nhất trong file, chỉ số đáp án hợp lệ (0 ≤ a < độ dài mảng o), đủ 4 lựa chọn mỗi câu, cấu trúc
  JSON lý thuyết đúng schema `schema_grammar_theory.md`, không còn chữ A/B/C/D trong lời giải.

- **2026-12-27** — Đợt 47 (Track 1 — nhánh `English Grammar In Use - Vietnamese.pdf` Unit 11-70, chỉ
  lý thuyết, agent riêng chạy song song với agent làm Unit 1-10 và agent làm Unit 71-136). Trích
  `pdftotext -layout` toàn bộ 340 trang vào `/tmp/egu_part_11_70/full_layout.txt` (không đụng repo),
  xác định đúng trang từng Unit theo header "Unit N." trong bản trích. Soạn lại lý thuyết tiếng Việt
  theo đúng văn phong dự án (không dịch máy phần tiếng Việt lỗi font trong PDF), giữ nguyên câu ví dụ
  tiếng Anh gốc đối chiếu trực tiếp với bản trích. Kết quả: **60 bài lý thuyết mới** (`egu_11`–`egu_70`)
  ghi vào file nháp riêng `tasks/dot47/egu_theory_partB.json` (không đụng `egu_theory_draft.json` của
  agent Unit 1-10 để tránh đụng độ) — phủ các chủ điểm: present perfect (continuous), past
  perfect/continuous, have/have got, used to, các thì tương lai (going to/will/shall/future
  continuous/future perfect), mệnh đề thời gian When/If, modal verbs (can/could/may/might/must/have
  to/should/had better), requests (Can/Could/Would you...?), câu điều kiện (3 loại) và câu ước (wish),
  bị động (passive 1-3, it is said that, have something done), câu tường thuật (reported speech 1-2),
  câu hỏi (question 1-2), trợ động từ, câu hỏi đuôi, các mẫu verb + -ing/to (Unit 52-67), danh từ đếm
  được/không đếm được (Unit 68-70). Đã chạy kiểm tra Python sau mỗi lô và lần cuối cùng: đúng 60 id
  liên tục `egu_11`-`egu_70` không trùng/không thiếu, đủ schema (`rule_table`/`pattern_table` luôn có
  mặt dù giá trị `null`), **25/60 bài** khớp được `relatedTopic` với chủ đề có thật trong
  `grammar.json` (chủ yếu các thì đã có sẵn, "Động từ khuyết thiếu", "Câu điều kiện", "Câu ước", "Câu
  bị động", "Câu gián tiếp", "Từ nối/Liên từ", "Nâng cao · Câu hỏi đuôi"); 35/60 bài để `null` vì chủ
  đề là so sánh 2 thì/mẫu câu/cấu trúc verb pattern mà `grammar.json` chưa có chủ đề tương ứng 1:1 —
  không tự tạo chủ đề giả để khớp. Không sửa file thật, không git commit.

- **2026-12-27** — Đợt 47 (Track 1 — nhánh `Destination B2 Grammar and Vocabulary with Answer key.pdf`,
  phần 2, agent riêng xử lý nốt Unit 5, 9, 13, 17, 21 mà lô trước bỏ qua). Dùng lại cache OCR cũ ở
  `/tmp/destb2_ocr/` (ảnh + text) để đối chiếu lại toàn bộ 4 trang Grammar của 5 Unit này. Phát hiện:
  mô tả "cloze liền mạch, không tách được" của lô trước chỉ đúng với **Unit 9, 13, 17** (mỗi Unit có 1
  đoạn văn cloze với các chỗ trống đều có sẵn 4 lựa chọn A/B/C/D) — đọc kỹ từng câu cho thấy mọi chỗ
  trống đều xác định được đáp án chỉ bằng chính câu văn chứa nó (không cần đọc cả đoạn), nên tách an
  toàn thành câu hỏi độc lập theo đúng tiêu chí được giao, đối chiếu từng câu với Answer Key gốc (đọc
  ảnh trang gốc, không chỉ tin OCR chữ). Unit 13 còn có thêm 1 bài trắc nghiệm độc lập (không phải
  cloze) mà lô trước bỏ sót hoàn toàn. Ngược lại, **Unit 5 và Unit 21 được xác nhận không hề có bài
  trắc nghiệm 4 đáp án nào trong 4 trang Grammar** (đã đọc hết bằng ảnh gốc) — chỉ có tick/sửa câu sai,
  circle 2 lựa chọn, điền từ tự do, viết lại câu — không khớp định dạng trắc nghiệm thi thật nên theo
  đúng quyết định mục 0.4 không có gì để lấy, không phải do rủi ro tách cloze như suy đoán ban đầu.
  Kết quả: **47 câu trắc nghiệm mới** (`db2_0101`–`db2_0147`, `source: "destination_b2"`,
  `status: "draft"`) tại `tasks/dot47/destination_b2_sample_additions_partB.json` (10 câu Unit 9 — câu
  điều kiện hỗn hợp, vào `Nâng cao · Câu điều kiện · Bộ 5`; 22 câu Unit 13 — động từ khuyết thiếu, vào
  `Nâng cao · Động từ khuyết thiếu · Bộ 9` mới; 15 câu Unit 17 — danh động từ/nguyên mẫu, vào
  `Nâng cao · Động từ nguyên mẫu · Bộ 6`), cùng **3 bài lý thuyết mới** (`db2_10`–`db2_12`) tại
  `tasks/dot47/destination_b2_theory_partB.json`. Đã tự kiểm tra Python (id duy nhất, đủ 4 lựa chọn, chỉ
  số đáp án hợp lệ, không còn chữ A/B/C/D làm nhãn trong lời giải). Cả 2 file là **bản nháp**, chưa
  merge vào `public/data/`, chưa git commit. Kết luận: toàn bộ 14 Unit Grammar của sách nay đã được khảo
  sát đầy đủ — 12/14 Unit có câu hỏi (Unit 1,3,7,9,11,13,15,17,19,23,25,27), Unit 5 và 21 xác nhận không
  có nguồn phù hợp, không cần giao lại cho lô sau.

---

- **2026-12-27** — Đợt 47 (Track 1 — nhánh English Grammar In Use Unit 71 trở đi (chỉ lý thuyết), agent
  riêng chạy song song với agent làm Unit 11-70). Tiếp nối agent trước đã làm Unit 1-10
  (`tasks/dot47/egu_theory_draft.json`); agent này soạn xong lý thuyết **Unit 71–95** (25 bài, `egu_71`–
  `egu_95`) vào file nháp mới `tasks/dot47/egu_theory_partC.json`, đúng schema
  `tasks/dot47/schema_grammar_theory.md`. Quy trình: `pdftotext -layout` toàn bộ 340 trang (file xác nhận
  lại đọc tiếng Anh sạch 100%, chỉ phần dịch tiếng Việt lỗi font như ghi nhận trước — không ảnh hưởng vì
  chỉ cần đối chiếu câu ví dụ tiếng Anh, tự viết lại giải thích tiếng Việt theo văn phong dự án), xác định
  vị trí từng Unit bằng mốc `Unit N.` trong bản trích, đọc nguyên văn tiếng Anh của từng Unit trước khi
  viết lại giải thích. Nội dung: Unit 71–77 (Mạo từ a/an/the, tên riêng có/không the), Unit 78–83 (danh từ
  số ít/số nhiều đặc biệt, noun+noun, -'s/of, a friend of mine, đại từ phản thân, there/it), Unit 84–90
  (lượng từ: some/any, no/none, much/many/little/few, all/most/none of, both/neither/either, all/every/
  whole, each/every), Unit 91–95 (5 bài mệnh đề quan hệ: who/that/which, chủ ngữ/tân ngữ, whose/whom/where,
  2 kiểu mệnh đề có/không dấu phẩy, giới từ+whom/which). `relatedTopic` khớp với chủ đề có sẵn trong
  `grammar.json` cho các Unit về Mạo từ (71-77 → "Mạo từ"), Lượng từ (84-90 → "Lượng từ"), Mệnh đề quan hệ
  (91-95 → "Mệnh đề quan hệ"); để `null` cho các Unit 78-83 (không có chủ đề khớp sẵn: danh từ số ít/nhiều,
  noun+noun, sở hữu cách, đại từ phản thân, there/it). Đã chạy kiểm tra Python sau mỗi lô (id duy nhất
  trong file, `relatedTopic` khi khác null phải khớp đúng tên chủ đề thật trong `grammar.json`) — PASS cả
  3 lần kiểm tra (7, 13, 20, 25 bài cộng dồn). Còn lại **Unit 96–136 chưa làm** (41 bài: adjectives/
  adverbs, so/such, enough/too, so sánh, word order, liên từ, mệnh đề thời gian/điều kiện phụ, giới từ
  thời gian/nơi chốn, noun/adj/verb+preposition, phrasal verbs) — để lại cho lô sau hoặc agent khác tiếp
  nối. Không sửa file thật, không git commit.

- **2026-12-27** — Đợt 47 (Track 1 — nhánh `Destination B2 Grammar and Vocabulary with Answer key.pdf`,
  agent riêng, chạy song song với 2 agent khác xử lý `ngu-phap-giao-tiep.pdf` và
  `English Grammar In Use - Vietnamese.pdf`). Sách này 258 trang ảnh quét (Creator ScanKromsator),
  bắt buộc OCR: dùng `pdftoppm -r 300 -png` + `tesseract --psm 6` qua từng trang cần, lưu trung gian ở
  `/tmp/destb2_ocr/` (không đụng repo). Khảo sát mục lục (tr.6-7, PDF idx 8-9) xác nhận sách có 28 Unit
  (14 Unit Grammar xen kẽ 14 Unit Vocabulary) + 2 Progress Test, và phát hiện offset cố định giữa số
  trang in và chỉ số trang PDF là +2 trong suốt phần nội dung chính. Mỗi Unit Grammar có đúng 1 bài tập
  dạng trắc nghiệm 4 đáp án "Choose/Circle the correct answer" (khớp định dạng đề thi thật) nằm xen giữa
  các bài tập khác (rewrite câu, điền từ, nối câu — các dạng này **không đưa vào app** theo đúng quyết
  định mục 0.4 của task chung). Đã OCR và đối chiếu **Answer Key ở cuối sách** (bắt đầu PDF idx 231,
  in "ANSWER KEY" tr.229) cho toàn bộ 9/14 Unit Grammar có bài trắc nghiệm dạng câu độc lập (Unit 1, 3,
  7 — 2 bài, 11, 15, 19, 23, 25, 27); **bỏ qua Unit 5, 9, 13(phần H), 17** vì bài trắc nghiệm của các
  Unit này nằm trong một đoạn văn cloze liền mạch (nhiều chỗ trống trong cùng 1 đoạn), không tách được
  thành câu hỏi độc lập mà không diễn giải lại ngữ cảnh — để tránh rủi ro sai lệch, không làm các Unit
  này ở lô này. Mọi câu đã chọn đều được đối chiếu đáp án gốc bằng cách đọc trực tiếp ảnh chụp trang
  Answer Key (không chỉ tin OCR chữ), xác minh lại từng câu bằng suy luận ngữ pháp trước khi ghi nhận —
  không có câu nào tự suy đoán đáp án ngoài Answer Key gốc. Kết quả: **100 câu trắc nghiệm mới**
  (`db2_0001`–`db2_0100`, `source: "destination_b2"`, `status: "draft"`) tại
  `tasks/dot47/destination_b2_sample_additions.json`, chia vào 9 chủ đề "Nâng cao" (gồm cả gộp vào các
  nhóm Bộ đã có: Mạo từ · Bộ 4, Lượng từ · Bộ 6, Mệnh đề quan hệ · Bộ 4, Đảo ngữ · Bộ 4, Câu ước; và các
  chủ đề mới: Thì động từ hỗn hợp nhiều thì, So/such/enough/too, Thể sai khiến, Cấu trúc câu hỏi) — đã
  tự kiểm tra Python (id duy nhất, 0≤a<len(o), len(o)==4, không còn chữ A/B/C/D trong lời giải). Đồng
  thời soạn **9 bài lý thuyết tóm tắt** (`db2_01`–`db2_09`) tại
  `tasks/dot47/destination_b2_theory_draft.json` đúng schema `schema_grammar_theory.md`, tương ứng 9
  Unit trên (nội dung quy tắc ngữ pháp chuẩn, không chép nguyên văn bảng trình bày của sách, chỉ tổng
  hợp lại quy tắc khớp với các câu luyện tập đã chọn). Cả 2 file đều là **bản nháp**, chưa merge vào
  `public/data/`. Chưa xử lý Unit 5, 9, 13(H), 17 (cloze) và 5 Unit Grammar còn lại không có trong 14
  Unit kể trên do nhầm — thực ra sách chỉ có 14 Unit Grammar (1,3,5,7,9,11,13,15,17,19,21,23,25,27);
  **Unit 21 (Reported speech) chưa làm** vì không tìm thấy bài "Choose the correct answer" dạng câu độc
  lập ở các trang theo đúng vị trí dự kiến trong thời gian cho phép — để lại cho lô sau nếu cần tiếp
  tục. Cũng chưa khai thác phần lý thuyết/trình bày quy tắc đầy đủ 2 trang đầu mỗi Unit (mới tóm tắt chứ
  chưa dịch hết ví dụ gốc) và chưa động tới 14 Unit Vocabulary của sách (ngoài phạm vi nhiệm vụ — task
  chỉ yêu cầu phần Grammar).

---

- **2026-12-27** — Đợt 47 (Track 1 — nhánh `English Grammar In Use - Vietnamese.pdf`, Claude Code,
  chạy song song với 2 agent khác xử lý `ngu-phap-giao-tiep.pdf` và `Destination B2...pdf`). Kiểm tra
  lại `pdfinfo`/`pdftotext` theo đúng lưu ý: `pdfinfo` báo lỗi "Syntax Error: Can't get Fields array"
  (vô hại, không chặn trích xuất) và `pdftotext -layout` cho toàn bộ 340 trang **đọc được tiếng Anh
  sạch 100%**, chỉ phần dịch tiếng Việt chèn song song bị lỗi font (đúng như đã ghi nhận trước đó) —
  không cần OCR vì phần tiếng Anh (câu ví dụ, tiêu đề Unit) mới là phần cần dùng, đúng lưu ý "không
  cần dịch nghĩa tiếng Việt từ sách này". **Phát hiện quan trọng cần báo chủ dự án**: quét toàn bộ 340
  trang (21.216 dòng text, 148 "Unit" header) xác nhận **file PDF này chỉ chứa phần lý thuyết/giải
  thích (mục A/B/C/D của mỗi Unit kiểu Murphy's Grammar in Use) — hoàn toàn không có phần bài tập
  (Exercises) lẫn Answer key** (grep không ra kết quả nào cho cấu trúc đánh số bài tập "1.1/1.2", chỗ
  trống "_____", hay mục "Exercises"/"Answer key" ở bất kỳ đâu kể cả cuối sách). Vì vậy **không thể
  soạn câu luyện tập trắc nghiệm nguồn `egu` mà không bịa đáp án** — theo đúng quy tắc CLAUDE.md
  "không tự bịa đáp án", `tasks/dot47/egu_sample_additions.json` để trống (`[]`) thay vì tự chế câu
  hỏi, khác với kế hoạch ban đầu ở mục 3 Phần B của task chính. Đã soạn xong phần lý thuyết **10 Unit
  đầu** (Unit 1–10: Present Continuous, Present Simple, Present Continuous & Simple (1)(2), Past
  Simple, Past Continuous, Present Perfect (1)(2), Present Perfect Continuous, Present Perfect
  Continuous & Simple) vào `tasks/dot47/egu_theory_draft.json` (`egu_01`–`egu_10`, đúng schema
  `schema_grammar_theory.md`), `relatedTopic` khớp 6/10 bài với chủ đề có sẵn trong `grammar.json`
  ("Thì hiện tại tiếp diễn", "Thì hiện tại đơn", "Thì quá khứ đơn", "Thì quá khứ tiếp diễn", "Thì hiện
  tại hoàn thành" ×2), 4/10 bài để `null` (Unit 3, 4 là bài so sánh/động từ không dùng tiếp diễn,
  không map 1:1 vào 1 chủ đề thì; Unit 9, 10 về "hiện tại hoàn thành tiếp diễn" — app chưa có chủ đề
  thì này). Nội dung lý thuyết tự viết lại bằng tiếng Việt theo đúng văn phong dự án, ví dụ tiếng Anh
  lấy nguyên văn từ sách (đối chiếu trực tiếp bản trích `-layout`, không bịa). Đã chạy kiểm tra Python
  xác nhận id duy nhất (`egu_01`–`egu_10`) và `relatedTopic` (khi khác null) khớp đúng tên chủ đề có
  thật trong `grammar.json` — PASS. Còn 126 Unit lý thuyết chưa làm (Unit 11–136); phần bài tập nguồn
  `egu` coi như không khả thi với nguồn PDF này trừ khi chủ dự án cung cấp thêm bản có kèm exercises.

- **2026-12-27** — Đợt 47 (Track 1 lô 5, Claude Code, chạy song song với 2 agent khác xử lý
  `Destination B2`/`English Grammar in Use`). Tiếp nối từ Bài 11 "Some/any" đã có, thêm xong Bài 12
  "Much/many", Bài 13 "A few/a little", Bài 14 "A lot of" vào `grammar_theory_sample.json` +
  `grammar_sample_additions.json`. Cộng dồn: 14/41 bài (`gt_01`–`gt_14`), 197 câu luyện tập
  (`ngpgt_0001`–`ngpgt_0197`). Mọi đáp án đối chiếu với mục "Đáp án và bài mẫu" cuối sách
  (`pdftotext -layout` toàn bộ sách), kiểm tra Python id-duy-nhất + chỉ-số-hợp-lệ PASS. 3 chủ đề mới
  hoàn toàn, chưa có trong `grammar.json`. Còn 27 bài của `ngu-phap-giao-tiep.pdf`, chưa bắt đầu OCR
  `Destination B2` và `English Grammar In Use`.

- **2026-12-27** — Đợt 47 (Track 1 lô 4, Claude Code). Thêm Bài 10 "There is/There are" (3 cách
  dùng, 18 câu luyện tập) vào `grammar_theory_sample.json` + `grammar_sample_additions.json`. Cộng
  dồn: 10/41 bài (`gt_01`–`gt_10`), 139 câu luyện tập (`ngpgt_0001`–`ngpgt_0139`) — tròn ¼ cuốn
  `ngu-phap-giao-tiep.pdf`. Mọi đáp án tiếp tục đối chiếu với mục "Đáp án và bài mẫu", kiểm tra
  Python id-duy-nhất + chỉ-số-hợp-lệ PASS. Còn 31 bài của `ngu-phap-giao-tiep.pdf`, chưa bắt đầu OCR
  `Destination B2` và `English Grammar In Use`.

- **2026-12-27** — Đợt 47 (Track 1 lô 3, Claude Code). Thêm Bài 3 "Tính từ sở hữu", Bài 4 "To be",
  Bài 5 "This/that/these/those", Bài 6 "Danh từ số ít", Bài 7 "Danh từ số nhiều", Bài 8 "Danh từ không
  đếm được", Bài 9 "Have/has · Have got/has got" vào `grammar_theory_sample.json` +
  `grammar_sample_additions.json`. Cộng dồn: 9/41 bài (`gt_01`–`gt_09`), 121 câu luyện tập
  (`ngpgt_0001`–`ngpgt_0121`), mọi đáp án đối chiếu với mục "Đáp án và bài mẫu" ở cuối sách (dùng
  `pdftotext -layout` toàn bộ sách, tra theo tên bài), kiểm tra Python id-duy-nhất + chỉ-số-hợp-lệ
  PASS sau mỗi lô. Còn 32 bài của `ngu-phap-giao-tiep.pdf`, chưa bắt đầu OCR `Destination B2` và
  `English Grammar In Use`.

- **2026-12-27** — Đợt 47 (Track 1 lô 2, Claude Code). Thêm Bài 2 "Đại từ tân ngữ" (2 cách dùng, 11
  câu luyện tập) vào `tasks/dot47/grammar_theory_sample.json` + `grammar_sample_additions.json`. Phát
  hiện kỹ thuật quan trọng khi đối chiếu kỹ hơn: `pdftotext` mặc định xáo trộn thứ tự đáp án trắc
  nghiệm trình bày dạng bảng/cột trong sách — chuyển hẳn sang dùng `pdftotext -layout` cho mọi lần
  trích xuất tiếp theo để không gán nhầm đáp án; đã soát lại Bài 1 bằng `-layout`, xác nhận đúng
  100% so với bản gửi trước, không phải sửa gì.

- **2026-12-27** — Đợt 47 (QC Track 2, Claude Code). Codex báo code xong phần giao diện/điều hướng
  (mục "Phần C" + màn "Kiến thức"). Claude Code rà lại độc lập, không chỉ tin báo cáo: đọc diff từng
  file (`Navigation.tsx`, `App.tsx`, `GrammarTheory.tsx`, `vstep/App.tsx`, `check_data.py`...), tự chạy
  `tsc`+`build`+`check_data`(8034 id, chưa đổi vì `grammar_theory.json` thật chưa có)+`test:regression`
  (5/5)+`test:vstep`(3/3) — tất cả PASS. Để chắc hơn báo cáo thuần đọc code, tự dựng `vite preview` +
  chụp bằng Chrome headless ở đúng khổ điện thoại 430×932 cho cả `/` và `/vstep/` — phát hiện **lỗi
  thật chưa ai báo**: header mới (logo + 4 tab + dropdown hệ thi + Aa/theme) tràn ngang ở khổ này, chữ
  "CEFR Level"/"Bậc" và nút sáng/tối bị cắt mất, lặp lại giống hệt ở cả 2 trang (đúng nghĩa "cân bằng"
  nhưng cân bằng luôn cả lỗi). Cũng phát hiện `GrammarTheory.tsx` import thẳng file nháp
  `tasks/dot47/grammar_theory_sample.json` làm fallback — rủi ro vỡ build nếu thư mục `tasks/` bị dọn
  sau này. Ghi cả 2 phát hiện vào `tasks/dot47-...md` (mục "QC Track 2"), chưa cho merge/deploy, chờ
  Codex sửa. Track 1 (nội dung) tiếp tục song song.

- **2026-12-26** — Đợt 47 (BA, mở task mới theo yêu cầu "tổng hợp lại những cuốn sách này và update
  website"). Chủ dự án gửi 3 PDF (`ngu-phap-giao-tiep.pdf`, `English Grammar In Use - Vietnamese.pdf`,
  `Destination B2 Grammar and Vocabulary with Answer key.pdf`) vào `Source de thi/`, yêu cầu tổng hợp
  bài tập ghép vào nội dung sẵn có, chia cho cả Aptis/VSTEP, và thiết kế thêm mục lý thuyết ngữ pháp
  cơ bản. Claude Code khảo sát: `ngu-phap-giao-tiep.pdf` text sạch (41 bài A1-A2, cấu trúc quy tắc+ví
  dụ+luyện tập rất hợp làm phần lý thuyết mới); `English Grammar In Use - Vietnamese.pdf` lỗi font PDF
  (cần OCR/remap); `Destination B2...` chỉ có ảnh quét (cần OCR toàn bộ 258 trang). VSTEP hiện không
  có mục Ngữ pháp nào. Chủ dự án yêu cầu chia việc để cả Claude Code và Codex cùng làm (task nặng) —
  viết spec `tasks/dot47-...md` chia 2 track: Claude Code lo trích xuất/OCR/soạn nội dung (không đụng
  `src/`), Codex lo UI/route/kiểu câu hỏi mới, đồng bộ qua schema `grammar_theory.json` Claude Code
  chốt trước. Còn 4 câu hỏi cần chủ dự án quyết định trước khi bắt tay code (xem mục 4 file task).

- **2026-12-22** — Đợt 45 (bổ sung, Claude Code trực tiếp theo yêu cầu "xóa giúp tôi"). Chủ dự án chỉ ra
  2 chỗ hiển thị thông tin "nguồn đề" (thực tế/tự soạn) gây rối, kèm 2 ảnh chụp cụ thể. Hỏi lại phạm vi
  qua `AskUserQuestion`, chủ dự án xác nhận: (1) thẻ chi tiết "Thi thử" — chỉ xóa câu giải thích kỹ thuật
  "Theo nguồn hiện có: X mục thực tế (Y%)..." (giữ dòng tiêu đề tỷ lệ + thanh trượt ở "Thi thử trộn"; khi
  thiếu dữ liệu vẫn hiện 1 câu cảnh báo đơn giản "Kho đề hiện chưa đủ, thiếu N mục"); (2) màn "Luyện trộn"
  (luyện trộn theo chủ đề Kỹ năng) — xóa hẳn cả mục "Nguồn đề"/"Tỉ lệ mong muốn" (kể cả thanh trượt), chỉ
  giữ "Số câu" + nút bắt đầu. Đã sửa `App.tsx`, bỏ luôn biến `real`/`bothSources` không dùng nữa. `tsc`+
  `build`+`check_data`(8034 id)+`test:regression`(5/5) PASS. Dựng Chrome headless kiểm trực tiếp: thẻ
  "Thi thử rút gọn" hết câu kỹ thuật, màn "Luyện trộn" (Ngữ pháp) chỉ còn Số câu + nút, bấm "Bắt đầu · 10
  câu" chạy đúng 10 câu không lỗi console. Đã `git push` `main`, GitHub Actions deploy.

- **2026-12-22** — Đợt 45 (QC xong, deploy). Codex triển khai FIX-A (nhãn "Core" xám thay ô trống ở
  dòng Ngữ pháp/Từ vựng, kèm câu giải thích) và FIX-B (panel "cách tính điểm" có thêm bảng mốc điểm
  4 kỹ năng × 5 bậc, dựng trực tiếp từ `CUT`/`LV`). Claude Code (BA/QC) rà lại độc lập: đọc diff xác
  nhận không đụng `lvl()`/`rank()`/`total()`, ghi chú Core chỉ hiện 1 lần (không lặp khi có cả g và v).
  Tự dựng Chrome headless, tiêm lịch sử giả lập **y hệt số liệu trong ảnh chủ dự án gửi** (Ngữ pháp
  10/50, Từ vựng 22/50, Đọc 19/50 A2, Nghe 18/50 A2, Viết 28/50 B1) — xác nhận đúng: nhãn "Core" + giải
  thích hiện đúng chỗ ô từng bị trống, 3 dòng kia vẫn giữ nguyên bậc A2/B1. Kiểm thêm bảng mốc điểm ở cả
  2 theme sáng/tối — đọc rõ, đúng số liệu PDF. `tsc`+`build`+`check_data`(8034 id)+`test:regression`(5/5)
  PASS. Đã `git push` `main`, GitHub Actions deploy.

- **2026-12-22** — Đợt 45 (mở task). Chủ dự án gửi ảnh "CEFR Level" + tài liệu
  `Tong_hop_cach_tinh_diem_APTIS.pdf`, phản ánh 2 việc: (1) panel "cách tính điểm" nên hiện dạng bảng/hình
  thay vì đoạn văn dày đặc; (2) sau thi thử, Ngữ pháp+Từ vựng (Core) không hiện bậc CEFR, nghi là thiếu
  xếp hạng. Claude Code (BA/QC) đọc PDF + đối chiếu `scoring.ts`/`ResultView.tsx`: xác nhận (2) không phải
  lỗi — PDF ghi rõ "Ngữ pháp & Từ vựng chỉ có điểm, không có bậc CEFR riêng" theo đúng quy chế Aptis, và
  mảng `CUT` trong code (mốc điểm Nghe/Đọc/Viết/Nói) khớp chính xác bảng mốc điểm chính thức trong PDF —
  không hề tự chế số. Quyết định không thêm bậc giả cho Core (sai quy chế thật), chỉ bổ sung UI: ghi chú
  rõ ràng tại dòng điểm Core + đổi panel giải thích sang bảng mốc điểm lấy trực tiếp từ `CUT`. Viết task
  [dot45-bang-tinh-diem-va-ghi-chu-core-khong-co-bac.md](dot45-bang-tinh-diem-va-ghi-chu-core-khong-co-bac.md),
  giao Codex, chưa code/chưa push.

- **2026-12-22** — Đợt 45 (bổ sung, ảnh thật). Chủ dự án gửi ảnh chụp màn kết quả "Rút gọn" thật, chỉ
  rõ hơn: điểm Ngữ pháp/Từ vựng **đã hiện đủ số** ("Đúng 5/25 · 10/50"), không hề thiếu như lo ngại ban
  đầu — thứ thiếu chỉ là ô nhãn bậc màu vàng bên phải (chỗ Đọc/Nghe/Viết có "A2"/"B1" thì Ngữ pháp/Từ
  vựng bị bỏ trống trơn), và đề nghị thêm làm rõ cách Core ảnh hưởng xếp hạng chung ngay tại chỗ đó.
  Cập nhật FIX-A trong task: thay vì chỉ thêm 1 dòng ghi chú chung, giờ yêu cầu Codex thay ô trống bằng
  nhãn "Core" (màu trung tính, không vàng như A0-C để tránh hiểu lầm là 1 bậc CEFR) kèm giải thích ngắn
  ngay tại đó. Đã cập nhật task, chưa code/chưa push.

- **2026-12-21** — Đợt 33 (giai đoạn 1, Nghe). Sửa triệt để lỗi tô sáng transcript theo từng từ:
  root-cause 2 lỗi tokenize riêng của edge-tts (dấu gạch ngang đứng 1 mình không sinh WordBoundary;
  1 mốc có thể gộp nhiều từ hiển thị như tên riêng "Main Street"). Viết lại `alignWordsToLines`
  (`src/audio.ts`) + render transcript (`QuestionBody.tsx`); kiểm bằng script Node chạy đúng logic
  TS trên toàn bộ dữ liệu thật: 390/391 bài khớp hoàn hảo (1 bài `l1_0262` là lỗi nội dung gốc có
  nhãn người nói lẫn vào script Part 1 độc thoại — phát hiện thêm 17 bài khác có cùng kiểu nhãn,
  chưa gây lỗi mốc, cần hỏi lại chủ dự án). Sinh thêm bộ audio "Chậm" THẬT (`RATE_SLOW="-35%"` trong
  `tools/gen_audio.py`, không còn tua `playbackRate`) cho toàn bộ 391 bài + mốc từ riêng — chạy nền
  ~15 phút, xác nhận xong đủ 391/391 bằng đếm file, kiểm lại alignment cho cả bộ Chậm cũng
  390/391 khớp. Thêm field `script_vi`/`sp_vi`/`d_vi` (rỗng, chờ agent nền dịch) + nút "Dịch" trong
  Transcript (chỉ hiện khi bài có đủ bản dịch khớp số câu). Test CDP thật: bài "What is not
  original?" tô sáng đủ 54/54 từ (trước đây rơi về chữ thường do đúng lỗi dấu gạch ngang), chuyển
  "Chậm · rõ hơn" không lỗi, vẫn tô sáng đúng. check:data (6001 id, không đổi) + build PASS. Đang
  chạy nền song song: agent tách 2 nhóm Nâng cao catch-all (`Cấu trúc tổng hợp`/`Thì động từ tổng
  hợp`, ~560 câu) vào 47 thẻ có sẵn, và agent dịch tay 391 bài Nghe sang tiếng Việt — cả 2 chưa có
  kết quả. Việc chuẩn hoá giải thích 3822 câu Ngữ pháp và tách 4 nút Viết (đọc `Writing.docx` phát
  hiện là 1 đặc tả data-model lớn hơn nhiều so với đổi 4 nút, cần hỏi lại phạm vi) chưa bắt đầu.
  Chi tiết: [dot33-giai-thich-chuan-nghe-dich-viet-4-nut.md](dot33-giai-thich-chuan-nghe-dich-viet-4-nut.md).

- **2026-12-21** — Đợt 31, PM giao riêng cho Codex làm mới giao diện và tối ưu luồng học. Đã sửa lưu nháp, tiếp tục từ vựng, tính điểm Đọc phần 2 khi bỏ trống và chuyển phần tự động. Kiểm tra nội bộ trên Chrome và WebKit, build và kiểm tra 6.000 ID đạt. Chờ BA/QC duyệt, chưa phát hành. [Ghi chú bàn giao](dot31-lam-moi-ui-luong-hoc.md).

- **2026-12-11** — Task 10: chủ dự án gửi 9 ảnh chụp, yêu cầu 7 thay đổi giao diện. (1) Đọc Part 2:
  thay nút ↑↓ bằng kiểu "chạm để xếp" (ô trống + khu câu nguồn xáo trộn), thêm field `placed` cho
  RunItem, `grade()` ưu tiên đọc `placed` fallback `ord` (không ảnh hưởng lịch sử cũ). (2) Viết Part
  1/3: sửa lỗi câu hỏi hiện lặp 2 lần (đề chung + nhãn ô trả lời) — lọc trùng theo đúng văn bản. (3)
  Thêm ô nhập điểm AI (0-50) ngay dưới mỗi bài Viết/Nói thật (không áp dụng Thư viện Club). (4) Xoá
  hẳn trang "Chấm Viết và Nói" riêng (step 'ai' của RunState/ResultView) vì điểm giờ nhập ngay lúc
  làm bài; điểm kỹ năng w/s tính trung bình các điểm đã nhập trong phiên. (5) Khoá nút Tiếp
  theo/Nộp bài ở bài Viết/Nói thật tới khi nhập điểm AI. (6) Thêm đồng hồ đếm tổng thời lượng cả bài
  thi thử bên cạnh đồng hồ từng phần (2 ô). (7) Thay danh sách dài "Xem lại và giải thích" (liệt kê
  mọi câu) bằng 1 nút "Xem lại N câu sai" mở ô duyệt từng câu sai có Câu trước/Câu tiếp. (8) Thêm nút
  giải thích ngắn cách tính điểm Aptis ở tab Kết quả. Test bằng Chrome headless/CDP tự viết: chạm xếp
  câu đúng/sai đều hoạt động, nút Nộp bài khoá/mở đúng theo điểm AI, 2 đồng hồ cùng hiện — 0 lỗi
  console. `tsc -b` + `npm run build` + `check_data.py` đều PASS (không đổi dữ liệu, chỉ đổi UI/logic).
- **2026-12-11** — Task 9: nguồn mới `Writing.docx`. Rà soát trùng với 16 đề cũ bằng so khớp fuzzy —
  kết luận **không trùng** (chỉ trùng tên chủ đề "club" theo quy ước APTIS, câu hỏi khác nhau), không
  xoá/thay đề cũ nào. Parse 1936 dòng docx (2 định dạng khác nhau ở Part 2) thành "Thư viện Club" mới
  (`wc1`-`wc4`, 169 mục: 35+47+37+50), gắn vào kiến trúc Part/Topic/Session có sẵn, component mới
  `WritingClubPractice.tsx`. Giữ trống đúng 4 khoảng thiếu nguồn gốc (Walking V2, Art Club-Miguel, Food
  Club V2 "ảnh nguồn", Language Club V2) — không bịa. Nhân lúc rà soát cuối phát hiện và sửa lỗi tiềm ẩn
  từ trước: `pend` (bước chấm AI) tính sai gồm cả `s5`/`wc1`-`wc4` (không có field `x[]`) → sẽ crash màn
  kết quả nếu người dùng hoàn thành; sửa bằng cách chỉ nhận PartCode có trong `exams_writing_speaking.json`
  (xuất `PART_FILE`). Test bằng Chrome headless + CDP tự viết (không có Playwright/screenshot tool):
  click qua đủ 4 part mới, xác nhận UI đúng, 0 lỗi console; test riêng nút "Nộp bài" ở `wc4` xác nhận
  không còn crash. `check_data.py` (wc1=35/wc2=47/wc3=37/wc4=50) + `tsc -b` + `npm run build` đều PASS.
- **2026-12-11** — Dev (Codex): triển khai task 6. SW cache-first cho asset có hash, SWR cho JSON, HTML timeout 1,5 giây; sửa lỗi trang trắng offline do module script có `Vary: Origin`; font tải không chặn render; số chủ đề lấy từ metadata sinh tự động. Audio hiện 332/332 file mono 24 kHz, 65 MB sau khi task 7 bổ sung dữ liệu song song. Build, kiểm tra dữ liệu, kiểm tra browser offline/SWR/timeout và ASR A/B 5 phần đạt; chờ QC nghe trên iPhone thật.
- **2026-12-10** — BA: nhận góp ý kỹ thuật chi tiết từ chủ dự án về hiệu năng (4 điểm: SW network-first
  toàn bộ, font chặn render, tải hết JSON 1 kỹ năng khi chỉ cần đếm số lượng, audio 96kbps/44.1kHz quá
  nặng). Tự xác minh lại từng điểm trong code trước khi ghi spec (không chép nguyên văn không kiểm
  chứng) — cả 4 điểm đều đúng thực tế, có số đo cụ thể (JSON mỗi kỹ năng 105-332 KB, audio 178 MB tổng,
  l2_0024.m4a 2.67 MB/87kbps thực đo). Ghi vào `dot6-toi-uu-hieu-nang-tai-trang.md`, nối tiếp task 5,
  giao Dev (Codex).
- **2026-12-10** — QC: đối chiếu code Dev (Codex) với task 3/4/5 trước khi deploy. Task 4: PASS, viền
  thêm cho `.btn.alt` đúng hướng, không tác dụng phụ ở 5 chỗ dùng class này. Task 5: đã áp dụng đúng 2
  biện pháp phòng ngừa đã ghi, chưa kết luận lỗi gốc (vẫn chờ chủ dự án xác nhận bước chậm). Task 3: đúng
  phạm vi cho phép (không có `sampleB1` giả nào trong data), có thêm 1 thay đổi UX ngoài spec (xem từng
  câu qua tab thay vì hiện cùng lúc 3 câu) — đã báo chủ dự án để xác nhận. `check_data.py` + `npm run
  build` đều pass. Đã commit (`c269140`) và deploy lên `pake-dc.github.io/english-everyday-loop`.
- **2026-12-10** — Dev (Codex): xử lý task 3 phần có thể làm khi chưa có nguồn B1: hỗ trợ `sampleB1` tùy chọn, UI chuyển B1/B2 có điều kiện, chọn từng câu và tự đọc audio khi chuyển câu. Kiểm tra local các luồng audio và UI bằng dữ liệu thử; không thêm mẫu B1 giả. Task 3 còn chờ nguồn B1 và đặc tả riêng cho A2(c).
- **2026-12-10** — Dev (Codex): sửa task 4 bằng viền cho `.btn.alt`; kiểm tra local ở chế độ sáng/tối. Chuyển task sang QC.
- **2026-12-10** — Dev (Codex): áp dụng hai biện pháp phòng ngừa của task 5: không cache audio/byte-range trong service worker, preconnect Google Fonts. Vẫn chờ người dùng xác định bước tải chậm. `npm run build` và `python3 tools/check_data.py` đạt.
- **2026-12-10** — Đổi quy ước: chuyển `dot3`–`dot5` từ thư mục con sang file `.md` phẳng trong
  `tasks/` (giữ nguyên `dot1`, `dot2` dạng thư mục cũ để không vỡ link); tạo file `HISTORY.md` này theo
  yêu cầu chủ dự án để tách log hoạt động ra khỏi nội dung spec/bug từng task.
- **2026-12-10** — QC: kiểm tra web thật bằng `curl` sau khi nghe báo "web load rất chậm". Kết quả: lần
  đo đầu chậm (JS 268 KB ~17s) do `x-cache: MISS` ở CDN GitHub Pages (Fastly), đo lại ngay sau đó chỉ
  ~0.26s — chưa thấy lỗi hệ thống rõ ràng trong code. Ghi vào `dot5-hieu-nang-tai-trang.md`, đang chờ
  chủ dự án xác nhận cụ thể "chậm" ở bước nào (mở link lần đầu / chuyển màn hình / bấm nghe audio).
- **2026-12-10** — QC: phát hiện lỗi nút "Kiểm tra đáp án" (`class btn.alt`) chữ xanh nhạt trên nền
  xanh rất nhạt, nhìn chìm — từ ảnh chủ dự án gửi (`Ảnh màn hình 2026-12-10 lúc 21.59.10.png`, màn Nghe
  Part 4). Ghi vào `dot4-qc-nut-kiem-tra-dap-an-mo.md`, giao Dev (Codex), chưa fix.
- **2026-12-10** — BA: đối chiếu màn làm câu Speaking Part 2 với ảnh web tham khảo
  (`Source de thi/speaking - mo ta bay to y kien/Ảnh màn hình 2026-12-10 lúc 14.02.53.png`). Phát hiện
  app chỉ có 1 bản câu trả lời mẫu, tham khảo có 2 bản (B1/B2 trở lên); cũng thiếu 6 tính năng khác
  (dropdown phiên bản, đếm lượt luyện, lưu bài, tra từ, tự đọc câu hỏi, ghi âm thử). Xem toàn bộ 60 ảnh
  trong thư mục nguồn — xác nhận ~58 ảnh chỉ là ảnh chủ đề (stock photo) dùng làm hình đề, không có nội
  dung bản B1. Ghi spec vào `dot3-speaking-p2-ban-mau-2-cap.md`, chưa có nguồn nội dung B1 nên chưa giao
  Dev code phần đó — cần chủ dự án cung cấp.
- **2026-12-10** — Đối chiếu tên các phần (`r2`, `l1`-`l4`, `v1`, `w1`-`w4`, `s2`-`s4`) với tên đầu mục
  thật của aptistrainer.net (17 ảnh chụp màn hình chủ dự án gửi, thư mục `layout tham khao/`) — đổi tên
  13 phần cho khớp (chi tiết xem lịch sử commit `git log --oneline -- src/data.ts`, không lặp lại ở đây
  vì đã code trực tiếp từ phiên trước khi áp dụng quy ước BA/QC-only này).
- **2026-12-10** — Chủ dự án yêu cầu: từ nay Claude Code chỉ giữ vai trò BA/QC (tìm vấn đề, viết spec,
  báo lỗi), không tự sửa code trực tiếp nữa — dev do Codex đảm nhiệm. Áp dụng từ task `dot3` trở đi.
- **2026-12-11** — Task 7 (tiếp): phát hiện 146/283 câu Listening Part 1 chưa từng có script audio
  (nút nghe bị disable) → soạn script cho cả 146 câu (giữ đúng đáp án cũ). Sửa `gen_audio.py` để Part
  1/Part 4/Speaking P2 xen kẽ giọng nữ/nam theo index thay vì luôn 1 giọng nữ. Xoá sạch audio cũ (332
  file), tạo lại toàn bộ (478 file, 69MB). QC toàn bộ grammar/reading/vocab: không thiếu đáp án/giải
  thích. Phát hiện `listening_extra.json` là file nháp không dùng tới trong `src/`, thiếu tư liệu để
  tự soạn — để nguyên, báo lại chủ dự án.
- **2026-12-11** — Task 8: chủ dự án yêu cầu màn hình làm bài Nói/Viết gộp thành 1 khung hình để chụp
  gửi AI chat chấm điểm. Gộp đề + ảnh + ô trả lời (Viết) hoặc đề + ảnh (Nói) + dòng hướng dẫn AI vào
  1 `<div className="card">` trong `QuestionBody.tsx`, nêu rõ tên Part + thang điểm 0–50 ngay trong
  khung. Đồng hồ luyện nhịp nói để riêng (không cần trong ảnh chụp). tsc+build PASS, chưa test trực
  quan trên thiết bị thật.
- **2026-12-12** — Task 11: 8 điểm từ ảnh chụp người dùng gửi. (1) Thêm Đọc Part 4 từ
  `Reading - van ban dai.docx` (49/51 đề dùng được, 2 đề thiếu nguyên văn nguồn tự ghi chú nên bỏ
  qua, không bịa) — phát hiện bug nghiêm trọng khi test bằng Chrome headless: bước quy đổi JSON
  cuối làm toàn bộ 49 đề có đáp án sai thành số 0 hết, đã viết lại và xác nhận lại trước khi báo
  xong. (2) Gọn khung đề Viết/Nói (`.examcard`) cho vừa 1 ảnh chụp. (3)(4) Viết lại ô vàng gợi ý
  thành prompt gửi thẳng AI (định dạng trả điểm "Điểm: XX/50"). (5) Thêm lại ô nhập điểm AI ngay
  trong "Kết quả" cho kỹ năng Viết/Nói còn thiếu điểm (`pend`) — bù lại chỗ Đợt 10 đã bỏ trang
  riêng. (6) Đọc/Viết âm thầm +2 phút vào deadline thật, đồng hồ hiển thị không đổi. (7) Sửa
  `.timer` thiếu `color` khiến đồng hồ tổng trắng-trên-trắng không đọc được. (8) Thêm popup hướng
  dẫn gửi ảnh cho ChatGPT/Claude/Gemini. tsc+build+check_data PASS (1608 id, r4=49), test chức
  năng bằng Chrome headless (CDP tự dựng, không có Playwright trong môi trường này) PASS toàn bộ.
- **2026-12-12** — Task 12: người dùng dùng thêm iPad Air 4, giao diện cố định 430px (khổ iPhone)
  bị trống nhiều 2 bên trên màn rộng. Thêm `@media (min-width: 620px)` nới `#app` lên 680px, chỉ
  áp dụng từ khổ tablet trở lên, không đổi gì ở khổ điện thoại. Xác nhận bằng ảnh chụp thật qua
  Chrome headless (`Emulation.setDeviceMetricsOverride`) ở cả khổ iPhone 15 Pro Max (không đổi) và
  iPad Air 4 portrait (cột nội dung rộng hơn, đọc đoạn văn Đọc Part 4 vẫn thoải mái).
- **2026-12-12** — Task 13: người dùng báo "Ngữ pháp xong nhảy thẳng qua Nghe, mất phần Đọc" +
  điểm đề Nhanh/Vừa/Dài chấm /200 không hợp lý + muốn bỏ ô nhập text ở đề Viết thật. Soát code +
  test Chrome headless xác nhận KHÔNG có lỗi skip phần (thứ tự g→r→l→w→s luôn đúng) — nghi vấn
  đề "Nhanh" chỉ có 1 câu Đọc nên dễ lướt qua nhanh khi bấm liên tục qua hộp thoại xác nhận. Thêm
  `mockId` xuyên suốt để phân biệt "Thi thử" đầy đủ với 3 đề luyện ngắn: đề ngắn không còn hiện
  CEFR/thang A0-C/quy đổi 0-50-200 giả (dễ sai lệch với mẫu 1-2 câu), thay bằng số câu đúng thật;
  "Thi thử" đầy đủ giữ nguyên không đổi (xác nhận bằng Chrome headless). Bỏ ô nhập text/textarea ở
  đề Viết thật (Part 1-4), chỉ còn câu hỏi + gợi ý "viết câu trả lời trực tiếp khi chat với AI,
  không nhập ở đây" — không đụng Thư viện Club (wc1-4, tính năng tự luyện riêng). tsc+build+
  check_data PASS.
- **2026-12-12** — Task 14: người dùng muốn 1 nút xem lại câu đã làm (chỉ xem, không sửa) thay
  cho "Câu trước" cũ (cho sửa lại đáp án). Thêm prop `locked` vào `QuestionBody.tsx` tách biệt với
  `rev`: `effRev = rev || locked` dùng để tắt tương tác, còn khối hiện đáp án đúng/giải thích vẫn
  chỉ bật theo `rev` gốc — xem lại giữa bài không lộ đáp án. `Runner.tsx` thêm state `reviewIdx`,
  nút mới "Xem lại câu đã làm" mở màn chỉ-xem (có "Câu trước"/"Câu sau" lướt các câu đã làm, nút
  "Quay lại làm tiếp" để về đúng câu đang làm, không đổi `run.i`). Test bằng Chrome headless (CDP)
  2 kịch bản: MCQ (đáp án đã chọn vẫn hiện `opt sel`, các nút đều `disabled`, bấm thử đáp án khác
  không có tác dụng) và Đọc Part 2 chạm-xếp câu (khu câu nguồn pool bị ẩn, icon kéo-thả `⠿` không
  còn) — cả 2 đều PASS, quay lại đúng vị trí đang làm. tsc+build+check_data PASS (1608 id, không
  đổi dữ liệu).
- **2026-12-12** — Task 15: người dùng muốn bỏ đếm giờ ở các bài luyện tập nhỏ trong phần Kỹ
  năng, chỉ "Thi thử" mới đếm giờ. Phát hiện `startSession` trước đó luôn tạo deadline
  (`sectionEndTime`) cho mọi phiên kể cả luyện tập nhỏ — không chỉ hiện đồng hồ mà còn có thể tự
  chuyển phần/kết thúc âm thầm khi hết giờ. Sửa thành chỉ tạo deadline khi `opts.mock` true, và ẩn
  khối hiển thị đồng hồ trong `Runner.tsx` khi `!run.mock`. tsc+build+check_data PASS, test Chrome
  headless: luyện tập nhỏ không còn phần tử `.timer` nào, "Thi thử" Nhanh vẫn đếm đúng `01:00` +
  `Tổng 05:00` như cũ. Đã commit và deploy.
- **2026-12-14** — Task 16: người dùng gửi 6 yêu cầu lớn trong 1 lần. (1) Bỏ nốt 2 chỗ còn lại
  của ký hiệu "›". (2) Nghe Part 3: phát hiện trước giờ chỉ có đúng 1 "kiểu" giọng (luôn 1 nam +
  1 nữ, do `gen_audio.py` mặc định M→Ryan/khác→Sonia) — thêm `labels`/`voicePair` vào
  `ListeningP3Item`, nới kiểu tag `d` từ `'M'|'W'` cố định sang chuỗi tự do, thêm
  `VOICE_MAN2`/`VOICE_WOMAN2` (Thomas/Libby) vào `gen_audio.py`, tự soạn 4 hội thoại mới
  (`l3_0015`-`l3_0018`): 2 bài nam-nam + 2 bài nữ-nữ, đủ 5 câu hỏi ghép ý kiến mỗi bài, sinh audio
  chuẩn 24kHz/36kbps. (3) Phát hiện mọi màn hình chủ đề có "N phiên bản" trước giờ chỉ gộp chạy
  nối tiếp (Mục 1/2, Mục 2/2) chứ không có nút chọn — thêm UI chọn phiên bản dạng "V1 V2 ... VN"
  (tự co giãn theo số lượng thật), áp dụng tự động cho Đọc P2 (13 nhóm), Đọc P4 (13 nhóm), Nghe
  P4 (15 nhóm), và các chủ đề s5 trùng tên. (4) Gộp s5 ("Tả ảnh & nêu ý kiến") vào Part 2 Nói —
  `getTopics('s2')` nối thêm `getTopicsRaw('s5')`, `TopicGroup` thêm field `t` để biết đúng Part
  gốc của từng nhóm khi 1 màn hình gộp 2 nguồn; kỹ năng Nói còn đúng 4 Part. Soạn
  `speaking_hints.json` (145 gợi ý câu trả lời ngắn, khớp theo `norm()` câu hỏi) cho gần hết 135
  câu hỏi thật khác nhau trong s1-s4 của 16 đề (câu "Describe the/2 picture(s)" chỉ gợi ý cấu
  trúc chung, không bịa chi tiết ảnh vì chưa xem hết ảnh); thêm nút "💡 Gợi ý câu trả lời" ở
  `QuestionBody.tsx`, chỉ hiện sau khi đã nhập điểm AI đúng như yêu cầu. Tiện thể sửa 1 lỗi chính
  tả dữ liệu (câu hỏi s3 đề 6 dính ký tự thừa "picturesjkfvfvv"). (5) Ngữ pháp là kỹ năng duy nhất
  chỉ có 1 Part — thêm `partsOf()`, bấm thẻ kỹ năng đi thẳng vào danh sách chủ đề, bỏ màn trung
  gian chỉ có 1 nút. (6) `finishRun` chỉ đẩy vào `state.hist` khi `current.mock` true — bài luyện
  nhỏ trong Kỹ năng không còn tính vào tab "Kết quả"/xếp hạng CEFR nữa. Thu hẹp phạm vi có chủ ý,
  báo lại trong file task: "Luyện trộn ngẫu nhiên" ở Part 2 Nói chưa gộp pool s5 (rủi ro cấu trúc
  dữ liệu cao hơn lợi ích). tsc+build+check_data PASS (1612 id, l3=18), test từng ý bằng Chrome
  headless (CDP) đều PASS.

- 2026-12-14: Task 17 — Chủ dự án báo lỗi "bài test ở kĩ năng vẫn bị lưu kết quả vào tab kết
  quả" + gửi ảnh chụp phàn nàn layout bộ chọn phiên bản bị kỳ + yêu cầu phân biệt style luyện
  tập/thi thử. Đồng thời sửa sai nội dung task 16 (Nghe P3 không có cặp nam-nam/nữ-nữ, đã xoá
  `l3_0015`-`l3_0018` và revert toàn bộ hạ tầng liên quan). Thêm migration trong `storage.ts`
  lọc `hist` theo whitelist tên phiên Thi thử khi load, dọn sạch các mục luyện tập đã lỡ lưu
  trước khi có quy định task 15/16. Redesign bộ chọn phiên bản thành 2 màn (thẻ chủ đề bình
  thường → màn "chọn phiên bản" riêng) thay vì nút nhúng trong card. Thêm class
  `practice`/`mock` + badge chữ cho header `.top` ở `Runner.tsx`/`styles.css`. tsc+build+
  check_data PASS (1608 id, l3=14). Test Chrome headless (CDP) xác nhận cả 3 điểm đều đúng.

- 2026-12-14: Task 18 — Chủ dự án gửi ảnh tham khảo layout Nghe (4 Part gọn) + báo kỹ năng
  Viết bị lỗi hiển thị dư Part so với `Writing.docx` (chỉ có 4 Part thật). Kiểm tra: đúng là
  danh sách Part của Viết hiện 9 mục (Phần 1-4 thật + "Viết theo hình" w5 luôn 0 chủ đề + 4
  Part "Thư viện Club" wc1-4 lẽ ra phải gộp vào Phần 1-4 tương ứng, giống lỗi đã sửa ở Nói task
  16). Tổng quát hoá cơ chế gộp Part (trước chỉ áp dụng s5→s2) thành bảng `MERGE_EXTRA` trong
  `data.ts`, áp dụng thêm wc1→w1, wc2→w2, wc3→w3, wc4→w4; `App.tsx` ẩn cả w5+wc1-4 khỏi danh
  sách Part qua `MERGED_PARTS`. Dữ liệu không đổi (1608 id), chỉ đổi cách hiển thị/gộp nhóm chủ
  đề. tsc+build+check_data PASS, test Chrome headless (CDP) xác nhận Viết còn đúng 4 Part, nội
  dung Thư viện Club chạy đúng khi gộp, Nói không bị ảnh hưởng. Ghi nhận thêm yêu cầu quy trình
  cho tương lai: nội dung từ `Suu tam` giống cấu trúc `Source App` thì sắp xếp bổ sung tương
  ứng (khác quy tắc "bỏ nếu trùng hoàn toàn" đã áp dụng cho Nghe trước đây) — chờ chủ dự án giao
  nội dung cụ thể.

- 2026-12-15: Task 19 — Chủ dự án gửi ảnh màn Đọc Part 2 hỏi có làm kéo thả thật được không (để
  dễ sửa khi lỡ xếp sai), và yêu cầu 3 việc thêm: đổi "Nộp bài" ở bài luyện Kỹ năng thành "Bài
  tập tiếp theo"/"Trang chủ" (+ nút chọn phiên bản nếu có ≥2), bỏ điều hướng sang "Kết quả" từ
  màn luyện tập; ở Thi thử bỏ nút gợi ý Nói lúc đang làm, dồn hết sang màn Kết quả cuối bài; thêm
  nút xoá toàn bộ kết quả. Viết lại Đọc Part 2 bằng Pointer Events thật (kéo đặt vào ô bất kỳ,
  kéo đổi chỗ 2 ô, kéo gỡ về pool), đổi `placed` sang 5 ô cố định vị trí thay vì mảng dồn-khi-xoá
  cũ. Thêm `RunState.nav` + `startTopicSession()` dùng chung trong `App.tsx` để màn Kết quả biết
  đường điều hướng "tiếp theo"/"phiên bản khác". `ResultView.tsx` tách 2 kiểu chân trang: luyện
  tập (điều hướng mới, không còn sang Kết quả) và Thi thử (giữ "Xem tất cả kết quả" như cũ, thêm
  mục "Gợi ý câu trả lời — Nói" ở cuối). Tự phát hiện và sửa 1 lỗi trong lúc test: kiểm bằng
  Chrome headless mặc định có khung hình quá nhỏ (chỉ 756×469) khiến toạ độ phần tử kéo thả nằm
  ngoài vùng xem được, kéo thả tưởng lỗi — thực ra chỉ cần đặt khung hình điện thoại (430×1400)
  qua CDP Emulation là đúng. tsc+build+check_data PASS (1608 id, không đổi dữ liệu). Test Chrome
  headless xác nhận cả 4 yêu cầu hoạt động đúng.

- 2026-12-15: Task 20 — Chủ dự án báo "không tìm thấy gợi ý trong kĩ năng nói và viết, chỉ yêu
  cầu tắt gợi ý ở Thi thử thôi". Điều tra CDP phát hiện 2 nguyên nhân khác nhau: Nói vẫn có gợi ý
  nhưng đề thật bị khoá sau điểm AI (đúng yêu cầu dot16, không phải lỗi); Viết thật (w1-4) chưa
  từng có gợi ý, chỉ Thư viện Club mới có — khoảng trống nội dung có từ trước, lộ ra sau khi
  dot18 gộp 2 nhóm chung màn hình. Hỏi lại chủ dự án 2 câu: giữ quy tắc gợi ý Nói cần điểm trước
  (giữ nguyên) và có soạn thêm gợi ý Viết không (có, giống Thư viện Club). Soạn 132 mục gợi ý cho
  w1-w4 toàn bộ 16 đề thi vào `writing_hints.json`, quét 2 vòng để không sót câu hỏi nào (vòng 1
  theo "chứa dấu ?"; vòng 2 đối chiếu từng dòng thật trong dữ liệu, phát hiện và vá 8 chỗ sót do
  câu hỏi bị ngắt dòng hoặc không có dấu ?). Thêm `loadWritingHints()` + component `WritingHints`
  (điều kiện chỉ `!mock`, không cần điểm trước, khác `SpeakingHints`). tsc+build+check_data PASS
  (1608 id, không đổi dữ liệu câu hỏi). Test Chrome headless (CDP) xác nhận gợi ý Viết hiện đúng,
  khớp đúng câu hỏi gốc, không cần nhập điểm trước.

- 2026-12-15: Task 21 — Chủ dự án yêu cầu tăng cường animation, nút dạng kính (glass), màu sắc
  đồng nhất hơn. Chỉ sửa `src/styles.css`. Thêm 3 nhóm biến suy ra bằng `color-mix()` từ
  `--brand`/`--practice`/`--danger` (biến `--danger` mới, tách khỏi `--no`), thay toàn bộ gradient/
  box-shadow màu xanh/đỏ viết cứng rải rác (nút chính, nút phát audio, khối hero, thanh tiến
  trình, thang CEFR) sang dùng chung các biến này — giờ đổi 1 chỗ là đồng bộ cả sáng/tối. `.btn`
  và `.play` thêm lớp phủ sáng chéo (sheen) mô phỏng mặt kính; `.btn.alt` đổi hẳn sang kính mờ
  thật (`backdrop-filter: blur`). Thêm easing dùng chung `--ease`/`--easeback`, nút bấm có hiệu
  ứng tối nhẹ khi nhấn, đáp án/tab nhích nhẹ khi chọn, lưới kỹ năng & thang CEFR bật lên lần lượt
  thay vì cùng lúc. Test bằng Chrome headless (CDP) chụp ảnh thật: phát hiện lỗi "bóng ma" khi thử
  thêm backdrop-filter cho `.top` (header sticky lúc làm bài) — xác nhận đây là lỗi đã biết của
  WebKit/Safari (sticky + backdrop-filter để lại ảnh mờ cũ kẹt lại), không phải lỗi môi trường
  test (tắt backdrop-filter thì hết ngay, lặp lại ổn định) — nên đã bỏ hẳn phần đó, giữ nền đặc
  cho `.top` để tránh rủi ro lỗi hiển thị thật trên iPhone. tsc+build+check_data PASS (1608 id,
  không đổi dữ liệu). Test chụp ảnh qua CDP (xoá cache/SW/localStorage trước mỗi lần) xác nhận
  Home, màn câu hỏi, trạng thái đúng/sai đều hiển thị đúng, không còn lỗi.

- 2026-12-15: Task 22 — Chủ dự án yêu cầu bỏ khái niệm "Đang ra thi"/"Luyện tập thêm", gom hết
  bài và chủ đề vào 1 danh sách duy nhất trong Kỹ năng. Xoá cơ chế đánh dấu `hot` cho từng
  `TopicGroup` (đọc `hot_topics.json` so khớp tên chủ đề), xoá hàm `loadHotTopics()`, trường
  `hot?` và kiểu `HotTopics`; bỏ state `topicTab` + khối tab UI trong `App.tsx`; xoá file
  `hot_topics.json` và đoạn kiểm tra tương ứng trong `check_data.py`. Không đụng tới "Luyện trộn
  ngẫu nhiên" (tỉ lệ đề thực tế/tự soạn) vì là tính năng khác. tsc+build+check_data PASS (1608 id,
  không đổi dữ liệu). Test Chrome headless (CDP) xác nhận màn chủ đề Viết Phần 4 hiện thẳng 63
  chủ đề liền mạch, không còn tab nào.

- 2026-12-15: Task 23 — Chủ dự án báo 3 việc: (1) nút cuối bài luyện tập vẫn ghi "Nộp bài" thay
  vì "Bài tập tiếp theo"; (2) header lúc làm bài không giữ nguyên khi cuộn, mất phương hướng đang
  làm bài nào; (3) trên iPad vẫn thấy ký hiệu ">", không đồng bộ với iPhone. (1) Sửa
  `Runner.tsx`: nút ở câu cuối chỉ hiện "Nộp bài" khi `run.mock`, luyện tập hiện "Bài tập tiếp
  theo". (2) Test bằng CDP đo `getBoundingClientRect()` của `.top` trước/sau khi cuộn, xác nhận
  `position: sticky` hoàn toàn không hoạt động (top đi từ 52 xuống -272 khi lẽ ra phải dừng ở 0).
  Truy ra nguyên nhân: `html, body { overflow-x: hidden }` kích hoạt quy tắc CSS ép `overflow-y:
  auto` trên cả 2 phần tử do không khai báo overflow-y, biến `<body>` thành vùng cuộn độc lập
  song song với `<html>` (nơi cuộn thật sự diễn ra) — `.top` dò "tổ tiên cuộn gần nhất" gặp
  `<body>` (đứng yên) trước nên không dính được. Sửa: chỉ đặt `overflow-x: hidden` trên `<html>`.
  (3) Ký hiệu ">" là mũi tên dropdown mặc định của hệ điều hành cho `<select>`, vẽ khác nhau giữa
  iPhone/iPad — thêm `appearance: none` + vẽ lại 1 mũi tên SVG chung (có bản riêng cho dark mode).
  Soát lại: không còn ký hiệu "›" nào trong mã nguồn, các control HTML khác (range, checkbox) đã
  tự đồng bộ qua `accent-color`. tsc+build+check_data PASS (1608 id, không đổi dữ liệu). Test CDP
  xác nhận cả 3 điểm đều đúng sau khi sửa.

- 2026-12-15: Task 24 — Chủ dự án báo sau khi bấm "Bài tập tiếp theo" vẫn hiện màn CEFR/điểm tạm
  (dù không còn nút "Bài tập tiếp theo" trên đó với vài chủ đề là cuối danh sách), không cần màn
  này nữa — muốn đi thẳng ra trang chủ/bài tập tiếp theo/màn đổi kỹ năng khác. Thêm `finishPractice()`
  trong `App.tsx`: luyện tập xong câu cuối không gọi `finishRun()` (tạo màn Kết quả) nữa, đánh dấu
  hoàn thành rồi tìm chủ đề kế tiếp (`getNextTopic()`, tái dùng logic nav có sẵn từ dot19) — có
  thì mở thẳng, không có thì về màn danh sách chủ đề đang đứng sau lưng. Luôn gọi `setRun(null)`
  trước khi mở chủ đề kế tiếp để màn "chọn phiên bản" (nếu chủ đề đó có nhiều bản) hiện được đúng
  (chỉ hiện khi `run` là null). Dọn code chết: xoá prop `practiceNav` + toàn bộ phần render nút
  điều hướng khỏi `ResultView.tsx` (không còn đường nào gọi tới cho luyện tập). tsc+build+check_data
  PASS (1608 id, không đổi dữ liệu). Test CDP tự động làm hết 20 câu rồi bấm "Bài tập tiếp theo":
  xác nhận chuyển thẳng sang chủ đề kế tiếp ngay lập tức, không hề xuất hiện màn CEFR trong suốt
  ~50 lượt bấm qua 3 chủ đề liên tiếp.

- 2026-12-18: Task 25 — Chủ dự án báo tự đánh giá yếu từ vựng, muốn thêm tính năng học từ vựng
  chia 2 nhóm: từ đơn và cụm động từ/cụm từ (vd. cut in, cut out, get up, get over), mỗi mục có
  từ | loại từ | nghĩa. Lưu ý mục "Từ vựng" hiện có (`v1-v4`) là 4 dạng bài luyện thi APTIS (ghép
  từ đồng nghĩa, hoàn thành định nghĩa/câu, kết hợp từ), không phải chỗ để học từ mới — nên đặc tả
  tính năng mới hoàn toàn tách biệt, không đụng `id`/dữ liệu/localStorage key cũ (`aptis_v2`,
  `aptis_active_v1`). Claude Code (BA/UI-UX) viết AC, đề xuất schema `vocab_learn.json`
  (words/phrases, id `vw_000N`/`vp_000N`), spec màn hình 2 tab + tìm kiếm + lọc chủ đề + thẻ lật +
  đánh dấu "đã thuộc" (localStorage key mới) + chế độ ôn nhanh dạng flashcard, kèm lệnh giao Dev
  (Codex) soạn sẵn. Đồng thời biên soạn bản thảo 180 mục (100 từ đơn + 80 cụm động từ/cụm từ,
  `source: own`, `status: draft`) theo đúng format chủ dự án yêu cầu. Chưa giao Dev — chờ chủ dự
  án duyệt nội dung và trả lời 4 câu hỏi mở (tên màn hình, audio/IPA đợt 1 hay không, số lượng từ
  đợt 1 đã đủ chưa, có gắn vào thống kê tiến độ chung không).

- 2026-12-18 (tiếp): Chủ dự án phản hồi thêm cho Task 25 — muốn soạn tiếp dựa trên việc rà toàn bộ
  từ có trong bài (không chỉ bịa theo chủ đề), và đổi cơ chế học chính thành kiểm tra ngẫu nhiên
  theo lô ~20 từ/lần (giống Duolingo), test 2 chiều Anh-Việt và Việt-Anh, không tự động chuyển lô —
  chỉ chuyển khi người dùng chủ động yêu cầu lô mới. Cũng yêu cầu tách bạch với nhóm từ đồng nghĩa
  (`v1-v4`) để tránh lẫn nhưng vẫn muốn biết từ đồng nghĩa liên quan khi học từ mới.
  Claude Code (BA) đã: (1) viết script Python quét toàn bộ text tiếng Anh trong 18 file
  `public/data/*.json` (loại trừ các trường `vi`/metadata), đếm tần suất — ra 8.797 từ khác nhau,
  ~2.870 từ nếu lọc tần suất ≥6; dùng kết quả này làm nguồn ưu tiên soạn "Đợt 2" (~150 từ đơn + 24
  cụm động từ, mục 7.3-7.4 trong file task) thay cho cách bịa theo chủ đề chung chung của đợt 1;
  (2) quét riêng ~120 cụm động từ thông dụng xem cụm nào thực sự xuất hiện trong đề (72/123 cụm có
  xuất hiện) để ưu tiên đúng cụm thật sự cần học; (3) viết lại mục 3 (cơ chế lô 20 từ/40 câu 2
  chiều, không tự động chuyển lô, nút "Làm lại lô này"/"Lấy nhóm từ mới" tường minh) và mục 4 (AC
  mới khớp cơ chế này); (4) thêm mục 5.1 đặc tả cách Dev dựng bảng tra cứu đồng nghĩa từ
  `vocab_v1-v4.json` (chỉ đọc, không sửa) để hiện gợi ý 1 chiều mà không gộp dữ liệu 2 tính năng;
  (5) cập nhật câu hỏi mở (mục 8) hỏi lại size lô, cách hiện gợi ý đồng nghĩa, và số mục đã đủ giao
  Dev chưa. Tổng cộng ~330 mục từ vựng bản thảo (`status: draft`), vẫn chưa giao Dev — chờ chủ dự án
  duyệt nội dung và trả lời các câu hỏi mở.

- 2026-12-18 (tiếp 2): Chủ dự án báo Codex đang gặp lỗi, nhờ Claude Code trực tiếp triển khai Task
  25 luôn (ngoại lệ so với vai trò BA/QC thường ngày, đã có tiền lệ ở nhiều task trước khi Codex bận),
  đồng thời yêu cầu soạn từ vựng "nhiều nhất có thể" và tự lo toàn bộ phần kỹ thuật tới khi deploy
  xong (chủ dự án không rành code, sẽ tự review trên web). Đã làm:
  1. Soạn thêm Đợt 3 (~230 từ, mục 7.5 trong task file) tiếp tục theo đúng hướng tần suất thực tế
     trong đề (hạng ~400-900) — tổng cộng sau khi gộp & khử trùng: 510 từ đơn + 106 cụm động từ/cụm
     từ trong `vocab_learn.json`.
  2. Viết script build `vocab_synonym_links.json` quét `vocab_v1-v4.json` (chỉ đọc, không sửa) dựng
     bảng tra cứu đồng nghĩa 687 từ khoá, dùng để hiện gợi ý ở màn "Học từ mới".
  3. Code tính năng trong `src/components/VocabLearn.tsx` (màn mới, độc lập hoàn toàn với hệ thống
     Skill/Part/Run hiện có — gắn vào `App.tsx` qua 1 state `vocabLearnOpen` giống cách `run` chiếm
     toàn màn hình, không đụng luồng luyện thi/Thi thử cũ): chọn nhóm → lô 20 từ ngẫu nhiên (ưu tiên
     chưa thuộc) → 40 câu trắc nghiệm 2 chiều Anh→Việt/Việt→Anh (nhiễu lấy trong cùng lô) → màn tổng
     kết với "Làm lại lô này"/"Lấy nhóm từ mới" (không tự động chuyển) → màn "Xem danh sách" tìm
     kiếm + đánh dấu "Đã thuộc" + gợi ý từ đồng nghĩa. Lưu `localStorage` key riêng
     `aptis_vocab_learn_v1` (không đụng `aptis_v2`/`aptis_active_v1`).
  4. Cập nhật `tools/check_data.py` chặn trùng (w, pos) và bắt buộc đủ w/pos/vi cho `vocab_learn.json`.
  5. `npx tsc --noEmit` + `npm run build` + `python3 tools/check_data.py` đều PASS (2224 id duy nhất,
     vocab_learn.words=510, vocab_learn.phrases=106).
  6. Test bằng Chrome headless điều khiển qua CDP (cài tạm `websocket-client` qua pip, không ảnh
     hưởng dự án): giả lập chạm hết 40 câu của 1 lô, xem đúng điểm, bấm "Lấy nhóm từ mới" sinh lô
     mới, vào "Xem danh sách" gõ tìm kiếm lọc đúng — toàn bộ PASS, 0 lỗi console. Chụp ảnh màn hình
     ở khổ 430×932 phát hiện 2 lỗi giao diện thật (tiêu đề "Từ đơn" và nút tròn "★ Đã thuộc" bị bóp
     chữ theo chiều dọc do lỡ dùng `className="btn ghost"` — class `.btn` của dự án mặc định
     `width:100%`, đặt trong hàng ngang cạnh phần tử `grow` khác làm bóp hết chỗ) — đã sửa bằng cách
     đổi sang class `.tag` (pill nhỏ có sẵn), chụp lại xác nhận đúng ở cả Dark Mode và Light Mode.
  7. `git push` lên nhánh `main` của repo `Pake-dc/english-everyday-loop` — GitHub Actions
     (`.github/workflows/pages.yml`) tự động build & deploy lên GitHub Pages khi push `main`.
  Vẫn còn hạn chế đã báo trước: `topic` tạm gắn `general` cho mọi mục (chưa phân loại chủ đề chi
  tiết → dropdown lọc chủ đề ở đặc tả gốc chưa triển khai, vì không có cột chủ đề trong bảng đã
  soạn); "thẻ lật" làm dưới dạng mở rộng/thu gọn trong danh sách (không phải hiệu ứng lật 3D); nghĩa
  tiếng Việt vẫn `status: draft`, cần chủ dự án xem trên web và góp ý từ/nghĩa nào chưa ổn.

- 2026-12-18 (tiếp 3): Chủ dự án gửi link mockup tĩnh (*.chatgpt.site, ban đầu yêu cầu đăng nhập,
  sau mở công khai mới quét được) giới thiệu "layout mới" cho app — hỏi Claude Code có xem được
  không. Quét bằng Chrome headless (CDP), chụp ảnh và trích xuất style/markup thật (không chỉ đoán
  theo ảnh): mockup hoá ra là 1 bộ giao diện HTML/CSS/JS tĩnh tải nguyên bộ asset
  (styles.css 23KB, app.js, art.js, lessons.js, logo.svg, london.webp, font Manrope) dựng lại toàn
  bộ app (trang chủ, Thi thử, màn làm bài, kết quả) theo phong cách màu pastel + minh hoạ SVG riêng
  từng kỹ năng, khác hẳn kiến trúc `Runner.tsx`/`QuestionBody.tsx` thật (mockup dùng bố cục sidebar
  kiểu desktop). Hỏi chủ dự án phạm vi áp dụng, chọn "Áp dụng toàn bộ giao diện".
  Vì áp y hệt mọi màn (đặc biệt màn làm bài thật) rủi ro cao trong 1 lần, Claude Code (Codex vẫn
  đang lỗi, tiếp tục code trực tiếp) chọn cách chia giai đoạn — đợt 1 (Task 26): đổi toàn bộ biến
  màu/font CSS gốc (`--bg/--ink/--mute/--line/--brand/--soft/--softink`, font Manrope) đúng theo mã
  màu lấy được từ mockup, nhờ kiến trúc biến CSS ngữ nghĩa có sẵn (chuẩn hoá từ đợt 21) nên toàn bộ
  màn hình khác tự động đổi theo mà không cần sửa từng file; dựng riêng màn "Kỹ năng" (trang chủ)
  theo đúng mockup: banner chào "Chào bạn, mình học nhé!" với ảnh nền London, lưới 6 thẻ kỹ năng
  đổi từ icon tròn đơn sắc sang nền gradient pastel + minh hoạ SVG riêng (lấy nguyên từ mockup, đặt
  `src/components/SkillArt.tsx`) kèm tên tiếng Anh phụ. Phát hiện 1 lỗi build nhỏ (Vite không resolve
  `url(./london.webp)` khi để ảnh trong `public/` do CSS được emit ra thư mục khác — sửa bằng cách
  chuyển ảnh vào `src/` để Vite xử lý/hash đúng) và tự chỉnh màu `--brand` dark mode (không copy y
  hệt màu `--accent` nhạt của mockup cho nút CTA, vì kiến trúc hiện tại dùng chung 1 biến cho nút
  chính — nếu copy y hệt sẽ lặp lại lỗi "chữ chìm nền" đã sửa ở đợt 4, nên chọn tông đậm hơn thay
  thế). tsc+build+check_data PASS (2224 id, không đổi dữ liệu). Test CDP chụp ảnh ở 430×932 cả
  Light/Dark Mode cho 5 màn (Kỹ năng, luyện tập Ngữ pháp, Thi thử, Kết quả, Học từ mới) — xác nhận
  màu mới lên đúng, nhất quán, không chữ chìm nền, 0 lỗi console, click vẫn đúng hành vi cũ. Đã
  `git push` lên `main`, GitHub Actions tự deploy. Còn lại (chưa làm, để đợt sau nếu chủ dự án muốn
  tiếp tục): màn Thi thử/màn làm bài/Kết quả theo đúng bố cục mockup, khối "Học từ mới" theo phong
  cách minh hoạ mới, avatar góc trên (app chưa có hệ thống tài khoản).

- 2026-12-18 (tiếp 4): Chủ dự án xem bản layout mới (đợt 26) trên web, nhận xét nhiều màn thể hiện
  tốt, yêu cầu mở rộng thêm: (1) thêm banner cho màn "Thi thử" nhưng giữ nguyên 4 chế độ Nhanh/Vừa/
  Dài/Thi thử đã setup từ đầu; (2) đổi nội dung banner ở màn "Kỹ năng" sang quảng bá học từ vựng,
  đồng thời gộp "Học từ mới" (đợt 25) thành 1 nhóm duy nhất (bỏ tách từ đơn/cụm từ), chỉ còn 2 nút
  chọn lô 20 từ hoặc 40 từ; (3) màn "Kết quả" giữ nguyên bản cũ, không áp theo layout mới; (4) kho
  từ vựng còn ít, yêu cầu quét lại toàn bộ nội dung đề — không chỉ riêng mục luyện "Từ vựng" mà cả
  Nghe/Viết/Nói/Ngữ pháp/Đọc — để bổ sung từ mới.
  Claude Code (Codex vẫn lỗi, tiếp tục code trực tiếp) thực hiện: thêm `.hero-banner.mini` + đổi 4 ô
  chế độ Thi thử từ `.card.mk` sang `.examRow` (icon tròn + mô tả ngắn lấy từ `MOCK_DESC` có sẵn +
  nhãn phút), không đụng `MOCK_CONFIGS` hay logic chọn chế độ/màn chi tiết. Đổi nội dung banner trang
  chủ, bỏ thẻ "Học thêm" phía dưới (trùng chức năng với CTA mới trên banner). Viết lại
  `VocabLearn.tsx`: gộp pool từ đơn + cụm từ thành 1, màn đầu chỉ còn 2 nút 20 từ (40 câu)/40 từ (80
  câu) thay vì màn chọn nhóm cũ; viết thêm logic tự chuyển đổi `localStorage` từ shape cũ (tách theo
  nhóm) sang shape mới (gộp) để giữ nguyên tiến trình "đã thuộc" của người đã dùng bản trước, tránh
  mất dữ liệu khi đổi cấu trúc lưu trữ.
  Về từ vựng: viết lại script quét **toàn bộ** `public/data/*.json` (trừ các file tự sinh/metadata:
  `vocab_learn.json`, `vocab_synonym_links.json`, `part_counts.json`) — lần này gồm đầy đủ cả
  `listening_p1-4.json`, `listening_extra.json`, `writing_club_p1-4.json`, `writing_hints.json`,
  `speaking_hints.json`, `speaking_p2_topics.json`, `exams_writing_speaking.json` chứ không chỉ các
  file đọc/ngữ pháp như trước — đúng yêu cầu "quét cả những phần còn lại". Lọc bỏ từ chức năng quá cơ
  bản (mạo từ, đại từ, trợ động từ...) và các mảnh tiếng Việt lẫn vào do cách quét theo tín hiệu "có
  từ tiếng Anh phổ biến" (một số câu song ngữ lẫn cả 2 thứ tiếng), loại trùng với 616 mục đã có ở đợt
  25, rồi soạn tay thêm 352 từ đơn + 17 cụm động từ/cụm từ mới — ưu tiên từ có tần suất thật cao mà
  đợt trước bỏ sót, nhiều từ chỉ xuất hiện trong Nghe/Viết/Nói (faithfully, due to, look forward to,
  theo according to, make a living, well-being, convenience, ingredient, volunteer, exhibition...).
  Tổng kho từ vựng sau đợt này: 985 mục (862 từ đơn + 123 cụm từ), tăng từ 616.
  Kiểm tra: `check_data.py` PASS (2593 id duy nhất, không trùng (từ, loại)), `tsc`+`build` PASS. Test
  CDP chụp ảnh Light+Dark: trang chủ (banner từ vựng mới), màn chọn 20/40 từ (đúng 985 mục, đúng 2
  nút), màn làm bài lô 40 từ (đúng "Câu 1/80"), màn Thi thử danh sách + chi tiết 1 chế độ (banner
  mới, đủ 4 chế độ cũ, bấm vào vẫn đúng hành vi) — không lỗi hiển thị/console ở cả 2 theme.

- 2026-12-18 (tiếp 5): Chủ dự án xem bản deploy đợt 27, phản hồi màn "Kết quả" trông giống "bản
  mới" dù không ai chủ động sửa màn này — yêu cầu trả về màu bản cũ vì đẹp hơn.
  Claude Code rà lại: `renderResults` (App.tsx) đúng là không đổi 1 dòng nào ở đợt 26-27, nhưng 3
  chỗ CSS của màn này (`.hero` banner xếp hạng, `.rank` vòng tròn bậc, `.ladder span.sel` ô bậc đang
  chọn) đều dùng chung biến toàn cục `--brand` — nên khi đợt 26 đổi `--brand` từ xanh dương
  (`#2563eb`/`#4f7fff`) sang tím/indigo (`#5054dc`/`#7b7ef0`) để khớp mockup, 3 chỗ này bị ăn theo
  ngoài ý muốn dù giữ nguyên markup. Fix bằng cách gắn cứng lại đúng mã xanh dương gốc trực tiếp vào
  3 rule đó (không còn phụ thuộc `--brand` nữa), để từ nay dù đổi tông màu thương hiệu toàn app, màn
  Kết quả vẫn giữ nguyên màu xanh dương như bản gốc — đúng ý "giữ bản cũ, bản cũ ok hơn". Nút "Kiểm
  tra ngay" trên cùng màn vẫn dùng `--brand` chung (tím mới) như các nút khác trong app, không đổi
  riêng, giữ đồng bộ phần còn lại giao diện.
  Test: seed dữ liệu lịch sử giả qua `localStorage` (1 lượt Thi thử đủ 4 kỹ năng, bậc B2) để màn Kết
  quả có nội dung hiển thị, chụp ảnh Light + Dark xác nhận banner/vòng tròn/ô bậc chọn đã về đúng
  xanh dương gốc. `tsc`+`build`+`check_data` PASS (2593 id, không đổi dữ liệu).

- 2026-12-19: Chủ dự án hỏi lại về màn "Kết quả" kèm ảnh chụp cũ (card xanh "Xếp hạng CEFR (ước
  tính)" + nút "Xem lại câu sai"/"Bài tập tiếp theo"/"Trang chủ"). Claude Code xác định đây không
  phải tab "Kết quả" (danh sách) mà là màn xem chi tiết 1 lượt Thi thử cụ thể (`ResultView.tsx`,
  mở ra khi bấm vào 1 dòng lịch sử) — dùng chung class CSS `.hero`/`.rank`/`.ladder` đã sửa màu
  xanh dương ở lượt trước nên đã tự khớp đúng, test lại bằng dữ liệu giả lập xác nhận đúng.
  Sau đó chủ dự án gửi tiếp ảnh chụp thật trên web: lượt làm gần nhất là "Nhanh · 5 phút" thì card
  xanh đầu tab "Kết quả" (danh sách) không hiện ra — khác ảnh trước. Claude Code giải thích đây là
  thiết kế có từ trước (card CEFR chỉ hiện khi có Thi thử đầy đủ, Nhanh/Vừa/Dài không đủ câu để tính
  bậc đáng tin) chứ không phải lỗi/chưa deploy (đã xác nhận bundle trên site khớp đúng commit mới
  nhất). Hỏi lại chủ dự án có muốn hiện thêm card này cho cả Nhanh/Vừa/Dài hay giữ nguyên — chủ dự
  án chọn **hiện thêm**.
  Sửa `renderResults` (App.tsx): đổi cách lấy "lượt gần nhất" từ tìm-theo-điều-kiện-rank sang lấy
  thẳng `state.hist[0]` (mảng này vốn đã được `loadState` lọc chỉ còn 4 loại Nhanh/Vừa/Dài/Thi thử
  nên phần tử đầu luôn là lượt mock mới nhất). Nếu lượt đó là Nhanh/Vừa/Dài: hiện card xanh "Số câu
  đúng gần nhất" kèm tổng câu đúng Ngữ pháp+Đọc+Nghe (không hiện dải CEFR A0-C vì không áp dụng cho
  bài rút gọn); nếu là Thi thử đầy đủ đã đủ điểm: giữ nguyên card "Xếp hạng gần nhất" + dải CEFR như
  cũ. Test 3 kịch bản bằng `localStorage` giả lập (chỉ Nhanh, chỉ Thi thử đầy đủ, Thi thử mới hơn
  Nhanh cũ) — đều hiện đúng card tương ứng, đúng thứ tự ưu tiên lượt mới nhất, Light+Dark ổn.
  `tsc`+`build`+`check_data` PASS (không đổi dữ liệu).

- 2026-12-19 (tiếp): Chủ dự án xác nhận card "Số câu đúng" đã đúng bản mới, nhưng muốn đổi lại: vẫn
  muốn thấy 1 chữ bậc CEFR (A0-C) cho Nhanh/Vừa/Dài chứ không chỉ số câu đúng — Claude Code hỏi lại
  xác nhận đây sẽ là ước tính rất thô (vì quá ít câu), chủ dự án đồng ý.
  Viết thêm hàm `roughLevel(correct, total)` trong App.tsx (tách biệt hoàn toàn khỏi `rank()`/`lvl()`
  gốc ở `scoring.ts` dùng cho Thi thử đầy đủ — không đụng cách tính điểm thật): quy đổi % câu đúng
  sang 1 trong 6 bậc theo mốc 10/30/50/70/90%. Card Nhanh/Vừa/Dài giờ hiển thị đủ: vòng tròn bậc ước
  tính + dải A0-C tô đậm bậc đó + số câu đúng/tổng, giống bố cục card Thi thử đầy đủ, kèm 1 dòng ghi
  chú nhỏ nói rõ đây chỉ là ước tính thô, không chính xác như Thi thử thật. Test 2 kịch bản (0/11 →
  A0 đúng như ảnh chủ dự án gửi; 8/11 ~73% → B2) xác nhận đổi bậc đúng tỷ lệ, Light+Dark rõ ràng.
  `tsc`+`build`+`check_data` PASS.

- 2026-12-19 (tiếp 2): Chủ dự án phản hồi ngược lại yêu cầu lúc đầu (mục 3.1): các phần thuộc màn
  Kết quả (card bậc/xếp hạng, dải A0-C) đang màu xanh dương riêng, lệch tông với toàn bộ phần còn
  lại của app (đã đổi sang tím ở đợt 26) — yêu cầu fix cho thống nhất. Claude Code hỏi lại xác nhận
  đúng ý "card xanh dương khác màu tím chung" (so với phương án khác là ô ghi chú cam lạc tông) —
  chủ dự án xác nhận đúng.
  Bỏ phần cố định màu xanh dương (`#2563eb`/`#4f7fff`) đã thêm trước đó cho `.hero`/`.rank`/
  `.ladder span.sel`, trả lại dùng chung `var(--brand)`/`var(--brand-l)`/`var(--brand-d)`/
  `var(--brand-glow)` như mọi nơi khác trong app — card bậc, vòng tròn, dải A0-C và nút "Kiểm tra
  ngay" giờ cùng 1 tông tím nhất quán ở cả 2 theme. Ghi chú lại trong file task: đây là 2 yêu cầu
  trái ngược từ chính chủ dự án trong cùng phiên (ban đầu muốn giữ xanh dương riêng, sau thấy lệch
  tông nên đổi ý) — không phải lỗi thực hiện sai, chỉ để tránh lặp lại nhầm lẫn nếu có yêu cầu tương
  tự sau này. Test lại bằng dữ liệu Nhanh 0/11 giống hệt ảnh chủ dự án gửi — xác nhận card giờ màu
  tím khớp với nút/banner còn lại, Light+Dark đều nhất quán. `tsc`+`build`+`check_data` PASS.

- 2026-12-19 (tiếp 3): Chủ dự án: "giao diện mẫu có 2 chế độ sáng và tối, có button nhỏ để chọn cỡ
  chữ, fix theo 2 icon đó đi". Chuyển toàn bộ dark-mode từ `@media (prefers-color-scheme: dark)`
  (chỉ theo hệ điều hành, 6 khối trong `styles.css`) sang class `.dark` trên `<html>` để hỗ trợ nút
  bấm thủ công — mặc định lần đầu vẫn theo hệ điều hành (không đổi hành vi cũ), nhưng giờ nhớ lựa
  chọn qua `localStorage` khoá `aptis_theme_v1` (file mới `src/theme.ts`). Thêm script chặn đầu
  `<head>` trong `index.html` để gắn class trước khi React render, tránh nháy sáng→tối. Thêm
  `ThemeToggle` (nút tròn mặt trời/mặt trăng) và đổi `FontSizeControl` từ dải 4 pill luôn mở sang
  `<details>/<summary>` "Aa ⌄" mở popover có dấu tick — đúng kiểu 2 icon trong mockup, gộp vào
  `.headerUtils` ở đầu mỗi màn. Phát hiện lỗi khi tự kiểm tra bằng ảnh chụp: mở popover ra không
  thấy gì — do `.hero-banner` (có `isolation:isolate` + animation `rise`, cả 2 đều tự tạo stacking
  context riêng) vẽ đè lên trên dù chính popover đã có `z-index:20`; khắc phục bằng cách gắn
  `position:relative; z-index:30` cho `.headerUtils` để nâng cả khối lên trên `.hero-banner`. Xác
  nhận lại bằng `elementFromPoint` + ảnh chụp: popover hiện đúng, chọn cỡ chữ áp dụng ngay, bấm nút
  sáng/tối đổi theme ngay lập tức và giữ nguyên sau khi tải lại trang. Test cả 2 kịch bản khởi động
  (sáng mặc định, tối mặc định qua `--force-dark-mode`) đều qua. `tsc`+`npm run build` (41 module,
  thêm `theme.ts`)+`check_data.py` đều PASS.

- 2026-12-21: Chủ dự án báo "có cập nhật bài tập mới của phần ngữ pháp, tìm đúng nhóm phù hợp rồi
  ghép vào bài tập hiện có" + "sau đó nâng cấp nhóm bài tập ngữ pháp hiện có" (Đợt 28). Quét
  `Source de thi/` không thấy file nguồn mới, hỏi lại chủ dự án — xác nhận Codex đã ghi thẳng vào
  `aptis-grammar-app/public/data/grammar.json` (598→2.612 câu, 29→139 chủ đề, thêm 110 chủ đề
  "Nâng cao · <điểm ngữ pháp> · Bộ N"). Xác nhận `getTopicsRaw('g')` (src/data.ts) đã tự nhóm theo
  trường `t` có sẵn nên không cần sửa code để "ghép nhóm" — chỉ cần kiểm tra thứ tự JSON đúng ý
  (đã đúng: cơ bản trước, nâng cao nhóm liền kề theo từng điểm ngữ pháp). Hỏi lại ý "nâng cấp" cụ
  thể — chủ dự án chọn: chia màn danh sách "Ngữ pháp" thành 2 khu Cơ bản/Nâng cao bằng tiêu đề nhỏ
  (thay vì thêm ô tìm kiếm), vì 139 chủ đề liệt kê thẳng sẽ rất dài khó cuộn. Sửa `src/App.tsx`:
  chèn `<h2>Cơ bản</h2>`/`<h2>Nâng cao</h2>` tự động theo thứ tự `topics`, rút gọn tên thẻ trong
  khu Nâng cao (bỏ tiền tố lặp "Nâng cao ·"). Không đổi logic chọn bài/trộn ngẫu nhiên/Thi thử.
  `tsc`+`npm run build`+`check_data.py` đều PASS (4607 id). Test CDP Light+Dark: đúng 2 tiêu đề,
  bấm vào 1 chủ đề Nâng cao (Trật tự tính từ · Bộ 4) vào đúng bài 16 câu, không lỗi console. Commit
  + push `main`, deploy GitHub Pages thành công, xác nhận bundle live khớp bản mới nhất.

- 2026-12-21: Chủ dự án gửi 1 loạt yêu cầu lớn (Đợt 29): rút gọn Thi thử còn 3 dạng, đổi tên "Kết
  quả" → "CEFR Level", footer luôn hiện ở trang con Kỹ năng, tách/sửa "Từ vựng mỗi ngày" (2 banner
  30/50 câu, 6 đáp án, không lặp từ, không đảo chiều Anh-Việt/Việt-Anh), đồng nhất màu Đọc + bộ
  chọn phiên bản 1/2/3/4 (ẩn thao tác chọn nếu chỉ có 1 bản), Nghe thêm nút Transcript + 2 tốc độ
  đọc (hiệu ứng chữ chạy kiểu karaoke khi đọc nhanh, tham khảo 1 video TikTok shadowing gửi kèm) +
  đồng bộ bộ chọn phiên bản với Đọc. Claude Code (BA/QC) đối chiếu hiện trạng code (`MOCK_CONFIGS`,
  `VocabLearn.tsx`, logic chọn phiên bản dot17, chưa có tính năng transcript Nghe) và 2 ảnh chụp
  màn hình + 1 video tham khảo chủ dự án gửi, viết SPEC chi tiết kèm 11 câu hỏi cần chốt trước khi
  giao Dev (vd số câu "Nhanh" 30 phút, "Từ vựng mỗi ngày" có phải sửa trực tiếp "Học từ mới" hiện
  có không, dữ liệu transcript/timestamp đã có chưa). Chưa code gì — chờ chủ dự án trả lời.

- 2026-12-21: Codex kiểm tra hiện trạng Đợt 29 trước khi triển khai. Chrome 430×932 Light/Dark xác nhận footer mất ở cả 4 Part Đọc, nút/thanh tiến độ tông tím lệch header luyện tập xanh ngọc. Rà JSON xác nhận 391/391 bài Nghe có audio và lời thoại, chưa có timestamp/bản dịch lời thoại; pool từ vựng 985 mục có trùng từ/giải nghĩa; có nhóm 5 phiên bản thật. Ghi phát hiện và phương án đề xuất trong SPEC dot29, gửi chủ dự án chốt các lựa chọn nghiệp vụ. Chưa sửa mã ứng dụng.

- 2026-12-21: Chủ dự án chốt Đợt 29 (Dev Codex): Từ vựng mỗi ngày 30/50 câu chọn chiều Anh→Việt hoặc Việt→Anh, 6 đáp án và không lặp từ; Nhanh 30 phút, Rút gọn 150 phút bỏ Nói, Thi Thử 162 phút; Nghe đổi yêu cầu nhanh thành chậm, phát 0,75× giữ cao độ audio đã có, transcript tô sáng theo tiến độ (mốc câu ước tính). Triển khai banner trang chủ, CEFR Level, footer trên màn luyện, đồng nhất màu Đọc và nhãn/bộ chọn phiên bản Đọc/Nghe. Giữ id, localStorage, lịch sử Vừa/Dài. `npm run check:data` và `npm run build` PASS (4607 id). Chrome 430×932 kiểm thử từ vựng 30/50, 3 cấu hình thi, Đọc P1–4 sáng/tối, version 5, Nghe chậm + transcript, lịch sử cũ PASS. Chuyển QC, chờ nghiệm thu iPhone thật.

- 2026-12-21: Claude Code (BA/QC) kiểm tra lại code Dev vừa báo xong cho Đợt 29 trước khi deploy.
  `npm run check:data` PASS (4607 id), `npm run build` PASS (không lỗi tsc). Dựng `npm run preview`
  cục bộ + lái Chrome headless qua CDP (viewport 430×932) để tự tay thao tác lại thay vì chỉ tin
  báo cáo của Dev: trang chủ hiện banner "Từ vựng mỗi ngày" (30/50 câu, chọn chiều) + lưới 6 kỹ
  năng + tab "CEFR Level"; mở "Học ngay" → đúng 2 nút 30 câu/50 câu + 2 nút chiều Anh→Việt/Việt→Anh,
  vào bài có đúng 6 lựa chọn (A-F) mỗi câu; tab Thi thử chỉ còn đúng 3 ô Nhanh (30 phút) / Rút gọn
  (150 phút, mô tả không có phần Nói) / Thi Thử (162 phút); Đọc "Extreme Sports" hiện đủ 4 nút
  Phiên bản 1-4, Nghe "Protect the environment" hiện đủ 5 nút phiên bản (đúng nhóm nhiều bản nhất
  mà Dev đã nêu); vào bài Nghe có 2 nút tốc độ "Bình thường"/"Chậm · 0.75×" và nút "Transcript" —
  bấm vào hiện đúng lời thoại kèm ghi chú "Tô sáng theo tiến độ âm thanh (ước tính theo câu)",
  không lộ đáp án câu hỏi nào; đo toạ độ DOM xác nhận thanh điều hướng dưới cùng (bottom-nav, tức
  "footer" trong code) vẫn hiện khi đang luyện tập Đọc và nằm tách bạch phía dưới dock nút hành
  động, không đè lên nhau. Không đụng tới các file `tasks/design/*` (sơ đồ Figma) đang dở dang
  không liên quan task này — chỉ `git add` đúng các file nguồn + tài liệu task của Đợt 29, commit
  và `git push` lên `main`. GitHub Actions "Deploy GitHub Pages" chạy xong PASS (run 50680490184,
  28s). Đã deploy lên `pake-dc.github.io/english-everyday-loop`, chờ chủ dự án xác nhận cảm nhận
  thật trên điện thoại.

- 2026-12-21: Chủ dự án gửi 2 link Google Docs ("chuyên đề 1-20", "chuyên đề 21-25" — 25 chuyên đề
  ôn ngữ pháp tiếng Anh, ~60.897 dòng) yêu cầu trực tiếp "update vào hệ thống đề đang có... nếu trùng
  thì không cần hiển thị lại" + "update luôn cả phần từ vựng" + "check lại kho từ vựng, 1 số nhóm từ
  vẫn còn lẫn tiếng việt và tiếng anh" (Đợt 30). Vì là yêu cầu trực tiếp "update giúp tôi", Claude
  Code xử lý ngoại lệ thay vì chỉ viết SPEC. Giao 1 agent nền đọc toàn bộ 2 tài liệu, quy tắc bắt
  buộc: chỉ lấy câu trắc nghiệm đã có sẵn đúng 4 đáp án A/B/C/D + đáp án đúng xác định rõ trong tài
  liệu gốc, bỏ hẳn các bài điền-từ-không-có-lựa-chọn, không tự bịa đáp án nhiễu. Kết quả: 3331 câu
  trích được → lọc trùng (2032 trùng dữ liệu cũ, 80 trùng nội bộ 2 tài liệu, 9 loại vì trùng lựa
  chọn) → còn 1210 câu mới thật sự. QC (Claude Code, vai trò BA/QC) đối chiếu từng object JSON xác
  nhận 2612 câu cũ giữ nguyên 100% không đổi nội dung; phát hiện và tự sửa 1 câu bị agent rò rỉ text
  câu kế tiếp vào phần giải thích; định dạng lại 2 file JSON về đúng kiểu thụt lề gốc để tránh git
  diff phồng to vô ích (agent ghi file bằng indent khác bản gốc). `grammar.json`: 2612→3822 câu,
  139→219 chủ đề (gồm 5 chủ đề hoàn toàn mới: Cấu trúc tổng hợp/Thành ngữ/Cụm từ cố định/Cấu tạo
  từ/Lượng từ, còn lại bổ sung vào chủ đề "Nâng cao" đã có). `vocab_learn.json`: sửa 16 mục có nghĩa
  tiếng Việt kèm chú thích tiếng Anh dư thừa (vd "khách tham quan (visitor)"→"khách tham quan"), xoá
  1 cặp trùng ("take part in"), thêm 184 thành ngữ mới trích từ chuyên đề 24 (đã có sẵn nghĩa tiếng
  Việt trong tài liệu, vd "spill the beans" = tiết lộ bí mật) → phrases 123→306, words giữ nguyên
  862. `npm run check:data`+`npm run build` PASS (6000 id). Phát hiện Codex đang làm việc song song
  trên cùng thư mục (tính năng Dashboard/Navigation mới, chưa commit) — Claude Code cô lập commit,
  chỉ `git add` đúng 3 file `grammar.json`/`vocab_learn.json`/`part_counts.json`, không đụng việc
  Codex đang dở dang để tránh commit nhầm code chưa xong/chưa test của người khác. Push `main`,
  GitHub Actions deploy PASS. Báo lại chủ dự án: phần đầu chuyên đề 1 (điền từ không lựa chọn) và
  116 câu "Nâng cao" thiếu giải thích từ đợt dot28 trước — chưa xử lý, cần chốt hướng riêng.

- 2026-12-21: PM yêu cầu cập nhật layout mới và xử lý Đợt 30. Codex kiểm tra bộ bàn giao UI Đợt 31 đã có đầy đủ trong working tree, tích hợp với dữ liệu Đợt 30. Phát hiện thêm 2 câu trùng nội dung/đáp án, giữ nguyên ID để xem lịch sử và loại khỏi pool mới; 3820 câu hoạt động/3822 bản ghi, 219 chủ đề. Sửa nhãn thành ngữ/đại từ, chuyển ID từ vựng trùng trong lưu trữ, tách đúng nghĩa `course`/`of course`, `addition`/`in addition` từ chú thích trước đó (1169 mục từ). Build + check:data PASS (6001 ID). Chrome bản build 430×932 và 1440×900 khớp bộ bàn giao, kiểm tra ngữ pháp 4 lựa chọn, tìm Thành ngữ, khôi phục bài/quiz cũ, quiz 50 câu PASS. Chuẩn bị cập nhật GitHub Pages theo yêu cầu PM; chờ QC trên iPhone thật.

- 2026-12-21: Mở Đợt 32 (Claude Code trực tiếp, chủ dự án nhắn thẳng "giúp tôi"/"bạn vào check").
  (1) Ngữ pháp: chủ dự án phản hồi màn danh sách vẫn còn chia nhỏ theo "Bộ N" và các nhóm Nâng cao
  tổng hợp (Các thì hiện tại/quá khứ/tương lai, So sánh) trộn lẫn nhiều điểm ngữ pháp cơ bản khác
  nhau trong cùng 1 Bộ. Viết script đối chiếu đáp án đúng của 302 câu thuộc 4 nhóm này, gắn lại
  đúng điểm ngữ pháp cụ thể đã có sẵn ở Cơ bản (vd "is doing"→tiếp diễn, "will have done"→tương
  lai hoàn thành); câu trộn 2 thì/không rõ ràng (47 câu) gom vào 3 nhóm "(hỗn hợp)" riêng, không tự
  chế đáp án để ép vào nhóm sai. `TopicList.tsx` đổi UI: 1 điểm ngữ pháp = 1 thẻ, có nút nhỏ Cơ
  bản/Nâng cao bên trong (ẩn số câu), gộp "Bộ N" còn lại của 1 điểm ngữ pháp Nâng cao thành 1 pool
  sắp đúng thứ tự Bộ 1→N (không còn lệch "Bộ 10" trước "Bộ 2"). 219 thẻ cũ → còn 47 thẻ. Đã tự kiểm
  qua Chrome headless: "Thì hiện tại đơn → Nâng cao" ra đúng 19 câu (trước là 58 câu trộn 3 thì);
  "Cấu trúc tổng hợp" (458 câu, chỉ Nâng cao) đúng thứ tự Bộ 1→26.
  (2) Nghe: dùng `boundary="WordBoundary"` của edge-tts để lấy mốc thời gian **thật** theo từng từ
  (đã test xác nhận chính xác, không phải ước lượng), sinh lại toàn bộ 391 bài audio Part 1-4 để có
  file mốc kèm theo (`public/data/audio_words/<id>.json`); `QuestionBody.tsx` tô sáng transcript
  theo từng từ đang phát thay vì cả câu. Kiểm qua Chrome headless: số `.word` khớp đúng số từ hiển
  thị cho cả bài 1 người nói và bài 4 người nói (Part 2, đúng cả việc bỏ qua "Person A." chỉ dùng để
  đọc TTS). Headless tự chặn autoplay nên không tự nghe-xem-chạy chữ được trong môi trường test,
  cần chủ dự án tự nghe thử trên máy thật. Chưa làm phần 2 dòng Anh/Việt xen kẽ như ảnh mẫu (cần
  dịch toàn bộ transcript — khối lượng lớn, chờ chủ dự án chốt trước khi làm). `tsc`+`check:data`+
  `build` PASS (6001 id không đổi). Đã push `main`, GitHub Actions deploy PASS.
- 2026-12-21: Đợt 33 giai đoạn 6c. Chủ dự án yêu cầu dừng 3 agent nền (TaskStop) đang viết tiếp
  giải thích chuẩn Ngữ pháp để gói phần còn lại giao Codex. Trước khi dừng, kiểm tra scratchpad và
  gộp toàn bộ tiến độ đã tính xong nhưng chưa kịp lưu của cả 3 agent (448+427+575=1450 lượt ghi,
  thực áp dụng 1490 câu, 0 trùng/0 thiếu) vào `grammar.json`, commit `7fc07f9`. Tổng số câu đã có
  giải thích chuẩn: 3056/3822 (766 câu còn dùng định dạng cũ). Viết task `dot35` mô tả chính xác
  điều kiện lọc 766 câu còn thiếu (field `e` không bắt đầu "Đáp án") + định dạng chuẩn + ràng buộc
  kỹ thuật (field `e` không được chứa `\n`, CSS `.m` không có `white-space: pre-wrap`) để Codex làm
  tiếp. check:data+build PASS sau khi gộp.
- 2026-12-21: Đợt 34. Agent nền xử lý tài liệu "Đề cập nhật READING - APTIS SV new.docx" theo yêu
  cầu chủ dự án, thêm 4 bài Part 4 gốc (`reading_p3.json`, r3_0053-0056) + 9 bài Part 5 gốc
  (`reading_p4.json`, r4_0050-0058), bỏ qua phần đã trùng với bộ "sv2026" Codex đang làm song song.
  Claude Code tự kiểm độc lập bằng so sánh từng object (không chỉ tin báo cáo agent): xác nhận dữ
  liệu cũ giữ nguyên 100%, chỉ khác cách thụt lề JSON. Phát hiện Codex đang thêm nút nghe dùng
  browser speechSynthesis vào `QuestionBody.tsx` — khác chuẩn audio edge-tts của dự án, đã báo lại
  chủ dự án. Commit `2edabb9` chỉ chứa đúng phần việc của mình (reading_p3/p4.json + part_counts),
  không đụng reading_p1/p2.json hay QuestionBody.tsx đang dở của Codex.
- 2026-12-21: Đợt 34 (tiếp). Codex thay nút nghe tạm (browser speechSynthesis) bằng audio file thật
  qua `tools/gen_reading_audio.py` (tái dùng pipeline edge-tts của `gen_audio.py`), thêm field
  `audio`/`p_vi` vào `types.ts`, chỉ hiện audio+dịch ở màn xem lại (không lộ lúc đang làm bài).
  Claude Code tự kiểm độc lập: ffprobe xác nhận file đúng chuẩn AAC mono 24kHz; phát hiện script bị
  dừng giữa chừng khi chạy — đã tạo xong 4/9 file audio cho `reading_p4.json` nhưng chưa kịp ghi
  field `audio` vào JSON cho bất kỳ bài nào trong 9 bài (ghi file xảy ra trước, ghi JSON xảy ra sau
  khi xong cả phần, nên bị crash giữa chừng là mất trắng phần ghi JSON dù file âm thanh đã có) — tự
  chạy lại `tools/gen_reading_audio.py` (script tự bỏ qua file đã tồn tại) để sinh nốt 5 file còn
  thiếu và ghi đủ field `audio` cho cả 9 bài. check:data+build PASS sau khi sửa.
- 2026-12-21: Đợt 35. Codex hoàn tất viết giải thích chuẩn cho 766 câu Ngữ pháp còn lại (giao từ
  Đợt 33/35) chỉ trong vài giờ. Claude Code tự kiểm độc lập bằng cách so snapshot `grammar.json`
  trước (commit `7fc07f9`) và sau: xác nhận đúng 766 câu đổi field `e`, 0 field nào khác bị đổi
  (đáp án `a` giữ nguyên 100%), 0 câu còn sót định dạng cũ. Đọc mẫu ngẫu nhiên 6 câu (câu hỏi đuôi,
  cụm giới từ, thì động từ) xác nhận nội dung giải thích đúng ngữ pháp và khớp chữ cái đáp án. Tổng
  3822/3822 câu Ngữ pháp giờ đã có giải thích chuẩn Đáp án/Giải thích/Dịch.
- 2026-12-21: Đợt 36. Chủ dự án yêu cầu lên task mới cho Codex: quét bổ sung Từ vựng mới từ các
  đợt nội dung vừa thêm (1210 câu Ngữ pháp Đợt 30, 766 giải thích Đợt 35, 13 bài Đọc Đợt 34) vào
  `vocab_learn.json` (862 từ đơn + 307 cụm từ hiện có). Viết task `dot36` nêu rõ phạm vi quét ưu
  tiên, format thêm mục mới, quy tắc không bịa nghĩa/không sửa mục cũ.
- 2026-12-21: Đợt 36 (tiếp). Codex hoàn tất quét bổ sung Từ vựng: 341 từ đơn + 143 cụm từ/thành
  ngữ mới (từ 3224 câu Ngữ pháp `g_adv_*`/`g_` id>2612 và 23 bài Đọc mới), kho từ vựng 862→1203 từ
  đơn, 307→450 cụm từ. Claude Code tự kiểm độc lập: so object xác nhận toàn bộ dữ liệu cũ giữ
  nguyên (prefix khớp 100%, đúng thứ tự/ID), không phát sinh thêm trùng lặp (case-insensitive) so
  với trước, đọc mẫu ngẫu nhiên nội dung mới xác nhận có câu ví dụ thật lấy từ nguồn, nghĩa tiếng
  Việt chính xác (vd "ecotourism", "slippery slope", "spill the beans"...). check:data (6508 id) +
  build PASS. Đã commit, chưa push.
- 2026-12-21: Đợt 36 (lượt 2, mở rộng toàn kỹ năng). Theo yêu cầu chủ dự án, Codex quét lại toàn bộ
  22 file nội dung (Ngữ pháp, Đọc, Nghe, Nói, Viết, cả 4 bộ Từ vựng v1-v4), không giới hạn phần mới
  nữa, thêm 1180 từ đơn + 346 cụm từ (1203→2383 từ, 450→796 cụm, tổng 3179 mục). Claude Code tự
  kiểm độc lập: so object xác nhận 1203 từ + 450 cụm cũ giữ nguyên 100% (đúng thứ tự/ID), 0 trùng
  lặp phát sinh ngoài 5 cặp khác-nghĩa-khác-từ-loại có chủ đích (book/water/wave/point/plant — đã
  đối chiếu nghĩa đúng như báo cáo), 0 câu ví dụ còn sót chỗ trống chưa điền. check:data (8034 id,
  g/r1-4/l1-4 không đổi) + build PASS. QC trực tiếp trên app thật qua Chrome headless (CDP, khung
  430×932): mở màn "Từ vựng mỗi ngày", làm quiz 30 câu (6 đáp án/câu, không lỗi console), mở "Xem
  danh sách" xác nhận hiện đúng "3179 từ và cụm từ", tìm kiếm từ mới "sedentary" ra đúng 1 kết quả.
  Không phát hiện vấn đề hiệu năng/hiển thị với kho dữ liệu lớn hơn nhiều. Đã commit, đã push lên
  `main`, GitHub Actions deploy PASS.
- 2026-12-21: Đợt 37. Chủ dự án báo lỗi nặng kèm ảnh chụp: câu "Dick ___ moustache..." app tô đúng
  đáp án B ("used to have") nhưng khung giải thích lại ghi "Đáp án C". Claude Code xác nhận nguyên
  nhân bằng code: `shuffleOpt()` (`src/data.ts`, gọi từ `startSession` trong `App.tsx`) xáo ngẫu
  nhiên thứ tự hiển thị 4 lựa chọn Ngữ pháp mỗi lần vào luyện tập (tính năng cố ý, chống học thuộc
  vị trí chữ cái) — nhưng field `e` lại viết cứng 1 chữ cái cố định theo thứ tự gốc, nên gần như
  luôn sai so với màn hình thực tế (chỉ đúng khi may mắn xáo trúng vị trí cũ). Quét bằng regex xác
  nhận đây là lỗi toàn bộ: cả 3822/3822 câu Ngữ pháp hiện tại đều ghi chữ cái cố định trong `e`,
  không riêng phần Đợt 33/35. Viết task `dot37` yêu cầu Codex viết lại toàn bộ `e` theo chuẩn mới:
  không bao giờ dùng chữ cái A/B/C/D, gọi tên lựa chọn bằng nguyên văn chữ; đồng thời phục hồi mức
  độ chi tiết đầy đủ (phân tích từng lựa chọn đúng/sai, không tóm tắt 1 câu ngắn) như tài liệu gốc
  chủ dự án đã soạn, kèm 2 script tự kiểm tra bắt buộc (không còn chữ cái, giải thích phải chứa
  nguyên văn đáp án đúng) trước khi báo xong.
- 2026-12-21: Đợt 38. Chủ dự án phản ánh "toàn bộ website đang chưa cân đối kích thước các button,
  hiển thị bị lỗi" (không kèm ảnh cụ thể lần này) + yêu cầu riêng: đổi tên nhóm chủ đề Nghe Part 1
  từ "Có audio · Bộ N" thành "Bộ đề N" (bỏ chữ "Có audio"). Claude Code tự sửa thẳng phần đổi tên
  (nhỏ, rõ ràng, chỉ đổi 1 string trong `getTopicsRaw`/`data.ts`), build + kiểm qua Chrome headless
  (CDP) xác nhận cả 22 "Bộ đề" hiển thị đúng. Đã tự kiểm nhanh ~15 màn hình (trang chủ, danh sách
  chủ đề các kỹ năng, màn làm bài/xem lại Ngữ pháp, Thi thử, CEFR, chọn phiên bản Đọc/Nghe, màn làm
  bài Nghe có audio) ở 430px và 1440px, không thấy button nào vỡ layout rõ ràng — chỉ thấy thanh nút
  nổi `.dock` che một phần câu hỏi khi cuộn dở nhưng có vẻ là thiết kế cố ý. Viết task `dot38` giao
  Codex rà soát có hệ thống hơn: đọc lại toàn bộ CSS button (`styles.css`, các class `.btn/.opt/
  .dock/.examRow/.tag/.skillTile`), kiểm nhiều độ rộng (360-1920px) và cả 2 theme, báo lại cụ thể
  lỗi tìm thấy kèm ảnh, hoặc báo nếu không tìm thấy gì để xin chủ dự án chụp ảnh cụ thể hơn.
- 2026-12-21: Đợt 38 (vòng 2-4). Codex bận task 37, chủ dự án nhờ Claude Code tự hỗ trợ nốt phần rà
  soát button. Vòng 2: mở rộng kiểm tra qua Chrome headless (CDP) ra 360/375/768px, cả 2 theme, cỡ
  chữ "Rất lớn" — chưa tìm thêm lỗi rõ ràng. Vòng 3: chủ dự án gửi 3 ảnh chụp desktop cụ thể, tìm ra
  2 lỗi thật bằng số đo CDP (không chỉ nhìn ảnh): `.dock` dùng CSS Grid, cột trống không co lại khi
  có phần tử chiếm trọn hàng (`grid-column:1/-1`) cùng cấp, để lại khoảng trắng chết ở màn rộng
  (>1000px) — đổi sang Flexbox; `.why` bị chia 2 cột hẹp khi nhét 2 khối nội dung dài (gợi ý trả
  lời/bản dịch/thứ tự đúng Đọc P2) — thêm class `.why.col` xếp dọc cho 5 chỗ bị ảnh hưởng. Đổi tên
  nhóm chủ đề Đọc Part 1 từ "Bộ đề X – Bài Y" (số Bài lặp lại theo từng bộ, rối) sang "Bài 1..20"
  tuần tự khớp huy hiệu. Vòng 4: chủ dự án gửi thêm 1 ảnh, phát hiện câu Từ vựng Phần 3 (điền từ vào
  chỗ trống giữa câu) bị tách thành 3 khối xếp chồng do select dùng CSS chung `width:100%` — thêm
  class `blank-select` co theo nội dung để câu chảy liền mạch 1 hàng. Mỗi vòng đều tsc+build+
  check_data PASS, đã git push `main`, GitHub Actions deploy PASS.
- 2026-12-22: Đợt 37 (deploy). Chủ dự án báo Codex đã xong, nhờ deploy. Claude Code QC độc lập trước
  khi push (không chỉ tin báo cáo của Codex): chạy `check_data.py` với assertion mới PASS cho cả
  3822 câu, đọc mẫu ngẫu nhiên xác nhận hết chữ cái A/B/C/D, test trực tiếp qua Chrome headless
  (chọn đáp án Ngữ pháp sau khi đã bị xáo vị trí, xác nhận tô đúng màu + lời giải khớp nguyên văn
  đáp án hiển thị, không phụ thuộc vị trí). tsc+build+check_data PASS (8034 id, chỉ field `e` đổi).
  Đã git push `main`, GitHub Actions deploy PASS. Codex có ghi nhận 112 câu cần rà lại nội dung
  chuyên môn (không phải lỗi định dạng đã sửa) — chưa phải lỗi, chờ chủ dự án xem khi rảnh.
- 2026-12-22: chủ dự án đưa `BA_TONG_HOP_FIX_VA_NANG_CAP.md` (1 agent khác rà soát độc lập), nhờ lên
  task fix. Claude Code (BA/QC) tự đọc lại code xác nhận từng claim trước khi viết task (không chép
  nguyên văn tài liệu): xác nhận đúng cả 11 điểm (3 P0, 5 P1, 3 P2 + 1 UI) bằng cách đọc code/đếm số
  liệu trực tiếp trong dữ liệu, phát hiện 1 điểm tài liệu nói hơi quá (`FIX-06`: app đã có sẵn 1 số
  disclaimer "ước tính", không thiếu hoàn toàn). Mở 3 task mới: `dot39` (P0 — Thi thử thiếu cấu phần
  đề thật/tỉ lệ đề thật thấp/khóa nút giữa giờ, ưu tiên cao), `dot40` (P1 — đồng hồ audio "Chậm" sai,
  nhãn số từ Email 1 sai, rubric chấm AI, đề thiếu part, tài liệu lỗi thời), `dot41` (P2 — thiếu bản
  dịch Đọc P3/P4, thiếu giải thích Nghe P1, file thừa, UX màn xem lại dài). Chưa code gì, chờ Codex.

- **2026-12-22 · QC Đợt 39/40/41 (Codex đã triển khai).** Claude Code (BA/QC) không chỉ tin báo cáo
  tự thuật của Codex trong 3 file task mà rà lại bằng công cụ: đọc diff từng file nguồn liên quan
  (`src/data.ts`, `App.tsx`, `Runner.tsx`, `audio.ts`, `QuestionBody.tsx`, `scoring.ts`, `storage.ts`,
  `types.ts`, `ResultView.tsx`, `WritingClubPractice.tsx`, `timing.ts` mới, `sw.js`, `check_data.py`),
  chạy `tsc -b`, `npm run build`, `python3 tools/check_data.py` (8034 id) và `npm run test:regression`
  (4/4 PASS, đọc cả nội dung bài test xác nhận không hời hợt). Tự tính tay số liệu "60 mục/23 real"
  trong báo cáo FIX-01/FIX-02 khớp đúng công thức trong code. Tự đếm lại bằng script số `p_vi`
  (16/56 P3, 12/58 P4) và `e` Nghe P1 (283/283) — khớp đúng báo cáo Codex, không chênh. Xác nhận
  `grammar.json` không bị đụng vào (112 câu Đợt 37 vẫn chờ chuyên môn như yêu cầu). Phát hiện 10 hội
  thoại Nghe P1 được Codex khôi phục từ Word nguồn (bị cắt trước đó) kèm sinh lại 20 file audio +
  mốc từ — đối chiếu `ffprobe` xác nhận file mới khớp script mới, không phải audio cũ không khớp.
  Xác nhận `listening_extra.json` xóa sạch, không còn tham chiếu nào trong `src/`. Không phát hiện
  sai lệch nào giữa báo cáo và thực tế code/dữ liệu. Cập nhật `TASKS.md` hàng 39/40/41 sang trạng
  thái QC với ghi chú chi tiết, `git push` lên `main` để deploy (chỉ gồm thay đổi của Đợt 39-41, không
  đụng các file rời rạc chưa commit từ trước của phiên khác).

- **2026-12-22 · Đợt 42 (fix): Đọc Part 2 trống trơn khi thi thử.** Chủ dự án báo khi thi thử gặp 1
  đề "Phần 2 · Tính liên kết văn bản" không có câu nào để kéo thả. Claude Code (BA/QC) rà toàn bộ
  92 bài `reading_p2.json` bằng script — không bài nào thiếu nội dung, không trùng ID, loại trừ lỗi
  dữ liệu. Lần theo code tìm ra lỗi thật: `it.ord || [0,1,2,3,4]` ở cả `App.tsx` (lúc chuẩn bị phiên)
  và `QuestionBody.tsx` (lúc hiển thị) không tự thay mặc định nếu `ord` từng bị lưu thành mảng rỗng
  `[]`, vì JavaScript coi `[]` là giá trị "có" với toán tử `||`, khiến toàn bộ khu kéo thả (kể cả dòng
  hướng dẫn) không render gì cả — đúng hiện tượng chủ dự án thấy. Được yêu cầu trực tiếp "kiểm tra và
  fix", Claude Code tự sửa: đổi điều kiện sang kiểm tra đúng `ord.length === 5`, áp dụng ở cả 2 nơi
  (nơi hiển thị tự chữa luôn cho phiên đã lỡ lưu hỏng từ trước, không cần người dùng xoá dữ liệu).
  Xác nhận bằng Chrome headless (CDP): tiêm thẳng `aptis_active_v1` với `ord: []` vào localStorage,
  tải lại trang — trước khi sửa sẽ trống, sau khi sửa hiện đủ 5 câu trong khu kéo thả (đếm DOM xác
  nhận). `tsc`+`build`+`check_data.py` (8034 id)+`npm run test:regression` (4/4) đều PASS. Thêm hàng
  42 vào `TASKS.md`, chờ `git push` để deploy.

- **2026-12-22 · Đợt 43 (mở task): giải thích Ngữ pháp bị lặp câu.** Chủ dự án gửi ảnh chụp câu
  `g_0229` ("The cat jumped ___ the chair."), hỏi vì sao đoạn giải thích lặp đi lặp lại cùng 1 câu.
  Claude Code (BA/QC) đọc câu trong `grammar.json`, xác nhận đúng: câu lý do của đáp án đúng ("Giới từ
  'onto' diễn tả chuyển động...") bị dán lại nguyên văn thêm 2 lần nữa trong phần phân tích "into" và
  "on". Quét script toàn bộ 3.822 câu để biết quy mô thật (không chỉ tin 1 câu lẻ): 1.673/3.822 (44%)
  có ít nhất 1 câu con >15 ký tự lặp y hệt trong cùng giải thích — lỗi hệ thống của script Đợt 37, do
  dán lại câu giải thích đáp án đúng vào phần phân tích từng lựa chọn sai thay vì viết lý do riêng cho
  từng lựa chọn. Không sai đáp án/ngữ pháp, chỉ là lỗi chất lượng văn bản (khó đọc, lặp máy móc). Mở
  `dot43-loi-lap-cau-giai-thich-ngu-phap.md`, thêm hàng 43 vào `TASKS.md`, đề nghị thêm assertion chặn
  tái diễn vào `check_data.py`. Chưa code, chờ Codex viết lại 1.673 câu bị lỗi.

- **2026-12-22 · Đợt 43 (mở rộng phạm vi): xuống hàng theo 3 đoạn cho toàn bộ Ngữ pháp.** Chủ dự án
  góp ý thêm: giải thích đang dồn hết thành 1 hàng rất dài, khó đọc — cần xuống hàng khi nội dung khác
  nhau. Hỏi lại phạm vi/cấu trúc qua `AskUserQuestion`, chủ dự án chọn: áp dụng cho toàn bộ 3.822 câu
  (không chỉ 1.673 câu đang sửa lỗi lặp), cấu trúc 3 đoạn (Giải thích đáp án đúng / Phân tích từng lựa
  chọn / Dịch), không xuống hàng riêng cho từng lựa chọn. Claude Code cập nhật trước phần hạ tầng an
  toàn (không đổi hành vi hiện tại): `QuestionBody.tsx` tách `e` theo `\n\n` thành các `<p>` trong
  `.why.col` — kiểm bằng Chrome headless xác nhận dữ liệu cũ (1 đoạn) vẫn hiện y hệt như trước, dữ
  liệu mẫu 3 đoạn hiện đúng 3 `<p>` tách bạch, không có `tsc`/`build`/`check_data` nào gãy vì data
  chưa đổi. Cập nhật chuẩn `CLAUDE.md`/`AGENTS.md` và mở rộng AC `dot43` cho Codex: viết lại toàn bộ
  3.822 câu theo cấu trúc 3 đoạn, gộp chung với yêu cầu hết lặp câu, kèm thay đổi tương ứng cho
  `check_data.py` (đổi assertion cấm `\n` thành yêu cầu đúng 2 lần `\n\n`). Chưa đổi `grammar.json`.

- **2026-12-22 · Đợt 44 (mở task + fix nhỏ): Nghe Part 3 thiếu nút Man first/Woman first.** Chủ dự án
  gửi 2 ảnh mockup thiết kế gốc (chủ đề ACTORS) có thanh chuyển "Man first/Woman first" cạnh nút Play,
  hỏi layout hiện tại đã có chưa. Claude Code (BA/QC) đọc file đặc tả
  `Source de thi/Source App/Listening - Ghep y kien.docx` (bảng Man first/Woman first cho từng câu,
  quy tắc đảo vai Man↔Woman giữ nguyên Both), xác nhận app thật sự chưa có nút này. Trước khi kết luận
  có phải lỗi sai đáp án diện rộng không (rủi ro chính chủ dự án lo ngại: giọng đọc sai thứ tự thì
  toàn bộ đáp án sai theo), đọc lại `tools/gen_audio.py:201` xác nhận giọng gán cố định đúng theo nhãn
  M/W (không lẫn), rồi đọc kỹ từng câu trong cả 14 bài `listening_p3.json` (56 câu) đối chiếu lời
  thoại thật — khớp đúng 13/14 bài. Phát hiện `l3_0013` (music) câu 2 "Taste in music..." để Both
  nhưng chỉ Woman nói, câu 3 "Music is a universal language" để Woman nhưng Man có đồng tình ở câu
  cuối — trích dẫn nguyên văn để xác nhận trước khi sửa trực tiếp 2 giá trị `a` (diff tối thiểu, chỉ
  đổi đúng 2 số). `tsc`+`build`+`check_data` (8034 id) PASS. Mở `dot44-nghe-p3-nut-chon-man-first-
  woman-first.md` cho phần còn lại (thêm nút chọn + sinh audio đảo vai thật cho 14 bài, không suy luận
  được bằng code) — việc lớn, để Codex làm, kèm bảng xác nhận cấu hình mặc định hiện tại của từng bài
  (Man first/Woman first) để không đổi hành vi mặc định khi thêm tính năng.

- **2026-12-22 · QC Đợt 43/44 (Codex đã triển khai).** Chủ dự án báo đã xong, Claude Code (BA/QC)
  rà lại độc lập, không chỉ tin báo cáo tự thuật trong 2 file task. Đợt 43: tự quét script toàn bộ
  3.822 câu `grammar.json`, xác nhận 0 câu còn lặp nguyên văn (từ 1.673) và 0 câu sai cấu trúc 3 đoạn;
  đọc lại nguyên văn `g_0229`/`g_0021`/`g_0022` xác nhận chất lượng tốt hơn, mỗi lựa chọn sai có lý do
  riêng, không còn dán lại câu đáp án đúng. Đợt 44: đọc diff `App.tsx`/`QuestionBody.tsx`/
  `Runner.tsx`/`storage.ts`/`types.ts`, xác nhận cơ chế hoán nhãn hiển thị nhưng giữ nguyên chỉ số
  chấm điểm gốc là thiết kế đúng (không cần sửa `grade()`, tương thích phiên cũ); đối chiếu `ffprobe`
  thật trên 2 file audio đảo vai khớp đúng báo cáo; kiểm bằng Chrome headless xác nhận cấu hình mặc
  định đúng (phát hiện và tự sửa 1 lần nhiễu do cache localStorage từ test trước, không phải lỗi
  thật), đổi sang "Woman first" thấy dropdown đảo đúng nhãn+giá trị, trả lời đúng khóa gốc vẫn chấm
  đúng 4/4. `tsc`+`build`+`check_data`(8034 id)+`test:regression`(5/5) đều PASS cho cả 2 đợt. Cập nhật
  `TASKS.md` hàng 43/44 sang trạng thái QC với ghi chú độc lập của Claude Code (không chỉ chép báo cáo
  Codex). Chưa push — chờ xác nhận bước tiếp theo.
