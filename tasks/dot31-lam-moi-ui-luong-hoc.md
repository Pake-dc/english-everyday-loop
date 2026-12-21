# Đợt 31 · Làm mới giao diện và tối ưu luồng học Aptis Mỗi Ngày

**21/12/2026 · PM giao trực tiếp cho Dev (Codex) · PM yêu cầu cập nhật layout, bản tích hợp chờ QC thiết bị thật**

## Ghi chú có thể gửi BA

PM đã giao trực tiếp cho Codex thực hiện riêng Đợt 31 để làm mới giao diện Aptis Mỗi Ngày và tối ưu luồng học. Task này tách biệt với Đợt 30 cập nhật dữ liệu.

Bản mới đã hoàn tất phần triển khai và kiểm thử nội bộ. Các thay đổi chính gồm tìm chủ đề không dấu, lọc độ khó, học tiếp lượt từ vựng, lưu nháp Viết Club và hiển thị tiến độ theo số câu đã trả lời. Đã sửa lỗi tính điểm khi để trống Đọc phần 2 và lỗi mất đáp án lúc tự chuyển phần thi.

Nhờ BA đối chiếu luồng mới, cập nhật tài liệu và phối hợp QC kiểm tra trên iPhone thật, nhất là kéo thả, phát âm thanh, nhập điểm và khôi phục bài sau khi khóa màn hình. Bản hiện tại chờ duyệt, chưa đưa lên GitHub Pages.

## Phạm vi và quyết định cần đối chiếu

| Màn hình | Hành vi hiện tại |
| --- | --- |
| Trang chủ | Máy tính dùng thanh điều hướng trên và lưới ba cột. Điện thoại có hai cột và thanh điều hướng dưới. Người học đổi được giữa lưới và danh sách, chọn cỡ chữ và nền sáng hoặc tối. |
| Kỹ năng | Sáu kỹ năng dùng số chủ đề trong dữ liệu. Ô tìm kiếm nhận tiếng Việt không dấu. Ngữ pháp có bộ lọc Cơ bản và Nâng cao. Nút tiếp theo đi trong danh sách đang lọc, cuối danh sách thì trở về. Khi quay lại từ bài tập trong cùng phiên, từ khóa và vị trí cuộn được giữ. |
| Luyện trộn | Chỉ hiện thanh tỉ lệ khi có hai nguồn. Nếu một nguồn thiếu câu, hệ thống lấy bù từ nguồn còn lại và hiển thị số lượng thực tế. Luyện tập không giới hạn thời gian. |
| Làm bài | Tiến độ đếm số câu đã trả lời, bao gồm từng ô trong câu nhiều phần. Chỉ đánh dấu hoàn thành khi trả lời đủ, riêng Nói theo chủ đề là tự luyện. Nhóm nhiều phiên bản hiển thị số bản đã hoàn thành. Bài đã bỏ qua vẫn có thể luyện lại. |
| Đọc và Viết | Đọc phần 2 chỉ chấm câu đã xếp. Chỗ trống sau khi tải lại vẫn xếp tiếp được. Lịch sử cũ thiếu trường placed vẫn đọc thứ tự từ ord. Bốn phần Viết Club lưu nháp trong phiên đang làm. Thoát có xác nhận sẽ bỏ phiên đó. |
| Từ vựng mỗi ngày | Giữ 30 hoặc 50 câu và 6 đáp án. Nút học tiếp trong Sổ tay khôi phục lượt theo ID, chiều dịch, câu và thứ tự đáp án. Phải xác nhận khi thay lượt đang làm. Tra từ rồi quay lại đúng màn trước đó. |
| Thi thử và CEFR | Giữ ba chế độ 30, 150, 162 phút và mốc quy đổi. Khi hết giờ, ứng dụng lấy các đáp án mới nhất. Phần giải thích phân biệt tỉ lệ đúng ở bài nhanh, thang 150 ở bài rút gọn và trung bình bậc bốn kỹ năng ở bài đầy đủ. Điểm chỉ dùng tham khảo. |

## Biên bản kiểm thử của Dev

| Hạng mục | Kết quả trên bản build |
| --- | --- |
| npm run build, npm run check:data | Đạt. 6.000 ID duy nhất, số đếm chủ đề khớp dữ liệu sau Đợt 30. |
| Chrome và WebKit | Đạt kiểm tra tràn ngang trang chủ ở 14 độ rộng từ 320 tới 1.440 px với cỡ chữ 16 và 20 px. Thử thêm các luồng từ vựng, ngữ pháp và vào thi ở 320 px. |
| Chrome 430 × 932 | Đã mở bài đầu tiên của 21 phần, kiểm tra bố cục sáng và tối, điều hướng, chọn đáp án và màn làm bài. Phát thử cả bốn phần Nghe ở tốc độ 0,75× với Transcript. |
| Tiến độ | Đạt thử lọc chủ đề, chuyển bài, khôi phục Đọc phần 2, phiên bản 3 của Extreme Sports, luyện trộn 30 câu và bản nháp của bốn phần Viết Club. |
| Từ vựng | Đã hoàn thành lượt 30 câu Anh → Việt và 50 câu Việt → Anh. Mỗi lượt có các từ hỏi khác nhau và sáu đáp án phân biệt mỗi câu. Kiểm tra tải lại, quay về từ danh sách và hủy thay lượt. |
| Thi thử | Thử cả ba cấu hình bằng đồng hồ giả lập. Kiểm tra tự chuyển phần, bài trước chỉ xem, giới hạn hai lượt nghe, thiếu điểm, bổ sung điểm, xem câu sai, mở lại và xác nhận xóa lịch sử trong hồ sơ thử nghiệm. |
| Mất mạng | Tải lại được trang chủ và danh sách Đọc đã mở sau khi bộ nhớ đệm hoạt động. Âm thanh vẫn cần mạng. |

**Chờ QC thiết bị thật.** Kiểm tra vùng an toàn ở đầu và cuối màn hình, bàn phím, thao tác kéo thả, phát âm thanh, khóa màn hình khi thi và chế độ thêm vào màn hình chính. Chưa nghiệm thu toàn bộ nội dung từng câu. Chưa phát hành bản UI.

## Phạm vi kỹ thuật

- Giữ React, Vite, TypeScript, các ID nội dung, đáp án, cấu hình thi và các khóa lưu trữ hiện hành. Dùng thêm aptis_skill_view để nhớ kiểu hiển thị. Trường quiz tùy chọn trong aptis_vocab_learn_v1 lưu lượt từ vựng theo ID trên trình duyệt hiện tại.
- Mã điều hướng và màn hình nằm trong src/App.tsx, src/components/Navigation.tsx, Dashboard.tsx, TopicList.tsx cùng các thành phần luyện tập, thi, kết quả. Giao diện dùng src/styles.css, src/dashboard.css và phông Be Vietnam Pro do Fontsource đóng gói.
- Logic nằm trong src/data.ts, src/scoring.ts và src/storage.ts. public/sw.js cập nhật bộ nhớ đệm. Không sửa nội dung public/data hoặc các bản vẽ trong tasks/design cho task này.
- Chạy npm ci, npm run build, npm run check:data và npm run preview để xem bản cục bộ. Dữ liệu người học lưu riêng theo trình duyệt và địa chỉ website. Bản xem trước trên localhost không đọc lịch sử trên GitHub Pages.

## Minh họa trang chủ

Biểu tượng sách là SVG tự dựng tại public/book.svg. Minh họa cáo dùng ImageGen tích hợp, chuyển định dạng và nén thành src/reading-fox.webp. Giữ lại bộ hình sáu kỹ năng của dự án.

<details>
<summary>Prompt tạo minh họa</summary>

```text
Use case: illustration-story. Asset type: isolated decorative illustration for the right half of a very wide English education website hero, for use on a light periwinkle background.
Draw a single gorgeous, playful and charming modern flat vector-like editorial illustration. Landscape, 2:1 aspect ratio, a wide composition. In the center a large happy orange fox mascot with cream cheeks, small shiny oval black eyes, a little smile and giant blue over-ear headphones, cheerfully reading a big open royal-blue hardcover book with a yellow star emblem. Its cute paws hold the book. Fluffy fox tail with white tip curls up at right. To left a low stack of three colorful textbooks (mint, butter yellow, coral) with a red apple and leaf on top, to the right a small potted houseplant with lush stylized teal leaves in a pale blue pot. All on same level, grounding soft bluish contact shadows. A couple small floating golden four-point sparkles and little blue music notes above. Harmoniously balanced triangular composition that reads clearly even at small sizes. Simple bold geometric cut-paper shapes, round forms, subtle gradients and crisp highlights for volume, saturated clean colors, almost no outlines. Warm, polished, friendly, high-end language app style. No text or letters or numbers, no scenery, no sky, no frame, no backdrop, no badge, no sticker border. Genuinely transparent background, the illustration occupies most of the canvas with all elements fully visible.
```

</details>

## Xác nhận cập nhật layout cùng Đợt 30

Chủ dự án yêu cầu áp dụng layout mới và xử lý Đợt 30. Bản bàn giao tại `../Ban-giao-UI-Aptis/Aptis-UI-31.patch` đã có trong working tree (kiểm tra reverse patch trước khi tích hợp). Đã kiểm thử lại bản build desktop 1440×900 và mobile 430×932, giữ giao diện theo screenshot bàn giao; bổ sung tương thích dữ liệu thành ngữ, 4 lựa chọn và lịch sử cũ theo Đợt 30. Build/kiểm tra dữ liệu PASS (6001 ID), các luồng tích hợp PASS. Bản này được chọn cho lần cập nhật GitHub Pages, chờ QC cảm nhận trên iPhone thật.
