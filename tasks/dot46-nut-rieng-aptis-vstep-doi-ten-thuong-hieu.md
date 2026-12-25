# Đợt 46 — Nút chuyển riêng Aptis ⇄ VSTEP + đổi tên thương hiệu app

Trạng thái: **Codex đã code xong, Claude Code (BA/QC) đã kiểm tra PASS, đã merge và deploy.**

## Bối cảnh

Chủ dự án đã có sẵn gói bàn giao `vstep-cap-nhat/` (code VSTEP bậc 3–5 soạn riêng, chưa merge vào
`aptis-grammar-app/`). Trước khi merge, chủ dự án yêu cầu 2 việc:

1. **Khoan merge thẳng theo kiểu hiện tại** — trong `vstep-cap-nhat/src/components/Navigation.tsx`,
   nút chuyển sang VSTEP đang chỉ là 1 link chữ nhỏ trong `headerUtils`:
   ```
   <a className="examSwitch" href="./vstep/" aria-label="Chuyển sang luyện thi VSTEP">VSTEP</a>
   ```
   Chủ dự án muốn **tách hẳn ra thành 1 nút riêng biệt, rõ ràng hơn** để chuyển đổi giữa 2 chế độ
   Aptis/VSTEP, không để 2 bên trộn lẫn giao diện hay nội dung với nhau.
2. **Đổi tên app** từ "Aptis Mỗi Ngày" thành tên theo domain đang deploy
   (`https://pake-dc.github.io/english-everyday-loop/`), dạng **"Ôn Luyện English Everyday"**.

## Hiện trạng đã kiểm tra (Claude Code — BA/QC)

- `vstep-cap-nhat/` không phải app chạy độc lập hoàn chỉnh — là gói bàn giao chỉ chứa phần file
  mới/đổi so với `aptis-grammar-app/` (đối chiếu `diff -rq` 2 thư mục `src/`): chỉ có `src/vstep/`,
  `src/components/Navigation.tsx` (bản đã sửa), `src/styles.css` (bản đã sửa), `vstep/index.html`,
  `public/data/vstep/*.json`, `tools/vstep/*`, `tests/vstep.test.ts`. Các file còn lại (`App.tsx`,
  `data.ts`, `storage.ts`, `scoring.ts`...) của Aptis gốc không có trong gói này → cần lấy từ
  `aptis-grammar-app/` làm nền rồi áp phần VSTEP vào, không phải dùng `vstep-cap-nhat/` làm gốc.
- Dữ liệu/localStorage đã tách namespace đúng ngay từ đầu (theo `vstep-cap-nhat/README.md` và
  `CLAUDE.md`): Aptis dùng `aptis_v2`/`aptis_active_v1`; VSTEP dùng `vstep_v1`/`vstep_active_v1` +
  IndexedDB `vstep_rec` riêng. Route cũng tách: `index.html` (Aptis) và `vstep/index.html` (VSTEP) là
  2 entry Vite riêng (`vite.config.ts` → `rollupOptions.input: { main, vstep }`). → Phần dữ liệu đã
  đúng hướng "không trùng nội dung", việc còn thiếu chỉ là **UI nút chuyển đổi** chưa đủ rõ ràng.
- Thương hiệu hiện tại trong `aptis-grammar-app/` (bản production, chưa có VSTEP):
  - `index.html` dòng 5: `<title>Aptis Mỗi Ngày · Ôn tiếng Anh</title>`; dòng 12:
    `<meta name="apple-mobile-web-app-title" content="Ôn Tiếng Anh" />`.
  - `public/manifest.json`: `"name": "Ôn Tiếng Anh Mỗi Ngày"`, `"short_name": "Ôn Tiếng Anh"`.
  - `src/components/Navigation.tsx` dòng 38: logo header
    `Aptis<span>Mỗi Ngày</span>` + `aria-label="Aptis Mỗi Ngày · Trang chủ"`.
  - `public/sw.js` dòng 1: `const CACHE = 'aptis-shell-v9';` (tên cache nội bộ, không hiển thị cho
    người dùng — có thể giữ nguyên hoặc đổi tiền tố, không bắt buộc).
  - `README.md`, `vstep-cap-nhat/README.md`, `vstep-cap-nhat/CLAUDE.md`,
    `vstep-cap-nhat/AGENTS.md` cũng ghi "Aptis Mỗi Ngày" ở dòng đầu — cần đồng bộ nếu đổi tên.

## Việc cần làm

### A — Merge VSTEP vào `aptis-grammar-app/` với nút chuyển đổi tách biệt rõ ràng

1. Lấy `aptis-grammar-app/` làm gốc, áp các file VSTEP từ `vstep-cap-nhat/` vào (giữ nguyên cấu trúc
   `src/vstep/`, `vstep/index.html`, `public/data/vstep/`, `tools/vstep/`, `tests/vstep.test.ts`,
   script `build:vstep-data`/`test:vstep` trong `package.json`, `vite.config.ts` 2 entry).
2. Thay nút `<a className="examSwitch">VSTEP</a>` hiện tại bằng **1 cụm toggle 2 chiều rõ ràng** đặt
   cạnh logo hoặc trong thanh điều hướng chính (không nhét chung với Font size/Theme ở `headerUtils`
   vì dễ bị xem như 1 tiện ích phụ, không phải lựa chọn chế độ chính):
   - Hiển thị dạng 2 nút/segmented control: `[ Aptis | VSTEP ]`, nút đang active có kiểu nổi bật
     (nền đậm/viền), nút kia là link sang trang tương ứng (`./` ↔ `./vstep/`).
   - Khi đang ở trang Aptis: nút "Aptis" active, nút "VSTEP" dẫn sang `./vstep/`.
   - Khi đang ở trang VSTEP: nút "VSTEP" active, nút "Aptis" dẫn ngược về `./`.
   - Giữ `aria-label` rõ ràng cho từng nút (ví dụ "Đang ở Aptis", "Chuyển sang VSTEP").
   - Responsive: trên mobile 390–430px không được tràn ngang header; nếu chật, cho cụm toggle xuống
     dòng riêng dưới logo thay vì ép nhỏ chữ quá mức.
3. Xác nhận lại 2 bên không trùng nội dung/dữ liệu sau khi merge: Aptis dùng đúng `aptis_v2`/
   `aptis_active_v1`, VSTEP dùng đúng `vstep_v1`/`vstep_active_v1`/IndexedDB `vstep_rec`; không có
   key nào bị đổi tên trùng nhau; 2 trang build ra 2 bundle riêng (`main`, `vstep` theo
   `vite.config.ts`), không import chéo logic chấm điểm/dữ liệu giữa Aptis và VSTEP.
4. Service Worker: kiểm tra `public/sw.js` có cache đúng cả 2 trang (`./` và `./vstep/`) mà không gây
   xung đột asset.

### B — Đổi tên thương hiệu thành "Ôn Luyện English Everyday"

Đổi đồng bộ các vị trí hiển thị cho người dùng (không đổi `id` dữ liệu, không đổi khóa localStorage):

1. `index.html`: `<title>` và `apple-mobile-web-app-title`.
2. `public/manifest.json`: `name` và `short_name` (short_name nên ngắn gọn, ví dụ "English Everyday" —
   cân nhắc giới hạn hiển thị icon trên màn hình chính iPhone/Android).
3. `src/components/Navigation.tsx`: logo header (`{logo}`) và `aria-label` đi kèm — đổi chữ hiển thị,
   vẫn giữ icon `book.svg`.
4. `vstep/index.html` (sau khi merge phần A): đồng bộ `<title>` theo tên thương hiệu mới, có thể ghi
   dạng "Ôn Luyện English Everyday · VSTEP" để phân biệt khi xem tab trình duyệt.
5. `README.md` (gốc `aptis-grammar-app/`) và các file README/CLAUDE/AGENTS nếu có nhắc tên app ở dòng
   mở đầu — cập nhật theo tên mới, giữ nguyên phần kỹ thuật phía dưới.
6. Không bắt buộc đổi: tên thư mục dự án, tên gói `package.json` (`"name": "aptis-moi-ngay"`), tên
   cache `public/sw.js` (`aptis-shell-v9`) — đây là định danh kỹ thuật nội bộ, không hiển thị cho
   người dùng, đổi không mang lại lợi ích và tăng rủi ro merge nhầm.

## Yêu cầu kỹ thuật

- Không đổi `id` câu hỏi/đề, không đổi khóa `localStorage`/IndexedDB đang dùng ở cả Aptis lẫn VSTEP.
- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py`, `npm run test:regression`,
  `npm run test:vstep` đều phải PASS sau khi merge.
- Test thủ công trên Chrome headless hoặc trình duyệt thật, màn hình 390×844 và 430×932: bấm toggle
  qua lại Aptis ⇄ VSTEP nhiều lần, xác nhận đúng trang, đúng dữ liệu lịch sử của từng bên không bị
  lẫn, tên thương hiệu mới hiển thị đúng ở tiêu đề tab, header, và biểu tượng PWA (Add to Home Screen).
- Test cả 2 theme sáng/tối và cỡ chữ lớn nhất cho cụm toggle mới.

## Không cần làm

- Không gộp giao diện/nav tabs của Aptis và VSTEP làm một — giữ 2 trang tách biệt như thiết kế gốc
  trong `vstep-cap-nhat/`, chỉ làm rõ nút chuyển đổi.
- Không đổi tên gói npm, tên cache Service Worker, hay cấu trúc thư mục dữ liệu VSTEP
  (`public/data/vstep/`) — chỉ đổi phần chữ hiển thị cho người dùng.

## QC — Claude Code (2026-12-25)

- Đối chiếu `vstep-cap-nhat/` với `aptis-grammar-app/`: dữ liệu (`public/data/vstep/`), tool sinh đề/âm
  thanh (`tools/vstep/`), test (`tests/vstep.test.ts`) khớp 100%; chỉ `src/vstep/App.tsx` và
  `src/vstep/vstep.css` khác — đúng vì đã cập nhật theo `ExamSwitch`/`AppBrand` mới. Sau khi xác nhận
  không mất gì, đã xóa `vstep-cap-nhat/` cho gọn thư mục dự án.
- Nút chuyển đổi: `AppBrand`/`ExamSwitch` trong `src/components/Navigation.tsx` tạo 1 cụm toggle
  "Aptis | VSTEP" riêng biệt, tách khỏi `headerUtils` (Font size/Theme), có `aria-current` cho trạng
  thái active, responsive grid ở `src/dashboard.css` cho màn ≤1140px/≤899px.
- Namespace dữ liệu xác nhận tách biệt: Aptis `aptis_v2`/`aptis_active_v1`; VSTEP `vstep_v1`/
  `vstep_active_v1` + IndexedDB `vstep_rec` — không trùng khóa.
- Thương hiệu: `index.html` ("English Everyday · Aptis"), `vstep/index.html` ("English Everyday ·
  VSTEP"), `public/manifest.webmanifest` ("English Everyday"), header logo đổi thành "English
  Everyday" — khớp domain `english-everyday-loop`.
- `public/sw.js` cập nhật tiền cache cho cả 2 trang (`./`, `./vstep/`), bump `CACHE` lên `v10`.
- Đã chạy PASS: `npx tsc -b`, `npm run build` (ra đủ `dist/index.html` + `dist/vstep/index.html`),
  `python3 tools/check_data.py` (8.034 id), `npm run test:regression` (5/5), `npm run test:vstep` (3/3).
- Không đụng tới `tasks/design/` (file export cũ bị xóa/`Aptis-Flowchart.zip` mới) — đây là thay đổi
  có sẵn từ trước, không liên quan task này, để nguyên không commit cùng.
- Đã `git add` đúng phạm vi thay đổi của task này và commit lên `main`, đẩy lên GitHub để Actions tự
  build & deploy lên GitHub Pages.
