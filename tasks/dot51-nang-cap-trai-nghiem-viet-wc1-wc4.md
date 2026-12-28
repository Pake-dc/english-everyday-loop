# Đợt 51 — Nâng cấp trải nghiệm luyện Viết (wc1–wc4) theo ảnh mẫu

## Bối cảnh

Chủ dự án gửi 3 ảnh để so sánh:
1. `Writing.docx` (nguồn gốc) — đề "Technology Club (Phiên bản 2)" đầy đủ Q1/Q2 + gợi ý.
2. "Giao diện đang có" — màn luyện tập Part 4 hiện ra ô "Nhập điểm AI chấm (0–50)",
   nút "Cách gửi ảnh này cho AI chấm": người học phải tự viết bài ở nơi khác, chụp màn
   hình, nhờ AI ngoài chấm, rồi tự gõ điểm vào app.
2. "Giao diện cần trình bày" — một web luyện Aptis khác, có: đồng hồ đếm giờ, chọn
   "Phiên bản" ngay trong lúc làm, 2 chế độ "Tự viết"/"Điền theo khung", trình soạn thảo
   có định dạng (B/I/U/gạch ngang), đếm từ theo thời gian thực, khối "Chưa biết mở đầu?
   Thử 1 câu này" tách riêng khỏi bài mẫu đầy đủ, nút "Dịch" bên cạnh "Gợi ý trả lời",
   nút "Dịch bài & từ vựng" cho toàn bài, mục "Mẹo Writing Part N" gấp mở được, bôi đen
   1 từ để tra nghĩa nhanh.

**Phát hiện quan trọng khi QC (đã xác minh bằng dữ liệu thật, không đoán):** app hiện có
**2 hệ thống Viết song song**, không phải 1:

| | `w1`–`w4` ("Đề thi thật") | `wc1`–`wc4` ("Thư viện Club") |
|---|---|---|
| Nguồn dữ liệu | `exams_writing_speaking.json` (dùng chung với Thi thử) | `writing_club_p1..4.json` |
| Cách chấm | Viết ở ngoài → chụp ảnh → nhờ AI ngoài chấm → tự nhập điểm 0–50 vào ô | Không chấm điểm; chỉ có ô tự viết + bài mẫu để đối chiếu |
| Trình soạn thảo | Không có (chỉ có ô nhập điểm) | **Đã có `<textarea>` thật + đếm từ sống** (`AnswerBox`, `src/components/WritingClubPractice.tsx:33`) |
| Gợi ý mở đầu riêng | Không có | **Đã có ở wc2/wc3** (field `opening_hint`), **wc4 thì chưa** |
| Bài mẫu đầy đủ | Không có trong luyện tập (chỉ "Gợi ý câu trả lời" dùng `writing_hints.json` cho chat Q&A) | Có, qua `<Reveal label="Xem bài mẫu">` |
| Đồng hồ đếm giờ | Không có khi luyện tập riêng lẻ (chỉ có trong Thi thử, qua `run.end`/`Runner.tsx:24`) | Không có |

→ Ảnh "giao diện đang có" chủ dự án chụp là **hệ `w4` cũ** (nhãn "Đề 4 · Part 4 · Viết thư
trang trọng và không trang trọng"). Hệ `wc4` ("Thư viện Club · Part 4") — đúng bài
"Technology Club" lấy từ `Writing.docx` — **đã gần với ảnh mẫu hơn nhiều** (có ô viết thật,
đếm từ, bài mẫu) nhưng vẫn thiếu phần lớn tính năng trong ảnh "cần trình bày".

## Đã chốt: gộp quy tắc chấm điểm giữa `w1-w4` và `wc1-wc4` (Claude đã tự làm trực tiếp)

Chủ dự án đã trả lời rõ: *"lấy website theo ảnh làm chuẩn, mọi nội dung viết sẽ cần cap màn
hình và qua app viết để chấm, chúng ta chỉ để ô trống để tự làm; tương tự như Nói là sau
nhập điểm thì mới hiển thị gợi ý"* — tức **không gộp 2 hệ dữ liệu** (`w1-w4` và `wc1-wc4`
vẫn là 2 nguồn JSON riêng như cũ), nhưng **thống nhất 1 quy tắc chấm**: viết tự do → chụp
ảnh → nhờ AI ngoài chấm → nhập điểm — và **chỉ hiện gợi ý/bài mẫu sau khi đã nhập điểm**,
giống hệt cách `Speaking` (`s1-s4`, `SpeakingHints`) đã làm từ trước.

**Phần này ĐÃ LÀM XONG, đã deploy**, không cần Codex làm lại:
- Chuyển `AiSendHelp` và `ScoreInput` từ chỗ riêng (private, chỉ dùng nội bộ
  `QuestionBody.tsx`) thành **export từ `WritingClubPractice.tsx`**, dùng chung cho cả 2 hệ.
- `wc1-wc4`: thêm khối `ScoreBlock` (gồm `AiSendHelp` + `ScoreInput`) vào cuối mỗi bài; gắn
  `<Reveal label="Xem bài mẫu">`/"Gợi ý trả lời" sau điều kiện `hasScore(draft.answers)` (chỉ
  hiện khi đã nhập điểm số). Riêng `<Reveal label="Gợi ý mở đầu">` (wc2/wc3) **vẫn hiện ngay**,
  không khoá theo điểm — vì đây là gợi ý cách bắt đầu viết, không phải đáp án đầy đủ.
- `w1-w4`: `WritingHints` (dùng cho dạng chat hỏi-đáp ở w1/w3) trước đây hiện ngay khi vào bài
  — nay cũng khoá theo `typeof it.a.score === 'number'`, đồng bộ với `wc*` và với `Speaking`.
- Đã QC bằng Chrome thật (headless + CDP): xác nhận trước khi nhập điểm không thấy "Xem bài
  mẫu"/"Gợi ý trả lời" ở cả wc1 và wc4, sau khi gõ điểm vào ô thì hiện ra ngay; `tsc`/`build`/
  `check_data.py`/`test:regression`/`test:vstep`/`check:counts` đều PASS.

Việc Codex cần làm ở đợt này chỉ còn là **nâng cấp giao diện/tính năng** bên dưới (mục 1-8),
KHÔNG cần động vào phần chấm điểm/khoá gợi ý nữa (đã xong).

## Giới hạn kỹ thuật cần biết trước khi nhận task

App này là site tĩnh (Vite build → GitHub Pages), **không có server, không gọi API AI nào**
(đã rà toàn bộ code, chỉ thấy `import.meta.env.VITE_MEDIA_ROOT` cho audio/ảnh, không có
key AI nào). Vì vậy:
- **"Dịch" / "Dịch bài & từ vựng"** trong ảnh mẫu rất có thể là gọi API dịch thật — ở đây
  **không làm được live**, phải thay bằng **bản dịch tiếng Việt soạn sẵn** lưu trong JSON
  (coi như 1 field mới `model_answer_vi` to go with `model_answer`, do BA chuẩn bị nội
  dung, Codex chỉ cần hiển thị theo field có sẵn).
- **"Bôi đen 1 từ để tra nghĩa"** cần một bộ từ điển hoặc API tra từ — **không nằm trong
  phạm vi đợt này** (không có nguồn từ điển sẵn), đề xuất bỏ qua, có thể làm sau nếu chủ
  dự án tìm được nguồn dữ liệu từ điển phù hợp.
- **Chấm điểm AI** vẫn giữ nguyên cơ chế "tự dán sang AI ngoài rồi nhập điểm" như `w1-w4`
  đang làm (xem `QuestionBody.tsx:545` — khối "Nhập điểm AI chấm (0–50)" + hướng dẫn gửi
  ảnh) — **thêm vào `wc1-wc4`** nguyên khối này (tái dùng, không viết lại).

## Việc cần làm (tất cả là UI/logic thuần, không cần backend mới)

1. **Đồng hồ đếm giờ khi luyện `wc1-wc4`.** Hạ tầng đã có sẵn cho Thi thử
   (`run.end`/`sectionEndTime`, hiển thị ở `Runner.tsx:179`, dùng `mmss()`) — chỉ cần khi
   bắt đầu phiên luyện `wc*` (không phải Thi thử) cũng tính `end` dựa trên tổng
   `Recommended time` của các `tasks` trong bài (vd wc4: 10+20=30 phút), **tái dùng**
   component hiển thị đã có, không viết timer mới.
2. **Đếm từ hiển thị dạng "Words X / Y"** giống ảnh mẫu — `AnswerBox` đã đếm từ sống rồi,
   chỉ cần đổi cách hiển thị cho giống mẫu hơn (vị trí, label), không phải logic mới.
3. **"Gợi ý mở đầu" cho wc4** — wc2/wc3 đã có field `opening_hint` và `<Reveal label="Gợi ý
   mở đầu">`, wc4 thì thiếu field này trong dữ liệu. BA sẽ bổ sung `opening_hint` cho từng
   `tasks[]` của `writing_club_p4.json` (lấy 1-2 câu mở đầu từ `model_answer` có sẵn, không
   cần viết lại từ đầu) — Codex chỉ cần thêm `<Reveal label="Gợi ý mở đầu" text={t.opening_hint} />`
   vào `WritingClubP4Practice` (dòng tương tự wc2/wc3 đã có).
4. **Nút "Dịch" cạnh bài mẫu** — BA bổ sung field dịch tiếng Việt (`model_answer_vi`,
   `opening_hint_vi`) cho toàn bộ `writing_club_p2/p3/p4.json`; Codex thêm toggle Anh/Việt
   ngay trong `<Reveal>` (ví dụ nút nhỏ "Dịch" bật/tắt hiển thị bản `_vi` thay vì bản gốc).
5. **Chọn "Phiên bản" ngay trong lúc làm bài** (không phải màn chọn riêng trước khi vào) —
   với các bài có nhiều `variant`/`version` (như wc4 "Technology Club" có Phiên bản 1/2),
   thêm 1 dropdown nhỏ ở đầu card để nhảy sang bản khác **mà không rời màn luyện tập**
   (tái dùng cơ chế chọn phiên bản đã có ở `hasVersions`/`verChoice` trong `App.tsx`, chỉ
   đổi chỗ hiển thị).
6. **"Mẹo Writing Part N"** — khối gấp mở cuối bài, nội dung tĩnh (mẹo làm bài chung cho
   từng Part, không đổi theo từng đề). BA soạn nội dung ngắn gọn cho 4 Part (wc1–wc4), lưu
   JSON mới `writing_tips.json` (key theo part code); Codex render bằng `<details>` giống
   mẫu "Trợ giúp" đã dùng ở Kiến thức ngữ pháp (`GrammarTheory.tsx` có sẵn pattern này).
7. **"Điền theo khung" (chế độ 2, thay vì tự viết tự do)** — mức độ ưu tiên thấp hơn, cần
   thêm dữ liệu khung câu mẫu (có chỗ trống điền từ) cho từng Part; nếu làm không kịp đợt
   này, để lại thành việc riêng, không bắt buộc.
8. **"Lưu bài"/"Báo lỗi"** — không có server nên "Lưu bài" chỉ lưu nháp vào localStorage
   (giữ nội dung đang viết khi thoát giữa chừng, khác với lưu điểm/lịch sử); "Báo lỗi" có
   thể bỏ qua hoặc làm đơn giản (mở sẵn email/ghi chú cục bộ) — không ưu tiên đợt này.

## Thứ tự đề xuất

Làm theo đúng thứ tự 1 → 6 ở trên trước (thuần UI + vài field dữ liệu nhỏ, rủi ro thấp,
nhìn thấy kết quả ngay); mục 7–8 để sau nếu còn thời gian. Mục dịch (4) cần BA cung cấp
nội dung trước — Codex có thể bắt đầu mục 1–3, 5–6 song song trong lúc chờ.

## Kiểm tra bắt buộc trước khi deploy (theo CLAUDE.md)

`python3 tools/check_data.py`, `npx tsc --noEmit`, `npm run build`, `npm run test:regression`,
`npm run test:vstep`, `npm run check:counts`, cộng QC trực tiếp bằng trình duyệt (bấm thử
luồng làm bài wc1–wc4 thật, cả điện thoại lẫn desktop) trước khi báo xong.
