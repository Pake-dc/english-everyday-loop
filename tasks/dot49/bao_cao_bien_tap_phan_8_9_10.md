# Báo cáo biên tập — Phần 8, 9, 10 (21 bài được giao)

File kết quả: `tasks/dot49/bien_tap_phan_8_9_10.json` (JSON hợp lệ, đã validate bằng `python3 -c "import json; json.load(...)"`).

## Tóm tắt

- **19/21 bài là bản SAO Y NGUYÊN (duplicate) của nội dung đã có sẵn trong 1 bài đã biên tập cùng Phần** → coi là đã "gộp" theo Việc A, nhưng **KHÔNG cần sửa gì ở bài đích** vì toàn bộ `summary`/`rule_table`/`note` của các usages trong bài bị gộp đã xuất hiện y hệt (từng chữ) trong bài đích rồi. Vì vậy các bài đích đó (gt_36, gt_40, egu_37, egu_40, egu_113, egu_115, egu_45, kt_07, egu_46, kt_13, ktB_04, egu_91) **không xuất hiện trong file kết quả** — không có gì để ghi thêm.
- **2/21 bài không gộp được vào đâu** (egu_25, egu_111) → đã thêm `desc` + `level` theo Việc B, có trong file kết quả.
- Không có bài nào được gán `focus: true` (cả 2 bài đứng riêng đều có `relatedTopic: null`, không tra được số câu luyện tập theo chủ đề).

## Chi tiết từng bài — nhóm DUPLICATE (gộp, không cần sửa bài đích)

| id bị gộp | Gộp vào | Vì sao |
|---|---|---|
| `gt_41` (Câu điều kiện loại 1) | `gt_40` (Câu điều kiện loại 0 và loại 1) | 3 usages của gt_41 (41.1–41.3) giống hệt usages 77.3–77.5 của gt_40 (cùng title, cùng summary). |
| `db2_08` (Quá khứ không có thật và câu ước...) | `egu_40` (Câu ước và It's time) | Usage 8.1 giống hệt usage 79.1 của egu_40 (cùng nội dung wish/it's time/would rather). Từ "suppose" trong tiêu đề db2_08 không có nội dung chi tiết riêng nào trong usage để mất. |
| `db2_10` (Câu điều kiện so sánh và kết hợp: 0,1,2,3,hỗn hợp, đảo ngữ) | **Tách đôi**: 10.1 (loại 0+1) trùng `gt_40`; 10.2/10.3/10.4 (loại 2, loại 3, hỗn hợp) trùng `egu_37` (78.2, 78.6, 78.9) | Nội dung từng usage giống hệt (từng câu summary) các usage tương ứng đã có. |
| `kt_08` (Sơ đồ tổng hợp câu điều kiện — bổ sung) | `egu_37` (usage 78.10 "Công thức tất cả các loại câu điều kiện") | Summary giống hệt từng chữ. |
| `egu_38` (If I knew... I wish I knew) | **Tách đôi**: 38.1+38.3 trùng `egu_37` (78.2, 78.5); 38.2 trùng `egu_40` (79.2) | Giống hệt nội dung. |
| `egu_39` (If I had known... I wish I had known) | **Tách đôi**: 39.1+39.3 trùng `egu_37` (78.6, 78.7); 39.2 trùng `egu_40` (79.3) | Giống hệt nội dung. |
| `gt_37` (But) | `gt_36` (And, but, because, so — usage 71.3) | Giống hệt. |
| `gt_38` (Because) | `gt_36` (usage 71.4) | Giống hệt. |
| `gt_39` (So) | `gt_36` (usage 71.5) | Giống hệt. |
| `egu_114` (Unless, as long as, provided/providing) | `egu_113` (In case, unless, as long as — usage 74.5–74.7) | Giống hệt. |
| `egu_116` (Like and as) | `egu_115` (As, like, as if — usage 75.4–75.7) | Giống hệt. |
| `egu_117` (As if) | `egu_115` (usage 75.8–75.11) | Giống hệt. |
| `db2_05` (Thể sai khiến: have/get something done) | `egu_45` (Nhờ người khác làm — usage 82.2, 82.3) | Giống hệt. |
| `egu_44` (It is said that..., be supposed to) | `kt_07` (Bị động đặc biệt — usage 81.1, 81.2) | Giống hệt. |
| `kt_10` (Thay đổi câu trực tiếp→gián tiếp — bảng chi tiết) | `egu_46` (Câu tường thuật — usage 83.7, 83.8, 83.2, 83.13, 83.14) | Các bảng (ngôi, trạng từ, lùi thì, động từ + to V/-ing) giống hệt từng ô với bảng đã có trong egu_46. |
| `db2_07` (Mệnh đề quan hệ nâng cao: giới từ + whom/which, whose, why) | `egu_91` (Mệnh đề quan hệ — usage 85.1 + 85.19) | Kiểm tra kỹ: usage 7.1 của db2_07 gộp whom/which/whose/why/note "không lặp đại từ nhân xưng" — TẤT CẢ đã có trong rule_table + note của usage 85.1 (bảng 85.1 có đủ cả WHO/WHOM/WHICH/WHOSE/THAT/WHERE/WHEN/WHY, note đã cấm lặp đại từ) và usage 85.19 (giới từ + whom/which trang trọng). Không có thông tin mới. |
| `kt_12` (Đại từ quan hệ, trạng từ quan hệ, phân loại mệnh đề quan hệ) | `egu_91` (usage 85.1 + 85.14) | Usage 12.1 giống hệt bảng + summary của 85.1 (kể cả trạng từ quan hệ where/when/why); usage 12.2 giống hệt 85.14 (3 loại mệnh đề quan hệ). Không có thông tin mới. |
| `egu_96` (-ing and -ed clauses) | `kt_13` (Rút gọn mệnh đề — usage 87.2–87.5) | Giống hệt. |
| `db2_09` (Đảo ngữ với trạng từ phủ định/giới hạn) | `ktB_04` (Đảo ngữ — usage 89.1) | Giống hệt. |

**Lưu ý quan trọng:** Vì tất cả 19 bài trên không thêm được nội dung mới nào vào bài đích (đã trùng 100%), em KHÔNG đưa các bài đích này vào file JSON kết quả — nghĩa là `public/data/grammar_theory.json` sẽ không cần sửa gì cho 19 id này ngoài việc các id bị gộp (gt_41, db2_08, db2_10, kt_08, egu_38, egu_39, gt_37, gt_38, gt_39, egu_114, egu_116, egu_117, db2_05, egu_44, kt_10, db2_07, kt_12, egu_96, db2_09) sẽ bị XOÁ khỏi mảng lessons (không còn đứng riêng). Nếu Claude muốn giữ nguyên tắc "không xoá gì" một cách tuyệt đối, những id này có thể tạm thời để nguyên trong file gốc (không đưa vào bản build mới) — xin Claude quyết định bước cuối, vì bản thân việc merge 19 bài này không tạo ra thay đổi dữ liệu nào khác ngoài việc gỡ bỏ các bài trùng lặp.

## Bài giữ riêng (Việc B) — có trong file kết quả

| id | title | desc | level | focus | Căn cứ |
|---|---|---|---|---|---|
| `egu_25` | When I do/When I've done. When và If | "Dùng đúng thì trong mệnh đề thời gian khi nói về tương lai (when, while, before, after, as soon as, until) và phân biệt when với if." | B1 | (không gán) | Không trùng với bài nào đã biên tập trong Phần 8 (các bài về nối ý/điều kiện/ước đều không đề cập mệnh đề thời gian tương lai này). Xếp B1 vì tương đương độ khó với các bài liên từ B1 khác trong Phần 8 (egu_112, egu_113, egu_115, egu_63). `relatedTopic: null` → không tính được `focus`. |
| `egu_111` | Even — Even (ngay cả, thậm chí) | "Dùng even để nhấn mạnh điều bất ngờ nhất trong câu, và phân biệt với even though/even if/even when khi nối mệnh đề." | B1 | (không gán) | Dạy "even" như trạng từ nhấn mạnh (không chỉ là liên từ even though) — khác điểm ngữ pháp với egu_112 (Although, despite, even though) dù có 1 usage (111.4) trùng egu_112 (72.5); phần lớn nội dung (even đứng giữa câu, not even, even + so sánh hơn) là điểm riêng nên KHÔNG gộp, giữ đứng riêng theo đúng nguyên tắc "ưu tiên không gộp nếu không chắc chắn 100%". Xếp B1 cùng mức các bài liên từ/trạng từ khác trong Phần 8. `relatedTopic: null` → không tính được `focus`. |

## Điểm cần Claude xem lại

1. **19 bài trùng lặp hoàn toàn** nêu trên — em tin chắc vì đã so từng chữ `summary`/`rule_table`/`note`, nhưng đề nghị Claude liếc lại bảng trên trước khi xoá các id này khỏi `grammar_theory.json`, vì đây là thao tác xoá bài (không chỉ thêm field) — nên bước này nằm ngoài phạm vi "chỉ thêm desc/level/focus" một chút.
2. `egu_111` usage 111.4 ("Even though, even when, even if") trùng với egu_112 usage 72.5 — nếu Claude muốn triệt để, có thể coi đây là 1 usage lẻ nên di chuyển sang egu_112 (gán group) và chỉ giữ lại 111.1–111.3 trong egu_111; em chọn phương án an toàn hơn là giữ nguyên egu_111 100% (không sửa usages của bài không gộp, đúng quy tắc mục 1 Việc B) và chỉ gắn desc/level.
3. Không bài nào trong 21 bài được giao có `relatedTopic` khác null ngoại trừ các bài trùng lặp (vốn không đưa vào kết quả) — nên không có trường hợp nào cần thêm `moreTopics` thực sự trong file kết quả này.
