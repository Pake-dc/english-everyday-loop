import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { alignWordsToLines, audioCtrl, estimateSecs, fetchWords, getLines, getLinesVi, mmss, type WordMark } from '../audio';
import { norm, PART_META, loadSpeakingHints, loadWritingHints } from '../data';
import { fields } from '../scoring';
import { Icon } from './Navigation';
import type {
  GrammarItem,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ListeningP4Item,
  ReadingP1Item,
  ReadingP2Item,
  ReadingP3Item,
  ReadingP4Item,
  RunItem,
  SpeakingTopicItem,
  VocabItem,
  WritingClubP1Item,
  WritingClubP2Item,
  WritingClubP3Item,
  WritingClubP4Item,
  WritingSpeakingTask,
} from '../types';
import {
  WritingClubP1Practice,
  WritingClubP2Practice,
  WritingClubP3Practice,
  WritingClubP4Practice,
} from './WritingClubPractice';

const ReadingAudio: React.FC<{ src?: string }> = ({ src }) => {
  if (!src) return null;
  return <div className="card"><p className="m">Nghe bài đọc tiếng Anh</p><audio controls preload="none" src={`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${src}`} style={{ width: '100%' }} /></div>;
};

/** Nút "Gợi ý câu trả lời" cho đề Nói thật (s1-s4) — chỉ hiện sau khi đã nhập điểm AI,
 * để người luyện tự trả lời trước, tránh nhìn thấy gợi ý rồi học thuộc. Ở "Thi thử" không
 * hiện ngay lúc làm bài nữa — chuyển hẳn sang màn "Kết quả" (xem ResultView). */
export const SpeakingHints: React.FC<{ lines: string[] }> = ({ lines }) => {
  const [show, setShow] = useState(false);
  const [hints, setHints] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (show && !hints) {
      loadSpeakingHints()
        .then(setHints)
        .catch(() => setHints({}));
    }
  }, [show, hints]);

  const matched = hints
    ? lines
        .map((l) => ({ l, h: hints[norm(l)] }))
        .filter((x): x is { l: string; h: string } => Boolean(x.h))
    : [];

  return (
    <>
      <button
        type="button"
        className="btn alt"
        style={{ marginTop: 8 }}
        onClick={() => setShow((v) => !v)}
      >
        {show ? 'Ẩn gợi ý câu trả lời' : '💡 Gợi ý câu trả lời'}
      </button>
      {show ? (
        hints === null ? (
          <div className="m">Đang tải…</div>
        ) : matched.length ? (
          matched.map((m, i) => (
            <div className="why col" key={i} style={{ marginTop: 6 }}>
              <b>{m.l}</b>
              <div>{m.h}</div>
            </div>
          ))
        ) : (
          <div className="m">Chưa có gợi ý cho câu này.</div>
        )
      ) : null}
    </>
  );
};

/** Nút "Gợi ý câu trả lời" cho đề Viết thật (w1-w4) — luôn hiện khi luyện tập (giống Thư viện
 * Club), không cần nhập điểm trước. Ở "Thi thử" không hiện, giữ đề sạch để gửi ảnh chấm AI. */
const WritingHints: React.FC<{ lines: string[] }> = ({ lines }) => {
  const [show, setShow] = useState(false);
  const [hints, setHints] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (show && !hints) {
      loadWritingHints()
        .then(setHints)
        .catch(() => setHints({}));
    }
  }, [show, hints]);

  const matched = hints
    ? lines
        .map((l) => ({ l, h: hints[norm(l)] }))
        .filter((x): x is { l: string; h: string } => Boolean(x.h))
    : [];

  return (
    <>
      <button
        type="button"
        className="btn alt"
        style={{ marginTop: 8 }}
        onClick={() => setShow((v) => !v)}
      >
        {show ? 'Ẩn gợi ý câu trả lời' : '💡 Gợi ý câu trả lời'}
      </button>
      {show ? (
        hints === null ? (
          <div className="m">Đang tải…</div>
        ) : matched.length ? (
          matched.map((m, i) => (
            <div className="why col" key={i} style={{ marginTop: 6 }}>
              <b>{m.l}</b>
              <div>{m.h}</div>
            </div>
          ))
        ) : (
          <div className="m">Chưa có gợi ý cho câu này.</div>
        )
      ) : null}
    </>
  );
};

const AudioPlayer: React.FC<{
  playerKey: string;
  it: RunItem;
  rev: boolean;
  mock: boolean;
  onPlayCount?: () => void;
  onAudioFlip?: (flipped: boolean) => void;
}> = ({ playerKey, it, rev, mock, onPlayCount, onAudioFlip }) => {
  const p3 = it.t === 'l3' ? it.d as ListeningP3Item : undefined;
  const flipped = Boolean(p3?.audioFlip && it.audioFlipped);
  const data = useMemo(() => {
    if (!p3 || !flipped) return it.d;
    return {
      ...p3, audio: p3.audioFlip,
      d: p3.d.map(([who, text]) => [who === 'M' ? 'W' : 'M', text]),
    } satisfies ListeningP3Item;
  }, [it.d, p3, flipped]);
  const est = estimateSecs(it.t, data);
  const audioPath = (data as { audio?: string }).audio;
  const hasRealAudio = Boolean(audioPath);
  const hasAudio = hasRealAudio || est > 0;
  const allowTranscript = !mock || rev;
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(est);
  const [err, setErr] = useState('');
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showVi, setShowVi] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const rate = slow ? 0.75 : 1;
  const [displayRate, setDisplayRate] = useState(1);
  const [actualSlow, setActualSlow] = useState(false);
  const linesVi = useMemo(() => getLinesVi(it.t, data), [it.t, data]);
  const lines = useMemo(() => getLines(it.t, data).flatMap(([, speaker, text], entryIdx) => {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const viSentences = (linesVi[entryIdx] || '').split(/(?<=[.!?])\s+/);
    // Chỉ ghép câu Việt song song khi số câu khớp đúng từng dòng Anh — tránh ghép sai dòng.
    const viMatches = viSentences.length === sentences.length;
    return sentences
      .map((sentence, index) => ({
        speaker: index === 0 ? speaker : '',
        text: sentence.trim(),
        textVi: viMatches ? (viSentences[index] || '').trim() : '',
      }))
      .filter((line) => line.text);
  }), [it.t, data, linesVi]);
  const [marks, setMarks] = useState<WordMark[] | null>(null);
  const itemId = audioPath?.split('/').pop()?.replace(/\.m4a$/, '') || data.id;
  useEffect(() => {
    setMarks(null);
    if (!hasRealAudio) return;
    let active = true;
    // Bài "Chậm" dùng audio+mốc từ riêng (tools/gen_audio.py, hậu tố _slow); nếu bài đó
    // chưa có bản chậm riêng, fetchWords trả null và transcript tự rơi về ước lượng theo câu.
    fetchWords(actualSlow ? `${itemId}_slow` : itemId).then((m) => { if (active) setMarks(m); });
    return () => { active = false; };
  }, [itemId, hasRealAudio, actualSlow]);
  const lineSpans = useMemo(
    () => (marks ? alignWordsToLines(it.t, lines, marks) : null),
    [marks, lines, it.t]
  );
  // Mốc thật theo từng từ (gen_audio.py) khi có; nếu chưa có thì ước lượng theo lượng lời thoại.
  const weights = useMemo(() => lines.map((line) => Math.max(1, line.text.split(/\s+/).length) +
    (it.t === 'l2' && line.speaker ? 2 : 0)), [lines, it.t]);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let elapsedWeight = 0;
  const estLine = playing && dur > 0 ? weights.findIndex((weight) => {
    elapsedWeight += weight;
    return pos / dur * totalWeight < elapsedWeight;
  }) : -1;
  let activeLine = estLine;
  const activeMark = playing && marks ? marks.reduce<WordMark | null>(
    (acc, m) => (m.o <= pos ? m : acc), null
  ) : null;
  if (playing && lineSpans) {
    activeLine = activeMark ? lineSpans.findIndex((aligned) => aligned.marks.includes(activeMark)) : -1;
  }

  useEffect(() => () => {
    if (audioCtrl.activeKey === playerKey) audioCtrl.stop();
  }, [playerKey]);
  useEffect(() => {
    const container = transcriptRef.current;
    const active = container?.querySelector<HTMLElement>('.transcript-line.active');
    if (container && active) {
      container.scrollTop = active.offsetTop - container.clientHeight / 3;
    }
  }, [activeLine, showTranscript]);

  const reset = () => {
    setPlaying(false);
    setPos(0);
  };
  const chooseSpeed = (next: boolean) => {
    if (slow === next) return;
    if (audioCtrl.activeKey === playerKey) audioCtrl.stop();
    reset();
    setSlow(next);
    setActualSlow(next && hasRealAudio);
    setDur(est);
    setDisplayRate(next && !hasRealAudio ? 0.75 : 1);
  };
  const out = !rev && mock && ((it.plays || 0) >= 2 || !onPlayCount);
  const firstMan = Boolean(p3 && (p3.d[0]?.[0] === 'M') !== flipped);
  const chooseFirst = (manFirst: boolean) => {
    if (!p3 || !onAudioFlip || firstMan === manFirst || out) return;
    if (audioCtrl.activeKey === playerKey) audioCtrl.stop();
    reset();
    setErr('');
    setMarks(null);
    setDur(est);
    setActualSlow(slow && hasRealAudio);
    setDisplayRate(1);
    onAudioFlip((p3.d[0][0] === 'M') !== manFirst);
  };
  const handlePlay = () => {
    if (audioCtrl.activeKey === playerKey) {
      audioCtrl.stop(reset);
      return;
    }
    if (out) return;
    if (mock && !rev) onPlayCount?.();
    setPlaying(true);
    setErr('');
    audioCtrl.play(
      playerKey, it.t, data,
      (sec, totalDur, playbackRate, usingSlowFile) => { setPos(sec); setDur(totalDur || est || 1); setDisplayRate(playbackRate); setActualSlow(usingSlowFile); },
      reset,
      (msg) => { reset(); setErr(msg); },
      rate,
      slow
    );
  };

  return (
    <>
      {allowTranscript && hasAudio ? (
        <div className="seg audio-speed" aria-label="Tốc độ đọc">
          <button type="button" className={!slow ? 'sel' : ''} aria-pressed={!slow} onClick={() => chooseSpeed(false)}>Bình thường</button>
          <button type="button" className={slow ? 'sel' : ''} aria-pressed={slow} onClick={() => chooseSpeed(true)}>Chậm · rõ hơn</button>
        </div>
      ) : null}
      {p3?.audioFlip ? (
        <div className="seg" role="group" aria-label="Người nói trước">
          <button type="button" className={firstMan ? 'sel' : ''} aria-pressed={firstMan}
            disabled={!onAudioFlip || rev || out} onClick={() => chooseFirst(true)}>Man first</button>
          <button type="button" className={!firstMan ? 'sel' : ''} aria-pressed={!firstMan}
            disabled={!onAudioFlip || rev || out} onClick={() => chooseFirst(false)}>Woman first</button>
        </div>
      ) : null}
      <div className="card pl">
        <button type="button" className="play" disabled={!hasAudio || (out && !playing)} onClick={handlePlay}>
          <Icon name={playing ? 'stop' : 'play'} size={16} /> {playing ? 'Dừng' : 'Nghe'}
        </button>
        <div className="track">
          <span className="now">{mmss(pos / displayRate)}</span>
          <input type="range" value={pos} max={dur || 1} readOnly disabled aria-label="Tiến độ nghe" />
          <span>{mmss(dur / displayRate)}</span>
        </div>
        <div className="m">
          {err || (!hasAudio ? 'Chưa có file nghe' : mock && !rev
            ? `Còn ${Math.max(0, 2 - (it.plays || 0))} lượt nghe`
            : hasRealAudio ? (p3 ? 'Audio tổng hợp' : 'Audio chuẩn') : 'Giọng đọc máy (tạm thời)')}
        </div>
      </div>
      {allowTranscript ? (
        <>
          <div className="transcript-toggle-row">
            <button type="button" className="btn alt transcript-toggle" aria-expanded={showTranscript}
              onClick={() => setShowTranscript((value) => !value)}>
              {showTranscript ? 'Ẩn Transcript' : 'Transcript'}
            </button>
            {showTranscript && lines.some((l) => l.textVi) ? (
              <button type="button" className={`btn alt transcript-toggle ${showVi ? 'sel' : ''}`}
                aria-pressed={showVi} onClick={() => setShowVi((value) => !value)}>
                Dịch
              </button>
            ) : null}
          </div>
          {showTranscript ? (
            <div className="card transcript-lines" ref={transcriptRef}>
              <p className="m">{lineSpans ? 'Tô sáng theo từng từ khi đang phát.' : 'Tô sáng theo tiến độ âm thanh (ước tính theo câu).'}</p>
              {lines.length ? lines.map((line, index) => {
                const aligned = lineSpans?.[index];
                return (
                  <div key={index} className={`transcript-line ${index === activeLine ? 'active' : ''}`}>
                    <p>
                      {line.speaker ? <b>{line.speaker}: </b> : null}
                      {aligned
                        ? aligned.tokens.map((tok, wi) => (
                          <span key={wi} className={aligned.marks[wi] && aligned.marks[wi] === activeMark ? 'word active' : 'word'}>
                            {tok}{' '}
                          </span>
                        ))
                        : line.text}
                    </p>
                    {showVi && line.textVi ? <p className="transcript-line-vi">{line.textVi}</p> : null}
                  </div>
                );
              }) : <p className="m">Chưa có transcript cho câu này.</p>}
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
};

const SpeakingTimer: React.FC<{ prep: number; speak: number }> = ({ prep, speak }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    return () => {};
  }, [prep, speak]);

  useEffect(() => {
    let id: number | null = null;
    if (!text) return;
    if (text === 'Hết giờ') return;
    const n = Number(text);
    if (Number.isNaN(n)) return;
    id = window.setTimeout(() => {
      const next = n - 1;
      setText(next > 0 ? String(next) : 'Hết giờ');
    }, 1000);
    return () => {
      if (id !== null) window.clearTimeout(id);
    };
  }, [text]);

  return (
    <div className="card">
      <b>Luyện nhịp nói</b>
      <div className="m">
        {prep ? 'Chuẩn bị 60 giây, nói 2 phút' : `${speak} giây cho mỗi câu`}
      </div>
      <div className="seg">
        {prep ? (
          <button type="button" onClick={() => setText(String(prep))}>
            Chuẩn bị {prep}s
          </button>
        ) : null}
        <button type="button" onClick={() => setText(String(speak))}>
          Nói {speak}s
        </button>
      </div>
      <div
        style={{ fontSize: 34, fontWeight: 800, textAlign: 'center', minHeight: text ? 46 : 0 }}
        aria-live="polite"
      >
        {text}
      </div>
    </div>
  );
};

const SpeakingTopicPractice: React.FC<{ data: SpeakingTopicItem }> = ({ data }) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [autoRead, setAutoRead] = useState(false);
  const [sampleLevel, setSampleLevel] = useState<'b1' | 'b2'>('b2');
  const [playError, setPlayError] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const heard = useRef(new Set<number>());
  const question = data.q[questionIndex];

  useEffect(() => () => audioRef.current?.pause(), []);

  const playQuestion = (index: number) => {
    const audio = audioRef.current;
    if (!data.q[index]?.audio || !audio) return;
    setPlayError('');
    audio.play().then(
      () => heard.current.add(index),
      () => setPlayError('Trình duyệt không tự phát âm thanh. Hãy bấm nút nghe bên dưới.')
    );
  };

  useLayoutEffect(() => {
    if (autoRead && !heard.current.has(questionIndex)) playQuestion(questionIndex);
  }, [autoRead, questionIndex]);

  const selectQuestion = (index: number) => {
    if (index === questionIndex) return;
    audioRef.current?.pause();
    setQuestionIndex(index);
    setSampleLevel('b2');
    setPlayError('');
  };

  return (
    <>
      <div className="card">
        <span className="tag">Bài {data.n}</span>
        <b style={{ display: 'block', marginTop: 6 }}>{data.topic}</b>
        {data.img.map((src, idx) => (
          <img key={idx} className="pic" src={`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${src}`} alt={data.topic} />
        ))}
      </div>
      <div className="seg" role="group" aria-label="Chọn câu nói">
        {data.q.map((_, index) => (
          <button
            key={index}
            type="button"
            className={index === questionIndex ? 'sel' : ''}
            aria-pressed={index === questionIndex}
            onClick={() => selectQuestion(index)}
          >
            Câu {index + 1}
          </button>
        ))}
      </div>
      <div className="card">
        <b className="q">Câu {questionIndex + 1}/{data.q.length}: {question.q}</b>
        {question.audio ? (
          <>
            <audio
              ref={audioRef}
              controls
              src={`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${question.audio}`}
              style={{ width: '100%', marginTop: 8 }}
              onPlay={() => heard.current.add(questionIndex)}
            />
            <label className="row auto-read-toggle" style={{ marginTop: 10 }}>
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(event) => {
                  const enabled = event.target.checked;
                  setAutoRead(enabled);
                  if (!enabled) audioRef.current?.pause();
                }}
              />
              Tự đọc câu hỏi khi chuyển câu
            </label>
            {playError ? <p className="m" role="status">{playError}</p> : null}
          </>
        ) : null}
        <p className="m" style={{ marginTop: 8 }}>
          Gợi ý mở đầu: {question.starter}
        </p>
        <details>
          <summary>Câu trả lời mẫu</summary>
          {question.sampleB1 ? (
            <div className="seg" role="group" aria-label="Cấp độ câu trả lời mẫu">
              <button
                type="button"
                className={sampleLevel === 'b1' ? 'sel' : ''}
                aria-pressed={sampleLevel === 'b1'}
                onClick={() => setSampleLevel('b1')}
              >
                Bản B1
              </button>
              <button
                type="button"
                className={sampleLevel === 'b2' ? 'sel' : ''}
                aria-pressed={sampleLevel === 'b2'}
                onClick={() => setSampleLevel('b2')}
              >
                Bản B2 trở lên
              </button>
            </div>
          ) : null}
          <p>{sampleLevel === 'b1' && question.sampleB1 ? question.sampleB1 : question.sample}</p>
        </details>
      </div>
      <SpeakingTimer prep={0} speak={45} />
      <div className="why">
        Luyện nói theo câu hỏi, ghi âm bằng điện thoại nếu muốn nghe lại, so với câu trả lời
        mẫu để tự chấm.
      </div>
    </>
  );
};

const AiSendHelp: React.FC = () => {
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
            Nội dung chữ vàng trong khung đã là lời nhắc sẵn cho AI, nên không cần nhập gì thêm —
            chỉ gửi ảnh và đợi AI trả về điểm theo dạng "Điểm: XX/50", rồi nhập số đó vào ô bên
            dưới.
          </p>
        </div>
      ) : null}
    </div>
  );
};

const ScoreInput: React.FC<{
  rev: boolean;
  value: number | string | undefined;
  onAnswer: (key: string, val: number | string | undefined) => void;
}> = ({ rev, value, onAnswer }) => (
  <label className="row" style={{ marginTop: 10 }}>
    <b className="grow">Nhập điểm AI chấm (0–50)<span className="m" style={{ display: 'block' }}>Điểm ước tính để ôn tập, không phải điểm Aptis chính thức.</span></b>
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={50}
      disabled={rev}
      style={{ width: 88 }}
      placeholder="0–50"
      value={typeof value === 'number' ? value : ''}
      onChange={(e) => {
        if (e.target.value === '') {
          onAnswer('score', undefined);
          return;
        }
        const v = Math.min(50, Math.max(0, Math.round(Number(e.target.value))));
        onAnswer('score', v);
      }}
    />
  </label>
);

type R2DragMeta = { kind: 'pool' | 'slot'; v: number; from?: number };

/** Đọc Part 2: kéo thả thật (Pointer Events + listener gắn trên window khi đang kéo, không
 * dùng setPointerCapture vì một số thiết bị/trình duyệt từ chối bắt con trỏ ở phần tử không
 * phải input gốc — và không dùng HTML5 Drag API vì không chạy tốt trên cảm ứng điện thoại).
 * Kéo 1 câu trong pool thả vào ô bất kỳ, hoặc kéo 2 ô đã xếp đổi chỗ cho nhau để dễ sửa khi
 * lỡ xếp sai. Chạm nhẹ (không di chuyển) vẫn hoạt động như cũ: chạm câu trong pool để xếp vào
 * ô trống kế tiếp, chạm ô đã xếp để gỡ ra. */
const R2Board: React.FC<{
  d: ReadingP2Item;
  placed: (number | undefined)[];
  pool: number[];
  rev: boolean;
  effRev: boolean;
  onPlaceR2?: (origIdx: number) => void;
  onRemoveR2?: (pos: number) => void;
  onPlaceAtR2?: (slot: number, origIdx: number) => void;
  onSwapR2?: (a: number, b: number) => void;
}> = ({ d, placed, pool, rev, effRev, onPlaceR2, onRemoveR2, onPlaceAtR2, onSwapR2 }) => {
  const [dragMeta, setDragMeta] = useState<R2DragMeta | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [overSlot, setOverSlot] = useState<number | null>(null);
  const [overPool, setOverPool] = useState(false);
  const movedRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0 });
  const dragMetaRef = useRef<R2DragMeta | null>(null);
  dragMetaRef.current = dragMeta;

  const beginDrag = (e: React.PointerEvent, kind: 'pool' | 'slot', v: number, from?: number) => {
    if (effRev) return;
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    setPos({ x: e.clientX, y: e.clientY });
    setDragMeta({ kind, v, from });
  };

  useEffect(() => {
    if (!dragMeta) return;
    const hitTest = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      const slotEl = el?.closest('[data-r2-slot]') as HTMLElement | null;
      const poolEl = el?.closest('[data-r2-pool]') as HTMLElement | null;
      return { slotEl, poolEl };
    };
    const onMove = (e: PointerEvent) => {
      if (!movedRef.current) {
        const dx = e.clientX - startRef.current.x;
        const dy = e.clientY - startRef.current.y;
        if (Math.hypot(dx, dy) > 6) movedRef.current = true;
      }
      setPos({ x: e.clientX, y: e.clientY });
      if (!movedRef.current) return;
      const { slotEl, poolEl } = hitTest(e.clientX, e.clientY);
      setOverSlot(slotEl ? Number(slotEl.dataset.r2Slot) : null);
      setOverPool(Boolean(poolEl) && !slotEl);
    };
    const onUp = (e: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (meta) {
        if (!movedRef.current) {
          if (meta.kind === 'pool') onPlaceR2?.(meta.v);
          else if (meta.from !== undefined) onRemoveR2?.(meta.from);
        } else {
          const { slotEl, poolEl } = hitTest(e.clientX, e.clientY);
          if (slotEl) {
            const slot = Number(slotEl.dataset.r2Slot);
            if (meta.kind === 'pool') onPlaceAtR2?.(slot, meta.v);
            else if (meta.from !== undefined && meta.from !== slot) onSwapR2?.(meta.from, slot);
          } else if (poolEl && meta.kind === 'slot' && meta.from !== undefined) {
            onRemoveR2?.(meta.from);
          }
        }
      }
      setDragMeta(null);
      setOverSlot(null);
      setOverPool(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragMeta?.kind, dragMeta?.v, dragMeta?.from]);

  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const v = placed[i];
        if (v == null) {
          return (
            <div
              className={`card ord empty ${!effRev && overSlot === i ? 'over' : ''}`}
              key={i}
              data-r2-slot={i}
            >
              <span className="n">{i + 1}</span>
              <span className="grow m">{effRev ? 'Chưa xếp câu' : 'Chạm hoặc kéo câu bên dưới vào đây'}</span>
            </div>
          );
        }
        const cls = rev ? (v === i ? 'ok' : 'no') : !effRev && overSlot === i ? 'over' : '';
        const content = (
          <>
            <span className="n">{i + 1}</span>
            <span className="grow">{d.s[v]}</span>
            {rev ? (
              <span className="st">{v === i ? '✓' : '✕'}</span>
            ) : effRev ? null : (
              <span className="handle">⠿</span>
            )}
          </>
        );
        if (effRev) {
          return (
            <div className={`card ord ${cls}`} key={i}>
              {content}
            </div>
          );
        }
        return (
          <div
            className={`card ord ${cls} ${dragMeta?.kind === 'slot' && dragMeta.from === i ? 'dragging' : ''}`}
            key={i}
            data-r2-slot={i}
            onPointerDown={(e) => beginDrag(e, 'slot', v, i)}
            style={{ touchAction: 'none' }}
          >
            {content}
          </div>
        );
      })}
      {!effRev && pool.length ? (
        <div className={`card ${overPool ? 'over' : ''}`} data-r2-pool>
          <p className="m" style={{ marginBottom: 8 }}>
            Chạm hoặc kéo câu đúng thứ tự để xếp vào ô trống bên trên:
          </p>
          <div className="r2pool">
            {pool.map((v) => (
              <div
                key={v}
                className={`r2chip ${dragMeta?.kind === 'pool' && dragMeta.v === v ? 'dragging' : ''}`}
                onPointerDown={(e) => beginDrag(e, 'pool', v)}
                style={{ touchAction: 'none' }}
              >
                <span className="handle">⠿</span>
                {d.s[v]}
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {dragMeta && movedRef.current ? (
        <div className="r2ghost" style={{ left: pos.x, top: pos.y }}>
          {d.s[dragMeta.v]}
        </div>
      ) : null}
    </>
  );
};

export const QuestionBody: React.FC<{
  it: RunItem;
  rev: boolean;
  mock: boolean;
  playerKey: string;
  onAnswer: (key: string, val: number | string | undefined) => void;
  onPlaceR2?: (origIdx: number) => void;
  onRemoveR2?: (pos: number) => void;
  /** r2: kéo 1 câu còn trong pool thả thẳng vào đúng ô (không cần ô trước đó phải trống). */
  onPlaceAtR2?: (slot: number, origIdx: number) => void;
  /** r2: kéo 1 ô đã xếp thả lên ô khác — đổi chỗ 2 câu cho nhau để dễ sửa khi lỡ xếp sai. */
  onSwapR2?: (a: number, b: number) => void;
  onPlayCount?: () => void;
  onAudioFlip?: (flipped: boolean) => void;
  /** Chỉ xem lại câu đã làm (quay lại từ "Câu trước" sau khi đã bấm Tiếp theo) —
   * khoá mọi thao tác chỉnh sửa như rev, nhưng KHÔNG hiện đáp án đúng/giải thích
   * (khác với rev thật, vốn dùng khi đã "Kiểm tra đáp án"/nộp bài). */
  locked?: boolean;
  topicTitle?: string;
}> = ({
  it,
  rev,
  mock,
  playerKey,
  onAnswer,
  onPlaceR2,
  onRemoveR2,
  onPlaceAtR2,
  onSwapR2,
  onPlayCount,
  onAudioFlip,
  locked,
  topicTitle,
}) => {
  const t = it.t;
  const effRev = rev || Boolean(locked);

  if (t === 'g' || t === 'l1') {
    const d = it.d as GrammarItem | ListeningP1Item;
    const ord = it.ord && it.ord.length === d.o.length ? it.ord : d.o.map((_, idx) => idx);
    return (
      <>
        {topicTitle ? <h2>{topicTitle}</h2> : null}
        <div className="card">
          <b className="q">{d.q}</b>
        </div>
        {t === 'l1' && (
          <AudioPlayer
          key={playerKey}
            playerKey={playerKey}
            it={it}
            rev={rev}
            mock={mock}
            onPlayCount={onPlayCount}
          />
        )}
        {ord.map((origIdx, pos) => {
          const cls = rev
            ? origIdx === d.a
              ? 'ok'
              : it.a[0] === origIdx
                ? 'no'
                : ''
            : it.a[0] === origIdx
              ? 'sel'
              : '';
          return (
            <button
              key={origIdx}
              type="button"
              className={`opt ${cls}`}
              disabled={effRev}
              onClick={() => onAnswer('0', origIdx)}
            >
              <span className="ltr">{'ABCD'[pos]}</span>
              <span className="tx">{d.o[origIdx]}</span>
              {cls === 'ok' ? <span className="st">✓</span> : cls === 'no' ? <span className="st">✕</span> : null}
            </button>
          );
        })}
        {rev && 'e' in d && d.e ? (
          <div className="why col">
            {d.e.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
          </div>
        ) : null}
      </>
    );
  }

  if (t === 'r1') {
    const d = it.d as ReadingP1Item;
    return (
      <>
        {topicTitle ? <h2>{topicTitle}</h2> : null}
        {rev ? <ReadingAudio src={d.audio} /> : null}
        {d.i.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={effRev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {q.o.map((optLabel, j) => (
                  <option key={j} value={j}>
                    {optLabel}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{q.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'r2') {
    const d = it.d as ReadingP2Item;
    // Cùng lý do với App.tsx: phải kiểm tra đúng 5 phần tử, không chỉ dựa vào truthy, vì
    // mảng rỗng [] vẫn "có" với `||` và sẽ làm khu kéo thả trống hẳn nếu ord từng bị hỏng.
    const poolOrd = it.ord?.length === 5 ? it.ord : [0, 1, 2, 3, 4];
    // Tương thích dữ liệu lịch sử cũ (chưa có placed): coi ord lúc đó là đã xếp đủ 5 vị trí.
    const placed = it.placed ?? (rev ? poolOrd : []);
    const pool = poolOrd.filter((v) => !placed.includes(v));
    return (
      <>
        <h2 style={{ marginTop: 4 }}>{topicTitle || d.t}</h2>
        {d.prov ? (
          <span className="tag h" style={{ marginBottom: 10, display: 'inline-block' }}>
            ⚠ Đáp án tạm, cần kiểm tra
          </span>
        ) : null}
        <div className="card fixed">{d.f}</div>
        <R2Board
          d={d}
          placed={placed}
          pool={pool}
          rev={rev}
          effRev={effRev}
          onPlaceR2={onPlaceR2}
          onRemoveR2={onRemoveR2}
          onPlaceAtR2={onPlaceAtR2}
          onSwapR2={onSwapR2}
        />
        {rev ? (
          <div className="why col">
            <ReadingAudio src={d.audio} />
            <div>
              <b>Thứ tự đúng</b>
              <ol style={{ paddingLeft: 18, marginTop: 4 }}>
                {d.s.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              {d.e}
              {d.vi ? (
                <>
                  <br />
                  <br />
                  {d.vi}
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </>
    );
  }

  if (t === 'r3') {
    const d = it.d as ReadingP3Item;
    const labels = ['Person A', 'Person B', 'Person C', 'Person D'];
    return (
      <>
        <h2>{topicTitle || d.t.replace(/^\d+ \| /, '')}</h2>
        {rev ? <ReadingAudio src={d.audio} /> : null}
        {d.p.map((p, i) => (
          <div className="card" key={i}>
            <b>Person {'ABCD'[i]}</b>
            <p>{p}</p>
            {rev && d.p_vi?.[i] ? <details className="why"><summary>Bản dịch</summary><p>{d.p_vi[i]}</p></details> : null}
          </div>
        ))}
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={effRev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {labels.map((lab, j) => (
                  <option key={j} value={j}>
                    {lab}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{labels[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'r4') {
    const d = it.d as ReadingP4Item;
    return (
      <>
        <h2>{topicTitle || d.title}</h2>
        <div className="card m">{d.instr}</div>
        {rev ? <ReadingAudio src={d.audio} /> : null}
        {d.p.map((p, i) => {
          const val = it.a[i];
          const cls = rev ? (val === d.a[i] ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                <b>Đoạn {i + 1}.</b> {p}
              </p>
              <select
                className={cls}
                disabled={effRev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn tiêu đề…</option>
                {d.headings.map((h, j) => (
                  <option key={j} value={j}>
                    {'ABCDEFGH'[j]}. {h}
                  </option>
                ))}
              </select>
              {rev && val !== d.a[i] ? (
                <div className="why">
                  Đáp án: <b>
                    {'ABCDEFGH'[d.a[i]]}. {d.headings[d.a[i]]}
                  </b>
                </div>
              ) : null}
              {rev && d.e?.[i] ? <div className="m">{d.e[i]}</div> : null}
              {rev && d.p_vi?.[i] ? <details className="why"><summary>Bản dịch</summary><p>{d.p_vi[i]}</p></details> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'l4' || t === 'l5') {
    const d = it.d as ListeningP4Item;
    return (
      <>
        <h2 style={{ marginTop: 4 }}>{topicTitle || d.t}</h2>
        <AudioPlayer
          key={playerKey}
          playerKey={playerKey}
          it={it}
          rev={rev}
          mock={mock}
          onPlayCount={onPlayCount}
        />
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={effRev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {q.o.map((optLabel, j) => (
                  <option key={j} value={j}>
                    {optLabel}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{q.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'v1' || t === 'v2' || t === 'v3' || t === 'v4') {
    const d = it.d as VocabItem;
    return (
      <>
        <div className="card">
          <p>{d.instr}</p>
          {d.example ? (
            <p className="m">
              Example: <b>{d.example}</b>
            </p>
          ) : null}
        </div>
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          const select = (
            <select
              className={t === 'v3' ? `blank-select ${cls}` : cls}
              disabled={effRev}
              value={val === undefined ? '' : String(val)}
              onChange={(e) =>
                onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
              }
            >
              <option value="">Chọn…</option>
              {d.o.map((optLabel, j) => (
                <option key={j} value={j}>
                  {optLabel}
                </option>
              ))}
            </select>
          );
          return (
            <div className="card" key={i}>
              {t === 'v3' ? (
                <p style={{ marginBottom: 8 }}>
                  {i + 1}.{' '}
                  {q.q.split('___').map((part, pi) => (
                    <React.Fragment key={pi}>
                      {part}
                      {pi === 0 ? select : null}
                    </React.Fragment>
                  ))}
                </p>
              ) : (
                <>
                  <p style={{ marginBottom: 8 }}>
                    {i + 1}. {q.q} {t === 'v4' ? '+' : t === 'v1' ? '=' : ''}
                  </p>
                  {select}
                </>
              )}
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{d.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'l2' || t === 'l3') {
    const d = it.d as ListeningP2Item | ListeningP3Item;
    // The stored answer always identifies the original dialogue role. Swap
    // the displayed labels and option values together, so grade() and old
    // saved attempts continue using exactly the same answer indices.
    const flipped = t === 'l3' && Boolean((d as ListeningP3Item).audioFlip && it.audioFlipped);
    const labels =
      t === 'l2' ? ['Person A', 'Person B', 'Person C', 'Person D']
        : flipped ? ['Woman', 'Man', 'Both'] : ['Man', 'Woman', 'Both'];
    const optionOrder = flipped ? [1, 0, 2] : labels.map((_, i) => i);
    return (
      <>
        <h2>{topicTitle || d.t.replace(/^Topic:\s*/i, '')}</h2>
        <AudioPlayer
          key={playerKey}
          playerKey={playerKey}
          it={it}
          rev={rev}
          mock={mock}
          onPlayCount={onPlayCount}
          onAudioFlip={effRev ? undefined : onAudioFlip}
        />
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {t === 'l2' ? 'Ai: ' : ''}
                {q.q}
              </p>
              <select
                className={cls}
                disabled={effRev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {optionOrder.map((j) => (
                  <option key={j} value={j}>
                    {labels[j]}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{labels[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 's5') {
    const d = it.d as SpeakingTopicItem;
    return <SpeakingTopicPractice key={d.id} data={d} />;
  }

  const draft = { answers: it.a, onAnswer, locked: effRev };
  if (t === 'wc1') return <WritingClubP1Practice key={it.d.id} {...draft} data={it.d as WritingClubP1Item} />;
  if (t === 'wc2') return <WritingClubP2Practice key={it.d.id} {...draft} data={it.d as WritingClubP2Item} />;
  if (t === 'wc3') return <WritingClubP3Practice key={it.d.id} {...draft} data={it.d as WritingClubP3Item} />;
  if (t === 'wc4') return <WritingClubP4Practice key={it.d.id} {...draft} data={it.d as WritingClubP4Item} />;

  const ws = it.d as WritingSpeakingTask;
  const partLabel = PART_META[t].n;
  const aiHint =
    PART_META[t].k === 'w'
      ? `Bạn là giám khảo Aptis ESOL. Trong ảnh này là một đề thi Viết Aptis (${partLabel}) và bài làm của một thí sinh. Hãy đánh giá đủ các yêu cầu đề bài và số từ, mức độ phù hợp văn phong (email bạn bè thân mật, email quản lý trang trọng), độ chính xác và phạm vi ngữ pháp, độ chính xác và phạm vi từ vựng/chính tả, sự mạch lạc và liên kết ý. Chấm điểm ước tính cho phần đang làm, không phải kết quả thi chính thức; chỉ ra ngắn gọn 2-3 lỗi chính (nếu có) và chấm điểm theo thang 0–50. Trả lời cuối cùng theo đúng định dạng: "Điểm: XX/50".`
      : `Bạn là giám khảo Aptis ESOL. Trong ảnh này là một đề thi Nói Aptis (${partLabel}). Tôi sẽ trả lời bằng lời nói ngay sau khi bạn đọc đề. Hãy nghe câu trả lời của tôi, đánh giá mức độ đáp ứng câu hỏi, phạm vi và độ chính xác ngữ pháp/từ vựng, mạch lạc, phát âm dễ hiểu (âm, trọng âm, ngữ điệu) và độ trôi chảy (ngập ngừng, tốc độ, liên kết). Nếu chỉ có văn bản thì không suy đoán phát âm hay độ trôi chảy từ âm thanh chưa nghe. Chấm điểm ước tính cho phần đang làm, chỉ ra ngắn gọn 2-3 lỗi chính (nếu có) và chấm điểm theo thang 0–50. Trả lời cuối cùng theo đúng định dạng: "Điểm: XX/50".`;

  if (PART_META[t].k === 'w') {
    const flds = fields(it);
    // Tránh lặp lại câu hỏi: dòng nào trong đề đã dùng nguyên văn làm nhãn ô trả lời bên dưới
    // (Part 1, Part 3) thì không hiện lại ở đoạn đề chung nữa.
    const fieldLabels = new Set(flds.map(([label]) => label));
    const introLines = ws.x.filter((line) => !fieldLabels.has(line));
    return (
      <div className="card examcard">
        <span className="tag">
          Đề {ws.n} · {partLabel}
        </span>
        {ws.frame && !ws.img.length ? (
          <div className="frame">
            Khung hình đề viết
            <br />
            (chờ bổ sung ảnh)
          </div>
        ) : null}
        {ws.img.map((src, idx) => (
          <img key={idx} className="pic" src={`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${src}`} alt="Ảnh đề bài" />
        ))}
        {introLines.map((line, idx) => (
          <p key={idx} style={{ marginTop: 4 }}>
            {line}
          </p>
        ))}
        {flds.map(([label, hint], i) => (
          <React.Fragment key={i}>
            <p style={{ marginTop: 6, fontWeight: 600 }}>{label}</p>
            <div className="m">{hint} · viết câu trả lời trực tiếp khi chat với AI, không nhập ở đây</div>
          </React.Fragment>
        ))}
        <div className="why" style={{ marginTop: 6 }}>
          {aiHint}
        </div>
        {effRev ? null : <AiSendHelp />}
        <ScoreInput rev={effRev} value={it.a.score} onAnswer={onAnswer} />
        {!mock ? <WritingHints lines={ws.x} /> : null}
      </div>
    );
  }

  const secMap: Record<string, [number, number]> = {
    s1: [0, 30],
    s2: [0, 45],
    s3: [0, 45],
    s4: [60, 120],
  };
  const [prep, speak] = secMap[t] || [0, 45];
  return (
    <>
      <div className="card examcard">
        <span className="tag">
          Đề {ws.n} · {partLabel}
        </span>
        {ws.frame && !ws.img.length ? (
          <div className="frame">
            Khung hình đề viết
            <br />
            (chờ bổ sung ảnh)
          </div>
        ) : null}
        {ws.img.map((src, idx) => (
          <img key={idx} className="pic" src={`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${src}`} alt="Ảnh đề bài" />
        ))}
        {ws.x.map((line, idx) => (
          <p key={idx} style={{ marginTop: 4 }}>
            {line}
          </p>
        ))}
        <div className="why" style={{ marginTop: 6 }}>
          {aiHint}
        </div>
        {effRev ? null : <AiSendHelp />}
        <ScoreInput rev={effRev} value={it.a.score} onAnswer={onAnswer} />
        {/* Thi thử: gợi ý chuyển hẳn sang màn Kết quả cuối bài, không hiện ngay lúc làm. */}
        {!mock && typeof it.a.score === 'number' ? <SpeakingHints lines={ws.x} /> : null}
      </div>
      <SpeakingTimer prep={prep} speak={speak} />
    </>
  );
};
