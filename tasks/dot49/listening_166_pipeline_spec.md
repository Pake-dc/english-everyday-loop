# Đợt 49 — Trích "Sách 166 đề Listening" thành bài luyện Nghe mở rộng (B2–C1)

## 0. Bối cảnh (đọc trước khi làm)

Trước đây (Đợt 48) đã khảo sát `../Source de thi/Sách 166 đề Listening.pdf` và phát hiện sách
**không có transcript, không có file audio** đi kèm (xem `tasks/dot48-sach-166-de-listening-khao-sat.md`)
nên KHÔNG trích xuất được gì.

**Giờ đã khác**: chủ dự án vừa cung cấp thư mục `../Source de thi/166 de audio/` chứa file mp3 THẬT
cho **Bài 001 đến Bài 051** (sẽ cập nhật thêm sau — đợt này chỉ làm 1–51). Tên file khớp chính xác với
tên sách đã nhắc (vd `Bai 001 - Chuyen Anh 10 Bac Ninh 2019-2020.mp3`).

Đã kiểm chứng (bởi Claude, không phải agent): dùng `faster-whisper` (model `small`, cài trong venv
`/private/tmp/claude-501/s/223262209492/scratchpad/whisper-venv`, đã cài sẵn `faster-whisper`) để
transcribe thử Bài 001 (18.5 phút) → transcript tiếng Anh chất lượng cao, khớp đúng với câu hỏi/đáp án
trong sách (tên sách "Natural History", "Davies", "184.733", v.v. đều khớp).

→ Vì audio là THẬT và transcript được tạo bằng công cụ nhận diện giọng nói chạy trên audio thật (không
phải tự bịa), việc này **hợp lệ** theo quy tắc CLAUDE.md "không tự bịa transcript/script nghe" — miễn là
mỗi agent **đối chiếu kỹ transcript với câu hỏi/đáp án gốc trong sách**, không tự đoán khi nghe không rõ
(nếu không chắc, nghe lại đoạn đó, hoặc nếu vẫn không chắc — bỏ câu đó, không bịa).

## 1. PHẠM VI — chỉ làm 2 trong 10 dạng bài của sách

Sách có nhiều dạng bài (xem mục 2 của `tasks/dot48-...md`): Multiple Choice, True/False, Gap Filling,
Table/Form/Note/Summary Completion, Matching, Multiple Matching...

**Quy tắc đã áp dụng ở Đợt 48 cho phần Lý thuyết cũng áp dụng ở đây**: chỉ lấy dạng bài khớp sẵn với UI
trắc nghiệm đang có trên app, bỏ các dạng cần UI mới để không phải tự chế thêm nội dung (vd phải tự bịa
2 đáp án nhiễu cho câu điền từ) hay chờ code UI mới:

- **LẤY**: Multiple Choice (giữ nguyên 3-4 lựa chọn gốc của sách), và True/False (chuyển thành trắc
  nghiệm 2 lựa chọn `["True", "False"]`, giữ nguyên văn phong án gốc).
- **BỎ QUA** (không trích xuất đợt này): Gap Filling, Table/Form/Note/Summary Completion, Matching,
  Multiple Matching, Short-answer mở. Lý do: cần UI mới hoặc phải tự tạo đáp án nhiễu không có trong
  sách → không làm đợt này.

Với mỗi Bài (test), một Part/Section có thể gồm NHIỀU câu hỏi cùng dùng 1 đoạn audio — đây là bình
thường, xem ví dụ schema ở mục 3.

## 2. Nguồn dữ liệu cần dùng

- Audio thật: `../Source de thi/166 de audio/Bai 0XX - ....mp3` (một số Bài chia nhiều file theo
  Part/Section, vd `Bai 005 - ... - Part 1.mp3`, `Part 2.mp3`, `Part 3.mp3` — xem tên file thực tế
  trong thư mục, đừng đoán).
- Câu hỏi + đáp án gốc: `../Source de thi/Sách 166 đề Listening.pdf`. Dùng
  `tasks/dot49/bai_page_map_1_51.json` (đã tạo sẵn, xem mục 4) để biết nhanh đoạn PDF của từng Bài,
  tránh phải quét lại toàn bộ 400 trang mỗi lần. Field `q_page`/`a_page` là SỐ TRANG IN Ở CHÂN TRANG
  (footer "springboard.vn   N"), không phải số trang PDF vật lý — khi gọi `pdftotext -layout -f -l`,
  cộng thêm độ lệch nếu cần (số trang PDF vật lý thường = q_page + 0, nhưng LUÔN tự in vài dòng đầu ra
  để xác nhận đúng đang ở đúng Bài trước khi tin, vì có thể lệch 1-2 trang do trang trắng/trang bìa).
  Lấy dư ra 2-3 trang mỗi phía (`-f (q_page-1) -l (q_page+3)`) cho chắc.
- Venv faster-whisper đã cài sẵn: `/private/tmp/claude-501/s/223262209492/scratchpad/whisper-venv`
  (python trong `whisper-venv/bin/python`, có `faster_whisper`). KHÔNG cần cài lại — nhưng nếu thư mục
  scratchpad này đã bị dọn (phiên làm việc khác), tự cài lại bằng
  `python3 -m venv <đường dẫn venv riêng của agent> && pip install faster-whisper`.
- `ffmpeg`/`ffprobe` đã có sẵn trên máy (`/opt/homebrew/bin/ffmpeg`).

## 3. Schema JSON đầu ra (mỗi agent viết file DRAFT riêng, xem mục 6)

Dựa đúng theo schema của `public/data/listening_p4.json` đang chạy thật trên app (im hệt field, KHÔNG
đổi tên field) — xem file đó để đối chiếu. Mỗi mục (1 Part/Section của 1 Bài, có thể có nhiều câu hỏi
dùng chung audio) là:

```json
{
  "id": "l5_0001",
  "source": "own",
  "status": "draft",
  "t": "Bắc Ninh 2019-2020 · Chuyên Anh 10 · Part I",
  "script": "<toàn bộ transcript tiếng Anh GỐC của ĐÚNG đoạn audio ứng với Part/Section này — một lượt duy nhất, KHÔNG lặp lại 2 lần như audio gốc, KHÔNG kèm câu hướng dẫn 'you have 20 seconds...' hay 'I'll listen again'>",
  "script_vi": "<Dịch tiếng Việt đầy đủ của script trên>",
  "q": [
    {
      "q": "<nguyên văn câu hỏi tiếng Anh từ sách>",
      "o": ["<nguyên văn lựa chọn 1>", "<lựa chọn 2>", "<lựa chọn 3 nếu có>"],
      "a": 0,
      "e": "Đáp án đúng: \"...\". Giải thích: ...\n\nPhân tích từng lựa chọn: ...\n\nDịch: ..."
    }
  ],
  "audio": "audio/l5_0001.m4a",
  "meta": { "bai": 1, "part": "I", "de_goc": "Chuyên Anh 10 Bắc Ninh 2019-2020", "format": "table_completion_SKIPPED_example" }
}
```

Chú ý quan trọng:
- Giải thích `e` PHẢI theo đúng format 3 đoạn đã quy định trong `CLAUDE.md` (xem file đó) — đáp án đúng
  nêu nguyên văn + giải thích; phân tích từng lựa chọn (mỗi lựa chọn sai có lý do RIÊNG, không copy y
  hệt câu giải thích đáp án đúng); đoạn dịch.
- Field `meta` là MỚI, chỉ để tiện truy vết nguồn gốc khi QC (không bắt buộc đúng 100% theo listening_p4
  gốc, agent có thể thêm) — nhưng field `id/source/status/t/script/script_vi/q/audio` PHẢI khớp định
  dạng listening_p4.json để không phải sửa code hiển thị.
- `o`/`q` giữ NGUYÊN VĂN TIẾNG ANH như sách (không dịch lựa chọn) — đúng quy ước đang dùng trong các file
  listening_p*.json hiện tại.
- Với câu True/False: `o: ["True", "False"]`, `a` là chỉ số đúng.
- KHÔNG đổi `id`/thêm field lạ làm hỏng `tools/check_data.py` nếu sau này được chạy qua đó (nhưng vì đây
  chưa phải `public/data/` thật, agent KHÔNG cần chạy check_data.py — việc đó để Claude làm khi gộp).

## 4. Việc kỹ thuật mỗi agent phải làm, cho MỖI Part/Section được giữ lại (MC hoặc T/F)

1. Xác định đúng file mp3 tương ứng (nhìn tên file thật trong thư mục, đừng đoán tên).
2. Transcribe TOÀN BỘ file mp3 bằng faster-whisper (dùng cách load audio qua ffmpeg → numpy array, xem
   script mẫu bên dưới — đường dẫn `av`/pyav trong venv này bị lỗi nếu truyền thẳng file path).
   ```python
   from faster_whisper import WhisperModel
   import subprocess, numpy as np

   def load_audio(path, sr=16000):
       cmd = ["ffmpeg", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"]
       out = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True).stdout
       return np.frombuffer(out, np.int16).astype(np.float32) / 32768.0

   model = WhisperModel("small", device="cpu", compute_type="int8")
   audio = load_audio(path)
   segments, info = model.transcribe(audio, language="en", vad_filter=True)
   for seg in segments:
       print(f"[{seg.start:.1f}-{seg.end:.1f}] {seg.text}")
   ```
3. Đọc transcript, tìm mốc thời gian bắt đầu/kết thúc của ĐÚNG Part/Section cần (vd tìm câu
   "part two"/"part three" làm mốc chia, và tìm điểm "I'll listen again" để biết đâu là lượt phát đầu
   tiên — chỉ lấy transcript của LƯỢT ĐẦU, bỏ lượt lặp lại).
4. Đối chiếu transcript với câu hỏi/đáp án đã trích từ PDF (mục 2) — CHỈ giữ lại nếu khớp rõ ràng. Nếu
   nghe không rõ 1-2 từ riêng lẻ nhưng không ảnh hưởng đáp án, có thể giữ (ghi chú trong báo cáo cuối),
   nhưng nếu KHÔNG chắc chắn về cả đoạn hoặc đáp án không khớp — bỏ hẳn Part/Section đó, không bịa.
5. Cắt audio CHỈ lấy đúng đoạn lượt phát đầu tiên của Part/Section đó (dùng mốc thời gian từ whisper),
   nén nhẹ, convert sang AAC mono 24kHz ~40kbps (đã test: giữ giọng rõ, giảm dung lượng đáng kể):
   ```bash
   ffmpeg -y -ss <start> -to <end> -i "<file gốc>.mp3" -ac 1 -ar 24000 -c:a aac -b:a 40k "<id>.m4a"
   ```
6. Dịch transcript (script → script_vi) và viết giải thích `e` theo đúng format 3 đoạn.
7. Ghi vào file JSON draft (mục 6).

## 5. Chia việc theo agent (đánh số Bài, không phải số câu)

- Agent A: Bài 001–017
- Agent B: Bài 018–034
- Agent C: Bài 035–051

Mỗi agent tự quyết định trong phạm vi của mình: Part/Section nào là MC/T/F (giữ), Part/Section nào là
Completion/Matching (bỏ qua, chỉ ghi chú lại trong báo cáo, không viết vào JSON).

## 6. Nơi ghi kết quả — KHÔNG đụng `public/data/` hay `src/`

- JSON draft: `tasks/dot49/listening_166_batch_A.json` (B, C tương ứng) — mảng các mục theo schema mục 3.
- Audio nén: `tasks/dot49/audio_draft/l5_XXXX.m4a` (dùng đúng id trong JSON).
- Báo cáo cuối: thêm vào `tasks/dot49/bao_cao_agent_A.md` (B, C tương ứng) — liệt kê: tổng số Part/Section
  đã xem trong phạm vi được giao, bao nhiêu giữ lại (MC/TF) với lý do, bao nhiêu bỏ qua và lý do (dạng bài
  không khớp / audio không có / nghe không rõ), các điểm nghi ngờ cần Claude nghe lại kiểm tra.
- KHÔNG git add/commit/push. KHÔNG sửa bất kỳ file nào ngoài `tasks/dot49/`.
- Chạy xong, validate JSON của mình hợp lệ bằng `python3 -c "import json; json.load(open('...'))"`.

## 7. Lưu ý tốc độ

Model `small` transcribe khá nhanh (vài phút cho file ~15-20 phút audio, dùng nhiều lõi CPU cùng lúc do
`int8` + CPU). Nếu 1 agent chạy nhiều file tuần tự có thể mất khá lâu (17 bài × vài phút/bài) — cứ chạy,
không cần tối ưu thêm, miễn chạy xong trong phiên.
