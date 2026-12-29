import React, { useState } from 'react';
import { PART_FILE, PART_META, SKILL_NAMES } from '../data';
import { answerProgress, autoScore, grade, LV, lvl, onlyG, rank, total } from '../scoring';
import { DEVIL_PASS_RATIO } from '../devil';
import type { HistoryEntry, RunState, SkillCode, WritingSpeakingTask } from '../types';
import { PageHeader } from './Navigation';
import { QuestionBody, SpeakingHints } from './QuestionBody';

export const ResultView: React.FC<{
  run: RunState;
  hist: HistoryEntry[];
  onOpenHistory: (h: HistoryEntry) => void;
  onGoResults: () => void;
  onUpdateScore: (k: SkillCode, score: number) => void;
}> = ({ run, hist, onOpenHistory, onGoResults, onUpdateScore }) => {
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);
  const [draftScore, setDraftScore] = useState<Partial<Record<SkillCode, string>>>({});

  const h = run.h!;
  const allItems = run.secs.flatMap((s) => s.items);
  // Bài luyện nhanh/vừa/dài chỉ có vài câu mỗi kỹ năng (không như "Thi thử" đầy đủ
  // 162 phút) nên không đủ độ tin cậy để quy đổi ra điểm/50 hay bậc CEFR như thật.
  const isQuickMock = Boolean(h.mockId) && h.mockId !== 'full' && h.mockId !== 'short';
  // Lộ trình ma quỷ: bài kiểm tra 1 kỹ năng duy nhất, tách bạch hoàn toàn khỏi Thi thử —
  // không xếp hạng CEFR/thang điểm /50, chỉ cần đúng/sai theo ngưỡng ≥80% của chính nó.
  const isDevil = Boolean(run.devil);
  const simpleScore = isQuickMock || isDevil;
  // Thay vì quy ra thang 0-50/kỹ năng rồi cộng thành /200 (sai lệch nhiều khi mỗi
  // kỹ năng chỉ có 1-2 câu), bài luyện nhanh hiển thị thẳng số câu làm đúng thật.
  const rawAuto = autoScore(h);
  const devilPct = isDevil && rawAuto[1] ? Math.round((rawAuto[0] / rawAuto[1]) * 100) : null;
  const devilScored = run.devil ? run.devil.skill !== 'w' && run.devil.skill !== 's' : false;
  const r = rank(h);
  const t = total(h);
  const lastCoreSkill = h.sc.v != null ? 'v' : h.sc.g != null ? 'g' : null;
  const prev = hist.filter((item) => item !== h && item.n === run.name);
  const gradable = allItems.filter((it) => grade(it) !== null);
  const wrongItems = gradable.filter((it) => {
    const g = grade(it)!;
    return g[0] < g[1];
  });
  // rawAuto đếm theo CÂU nhỏ (vd r1 5 mục có thể gồm 17 câu), còn wrongItems
  // đếm theo MỤC (bài/câu lớn) — hai đơn vị khác nhau, phải ghi rõ ràng để
  // khỏi nhầm "23 câu sai" trong khi điểm lại ghi "/42 câu".
  const autoGradableItems = allItems.filter((it) => (['g', 'v', 'r', 'l'] as SkillCode[]).includes(PART_META[it.t].k));
  const autoAnswered = answerProgress(autoGradableItems).answered;
  const autoBlank = Math.max(0, rawAuto[1] - autoAnswered);
  const autoWrong = Math.max(0, autoAnswered - rawAuto[0]);
  // Thi thử: gợi ý câu trả lời Nói không hiện lúc làm bài nữa — gom lại hết ở đây.
  const speakingTasks = allItems.filter((it) => PART_META[it.t].k === 's' && PART_FILE[it.t] === undefined);

  return (
    <>
      <PageHeader title={run.name} onBack={onGoResults} />
      <p className="m">{h.at || h.d}{h.mockMode ? ` · ${h.mockMode === 'standard' ? 'Thi thử chuẩn' : 'Thi thử trộn'}` : ''}</p>

      <div className="hero row">
        {!onlyG(h) && !isQuickMock && !isDevil && h.mockId !== 'short' ? <span className="rank">{r || '?'}</span> : null}
        <span className="grow">
          <b>
            {isDevil
              ? !devilScored
                ? 'Đã nộp bài'
                : devilPct === null
                  ? 'Chưa chấm được'
                  : devilPct >= DEVIL_PASS_RATIO * 100
                    ? `Đạt · ${devilPct}%`
                    : `Chưa đạt · ${devilPct}% (cần ≥ ${DEVIL_PASS_RATIO * 100}%)`
              : onlyG(h)
              ? 'Ngữ pháp không xếp bậc'
              : isQuickMock
                ? 'Số câu trả lời đúng'
                : h.mockId === 'short'
                  ? 'Điểm 3 kỹ năng'
                  : r
                  ? 'Xếp hạng CEFR (ước tính)'
                  : 'Chờ đủ điểm để xếp hạng'}
          </b>
        </span>
        <span style={{ textAlign: 'right' }}>
          {simpleScore ? (
            <>
              <b style={{ fontSize: 22 }}>{rawAuto[1] ? rawAuto[0] : '–'}</b>
              <span>/{rawAuto[1]}</span>
            </>
          ) : (
            <>
              <b style={{ fontSize: 22 }}>{t.v ?? '–'}</b>
              <span>/{t.max}</span>
              {t.wait ? <div>tạm tính</div> : null}
            </>
          )}
        </span>
      </div>

      {simpleScore && !onlyG(h) ? (
        <div className="why" style={{ marginBottom: 10 }}>
          Đúng {rawAuto[0]} · Sai {autoWrong} · Bỏ trống {autoBlank} (trên tổng {rawAuto[1]} câu{isDevil ? '' : ' ở ba phần chấm tự động'}). {isDevil ? '' : 'Điểm Viết và Nói được ghi riêng.'}
        </div>
      ) : null}

      {!onlyG(h) && !isQuickMock && !isDevil && h.mockId !== 'short' ? (
        <div className="ladder">
          {LV.map((l) => (
            <span key={l} className={l === r ? 'sel' : ''}>
              {l}
            </span>
          ))}
        </div>
      ) : null}

      {(['g', 'v', 'r', 'l', 'w', 's'] as SkillCode[])
        .filter((k) => h.sc[k] != null || run.pend.includes(k))
        .map((k) => {
          const v = h.sc[k];
          const m = run.sum[k];
          const isCore = k === 'g' || k === 'v';
          return (
            <div className="card row" style={{ flexWrap: 'wrap' }} key={k}>
              <div className="grow">
                <b>{SKILL_NAMES[k]}</b>
                {(!simpleScore || !m) && <div className="m">
                  {m ? `Đúng ${m[0]}/${m[1]}` : v == null ? 'Chờ nhập điểm AI' : 'AI chấm'}
                </div>}
              </div>
              <div>
                {simpleScore && m ? (
                  <>
                    <b style={{ fontSize: 22 }}>{m[0]}</b>
                    <span className="m">/{m[1]}</span>
                  </>
                ) : (
                  <>
                    <b style={{ fontSize: 22 }}>{v ?? '–'}</b>
                    <span className="m">/50</span>
                  </>
                )}
              </div>
              {isDevil ? null : isCore && v != null ? (
                <span className="lv core">Core</span>
              ) : !isCore && !isQuickMock ? (
                <span className="lv">{v == null ? 'Chờ' : lvl(k, v)}</span>
              ) : null}
              {!isDevil && k === lastCoreSkill ? (
                <p className="m core-score-note">
                  Core (Ngữ pháp + Từ vựng) không có bậc CEFR riêng. Theo quy chế Aptis, điểm Core có thể
                  được xét thêm khi một kỹ năng sát ngưỡng lên bậc. Ứng dụng hiện ghi điểm Core riêng,
                  chưa áp dụng cách xét sát ngưỡng này.
                </p>
              ) : null}
              {v == null && (k === 'w' || k === 's') ? (
                <label className="row" style={{ width: '100%', marginTop: 8 }}>
                  <b className="grow m">Nhập điểm AI ước tính (0–50)</b>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={50}
                    style={{ width: 92 }}
                    placeholder="0–50"
                    value={draftScore[k] ?? ''}
                    onChange={(e) => setDraftScore((p) => ({ ...p, [k]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn alt"
                    style={{ width: 'auto', padding: '0.5rem 0.9rem' }}
                    disabled={draftScore[k] === undefined || draftScore[k] === ''}
                    onClick={() => {
                      const n = Math.min(50, Math.max(0, Math.round(Number(draftScore[k]))));
                      onUpdateScore(k, n);
                    }}
                  >
                    Lưu
                  </button>
                </label>
              ) : null}
            </div>
          );
        })}

      {wrongItems.length ? (
        reviewIdx === null ? (
          <button type="button" className="btn alt" onClick={() => setReviewIdx(0)}>
            Xem lại {wrongItems.length} mục còn sai
          </button>
        ) : (
          <div className="card">
            <div className="row" style={{ marginBottom: 10 }}>
              <b className="grow">
                Mục sai {reviewIdx + 1}/{wrongItems.length}
              </b>
              <button type="button" aria-label="Đóng" onClick={() => setReviewIdx(null)}>
                ✕
              </button>
            </div>
            {wrongItems.length > 5 && <label className="row wrong-nav"><span className="grow">Đến mục sai</span><select aria-label="Chọn mục sai" value={reviewIdx} onChange={e => setReviewIdx(Number(e.target.value))}>{wrongItems.map((it, idx) => <option key={it.d.id} value={idx}>{idx + 1}</option>)}</select></label>}
            <QuestionBody
              key={wrongItems[reviewIdx].d.id}
              it={wrongItems[reviewIdx]}
              rev={true}
              mock={false}
              playerKey={`rev_${reviewIdx}_${wrongItems[reviewIdx].d.id}`}
              onAnswer={() => {}}
            />
            <div className="seg" style={{ marginTop: 12 }}>
              <button
                type="button"
                disabled={reviewIdx === 0}
                onClick={() => setReviewIdx((i) => Math.max(0, (i || 0) - 1))}
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={reviewIdx === wrongItems.length - 1}
                onClick={() => setReviewIdx((i) => Math.min(wrongItems.length - 1, (i || 0) + 1))}
              >
                Câu tiếp →
              </button>
            </div>
          </div>
        )
      ) : gradable.length ? (
        <div className="card m">Không có câu sai nào trong phần đã chấm tự động 🎉</div>
      ) : null}

      {speakingTasks.length && h.sc.s != null ? (
        <>
          <h2>Gợi ý câu trả lời — Nói</h2>
          {speakingTasks.map((it, i) => {
            const ws = it.d as WritingSpeakingTask;
            return (
              <div className="card" key={i}>
                <span className="tag" style={{ marginBottom: 6, display: 'inline-block' }}>
                  Đề {ws.n} · {PART_META[it.t].n}
                </span>
                {ws.x.map((line, idx) => (
                  <p key={idx} style={{ marginTop: 4 }}>
                    {line}
                  </p>
                ))}
                <SpeakingHints lines={ws.x} />
              </div>
            );
          })}
        </>
      ) : null}

      {prev.length && !isDevil ? (
        <>
          <h2>Những lần trước</h2>
          {prev.map((item, idx) => {
            const [correct, count] = autoScore(item);
            const pt = isQuickMock ? { v: correct, max: count } : total(item);
            return (
              <button
                type="button"
                className="card"
                key={idx}
                onClick={() => onOpenHistory(item)}
              >
                <span className="grow">
                  {item.at || item.d}
                  <div className="m">
                    {Object.entries(item.sc)
                      .map(([k, v]) => `${SKILL_NAMES[k as SkillCode]} ${v}`)
                      .join(' · ')}
                  </div>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <b style={{ fontSize: 22 }}>{pt.v ?? '–'}</b>
                  <span className="m">/{pt.max}</span>
                </span>
              </button>
            );
          })}
        </>
      ) : null}

      <br />
      <button type="button" className="btn" onClick={onGoResults}>
        {isDevil ? 'Quay lại Lộ trình ma quỷ' : 'Xem CEFR Level'}
      </button>
    </>
  );
};
