# Đợt 33 — Giải thích ngữ pháp chuẩn hoá, audio Nghe chậm thật + dịch, Viết 4 nút

Trạng thái: **Đang làm dở** (nhiều phần lớn, xử lý tuần tự/song song qua agent nền).

## Yêu cầu gốc (chủ dự án, 2026-12-21)
1. Giải thích (field `e`) của TOÀN BỘ câu Ngữ pháp (3822 câu) phải theo chuẩn thấy trong 2 tài liệu
   Google Docs: nêu đáp án đúng + **Giải thích/Căn cứ** (dựa vào dấu hiệu nhận biết/quy tắc ngữ pháp,
   không chỉ nói chung chung "theo nghĩa") + **Dịch** câu đầy đủ sang tiếng Việt.
2. 2 nhóm "Nâng cao" còn là catch-all hỗn tạp (`Cấu trúc tổng hợp` ~459 câu, `Thì động từ tổng hợp`
   ~100 câu) — tách lại từng câu vào đúng 1 trong 47 thẻ chủ đề đã có (giống cách đã làm với
   thì hiện tại/quá khứ/tương lai, So sánh ở Đợt 32).
3. Nghe: rà lại toàn bộ cơ chế tô sáng transcript theo từng từ (Đợt 32 báo còn vài bài rơi về ước
   lượng); tạo 1 bộ audio "Chậm" MỚI đọc chậm & rõ hơn thật (không phải tua `playbackRate` như cũ);
   thêm bản dịch tiếng Việt kèm transcript.
4. Viết: chia theo 4 nút Part 1-4 (ảnh mẫu), đối chiếu `Source de thi/Source App/Writing.docx`.
5. Thêm nút "Dịch" ở mọi nơi có nội dung tiếng Anh.

## Đã xong (code, tự kiểm chứng kỹ trước khi báo)

### 3a. Sửa lỗi tô sáng transcript theo từng từ (Nghe)
- Audit toàn bộ 391 bài: xác nhận **không thiếu dữ liệu** (100% có audio + file mốc từ
  `audio_words/*.json`) — lỗi nằm ở thuật toán ghép chữ-hiển-thị với mốc edge-tts, không phải thiếu
  dữ liệu.
- Mô phỏng bằng Python để tìm nguyên nhân chính xác, phát hiện 2 lỗi riêng của edge-tts:
  - Dấu gạch ngang đứng 1 mình có khoảng trắng 2 bên (vd `"... here — the door..."`) không sinh
    sự kiện `WordBoundary` (bị đếm nhầm là 1 "từ" theo cách tách khoảng trắng cũ).
  - edge-tts đôi khi gộp 2 từ liền (tên riêng như "Main Street") thành 1 mốc, hoặc tách 1 từ có gạch
    ngang dính liền (`"anywhere—whether"`) thành 2 mốc.
- Viết lại `alignWordsToLines` (`src/audio.ts`) + cách render transcript (`src/components/
  QuestionBody.tsx`) để xử lý đúng cả 2 trường hợp trên (tách gạch ngang thành token riêng, 1 mốc có
  thể phủ nhiều token hiển thị liền kề).
- Kiểm bằng script Node chạy đúng logic đã port sang TypeScript trên toàn bộ 391 bài thật:
  **390/391 khớp hoàn hảo** (không còn rơi về ước lượng). 1 bài còn lại (`l1_0262`) là lỗi nội dung
  gốc (script Part 1 lẽ ra độc thoại nhưng lại có nhãn người nói "Man:"/"Shop assistant:" lẫn vào —
  phát hiện thêm 17 bài Part 1 khác cũng có nhãn này, chỉ 1 bài gây lệch mốc; cần chủ dự án xác nhận
  có đúng ý hay không, xem mục "Cần xác nhận" bên dưới).
- Test lại trên trình duyệt thật (Chrome headless, khung điện thoại): bài "What is not original?"
  (có câu chứa gạch ngang y hệt ca lỗi) giờ tô sáng đủ 54/54 từ, không còn rơi về chữ thường.

### 3b. Audio "Chậm" — bộ audio thật, không phải tua lại
- `tools/gen_audio.py`: thêm `RATE_SLOW = "-35%"`, sinh thêm bộ audio + mốc từ riêng
  (`<id>_slow.m4a`, `audio_words/<id>_slow.json`) cho toàn bộ 391 bài Nghe, song song với bộ bình
  thường (không đụng bộ cũ).
- `src/audio.ts` (`AudioController.play`): khi chọn "Chậm", phát thẳng file `_slow.m4a` thật
  (`playbackRate=1`, không tua) + lấy đúng mốc từ `_slow.json`; nếu 1 bài chưa kịp có bản `_slow`
  (đang sinh dở) thì tự động rơi về tua `playbackRate=0.75` như cũ, không vỡ.
- Đổi nhãn nút "Chậm · 0.75×" → "Chậm · rõ hơn" cho đúng bản chất mới.
- Đang chạy nền sinh đủ 391 bài × bản Chậm (ước tính xong trong vài chục phút nữa do giới hạn tốc
  độ API TTS) — `tools/gen_audio.py` giờ sinh cả Bình thường lẫn Chậm mỗi khi chạy lại sau này.

### 3c + 5 (một phần). Dịch tiếng Việt kèm transcript Nghe
- Thêm field mới: `listening_p1/p4.json` → `script_vi`; `listening_p2.json` → `sp_vi`
  (mảng khớp `sp`); `listening_p3.json` → `d_vi` (mảng khớp `d`). Đang có 1 agent nền tự dịch tay
  toàn bộ 391 bài (không dùng máy dịch tự động) vào các field này.
- UI: nút "Dịch" chỉ hiện khi bài đó đã có bản dịch khớp đúng số câu; bật lên thì mỗi dòng tiếng Anh
  trong Transcript có thêm 1 dòng tiếng Việt in nghiêng ngay dưới (giống ảnh mẫu 2 dòng xen kẽ).

Tất cả thay đổi code (`src/audio.ts`, `src/components/QuestionBody.tsx`, `src/types.ts`,
`src/styles.css`, `tools/gen_audio.py`) đã `tsc -b` sạch, `npm run check:data` + `npm run build` PASS.

## Đang chạy nền (agent), chưa có kết quả
- **Tách 2 nhóm "Cấu trúc tổng hợp"/"Thì động từ tổng hợp"** (~560 câu) vào đúng 47 thẻ chủ đề —
  agent đang đọc từng câu để xếp, có nhóm "(hỗn hợp)" riêng cho câu thật sự không khớp rõ chủ đề nào
  (không bịa đáp án để ép vào sai chỗ).
- **Dịch 391 bài Nghe** sang tiếng Việt (mục 3c ở trên).
- **Sinh bộ audio "Chậm"** cho 391 bài (mục 3b ở trên).

## Chưa bắt đầu
- **Chuẩn hoá giải thích (`e`) cho 3822 câu Ngữ pháp** theo mẫu Đáp án/Giải thích/Dịch — việc lớn
  nhất trong 5 việc, cần làm SAU KHI xong việc tách nhóm ở trên (cùng sửa 1 file `grammar.json`,
  tránh 2 việc ghi đè nhau). Sẽ giao agent nền tiếp theo.
- **Viết: chia 4 nút Part 1-4** — đã đọc `Writing.docx` (file nguồn), phát hiện đây KHÔNG CHỈ là đổi
  4 nút giao diện mà là 1 bản đặc tả rất chi tiết cho mô hình dữ liệu mới (`part → club → version →
  tasks`, nhiều field mới: `instruction_original`, `model_answer`, `key_ideas`...). Việc này lớn hơn
  nhiều so với 1 task phụ trong danh sách — **cần chủ dự án xác nhận phạm vi** trước khi code (làm
  đúng toàn bộ đặc tả, hay chỉ đổi giao diện 4 nút trước, phần dữ liệu mới làm task riêng sau).
- **Nút "Dịch" ở Ngữ pháp/Viết/Đọc/Nói/Từ vựng** — phụ thuộc có dữ liệu dịch trước (Ngữ pháp đã có
  field `e` thường kèm dịch sau khi chuẩn hoá ở trên; Đọc/Nói/Từ vựng hiện chưa có bản dịch nào).

## Cần xác nhận
- 18 bài Part 1 (Nghe) có nhãn người nói ("Man:", "Woman:", "Shop assistant:") lẫn trong `script` dù
  Part 1 vốn là độc thoại 1 người — có phải lỗi nhập liệu từ nguồn cũ không, hay cố ý (có đoạn trích
  dẫn lời nói)? Nếu là lỗi, cần dọn lại 18 bài này (và audio tương ứng sẽ phải sinh lại).
- Phạm vi việc Viết 4 nút: làm theo đúng toàn bộ đặc tả trong `Writing.docx` hay chỉ đổi giao diện
  trước?
