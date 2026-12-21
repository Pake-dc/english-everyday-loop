# dot30 — Nhập 25 chuyên đề ngữ pháp + thành ngữ từ tài liệu Google Docs, sửa lỗi lẫn ngôn ngữ trong Từ vựng

**Trạng thái:** QC xong, đã deploy · Mở ngày 2026-12-21

## Nguồn yêu cầu

Chủ dự án gửi 2 link Google Docs ("chuyên đề 1-20" và "chuyên đề 21-25" — bộ tài liệu ôn ngữ pháp
tiếng Anh dạng 25 chuyên đề luyện thi, không phải đề Aptis gốc) và yêu cầu: "kiểm tra 2 nội dung này,
tôi update vào trong hệ thống đề đang có để nâng cao bài, nếu trùng thì không cần hiển thị lại, chưa
có thì update vào giúp tôi" + "update luôn cả phần từ vựng để tăng kho từ vựng lên và học tập" + "check
lại kho từ vựng, 1 số nhóm từ vẫn còn lẫn tiếng việt và tiếng anh".

Đây là yêu cầu trực tiếp "update giúp tôi" — một lần ngoại lệ so với quy tắc BA/QC-only thường ngày
(ghi theo đúng tiền lệ ở các task dot7/9/18/20/27/28), nên Claude Code trực tiếp xử lý dữ liệu lần này
thay vì chỉ viết SPEC chờ Dev.

## Việc đã làm

### 1. Trích xuất 2 tài liệu Google Docs

Dùng 1 agent nền đọc toàn bộ 60.897 dòng của 2 tài liệu (đã tải về dạng text tại
`scratchpad/chuyende/doc1_1-20.md` và `doc2_21-25.md`), áp quy tắc nghiêm ngặt: **chỉ lấy những câu
đã có sẵn đúng 4 lựa chọn A/B/C/D + xác định rõ đáp án đúng trong tài liệu gốc; bỏ qua hoàn toàn các
bài chỉ điền từ không có lựa chọn sẵn — không tự bịa đáp án nhiễu**, đúng theo quy tắc "Không tự bịa
đáp án" trong `CLAUDE.md`.

Kết quả trích: 3331 câu có đủ 4 đáp án + đáp án đúng xác định được → lọc trùng với 2612 câu cũ trong
`grammar.json` (2032 câu trùng, bỏ qua) + 80 câu trùng lặp nội bộ giữa 2 tài liệu + 9 câu bị loại vì
vi phạm "không trùng lựa chọn" → còn lại **1210 câu mới, 100% có sẵn trong tài liệu gốc, không câu
nào tự chế**.

### 2. QC lại trước khi nhận (Claude Code, vai trò BA/QC)

- Đối chiếu toàn bộ 2612 câu cũ: xác nhận **giữ nguyên 100%, không câu nào bị đổi nội dung** (so sánh
  từng object parse JSON, không chỉ so khớp text).
- Rà 1210 câu mới: phát hiện **1 câu bị rò rỉ text của câu kế tiếp vào phần giải thích** (lỗi parser
  của agent khi tách theo dòng) — đã tự sửa cắt bỏ phần rò rỉ (`g_adv_96a577900f7a`, chủ đề "Nâng cao
  · Cấu trúc tổng hợp · Bộ 26"). Không phát hiện câu nào khác bị lỗi tương tự, không phát hiện ký tự
  escape Pandoc còn sót (`\_`, `\!`, `\>`...).
- 116 câu "Nâng cao" thiếu phần giải thích ("e" rỗng) hoá ra là lỗi **có từ trước** (đợt dot28), không
  phải do lần nhập này — ghi nhận lại để theo dõi riêng, không thuộc phạm vi sửa của task này.
- Định dạng lại 2 file JSON về đúng kiểu thụt lề gốc (agent lúc ghi dùng indent khác khiến diff git
  phồng lên hàng chục nghìn dòng dù dữ liệu cũ không đổi) để giữ lịch sử git sạch, dễ review.

**Phân bổ 1210 câu mới theo chủ đề:**
- Chủ đề hoàn toàn mới: Cấu trúc tổng hợp (459 câu, Bộ 1–26), Thành ngữ (200, Bộ 1–12), Cụm từ cố định
  (184, Bộ 1–11), Cấu tạo từ (126, Bộ 1–7), Lượng từ (79, Bộ 1–5).
- Bổ sung vào chủ đề "Nâng cao" đã có: Câu tường thuật (+61), Động từ khuyết thiếu (+34), Cụm động từ
  (+29), Thì động từ tổng hợp (+11), Mệnh đề danh từ và cấu trúc câu (+10), còn lại (Câu bị động, Đảo
  ngữ, Câu hỏi đuôi, Danh động từ, Động từ nguyên mẫu, Giả định và điều ước, Câu điều kiện, So sánh,
  Trật tự tính từ) mỗi chủ đề 1–4 câu.
- `grammar.json`: 2612 → **3822 câu**, 139 → **219 chủ đề**. Toàn bộ câu mới `"source":"own"` (biên
  soạn lại từ tài liệu ôn thi, không phải đề Aptis thật), `"status":"ready"`.

### 3. Từ vựng (public/data/vocab_learn.json)

- **Sửa lỗi lẫn tiếng Việt/Anh:** rà toàn bộ 985 mục, tìm đúng **16 mục** có nghĩa tiếng Việt ("vi")
  kèm chú thích tiếng Anh dư thừa trong ngoặc (ví dụ `"khách tham quan (visitor)"` → `"khách tham
  quan"`, `"cho phép (allow)"` → `"cho phép"`). 16 mục khác ban đầu nghi ngờ nhưng xác nhận là tiếng
  Việt không dấu hợp lệ (vd "nhanh", "xa", "cao") — không sửa. Đối chiếu từng mục trước/sau bằng script
  Python, xác nhận chỉ bớt phần tiếng Anh dư, không đổi nghĩa.
- **Trùng lặp:** phát hiện và xoá 1 cặp trùng thật ("take part in" xuất hiện 2 lần ở `vp_0083`/
  `vp_0112`), giữ bản đầu, không đổi id các mục khác. 13 cặp cùng từ khác từ loại (vd plan-n/plan-v)
  là hợp lệ, không xoá.
- **Bổ sung thành ngữ mới:** trích 184 thành ngữ từ chuyên đề 24 "Thành ngữ" (tài liệu đã giải nghĩa
  sẵn từng thành ngữ, vd "through thick and thin" = bất chấp mọi hoàn cảnh khó khăn, "spill the beans"
  = tiết lộ bí mật, "bite the bullet" = nhẫn nhục chịu đựng, "sit on the fence" = trì hoãn đưa ra quyết
  định), lọc trùng với 123 phrase cũ (không trùng cái nào) và trùng nội bộ (không có), thêm vào nhóm
  `phrases` với `pos:"idiom"`, `topic:"idiom"`, id `vp_0124`→`vp_0307`.
- `vocab_learn.json`: words giữ nguyên 862 (chỉ sửa 16 nghĩa), phrases 123 → **306**.

## Kiểm tra trước khi deploy

`npm run check:data` PASS: `g=3822, ... vocab_learn.words=862, vocab_learn.phrases=306`, tổng 6000 id
duy nhất. `npm run build` PASS.

**Lưu ý quan trọng khi QC:** tại thời điểm làm task này, Codex đang làm việc song song trên cùng
thư mục dự án (một tính năng "Dashboard/Navigation" mới chưa commit — `src/components/Dashboard.tsx`,
`Navigation.tsx`, `TopicList.tsx`, đổi font, thêm `book.svg`...). Claude Code (BA/QC) đã **cô lập commit
của task này, chỉ `git add` đúng 3 file `grammar.json`/`vocab_learn.json`/`part_counts.json`**, không
đụng tới bất kỳ file nào khác đang dở dang của Codex, để tránh commit nhầm code chưa xong/chưa test
của người khác. Phần việc của Codex vẫn còn nguyên trong working tree (chưa add/chưa commit), chờ
Codex tự commit khi xong.

## Việc còn tồn đọng (báo lại chủ dự án)

- Phần đầu chuyên đề 1 ("complete sentences using forms of verbs in brackets") chỉ có đáp án đúng,
  không có lựa chọn A/B/C/D sẵn trong tài liệu gốc → đã **bỏ qua hoàn toàn**, không đưa vào hệ thống.
  Nếu muốn dùng dạng bài này, cần chốt trước: giữ nguyên dạng điền từ tự luận (cần đổi UI khác hẳn
  trắc nghiệm hiện tại) hay chuyển sang trắc nghiệm (khi đó cần ai đó soạn 3 đáp án nhiễu, Claude sẽ
  không tự bịa).
- 116 câu "Nâng cao" thiếu phần giải thích ("e" rỗng) có từ đợt dot28 trước, không phải lỗi mới — nêu
  ra để chủ dự án biết, có thể xử lý ở 1 task riêng.
- Vocab mới 184 thành ngữ đưa luôn vào chung pool "Từ vựng mỗi ngày" (ảnh hưởng tỷ lệ 30/50 câu) —
  chưa tách riêng theo yêu cầu đặc biệt nào, nếu muốn 1 mục luyện riêng "Thành ngữ" thì cần task khác.

## Tích hợp với layout Đợt 31 (Codex)

Chủ dự án yêu cầu cập nhật layout mới và xử lý lại Đợt 30. Đối chiếu commit nhập dữ liệu: toàn bộ 2612 câu cũ giữ nguyên từng object, 1210 ID mới có đủ bốn phương án. Rà lại theo câu hỏi chuẩn hóa phát hiện 2 bản đã phát hành trùng nội dung/đáp án với câu cũ (`g_adv_c3829d57dcc4`, `g_adv_8b81270a1a9b`). Gắn `duplicateOf` để không chọn trong lượt luyện/thi mới, vẫn tra cứu theo ID gốc khi khôi phục phiên hoặc xem lịch sử. Tổng 3822 bản ghi, 3820 câu hoạt động, 219 chủ đề.

Hiển thị `idiom` thành “thành ngữ”, `pron` thành “đại từ” trên Sổ tay. Chuyển tiến độ mục `vp_0112` đã gộp sang `vp_0083` khi đọc localStorage, kể cả lượt trắc nghiệm đã lưu. Rà các nghĩa đã sửa phát hiện `course` và `addition` chứa nghĩa của cụm từ tương ứng; tách lại `course`/`of course` và `addition`/`in addition` dựa trên chú thích đã có trước nhập liệu, không thêm nghĩa suy đoán. Bổ sung ID `vp_0308` cho `of course`. Pool mới có 862 từ và 307 cụm từ (1169 mục), gồm nguyên 184 thành ngữ mới.

Kiểm tra `npm run check:data` (6001 ID) và `npm run build` đều PASS. Chrome bản build 430×932 và 1440×900 khớp layout bàn giao, hiển thị đúng 219 chủ đề; tìm Thành ngữ không dấu, chấm câu 4 lựa chọn, phục hồi phiên chứa câu trùng cũ, chuyển tiến độ từ trùng, khôi phục quiz 30 câu chứa ID cũ, tra cứu thành ngữ và hoàn thành quiz 50 câu đủ 6 đáp án, không lặp từ đều PASS. Chuyển bản tích hợp sang QC thiết bị thật.
