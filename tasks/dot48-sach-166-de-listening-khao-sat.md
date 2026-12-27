# Đợt 48 — Khảo sát "Sách 166 đề Listening" (Springboard, B2–C1, Chuyên Anh 10 & HSG)

Trạng thái: **Khảo sát xong — KHÔNG trích xuất batch 1, vì sách không có transcript. Chờ chủ dự
án quyết định hướng tiếp theo (xem mục 4).**

## 0. Kết luận nhanh (đọc trước)

Sách `../Source de thi/Sách 166 đề Listening.pdf` (398 trang, text thuần, `pdftotext -layout` đọc
tốt — đã xác nhận) **chỉ là ngân hàng câu hỏi + đáp án**, dùng kèm file âm thanh (mp3) rời do sách
gốc cung cấp. Sách **không in transcript** (lời thoại nghe) ở bất kỳ đề nào, và các file mp3 được
nhắc tên trong sách (vd. `Bai 001 - Chuyen Anh 10 Bac Ninh 2019-2020.mp3`) **không tồn tại** trong
`Source de thi/` hay bất kỳ thư mục nào khác đã kiểm tra trên máy.

→ Theo đúng chỉ đạo ở Bước 2 của nhiệm vụ ("chỉ làm SAU KHI khảo sát xác nhận có transcript đầy
đủ"), và theo quy tắc CLAUDE.md ("không tự bịa transcript/script nghe"), **tôi KHÔNG trích xuất
batch 1 JSON** — vì làm vậy bắt buộc phải bịa transcript (field `script` không thể để trống mà vẫn
dùng được, vì không có audio thật để sinh bằng `tools/gen_audio.py` nếu không có transcript nguồn).
Batch 2885 câu hỏi trong sách có đáp án đúng/sai rõ ràng, nhưng **không có nguồn âm thanh/lời thoại
nào hợp lệ để đưa vào app theo đúng quy tắc dự án**.

## 1. Bằng chứng khảo sát

### 1.1 Lời giới thiệu sách (trang 2-3 PDF, có chữ ở đầu file)

> "Lưu ý: Các bài tập được giữ nguyên cấu trúc và cách đánh số của đề gốc, **kèm file nghe** cho
> toàn bộ các phần thi và **Answer Key** ở cuối sách."

Chú ý: sách tự nhận là có **"file nghe"** (audio) đi kèm — KHÔNG nhắc gì đến transcript in sẵn.
Đây là sách dành để dùng cùng CD/mp3 rời (như CD đi kèm sách luyện thi), bản PDF thu được không có
các file mp3 đó.

### 1.2 Đối chiếu nội dung thực tế mỗi đề (rà soát 10+ đề rải khắp sách: đầu, giữa, cuối)

Mẫu đề 1 (tr.17-18, Bắc Ninh 2019-2020):
```
Part I
Audio:       Bai 001 - Chuyen Anh 10 Bac Ninh 2019-2020.mp3
Listen to a conversation between a student and a university librarian and complete the table below.
Name of book   (1) __________
...
```
→ Chỉ có dòng `Audio: <tên file>.mp3` + đề bài + câu hỏi. KHÔNG có đoạn text transcript nào theo
sau hay xen giữa.

Mẫu đề 85 (tr.149-150, HSG 9 Nghệ An 2020-2021, bảng A) — kiểm tra ở giữa sách:
```
Đề gốc còn Part 2 nhưng không có ﬁle nghe nên được lược bỏ.
Part 1
Audio:       Bai 085 - HSG 9 tinh Nghe An 2020-2021 (bang A) - Part 1.mp3
Listen to a travel programme. For questions 1-5, decide whether...
```
→ Xác nhận thêm: khi nhóm biên soạn sách **không có file nghe gốc**, họ **cắt bỏ hẳn phần đó**
(không bịa câu hỏi thay thế) — tức là structure/logic của sách tự nó cũng tuân thủ nguyên tắc "không
có audio thì không đưa vào", đúng tinh thần quy tắc dự án.

Mẫu đề 166 (tr.395-397, cuối sách, HSG Đồng Tháp 2025-2026) và Answer Key cuối sách (từ dòng ~11077
file text, tr.17 trở đi song song với từng đề) — cùng cấu trúc: câu hỏi + đáp án ở bảng Answer Key,
không có transcript.

Đã kiểm thêm các đề 2, 3, 20-24, 37-39, 55-56, 74-78 (rải rác) — tất cả đồng nhất: không đề nào có
transcript.

### 1.3 Tìm kiếm từ khóa toàn văn bản (398 trang, pdftotext)

```
grep -i "tapescript|transcript|script" → 0 kết quả thật (chỉ trùng vì "description"/"transcripts" là từ khác)
grep "không có.*file nghe nên được lược bỏ" → xuất hiện ở hàng chục đề (ghi chú cắt bỏ phần thiếu audio)
grep "^Audio:" → 367 dòng (mỗi Part/Section của mỗi đề có 1 dòng Audio: <tên file>.mp3 riêng)
```

Không một dòng nào trong 18.429 dòng text của toàn sách là transcript/lời thoại nghe.

### 1.4 Tìm file âm thanh thực tế trên máy

```
find "Source de thi" -iname "*.mp3" -o -iname "*.m4a" -o -iname "*.wav"  → không có kết quả
find .. -iname "*springboard*" -o -iname "*bai*chuyen*"  → không có kết quả (ngoài chính PDF)
```
→ 367 file mp3 được nhắc tên trong sách đều không có mặt trên máy.

## 2. Thống kê cấu trúc sách (để tham khảo nếu sau này có transcript/audio thật)

- 166 đề ("Bài 1" → "Bài 166"), tổng 2.885 câu hỏi, trải từ năm học 2019–2020 đến 2026–2027.
- Nguồn: đề tuyển sinh lớp 10 chuyên Anh + đề HSG tỉnh/thành, trình độ B2–C1 (khó hơn hẳn Aptis
  B1/VSTEP — xem mục 3).
- Mỗi đề chia nhiều Part/Section, mỗi Part có 1 dòng `Audio: <tên file>.mp3` riêng → tổng 367 file
  audio được nhắc tên (không có sẵn).
- Có Answer Key đầy đủ ở cuối sách (dạng bảng CÂU–ĐÁP ÁN theo từng Part/Section của từng đề) — đáp
  án thì CÓ, chỉ transcript/audio là KHÔNG CÓ.
- Dạng bài xuất hiện trong sách (tự mô tả ở trang giới thiệu + quan sát thực tế trong các đề):
  1. Multiple Choice (trắc nghiệm 1 đáp án, A/B/C hoặc A/B/C/D)
  2. Gap Filling (điền từ)
  3. Sentence Completion
  4. Form/Note/Table Completion (điền bảng, ghi chú — dạng phổ biến nhất, chiếm phần lớn các đề số
     nhỏ như đề 1, 85...)
  5. Summary Completion
  6. True/False Statements
  7. Short-answer Questions
  8. Matching
  9. Multiple Matching — Single Task
  10. Multiple Matching — Double Tasks (2 nhóm câu hỏi nối cùng lúc)

  Ước lượng tỷ lệ (dựa trên đếm từ khóa xuất hiện trong text, mang tính tương đối vì nhiều đề không
  ghi rõ nhãn dạng bài mà chỉ ghi hướng dẫn tự do):
  - "Completion" (gap fill/sentence/table/note/summary gộp chung) — xuất hiện nhiều nhất, áp đảo,
    có lẽ **> 40-50% tổng số câu** (dạng phổ biến nhất trong các đề đầu sách).
  - "True/False" — khá phổ biến, nhiều đề dùng dạng này cho 1 Part.
  - "Multiple Choice"/trắc nghiệm A/B/C(/D) — cũng phổ biến nhưng đề không luôn ghi nhãn "MULTIPLE
    CHOICE" rõ ràng (chỉ ghi "choose the best answer"), nên khó đếm chính xác bằng grep từ khóa; qua
    đọc mẫu, trắc nghiệm đơn chiếm khoảng 25-35% câu.
  - "Multiple Matching" (nối, có khi 2 tầng) — xuất hiện rải rác, khoảng 5-10%.
  - "Matching" đơn và "Short-answer" — ít hơn, dưới 5% mỗi loại.

  → Số liệu trên chỉ mang tính ước lượng sơ bộ từ khảo sát nhanh, **chưa đáng tin cậy để lập kế
  hoạch chi tiết** — nếu chủ dự án quyết định dùng sách này (ở dạng có transcript/audio thật từ
  nguồn khác), nên đếm lại chính xác theo từng câu khi trích xuất thật.

## 3. So sánh độ khó với Aptis hiện có trên web

Đọc thử 1 câu trắc nghiệm mẫu trong `public/data/listening_p1.json` (Aptis Part 1, trình độ B1) so
với 1 đoạn đề mẫu sách 166 đề (B2-C1, ví dụ đề 2 — hội thoại về "local history" với câu hỏi suy luận
kiểu "Local history A. deals exclusively with places. B. takes an interest in everyday life. C. can
be influenced by centres of power.") — câu hỏi sách 166 đề đòi hỏi suy luận/phân biệt sắc thái ý
nghĩa (gần giống CAE/FCE), câu ngắn gọn nhưng đáp án gây nhiễu tinh vi hơn nhiều so với mức Aptis
Part 1 (thường là tìm thông tin cụ thể, trực tiếp hơn). Cảm nhận: **chênh lệch độ khó rõ rệt, đúng
như tên sách tự nhận (B2-C1 vs B1 của Aptis)**.

## 4. Vấn đề cần chủ dự án quyết định trước khi làm tiếp

Vì sách KHÔNG có transcript và KHÔNG có file audio thật đi kèm, có 3 hướng xử lý, tất cả đều cần
quyết định của chủ dự án — tôi KHÔNG tự chọn:

1. **Dừng lại, không dùng sách này cho phần Nghe.** Lý do: không có cách nào tạo audio hợp lệ theo
   quy tắc dự án (`tools/gen_audio.py` cần transcript — sách không có transcript nên không thể sinh
   audio mà không bịa lời thoại). Có thể vẫn tận dụng phần ĐÁP ÁN + CÂU HỎI của sách cho một mục
   **đọc hiểu/luyện từ vựng/kiến thức nền** nào đó không cần audio (ví dụ hiển thị câu hỏi dạng đọc
   như 1 bài tập ngữ pháp/từ vựng tình huống, không gắn mác "Luyện Nghe") — nhưng cách này lệch khỏi
   mục đích gốc của sách (vốn là sách Luyện NGHE) và cần chủ dự án xác nhận có còn ý nghĩa không.

2. **Tìm nguồn audio/transcript thật từ bên ngoài.** Vì sách này tổng hợp từ các đề thi công khai
   (tuyển sinh lớp 10 chuyên Anh, HSG tỉnh/thành theo từng năm/tỉnh cụ thể, có ghi rõ tên tỉnh + năm
   học trong mục lục), rất có thể **đề gốc + audio gốc** được công bố công khai bởi Sở GD&ĐT từng
   tỉnh hoặc các trang tổng hợp đề thi (vd. đề thi THPT chuyên tỉnh Nghệ An 2019-2020...). Nếu chủ
   dự án có thể cung cấp các file audio/transcript gốc tương ứng (hoặc đồng ý cho tìm trên mạng), có
   thể khớp lại theo tên đề (có sẵn thông tin tỉnh + năm trong mục lục sách) và xử lý tiếp theo đúng
   quy trình (BƯỚC 2 ở nhiệm vụ gốc) — nhưng đây là khối lượng việc rất lớn (166 đề, mỗi đề 1 nguồn
   khác nhau, phải xác minh từng nguồn).

3. **Chỉ dùng sách này làm "ngân hàng câu hỏi tham khảo trình độ B2-C1"** không gắn audio — ví dụ bổ
   sung 1 mục đọc hiểu nâng cao có text là mô tả tình huống (không phải transcript nghe) nếu chủ dự
   án đồng ý biến đổi mục đích sử dụng. Cách này cũng lệch mục đích gốc, cần chủ dự án duyệt rõ.

**Không có phương án nào trong 3 phương án trên cho phép tôi tự tiến hành Bước 2/3 của nhiệm vụ gốc
(trích xuất 10 đề đầu thành JSON có field `script`)** vì bắt buộc phải có transcript thật — mà sách
không có. Tôi dừng ở khảo sát, không trích xuất batch 1, không viết script validate (vì chưa có file
JSON nào để validate).

## 5. Việc đã làm / chưa làm

- ĐÃ làm: trích xuất toàn văn PDF bằng `pdftotext -layout` (398 trang → file text 18.429 dòng, lưu
  tạm ở scratchpad phiên làm việc, không phải trong repo); đọc/grep khảo sát toàn bộ cấu trúc sách;
  đối chiếu 10+ đề rải rác (đầu: đề 1-4, giữa: đề 20-24, 37-39, 55-56, 74-78, 85, cuối: đề 162-166);
  xác nhận không có transcript ở bất kỳ đề nào; xác nhận không có file mp3 nào trên máy khớp tên file
  nhắc trong sách; so sánh độ khó B2-C1 vs Aptis B1 bằng ví dụ cụ thể.
- CHƯA làm (do không đủ điều kiện theo đúng chỉ đạo nhiệm vụ + quy tắc CLAUDE.md): trích xuất
  `tasks/dot48/listening_166_batch1.json`; script Python validate dữ liệu (không có dữ liệu `script`
  để validate).
- KHÔNG git commit/push, KHÔNG sửa `public/data/` hay `src/` — đúng yêu cầu.

## 6. Đề xuất hành động tiếp theo

Đề nghị chủ dự án đọc kỹ mục 4 và chọn 1 trong 3 hướng (hoặc hướng khác). Nếu chọn hướng 2 (tìm
nguồn audio/transcript gốc), tôi (hoặc nhóm agent khác) có thể bắt đầu bằng cách thử xác minh 5-10
đề đầu tiên có đề gốc công khai trên mạng không, trước khi cam kết làm toàn bộ 166 đề — nhưng việc
này cần chủ dự án xác nhận trước vì tốn nhiều công sức tìm kiếm/đối chiếu.
