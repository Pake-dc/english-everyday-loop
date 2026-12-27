import { PageHeader } from '../components/Navigation';
import { SKILL_NAME } from './data';
import { speakingPrompt } from './grading';
import { level, overall, scoreAttempt } from './scoring';
import type { Attempt, Catalog, SpeakingTask } from './types';
import { PassageText, PracticeAudio, Questions, SpeakingBox, Transcript, WritingBox } from './Units';
import { unitLabel } from './Runner';
import { CopyButton, Reveal } from './ui';

export const fmtScore = (x: number | null) => (x === null ? '–' : x.toFixed(1).replace('.', ','));
export const fmtDate = (t: number) => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function MarkInput({ label, value, onChange }: { label: string; value?: number; onChange: (v?: number) => void }) {
  return (
    <label className="markRow">
      <span className="grow">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}>
        <option value="">Chưa chấm</option>
        {Array.from({ length: 21 }, (_, i) => i / 2).map((v) => <option key={v} value={v}>{fmtScore(v)}</option>)}
      </select>
    </label>
  );
}

export function Result({ attempt, catalog, onBack, onMarks }: {
  attempt: Attempt; catalog: Catalog; onBack: () => void; onMarks: (m: Record<string, number>) => void;
}) {
  const res = scoreAttempt(attempt, catalog.units);
  const scored = res.filter((r) => r.score !== null).map((r) => r.score!);
  const total = res.length === 4 ? overall(scored) : null;
  const setMark = (key: string, v?: number) => {
    const marks = { ...attempt.marks };
    if (v === undefined) delete marks[key]; else marks[key] = v;
    onMarks(marks);
  };
  return (
    <>
      <PageHeader title="Kết quả" onBack={onBack} />
      <div className="hero vhero">
        <p className="m">{attempt.name} · {fmtDate(attempt.at)}</p>
        {res.length === 4 ? (
          <>
            <b className="big">{fmtScore(total)}</b>
            <p>{total === null ? 'Nhập điểm Viết và Nói bên dưới để xem điểm chung và bậc.' : level(total)}</p>
          </>
        ) : <p>Điểm từng kỹ năng (cần đủ 4 kỹ năng mới xét bậc)</p>}
        <div className="scoreGrid">
          {res.map((r) => (
            <div key={r.skill}>
              <span>{SKILL_NAME[r.skill]}</span>
              <b>{fmtScore(r.score)}</b>
              <small>{r.total !== undefined ? `${r.ok}/${r.total} câu` : r.score === null ? 'chờ chấm' : 'thang 10'}</small>
            </div>
          ))}
        </div>
      </div>

      {attempt.sections.map((sec) => (
        <section key={sec.skill}>
          <h2>{SKILL_NAME[sec.skill]}</h2>
          {sec.skill === 'S' && (
            <div className="card">
              <p className="m">Giám khảo chấm chung cả 3 phần. Gửi bản ghi cho giáo viên hoặc công cụ AI nghe được âm thanh, rồi nhập điểm.</p>
              <CopyButton label="Sao chép đề + tiêu chí chấm Nói"
                text={speakingPrompt(sec.units.map((id) => catalog.units.get(id)).filter((u) => u?.kind === 'speak') as SpeakingTask[])} />
              <MarkInput label="Điểm Nói" value={attempt.marks.speaking} onChange={(v) => setMark('speaking', v)} />
            </div>
          )}
          {sec.units.map((id, i) => {
            const u = catalog.units.get(id);
            if (!u) return null;
            const start = sec.units.slice(0, i).reduce((n, x) => {
              const p = catalog.units.get(x);
              return n + (p && (p.kind === 'listen' || p.kind === 'read') ? p.q.length : 0);
            }, 1);
            const right = u.kind === 'listen' || u.kind === 'read' ? u.q.filter((q) => attempt.answers[q.id] === q.a).length : 0;
            return (
              <Reveal key={id} label={`${unitLabel(u)}${u.kind === 'listen' || u.kind === 'read' ? ` — đúng ${right}/${u.q.length}` : ''}`}>
                {u.kind === 'listen' && (<><PracticeAudio clip={u} /><Transcript clip={u} /><Questions list={u.q} start={start} answers={attempt.answers} show /></>)}
                {u.kind === 'read' && (<><PassageText passage={u} /><Questions list={u.q} start={start} answers={attempt.answers} show /></>)}
                {u.kind === 'write' && (
                  <>
                    <WritingBox task={u} value={attempt.texts[id] || ''} review />
                    {attempt.texts[id]?.trim() && <MarkInput label={`Điểm Task ${u.task}`} value={attempt.marks[id]} onChange={(v) => setMark(id, v)} />}
                  </>
                )}
                {u.kind === 'speak' && <SpeakingBox task={u} recKey={`${attempt.id}_${id}`} review readOnly />}
              </Reveal>
            );
          })}
        </section>
      ))}
    </>
  );
}
