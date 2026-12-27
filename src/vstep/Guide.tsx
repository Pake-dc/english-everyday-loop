import { Reveal } from './ui';

export function Guide() {
  return (
    <>
      <p className="sub">VSTEP bậc 3–5 (B1–C1) theo Quyết định 729/QĐ-BGDĐT ngày 11/3/2015. Một đề dùng chung cho cả ba bậc.</p>
      <div className="card tableWrap" role="region" aria-label="Cấu trúc đề VSTEP" tabIndex={0}>
        <table className="guide">
          <thead><tr><th>Kỹ năng</th><th>Thời gian</th><th>Nội dung</th></tr></thead>
          <tbody>
            <tr><th>Nghe</th><td>khoảng 40′</td><td>3 phần, 35 câu 4 lựa chọn: thông báo ngắn (8), hội thoại (12), bài nói/bài giảng (15)</td></tr>
            <tr><th>Đọc</th><td>60′</td><td>4 bài, 40 câu (10 câu/bài), tổng khoảng 1.900–2.050 từ</td></tr>
            <tr><th>Viết</th><td>60′</td><td>Task 1: thư/email ≥120 từ (1/3). Task 2: bài luận ≥250 từ (2/3)</td></tr>
            <tr><th>Nói</th><td>12′</td><td>Part 1: 3–6 câu về 2 chủ đề. Part 2: chọn 1 trong 3 giải pháp. Part 3: phát triển chủ đề và trả lời câu hỏi thêm</td></tr>
          </tbody>
        </table>
      </div>
      <h2>Quy đổi bậc</h2>
      <div className="card">
        <p>Mỗi kỹ năng chấm thang 0–10, làm tròn 0,5. Điểm chung là trung bình 4 kỹ năng, làm tròn 0,5.</p>
        <ul>
          <li>Dưới 4,0: không xét bậc</li>
          <li>4,0 – 5,5: Bậc 3 (B1)</li>
          <li>6,0 – 8,0: Bậc 4 (B2)</li>
          <li>8,5 – 10: Bậc 5 (C1)</li>
        </ul>
        <p className="m">Ứng dụng quy số câu đúng Nghe/Đọc sang thang 10 theo tỉ lệ. Đây là ước tính để ôn tập, hội đồng thi có thể quy đổi khác.</p>
      </div>
      <h2>Quy chế tổ chức thi</h2>
      <div className="card">
        <p>Việc tổ chức thi theo Thông tư 09/2026/TT-BGDĐT (hiệu lực 15/4/2026; các đơn vị theo quy chế cũ được thi đến hết 31/12/2026). Trước khi đăng ký, hãy xem thông báo của đơn vị tổ chức thi về giấy tờ, lịch thi và nội quy.</p>
      </div>
      <h2>Cách làm từng phần</h2>
      <Reveal label="Nghe"><ul>
        <li>Mỗi bài chỉ nghe một lần: đọc câu hỏi trước khi bấm nghe.</li>
        <li>Gạch chân từ để hỏi (why, what, when) và chờ ý được diễn đạt lại bằng từ khác.</li>
        <li>Người nói hay đổi ý (but, actually, instead): đáp án thường nằm sau đó.</li>
        <li>Không để trống câu nào.</li>
      </ul></Reveal>
      <Reveal label="Đọc"><ul>
        <li>Khoảng 15 phút mỗi bài; bài khó để cuối nhưng đừng bỏ.</li>
        <li>Đọc câu đầu mỗi đoạn để nắm ý, rồi mới tìm chi tiết.</li>
        <li>Câu NOT/EXCEPT: tìm và loại từng ý có trong bài.</li>
        <li>Câu đoán nghĩa từ: đọc cả câu trước và sau.</li>
      </ul></Reveal>
      <Reveal label="Viết"><ul>
        <li>Dành khoảng 20 phút cho Task 1 và 40 phút cho Task 2 (Task 2 gấp đôi điểm).</li>
        <li>Task 1: trả lời đủ mọi câu hỏi trong đề, đúng giọng thân mật hoặc trang trọng.</li>
        <li>Task 2: mở bài, 2 đoạn thân (mỗi đoạn một ý chính có ví dụ), kết luận.</li>
        <li>Chừa 5 phút soát thì, số ít/số nhiều, mạo từ, chính tả.</li>
      </ul></Reveal>
      <Reveal label="Nói"><ul>
        <li>Part 1: trả lời 2–3 câu cho mỗi câu hỏi, có lý do.</li>
        <li>Part 2: nêu lựa chọn → 2 lý do → vì sao không chọn hai phương án kia → kết luận.</li>
        <li>Part 3: giới thiệu chủ đề → từng ý kèm ví dụ → ý riêng → tóm lại.</li>
      </ul></Reveal>
      <p className="m">Toàn bộ đề, lời thoại, đáp án và bài mẫu trong ứng dụng là đề luyện tự soạn theo đúng cấu trúc, không phải đề thi thật. File nghe là giọng đọc tổng hợp (Kokoro, giọng Anh-Anh).</p>
      <p className="m">Nguồn cấu trúc: <a href="https://vstep.vnu.edu.vn/test-format/" target="_blank" rel="noreferrer">ĐH Ngoại ngữ – ĐHQGHN</a> · <a href="https://luatvietnam.vn/giao-duc/quyet-dinh-729-qd-bgddt-bo-giao-duc-va-dao-tao-93129-d1.html" target="_blank" rel="noreferrer">Quyết định 729/QĐ-BGDĐT</a></p>
    </>
  );
}
