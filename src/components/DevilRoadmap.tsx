import { useMemo, useState } from 'react';
import { buildDevilDays } from '../grammarCatalog';
import { Icon, PageHeader } from './Navigation';

const STORAGE_KEY = 'aptis_devil_v1';

function loadDone(): Record<number, boolean> {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export const DevilRoadmap: React.FC<{
  onClose: () => void;
  onOpenLesson: (groupId: string, clusterId: string) => void;
  onStartPractice: (bankIds: string[], title: string) => void;
}> = ({ onClose, onOpenLesson, onStartPractice }) => {
  const days = useMemo(() => buildDevilDays(20), []);
  const [done, setDone] = useState<Record<number, boolean>>(loadDone);
  const [confirmReset, setConfirmReset] = useState(false);

  const save = (next: Record<number, boolean>) => {
    setDone(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* vẫn dùng được trong phiên này */ }
  };
  const toggle = (n: number) => save({ ...done, [n]: !done[n] });
  const doneCount = days.filter((d) => done[d.n]).length;
  const allDone = doneCount === days.length;

  return (
    <>
      <PageHeader title="Lộ trình ma quỷ" onBack={onClose} />
      <div className="card col devil-intro">
        <b>{allDone ? '🏆 Đã hoàn thành cả 20 bước!' : '🔥 A1 → B2 trong 20 bước'}</b>
        <p className="m">
          Đi tuần tự từng bước: đọc hết lý thuyết của bước, luyện hết bài tập của bước, rồi tự tick "Đã xong"
          mới mở được bước sau. Không tính theo ngày thật — làm được bao nhiêu bước mỗi ngày là tùy bạn.
        </p>
        <div className="bar" role="progressbar" aria-label="Số bước đã hoàn thành"
          aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={days.length}>
          <i style={{ width: `${(doneCount / days.length) * 100}%` }} />
        </div>
        <p className="m">Đã xong {doneCount}/{days.length} bước</p>
      </div>

      {days.map((day) => {
        const locked = day.n > 1 && !done[day.n - 1];
        const isDone = Boolean(done[day.n]);
        return (
          <div key={day.n} className={`card col devil-day ${locked ? 'locked' : ''} ${isDone ? 'done' : ''}`}>
            <div className="row">
              <span className="devil-step">{locked ? <Icon name="lock" size={16} /> : day.n}</span>
              <span className="grow">
                <b>Bước {day.n}/{days.length}</b>
                <div className="m">{day.title} · {day.level}</div>
              </span>
              {isDone && <span className="chk">✓</span>}
            </div>

            {!locked && (
              <>
                <div className="devil-lessons">
                  {day.lessons.map((l) => (
                    <button key={l.id} type="button" className="chip" onClick={() => onOpenLesson(l.groupId, l.clusterId)}>
                      {l.title}
                    </button>
                  ))}
                </div>
                <div className="seg">
                  <button type="button" className="btn alt" onClick={() => onStartPractice(day.bankIds, `Bước ${day.n} · ${day.title}`)}>
                    Luyện tập bước này
                  </button>
                </div>
                <label className="row devil-tick">
                  <input type="checkbox" checked={isDone} onChange={() => toggle(day.n)} />
                  <span className="grow">Đã xong lý thuyết và bài tập của bước này</span>
                </label>
              </>
            )}
            {locked && <p className="m">Hoàn thành và tick Bước {day.n - 1} để mở bước này.</p>}
          </div>
        );
      })}

      {doneCount > 0 && !confirmReset && (
        <button type="button" className="btn ghost" onClick={() => setConfirmReset(true)}>Làm lại từ đầu</button>
      )}
      {confirmReset && (
        <div className="card row">
          <span className="grow m">Xóa hết tiến độ 20 bước và bắt đầu lại?</span>
          <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>Hủy</button>
          <button type="button" className="btn danger" onClick={() => { save({}); setConfirmReset(false); }}>Xóa</button>
        </div>
      )}
    </>
  );
};
