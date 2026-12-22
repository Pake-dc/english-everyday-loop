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

interface Draft {
  answers: RunItem['a'];
  onAnswer: (key: string, text: string) => void;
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
        <Reveal label="Gợi ý trả lời" text={t.hint} />
      </div>
    ))}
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
    <Reveal label="Xem bài mẫu" text={data.model_answer} />
    {data.key_ideas ? (
      <div className="why" style={{ marginTop: 8, whiteSpace: 'pre-line' }}>
        <div>
          <b>Ý chính bài mẫu</b>
          <div style={{ marginTop: 4 }}>{data.key_ideas}</div>
        </div>
      </div>
    ) : null}
    {data.note ? <div className="m" style={{ marginTop: 8 }}>{data.note}</div> : null}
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
        <Reveal label="Xem bài mẫu" text={t.model_answer} />
        {t.note ? <div className="m" style={{ marginTop: 4 }}>{t.note}</div> : null}
      </div>
    ))}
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
        <Reveal label="Xem bài mẫu" text={t.model_answer} />
      </div>
    ))}
  </div>
);
