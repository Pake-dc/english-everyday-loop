import { PART_META } from './data';
import type {
  GrammarItem,
  HistoryEntry,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ReadingP1Item,
  ReadingP3Item,
  ReadingP4Item,
  RunItem,
  SkillCode,
  WritingSpeakingTask,
} from './types';

export const CUT: Partial<Record<SkillCode, number[]>> = {
  l: [8, 16, 24, 34, 42],
  r: [8, 16, 26, 38, 46],
  w: [6, 18, 26, 40, 48],
  s: [4, 16, 26, 41, 48],
};

export const LV = ['A0', 'A1', 'A2', 'B1', 'B2', 'C'] as const;

export function lvl(k: SkillCode, v: number): string {
  const c = CUT[k];
  return c ? LV[c.filter((x) => v >= x).length] : '';
}

export function grade(it: RunItem): [number, number] | null {
  const t = it.t;
  if (t === 'g' || t === 'l1') {
    const d = it.d as GrammarItem | ListeningP1Item;
    return [it.a[0] === d.a ? 1 : 0, 1];
  }
  if (t === 'r2') {
    // Chỉ lịch sử trước khi có kéo thả mới lưu đáp án trong ord. Mảng rỗng là chưa làm.
    const seq = it.placed ?? it.ord;
    const correct = seq ? seq.filter((v, i) => v === i).length : 0;
    return [correct, 5];
  }
  if (PART_META[t].k === 'w' || PART_META[t].k === 's') return null;
  if (t === 'r1') {
    const d = it.d as ReadingP1Item;
    return [d.i.filter((q, i) => it.a[i] === q.a).length, d.i.length];
  }
  if (t === 'r4') {
    const d = it.d as ReadingP4Item;
    return [d.a.filter((a, i) => it.a[i] === a).length, d.a.length];
  }
  const d = it.d as ReadingP3Item | ListeningP2Item | ListeningP3Item;
  return [d.q.filter((q, i) => it.a[i] === q.a).length, d.q.length];
}

/** Một mục có thể gồm nhiều chỗ trống. Nói theo chủ đề chỉ có bài mẫu để tự luyện. */
export function answerProgress(items: RunItem[]) {
  let answered = 0;
  let count = 0;
  for (const item of items) {
    const data = item.d;
    if (item.t === 's5') continue;
    if (item.t === 'r2') {
      answered += (item.placed ?? item.ord ?? []).filter((v) => v != null).length;
      count += 5;
      continue;
    }
    // "score" (ô "Nhập điểm AI chấm") không phải 1 ô trả lời ở Thư viện Club (wc1-wc4, nhiều
    // ô trả lời riêng, đếm ở nhánh "tasks" dưới) — bỏ qua "score" ở đó, nếu không bộ đếm sẽ
    // tính thừa 1 khi vừa viết câu vừa nhập điểm (vd 1 câu + điểm = 2/5). Ở đề Viết/Nói thật
    // (w1-4/s1-4, nhánh "else count++", không có ô trả lời nào khác) thì "score" CHÍNH LÀ
    // dấu hiệu đã làm — vẫn tính như cũ.
    let skipScore = false;
    if ('i' in data) count += data.i.length;
    else if ('q' in data && Array.isArray(data.q)) count += data.q.length;
    else if ('a' in data && Array.isArray(data.a)) count += data.a.length;
    else if ('tasks' in data) { count += data.tasks.length; skipScore = true; }
    else count++;
    answered += Object.entries(item.a).filter(
      ([k, v]) => (!skipScore || k !== 'score') && (typeof v === 'number' || v?.trim())
    ).length;
  }
  return { answered, count };
}

export function autoScore(h: HistoryEntry): [number, number] {
  let correct = 0;
  let count = 0;
  for (const k of ['g', 'v', 'r', 'l'] as const) {
    correct += h.sum?.[k]?.[0] ?? 0;
    count += h.sum?.[k]?.[1] ?? 0;
  }
  return [correct, count];
}

export function total(h: HistoryEntry): { v: number | undefined; max: number; wait: boolean } {
  const ks = [...new Set([...(Object.keys(h.sc) as SkillCode[]), ...(h.pend || [])])];
  if (ks.length === 1) {
    const v = h.sc[ks[0]];
    return { v, max: 50, wait: v == null };
  }
  const four = ks.filter((k) => k !== 'g' && k !== 'v');
  return {
    v: four.reduce((a, k) => a + (h.sc[k] || 0), 0),
    max: four.length * 50,
    wait: four.some((k) => h.sc[k] == null),
  };
}

export function rank(h: HistoryEntry): string | null {
  const ks = [...new Set([...(Object.keys(h.sc) as SkillCode[]), ...(h.pend || [])])].filter(
    (k) => k !== 'g' && k !== 'v'
  );
  if (!ks.length || ks.some((k) => h.sc[k] == null) || (ks.length > 1 && ks.length < 4)) {
    return null;
  }
  const avg =
    ks.reduce((a, k) => a + LV.indexOf(lvl(k, h.sc[k]!) as (typeof LV)[number]), 0) / ks.length;
  return LV[Math.round(avg)];
}

export function onlyG(h: HistoryEntry): boolean {
  return !h.pend?.length && Object.keys(h.sc).every((k) => k === 'g' || k === 'v');
}

export function words(s: string): number {
  return (s.trim().match(/\S+/g) || []).length;
}

export function fields(it: RunItem): Array<[string, string, boolean?]> {
  const x = (it.d as WritingSpeakingTask).x;
  const p = it.t[1];
  const qs = x.filter((l) => /\?/.test(l) && !/^Example/i.test(l));
  if (p === '5') return [['Câu trả lời của bạn', 'viết theo hình']];
  if (p === '1') return qs.slice(0, 5).map((q) => [q, '1–5 từ', true]);
  if (p === '2') return [['Câu trả lời của bạn', '20–30 từ']];
  if (p === '3') return qs.slice(-3).map((q) => [q, '30–40 từ']);
  return [
    ['Email 1 · gửi bạn', '40–50 từ'],
    ['Email 2 · gửi quản lý', '120–150 từ'],
  ];
}

