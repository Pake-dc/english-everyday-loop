# Dot 20 — Thêm gợi ý trả lời cho đề Viết thật (w1-w4)

## Bối cảnh

Chủ dự án báo: "trong kĩ năng, phần gợi ý đâu rồi? tôi không tìm thấy gợi ý trong kĩ năng nói
và kĩ năng viết — tôi chỉ yêu cầu tắt gợi ý khi làm bài test thử thôi".

Điều tra bằng Chrome headless (CDP) phát hiện 2 nguyên nhân khác nhau, không phải 1 lỗi:

- **Nói**: gợi ý vẫn có trong luyện tập, nhưng với đề thật (s1-s4) chỉ hiện **sau khi nhập điểm
  AI** — đúng yêu cầu trước đó ở dot16 ("chuyển đổi thành sau khi nộp bài, thì sẽ hiển thị thêm
  1 nút gợi ý câu trả lời"). Với s5 (gộp vào Part 2) gợi ý luôn hiện, không cần điểm. Xác nhận
  hoạt động đúng, không sửa gì.
- **Viết**: Thư viện Club (wc1-4) luôn có gợi ý từ `Writing.docx`. Nhưng **đề thật (w1-4, 16 đề
  thi)** chưa từng có tính năng gợi ý — chỉ có prompt gửi AI chấm. Đây là khoảng trống nội dung
  có từ trước, chỉ lộ rõ sau khi dot18 gộp 2 nhóm vào cùng 1 màn hình.

Hỏi lại chủ dự án 2 câu qua `AskUserQuestion`:
1. Giữ quy tắc gợi ý Nói phải nhập điểm trước hay bỏ? → **"Giữ quy tắc cũ"**.
2. Soạn thêm gợi ý cho Viết thật không? → **"Có, soạn thêm giống Thư viện Club"**.

## Việc đã làm

- Soạn gợi ý trả lời cho toàn bộ câu hỏi/đoạn đề có nội dung cần trả lời ở w1-w4, 16 đề thi
  (132 mục trong `public/data/writing_hints.json`, khoá bằng `norm()` của đúng câu/đoạn gốc —
  giống hệt format `speaking_hints.json`):
  - w1 (5 câu ngắn 1-5 từ/câu): gợi ý ngắn 1-5 từ.
  - w2 (1 đoạn 20-30 từ): câu mẫu ~20-30 từ.
  - w3 (nhiều câu chat 30-40 từ/câu): câu trả lời mẫu ~30-40 từ mỗi câu.
  - w4 (2 email 50 từ / 120-150 từ): 1 gợi ý gộp cho cả 2 email, nêu ý chính nên viết (không
    viết sẵn nguyên văn 150 từ, vì mỗi đề có 2 email khác độ dài/đối tượng khác nhau — gợi ý
    cấu trúc + ý cụ thể theo đúng tình huống của từng đề thực tế hơn là 1 bài mẫu cố định).
  - Quét lại bằng script đối chiếu tất cả dòng chứa "?" (137 dòng) + câu hỏi dạng "Tell me/us
    about..." không có "?" (4 dòng) + đoạn chủ đề của 4 đề w4 không có dòng "?" nào (Đề 2, 6, 9,
    13) + vòng kiểm tra lần 2 phát hiện 8 chỗ sót (Đề 3 w3 câu A, Đề 5 w3 cả 3 câu A/B/C, Đề 7
    w3 câu C, Đề 9 w2, Đề 13 w1 câu 4 có lỗi chính tả gốc "Do you we shopping", Đề 13 w3 câu
    Amy) — đã bổ sung đủ. Xác nhận lại: chỉ còn 4 dòng không có gợi ý, cả 4 đều là câu dẫn bị
    ngắt dòng, nối liền với dòng kế có gợi ý rồi (không phải khoảng trống thật).
  - Không bịa thêm câu hỏi/đề nào — chỉ viết gợi ý cho đúng câu chữ đã có sẵn trong
    `exams_writing_speaking.json`.
- Thêm `loadWritingHints()` vào `src/data.ts` (giống `loadSpeakingHints()`).
- Thêm component `WritingHints` trong `src/components/QuestionBody.tsx` (giống `SpeakingHints`
  nhưng điều kiện chỉ là `!mock`, **không cần nhập điểm trước** — đúng theo yêu cầu "giống Thư
  viện Club"), gắn vào khối hiển thị đề Viết thật (w1-w4).

## QC

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS — 1608 id không đổi
  (file gợi ý chỉ là bảng tra cứu, không phải dữ liệu câu hỏi).
- Test bằng Chrome headless (CDP), khung hình điện thoại 430×1400: mở đề thật "Debate Club"
  (Đề 1, Part 4) khi đang Luyện tập — nút "💡 Gợi ý câu trả lời" hiện ngay, không cần nhập điểm
  trước; bấm vào hiện đúng gợi ý khớp với đúng câu hỏi gốc trong đề. Cơ chế ẩn gợi ý lúc Thi thử
  dùng chung 1 điều kiện (`!mock`) với `SpeakingHints` đã xác nhận hoạt động đúng ở các đợt
  trước, không lặp lại kiểm tra toàn bộ luồng Thi thử 162 phút.

## Trạng thái

QC — chờ chủ dự án xem thử cảm nhận thật, đặc biệt đọc qua nội dung gợi ý Viết mới soạn xem có
phù hợp văn phong/mức độ mong muốn không (vì đây là nội dung tự soạn thêm, không phải từ nguồn
gốc `Writing.docx`).
