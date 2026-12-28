import React, { useState } from 'react';
import { words } from '../scoring';
import type {
  RunItem,
  WritingClubP1Item,
  WritingClubP2Item,
  WritingClubP3Item,
  WritingClubP4Item,
} from '../types';

/** Khung 1 câu: hiện câu hỏi, có nút lật "Chưa biết mở đầu?" và "Gợi ý trả lời", kèm ô
 * cho người dùng tự viết câu trả lời của mình — giống bản tham khảo trong Source App. */
const Reveal: React.FC<{ label: string; text: string }> = ({ label, text }) => {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className="card" style={{ marginTop: 8 }}>
      <button
        type="button"
        className="row"
        style={{ width: '100%', textAlign: 'left' }}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="grow m" style={{ fontWeight: 700 }}>
          {label}
        </span>
        <span className="m">{open ? '▲' : '▼'}</span>
      </button>
      {open ? <p style={{ marginTop: 8 }}>{text}</p> : null}
    </div>
  );
};

/** Hướng dẫn chụp màn hình khung đề + bài đã viết, gửi cho AI ngoài (ChatGPT/Claude/Gemini)
 * để chấm điểm — dùng chung với đề Viết thật (w1-w4), vì app không có server tự chấm bài. */
export const AiSendHelp: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginTop: 6 }}>
      <button type="button" className="btn alt" onClick={() => setOpen((v) => !v)}>
        {open ? 'Ẩn hướng dẫn' : '❓ Cách gửi ảnh này cho AI chấm'}
      </button>
      {open ? (
        <div className="why" style={{ marginTop: 6, display: 'block' }}>
          <p>
            <b>ChatGPT (ứng dụng/web):</b> mở đoạn chat, bấm icon 📎 (hoặc + ) → Ảnh/Photos → chọn
            ảnh chụp khung này → gửi.
          </p>
          <p>
            <b>Claude:</b> bấm icon 📎 ở ô nhập, chọn ảnh vừa chụp → gửi.
          </p>
          <p>
            <b>Gemini:</b> bấm icon ảnh ở ô nhập (hoặc + → Thư viện ảnh) → chọn ảnh → gửi.
          </p>
          <p>
            Chụp cả đề bài lẫn phần bạn vừa viết, kèm lời nhắc: "Bạn là giám khảo Aptis ESOL.
            Hãy chấm điểm ước tính theo thang 0–50 cho bài Viết này, chỉ ra ngắn gọn 2-3 lỗi
            chính (nếu có). Trả lời cuối cùng theo đúng định dạng: 'Điểm: XX/50'." — rồi nhập
            số đó vào ô bên dưới.
          </p>
        </div>
      ) : null}
    </div>
  );
};

/** Ô nhập điểm AI đã chấm (0–50) — dùng chung cho mọi loại đề Viết (w1-w4 và wc1-wc4). Gợi ý
 * trả lời/bài mẫu chỉ hiện ra sau khi đã có điểm ở đây, tránh nhìn thấy gợi ý rồi chép theo. */
export const ScoreInput: React.FC<{
  rev: boolean;
  value: number | string | undefined;
  onAnswer: (key: string, val: number | string | undefined) => void;
}> = ({ rev, value, onAnswer }) => {
  const raw = value === undefined ? '' : String(value);
  const isValid = typeof value === 'number';
  // Gõ xong vẫn chưa hợp lệ (ngoài 0-50, không phải số nguyên...) nhưng ô không rỗng
  // -> báo lỗi rõ ràng thay vì tự kẹp về 50, tránh trường hợp gõ nhầm 51 lại lặng lẽ
  // thành điểm tuyệt đối mà người dùng không nhận ra.
  const invalid = raw.trim() !== '' && !isValid;
  return (
    <label className="row" style={{ marginTop: 10, alignItems: 'flex-start' }}>
      <b className="grow">Nhập điểm AI chấm (0–50)<span className="m" style={{ display: 'block' }}>Điểm ước tính để ôn tập, không phải điểm Aptis chính thức.</span></b>
      <span style={{ display: 'grid', justifyItems: 'end', gap: 4 }}>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={50}
          disabled={rev}
          style={{ width: 88 }}
          placeholder="0–50"
          value={raw}
          onChange={(e) => {
            const txt = e.target.value;
            if (txt.trim() === '') {
              onAnswer('score', undefined);
              return;
            }
            const n = Number(txt);
            if (Number.isInteger(n) && n >= 0 && n <= 50) {
              onAnswer('score', n);
            } else {
              // Giữ nguyên chuỗi vừa gõ (vd "51", "-1", "500") để người dùng thấy đúng
              // số mình nhập, không tự sửa/kẹp giá trị thay họ.
              onAnswer('score', txt);
            }
          }}
        />
        {invalid ? (
          <span className="m" style={{ color: 'var(--danger)' }}>Điểm phải từ 0 đến 50</span>
        ) : null}
      </span>
    </label>
  );
};

interface Draft {
  answers: RunItem['a'];
  onAnswer: (key: string, val: number | string | undefined) => void;
  locked: boolean;
}

const AnswerBox = ({ answers, onAnswer, locked, index, minWords, maxWords }: Draft & {
  index: number;
  minWords?: number;
  maxWords?: number;
}) => {
  const val = String(answers[index] ?? '');
  const props = {
    value: val,
    disabled: locked,
    'aria-label': `Câu trả lời ${index + 1}`,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onAnswer(String(index), e.target.value),
  };
  if (!minWords) return <input type="text" placeholder="1–5 từ" {...props} />;
  return (
    <>
      <textarea placeholder="Viết câu trả lời của bạn…" {...props} />
      <div className="m">{words(val)} từ · gợi ý {minWords}{maxWords ? `–${maxWords}` : '+'} từ{maxWords && words(val) > maxWords ? ` · vượt ${maxWords} từ` : ''}</div>
    </>
  );
};

/** Chụp ảnh đề + bài đã viết, nhờ AI ngoài chấm điểm rồi nhập vào đây — giống hệt w1-w4.
 * Đặt sau toàn bộ ô viết của bài, vì 1 bài wc có thể có nhiều câu nhưng chỉ chấm 1 điểm. */
const ScoreBlock: React.FC<Draft> = ({ answers, onAnswer, locked }) => (
  <>
    {locked ? null : <AiSendHelp />}
    <ScoreInput rev={locked} value={answers.score} onAnswer={onAnswer} />
  </>
);

const hasScore = (answers: RunItem['a']) => typeof answers.score === 'number';

export const WritingClubP1Practice: React.FC<Draft & { data: WritingClubP1Item }> = ({ data, ...draft }) => (
  <div className="card">
    <span className="tag">{data.club}</span>
    <p style={{ marginTop: 10 }}>{data.context}</p>
    {data.tasks.map((t, i) => (
      <div key={i} style={{ marginTop: 14 }}>
        <p style={{ fontWeight: 600 }}>
          {i + 1}. {t.q}
        </p>
        <AnswerBox {...draft} index={i} />
        {hasScore(draft.answers) && <Reveal label="Gợi ý trả lời" text={t.hint} />}
      </div>
    ))}
    <ScoreBlock {...draft} />
  </div>
);

export const WritingClubP2Practice: React.FC<Draft & { data: WritingClubP2Item }> = ({ data, ...draft }) => (
  <div className="card">
    <span className="tag">
      {data.club} {data.version}
    </span>
    <p style={{ marginTop: 10, fontWeight: 600 }}>{data.question}</p>
    <AnswerBox {...draft} index={0} minWords={20} />
    <Reveal label="Gợi ý mở đầu" text={data.opening_hint} />
    {hasScore(draft.answers) && <Reveal label="Xem bài mẫu" text={data.model_answer} />}
    {hasScore(draft.answers) && data.key_ideas ? (
      <div className="why" style={{ marginTop: 8, whiteSpace: 'pre-line' }}>
        <div>
          <b>Ý chính bài mẫu</b>
          <div style={{ marginTop: 4 }}>{data.key_ideas}</div>
        </div>
      </div>
    ) : null}
    {data.note ? <div className="m" style={{ marginTop: 8 }}>{data.note}</div> : null}
    <ScoreBlock {...draft} />
  </div>
);

export const WritingClubP3Practice: React.FC<Draft & { data: WritingClubP3Item }> = ({ data, ...draft }) => (
  <div className="card">
    <span className="tag">{data.club}</span>
    <p style={{ marginTop: 10 }}>{data.instruction}</p>
    {data.note ? <div className="m" style={{ marginTop: 4 }}>{data.note}</div> : null}
    {data.tasks.map((t, i) => (
      <div key={i} style={{ marginTop: 14 }}>
        <p style={{ fontWeight: 600 }}>
          {i + 1}. {t.raw_q}
        </p>
        <AnswerBox {...draft} index={i} minWords={30} />
        <Reveal label="Gợi ý mở đầu" text={t.opening_hint} />
        {hasScore(draft.answers) && <Reveal label="Xem bài mẫu" text={t.model_answer} />}
        {t.note ? <div className="m" style={{ marginTop: 4 }}>{t.note}</div> : null}
      </div>
    ))}
    <ScoreBlock {...draft} />
  </div>
);

export const WritingClubP4Practice: React.FC<Draft & { data: WritingClubP4Item }> = ({ data, ...draft }) => (
  <div className="card">
    <span className="tag">
      {data.club} {data.variant}
    </span>
    <p style={{ marginTop: 10 }}>{data.context}</p>
    {data.tasks.map((t, i) => (
      <div key={i} style={{ marginTop: 14 }}>
        <p style={{ fontWeight: 600 }}>{t.instr}</p>
        <AnswerBox {...draft} index={i} minWords={i === 0 ? 40 : 120} maxWords={i === 0 ? 50 : 150} />
        {hasScore(draft.answers) && <Reveal label="Xem bài mẫu" text={t.model_answer} />}
      </div>
    ))}
    <ScoreBlock {...draft} />
  </div>
);
