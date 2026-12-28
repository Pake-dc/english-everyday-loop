import { words } from './scoring';
import type {
  AnyItemData,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ListeningP4Item,
  PartCode,
} from './types';

export type AudioLine = [number, string, string];

export function getLines(t: PartCode, d: AnyItemData): AudioLine[] {
  if (t === 'l2') {
    return (d as ListeningP2Item).sp.map((s, i) => [i, `Person ${'ABCD'[i]}`, s]);
  }
  if (t === 'l3') {
    return (d as ListeningP3Item).d.map(([who, s]) => [
      who === 'M' ? 0 : 1,
      who === 'M' ? 'Man' : 'Woman',
      s,
    ]);
  }
  if (t === 'l1') {
    const p1 = d as ListeningP1Item;
    return p1.script ? [[1, '', p1.script]] : [];
  }
  if (t === 'l4' || t === 'l5') {
    const p4 = d as ListeningP4Item;
    return p4.script ? [[1, '', p4.script]] : [];
  }
  return [];
}

/** Bản dịch tiếng Việt song song, cùng số dòng với getLines (rỗng nếu bài chưa có bản dịch). */
export function getLinesVi(t: PartCode, d: AnyItemData): string[] {
  if (t === 'l2') return (d as ListeningP2Item).sp_vi || [];
  if (t === 'l3') return (d as ListeningP3Item).d_vi || [];
  if (t === 'l1') return (d as ListeningP1Item).script_vi ? [(d as ListeningP1Item).script_vi as string] : [];
  if (t === 'l4' || t === 'l5') return (d as ListeningP4Item).script_vi ? [(d as ListeningP4Item).script_vi as string] : [];
  return [];
}

export function estimateSecs(t: PartCode, d: AnyItemData): number {
  const ls = getLines(t, d);
  if (!ls.length) return 0;
  return Math.ceil(words(ls.map((l) => l[2]).join(' ')) / 2.4);
}

export function mmss(v: number): string {
  const s = Math.max(0, Math.floor(v));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export interface WordMark { w: string; o: number; d: number; }

const wordsCache = new Map<string, Promise<WordMark[] | null>>();

/** Mốc thời gian thật của từng từ (giây), sinh sẵn cùng audio qua tools/gen_audio.py
 * (WordBoundary của edge-tts) — null nếu bài này chưa có audio chuẩn/chưa sinh mốc. */
export function fetchWords(id: string): Promise<WordMark[] | null> {
  let p = wordsCache.get(id);
  if (!p) {
    p = fetch(`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}audio_words/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    wordsCache.set(id, p);
  }
  return p;
}

export interface AlignedLine { tokens: string[]; marks: (WordMark | null)[]; }

function tokenizeForAlign(text: string): string[] {
  // Gạch ngang dính liền từ ("anywhere—whether") được edge-tts đọc tách 2 từ riêng,
  // nên tách nó ra thành 1 token riêng để không bị lệch số từ.
  return text.replace(/([—–])/g, ' $1 ').split(/\s+/).filter(Boolean);
}
const isWordToken = (s: string) => /[A-Za-z0-9]/.test(s);

/** Gióng mốc từ (toàn bài, theo thứ tự) về đúng từng dòng transcript đã tách câu.
 * - l2 có thêm "Person A."/"Person B." khi đọc TTS nhưng không hiện trong dòng -> bỏ qua
 *   2 mốc đầu mỗi lượt nói mới (line.speaker khác rỗng = câu đầu của 1 lượt nói).
 * - edge-tts đôi khi gộp vài từ liền kề (vd tên riêng "Main Street") thành 1 mốc duy nhất
 *   -> 1 mốc đó được gán cho đủ số từ hiển thị tương ứng.
 * - Token chỉ có dấu câu (không chữ/số) không tiêu tốn mốc nào. */
export function alignWordsToLines(
  t: PartCode,
  lines: Array<{ speaker: string; text: string }>,
  marks: WordMark[]
): AlignedLine[] {
  let midx = 0;
  return lines.map((line) => {
    if (t === 'l2' && line.speaker) midx += 2;
    const tokens = tokenizeForAlign(line.text);
    const out: (WordMark | null)[] = [];
    let ti = 0;
    while (ti < tokens.length) {
      if (!isWordToken(tokens[ti])) { out.push(null); ti++; continue; }
      if (midx >= marks.length) { out.push(null); ti++; continue; }
      const mark = marks[midx];
      const consumed = Math.max(1, mark.w.trim().split(/\s+/).length);
      for (let k = 0; k < consumed && ti < tokens.length; k++, ti++) out.push(mark);
      midx++;
    }
    return { tokens, marks: out };
  });
}

export class AudioController {
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  public activeKey: string | null = null;

  stop(onReset?: () => void): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.ontimeupdate = null;
      this.audioEl.onloadedmetadata = null;
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeKey = null;
    onReset?.();
  }

  play(
    key: string,
    t: PartCode,
    d: AnyItemData,
    onTick: (sec: number, dur: number, playbackRate: number, usingSlowFile: boolean) => void,
    onEnd: () => void,
    onError: (msg: string) => void,
    rate = 1,
    slow = false
  ): void {
    if (this.activeKey === key) {
      this.stop(onEnd);
      return;
    }
    this.stop();
    this.activeKey = key;

    const audioPath = (d as { audio?: string }).audio;
    if (audioPath) {
      // Chậm = 1 bộ audio riêng đọc chậm & rõ hơn thật (tools/gen_audio.py, hậu tố _slow),
      // không phải tua chậm bằng playbackRate. Nếu bài chưa có bản _slow thì mới tua lại.
      const slowPath = audioPath.replace(/\.m4a$/, '_slow.m4a');
      const usingSlowFile = slow && slowPath !== audioPath;
      const el = new Audio(`${import.meta.env.VITE_MEDIA_ROOT || "./data/"}${usingSlowFile ? slowPath : audioPath}`);
      this.audioEl = el;
      el.playbackRate = usingSlowFile ? 1 : rate;
      el.preservesPitch = true;
      const tick = () => { if (this.audioEl === el && Number.isFinite(el.duration)) onTick(el.currentTime, el.duration || 1, el.playbackRate, usingSlowFile); };
      el.ontimeupdate = tick;
      el.onloadedmetadata = tick;
      const failLoad = () => {
        if (this.audioEl !== el) return;
        if (usingSlowFile) {
          this.stop();
          this.play(key, t, d, onTick, onEnd, onError, rate, false);
        } else {
          this.stop();
          onError(!navigator.onLine ? 'Mất kết nối mạng. Hãy kết nối Internet để nghe lại.' : 'Không tải được âm thanh. Kiểm tra kết nối và thử lại.');
        }
      };
      el.onended = () => this.stop(onEnd);
      el.onerror = failLoad;
      el.play().catch((error: DOMException) => {
        if (this.audioEl !== el) return;
        if (error.name === 'NotAllowedError') {
          this.stop();
          onError('Trình duyệt chưa cho phép phát âm thanh. Bấm Nghe để thử lại.');
        } else failLoad();
      });
      return;
    }

    if (!('speechSynthesis' in window)) {
      this.activeKey = null;
      onError('Trình duyệt này không hỗ trợ giọng đọc');
      return;
    }

    const ls = getLines(t, d);
    if (!ls.length) {
      this.activeKey = null;
      onError('Chưa có file nghe');
      return;
    }

    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
    const dur = estimateSecs(t, d);

    ls.forEach(([who, name, s], idx) => {
      const u = new SpeechSynthesisUtterance((t === 'l2' ? `${name}. ` : '') + s);
      u.lang = 'en-GB';
      u.rate = 0.95 * rate;
      if (voices.length) u.voice = voices[who % voices.length];
      u.pitch = who % 2 ? 1.2 : 0.85;
      if (idx === ls.length - 1) {
        u.onend = () => {
          if (this.activeKey === key) {
            this.stop(onEnd);
          }
        };
      }
      window.speechSynthesis.speak(u);
    });

    const t0 = Date.now();
    this.timer = window.setInterval(() => {
      if (this.activeKey !== key) return;
      const elapsed = Math.min(dur, (Date.now() - t0) / 1000 * rate);
      onTick(elapsed, dur, rate, false);
    }, 250);
  }
}

export const audioCtrl = new AudioController();
