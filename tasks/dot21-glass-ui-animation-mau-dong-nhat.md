# Dot 21 — Animation mượt hơn, nút dạng kính (glass), màu sắc đồng nhất

## Yêu cầu

> "về UI, giúp tôi tăng cường animation cho mượt mà và chuyển động đẹp hơn. các nút bấm có thể
> làm dạng glass cho đẹp. màu sắc đồng nhất hơn"

Chỉ sửa `src/styles.css` — không đổi cấu trúc HTML/React, không đổi dữ liệu.

## Việc đã làm

**1. Màu sắc đồng nhất** — phát hiện nhiều chỗ dùng mã màu xanh/đỏ viết cứng khác nhau rải rác
trong file (ví dụ nút chính `#3d7bf2/#2563eb`, khối "Thi thử" `#4f8cff/#1e3a8a`, nút phát audio
`#3b82f6/#1d4ed8`, thanh tiến trình `#60a5fa/#2563eb`...) — tất cả là các sắc xanh hơi khác nhau,
và vì viết cứng nên **không đổi theo chế độ tối** dù đã có biến `--brand` riêng cho dark mode.
Đã thêm 3 biến gốc suy ra bằng `color-mix()`: `--brand-l/--brand-d/--brand-glow`,
`--practice-l/--practice-glow`, `--danger-l/--danger-d/--danger-glow` (và 1 biến `--danger` mới
tách riêng khỏi `--no`, vì `--no` vốn dùng cho trạng thái "sai" nhẹ nhàng chứ không phải nút cảnh
báo đậm). Thay toàn bộ các gradient/box-shadow màu xanh/đỏ viết cứng (`.btn`, `.btn.danger`,
`.play`, `.hero`, `.bar i`, `.ladder span.sel`) sang dùng các biến này — giờ chỉ cần đổi 1 chỗ
(`--brand`/`--practice`/`--danger`) là toàn bộ nút/khối đổi theo đúng 1 tông, kể cả dark mode.

**2. Nút dạng kính (glass)** — `.btn` (nút chính) và `.play` (nút phát audio) giờ có lớp phủ sáng
chéo (sheen) ở góc trên-trái mô phỏng ánh sáng phản chiếu trên mặt kính, cộng viền sáng mảnh phía
trên (`inset 0 1px 0 rgba(255,255,255,.35)`) và bóng đổ mềm theo đúng màu thương hiệu. `.btn.alt`
(nút phụ, viền) đổi hẳn sang kính mờ thật: `background` bán trong suốt pha với `--brand` +
`backdrop-filter: blur(16px)`.

**3. Animation mượt hơn**:
   - Khai báo 1 đường cong chuyển động dùng chung `--ease` (dịu, không giật) và `--easeback` (có
     nảy nhẹ, dùng cho các chuyển động "bật lên") thay vì mỗi chỗ tự viết 1 cubic-bezier khác nhau.
   - Nút bấm: thêm hiệu ứng tối nhẹ (`filter: brightness(.96)`) cùng lúc với scale khi nhấn, cảm
     giác "lún" thật hơn thay vì chỉ co nhỏ.
   - Đáp án trắc nghiệm (`.opt`): thêm transition cho viền/nền/bóng, và khi chọn thì nhích lên
     nhẹ 1px (`translateY(-1px)`) thay vì đổi màu đột ngột.
   - Tab/segment (`.seg`, `.tabs`): thêm transition mượt + phóng nhẹ (`scale(1.02)`) cho tab đang
     chọn.
   - Thanh chỉ báo tab dưới cùng (`nav.bottom-nav .ind`): đổi easing sang `--easeback` (có nảy),
     thêm viền sáng + bóng mờ theo màu thương hiệu cho cảm giác nổi khối hơn.
   - Màn hình mới mở: giữ animation `rise` cũ nhưng mượt hơn (thêm scale nhẹ lúc vào). Thêm
     animation `pop` mới riêng cho lưới 6 kỹ năng (Home) và thang xếp hạng CEFR (Kết quả) — từng
     ô bật lên lần lượt cách nhau 40ms thay vì cùng lúc, tạo cảm giác "đổ xuống" có chiều sâu.

## Sự cố phát hiện khi test (đã tự sửa trước khi báo xong)

Lúc đầu định thêm luôn hiệu ứng kính mờ (`backdrop-filter`) cho thanh tiêu đề (`.top`, đang làm
bài) để đồng bộ phong cách kính với các nút. Test bằng ảnh chụp qua Chrome headless (CDP) phát
hiện: vì `.top` là `position: sticky`, kết hợp `backdrop-filter` tạo ra lỗi "bóng ma" — một bản mờ
đứng yên của thanh tiêu đề bị kẹt lại phía dưới màn hình, không biến mất. Đây là lỗi đã biết của
WebKit/Safari (sticky + backdrop-filter để lại ảnh nền mờ cũ khi nội dung thay đổi), không phải
lỗi riêng của môi trường test — xác nhận lại bằng cách tắt backdrop-filter thì lỗi biến mất ngay,
và tình trạng tái lập được ổn định qua nhiều lần chụp. Vì iPhone Safari là nền tảng chính của web
này, đã **bỏ hẳn backdrop-filter ở `.top`**, giữ nền đặc như cũ (chỉ thêm transition màu nền cho
mượt khi chuyển luyện tập/thi thử) để tránh rủi ro lỗi hiển thị thật trên máy người dùng.

## QC

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi dữ
  liệu).
- Test bằng Chrome headless (CDP), chụp ảnh thật ở khung hình điện thoại 430×1200 (xoá
  localStorage + gỡ Service Worker + xoá cache trước mỗi lần chụp để không bị cache cũ che mất
  thay đổi CSS): màn Home (lưới 6 kỹ năng + thanh tab dưới), màn câu hỏi Ngữ pháp (nút chính dạng
  kính + nút phụ viền), trạng thái đã trả lời (đúng/sai) — đều hiển thị đúng, không còn lỗi bóng
  ma, màu sắc nhất quán.

## Trạng thái

QC — chờ chủ dự án xem cảm nhận thật trên điện thoại (ảnh chụp tĩnh không thể hiện hết được độ
mượt của animation/transition, cần xem chuyển động thật).
