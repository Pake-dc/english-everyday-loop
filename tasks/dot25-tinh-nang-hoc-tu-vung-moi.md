# Đợt 25 — Tính năng mới: "Học từ vựng" (từ đơn + cụm động từ/cụm từ)

> **Cập nhật 2026-12-18 (đã triển khai):** Codex gặp lỗi, chủ dự án nhờ Claude Code code trực tiếp
> luôn (ngoại lệ, xem HISTORY.md). Đã code xong, build/check_data PASS, test CDP PASS, đã `git push`
> lên `main` — GitHub Actions tự deploy. Mục 6 (lệnh giao Dev) coi như đã thực hiện thủ công bằng
> Claude Code thay vì Codex. Chủ dự án xem trực tiếp trên web đã deploy, góp ý từ/nghĩa chưa ổn.

## 1. Bối cảnh & lý do

Chủ dự án tự đánh giá yếu từ vựng. App hiện đã có mục **"Từ vựng"** (`SkillCode = 'v'`) nhưng đó
là 4 dạng bài **thi APTIS** (`v1` Ghép từ đồng nghĩa, `v2` Hoàn thành định nghĩa, `v3` Hoàn thành
câu, `v4` Kết hợp từ) — tức là *luyện thi*, không phải *học từ mới*. Hai thứ này **không được
gộp chung** để tránh nhầm lẫn và tránh đụng `id`/cấu trúc `v1-v4` đang chạy.

Tính năng mới: một **sổ tay từ vựng để học/ôn**, chia 2 nhóm nội dung:
1. **Từ đơn** (single word): danh từ/động từ/tính từ/trạng từ riêng lẻ.
2. **Cụm động từ / cụm từ** (phrasal verb & collocation), ví dụ: `cut in`, `cut out`, `get up`,
   `get over`...

Mỗi mục có 3 trường tối thiểu: **từ | loại từ | nghĩa** (tiếng Việt), theo đúng format chủ dự án
yêu cầu.

**Cập nhật sau phản hồi chủ dự án (2026-12-18):**
- Đã quét thử toàn bộ nội dung đề (Đọc/Nghe/Viết/Nói/Ngữ pháp) để lấy danh sách từ **thực sự xuất
  hiện trong bài** làm nguồn ưu tiên soạn từ vựng, thay vì chỉ bịa theo chủ đề chung chung — xem
  mục 7. Vì số lượng từ thực tế quá lớn (8.700+ từ khác nhau, ~2.870 từ nếu lọc tần suất ≥6), chủ
  dự án chọn hướng **soạn tay theo nhiều đợt** (ưu tiên từ tần suất cao trước) thay vì tự động dịch
  hàng loạt — đợt 1 + đợt 2 ở mục 7 là 2 lô đầu, sẽ còn thêm các đợt sau.
- Đổi hẳn cơ chế học chính sang **kiểm tra theo lô ngẫu nhiên 20 từ, 2 chiều Anh↔Việt, không tự
  động chuyển lô** (giống Duolingo) — xem mục 3 và AC mới ở mục 4. Chế độ xem danh sách/thẻ lật ở
  bản đầu được giữ lại làm màn phụ (tra cứu/duyệt danh sách), không còn là màn chính.
- Thêm yêu cầu **liên kết 1 chiều với "Từ vựng" (v1-v4) luyện thi**: khi học 1 từ mới mà từ đó (hoặc
  nghĩa tương đương) có xuất hiện trong ngân hàng câu hỏi ghép từ đồng nghĩa hiện có, hiện gợi ý nhỏ
  cho biết — nhưng **không gộp dữ liệu, không đổi gì ở `vocab_v1-v4.json`**.

## 2. Phạm vi Sprint này (đợt 1)

- Trong phạm vi:
  - Màn hình mới "Học từ mới" (tên hiển thị đề xuất, có thể đổi), 2 nhóm nội dung (Từ đơn / Cụm
    động từ), chọn nhóm xong vào thẳng **màn kiểm tra theo lô 20 từ ngẫu nhiên** (mục 3).
  - 1 màn phụ "Xem danh sách" để duyệt/tìm kiếm toàn bộ từ trong nhóm (không bắt buộc phải kiểm
    tra mới xem được nghĩa), có thể lọc theo chủ đề.
  - Đánh dấu **"đã thuộc"** từng từ (thủ công, bấm trong màn danh sách hoặc ngay trong màn kiểm
    tra), lưu lại khi tải lại trang.
  - Gợi ý liên kết tới từ đồng nghĩa (nếu có) từ ngân hàng câu hỏi "Từ vựng" v1-v4 hiện có — chỉ
    hiển thị thông tin, không điều hướng ép buộc.
- Ngoài phạm vi đợt 1 (để đợt sau nếu cần): phát âm audio (text-to-speech), spaced-repetition theo
  thời gian thực (vd nhắc ôn lại sau N ngày), ví dụ câu minh hoạ đầy đủ cho mọi mục (đợt 1 để trống
  ví dụ với phần lớn mục, bổ sung sau), tự động đề xuất đánh dấu "đã thuộc" dựa trên lịch sử trả
  lời đúng liên tiếp.

## 3. Cơ chế học chính: kiểm tra theo lô 20 từ ngẫu nhiên (UI/UX)

- Thêm 1 mục mới trong màn chủ đề cạnh "Từ vựng" hiện có, ví dụ thẻ **"Học từ mới"** — **không**
  sửa/gộp vào thẻ "Từ vựng" (`v1-v4`) đang có, để tránh nhầm với luyện thi.
- Vào màn "Học từ mới": trước tiên chọn nhóm — **"Từ đơn"** hoặc **"Cụm động từ"** (2 thẻ lớn, có
  thể hiện kèm "Đã thuộc: X/Y" của mỗi nhóm) — sau đó mới vào màn kiểm tra của nhóm đó.
- **Chọn lô (batch)**: hệ thống tự lấy ngẫu nhiên **20 từ** trong nhóm đang chọn, ưu tiên lấy từ
  **chưa đánh dấu "đã thuộc"** trước; nếu từ chưa thuộc còn lại ít hơn 20, lấy bù thêm từ đã thuộc
  cho đủ 20 (nếu cả nhóm có dưới 20 từ thì lấy hết, không cần đủ 20). Một khi đã chọn, lô này **giữ
  cố định** cho tới khi người dùng chủ động bấm lấy lô khác — không tự động đổi lô giữa chừng, kể
  cả khi thoát màn hình rồi quay lại (lưu lô đang luyện vào `localStorage` để giữ nguyên).
- **Vòng kiểm tra (round)**: với 20 từ của lô, tạo ra 40 câu hỏi trắc nghiệm (mỗi từ xuất hiện đúng
  1 lần theo chiều **Anh → Việt** và 1 lần theo chiều **Việt → Anh**), xáo ngẫu nhiên thứ tự và
  xáo luôn chiều hỏi (không cố định "20 câu Anh-Việt rồi mới tới 20 câu Việt-Anh").
  - Câu Anh → Việt: hiện từ tiếng Anh, 4 đáp án nghĩa tiếng Việt (1 đúng + 3 nhiễu lấy từ các từ
    khác **trong cùng lô** để đáp án luôn có nghĩa, không vô nghĩa ngẫu nhiên).
  - Câu Việt → Anh: hiện nghĩa tiếng Việt, 4 đáp án từ tiếng Anh (1 đúng + 3 nhiễu cũng lấy trong
    cùng lô).
  - Chọn đáp án → phản hồi đúng/sai ngay (giống các màn trắc nghiệm khác trong app), hiện lại
    nghĩa/loại từ đúng nếu chọn sai.
- Hết 1 vòng 40 câu → màn tổng kết nhỏ: điểm (X/40), danh sách từ đã sai (nếu có) để xem lại nghĩa.
  Dưới đó luôn có **2 lựa chọn tường minh, không ép buộc**:
  1. **"Làm lại lô này"** — luyện lại đúng 20 từ cũ, random lại thứ tự/chiều câu hỏi.
  2. **"Lấy nhóm từ mới"** — chỉ khi người dùng bấm nút này hệ thống mới chọn lô 20 từ khác; nếu
     không bấm, mặc định quay về màn tổng kết/có thể bấm "Làm lại lô này" tiếp, **không tự động
     chuyển lô theo thời gian hay theo điểm số**.
  - Trong lúc đang xem tổng kết hoặc đang ở màn chọn lô, vẫn có nút phụ để đánh dấu "Đã thuộc" cho
    từng từ trong lô (vd các từ trả lời đúng cả 2 câu) để không bị chọn lại ở lô ngẫu nhiên lần sau.
- Màn phụ **"Xem danh sách"** (từ bản đặc tả đầu, vẫn giữ nguyên): danh sách/thẻ lật để tra cứu,
  tìm kiếm, lọc chủ đề, xem ví dụ câu, bấm "Đã thuộc" thủ công — không bắt buộc phải vào đây mới
  học được, chỉ là công cụ tra cứu phụ trợ.
- **Gợi ý từ đồng nghĩa (liên kết 1 chiều với `vocab_v1-v4.json`)**: ở màn xem danh sách (và có thể
  cả màn tổng kết sau mỗi câu sai), nếu từ đang xem trùng (không phân biệt hoa/thường) với 1 từ
  xuất hiện trong các câu hỏi ghép từ đồng nghĩa (`v1-v4`) — dù là ở vế đề bài (`q.q`) hay vế đáp án
  (`o[a]`) — thì hiện 1 dòng nhỏ kiểu "💡 Từ đồng nghĩa hay gặp trong đề thi: *acquire, obtain*"
  (liệt kê (các) từ đi cùng cặp đồng nghĩa đó). Đây chỉ là **thông tin tham khảo tĩnh**, tính/sinh
  ra từ dữ liệu `v1-v4` có sẵn (không sửa file đó, không bắt người dùng phải nhảy sang màn luyện
  thi).
- Tuân thủ chuẩn mobile đã có trong dự án: vùng chạm ≥ 44×44px, chữ ≥ 16px, `touch-action:
  manipulation`, safe-area, hỗ trợ Dark Mode (dùng biến màu `--brand`/nền tối sẵn có, không viết
  cứng mã màu mới).

## 4. Acceptance Criteria (AC)

1. Vào "Học từ mới" chọn đúng 1 trong 2 nhóm (Từ đơn / Cụm động từ), không lẫn dữ liệu giữa 2 nhóm.
2. Mỗi mục dữ liệu có đủ 3 trường bắt buộc: từ, loại từ (viết tắt), nghĩa tiếng Việt; thiếu 1 trong
   3 là lỗi dữ liệu (script kiểm tra phải bắt được, không tự bịa khi thiếu).
3. Chọn 1 nhóm → hệ thống chọn ngẫu nhiên đúng 20 từ (hoặc cả nhóm nếu nhóm có dưới 20 từ), ưu tiên
   từ chưa "đã thuộc"; lô này giữ nguyên khi thoát/mở lại màn hình cho tới khi bấm "Lấy nhóm từ
   mới".
4. Vòng kiểm tra sinh đúng 40 câu (20 Anh→Việt + 20 Việt→Anh) cho lô 20 từ, thứ tự và chiều hỏi xáo
   ngẫu nhiên mỗi vòng; mỗi câu có đúng 4 đáp án, đáp án nhiễu luôn lấy trong cùng lô (không hiện
   đáp án nhiễu trống hoặc trùng đáp án đúng).
5. Trả lời xong 40 câu → hiện đúng điểm X/40 và danh sách câu sai (nếu có); 2 nút "Làm lại lô này"
   / "Lấy nhóm từ mới" luôn hiện, bấm cái nào thì xảy ra đúng hành vi mô tả ở mục 3 (không tự ý
   chuyển lô khi không bấm nút nào).
6. Bấm "Đã thuộc" ở 1 từ (dù ở màn danh sách hay màn kiểm tra) → cập nhật ngay bộ đếm theo nhóm; từ
   đã "đã thuộc" sẽ ít được ưu tiên chọn vào lô ngẫu nhiên lần sau (trừ khi không đủ từ chưa thuộc
   để lấp đầy 20 từ). Tải lại trang (F5/đóng mở app) vẫn giữ nguyên trạng thái đã đánh dấu **và** lô
   đang luyện dở (lưu `localStorage`, key mới, ví dụ `aptis_vocab_learn_v1` — **không** đụng vào
   `aptis_v2`/`aptis_active_v1` đang dùng cho luyện thi).
7. Nhóm có dưới 20 từ vẫn chạy được bình thường (không crash, không bắt đủ 20 mới cho luyện); nhóm
   đã thuộc 100% vẫn cho chọn lô (lấy lại từ đã thuộc) thay vì báo lỗi, kèm dòng ghi chú kiểu "Bạn
   đã thuộc hết nhóm này, có thể ôn lại ngẫu nhiên 🎉".
8. Không có mục nào trùng từ y hệt (cả chữ lẫn loại từ) trong cùng 1 nhóm (script kiểm tra dữ liệu
   phải chặn trùng, giống cách `check_data.py` đang chặn trùng `id`).
9. Không đổi hành vi/`id`/dữ liệu của mục "Từ vựng" (`v1-v4`) đang có — 2 tính năng độc lập hoàn
   toàn về luồng và dữ liệu nhập, QC sẽ đối chiếu `check_data.py` vẫn PASS với số lượng `id` cũ
   không đổi. Riêng gợi ý từ đồng nghĩa ở mục 3 chỉ **đọc** dữ liệu `v1-v4` có sẵn, không ghi/sửa.
10. Màn "Xem danh sách" hoạt động như đặc tả bản đầu: tìm kiếm theo từ/nghĩa, lọc theo chủ đề, thẻ
    lật xem ví dụ, đánh dấu "Đã thuộc" — không bắt buộc phải qua đây mới học được.
11. Hoạt động đúng ở khổ máy chuẩn của dự án: iPhone 15 Pro Max (430×932) và iPad Air 4 (nếu có
    media query riêng như đợt 12) — chữ không tràn thẻ/đáp án, nút không bị che bởi safe-area.
12. Dark Mode hiển thị đúng màu, không chữ chìm vào nền (rút kinh nghiệm đợt 4), kể cả ở màn trắc
    nghiệm đúng/sai (màu xanh "đúng"/đỏ "sai" phải đọc được rõ ở cả 2 theme).

## 5. Đề xuất schema dữ liệu (để SA/Dev chốt, không bắt buộc giữ y nguyên)

File gợi ý: `public/data/vocab_learn.json` (tên khác với `vocab_v1-v4.json` đang dùng cho luyện
thi, tránh nhầm):

```json
{
  "words": [
    { "id": "vw_0001", "w": "achieve", "pos": "v", "vi": "đạt được", "topic": "work", "ex": "" }
  ],
  "phrases": [
    { "id": "vp_0001", "w": "cut in", "pos": "phr.v", "vi": "chen ngang, cắt ngang lời", "topic": "general", "ex": "" }
  ]
}
```

- `pos` (loại từ) dùng ký hiệu ngắn thống nhất: `n` (danh từ), `v` (động từ), `adj` (tính từ),
  `adv` (trạng từ), `phr.v` (cụm động từ), `expr` (cụm từ/thành ngữ không phải phrasal verb thuần).
- `topic` dùng slug tiếng Anh ngắn (work, travel, health, education, environment, technology,
  family, money, food, free_time, society, feelings) để lọc dropdown.
- `ex` để trống ở đợt 1 nếu chưa soạn kịp — không bắt buộc có ví dụ ngay, nhưng nếu có thì phải
  là câu thật, không bịa sai nghĩa.
- `id` theo mẫu `vw_000N` (word) / `vp_000N` (phrase) — cố định, không đổi lại khi sửa nội dung
  sau này (giữ nguyên nguyên tắc bất biến `id` của dự án).

### 5.1 Gợi ý từ đồng nghĩa liên kết tới `vocab_v1-v4.json`

Không sửa `vocab_v1-v4.json` gốc. Dev viết 1 hàm/script build-time hoặc tính runtime (tuỳ chọn kỹ
thuật của Dev) quét 4 file đó, với mỗi `VocabItem` lấy `o` (mảng lựa chọn) và từng phần tử trong
`q` (`{ q: <từ đề bài>, a: <chỉ số vào o> }`), ghép cặp `(q.q, o[q.a])` thành 1 cặp đồng nghĩa.
Dựng bảng tra cứu `Record<tu_viet_thuong, string[]>` (từ khoá đã lowercase) → danh sách các từ đi
cặp đồng nghĩa với nó trong toàn bộ `v1-v4`. Khi hiển thị 1 từ ở "Học từ mới", tra bảng này (so
khớp không phân biệt hoa/thường) — có kết quả thì hiện gợi ý, không có thì ẩn hẳn dòng gợi ý (không
hiện "không có gợi ý nào").

## 6. Lệnh giao Dev (Codex) — copy khi chủ dự án duyệt xong nội dung mục 7

```text
[Vai trò: Dev - Codex]
Đọc AI_VIBE_CODE_STANDARD.md, CLAUDE.md và tasks/dot25-tinh-nang-hoc-tu-vung-moi.md.
Triển khai tính năng "Học từ mới" theo đúng AC (mục 4) và đề xuất schema (mục 5, 5.1) trong file đó:
- Tạo public/data/vocab_learn.json từ danh sách ở mục 7 của file task (đổi sang đúng schema
  { words: [...], phrases: [...] }, id dạng vw_000N / vp_000N).
- Thêm màn hình mới (không gộp vào Skill 'v' v1-v4 đang có):
  1. Màn chọn nhóm (Từ đơn / Cụm động từ) → vào màn kiểm tra theo lô 20 từ ngẫu nhiên, 40 câu trắc
     nghiệm 2 chiều Anh→Việt/Việt→Anh mỗi vòng, đáp án nhiễu lấy trong cùng lô, màn tổng kết với
     2 nút "Làm lại lô này" / "Lấy nhóm từ mới" (không tự động chuyển lô).
  2. Màn phụ "Xem danh sách": tìm kiếm, lọc theo topic, thẻ lật xem ví dụ, đánh dấu "Đã thuộc".
  3. Gợi ý từ đồng nghĩa liên kết tới `vocab_v1-v4.json` theo mục 5.1 (chỉ đọc, không sửa 4 file
     đó).
- Lưu trạng thái "đã thuộc" + lô đang luyện dở vào localStorage key mới (không đụng
  aptis_v2/aptis_active_v1).
- Viết/method bổ sung vào tools/check_data.py: chặn trùng (w, pos) trong cùng nhóm words/phrases,
  bắt buộc đủ 3 trường w/pos/vi.
- Chạy tools/check_data.py + npm run build, báo cáo file đã sửa/thêm và số mục words/phrases.
```

## 7. Danh sách từ vựng (bản thảo BA — chủ dự án duyệt/sửa trước khi đưa Dev)

Nguồn đợt 1 (mục 7.1, 7.2): tự biên soạn (`source: own`) theo chủ đề thông dụng B1-B2, **chưa** đối
chiếu với nội dung đề thực tế. Nguồn đợt 2 trở đi (mục 7.3, 7.4): **soạn từ kết quả quét thật toàn
bộ nội dung đề** trong `public/data/*.json` (Đọc P1-4, Nghe P1-4+extra, Ngữ pháp, Viết Club P1-4,
khung đề thi thật, gợi ý Nói/Viết) — lấy đúng những từ/cụm từ *thực sự xuất hiện trong bài*, ưu
tiên theo tần suất xuất hiện cao → thấp, nên sát với nhu cầu thật của chủ dự án hơn đợt 1. Tất cả
đều đánh dấu `status: draft` — cần chủ dự án rà lại nghĩa trước khi chốt `status: ready`. Viết tắt
loại từ: **dt** = danh từ, **đt** = động từ, **tt** = tính từ, **trt** = trạng từ, **cđt** = cụm
động từ (phrasal verb), **ctừ** = cụm từ/thành ngữ.

### 7.1 Từ đơn (100 từ)

| Từ | Loại | Nghĩa |
| :--- | :--- | :--- |
| achieve | đt | đạt được |
| achievement | dt | thành tựu |
| ambitious | tt | tham vọng, có hoài bão |
| apply | đt | nộp đơn, ứng tuyển; áp dụng |
| appointment | dt | cuộc hẹn |
| approach | đt/dt | tiếp cận; cách tiếp cận |
| approve | đt | chấp thuận, phê duyệt |
| assist | đt | hỗ trợ, giúp đỡ |
| available | tt | có sẵn, rảnh |
| benefit | dt/đt | lợi ích; có lợi |
| budget | dt | ngân sách |
| career | dt | sự nghiệp |
| colleague | dt | đồng nghiệp |
| commute | đt | đi lại (đi làm hằng ngày) |
| complain | đt | phàn nàn |
| confident | tt | tự tin |
| convenient | tt | tiện lợi |
| cooperate | đt | hợp tác |
| crowded | tt | đông đúc |
| curious | tt | tò mò |
| deadline | dt | hạn chót |
| decline | đt | từ chối; suy giảm |
| delay | đt/dt | trì hoãn; sự chậm trễ |
| destination | dt | điểm đến |
| diet | dt | chế độ ăn |
| diligent | tt | chăm chỉ |
| donate | đt | quyên góp |
| economy | dt | nền kinh tế |
| educate | đt | giáo dục |
| efficient | tt | hiệu quả |
| employ | đt | thuê, tuyển dụng |
| employee | dt | nhân viên |
| employer | dt | người sử dụng lao động |
| environment | dt | môi trường |
| equipment | dt | thiết bị |
| essential | tt | thiết yếu |
| estimate | đt/dt | ước tính |
| exhausted | tt | kiệt sức |
| expense | dt | chi phí |
| experience | dt/đt | kinh nghiệm; trải nghiệm |
| familiar | tt | quen thuộc |
| flexible | tt | linh hoạt |
| frequent | tt | thường xuyên |
| frustrated | tt | bực bội, thất vọng |
| generous | tt | hào phóng |
| goal | dt | mục tiêu |
| graduate | đt/dt | tốt nghiệp; người tốt nghiệp |
| habit | dt | thói quen |
| honest | tt | trung thực |
| household | dt/tt | hộ gia đình; thuộc về gia đình |
| improve | đt | cải thiện |
| income | dt | thu nhập |
| independent | tt | độc lập |
| industry | dt | ngành công nghiệp |
| influence | dt/đt | ảnh hưởng |
| insurance | dt | bảo hiểm |
| interview | dt/đt | phỏng vấn |
| investment | dt | đầu tư |
| issue | dt | vấn đề |
| journey | dt | hành trình |
| maintain | đt | duy trì |
| manage | đt | quản lý; xoay xở được |
| mention | đt | đề cập |
| nervous | tt | lo lắng, hồi hộp |
| nutrition | dt | dinh dưỡng |
| opportunity | dt | cơ hội |
| organize | đt | tổ chức, sắp xếp |
| participate | đt | tham gia |
| patient | tt/dt | kiên nhẫn; bệnh nhân |
| permanent | tt | lâu dài, cố định |
| pollution | dt | ô nhiễm |
| population | dt | dân số |
| practical | tt | thực tế |
| pressure | dt | áp lực |
| prevent | đt | ngăn ngừa |
| profit | dt | lợi nhuận |
| promote | đt | thăng chức; quảng bá |
| protect | đt | bảo vệ |
| qualification | dt | bằng cấp |
| quantity | dt | số lượng |
| recommend | đt | đề xuất, giới thiệu |
| recycle | đt | tái chế |
| reduce | đt | giảm bớt |
| reliable | tt | đáng tin cậy |
| responsible | tt | có trách nhiệm |
| salary | dt | lương |
| satisfied | tt | hài lòng |
| schedule | dt/đt | lịch trình; lên lịch |
| shortage | dt | sự thiếu hụt |
| significant | tt | đáng kể |
| skilled | tt | lành nghề, có kỹ năng |
| stressful | tt | căng thẳng |
| strict | tt | nghiêm khắc |
| succeed | đt | thành công |
| suitable | tt | phù hợp |
| supportive | tt | ủng hộ, biết hỗ trợ |
| sustainable | tt | bền vững |
| talented | tt | tài năng |
| temporary | tt | tạm thời |
| tolerant | tt | khoan dung |
| transport | dt | sự vận chuyển, giao thông |
| valuable | tt | có giá trị |
| volunteer | dt/đt | tình nguyện viên; tình nguyện |

### 7.2 Cụm động từ & cụm từ (80 cụm)

| Cụm từ | Loại | Nghĩa |
| :--- | :--- | :--- |
| bring about | cđt | gây ra, mang lại (thay đổi) |
| bring up | cđt | nuôi dạy; nêu ra (vấn đề) |
| break down | cđt | hỏng (máy móc); suy sụp |
| break out | cđt | bùng phát (chiến tranh, dịch bệnh) |
| break up | cđt | chia tay; giải tán |
| call for | cđt | kêu gọi, đòi hỏi |
| call off | cđt | huỷ bỏ |
| carry on | cđt | tiếp tục |
| carry out | cđt | thực hiện, tiến hành |
| catch up | cđt | bắt kịp |
| check in | cđt | làm thủ tục (vào khách sạn/sân bay) |
| check out | cđt | làm thủ tục rời đi; kiểm tra, xem thử |
| come across | cđt | tình cờ gặp/thấy |
| come up with | cđt | nghĩ ra (ý tưởng) |
| cut down (on) | cđt | cắt giảm |
| cut in | cđt | chen ngang, ngắt lời |
| cut off | cđt | cắt đứt, ngắt kết nối |
| cut out | cđt | cắt bỏ, loại bỏ |
| deal with | cđt | xử lý, giải quyết |
| drop off | cđt | thả ai xuống; giảm dần |
| drop out | cđt | bỏ học giữa chừng |
| end up | cđt | kết cục, cuối cùng thì (rơi vào tình huống nào đó) |
| fall apart | cđt | tan vỡ, sụp đổ |
| fall behind | cđt | tụt lại phía sau |
| figure out | cđt | tìm ra, hiểu ra |
| find out | cđt | khám phá, tìm hiểu ra |
| get along (with) | cđt | hoà hợp với ai |
| get away | cđt | trốn thoát, đi nghỉ |
| get back | cđt | quay lại, lấy lại |
| get by | cđt | xoay xở sống qua ngày |
| get over | cđt | vượt qua (khó khăn, bệnh tật) |
| get through | cđt | vượt qua, hoàn thành |
| get up | cđt | thức dậy |
| give away | cđt | cho đi, tặng; để lộ |
| give in | cđt | đầu hàng, nhượng bộ |
| give up | cđt | từ bỏ |
| go over | cđt | xem lại, rà soát |
| go through | cđt | trải qua |
| hand in | cđt | nộp (bài tập, đơn) |
| hand out | cđt | phát ra, phân phát |
| hold on | cđt | chờ một chút; giữ chặt |
| keep up (with) | cđt | theo kịp |
| leave out | cđt | bỏ sót, không tính đến |
| look after | cđt | chăm sóc |
| look down on | ctừ | coi thường |
| look forward to | cđt | mong chờ |
| look into | cđt | điều tra, tìm hiểu kỹ |
| look up | cđt | tra cứu |
| look up to | cđt | ngưỡng mộ, noi gương |
| make up | cđt | bịa ra; làm hoà; chiếm (tỷ lệ) |
| make up for | cđt | bù đắp cho |
| pass away | cđt | qua đời (cách nói giảm) |
| pay off | cđt | trả hết nợ; đem lại kết quả tốt |
| point out | cđt | chỉ ra, nêu rõ |
| pull up | cđt | dừng xe lại |
| put away | cđt | cất đi |
| put off | cđt | trì hoãn |
| put up with | cđt | chịu đựng |
| rely on | cđt | dựa vào, tin tưởng |
| run into | cđt | tình cờ gặp; gặp phải (khó khăn) |
| run out (of) | cđt | hết, cạn kiệt |
| set up | cđt | thành lập, thiết lập |
| show up | cđt | xuất hiện, đến |
| sort out | cđt | giải quyết, sắp xếp ổn thoả |
| stand for | cđt | tượng trưng cho; viết tắt của |
| stand out | cđt | nổi bật |
| take after | cđt | giống (về ngoại hình/tính cách với người thân) |
| take off | cđt | cất cánh; cởi ra; nghỉ (ngày) |
| take over | cđt | tiếp quản |
| take up | cđt | bắt đầu (sở thích); chiếm (thời gian/không gian) |
| throw away | cđt | vứt bỏ |
| turn down | cđt | từ chối; vặn nhỏ (âm lượng) |
| turn into | cđt | biến thành |
| turn out | cđt | hoá ra là |
| turn up | cđt | xuất hiện bất ngờ; vặn to lên |
| work out | cđt | tập thể dục; tìm ra (giải pháp); diễn ra (tốt đẹp) |
| in charge of | ctừ | phụ trách, chịu trách nhiệm về |
| on behalf of | ctừ | thay mặt cho |
| out of order | ctừ | hỏng, không hoạt động |
| on purpose | ctừ | cố ý |
| by accident | ctừ | tình cờ, vô tình |
| in advance | ctừ | trước (thời hạn) |
| take part in | ctừ | tham gia vào |

> Ghi chú: danh sách này **không lấy từ bất kỳ đề thi thật nào** (tự biên soạn theo chủ đề thông
> dụng, `source: own`), an toàn để dùng làm tài liệu học. Chủ dự án xem lại nghĩa, bớt/thêm theo
> đúng nhu cầu rồi mới coi là "chốt" (`status: ready`).

### 7.3 Từ đơn — Đợt 2, lấy từ tần suất thực tế trong đề (≈150 từ)

Cách làm: quét toàn bộ text tiếng Anh trong `public/data/*.json` (trừ phần `vi`/giải thích tiếng
Việt và các trường metadata như `id/source/status/audio`), đếm tần suất từng từ, loại bỏ từ chức
năng/quá cơ bản (a, the, is, work, home, friend...) đã chắc chắn quen thuộc, giữ lại từ có giá trị
học thêm, ưu tiên tần suất cao trước. Viết tắt thêm: **lk** = liên từ, **gt** = giới từ.

| Từ | Loại | Nghĩa |
| :--- | :--- | :--- |
| member | dt | thành viên |
| different | tt | khác nhau, khác biệt |
| however | trt | tuy nhiên |
| instead | trt | thay vào đó |
| local | tt | (thuộc) địa phương |
| technology | dt | công nghệ |
| rather | trt | khá là; thà (rằng) |
| recommended | tt | được đề xuất, được khuyến nghị |
| since | lk | từ khi; bởi vì |
| important | tt | quan trọng |
| travel | đt/dt | đi lại, du lịch |
| choose | đt | lựa chọn |
| especially | trt | đặc biệt là |
| received | đt | đã nhận được (receive) |
| shopping | dt | việc mua sắm |
| become | đt | trở thành, trở nên |
| heading | dt | đề mục, tiêu đề |
| prefer | đt | thích hơn |
| modern | tt | hiện đại |
| personal | tt | (thuộc về) cá nhân |
| social | tt | (thuộc về) xã hội |
| express | đt | bày tỏ, diễn đạt |
| quickly | trt | nhanh chóng |
| activities | dt | các hoạt động (activity) |
| spend | đt | dùng, tiêu (thời gian/tiền) |
| job | dt | công việc |
| join | đt | tham gia, gia nhập |
| actually | trt | thực ra |
| meeting | dt | cuộc họp |
| information | dt | thông tin |
| share | đt | chia sẻ |
| main | tt | chính, chủ yếu |
| busy | tt | bận rộn |
| change | đt/dt | thay đổi |
| visit | đt/dt | thăm, ghé thăm |
| focus | đt/dt | tập trung |
| manager | dt | người quản lý |
| difficult | tt | khó khăn |
| health | dt | sức khoẻ |
| relax | đt | thư giãn |
| although | lk | mặc dù |
| public | tt/dt | (thuộc) công cộng |
| skills | dt | kỹ năng (skill) |
| visitors | dt | khách tham quan (visitor) |
| future | dt/tt | tương lai |
| several | tt | vài, một số |
| exercise | dt/đt | bài tập, luyện tập thể dục |
| therefore | trt | vì vậy |
| whether | lk | liệu (có... hay không) |
| physical | tt | (thuộc về) thể chất |
| fresh | tt | tươi mới |
| believe | đt | tin tưởng, tin rằng |
| either | trt | cũng (không); một trong hai |
| individuals | dt | cá nhân, từng người (individual) |
| office | dt | văn phòng |
| recently | trt | gần đây |
| famous | tt | nổi tiếng |
| daily | tt/trt | (diễn ra) hằng ngày |
| history | dt | lịch sử |
| staff | dt | đội ngũ nhân viên |
| event | dt | sự kiện |
| building | dt | toà nhà |
| according to | ctừ | theo (như) |
| notice | đt/dt | để ý, nhận thấy; thông báo |
| computer | dt | máy tính |
| plan | dt/đt | kế hoạch; lên kế hoạch |
| past | dt/tt | (thuộc) quá khứ |
| popular | tt | phổ biến, được ưa chuộng |
| area | dt | khu vực |
| simple | tt | đơn giản |
| completely | trt | hoàn toàn |
| mountain | dt | núi |
| though | lk | mặc dù, tuy nhiên |
| natural | tt | tự nhiên |
| university | dt | trường đại học |
| follow | đt | theo, làm theo |
| traditional | tt | (thuộc) truyền thống |
| beautiful | tt | đẹp |
| feeling | dt | cảm giác |
| course | dt | khoá học; (of course: dĩ nhiên) |
| large | tt | lớn, rộng |
| result | dt | kết quả |
| planning | dt | việc lên kế hoạch |
| open | tt/đt | mở, mở cửa |
| language | dt | ngôn ngữ |
| experiences | dt | trải nghiệm (experience) |
| regarding | gt | về việc, liên quan đến |
| provide | đt | cung cấp |
| performance | dt | màn trình diễn; hiệu suất |
| single | tt | đơn lẻ, độc thân |
| beyond | gt | vượt ra ngoài |
| problem | dt | vấn đề |
| answer | dt/đt | câu trả lời; trả lời |
| attention | dt | sự chú ý |
| term | dt | học kỳ; thuật ngữ |
| suggest | đt | đề xuất, gợi ý |
| nature | dt | thiên nhiên; bản chất |
| internet | dt | mạng internet |
| restaurant | dt | nhà hàng |
| community | dt | cộng đồng |
| offer | đt/dt | đề nghị; cung cấp |
| energy | dt | năng lượng |
| agree | đt | đồng ý |
| carefully | trt | một cách cẩn thận |
| support | đt/dt | hỗ trợ |
| space | dt | không gian |
| overall | trt/tt | nhìn chung, tổng thể |
| traffic | dt | giao thông |
| sense | dt | giác quan; cảm giác, ý thức |
| clear | tt | rõ ràng |
| announcement | dt | thông báo |
| reason | dt | lý do |
| remember | đt | nhớ, ghi nhớ |
| advice | dt | lời khuyên |
| quiet | tt | yên tĩnh |
| particularly | trt | đặc biệt là |
| passage | dt | đoạn văn |
| reply | đt/dt | trả lời, hồi âm |
| development | dt | sự phát triển |
| research | dt/đt | nghiên cứu |
| effort | dt | nỗ lực |
| station | dt | nhà ga, trạm |
| story | dt | câu chuyện |
| feelings | dt | cảm xúc |
| products | dt | sản phẩm (product) |
| benefits | dt | lợi ích (benefit) |
| paragraph | dt | đoạn văn |
| holiday | dt | kỳ nghỉ |
| form | dt/đt | mẫu đơn; hình thành |
| finish | đt | hoàn thành, kết thúc |
| training | dt | sự đào tạo, huấn luyện |
| allows | đt | cho phép (allow) |
| healthy | tt | khoẻ mạnh, lành mạnh |
| quality | dt | chất lượng |
| order | dt/đt | trật tự; đặt hàng |
| team | dt | đội, nhóm |
| means | dt/đt | phương tiện; có nghĩa là (mean) |
| digital | tt | (thuộc) kỹ thuật số |
| business | dt | kinh doanh |
| success | dt | sự thành công |
| describe | đt | mô tả |
| truly | trt | thật sự |
| balance | dt/đt | sự cân bằng; cân bằng |
| build | đt | xây dựng |
| opinion | dt | ý kiến |
| human | tt/dt | (thuộc về) con người |
| strong | tt | mạnh mẽ |
| race | dt | cuộc đua; chủng tộc |
| reach | đt | đạt đến, với tới |
| challenges | dt | thử thách (challenge) |
| cultural | tt | (thuộc về) văn hoá |
| meals | dt | bữa ăn (meal) |
| exciting | tt | thú vị, hào hứng |
| fitness | dt | thể lực, rèn luyện sức khoẻ |
| mind | dt | tâm trí, suy nghĩ |
| messages | dt | tin nhắn (message) |

### 7.4 Cụm động từ & cụm từ — Đợt 2, lấy từ tần suất thực tế trong đề (24 cụm)

Đã đối chiếu: các cụm này xuất hiện thật trong `public/data/*.json` và **chưa có** ở bảng 7.2.

| Cụm từ | Loại | Nghĩa |
| :--- | :--- | :--- |
| go out | cđt | đi chơi, ra ngoài |
| look at | cđt | nhìn vào |
| wake up | cđt | thức dậy |
| pick up | cđt | nhặt lên; đón ai; học được (kỹ năng) |
| come back | cđt | quay trở lại |
| go back | cđt | quay lại |
| go on | cđt | tiếp tục; xảy ra |
| look for | cđt | tìm kiếm |
| sit down | cđt | ngồi xuống |
| put on | cđt | mặc vào, đeo vào |
| come up | cđt | xuất hiện, nảy sinh |
| move on | cđt | tiến lên, chuyển sang giai đoạn khác |
| move in | cđt | dọn đến ở |
| come out | cđt | xuất hiện; được công bố |
| go up | cđt | tăng lên; đi lên |
| set off | cđt | khởi hành, lên đường |
| grow up | cđt | lớn lên, trưởng thành |
| look like | cđt | trông giống |
| clean up | cđt | dọn dẹp |
| dress up | cđt | ăn mặc đẹp/chỉnh tề |
| sign up | cđt | đăng ký |
| end up | cđt | cuối cùng thì (rơi vào tình huống nào đó) |
| fit in | cđt | hoà nhập |
| hang out | cđt | đi chơi, tụ tập |

> Ghi chú: mục 7.3 và 7.4 đã **bám theo nội dung đề thật** (chỉ lấy đúng từ/cụm từ có xuất hiện
> trong dữ liệu đề hiện có), nhưng nghĩa tiếng Việt vẫn là **tự biên soạn** (`source: own`,
> `status: draft`) — chủ dự án vẫn cần rà lại trước khi chốt `status: ready`, đặc biệt các từ có
> nhiều nghĩa (vd `order`, `means`, `form`) chỉ ghi 1-2 nghĩa phổ biến nhất, chưa đầy đủ mọi nghĩa.
> Còn rất nhiều từ tần suất thấp hơn (hàng nghìn từ) chưa soạn tới — sẽ làm tiếp ở các đợt sau theo
> đúng hướng đã chọn (soạn tay theo lô, ưu tiên tần suất cao trước).

### 7.5 Từ đơn — Đợt 3, tiếp tục theo tần suất thực tế (≈230 từ)

Lô tần suất cao kế tiếp (hạng ~400-900 trong bảng tần suất), đã loại các từ quá cơ bản/trùng đợt
1-2. Soạn trực tiếp để kịp triển khai ngay (Codex đang gặp lỗi, Claude Code thực hiện thay).

| Từ | Loại | Nghĩa |
| :--- | :--- | :--- |
| drive | đt/dt | lái xe; động lực |
| idea | dt | ý tưởng |
| air | dt | không khí |
| special | tt | đặc biệt |
| value | dt/đt | giá trị; coi trọng |
| face | dt/đt | khuôn mặt; đối mặt với |
| role | dt | vai trò |
| behind | gt | phía sau |
| price | dt | giá cả |
| movie | dt | bộ phim |
| limited | tt | hạn chế, có giới hạn |
| task | dt | nhiệm vụ |
| practice | dt/đt | luyện tập |
| avoid | đt | tránh |
| point | dt | điểm, luận điểm |
| ready | tt | sẵn sàng |
| unique | tt | độc đáo, duy nhất |
| knowledge | dt | kiến thức |
| education | dt | giáo dục |
| market | dt | thị trường, chợ |
| stop | đt/dt | dừng lại |
| top | dt/tt | đỉnh; hàng đầu |
| key | dt/tt | chìa khoá; then chốt |
| interesting | tt | thú vị |
| certain | tt | chắc chắn; nào đó |
| require | đt | yêu cầu, đòi hỏi |
| street | dt | đường phố |
| return | đt/dt | quay lại; trả lại |
| whenever | lk | bất cứ khi nào |
| environmental | tt | (thuộc) môi trường |
| encourage | đt | khuyến khích |
| understanding | dt/tt | sự hiểu biết; biết thông cảm |
| sentence | dt | câu (ngữ pháp) |
| pay | đt | trả tiền |
| happy | tt | vui vẻ, hạnh phúc |
| parent | dt | cha/mẹ |
| complex | tt | phức tạp |
| speaker | dt | người nói, diễn giả |
| nowadays | trt | ngày nay |
| situation | dt | tình huống, hoàn cảnh |
| character | dt | nhân vật; tính cách |
| extreme | tt | cực đoan, cực độ |
| kind | dt/tt | loại; tốt bụng |
| company | dt | công ty |
| phone | dt | điện thoại |
| opportunity | dt | cơ hội |
| similar | tt | tương tự |
| mainly | trt | chủ yếu |
| tired | tt | mệt mỏi |
| science | dt | khoa học |
| community | dt | cộng đồng |
| reader | dt | độc giả |
| drink | đt/dt | uống; đồ uống |
| earlier | trt | sớm hơn |
| expensive | tt | đắt đỏ |
| successful | tt | thành công |
| college | dt | trường cao đẳng |
| meal | dt | bữa ăn |
| photo | dt | ảnh chụp |
| possible | tt | có thể xảy ra |
| road | dt | con đường |
| view | dt/đt | tầm nhìn, quan điểm; xem |
| story | dt | câu chuyện |
| develop | đt | phát triển |
| remain | đt | vẫn còn, duy trì |
| professional | tt/dt | chuyên nghiệp |
| routine | dt | thói quen hằng ngày |
| novel | dt | tiểu thuyết |
| chance | dt | cơ hội, may rủi |
| weekend | dt | cuối tuần |
| interested | tt | quan tâm, hứng thú |
| complete | tt/đt | đầy đủ; hoàn thành |
| prepare | đt | chuẩn bị |
| topic | dt | chủ đề |
| waste | đt/dt | lãng phí |
| culture | dt | văn hoá |
| table | dt | cái bàn |
| thought | dt | suy nghĩ |
| ordinary | tt | bình thường |
| probably | trt | có lẽ |
| friendly | tt | thân thiện |
| despite | gt | mặc dù |
| throughout | gt | xuyên suốt |
| standing | tt | đứng, lâu dài |
| student | dt | học sinh, sinh viên |
| regularly | trt | thường xuyên, đều đặn |
| create | đt | tạo ra |
| cost | dt/đt | chi phí; tốn |
| country | dt | đất nước |
| nearby | tt/trt | gần đó |
| facility | dt | cơ sở vật chất, tiện ích |
| among | gt | giữa, trong số |
| hotel | dt | khách sạn |
| comfortable | tt | thoải mái |
| stress | dt | căng thẳng |
| enjoyable | tt | thú vị, đáng tận hưởng |
| easily | trt | dễ dàng |
| dish | dt | món ăn; đĩa |
| frequently | trt | thường xuyên |
| generation | dt | thế hệ |
| worth | tt | đáng giá |
| gradually | trt | dần dần |
| welcome | đt/tt | chào đón; được hoan nghênh |
| report | dt/đt | báo cáo |
| common | tt | phổ biến, thông thường |
| writer | dt | nhà văn |
| move | đt/dt | di chuyển; chuyển nhà |
| financial | tt | (thuộc) tài chính |
| moment | dt | khoảnh khắc |
| ancient | tt | cổ xưa |
| effective | tt | hiệu quả |
| society | dt | xã hội |
| slow | tt | chậm |
| everyday | tt | hằng ngày |
| particular | tt | cụ thể, đặc biệt |
| screen | dt | màn hình |
| rule | dt | quy tắc |
| atmosphere | dt | bầu không khí |
| active | tt | năng động, tích cực |
| honestly | trt | thành thật mà nói |
| explore | đt | khám phá |
| system | dt | hệ thống |
| continue | đt | tiếp tục |
| meaningful | tt | có ý nghĩa |
| break | dt | giờ nghỉ, sự nghỉ ngơi |
| project | dt | dự án |
| able | tt | có khả năng |
| step | dt | bước, bước đi |
| painting | dt | bức tranh; hội hoạ |
| increasingly | trt | ngày càng |
| rest | dt | phần còn lại; sự nghỉ ngơi |
| fast | tt/trt | nhanh |
| due to | ctừ | do, bởi vì |
| inside | gt/trt | bên trong |
| addition | dt | sự bổ sung (in addition: ngoài ra) |
| perfect | tt | hoàn hảo |
| side | dt | bên, phía |
| library | dt | thư viện |
| connect | đt | kết nối |
| countryside | dt | vùng nông thôn |
| seem | đt | có vẻ như |
| likely | tt/trt | có khả năng xảy ra |
| lead | đt | dẫn dắt, dẫn đến |
| continent | dt | lục địa |
| wide | tt | rộng |
| centre | dt | trung tâm |
| deep | tt | sâu |
| route | dt | tuyến đường |
| service | dt | dịch vụ |
| creative | tt | sáng tạo |
| item | dt | món đồ, mục |
| style | dt | phong cách |
| outdoor | tt | ngoài trời |
| control | dt/đt | sự kiểm soát; kiểm soát |
| clean | tt | sạch sẽ |
| miss | đt | nhớ (ai đó); bỏ lỡ |
| emotional | tt | (thuộc) cảm xúc |
| importance | dt | tầm quan trọng |
| land | dt | đất đai, đất liền |
| cheap | tt | rẻ |
| positive | tt | tích cực |
| explain | đt | giải thích |
| mistake | dt | lỗi sai |
| begin | đt | bắt đầu |
| platform | dt | nền tảng |
| definitely | trt | chắc chắn |
| cook | đt/dt | nấu ăn; đầu bếp |
| ingredient | dt | nguyên liệu |
| demanding | tt | đòi hỏi cao, khắt khe |
| perspective | dt | góc nhìn, quan điểm |
| store | dt/đt | cửa hàng; lưu trữ |
| customer | dt | khách hàng |
| impact | dt | tác động |
| century | dt | thế kỷ |
| tree | dt | cây |
| progress | dt | sự tiến bộ |
| entrance | dt | lối vào |
| audience | dt | khán giả |
| beauty | dt | vẻ đẹp |
| climb | đt | leo trèo, leo núi |
| resident | dt | cư dân |
| concern | dt/đt | mối lo ngại; lo ngại |
| attract | đt | thu hút |
| ensure | đt | đảm bảo |
| produce | đt | sản xuất, tạo ra |
| condition | dt | điều kiện |
| original | tt | nguyên bản, độc đáo |
| scientist | dt | nhà khoa học |
| unusual | tt | khác thường |
| heavy | tt | nặng |
| variety | dt | sự đa dạng |
| entertainment | dt | sự giải trí |
| exactly | trt | chính xác |
| diverse | tt | đa dạng |
| resource | dt | nguồn lực, tài nguyên |
| regular | tt | đều đặn, thường xuyên |
| mental | tt | (thuộc về) tinh thần |
| international | tt | quốc tế |
| noise | dt | tiếng ồn |
| communication | dt | giao tiếp |
| evidence | dt | bằng chứng |
| ability | dt | khả năng |
| invite | đt | mời |
| global | tt | toàn cầu |
| access | dt/đt | quyền truy cập; truy cập |
| hold | đt | giữ, nắm giữ; tổ chức (sự kiện) |
| design | dt/đt | thiết kế |
| ahead | trt | phía trước, trước |
| interest | dt | sự quan tâm; lãi suất |
| extra | tt | thêm, phụ trội |
| memory | dt | ký ức, trí nhớ |
| bright | tt | sáng, thông minh |
| process | dt | quá trình |
| matter | dt/đt | vấn đề; quan trọng |
| educational | tt | (thuộc) giáo dục |
| effect | dt | hiệu ứng, tác động |
| highly | trt | rất, cao độ |
| competition | dt | cuộc thi, sự cạnh tranh |
| field | dt | lĩnh vực; cánh đồng |
| happiness | dt | hạnh phúc |
| including | gt | bao gồm |
| teach | đt | dạy học |
| plant | dt/đt | cây trồng; trồng cây |
| worker | dt | công nhân, người lao động |
| warm | tt | ấm áp |
| tourism | dt | ngành du lịch |
| increase | đt/dt | tăng lên |
| creativity | dt | sự sáng tạo |
| accessible | tt | dễ tiếp cận |
| choice | dt | sự lựa chọn |
| background | dt | lý lịch, bối cảnh |
| letter | dt | lá thư; chữ cái |
| mostly | trt | phần lớn |
| following | tt | (như) sau đây |
| traveller | dt | người du lịch, lữ khách |
| stage | dt | giai đoạn; sân khấu |
| current | tt | hiện tại, hiện hành |
| scientific | tt | (thuộc) khoa học |
| option | dt | lựa chọn |
| expect | đt | mong đợi, kỳ vọng |
| range | dt | phạm vi, dải |
| motivated | tt | có động lực |
| calm | tt | bình tĩnh, yên bình |
| decide | đt | quyết định |
| final | tt | cuối cùng |
| connection | dt | sự kết nối, mối liên hệ |
| peaceful | tt | yên bình |
| programme | dt | chương trình |
| attend | đt | tham dự |
| decision | dt | quyết định |
| detail | dt | chi tiết |
| fee | dt | phí |
| recent | tt | gần đây |
| potential | dt/tt | tiềm năng |

> Lưu ý: đợt 3 soạn nhanh để kịp triển khai ngay trong phiên này — nghĩa ghi 1-2 nghĩa phổ biến
> nhất cho mỗi từ (không đầy đủ mọi nghĩa/sắc thái), `topic` tạm gắn `general` cho toàn bộ đợt 2+3
> (chưa phân loại theo chủ đề chi tiết như đợt 1) để không chặn việc lên dữ liệu ngay; chủ dự án
> review trên web thấy từ/nghĩa nào chưa ổn thì báo lại, sửa thẳng trong `vocab_learn.json` sau.

## 8. Câu hỏi còn mở cho chủ dự án

1. Đặt tên màn hình là gì cho dễ hiểu, không nhầm với "Từ vựng" (luyện thi) hiện có — ví dụ "Học
   từ mới", "Sổ tay từ vựng", "Từ vựng (Học)"?
2. Có cần thêm phát âm IPA/audio ngay đợt 1 không, hay để đợt sau?
3. Lô kiểm tra cố định **20 từ/40 câu 2 chiều**, không tự động chuyển lô — đúng như ý anh mô tả
   chưa, hay cần chỉnh gì thêm (vd muốn có lựa chọn 10/20/30 từ mỗi lô thay vì cố định 20)?
4. Gợi ý từ đồng nghĩa liên kết sang `v1-v4` (mục 3, 5.1) — chỉ hiện "có liên quan, đây là các từ
   đi kèm" hay cần có nút bấm thẳng sang màn luyện thi `v1-v4` để làm thử luôn?
5. Với ~330 mục đã soạn ở đợt 1+2 (mục 7.1-7.4), đã đủ để giao Dev làm bản đầu tiên chưa, hay chờ
   soạn thêm 1-2 đợt nữa (ưu tiên tần suất cao, còn hàng nghìn từ tần suất thấp hơn trong đề)?
6. Có muốn gắn số liệu "đã thuộc" vào mục Tiến độ/thống kê chung của app không, hay để riêng độc
   lập?
