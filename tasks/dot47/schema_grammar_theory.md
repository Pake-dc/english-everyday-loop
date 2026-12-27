# Schema đề xuất — `public/data/grammar_theory.json`

Mỗi phần tử là 1 "bài" lý thuyết (tương ứng 1 bài trong `ngu-phap-giao-tiep.pdf`, vd Bài 1 "Đại từ
chủ ngữ"). Mảng `usages` là các "cách dùng" con trong bài (vd 1.1, 1.2...).

```jsonc
{
  "id": "gt_01",                     // gt_01..gt_41, theo đúng số bài trong sách
  "part": "Phần 1: Nền tảng cơ bản",  // tên phần lớn (7 phần trong sách) — dùng để nhóm màn hình
  "title": "Đại từ chủ ngữ",
  "relatedTopic": null,               // tên chủ đề khớp trong grammar.json nếu có (vd "Thì hiện tại đơn");
                                       // null nếu chủ đề này app chưa có (vd "Đại từ" là mảng trống)
  "usages": [
    {
      "code": "1.1",
      "title": "Nói ai hoặc cái gì đang được nhắc đến khi giới thiệu, kể hành động hoặc mô tả",
      "lead_example": { "en": "Kylie is my daughter. She is upstairs.", "vi": null },
      "rule_table": {                 // bảng công thức/ví dụ chính của bài (dùng chung cho cả usages)
        "columns": ["Đang nói về", "Đại từ chủ ngữ", "Ví dụ"],
        "rows": [
          ["Bản thân người nói", "I", "I teach English."],
          ["Một người hoặc nhiều người đang nói chuyện với mình", "You", "You are ready."],
          ["Đức hoặc một người nam đã nhắc đến", "He", "Duc is my husband. He is here with me."],
          ["Trâm, Kylie hoặc một người nữ đã nhắc đến", "She", "Kylie is my daughter. She is upstairs."],
          ["Một đồ vật hoặc con vật đã nhắc đến", "It", "Where's the bag? It is by the door."],
          ["Mình và người khác", "We", "Duc and I are ready. We can go now."],
          ["Những người hoặc vật đã nhắc đến", "They", "Kylie and Kevin are my children. They are ready."]
        ]
      },
      "pattern_table": {               // bảng "Vị trí trong câu" / mẫu câu
        "columns": ["Mẫu", "Ví dụ"],
        "rows": [
          ["Đại từ chủ ngữ + động từ", "I teach English."],
          ["Đại từ chủ ngữ + am/is/are + thông tin phía sau", "She is my daughter."],
          ["Đại từ chủ ngữ + can + động từ", "We can go now."]
        ]
      },
      "note": "Luôn viết hoa I, kể cả khi ở giữa câu. Các đại từ khác viết hoa khi đứng đầu câu. You dùng cho cả một người và nhiều người, đều đi với are.",
      "summary": [
        "Chọn đại từ theo người hoặc vật đang nói đến: I · you · he · she · it · we · they.",
        "Đặt ở vị trí chủ ngữ, trước động từ, trước am/is/are hoặc can.",
        "Dùng để nói câu đang nhắc đến ai hoặc cái gì khi giới thiệu, kể hành động, mô tả."
      ]
    }
  ]
}
```

Ghi chú:
- Bỏ hẳn mục "4 Nhận diện và sửa lỗi" và "5 Ứng dụng thực tế" của sách — theo quyết định chủ dự án
  (mục 0.4 trong `dot47-...md`), không khớp định dạng trắc nghiệm của app.
- Mục "3 Luyện tập" (từng cách dùng) và "Luyện tập tổng hợp" (cuối mỗi bài) **không đưa vào
  `grammar_theory.json`** — đưa thẳng vào `public/data/grammar.json` theo field chuẩn `t,q,o,a,e,id,
  source:"ngpgt",status` để tận dụng được khung luyện tập trắc nghiệm đã có (xáo đáp án, lưu lịch sử,
  tính điểm...), không cần Codex làm màn luyện tập riêng cho lý thuyết.
- `t` (tên chủ đề) dùng đúng tên bài sách (vd "Đại từ chủ ngữ") làm chủ đề **mới** trong khu "Cơ bản"
  nếu app chưa có chủ đề tương ứng, hoặc gộp vào chủ đề đã có nếu trùng (vd Bài 15 "Hiện tại đơn" →
  gộp vào chủ đề "Thì hiện tại đơn" đã tồn tại).
