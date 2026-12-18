# Đợt 26 — Áp dụng "layout mới" (mockup chủ dự án gửi) vào giao diện thật

> Claude Code code trực tiếp (Codex đang lỗi, ngoại lệ như đợt 25). Chủ dự án gửi 1 link mockup
> tĩnh (`*.chatgpt.site`), chọn phương án "Áp dụng toàn bộ giao diện".

## 1. Nguồn tham khảo

Mockup là 1 trang HTML/CSS/JS tĩnh (không phải React, không nối dữ liệu thật) dựng sẵn — đã tải về
toàn bộ asset (`styles.css`, `app.js`, `art.js`, `lessons.js`, `logo.svg`, `london.webp`, font
Manrope) để lấy chính xác mã màu/markup thay vì áng chừng theo ảnh chụp.

## 2. Phạm vi đã làm (đợt 1 trong tiến trình áp dụng layout)

Vì mockup là 1 bộ giao diện dựng lại **toàn bộ** app (cả màn làm bài/kết quả/viết-nói riêng, theo
kiến trúc desktop sidebar khác hẳn `Runner.tsx`/`QuestionBody.tsx` hiện có), áp dụng y hệt mọi màn
trong 1 lần rủi ro cao cho màn làm bài thật (ảnh hưởng trực tiếp tới việc luyện thi). Chọn cách an
toàn hơn: **đổi token màu/font toàn cục trước (ảnh hưởng mọi màn hình tự động) + dựng lại riêng màn
"Kỹ năng" (trang chủ)** theo đúng mockup — phần có markup đặc thù (banner, lưới kỹ năng minh hoạ)
mà biến CSS không tự lan ra được.

1. **Token màu/font toàn cục** (`src/styles.css` phần `:root` + dark mode, `index.html`):
   - Đổi font `Be Vietnam Pro` → `Manrope` (đúng font mockup dùng).
   - Đổi `--bg/--card/--ink/--mute/--line/--brand/--soft/--softink` sang đúng mã màu mockup
     (`#f8f9fe/#fff/#1a2144/#606884/#e5e8f3/#5054dc/#eff0ff/#4346c8` ở light; bản dark giữ tinh thần
     mockup nhưng **không** copy y hệt `--accent` nhạt của họ cho nút chính — mockup dùng 1 màu nút
     CTA cố định (`#5355dd`) tách riêng khỏi biến `--accent` (chỉ dùng cho link/viền); vì kiến trúc
     hiện tại dùng chung 1 biến `--brand` cho cả nút CTA, chọn `#7b7ef0` (đậm hơn, đủ tương phản chữ
     trắng) thay vì `#acb3ff` của mockup để tránh lặp lỗi "chữ chìm" đã từng sửa ở đợt 4).
   - Nhờ kiến trúc CSS hiện tại vốn đã dùng biến ngữ nghĩa nhất quán (chuẩn hoá từ đợt 21), toàn bộ
     màn hình khác (luyện tập, Thi thử, Kết quả, Học từ mới...) **tự động** đổi theo tông màu mới mà
     không cần sửa từng file.
2. **Màn "Kỹ năng" (trang chủ)** (`src/App.tsx` hàm `renderHome`, CSS mới cuối `styles.css`):
   - Thêm banner chào (`.hero-banner`): tiêu đề "APTIS ESOL GENERAL", "Chào bạn, mình học nhé!",
     mô tả ngắn, ảnh nền London lấy nguyên từ mockup (`src/london.webp`, 260KB webp).
   - Đổi lưới 6 thẻ kỹ năng từ `.card.sk` (icon tròn đơn sắc) sang `.skillTile` (nền gradient pastel
     riêng từng kỹ năng + minh hoạ SVG lấy nguyên từ mockup, đặt trong `src/components/SkillArt.tsx`)
     — thêm tên tiếng Anh phụ (Reading/Listening/Writing/Speaking/Grammar/Vocabulary) như mockup.
   - Không đổi hành vi bấm (vẫn gọi đúng `setSk`/`setPart` như cũ) — chỉ đổi vỏ ngoài.
   - Khối "Học từ mới" (đợt 25) **giữ nguyên** `.card.sk` cũ, chưa redesign theo mockup.
3. Test: `tsc`, `npm run build`, `check_data.py` PASS; chụp ảnh Chrome headless (CDP) ở 430×932 cả
   Light/Dark Mode cho: màn Kỹ năng, 1 màn luyện tập Ngữ pháp (Runner), Thi thử, Kết quả, Học từ
   mới — xác nhận màu mới áp dụng nhất quán, chữ không chìm nền ở cả 2 theme, không lỗi console.

## 3. Chưa làm (để đợt sau nếu chủ dự án muốn tiếp tục áp theo layout mới)

- Màn "Thi thử" (banner + danh sách phần thi đánh số 01-05 kiểu mockup) — hiện vẫn dùng layout cũ
  (chỉ đổi màu nền theo token mới).
- Màn làm bài (Đọc/Nghe/Viết/Nói/Ngữ pháp) và màn Kết quả — mockup dùng bố cục sidebar 2 cột kiểu
  desktop (`.work`, `.board` dính đáy), khác hẳn `Runner.tsx` hiện tại (tối ưu riêng cho mobile theo
  chuẩn dự án `430×932`). Cần bàn kỹ hơn trước khi đụng vào vì đây là màn luyện thi thật.
- Khối "Học từ mới" (đợt 25) chưa đổi theo phong cách minh hoạ của mockup.
- Avatar góc trên bên phải (mockup có avatar tròn "Be") — app hiện không có hệ thống tài khoản/tên
  người dùng nên chưa thêm.

## 4. File đã sửa/thêm
- `index.html`: đổi link Google Font.
- `src/styles.css`: đổi giá trị biến màu `:root` + dark mode; thêm `.hero-banner`, `.skillGrid`,
  `.skillTile` (+ 6 biến thể màu theo kỹ năng).
- `src/App.tsx`: `renderHome` dùng banner + `.skillTile` mới; thêm hằng `SKILL_EN`.
- `src/components/SkillArt.tsx` (mới): 6 minh hoạ SVG lấy nguyên từ mockup.
- `src/london.webp` (mới, 260KB): ảnh nền banner, đặt trong `src/` (không phải `public/`) để Vite
  xử lý/hash đúng khi build (gắn `url(./london.webp)` trong CSS).
