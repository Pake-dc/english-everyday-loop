import { study } from '../activity';
import React, { useEffect, useState } from 'react';
import { audioCtrl, mmss } from '../audio';
import { PART_META, SKILL_NAMES } from '../data';
import { answerProgress, grade } from '../scoring';
import { secondsLeft, displayedSectionLeft } from '../timing';
import type { RunState, SpeakingTopicItem } from '../types';
import { ConfirmDialog } from './Icons';
import { Icon } from './Navigation';
import { QuestionBody } from './QuestionBody';

export const Runner: React.FC<{
  run: RunState;
  onUpdate: (next: RunState) => void;
  hasNextTopic: boolean;
  onNextSection: () => void;
  onPreviousTopic?: () => void;
  onQuit: () => void;
}> = ({ run, onUpdate, onNextSection, onQuit, hasNextTopic, onPreviousTopic }) => {
  const sec = run.secs[run.s];
  const it = sec.items[run.i];
  const last = run.i === sec.items.length - 1;

  const calcRealLeft = () => run.end ? secondsLeft(run.end, Date.now()) : Math.floor((Date.now() - run.t0) / 1000);
  const calcLeft = () => run.end ? displayedSectionLeft(run.end, sec.k, Date.now()) : calcRealLeft();
  const totalEnd = run.mock && run.end;
  const calcTotalLeft = () => totalEnd ? calcLeft() + run.secs.slice(run.s + 1).reduce((sum, next) => sum + next.min * 60, 0) : 0;

  const [leftSec, setLeftSec] = useState<number>(calcLeft);
  const [totalLeftSec, setTotalLeftSec] = useState<number>(calcTotalLeft);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'quit' | 'nextSec' | 'previousTopic' | 'skip' | null>(null);
  // Xem lại câu đã làm trong phần hiện tại (chỉ xem, không sửa được) — khác với
  // "Câu trước" cũ, không còn chuyển hẳn vị trí làm bài (run.i) nữa.
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);

  // Dùng đáp án mới nhất khi đồng hồ hết giờ, kể cả khi học viên vừa đổi câu.
  const expire = React.useEffectEvent(onNextSection);
  useEffect(() => {
    if (!run.end) return;
    let expired = false;
    const tick = () => {
      setLeftSec(calcLeft());
      setTotalLeftSec(calcTotalLeft());
      if (!expired && calcRealLeft() <= 0) {
        expired = true;
        audioCtrl.stop();
        expire();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [run.s, run.end, run.t0, run.tAll]);

  const updateItem = (patch: Partial<typeof it>) => {
    if (patch.a || patch.placed || patch.checked || patch.plays) study();
    const nextSecs = run.secs.map((s, si) =>
      si !== run.s
        ? s
        : {
            ...s,
            items: s.items.map((item, ii) => (ii !== run.i ? item : { ...item, ...patch })),
          }
    );
    onUpdate({ ...run, secs: nextSecs });
  };

  const handleAnswer = (key: string, val: number | string | undefined) => {
    const nextA = { ...it.a, [key]: val };
    const shouldAutoCheck = it.t === 'l1' && !run.mock;
    updateItem({ a: nextA, checked: shouldAutoCheck ? true : it.checked });
  };

  // 5 ô cố định theo vị trí (không dồn lại khi 1 ô bị bỏ trống) — để kéo thả vào đúng ô
  // bất kỳ, và đổi chỗ 2 câu đã xếp cho nhau mà không xáo trộn các câu còn lại.
  const normalizePlacedR2 = (): (number | undefined)[] => {
    const base = it.placed || [];
    return [0, 1, 2, 3, 4].map((i) => base[i]);
  };

  const handlePlaceR2 = (origIdx: number) => {
    const placed = normalizePlacedR2();
    if (placed.includes(origIdx)) return;
    const slot = placed.findIndex((v) => v === undefined);
    if (slot === -1) return;
    placed[slot] = origIdx;
    updateItem({ placed });
  };

  const handleRemoveR2 = (pos: number) => {
    const placed = normalizePlacedR2();
    placed[pos] = undefined;
    updateItem({ placed });
  };

  const handlePlaceAtR2 = (slot: number, origIdx: number) => {
    const placed = normalizePlacedR2();
    const prevSlot = placed.indexOf(origIdx);
    if (prevSlot !== -1) placed[prevSlot] = undefined;
    placed[slot] = origIdx;
    updateItem({ placed });
  };

  const handleSwapR2 = (a: number, b: number) => {
    const placed = normalizePlacedR2();
    [placed[a], placed[b]] = [placed[b], placed[a]];
    updateItem({ placed });
  };

  // Thi thử mô phỏng đề thật: không cho quay lại sửa câu đã lướt qua trong cùng
  // phần. Nếu câu hiện tại còn bỏ trống, cần hỏi trước khi khoá luôn — trước đây
  // bấm "Tiếp theo" là khoá ngay, không có cảnh báo nào khác thông báo ở đầu bài thi.
  const checkAnswered = (item: typeof it) => {
    const k = PART_META[item.t].k;
    if (k === 'w' || k === 's') return true;
    if (item.t === 'r2') return (item.placed ?? item.ord ?? []).some((v) => v != null);
    return Object.values(item.a).some((v) => typeof v === 'number' || (typeof v === 'string' && v.trim()));
  };
  const itemAnswered = checkAnswered(it);

  const handleNext = () => {
    audioCtrl.stop();
    if (!last) {
      if (run.mock && !itemAnswered) {
        setConfirmAction('skip');
        setConfirmMsg('Bỏ qua câu này? Bạn sẽ không thể trả lời lại.');
        return;
      }
      onUpdate({ ...run, i: run.i + 1 });
      window.scrollTo(0, 0);
      return;
    }
    if (run.mock) {
      // Như VSTEP: báo số mục còn trống trong cả phần trước khi khóa luôn,
      // không chỉ xác nhận chung chung khi còn nhiều mục chưa trả lời.
      const unanswered = sec.items.filter((x) => !checkAnswered(x)).length;
      setConfirmAction('nextSec');
      setConfirmMsg(
        [
          unanswered ? `Còn ${unanswered} mục chưa trả lời.` : '',
          run.s < run.secs.length - 1
            ? 'Chuyển phần? Bạn sẽ không quay lại phần này.'
            : 'Nộp bài thi?',
        ].filter(Boolean).join(' ')
      );
      return;
    }
    onNextSection();
  };

  const { answered, count } = answerProgress(sec.items);
  // Luyện theo 1 chủ đề: trước khi chấm hiện "Đã trả lời X/Y" như cũ; sau khi bấm
  // "Kiểm tra đáp án" (it.checked), đổi sang "Đúng/Sai/Bỏ trống" để không nhầm số
  // câu đã trả lời với số câu làm đúng (2 con số này khác nhau rõ khi có câu sai).
  const singleTopicStatus = (() => {
    const only = sec.items.length === 1 ? sec.items[0] : null;
    const g = only && only.checked ? grade(only) : null;
    if (!g) return count ? `Đã trả lời ${answered}/${count}` : 'Luyện theo chủ đề';
    const [correct, total] = g;
    const blank = Math.max(0, total - answered);
    const wrong = Math.max(0, answered - correct);
    const parts = [`Đúng ${correct}/${total}`];
    if (wrong > 0) parts.push(`Sai ${wrong}`);
    if (blank > 0) parts.push(`Bỏ trống ${blank}`);
    return parts.join(' · ');
  })();
  const current = sec.items[reviewIdx ?? run.i];
  const partKind = PART_META[current.t].k;
  const topicTitle = !run.mock && run.nav && (partKind === 'r' || partKind === 'l')
    ? `${run.nav.topicN.replace(/^🔊 /, '')}${it.t === 'l1' ? '' : ' · Phiên bản ' + ((run.nav.verIdx ?? 0) + 1)}`
    : undefined;
  const canCheck = !run.mock && !it.checked && it.t !== 'l1' && partKind !== 'w' && partKind !== 's';
  const hasScore = typeof it.a.score === 'number';
  // s5 (Nói tự luyện theo chủ đề) không có AI chấm điểm — "nộp bài" ở đây là tự xác nhận đã
  // nói to từng câu (xem SpeakingTopicPractice), không phải hasScore như s1-s4.
  const s5Done = it.t === 's5' && (it.d as SpeakingTopicItem).q.every((_, i) => it.a[String(i)] === 1);
  // Mọi đề Viết/Nói còn lại (đề thi thật w1-w4/s1-4, và cả wc1-wc4 Thư viện Club) đều dùng
  // chung ô "Nhập điểm AI chấm" + khoá gợi ý theo điểm — nên cũng khoá nút "Tiếp theo" cho
  // tới khi có điểm hợp lệ, tránh bấm lướt qua mà chưa thực sự viết/nói và nhờ AI chấm.
  const isScoredTask = (partKind === 'w' || partKind === 's') && it.t !== 's5';
  const blockNext = it.t === 's5' ? !s5Done && !run.mock : isScoredTask && !hasScore && !run.mock;

  return (
    <>
      <div className={`top ${run.mock ? 'mock' : 'practice'}`}>
        <div className="row">
          <button
            type="button"
            aria-label="Thoát"
            onClick={() => {
              setConfirmAction('quit');
              setConfirmMsg('Thoát bài? Bài đang làm sẽ không được lưu.');
            }}
          >
            <Icon name="close" />
          </button>
          <div className="grow">
            <b>
              {run.mock && sec.items.some(i => PART_META[i.t].k === 'v') ? 'Core · ' : ''}{SKILL_NAMES[partKind]}
              <span className="kind">{run.mock ? 'Thi thử' : 'Luyện tập'}</span>
            </b>
            <div className="m">
              {run.mock ? `Phần ${run.s + 1}/${run.secs.length} · ` : ''}
              {reviewIdx === null ? (
                <>
                  {sec.items.length === 1 && !run.mock
                    ? singleTopicStatus
                    : `Mục ${run.i + 1}/${sec.items.length}`}
                </>
              ) : (
                <>Xem lại câu {reviewIdx + 1}/{run.i}</>
              )}
            </div>
          </div>
          {run.mock ? (
            <span style={{ display: 'grid', gap: 4, justifyItems: 'end' }}>
              <span className={`timer ${run.end && leftSec < 60 ? 'low' : ''}`}>
                {mmss(leftSec)}
              </span>
              {totalEnd ? (
                <span className={`timer ${totalLeftSec < 60 ? 'low' : ''}`} style={{ fontSize: 12, padding: '0.3rem 0.6rem' }}>
                  Tổng {mmss(totalLeftSec)}
                </span>
              ) : null}
            </span>
          ) : null}
        </div>
        {count > 0 && (
          <div className="bar" role="progressbar" aria-label="Số câu đã trả lời"
            aria-valuenow={answered} aria-valuemin={0} aria-valuemax={count}>
            <i style={{ width: `${(answered / count) * 100}%` }} />
          </div>
        )}
      </div>

      <p className="m" style={{ marginBottom: 8 }}>
        {it.t === 'g' && run.nav ? run.nav.topicN : PART_META[current.t].n.replace('Part', 'Phần')}
      </p>

      {run.mock && run.mockId === 'quick' && (partKind === 'w' || partKind === 's') ? (
        <p className="m" style={{ marginTop: -4, marginBottom: 8 }}>
          Đồng hồ ở trên là thời gian rút gọn cho bài thi nhanh, không phải thời lượng của đề gốc ghi trong hướng dẫn bên dưới.
        </p>
      ) : null}

      {reviewIdx === null ? (
        <>
          <QuestionBody
            key={it.d.id}
            it={it}
            topicTitle={topicTitle}
            rev={Boolean(it.checked)}
            mock={run.mock}
            devil={Boolean(run.devil)}
            playerKey={`run_${run.s}_${run.i}_${it.d.id}`}
            onAnswer={handleAnswer}
            onPlaceR2={handlePlaceR2}
            onRemoveR2={handleRemoveR2}
            onPlaceAtR2={handlePlaceAtR2}
            onSwapR2={handleSwapR2}
            onPlayCount={() => updateItem({ plays: (it.plays || 0) + 1 })}
            onAudioFlip={(audioFlipped) => updateItem({ audioFlipped })}
          />

          <div className="dock">
            {canCheck ? (
              <button
                type="button"
                className="btn alt"
                onClick={() => updateItem({ checked: true })}
              >
                Kiểm tra đáp án
              </button>
            ) : null}
            {blockNext ? (
              <p className="m" style={{ textAlign: 'center' }}>
                {it.t === 's5'
                  ? 'Tick xác nhận đã nói to đủ các câu ở trên để chuyển tiếp.'
                  : 'Nhập điểm AI chấm ở trên để chuyển tiếp.'}
              </p>
            ) : null}
            <button type="button" className="btn" disabled={blockNext} onClick={handleNext}>
              {!last
                ? 'Tiếp theo'
                : run.s < run.secs.length - 1
                  ? `Sang phần ${SKILL_NAMES[run.secs[run.s + 1].k]}`
                  : run.mock
                    ? 'Nộp bài'
                    : hasNextTopic ? 'Bài tập tiếp theo' : answered === count ? 'Hoàn tất' : 'Kết thúc lượt'}
            </button>
            {last && onPreviousTopic && <button type="button" className="btn ghost" onClick={() => {
              if (answered === count) onPreviousTopic();
              else {
                setConfirmMsg('Chuyển về bài tập trước? Bạn còn câu chưa trả lời.');
                setConfirmAction('previousTopic');
              }
            }}>Bài tập trước</button>}
            {run.i > 0 ? (
              <button
                type="button"
                className="btn ghost review"
                onClick={() => {
                  audioCtrl.stop();
                  setReviewIdx(run.i - 1);
                  window.scrollTo(0, 0);
                }}
              >
                Xem lại câu đã làm
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <span className="tag" style={{ marginBottom: 8, display: 'inline-block' }}>
            Đang xem lại · không sửa được
          </span>
          <QuestionBody
            key={reviewIdx}
            it={sec.items[reviewIdx]}
            topicTitle={topicTitle}
            rev={false}
            locked
            mock={run.mock}
            devil={Boolean(run.devil)}
            playerKey={`review_${run.s}_${reviewIdx}_${sec.items[reviewIdx].d.id}`}
            onAnswer={() => {}}
          />

          <div className="dock">
            {run.i > 5 && <label className="row wrong-nav"><span className="grow">Đến câu</span><select aria-label="Chọn câu đã làm" value={reviewIdx} onChange={e => { audioCtrl.stop(); setReviewIdx(Number(e.target.value)); window.scrollTo(0, 0); }}>{Array.from({ length: run.i }, (_, i) => <option key={i} value={i}>Câu {i + 1}</option>)}</select></label>}
            <div className="row">
              <button
                type="button"
                className="btn alt"
                style={{ flex: 1 }}
                disabled={reviewIdx <= 0}
                onClick={() => setReviewIdx((v) => Math.max(0, (v ?? 1) - 1))}
              >
                Câu trước
              </button>
              <button
                type="button"
                className="btn alt"
                style={{ flex: 1 }}
                disabled={reviewIdx >= run.i - 1}
                onClick={() => setReviewIdx((v) => Math.min(run.i - 1, (v ?? 0) + 1))}
              >
                Câu sau
              </button>
            </div>
            <button type="button" className="btn" onClick={() => setReviewIdx(null)}>
              Quay lại làm tiếp
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        message={confirmMsg}
        danger={confirmAction === 'quit' || confirmAction === 'skip'}
        onCancel={() => {
          setConfirmMsg(null);
          setConfirmAction(null);
        }}
        onConfirm={() => {
          const action = confirmAction;
          setConfirmMsg(null);
          setConfirmAction(null);
          if (action === 'quit') {
            audioCtrl.stop();
            onQuit();
          } else if (action === 'nextSec') {
            audioCtrl.stop();
            onNextSection();
          } else if (action === 'previousTopic') {
            onPreviousTopic?.();
          } else if (action === 'skip') {
            onUpdate({ ...run, i: run.i + 1 });
            window.scrollTo(0, 0);
          }
        }}
      />
    </>
  );
};
