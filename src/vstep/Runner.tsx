import { study } from '../activity';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { PageHeader } from '../components/Navigation';
import { SKILL_NAME } from './data';
import { countCorrect, wordCount } from './scoring';
import type { Catalog, Session, Unit } from './types';
import { ExamAudio, PassageText, PracticeAudio, Questions, SpeakingBox, Transcript, WritingBox } from './Units';
import { loadRecording } from './storage';
import { clock, Confirm } from './ui';

export function unitLabel(u: Unit): string {
  if (u.kind === 'listen') return `Part ${u.part} · ${u.title}`;
  if (u.kind === 'read') return u.title;
  if (u.kind === 'write') return `Task ${u.task}`;
  return `Part ${u.part}`;
}

export function Runner({ session, catalog, onChange, onFinish, onExit }: {
  session: Session; catalog: Catalog;
  onChange: (patch: (s: Session) => Session) => void;
  onFinish: () => void; onExit: () => void;
}) {
  const sec = session.sections[session.si];
  const unit = catalog.units.get(sec.units[session.ui])!;
  const exam = session.mode === 'exam';
  const lastSec = session.si === session.sections.length - 1;
  const lastUnit = session.ui === sec.units.length - 1;
  const [now, setNow] = useState(Date.now);
  const [ask, setAsk] = useState<'exit' | 'next' | null>(null);
  const [view, setView] = useState<'text' | 'qs'>('text');
  const left = session.end ? Math.max(0, Math.ceil((session.end - now) / 1000)) : 0;

  const goNextSection = () => {
    setAsk(null);
    if (lastSec) { onFinish(); return; }
    onChange((s) => ({ ...s, si: s.si + 1, ui: 0, end: Date.now() + s.sections[s.si + 1].minutes * 60000 }));
    window.scrollTo(0, 0);
  };
  const expire = useEffectEvent(goNextSection);

  useEffect(() => {
    if (!session.end) return;
    let done = false;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (!done && t >= session.end) { done = true; expire(); }
    };
    tick();
    const id = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [session.end]);

  // Số thứ tự câu liên tục trong một kỹ năng (Nghe 1–35, Đọc 1–40).
  const numbered: Array<{ id: string; ui: number; n: number }> = [];
  sec.units.forEach((id, ui) => {
    const u = catalog.units.get(id)!;
    if (u.kind === 'listen' || u.kind === 'read') u.q.forEach((q) => numbered.push({ id: q.id, ui, n: numbered.length + 1 }));
  });
  const start = numbered.find((x) => x.ui === session.ui)?.n ?? 1;
  const show = !exam && Boolean(session.checked[unit.id]);
  // Tên bài đọc dài bị cắt bớt trên màn hình hẹp — thêm "Bài N/M · Câu X-Y"
  // để vẫn biết đang ở đâu mà không cần kéo thanh tab ngang ra xem hết tên.
  const curNumbered = numbered.filter((x) => x.ui === session.ui);
  const rangeLabel = curNumbered.length
    ? curNumbered.length === 1
      ? `Câu ${curNumbered[0].n}`
      : `Câu ${curNumbered[0].n}–${curNumbered[curNumbered.length - 1].n}`
    : '';
  const selTabRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { selTabRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [session.ui]);

  // Trên bài đọc, 760px là ngưỡng đổi giữa hai cột (bài đọc + câu hỏi cuộn
  // riêng từng cột) và một cột (cuộn theo trang, có tab "Bài đọc"/"Câu hỏi").
  // Xoay máy qua lại ngưỡng này làm mất vị trí câu đang xem vì cuộn trang và
  // cuộn trong cột không dùng chung một chỗ lưu — ghi lại câu vừa chọn rồi
  // cuộn lại đúng câu đó khi layout đổi.
  const lastQid = useRef<string | null>(null);
  const wasWide = useRef(window.innerWidth >= 760);
  const go = (ui: number, qid?: string) => {
    onChange((s) => ({ ...s, ui }));
    setView(qid ? 'qs' : 'text');
    if (qid) { lastQid.current = qid; requestAnimationFrame(() => document.getElementById(`q-${qid}`)?.scrollIntoView({ block: 'center' })); }
    else window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onResize = () => {
      const isWide = window.innerWidth >= 760;
      if (isWide !== wasWide.current) {
        wasWide.current = isWide;
        const qid = lastQid.current;
        if (qid) {
          setView('qs');
          requestAnimationFrame(() => document.getElementById(`q-${qid}`)?.scrollIntoView({ block: 'center' }));
        }
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const pick = (id: string, i: number) => { study(); onChange((s) => ({ ...s, answers: { ...s.answers, [id]: i } })); };
  const flag = (id: string) => onChange((s) => ({ ...s, flags: { ...s.flags, [id]: !s.flags[id] } }));
  const qprops = { start, answers: session.answers, show, onPick: pick, ...(exam ? { flags: session.flags, onFlag: flag } : {}) };

  const unanswered = numbered.filter((x) => session.answers[x.id] === undefined).length;
  const shortTexts = sec.units.filter((id) => {
    const u = catalog.units.get(id)!;
    return u.kind === 'write' && wordCount(session.texts[id] || '') < (u.task === 1 ? 120 : 250);
  }).length;
  // Bản ghi âm nằm trong IndexedDB, không có trong session nên không đếm được
  // ngay — tra lại mỗi khi mở hộp xác nhận "Nộp bài" để báo rõ còn bao nhiêu
  // câu chưa có bản ghi trên máy (trước đây bấm Nộp chỉ hỏi chung chung).
  const [noRec, setNoRec] = useState<number | null>(null);
  useEffect(() => {
    if (ask !== 'next' || sec.skill !== 'S') { setNoRec(null); return; }
    let live = true;
    Promise.all(
      sec.units
        .filter((id) => catalog.units.get(id)!.kind === 'speak')
        .map((id) => loadRecording(`${session.id}_${id}`))
    ).then((blobs) => { if (live) setNoRec(blobs.filter((b) => !b).length); });
    return () => { live = false; };
  }, [ask, sec, session.id]);
  const nextMessage = [
    unanswered ? `Còn ${unanswered} câu chưa trả lời.` : '',
    shortTexts ? `${shortTexts} bài viết chưa đủ số từ.` : '',
    noRec ? `Chưa có bản ghi nào trên thiết bị cho ${noRec} câu nói.` : '',
    lastSec ? 'Nộp bài và xem kết quả?' : `Sang phần ${SKILL_NAME[session.sections[session.si + 1].skill]}? Bạn không quay lại phần này được.`,
  ].filter(Boolean).join(' ');

  const check = () => {
    study();
    onChange((s) => ({ ...s, checked: { ...s.checked, [unit.id]: true } }));
    setView('qs');
  };
  const [ok, total] = countCorrect(unit, session.answers);

  return (
    <div className="runner">
      <PageHeader title={exam ? `${SKILL_NAME[sec.skill]} (${session.si + 1}/${session.sections.length})` : session.name}
        onBack={() => (exam ? setAsk('exit') : onExit())} />
      {exam && (
        <div className="examBar">
          <span className={`timer ${left < 300 ? 'low' : ''}`} role="timer" aria-label="Thời gian còn lại">{clock(left)}</span>
          <span className="m grow">{session.name}</span>
          <button type="button" className="tag" onClick={() => setAsk('next')}>{lastSec ? 'Nộp bài' : 'Phần tiếp'}</button>
        </div>
      )}

      {sec.units.length > 1 && (
        <>
          <nav className="unitTabs" aria-label="Các bài trong phần">
            {sec.units.map((id, i) => (
              <button key={id} type="button" ref={i === session.ui ? selTabRef : undefined} className={i === session.ui ? 'sel' : ''} aria-current={i === session.ui ? 'step' : undefined} onClick={() => go(i)}>
                {unitLabel(catalog.units.get(id)!)}
              </button>
            ))}
          </nav>
          {rangeLabel && (
            <p className="m" style={{ marginTop: -4, marginBottom: 8 }}>
              Bài {session.ui + 1}/{sec.units.length} · {rangeLabel}
            </p>
          )}
        </>
      )}

      <div key={unit.id}>
        {unit.kind === 'listen' && (
          <>
            <p className="directions">{unit.part === 1 ? 'Part 1: a short announcement. Choose the best answer.' : unit.part === 2 ? 'Part 2: a conversation. Answer four questions.' : 'Part 3: a talk or lecture. Answer five questions.'}</p>
            {exam ? (
              <ExamAudio clip={unit} played={Boolean(session.played[unit.id])} pos={session.pos[unit.id] || 0}
                onPos={(p) => onChange((s) => ({ ...s, pos: { ...s.pos, [unit.id]: p } }))}
                onDone={() => onChange((s) => ({ ...s, played: { ...s.played, [unit.id]: true } }))} />
            ) : <PracticeAudio clip={unit} />}
            <Questions list={unit.q} {...qprops} />
            {show && <Transcript clip={unit} />}
          </>
        )}
        {unit.kind === 'read' && (
          <>
            <div className="seg readSwitch" role="group" aria-label="Bài đọc hoặc câu hỏi">
              <button type="button" className={view === 'text' ? 'sel' : ''} aria-pressed={view === 'text'} onClick={() => setView('text')}>Bài đọc</button>
              <button type="button" className={view === 'qs' ? 'sel' : ''} aria-pressed={view === 'qs'} onClick={() => setView('qs')}>Câu hỏi</button>
            </div>
            <div className={`split show-${view}`}>
              <div className="pane-text"><PassageText passage={unit} /></div>
              <div className="pane-qs"><Questions list={unit.q} {...qprops} /></div>
            </div>
          </>
        )}
        {unit.kind === 'write' && (
          <>
            <WritingBox task={unit} value={session.texts[unit.id] || ''} review={show}
              onChange={(v) => { study(); onChange((s) => ({ ...s, texts: { ...s.texts, [unit.id]: v } })); }} />
          </>
        )}
        {unit.kind === 'speak' && <SpeakingBox task={unit} recKey={`${session.id}_${unit.id}`} review={show} />}
      </div>

      {!exam && (show ? (
        <>
          {total > 0 && <p className="scoreLine" role="status">Đúng {ok}/{total} câu</p>}
          <button type="button" className="btn ghost" onClick={() => onChange((s) => {
            const answers = { ...s.answers };
            if (unit.kind === 'listen' || unit.kind === 'read') unit.q.forEach((q) => delete answers[q.id]);
            return { ...s, answers, checked: { ...s.checked, [unit.id]: false } };
          })}>Làm lại</button>
        </>
      ) : (
        <button type="button" className="btn" onClick={check}>
          {unit.kind === 'listen' || unit.kind === 'read' ? 'Kiểm tra đáp án' : 'Xong — xem gợi ý và bài mẫu'}
        </button>
      ))}

      <div className="row pager">
        <button type="button" className="btn alt" disabled={session.ui === 0} onClick={() => go(session.ui - 1)}>Trước</button>
        {!lastUnit
          ? <button type="button" className="btn alt" onClick={() => go(session.ui + 1)}>Tiếp</button>
          : exam
            ? <button type="button" className="btn" onClick={() => setAsk('next')}>{lastSec ? 'Nộp bài' : 'Phần tiếp'}</button>
            : <button type="button" className="btn alt" onClick={onExit}>Xong</button>}
      </div>

      {exam && numbered.length > 0 && (
        <div className="card palette">
          <b>Bảng câu hỏi</b>
          <div>
            {numbered.map((x) => (
              <button key={x.id} type="button" onClick={() => go(x.ui, x.id)}
                aria-label={`Câu ${x.n}${session.answers[x.id] !== undefined ? ', đã trả lời' : ''}${session.flags[x.id] ? ', đã đánh dấu' : ''}`}
                className={`${session.answers[x.id] !== undefined ? 'done' : ''} ${session.flags[x.id] ? 'flagged' : ''} ${x.ui === session.ui ? 'here' : ''}`}>
                {x.n}
              </button>
            ))}
          </div>
        </div>
      )}

      <Confirm message={ask === 'exit' ? 'Thoát bài thi? Bài đang làm sẽ không được lưu.' : ask === 'next' ? nextMessage : null}
        onCancel={() => setAsk(null)}
        onOk={() => { if (ask === 'exit') { setAsk(null); onExit(); } else goNextSection(); }} />
    </div>
  );
}
