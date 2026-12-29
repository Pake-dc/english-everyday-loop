import { useMemo, useState } from 'react';
import { buildDevilDays, type DevilDay } from '../grammarCatalog';
import {
  DEVIL_SKILLS,
  isDayComplete,
  isDayTheoryDone,
  loadDevilProgress,
  saveDevilProgress,
  taskKey,
  type DevilProgress,
  type DevilSkill,
} from '../devil';
import { Icon, PageHeader } from './Navigation';

type View = { screen: 'list' } | { screen: 'step'; n: number } | { screen: 'theory'; n: number };

export const DevilRoadmap: React.FC<{
  /** Quay lại đúng trang bước đang dở (sau khi vừa làm 1 bài kiểm tra) thay vì về danh
   * sách — chỉ áp dụng lúc màn này vừa mở, không theo dõi tiếp sau đó. */
  initialStepN?: number | null;
  onClose: () => void;
  onOpenLesson: (groupId: string, clusterId: string) => void;
  onStartTask: (day: DevilDay, skill: DevilSkill) => void;
}> = ({ initialStepN, onClose, onOpenLesson, onStartTask }) => {
  const days = useMemo(() => buildDevilDays(20), []);
  const [progress, setProgress] = useState<DevilProgress>(loadDevilProgress);
  const [confirmReset, setConfirmReset] = useState(false);
  const [view, setView] = useState<View>(() => (initialStepN ? { screen: 'step', n: initialStepN } : { screen: 'list' }));

  const toggleLessonRead = (id: string) => {
    const next: DevilProgress = { ...progress, lessonsRead: { ...progress.lessonsRead } };
    if (next.lessonsRead[id]) delete next.lessonsRead[id];
    else next.lessonsRead[id] = true;
    setProgress(next);
    saveDevilProgress(next);
  };

  const doneCount = days.filter((d) => isDayComplete(progress, d)).length;
  const allDone = doneCount === days.length;
  const hasProgress = Object.keys(progress.lessonsRead).length > 0 || Object.keys(progress.tasks).length > 0;
  const isLocked = (index: number) => index > 0 && !isDayComplete(progress, days[index - 1]);

  if (view.screen === 'theory') {
    const day = days[view.n - 1];
    const readCount = day.lessons.filter((l) => progress.lessonsRead[l.id]).length;
    return (
      <>
        <PageHeader title={`Lý thuyết · Bước ${day.n}`} onBack={() => setView({ screen: 'step', n: day.n })} />
        <div className="card col">
          <b>{day.title}</b>
          <div className="m">
            Đã đọc {readCount}/{day.lessons.length} bài
          </div>
        </div>
        <div className="devil-lessons">
          {day.lessons.map((l) => {
            const read = Boolean(progress.lessonsRead[l.id]);
            return (
              <div key={l.id} className={`card row devil-lesson-row-v2 ${read ? 'on' : ''}`}>
                <button type="button" className="grow devil-lesson-open" onClick={() => onOpenLesson(l.groupId, l.clusterId)}>
                  {l.title}
                </button>
                <button
                  type="button"
                  className={`devil-read-btn ${read ? 'on' : ''}`}
                  aria-pressed={read}
                  onClick={() => toggleLessonRead(l.id)}
                >
                  {read ? '✓ Đã đọc xong' : 'Đánh dấu đã đọc xong'}
                </button>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  if (view.screen === 'step') {
    const day = days[view.n - 1];
    const theoryDone = isDayTheoryDone(progress, day);
    const readCount = day.lessons.filter((l) => progress.lessonsRead[l.id]).length;
    return (
      <>
        <PageHeader title={`Bước ${day.n}/${days.length}`} onBack={() => setView({ screen: 'list' })} />
        <div className="card col">
          <b>{day.title}</b>
        </div>

        <button type="button" className="card row devil-theory-entry" onClick={() => setView({ screen: 'theory', n: day.n })}>
          <Icon name="knowledge" />
          <span className="grow">
            <b>Lý thuyết — Đọc lý thuyết</b>
            <div className="m">
              {readCount}/{day.lessons.length} bài{theoryDone ? ' · ✓ đã đọc xong' : ' đã đọc'}
            </div>
          </span>
          <Icon name="chevron" />
        </button>

        <div className="card col">
          <b className="m">Bài kiểm tra bắt buộc</b>
          {DEVIL_SKILLS.map(({ skill, label, scored }) => {
            const st = progress.tasks[taskKey(day.n, skill)];
            const isVocab = skill === 'v';
            const status = !st
              ? scored
                ? 'Chưa làm · cần ≥ 80%'
                : isVocab
                  ? 'Chưa học từ mới'
                  : 'Chưa nộp bài'
              : st.pass
                ? scored
                  ? `Đạt · ${st.lastScorePct}%`
                  : isVocab
                    ? 'Đã học từ mới'
                    : 'Đã nộp bài'
                : isVocab
                  ? 'Chưa học thêm từ mới nào'
                  : `Chưa đạt · lần gần nhất ${st.lastScorePct}% (cần ≥ 80%)`;
            return (
              <div key={skill} className="row devil-task-row">
                <span className="grow">
                  <b>{label}</b>
                  <div className="m">{status}</div>
                </span>
                <button type="button" className={`btn ${st?.pass ? 'ghost' : 'alt'}`} onClick={() => onStartTask(day, skill)}>
                  {isVocab ? (st?.pass ? 'Học thêm' : 'Học ngay') : st ? 'Làm lại' : 'Làm bài'}
                </button>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Lộ trình ma quỷ" onBack={onClose} />
      <div className="card col devil-intro">
        <b>{allDone ? '🏆 Đã hoàn thành cả 20 bước!' : '🔥 A1 → B2 trong 20 bước'}</b>
        <p className="m">
          Mỗi bước có sẵn bài học và bài kiểm tra bắt buộc — không tự chọn được số lượng. Phải đọc xong hết
          lý thuyết, đạt từ 80% trở lên ở bài kiểm tra Ngữ pháp/Đọc/Nghe (được làm lại nếu chưa đạt, ra câu
          mới không trùng lần trước), nộp đủ bài Viết/Nói và học thêm từ vựng mới thì mới mở bước tiếp theo.
          Càng về sau bài Ngữ pháp càng ôn gộp cả những gì đã học từ bước 1, không riêng lẻ từng bước. Không
          tính theo ngày thật — làm được bao nhiêu bước mỗi ngày là tùy bạn.
        </p>
        <div
          className="bar"
          role="progressbar"
          aria-label="Số bước đã hoàn thành"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={days.length}
        >
          <i style={{ width: `${(doneCount / days.length) * 100}%` }} />
        </div>
        <p className="m">
          Đã xong {doneCount}/{days.length} bước
        </p>
      </div>

      <div className="devil-list">
        {days.map((day, index) => {
          const locked = isLocked(index);
          const complete = isDayComplete(progress, day);
          const passedCount = DEVIL_SKILLS.filter(({ skill }) => progress.tasks[taskKey(day.n, skill)]?.pass).length;
          const readCount = day.lessons.filter((l) => progress.lessonsRead[l.id]).length;
          const status = locked
            ? `Hoàn thành bước ${day.n - 1} để mở`
            : complete
              ? '✓ Hoàn thành'
              : `Lý thuyết ${readCount}/${day.lessons.length} · Kiểm tra ${passedCount}/${DEVIL_SKILLS.length} đạt`;
          return (
            <button
              key={day.n}
              type="button"
              className={`card row devil-day-row ${locked ? 'locked' : ''} ${complete ? 'done' : ''}`}
              disabled={locked}
              onClick={() => setView({ screen: 'step', n: day.n })}
            >
              <span className="devil-step">{locked ? <Icon name="lock" size={16} /> : day.n}</span>
              <span className="grow">
                <b>
                  Bước {day.n}/{days.length}
                </b>
                <div className="m">{day.title}</div>
                <div className="m">{status}</div>
              </span>
              {!locked && <Icon name="chevron" />}
            </button>
          );
        })}
      </div>

      {hasProgress &&
        (!confirmReset ? (
          <button type="button" className="btn ghost" onClick={() => setConfirmReset(true)}>
            Làm lại từ đầu
          </button>
        ) : (
          <div className="card row devil-reset-row">
            <span className="grow m">Xóa hết tiến độ 20 bước và bắt đầu lại?</span>
            <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>
              Hủy
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                const next: DevilProgress = { lessonsRead: {}, tasks: {} };
                setProgress(next);
                saveDevilProgress(next);
                setConfirmReset(false);
              }}
            >
              Xóa
            </button>
          </div>
        ))}
    </>
  );
};
