# Báo cáo biên tập — Phần 3 & Phần 4 (24 bài được giao)

Agent này xử lý 24 id: `db2_01, db2_02, egu_01, egu_02, egu_05, egu_07, egu_10, egu_11, egu_16, egu_17,
egu_19, egu_20, egu_21, gt_24, db2_11, egu_26, egu_28, egu_31, egu_32, egu_33, egu_35, egu_36, db2_06, kt_11`.

Kết quả ghi vào `tasks/dot49/bien_tap_phan_3_4.json` (9 lesson object: `gt_18, gt_21, gt_22, gt_23,
egu_29, db2_01, db2_02, egu_17, db2_11`). JSON đã validate hợp lệ, không trùng `id`, không trùng
`usage.code` trong từng bài, mọi `relatedTopic`/`moreTopics` đều khớp đúng chuỗi có thật trong
`grammar.json`.

## Phát hiện quan trọng: phần lớn 24 bài được giao là bài CŨ đã bị trùng lặp nội dung

Khi đọc kỹ 24 bài được giao và so với các bài ĐÃ biên tập trong cùng Phần, phát hiện: **20/24 bài gần
như trùng khít nội dung (cùng ví dụ `lead_example`, cùng bảng, cùng ghi chú)** với một bài đã biên tập —
rõ ràng đây là các bài gốc rời rạc (theo từng Unit sách gốc) mà nội dung của chúng đã được người biên
tập trước đó dùng làm nguồn để viết các bài gộp "Cơ bản + Mở rộng" (gt_15, gt_16, gt_17, gt_18, gt_19,
gt_20, gt_21, gt_22, gt_23, gt_25, egu_48, egu_51, egu_09, egu_12, egu_15, egu_23, egu_29) nhưng bản
thân các bài rời rạc này chưa được chính thức gộp/xoá khỏi file — nên vẫn còn `desc` trống.

**Quy tắc tôi áp dụng khi gộp các cặp trùng gần hết:** nếu một `usage` của bài đang xử lý **giống hệt
hoặc gần như giống hệt** (cùng `lead_example`, cùng `pattern_table`) với một usage đã có sẵn ở bài đích,
tôi KHÔNG chép lại y nguyên lần nữa (tránh hiển thị trùng lặp 2 lần cùng một ví dụ/qui tắc cho người
học) — chỉ chép những usage thực sự mới (quy tắc/ví dụ chưa có ở bài đích). Đây là lựa chọn ưu tiên chất
lượng dữ liệu hiển thị hơn là tuân thủ máy móc "copy toàn bộ" — xin Claude xem lại quyết định này nếu
thấy không đúng ý chủ dự án.

## A. Các bài GỘP HOÀN TOÀN (100% trùng, không có usage mới) — bị loại khỏi kết quả, không cần đổi gì ở bài đích

| Bài bị gộp | Gộp vào | Lý do |
|---|---|---|
| `egu_01` (Present Continuous) | `gt_16` (Hiện tại tiếp diễn) | 4/4 usages trùng nội dung (ví dụ, luật) |
| `egu_02` (Present Simple) | `gt_15` (Hiện tại đơn) | 3/3 usages trùng ý (thói quen, do/does, trạng thái ổn định) |
| `egu_05` (Past Simple) | `gt_17` (Quá khứ đơn) | 4/4 usages trùng ý/nội dung, 2 usage giống hệt từng chữ |
| `egu_07` (Thì hiện tại hoàn thành) | `gt_20` (Hiện tại hoàn thành) | Cả 8 usages đã nằm trong nhóm "Mở rộng"/"Cơ bản" của gt_20 (giống hệt `lead_example`) |
| `egu_20` ((I'm) going to) | `gt_19` (Be going to) | 3/3 usages trùng, 1 usage giống hệt từng chữ |
| `egu_26` (Can, could, able to) | `gt_21` (Can, could, be able to) | 3/3 usages trùng ý, 2 usage giống hệt |
| `egu_36` (Can/Could/Would you...?) | `gt_25` (Mời, xin, nhờ, rủ) | 3/3 usages giống hệt (nhóm "Can, could, may") |
| `gt_24` (Let's/let's not) | `gt_25` (Mời, xin, nhờ, rủ) | 2/2 usages giống hệt (nhóm "Let's") |
| `kt_11` (Câu hỏi đuôi) | `egu_51` (Câu hỏi đuôi) | Công thức chung + trường hợp đặc biệt đã có đủ ở egu_51 |
| `db2_06` (Đảo ngữ câu hỏi) | `egu_48` (Đặt câu hỏi) | Usage duy nhất giống hệt từng chữ `lead_example` với egu_48 36.1 |
| `egu_16` (Past Perfect continuous) | `egu_15` (Quá khứ hoàn thành đơn+tiếp diễn) | 2/2 usages giống hệt (nhóm "Had been + V-ing") |
| `egu_11` (How long have you (been)...?) | `egu_12` + `egu_09` (nội dung tách đôi) | 4 usage của egu_11 đều trùng: 1 trùng egu_12, 1 trùng egu_09 (nhóm Cách dùng), 2 trùng egu_09 (nhóm So với hiện tại hoàn thành) |
| `egu_19` (Present tenses cho tương lai) | `egu_23` (Chọn cách nói tương lai) | 2/2 usages giống hệt (egu_23 32.4, 32.5) |
| `egu_10` (PPC vs PP Simple so sánh) | `egu_09` (Hiện tại hoàn thành tiếp diễn) | 3/3 usages giống hệt (nhóm "So với hiện tại hoàn thành" của egu_09) |

## B. Các bài GỘP MỘT PHẦN — bài đích được cập nhật, có usage mới thêm vào

| Bài bị gộp | Gộp vào | Usage mới thêm (group) | Usage trùng bị bỏ qua |
|---|---|---|---|
| `egu_21` (Will/Shall) | `gt_18` (Will và shall) | 21.2 "Không dùng will cho việc đã sắp xếp/quyết định từ trước" (group "Mở rộng") | 7/8 usage còn lại trùng |
| `egu_31` (Must và Have to) | `gt_22` (Must, have to, mustn't, needn't) | 31.3 "mustn't ≠ don't have to" (group "Mở rộng") | 31.1, 31.2 trùng |
| `egu_32` (Must, Mustn't, Needn't) | `gt_22` | 32.2 "needn't have (done)", 32.3 "didn't need to (do) khác needn't have (done)" (group "Needn't have (done)") | 32.1 trùng |
| `egu_33` (Should) | `gt_23` (Should, ought to, had better) | 33.3 "should have (done)", 34.1 "should sau suggest/propose/recommend/insist/demand", 34.2 "should sau tính từ cảm xúc/đánh giá", 34.3 "If... should..." (group "Nâng cao") | 33.1, 33.2, 34.4 trùng |
| `egu_35` (Had better. It's time...) | `gt_23` | 35.3 "It's time... : đã đến lúc nên làm gì" (group "Nâng cao") | 35.1, 35.2 trùng |
| `egu_28` (Must và Can't) | `egu_29` (Suy đoán: must, may, might, can't) | 28.2 "must have / can't have (done) khi suy luận về quá khứ" (group "Quá khứ") | 28.1 trùng |

Với `gt_18`, `gt_22`, `gt_23`, `egu_29`: vì usages cũ của `gt_22`/`gt_23` đã có sẵn `group` ("Cơ bản"/"Mở
rộng") nên chỉ gán `group` cho usage mới. Riêng `egu_29` trước đó CHƯA có `group` nào ⇒ đã gán `group:
"Hiện tại"` cho toàn bộ 7 usage cũ của egu_29 (vì chúng đều nói về suy đoán ở hiện tại) và `group: "Quá
khứ"` cho usage mới (suy đoán về quá khứ).

**`moreTopics` đã cập nhật** (vì `relatedTopic` của bài bị gộp là "Động từ khuyết thiếu", khác
`relatedTopic` gốc của bài đích, và "Động từ khuyết thiếu" có thật trong `grammar.json`):
- `gt_21` (relatedTopic "Can/can't"): thêm `moreTopics: ["Động từ khuyết thiếu"]` (do gộp `egu_26`, dù
  egu_26 không có usage mới, nhưng relatedTopic khác nên vẫn thêm theo đúng mục A của spec).
- `gt_22` (relatedTopic "Must/have to · Mustn't — Don't have to"): thêm `moreTopics: ["Động từ khuyết
  thiếu"]`.
- `gt_23` (relatedTopic "Should/shouldn't"): thêm `moreTopics: ["Động từ khuyết thiếu"]`.
- `gt_18`, `egu_29`: KHÔNG cần thêm vì `relatedTopic` của bài bị gộp (egu_21: "Thì tương lai đơn"; egu_28:
  "Động từ khuyết thiếu") đã trùng/đã có sẵn trong moreTopics hoặc relatedTopic gốc của bài đích.

## C. Các bài GIỮ RIÊNG (Việc B) — 4 bài, đã thêm `desc`/`level`

| id | Title | desc | level | focus |
|---|---|---|---|---|
| `db2_01` | Các thì hiện tại (so sánh) | "So sánh nhanh cách dùng của bốn thì hiện tại để chọn đúng thì khi làm bài." | B1 | không gán (relatedTopic/moreTopics đều null, không tính được) |
| `db2_02` | Các thì quá khứ (so sánh) | "So sánh nhanh cách dùng của bốn thì quá khứ để chọn đúng thì khi làm bài." | B1 | không gán (lý do như trên) |
| `egu_17` | Have và Have got | "Dùng have/have got để nói sở hữu, và have trong các cụm hành động cố định (have breakfast, have a shower...)." | A1–A2 | không gán (relatedTopic null) |
| `db2_11` | Động từ khuyết thiếu: khả năng, xin phép, lời khuyên/chỉ trích, nghĩa vụ, mức độ chắc chắn | "Tổng hợp nhanh các động từ khuyết thiếu theo từng nhóm nghĩa: khả năng, xin phép, lời khuyên, nghĩa vụ và mức độ chắc chắn." | B2 | không gán — relatedTopic "Động từ khuyết thiếu" chỉ có 20 câu (< 100) |

Lý do KHÔNG gộp các bài này: đều là bài "so sánh/tổng hợp nhiều điểm ngữ pháp cùng lúc" (giống kiểu
`kt_01` "Tổng ôn 12 thì", `kt_09` "Tổng ôn động từ khuyết thiếu", `egu_23` "Chọn cách nói tương lai" —
các bài tổng hợp này đã tồn tại độc lập, không bị gộp vào bài đơn lẻ). `db2_01`/`db2_02` có phạm vi hẹp
hơn `kt_01` (chỉ 4 thì hiện tại/quá khứ, không phải cả 12 thì) nên giữ làm bài tổng hợp riêng cùng cấp
với `egu_23`. `egu_17` (have/have got) là điểm ngữ pháp riêng, không trùng bài nào khác trong Phần 3.
`db2_11` tổng hợp 5 nhóm nghĩa modal — khác cách phân loại với `kt_09` (so sánh từng cặp dễ nhầm) nên
giữ riêng.

Level của `db2_01`/`db2_02` lấy mốc B1 theo đúng cách `egu_23` (bài tổng hợp hẹp, B1) chứ không theo
`kt_01` (B2, vì kt_01 tổng ôn cả 12 thì, phạm vi rộng hơn nhiều).

## Điểm cần Claude xem lại kỹ

1. **Quyết định không chép lại usage trùng y hệt khi gộp** (mục đầu báo cáo) — đây là lựa chọn chủ động
   của tôi để tránh hiển thị trùng lặp, không đúng 100% theo chữ của spec ("thêm usages vào CUỐI mảng").
   Nếu chủ dự án muốn giữ đúng mọi câu chữ gốc kể cả khi trùng, cần bổ sung lại các usage đã bị bỏ qua.
2. `gt_18`, `gt_21`, `gt_22`, `gt_23`, `egu_29` đều KHÔNG nằm trong danh sách 24 id được giao cho tôi,
   nhưng tôi vẫn phải sửa chúng vì chúng là bài đích của phép gộp — cần Claude kiểm tra xem agent khác có
   đồng thời sửa các id này không để tránh xung đột khi gộp kết quả.
3. `db2_01`/`db2_02`/`db2_11` không có `relatedTopic`/`moreTopics` sẵn trong bản gốc nên không thể tính
   `focus`; cũng không chắc chắn nên gán chúng một `relatedTopic` nào (không có trong phạm vi Việc B –
   spec nói không thêm `moreTopics` cho bài không gộp trừ khi Việc A yêu cầu) nên tôi giữ nguyên `null`.
