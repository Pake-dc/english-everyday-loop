# Đợt 32: Gộp chủ đề Ngữ pháp Cơ bản/Nâng cao + Transcript tô sáng theo từng từ

## Yêu cầu chủ dự án (nguyên văn)

1. "Ngữ pháp trắc nghiệm thì gộp lại giúp tôi những chủ đề cùng nội dung. Ví dụ: Thì hiện
   tại đơn -> cơ bản / nâng cao (không hiện số câu nữa) -> trắc nghiệm các bài tập phù hợp
   đó. Kiểm tra toàn bộ câu hỏi hiện có, gộp vào 1 nhóm, sắp xếp lại theo thứ tự cho phù hợp."
2. Góp ý giữa chừng: "chỗ nâng cao chia ra: các thì hiện tại - bộ 1/bộ 2? là sao, tôi cần
   gộp lại thôi ... bạn vào check xem bài tập đó thuộc nhóm thì nào thì chia lại vào trong
   số bài tập đang có, nếu bài tập đó chưa có thì mới tạo nhóm mới, nhưng không chia bộ
   1 2 3 4 nữa, mà khi click vào thì mới hiển thị cơ bản/nâng cao -> rồi hiển thị đầy đủ
   các bài cần luyện tập."
3. "Về kỹ năng Nghe, có thể transcript theo từng từ được không? Không dùng cơ chế theo
   từng câu nữa, tôi muốn chữ chạy theo từng từ." + ảnh mẫu 2 dòng Anh/Việt xen kẽ kiểu
   karaoke.

Claude Code thực hiện trực tiếp (ngoại lệ, chủ dự án nhắn thẳng "giúp tôi"/"bạn vào check"),
không qua Codex.

## 1) Gộp chủ đề Ngữ pháp

### Vấn đề cũ
Trước đây mỗi lượt "Nâng cao · <điểm ngữ pháp> · Bộ N" là **1 thẻ riêng** trong danh sách
(219 thẻ tổng, có điểm ngữ pháp bị chẻ tới 26 "Bộ"). Chủ đề Nâng cao tổng hợp (ví dụ
"Các thì hiện tại", "So sánh") còn **trộn lẫn nhiều điểm ngữ pháp cơ bản khác nhau** vào
chung 1 "Bộ": ví dụ "Các thì hiện tại · Bộ 1" có cả câu thì hiện tại đơn lẫn tiếp diễn lẫn
hoàn thành.

### Cách làm
- **Phân loại lại từng câu** (không gộp nguyên khối) cho 4 nhóm tổng hợp: "Các thì hiện
  tại" (58 câu), "Các thì quá khứ" (79 câu), "Các thì tương lai" (65 câu), "So sánh"
  (100 câu) — viết script đối chiếu **đáp án đúng** của từng câu (vd "is doing" → thì
  tiếp diễn, "will have done" → tương lai hoàn thành, "the most beautiful" → so sánh nhất)
  để gắn lại đúng điểm ngữ pháp cụ thể đã có sẵn trong Cơ bản. Câu có 2 chỗ trống trộn 2
  thì khác nhau ("rang – was taking"), hoặc không xác định rõ (chỉ là cụm thời gian như
  "for 20 years") → giữ nguyên dạng câu hỏi, không tự chế, chỉ gom vào 1 nhóm phụ
  "(hỗn hợp)" riêng (hiện vẫn thấy được, không mất câu nào) thay vì gán sai.
- Kết quả: 302 câu được gắn lại đúng `t` (vd `Nâng cao · Thì hiện tại đơn`, không còn
  "· Bộ N"); 47 câu không xác định được rõ ràng → 3 nhóm "(hỗn hợp)" nhỏ.
- `data.ts`: nhóm theo đúng tên chủ đề Cơ bản (khớp tuyệt đối) thành 1 thẻ, gộp toàn bộ
  "Bộ N" còn lại của 1 điểm ngữ pháp Nâng cao (nếu có) thành **1 pool duy nhất**, sắp lại
  thứ tự theo đúng số Bộ gốc (1,2,3…) thay vì thứ tự chuỗi ("Bộ 10" không còn nhảy lên
  trước "Bộ 2"). Chỉ còn 1 bảng ánh xạ tên thủ công cho "Liên từ" (Nâng cao) ↔ "Từ
  nối/Liên từ" (Cơ bản) vì khác tên gọi chứ không khác nội dung.
- `TopicList.tsx`: màn Ngữ pháp đổi hẳn UI — mỗi **điểm ngữ pháp = 1 thẻ**, trong thẻ có
  1-2 nút nhỏ "Cơ bản"/"Nâng cao" (tuỳ có hay không), bấm nút nào vào thẳng bài luyện đó,
  **không hiện số câu** ở ngoài thẻ nữa. Bỏ thanh lọc "Tất cả/Cơ bản/Nâng cao" cũ (hết tác
  dụng vì giờ 2 mức đã nằm chung 1 thẻ).
- Kết quả cuối: **47 thẻ** (giảm từ 219), gồm 30 điểm ngữ pháp Cơ bản (23 có thêm nút Nâng
  cao đã phân loại đúng, 7 chỉ có Cơ bản) + 14 chủ đề chỉ có Nâng cao (Câu hỏi đuôi, Thành
  ngữ, Cấu trúc tổng hợp…, vốn Cơ bản không có) + 3 nhóm "(hỗn hợp)" nêu trên.
- Đã kiểm qua Chrome headless: bấm "Thì hiện tại đơn → Nâng cao" ra đúng 19 câu (trước
  phân loại là 58 câu trộn 3 thì); thẻ "Cấu trúc tổng hợp" (chỉ có Nâng cao, 458 câu dồn từ
  26 Bộ cũ) vào đúng thứ tự Bộ 1→26 liên tục, không nhảy cóc.

### Việc còn tồn đọng
- 3 nhóm "(hỗn hợp)" (12+16+11+8 câu hoá ra hiện 47 câu — ghi rõ số liệu ở log) là những
  câu test 2 thì/thể cùng lúc hoặc không đủ dấu hiệu để xác định — chủ dự án xem qua nếu
  muốn tách tay thêm thì báo lại.
- Tiến độ "đã hoàn thành" (dấu ✓) theo chủ đề Nâng cao cũ (lưu trong `localStorage` theo
  tên "Nâng cao · ... · Bộ N") sẽ không khớp với tên nhóm mới → các dấu ✓ cũ của mục Nâng
  cao sẽ mất (không phải mất dữ liệu lịch sử/điểm số, chỉ mất icon ✓ "đã luyện" ở màn danh
  sách). Không có cách giữ lại vì bản chất đã đổi cách nhóm theo đúng yêu cầu.

## 2) Transcript Nghe tô sáng theo từng từ

### Cách làm
- `tools/gen_audio.py`: dùng tham số `boundary="WordBoundary"` của `edge-tts` (xác nhận
  bằng test thật: trả về mốc `offset`/`duration` chính xác theo từng từ, không phải ước
  lượng) để lưu lại mốc thời gian thật của **từng từ** khi sinh audio, cộng dồn đúng theo
  độ dài audio thật của từng dòng (có cả khoảng lặng 0.6s giữa người nói ở bài nhiều người).
  Lưu 1 file JSON/1 bài audio tại `public/data/audio_words/<id>.json`.
  Có thêm `APTIS_SKIP_EXISTING=1` để chạy lại dở dang không mất công làm lại từ đầu + tự
  thử lại khi mạng timeout.
- Đã **sinh lại toàn bộ 391 bài Nghe** (Part 1-4) để có mốc từng từ — audio cũ không có mốc
  này nên phải tạo lại (cùng script/giọng/tốc độ chuẩn của dự án, không đổi giọng/nội dung).
- `audio.ts`: thêm `fetchWords()` (tải file mốc, cache theo id) + `alignWordsToLines()`
  (chia mốc về đúng từng câu đã tách hiển thị; Part 2 có thêm 2 từ "Person A." chỉ dùng để
  đọc TTS chứ không hiện trên màn, nên bỏ qua đúng 2 từ đó ở đầu mỗi lượt nói mới).
- `QuestionBody.tsx`: transcript giờ tô sáng **từng từ** đang phát (span `.word.active`)
  thay vì cả câu theo ước lượng. Nếu bài nào thiếu dữ liệu mốc (lỗi tải/offline) thì tự
  rơi về lại cách ước lượng theo câu cũ, không vỡ giao diện.
- Đã kiểm qua Chrome headless: tải đúng file mốc, dựng đúng số `.word` khớp số từ hiển thị
  cho cả bài 1 người nói (Part 1) và bài nhiều người nói (Part 2, đúng cả 16 dòng/4 người).
  Headless Chrome tự chặn autoplay nên không tự bấm-nghe-xem-chạy chữ được trong môi trường
  test này — đã xác nhận đúng bằng cách khác (test trực tiếp mốc edge-tts bằng script,
  đối chiếu số liệu tay) nhưng vẫn cần chủ dự án tự nghe thử trên điện thoại/máy thật để
  chắc chắn hiệu ứng mượt.

### Việc còn tồn đọng — CHƯA LÀM: 2 dòng Anh/Việt xen kẽ như ảnh mẫu
Ảnh mẫu chủ dự án gửi có **2 dòng xen kẽ: 1 dòng tiếng Anh (tô sáng theo từ) + 1 dòng nghĩa
tiếng Việt** ngay bên dưới mỗi câu. Phần này **cần dịch toàn bộ transcript tiếng Anh ra
tiếng Việt** cho cả 391 bài Nghe (Part 1-4) — đây là nội dung mới hoàn toàn chưa có trong
dữ liệu, khối lượng lớn, cần chủ dự án xác nhận trước khi làm (quy mô dịch + ai rà soát
chất lượng dịch) nên **chưa triển khai phần này**, chỉ mới làm xong phần tô sáng theo từ
(tiếng Anh). Báo lại chủ dự án quyết thêm.
