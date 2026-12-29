import { useMemo, useState } from 'react';
import { buildDevilDays, type DevilDay } from '../grammarCatalog';
import {
  DEVIL_PASS_RATIO,
  DEVIL_SKILLS,
  DEVIL_TRACKS,
  DEVIL_VOCAB_MIN_NEW,
  buildDayGroups,
  isDayComplete,
  isDayTheoryDone,
  loadDevilProgress,
  saveDevilProgress,
  setDevilTrack,
  taskKey,
  type DevilProgress,
  type DevilSkill,
  type DevilTrackLen,
} from '../devil';
import { Icon, PageHeader } from './Navigation';
import { SyncPanel } from './DevilSync';

type View = { screen: 'list' } | { screen: 'step'; n: number } | { screen: 'theory'; n: number };

const PASS_PCT = Math.round(DEVIL_PASS_RATIO * 100);

const TRACK_INFO: Record<DevilTrackLen, { title: string; desc: string }> = {
  7: { title: '7 ngày · Rất nặng', desc: 'Dồn ~3 bước mỗi ngày — học cấp tốc, cần nhiều thời gian mỗi ngày.' },
  15: { title: '15 ngày · Vừa sức', desc: 'Khoảng 1-2 bước mỗi ngày — nhịp độ cân bằng, phù hợp đa số người học.' },
  30: { title: '30 ngày · Thong thả', desc: '1 bước rồi xen ngày nghỉ — học chậm mà chắc, ít áp lực nhất.' },
};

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
  const [syncOpen, setSyncOpen] = useState(false);
  const [pickingTrack, setPickingTrack] = useState(false);
  const [view, setView] = useState<View>(() => (initialStepN ? { screen: 'step', n: initialStepN } : { screen: 'list' }));

  const chooseTrack = (n: DevilTrackLen) => {
    const next = setDevilTrack(progress, n);
    setProgress(next);
    saveDevilProgress(next);
    setPickingTrack(false);
  };
  const dayGroups = useMemo(() => buildDayGroups(days.length, progress.trackDays ?? 15), [days.length, progress.trackDays]);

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
                ? `Chưa làm · cần ≥ ${PASS_PCT}%`
                : isVocab
                  ? `Chưa học — cần ≥ ${DEVIL_VOCAB_MIN_NEW} từ mới`
                  : 'Chưa nộp bài'
              : st.pass
                ? scored
                  ? `Đạt · ${st.lastScorePct}%`
                  : isVocab
                    ? 'Đã học đủ từ mới'
                    : 'Đã nộp bài'
                : isVocab
                  ? `Chưa đủ · cần ≥ ${DEVIL_VOCAB_MIN_NEW} từ mới/lượt`
                  : `Chưa đạt · lần gần nhất ${st.lastScorePct}% (cần ≥ ${PASS_PCT}%)`;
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

  if (pickingTrack || progress.trackDays == null) {
    return (
      <>
        <PageHeader
          title="Chọn nhịp học"
          onBack={progress.trackDays == null ? onClose : () => setPickingTrack(false)}
        />
        <div className="card col devil-intro">
          <b>Cùng 20 bước A2 → B2, chọn nhịp học phù hợp với bạn</b>
          <p className="m">
            Cả 3 lựa chọn đều học đủ nội dung như nhau, chỉ khác số bước dồn vào mỗi ngày. Có thể đổi lại
            nhịp học bất cứ lúc nào, tiến độ các bước đã làm không mất.
          </p>
        </div>
        {DEVIL_TRACKS.map((n) => (
          <button key={n} type="button" className="card row devil-track-row" onClick={() => chooseTrack(n)}>
            <span className="grow">
              <b>{TRACK_INFO[n].title}</b>
              <div className="m">{TRACK_INFO[n].desc}</div>
            </span>
            {progress.trackDays === n && <Icon name="chevron" />}
          </button>
        ))}
      </>
    );
  }

  return (
    <>
      <PageHeader title="Lộ trình" onBack={onClose} />
      <div className="card col devil-intro">
        <b>{allDone ? '🏆 Đã hoàn thành cả 20 bước!' : '🐾 A2 → B2 trong 20 bước'}</b>
        <p className="m">
          Mỗi bước có sẵn bài học và bài kiểm tra bắt buộc — không tự chọn được số lượng. Phải đọc xong hết
          lý thuyết, đạt từ {PASS_PCT}% trở lên ở bài kiểm tra Ngữ pháp/Đọc/Nghe (được làm lại nếu chưa đạt,
          ra câu mới không trùng lần trước), nộp đủ bài Viết/Nói và học ít nhất {DEVIL_VOCAB_MIN_NEW} từ vựng
          mới thì mới mở bước tiếp theo — không bài nào được bỏ qua. Càng về sau bài Ngữ pháp càng ôn gộp cả
          những gì đã học từ bước 1, không riêng lẻ từng bước.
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
          Đã xong {doneCount}/{days.length} bước · Nhịp học: {TRACK_INFO[progress.trackDays].title}{' '}
          <button type="button" className="devil-link-btn" onClick={() => setPickingTrack(true)}>
            Đổi
          </button>
        </p>
      </div>

      <button type="button" className="card row devil-sync-toggle" onClick={() => setSyncOpen((v) => !v)}>
        <span aria-hidden="true">📱</span>
        <span className="grow">
          <b>Đồng bộ thiết bị khác</b>
          <div className="m">Dùng chung tiến độ trên điện thoại, iPad, laptop — không cần đăng nhập</div>
        </span>
        <Icon name="chevron" />
      </button>
      {syncOpen && (
        <SyncPanel
          progress={progress}
          onImport={(next) => {
            setProgress(next);
            saveDevilProgress(next);
            setSyncOpen(false);
          }}
        />
      )}

      <div className="devil-list">
        {dayGroups.map((stepsInDay, dayIdx) => {
          if (stepsInDay.length === 0) {
            return (
              <div key={`rest-${dayIdx}`} className="card row devil-rest-row">
                <span aria-hidden="true">☕</span>
                <span className="grow m">Ngày {dayIdx + 1} — ngày nghỉ, ôn lại từ vựng/bài cũ nếu muốn</span>
              </div>
            );
          }
          return (
            <div key={`day-${dayIdx}`} className="devil-day-group">
              <div className="devil-day-group-title">Ngày {dayIdx + 1}</div>
              {stepsInDay.map((n) => {
                const index = n - 1;
                const day = days[index];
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
                const next: DevilProgress = { lessonsRead: {}, tasks: {}, trackDays: progress.trackDays };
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
