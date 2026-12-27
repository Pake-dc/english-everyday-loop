# Báo cáo biên tập — Phần 1 & Phần 2 (nhóm 17 id)

Agent này được giao: `gt_02, gt_06, gt_13, gt_14, db2_03, kt_15, ktB_08, egu_68, egu_70, egu_78,
egu_81, egu_83, egu_84, egu_85, egu_86, egu_89, egu_90`.

File kết quả: `tasks/dot49/bien_tap_phan_1_2.json` — chứa 7 lesson object đầy đủ (4 bài đích đã
được cập nhật do gộp, 3 bài giữ riêng đã thêm desc/level). JSON đã validate hợp lệ, không trùng
`id`, không trùng `code` trong từng bài, mọi `relatedTopic`/`moreTopics` đều có thật trong
`grammar.json`.

## 1. Các cặp GỘP đã phát hiện (Việc A)

Phát hiện quan trọng: nhiều bài trong Phần 1/2 đã được biên tập trước (94 bài, có `desc`) hóa ra
là **bản gộp sẵn, nội dung trùng lặp y hệt (từng chữ)** với các bài chưa biên tập trong danh sách
được giao. Đây gần như chắc chắn là cùng một điểm ngữ pháp (không chỉ "có liên quan"), vì
`lead_example`, `rule_table`, `pattern_table`, `note`, `summary` giống hệt nhau. Danh sách gộp:

| Bài bị gộp | Gộp vào | Căn cứ | Có cần thêm nội dung vào bài đích không? |
|---|---|---|---|
| `gt_02` (Đại từ tân ngữ) | `gt_01` (Đại từ: I/me, he/him, they/them) | Usages 2.1, 2.2 trùng y hệt usages 1.2, 1.3 của `gt_01` (đã có `group` "Làm tân ngữ: me, him, her…"). `gt_01.moreTopics` đã có sẵn "Đại từ tân ngữ". | KHÔNG — `gt_01` giữ nguyên, không đưa vào file kết quả. |
| `gt_06` (Danh từ số ít) | `gt_07` (Danh từ số ít và số nhiều) | Usage 6.1 trùng y hệt usage 7.1 của `gt_07` (nhóm "Cơ bản"). `relatedTopic` hai bài giống hệt nhau ("Danh từ số ít"). | KHÔNG — `gt_07` giữ nguyên. |
| `egu_78` (Singular and plural — đặc biệt) | `gt_07` | 5 usages (78.1–78.5) trùng y hệt usages 7.5–7.9 của `gt_07` (nhóm "Trường hợp đặc biệt"). | KHÔNG — `gt_07` giữ nguyên (đã gộp cả `gt_06` lẫn `egu_78` từ trước). |
| `gt_13` (A few/a little) | `gt_12` (Much, many, a lot of, (a) few, (a) little) | Usages 13.1, 13.2 trùng y hệt usages 13.7, 13.8 của `gt_12`. `gt_12.moreTopics` đã có "A few/a little". | KHÔNG nội dung — nhưng xem dòng `egu_86` bên dưới, `gt_12` được cập nhật `moreTopics`. |
| `gt_14` (A lot of) | `gt_12` | Usage 14.1 trùng y hệt usage 13.4 của `gt_12`. `gt_12.moreTopics` đã có "A lot of". | KHÔNG nội dung riêng. |
| `egu_86` (Much, many, little, few, a lot, plenty) | `gt_12` | Usages 86.2–86.4 trùng y hệt usages 13.5, 13.3, 13.9 của `gt_12`; usage 86.1 là một cách trình bày khác của cùng quy tắc many/much đã có ở 13.1/13.2. `relatedTopic` của `egu_86` là "Lượng từ", **chưa** có trong `moreTopics` của `gt_12` → đã thêm "Lượng từ" vào `moreTopics` (để không mất nút luyện tập theo chủ đề này). | CÓ — chỉ thêm `moreTopics`, không thêm usage mới (nội dung đã có sẵn). |
| `egu_68` (Danh từ đếm được và không đếm được) | `gt_08` (cùng tên) | Usages 68.1, 68.3, 69.1, 69.2, 69.3 trùng y hệt usages 8.1, 8.4, 8.5, 8.6, 8.7 của `gt_08`. Riêng usage **68.2** ("a/an chỉ dùng với danh từ đếm được số ít") có nội dung chưa xuất hiện rõ ràng trong `gt_08` (quy tắc "a/an bắt buộc với số ít, số nhiều đứng một mình không cần a") → đã thêm usage này vào cuối `gt_08.usages`, gán `group`: "Bổ sung: a/an bắt buộc với số ít". | CÓ — thêm 1 usage mới (68.2) với group mới; 5 usage còn lại bị bỏ vì trùng lặp hoàn toàn. |
| `egu_83` (There... and it...) | `gt_10` (There is, there are) | Usages 83.1–83.4 trùng y hệt usages 6.4–6.7 của `gt_10` (nhóm "There hay it?"). | KHÔNG — `gt_10` giữ nguyên. |
| `egu_84` (Some and any) | `gt_11` (Some, any, no, none) | Usages 84.1–84.4 trùng y hệt usages 12.6–12.8 (và một phần 12.5 không tính) — chính xác là nhóm "Some, any mở rộng" (12.5–12.8) của `gt_11`. `egu_84.relatedTopic` = "Lượng từ", chưa có trong `gt_11` → đã thêm vào `moreTopics`. | CÓ — chỉ thêm `moreTopics` "Lượng từ". |
| `egu_85` (No/none/any) | `gt_11` | Usages 85.1–85.4 trùng y hệt usages 12.9–12.12 (nhóm "No, none, nobody") của `gt_11`. `egu_85.relatedTopic` cũng là "Lượng từ" (đã thêm, trùng với dòng trên, không thêm 2 lần). | CÓ (đã gộp chung với dòng egu_84 ở trên — chỉ 1 lần thêm "Lượng từ" vào `moreTopics` của `gt_11`). |
| `egu_81` (A friend of mine. My own house. On my own/by myself) | `egu_80` (Sở hữu cách ('s) và of) | Usages 81.1–81.3 trùng y hệt usages 16.6–16.8 của `egu_80` (nhóm "A friend of mine, my own"). | KHÔNG — `egu_80` giữ nguyên. |
| `egu_89` (All, every and whole) | `egu_87` (All, most, some, none (of); every, whole) | Usages 89.1–89.5 trùng y hệt usages 14.6–14.10 của `egu_87` (nhóm "All, every, whole"). | KHÔNG — `egu_87` giữ nguyên. |
| `egu_90` (Each and every) | `egu_88` (Both, either, neither; each, every; other, another) | Usages 90.1–90.5 trùng y hệt usages 15.6–15.10 của `egu_88` (nhóm "Each, every"). `egu_90.relatedTopic` = "Lượng từ", chưa có trong `egu_88.moreTopics` (hiện chỉ có "Nâng cao · Lượng từ") → đã thêm "Lượng từ". | CÓ — chỉ thêm `moreTopics`. |
| `egu_70` (Countable nouns with a/an and some) | **Chia làm 2**, cả 2 đều trùng sẵn | Usages 70.1, 70.2 trùng y hệt usages 9.2, 9.3 của `egu_71` (A, an, the: quy tắc chính); usage 70.3 trùng y hệt usage 12.5 của `gt_11`. | KHÔNG — cả `egu_71` và `gt_11` (phần usage 12.5) đều giữ nguyên, không có nội dung mới. |

**Quyết định xử lý khi trùng lặp 100%:** Vì nội dung (tiếng Anh ví dụ, bảng quy tắc, ghi chú,
tóm tắt) giống nhau từng chữ với bài đã biên tập, tôi coi đây là bằng chứng chắc chắn nhất có thể
có cho "cùng một điểm ngữ pháp", và quyết định GỘP — nhưng **không chép lại usage trùng lặp y hệt
vào bài đích** (vì nội dung đã có sẵn ở đó, chép lại sẽ tạo hiển thị lặp cho người dùng, trong khi
"không xoá nội dung" vẫn được tôn trọng vì nội dung chưa từng mất — nó vẫn đang hiển thị qua bài
đích). Chỉ bài nào có usage thực sự mới (chỉ có `egu_68`/usage 68.2) mới được thêm usage mới kèm
`group`. Đây là lựa chọn biên tập, xin Claude xem lại nếu muốn xử lý khác (vd. vẫn thêm toàn bộ
usage trùng với `group` riêng theo đúng cơ chế máy móc).

## 2. Các bài GIỮ RIÊNG (Việc B) — đã thêm desc/level/focus

| id | desc | level | focus | Căn cứ |
|---|---|---|---|---|
| `db2_03` | "Chọn a/an/the trước danh từ và dùng few/a few, little/a little để nói về số lượng ít." | A1–A2 | (không gán) | Nội dung là mạo từ cơ bản + lượng từ cơ bản — đúng mức A1–A2 theo quy tắc chung. `relatedTopic` = "Mạo từ" (20 câu) < 100 → không đủ điều kiện `focus`. |
| `kt_15` | "Tổng hợp quy tắc dùng a/an, the và các trường hợp không dùng mạo từ." | B1 | (không gán) | Bảng tổng hợp bao quát cả quy tắc cơ bản (a/an) lẫn nâng cao (the với tổ chức/báo/sông/phương hướng...) nên xếp B1. `relatedTopic` = null → không có dữ liệu để tính `focus`. |
| `ktB_08` | "Tổng hợp cách dùng các từ chỉ số lượng: many/much, (a) few/(a) little, some/any, all/both, none/neither/either, most, each/every, other/another." | B1 | (không gán) | Bảng tổng hợp trải dài từ cơ bản (many/much) đến trung cấp (both/neither/either, most of, each/every) → xếp B1 theo mức phổ biến hơn (nội dung nâng cao chiếm phần lớn). `relatedTopic` = "Lượng từ" (20 câu) < 100 → không gán `focus`. |

**Không gộp `db2_03`, `kt_15`, `ktB_08` dù nội dung của chúng trùng lặp một phần với các bài đã
biên tập khác** (vd. usage 3.1 của `db2_03` gần giống usage 9.1 của `egu_71`; nội dung `kt_15`
trùng lặp diện rộng với `egu_71`/`egu_72`/`egu_76`; `ktB_08` trùng lặp diện rộng với
`gt_11`/`gt_12`/`egu_87`/`egu_88`) — **vì cả 3 bài này đều là bài tổng hợp nhiều điểm ngữ pháp
trong CÙNG MỘT bài** (không phải 1 điểm ngữ pháp duy nhất), nên không thể gộp nguyên bài vào một
đích duy nhất theo đúng cơ chế mô tả trong đặc tả. Theo nguyên tắc "ưu tiên không gộp nếu không
chắc", tôi để riêng và chỉ làm Việc B. **Đây là điểm cần Claude xem lại** nếu muốn xử lý khác (vd.
tách nhỏ `db2_03`/`kt_15`/`ktB_08` theo từng usage để gộp vào nhiều đích khác nhau).

## 3. Danh sách id KHÔNG xuất hiện trong file kết quả (đã bị gộp, nội dung nằm trong bài đích)

`gt_02, gt_06, gt_13, gt_14, egu_68, egu_70, egu_78, egu_81, egu_83, egu_84, egu_85, egu_86,
egu_89, egu_90` — toàn bộ nội dung của các bài này đã có sẵn (trùng lặp) trong các bài đích nêu ở
mục 1, không mất nội dung nào.

## 4. Các bài có trong file kết quả dù KHÔNG nằm trong danh sách 17 id được giao

`gt_08, gt_11, gt_12, egu_88` — đây là các bài ĐÃ BIÊN TẬP TRƯỚC (thuộc 94 bài), trở thành đích của
phép gộp nên phải xuất bản đầy đủ theo đúng mục 4 của đặc tả (thêm usage mới cho `gt_08`, thêm
`moreTopics` cho `gt_11`, `gt_12`, `egu_88`). Các bài đích khác (`gt_01, gt_07, gt_10, egu_71,
egu_80, egu_87`) không có thay đổi gì nên KHÔNG đưa vào file kết quả.

## 5. Điểm cần Claude xem lại

1. Cách xử lý "gộp nhưng không chép lại usage trùng y hệt" (mục 1) — nếu Claude muốn mọi bài gộp
   đều có usage mới kèm `group` theo đúng cơ chế máy móc (kể cả khi trùng 100%), cần sửa lại cách
   làm này.
2. `db2_03`, `kt_15`, `ktB_08` không gộp dù trùng lặp một phần với nhiều bài khác, vì là bài tổng
   hợp nhiều điểm ngữ pháp — cần Claude xác nhận hướng xử lý này là hợp lý.
3. Level B1 gán cho `kt_15` và `ktB_08` là ước lượng tổng thể cho một bài tổng hợp nhiều mức độ khó
   khác nhau — có thể cần điều chỉnh nếu Claude có tiêu chí khác.
