# Đợt 44 — [P1] Nghe Part 3 (Ghép ý kiến): thêm nút chọn "Man first / Woman first" + fix 1 câu sai key

Trạng thái: **Codex hoàn thành FIX-B cho 14/14 bài, đã xác nhận FIX-A do Claude sửa, kiểm tra PASS, chờ QC/deploy.**

Nguồn: chủ dự án gửi ảnh chụp bản thiết kế gốc (2 ảnh mockup, chủ đề "ACTORS", có thanh chuyển
"Man first / Woman first" phía trên nút Play/Stop) và file đặc tả
`../Source de thi/Source App/Listening - Ghep y kien.docx`. Claude Code (BA/QC) đã đọc kỹ file đặc tả
và rà lại toàn bộ 14 bài `listening_p3.json` hiện có trước khi lên task.

## Bối cảnh — vì sao cần nút này

File đặc tả (dòng 4-6) ghi rõ: giao diện Nghe Part 3 phải có lựa chọn **Man first / Woman first**, vì
đây là 2 cấu hình hợp lệ khác nhau của **cùng một nội dung hội thoại** — tạo bằng cách đổi đồng thời
mọi nhãn Man↔Woman trong transcript, kèm đổi đáp án Man↔Woman tương ứng (giữ nguyên "Both"). App hiện
tại **chưa có nút này**, mỗi bài chỉ có đúng 1 cấu hình cố định (không đổi được).

**Đã xác nhận bằng code — cấu hình hiện tại KHÔNG sai, chỉ thiếu tính năng:** `tools/gen_audio.py`
dòng 201 gán **cố định** giọng theo nhãn (`"M"` luôn giọng nam `VOICE_MAN`, `"W"` luôn giọng nữ
`VOICE_WOMAN`), không bị lẫn lộn giữa các bài. Claude Code đọc lại toàn bộ 14×4 = 56 câu hỏi, đối
chiếu từng câu với lời thoại thật đang có trong `listening_p3.json` (ai nói ý gì, có đồng tình/phản
đối hay không) — khớp đúng ở 13/14 bài, kể cả các chỗ "Both" tinh tế (chỉ tính Both khi cả hai bên
**thật sự đồng tình**, không tính khi một bên phản đối/qua loa). Vậy bài toán ở đây là **thêm tính
năng còn thiếu theo đặc tả gốc**, không phải sửa lỗi sai đáp án diện rộng.

## FIX-A — Sửa câu sai key ở `l3_0013` (music)

Đọc transcript thật trong `listening_p3.json` (id `l3_0013`):

- Câu 2 "Taste in music is a highly personal thing" — hiện để **Both**. Nhưng chỉ Woman nói:
  `"[W] I think music preferences are very personal and each generation has its own unique taste in
  music."` — Man không hề nhắc tới gu nhạc cá nhân ở bất kỳ lượt nói nào (lượt gần nhất của Man là
  "I didn't study music like you, so I don't really have any ideas about this." — từ chối nêu ý
  kiến, không phải đồng tình). **Nên sửa thành Woman.**
- Câu 3 "Music is a universal language" — hiện để **Woman**. Nhưng lượt thoại cuối của Man
  `"[M] Yes, I think that's why films always try to include at least one piece of music."` là đồng
  tình trực tiếp với ý "âm nhạc là ngôn ngữ chung mọi người đều hiểu được" mà Woman vừa nêu ngay trước
  đó. **Nên sửa thành Both.**

Yêu cầu: đọc lại toàn bộ transcript `l3_0013` để xác nhận kết luận trên trước khi sửa `q[1].a` và
`q[2].a` trong `public/data/listening_p3.json` (id `l3_0013`).

## FIX-B — Thêm nút chọn "Man first / Woman first" (14 bài hiện có)

### Yêu cầu giao diện
- Thanh chuyển 2 lựa chọn "Man first" / "Woman first" đặt cạnh nút Play/Stop (giống 2 ảnh mockup chủ
  đề ACTORS chủ dự án gửi), cho mỗi bài Nghe Part 3.
- Lựa chọn **mặc định phải khớp với audio/transcript đang có sẵn hiện tại** (không được đổi hành vi
  mặc định so với bây giờ, chỉ thêm lựa chọn còn lại): tra `d[0][0]` (nhãn người nói lượt đầu) của
  từng bài để biết cấu hình hiện tại là "Man first" hay "Woman first" — ví dụ `l3_0001`, `l3_0002`,
  `l3_0003`, `l3_0005`, `l3_0006` đang là **Woman first** (lượt đầu là `"W"`); `l3_0004`, `l3_0007` đến
  `l3_0014` đang là **Man first** (lượt đầu là `"M"`). Đối chiếu lại toàn bộ 14 bài khi code, không
  chỉ tin danh sách này.
- Khi người dùng đổi sang cấu hình còn lại: đổi audio đang phát, đổi nhãn hiển thị trong transcript
  (nếu màn luyện tập có hiện transcript kèm "Man:"/"Woman:"), và đổi đáp án đúng dùng để chấm.

### Yêu cầu dữ liệu — cấu hình còn lại là suy ra được, không cần viết lại nội dung
Theo đúng quy tắc trong file đặc tả: bản đảo vai giữ nguyên toàn bộ nội dung lời thoại và thứ tự lượt
nói, chỉ đổi nhãn người nói (M↔W) và đáp án tương ứng (Man↔Woman, giữ nguyên Both). Vì vậy:
- **Không cần** tạo thêm bản ghi JSON riêng cho cấu hình đảo vai — tính bằng code từ dữ liệu hiện có:
  nhãn hiển thị đảo `M↔W`, đáp án đảo `0↔1` (giữ nguyên `2`/Both).
- **Audio cấu hình đảo vai là file THẬT cần sinh mới** (không thể suy luận/đảo ngược từ file cũ, vì
  giọng đọc thật sự khác nhau) — dùng `tools/gen_audio.py`, đảo ánh xạ voice ở dòng 201 cho đúng 14
  bài này (voice theo nhãn đã đảo), sinh cả bản thường và bản `_slow`, cùng mốc từ (`audio_words/`) đi
  kèm. Đặt tên file mới theo hậu tố riêng để không ghi đè bản gốc, ví dụ `l3_0001_flip.m4a` /
  `l3_0001_flip_slow.m4a` (Codex tự chọn quy ước đặt tên nhất quán, cập nhật tài liệu nếu khác đề
  xuất này).
- Thêm field mới vào `ListeningP3Item` (`src/types.ts`) để trỏ tới audio cấu hình đảo vai, ví dụ
  `audioFlip?: string` — không đổi field `audio` hiện có (giữ nguyên tương thích ngược).
- `tools/check_data.py`: thêm kiểm tra file `audioFlip` tồn tại thật trên đĩa cho đủ 14 bài sau khi
  sinh xong (theo mẫu các assertion audio đang có sẵn trong file, nếu có).

### Yêu cầu code hiển thị/chấm điểm
- `src/components/QuestionBody.tsx` (khối `t === 'l2' || t === 'l3'`): thêm state chọn cấu hình (mặc
  định theo đúng cấu hình hiện tại của bài, xem trên), tính `labels`/đáp án hiển thị theo cấu hình đã
  chọn (đảo khi người dùng chọn cấu hình khác mặc định), đổi `it.audio`/`audioFlip` dùng cho
  `AudioPlayer` theo cấu hình.
- Lưu lựa chọn cấu hình vào đâu đó hợp lý (vd theo `it.a` giống cách `placed`/`ord` đang lưu các trạng
  thái khác) để không mất khi chuyển câu/khôi phục phiên — cân nhắc kỹ, có thể không cần lưu vào
  lịch sử lâu dài (đây là lựa chọn luyện tập, không phải đáp án) nếu việc lưu phức tạp hoá
  `StoredItem`/`RunItem` quá nhiều; báo rõ quyết định khi bàn giao.
- Giữ đúng hành vi khóa/chấm điểm hiện có (không đổi cách tính điểm `grade()` trong `scoring.ts`, chỉ
  đổi đáp án đúng nào được dùng để so sánh tuỳ theo cấu hình đang chọn).

## Phạm vi — chỉ 14 bài hiện có trước, chưa mở rộng thêm nội dung mới
File đặc tả có tới 35 nội dung/17 chủ đề nhưng app hiện chỉ dùng 14 bài (`source: own`, nội dung do
đợt trước tự viết, không giống hệt văn bản trong file đặc tả — đã đối chiếu, chỉ trùng chủ đề và 4 câu
hỏi, lời thoại viết lại khác). Đợt này **chỉ** làm nút chọn + audio đảo vai cho đúng 14 bài đang có;
việc có bổ sung thêm nội dung từ 21 bài còn lại trong file đặc tả hay không to lớn, nếu Codex thấy cần
bàn thêm thì báo riêng, không tự làm trong đợt này.

## Kết quả cần báo lại
- Xác nhận lại bảng 14 bài: cấu hình mặc định hiện tại (Man first/Woman first) của từng bài.
- Số audio mới đã sinh (28 file gốc, có thể x2 nếu tính cả bản `_slow` = 56 file), đối chiếu `ffprobe`
  thời lượng hợp lý so với bản gốc cùng bài.
- Xác nhận đã sửa `l3_0013` theo FIX-A.
- `check:data` + `build` PASS.
- Không tự `git push`.

## Bàn giao Codex — 2026-12-22

Đã đối chiếu yêu cầu đảo vai trong tài liệu Word và dữ liệu hiện có. Cấu hình mặc định lấy trực tiếp
từ người nói đầu tiên của từng transcript.

| ID | Chủ đề | Mặc định | Cấu hình bổ sung |
|---|---|---|---|
| l3_0001 | Changes in the workplace | Woman first | Man first |
| l3_0002 | The subject of beauty | Woman first | Man first |
| l3_0003 | Actors | Woman first | Man first |
| l3_0004 | Information and technology | Man first | Woman first |
| l3_0005 | Internet | Woman first | Man first |
| l3_0006 | Arts | Woman first | Man first |
| l3_0007 | Politics | Man first | Woman first |
| l3_0008 | Urban farming | Man first | Woman first |
| l3_0009 | Community | Man first | Woman first |
| l3_0010 | Children and Teenagers with Technology | Man first | Woman first |
| l3_0011 | Environmental volunteer program | Man first | Woman first |
| l3_0012 | Local Cultural Differences | Man first | Woman first |
| l3_0013 | Music | Man first | Woman first |
| l3_0014 | University and technology | Man first | Woman first |

- FIX-A: đọc lại toàn bộ 9 lượt thoại của `l3_0013`, xác nhận khóa đã sửa trong commit `e142cd0`.
  Câu 2 Woman, câu 3 Both. Khóa gốc sau sửa `[0,1,2,2]`, khóa hiển thị khi đảo vai `[1,0,2,2]`.
- FIX-B: thêm thanh Man first/Woman first sát nút Nghe, đồng bộ audio, nhãn transcript, mốc từ
  và dropdown. Đổi cấu hình trong lúc nghe sẽ dừng audio hiện tại, giữ tốc độ đã chọn và đưa tiến độ
  về đầu. Bấm Nghe để phát cấu hình mới. Bản dịch vẫn theo đúng lượt thoại gốc. Giao diện ghi Audio tổng hợp.
- Dữ liệu lưu một trường `audioFlip` cho mỗi bài. Phiên làm bài và lịch sử lưu thêm
  `audioFlipped` tùy chọn; đáp án `a` lưu theo chỉ số vai gốc. Dropdown ánh xạ Man/Woman theo
  cấu hình chọn, Both giữ nguyên. Khi chuyển trước lúc chấm, câu đã chọn vẫn trỏ tới cùng lượt/ý
  trong hội thoại, nhãn hiển thị tự đổi. Cách chấm `grade()` và phiên cũ tương thích. Khi kiểm tra
  đáp án, xem lại hoặc dùng hết hai lượt nghe thi thử, cấu hình được khóa. Hai lượt nghe áp dụng
  chung cho cả hai cấu hình.
- Tạo mới 14 audio đảo vai tốc độ thường + 14 bản chậm, tổng **28 file M4A mới** và 28 file mốc từ.
  Cộng 28 file M4A gốc đã có, Nghe P3 hiện có **56 file M4A**. Dùng Edge TTS Ryan/Sonia,
  đảo giọng theo đúng từng lượt nói; tên `l3_XXXX_flip.m4a`, `l3_XXXX_flip_slow.m4a`.
  Có thể tạo lại bằng `APTIS_SKIP_EXISTING=1 .venv/bin/python tools/gen_audio.py --p3-flip-only`.
- FFprobe kiểm tra 28/28 audio mới đều AAC mono, 24 kHz; chênh lệch thời lượng tối đa 2,6% so với
  audio gốc cùng tốc độ. Toàn bộ mốc từ khớp lời thoại và nằm trong trục thời gian hợp lệ. Xem
  [dot44/audio-qc.json](dot44/audio-qc.json) để đối chiếu thời lượng từng file.
- `npm run check:data` PASS (8.034 ID), `npm run build` PASS,
  `npm run test:regression` PASS (5/5).
- Chrome headless 430×932: kiểm thử 14/14 bài, cấu hình mặc định, đảo vai, nhãn và 4/4 câu đúng;
  phát thật audio gốc/đảo vai/đảo vai chậm, tải mốc từ tương ứng, dừng bản đang phát khi đổi vai;
  giữ cấu hình và lựa chọn khi reload, chấm cả câu sai, giới hạn 2 lượt nghe, mở lại lịch sử
  thi thử sau reload, kiểm tra dark mode, nút đạt 44px và không tràn ngang. PASS.
- Tăng cache PWA lên v9 để bản phát hành nhận dữ liệu có field audioFlip. Chưa push/deploy.
  Phạm vi triển khai đúng 14 bài hiện có.
