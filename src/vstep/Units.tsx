import { useEffect, useRef, useState } from 'react';
import { DATA } from './data';
import { speakingPrompt, writingPrompt } from './grading';
import { wordCount } from './scoring';
import { loadRecording, saveRecording } from './storage';
import type { ListeningClip, Passage, Question, SpeakingTask, WritingTask } from './types';
import { clock, CopyButton, Paragraphs, Reveal } from './ui';

export function Questions({ list, start, answers, show, onPick, flags, onFlag }: {
  list: Question[]; start: number; answers: Record<string, number>; show: boolean;
  onPick?: (id: string, i: number) => void;
  flags?: Record<string, boolean>; onFlag?: (id: string) => void;
}) {
  return (
    <>
      {list.map((q, n) => (
        <section key={q.id} className="qblock" id={`q-${q.id}`} aria-labelledby={`h-${q.id}`}>
          <div className="row">
            <p className="q grow" id={`h-${q.id}`}>{start + n}. {q.q}</p>
            {onFlag && (
              <button type="button" className={`flag ${flags?.[q.id] ? 'on' : ''}`} aria-pressed={Boolean(flags?.[q.id])}
                aria-label={`Đánh dấu câu ${start + n}`} onClick={() => onFlag(q.id)}>⚑</button>
            )}
          </div>
          {q.o.map((o, i) => {
            const picked = answers[q.id] === i;
            const state = show ? (i === q.a ? 'ok' : picked ? 'no' : '') : picked ? 'sel' : '';
            return (
              <button key={i} type="button" className={`opt ${state}`} aria-pressed={picked}
                disabled={show || !onPick} onClick={() => onPick?.(q.id, i)}>
                <span className="ltr">{'ABCD'[i]}</span>
                <span className="tx" lang="en">{o}</span>
                <span className="st">{show ? (i === q.a ? '✓' : picked ? '✗' : '') : ''}</span>
              </button>
            );
          })}
          {show && (
            <div className="why"><span>
              {answers[q.id] === undefined && <b>Bạn bỏ trống câu này. </b>}
              <b>Đáp án {'ABCD'[q.a]}.</b> {q.e}
            </span></div>
          )}
        </section>
      ))}
    </>
  );
}

export function Transcript({ clip }: { clip: ListeningClip }) {
  const two = new Set(clip.script.map((l) => l[0])).size > 1;
  return (
    <Reveal label="Xem lời thoại">
      {clip.script.map(([who, text], i) => (
        <p key={i} className="para" lang="en">{two && <b>{who === 'W' ? 'Woman: ' : 'Man: '}</b>}{text}</p>
      ))}
    </Reveal>
  );
}

/** Luyện tập: nghe tự do, chỉnh tốc độ. */
export function PracticeAudio({ clip }: { clip: ListeningClip }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState(false);
  useEffect(() => { if (ref.current) ref.current.playbackRate = rate; }, [rate]);
  return (
    <div className="card">
      <audio ref={ref} controls preload="metadata" src={`${DATA}/audio/${clip.audio}`} onError={() => setError(true)}
        onPlay={(e) => { e.currentTarget.playbackRate = rate; }} />
      <div className="seg" role="group" aria-label="Tốc độ phát">
        {[0.75, 1, 1.25].map((r) => (
          <button key={r} type="button" className={rate === r ? 'sel' : ''} aria-pressed={rate === r} onClick={() => setRate(r)}>{r}×</button>
        ))}
      </div>
      {error && <p role="alert">Không tải được file nghe. Kiểm tra mạng rồi mở lại.</p>}
    </div>
  );
}

/** Thi thử: chỉ nghe một lần, không tua. Tải lại trang thì nghe tiếp từ chỗ dở. */
export function ExamAudio({ clip, played, pos, onPos, onDone }: {
  clip: ListeningClip; played: boolean; pos: number; onPos: (s: number) => void; onDone: () => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);
  const saved = useRef(pos);
  return (
    <div className="card examAudio">
      <audio ref={ref} preload="auto" src={`${DATA}/audio/${clip.audio}`}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setError(true)}
        onEnded={() => { setPlaying(false); onDone(); }}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          setProgress(a.duration ? a.currentTime / a.duration : 0);
          if (a.currentTime - saved.current >= 3) { saved.current = a.currentTime; onPos(a.currentTime); }
        }} />
      <button type="button" className="play" disabled={played || playing} onClick={() => {
        const a = ref.current!;
        setError(false);
        if (error) a.load();
        if (saved.current && a.currentTime < saved.current) a.currentTime = saved.current;
        a.play().catch(() => setError(true));
      }}>
        {played ? 'Đã nghe xong (chỉ 1 lần)' : playing ? 'Đang phát…' : saved.current ? 'Nghe tiếp' : '▶ Nghe (chỉ 1 lần)'}
      </button>
      <div className="bar"><i style={{ width: `${(played ? 1 : progress) * 100}%` }} /></div>
      {error && <p role="alert">Chưa phát được file nghe. Kiểm tra mạng rồi bấm lại.</p>}
    </div>
  );
}

export function PassageText({ passage }: { passage: Passage }) {
  return (
    <article className="card passage" lang="en">
      <h2>{passage.title}</h2>
      {passage.p.map((p, i) => <p key={i} className="para">{p}</p>)}
    </article>
  );
}

export function WritingBox({ task, value, onChange, review }: {
  task: WritingTask; value: string; onChange?: (v: string) => void; review: boolean;
}) {
  const min = task.task === 1 ? 120 : 250;
  const n = wordCount(value);
  return (
    <>
      <div className="card">
        <p className="m">Task {task.task} · ít nhất {min} từ · nên dùng khoảng {task.task === 1 ? 20 : 40} phút · {task.task === 1 ? '1/3' : '2/3'} điểm Viết</p>
        <div lang="en"><Paragraphs text={task.prompt} /></div>
      </div>
      {onChange ? (
        <textarea rows={14} value={value} lang="en" spellCheck={false} autoCorrect="off" autoCapitalize="sentences"
          aria-label={`Bài viết Task ${task.task}`} placeholder="Viết bài tại đây…" onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div className="card" lang="en">{value ? <Paragraphs text={value} /> : <p className="m">Bạn chưa viết bài này.</p>}</div>
      )}
      <p className={`m count ${n >= min ? 'enough' : ''}`} aria-live="polite">{n}/{min} từ{n >= min ? ' ✓' : ''}</p>
      {review && (
        <>
          {task.points && <Reveal label="Gợi ý ý chính"><ul>{task.points.map((p) => <li key={p}>{p}</li>)}</ul></Reveal>}
          {task.sample && <Reveal label="Bài mẫu tham khảo"><div lang="en"><Paragraphs text={task.sample} /></div></Reveal>}
          {value.trim() && <CopyButton label="Sao chép bài + tiêu chí để nhờ AI chấm" text={writingPrompt(task, value)} />}
        </>
      )}
    </>
  );
}

function Recorder({ recKey, readOnly }: { recKey: string; readOnly?: boolean }) {
  const [url, setUrl] = useState<string>();
  const [type, setType] = useState('audio/webm');
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [sec, setSec] = useState(0);
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);

  const show = (b: Blob) => { setType(b.type); setUrl(URL.createObjectURL(b)); };
  useEffect(() => {
    let live = true;
    loadRecording(recKey).then((b) => { if (live && b) show(b); });
    return () => { live = false; if (recorder.current?.state === 'recording') recorder.current.stop(); };
  }, [recKey]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => {
    if (!rec) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [rec]);

  const start = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType });
        saveRecording(recKey, blob);
        show(blob);
        setRec(null);
      };
      r.start();
      recorder.current = r;
      setSec(0);
      setRec(r);
    } catch {
      setError('Không mở được micro. Hãy cho phép trình duyệt dùng micro, hoặc ghi âm bằng ứng dụng khác.');
    }
  };

  return (
    <div className="card">
      {!readOnly && (rec
        ? <button type="button" className="btn danger" onClick={() => rec.stop()}>■ Dừng ghi ({clock(sec)})</button>
        : <button type="button" className="btn" onClick={start}>● {url ? 'Ghi âm lại' : 'Ghi âm câu trả lời'}</button>)}
      {url && !rec && (
        <>
          <audio controls src={url} />
          <a className="btn ghost" href={url} download={`vstep-${recKey}.${type.includes('mp4') ? 'm4a' : 'webm'}`}>Tải bản ghi về máy</a>
        </>
      )}
      {readOnly && !url && <p className="m">Không có bản ghi cho phần này.</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function PrepTimer({ seconds }: { seconds: number }) {
  const [end, setEnd] = useState(0);
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!end) return;
    const id = window.setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => window.clearInterval(id);
  }, [end]);
  return (
    <button type="button" className="btn alt" onClick={() => { setLeft(seconds); setEnd(Date.now() + seconds * 1000); }}>
      {!end ? `Bắt đầu ${clock(seconds)} chuẩn bị` : left ? `Đang chuẩn bị ${clock(left)}` : 'Hết giờ chuẩn bị — hãy nói'}
    </button>
  );
}

export function SpeakingBox({ task, recKey, review, readOnly }: { task: SpeakingTask; recKey: string; review: boolean; readOnly?: boolean }) {
  const heading = ['Social Interaction · khoảng 3 phút', 'Solution Discussion · khoảng 4 phút', 'Topic Development · khoảng 5 phút'][task.part - 1];
  return (
    <>
      <div className="card" lang="en">
        <p className="m">Part {task.part} · {heading}</p>
        {task.part === 1 && task.topics?.map((t) => (
          <div key={t.topic}><h2>Let's talk about: {t.topic}</h2><ul>{t.qs.map((q) => <li key={q}>{q}</li>)}</ul></div>
        ))}
        {task.part === 2 && (
          <>
            <p><b>Situation:</b> {task.situation}</p>
            <ul>{task.options?.map((o) => <li key={o}>{o}</li>)}</ul>
            <p>Say which option you think is the best and explain why you do not choose the others.</p>
          </>
        )}
        {task.part === 3 && (
          <>
            <p><b>Topic:</b> {task.topic}</p>
            <div className="mindmap">
              <b>{task.topic}</b>
              <div>{[...(task.ideas || []), 'Your own ideas'].map((i) => <span key={i}>{i}</span>)}</div>
            </div>
            <p><b>Follow-up questions</b></p>
            <ul>{task.follow?.map((q) => <li key={q}>{q}</li>)}</ul>
          </>
        )}
      </div>
      {!readOnly && task.part > 1 && <PrepTimer seconds={60} />}
      <Recorder recKey={recKey} readOnly={readOnly} />
      {review && (
        <>
          {task.sample && <Reveal label="Câu trả lời mẫu"><div lang="en"><Paragraphs text={task.sample} /></div></Reveal>}
          {!readOnly && <CopyButton label="Sao chép đề + tiêu chí để nhờ AI chấm" text={speakingPrompt([task])} />}
        </>
      )}
    </>
  );
}
