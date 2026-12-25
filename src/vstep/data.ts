import type { Catalog, ListeningClip, Passage, Section, SpeakingTask, TestInfo, Unit, WritingTask } from './types';

// Trang nằm ở /vstep/, dữ liệu dùng chung thư mục data ở gốc.
export const DATA = '../data/vstep';

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(`${DATA}/${file}`);
  if (!res.ok) throw new Error(`Không tải được ${file} (${res.status})`);
  return res.json() as Promise<T>;
}

interface RawTest {
  id: string; title: string; listening: ListeningClip[]; reading: Passage[];
  writing: Record<'task1' | 'task2', { prompt: string; points: string[]; sample: string }>;
  speaking: {
    part1: Array<{ topic: string; qs: string[] }>; part1_sample: string;
    part2: { situation: string; options: string[]; sample: string };
    part3: { topic: string; ideas: string[]; follow: string[]; sample: string };
  };
}
interface Banks {
  task1: Array<{ id: string; title: string; prompt: string }>;
  task2: Array<{ id: string; title: string; prompt: string }>;
  part1: Array<{ id: string; topic: string; qs: string[] }>;
  part2: Array<{ id: string; situation: string; options: string[] }>;
  part3: Array<{ id: string; topic: string; ideas: string[]; follow: string[] }>;
}

export function buildCatalog(raw: RawTest[], banks: Banks): Catalog {
  const units = new Map<string, Unit>();
  const tests: TestInfo[] = [];
  const addW = (w: WritingTask) => units.set(w.id, { kind: 'write', ...w });
  const addS = (s: SpeakingTask) => units.set(s.id, { kind: 'speak', ...s });
  for (const t of raw) {
    for (const c of t.listening) units.set(c.id, { kind: 'listen', ...c });
    for (const p of t.reading) units.set(p.id, { kind: 'read', ...p });
    addW({ id: `${t.id}_w1`, task: 1, title: `${t.title} · Thư/Email`, ...t.writing.task1 });
    addW({ id: `${t.id}_w2`, task: 2, title: `${t.title} · Bài luận`, ...t.writing.task2 });
    const s = t.speaking;
    addS({ id: `${t.id}_s1`, part: 1, title: `${t.title} · ${s.part1.map((x) => x.topic).join(' & ')}`, topics: s.part1, sample: s.part1_sample });
    addS({ id: `${t.id}_s2`, part: 2, title: `${t.title} · Thảo luận giải pháp`, ...s.part2 });
    addS({ id: `${t.id}_s3`, part: 3, title: `${t.title} · ${s.part3.topic}`, ...s.part3 });
    tests.push({
      id: t.id, title: t.title,
      L: t.listening.map((c) => c.id), R: t.reading.map((p) => p.id),
      W: [`${t.id}_w1`, `${t.id}_w2`], S: [`${t.id}_s1`, `${t.id}_s2`, `${t.id}_s3`],
    });
  }
  for (const b of banks.task1) addW({ ...b, task: 1 });
  for (const b of banks.task2) addW({ ...b, task: 2 });
  for (const b of banks.part1) addS({ id: b.id, part: 1, title: b.topic, topics: [b] });
  for (const b of banks.part2) addS({ ...b, part: 2, title: b.situation });
  for (const b of banks.part3) addS({ ...b, part: 3, title: b.topic });
  return { units, tests };
}

export async function loadCatalog(): Promise<Catalog> {
  const index = await getJson<Array<{ id: string }>>('index.json');
  const [raw, banks] = await Promise.all([
    Promise.all(index.map((t) => getJson<RawTest>(`${t.id}.json`))),
    getJson<Banks>('banks.json'),
  ]);
  return buildCatalog(raw, banks);
}

export const MINUTES = { L: 40, R: 60, W: 60, S: 12 } as const;
export const SKILL_NAME = { L: 'Nghe', R: 'Đọc', W: 'Viết', S: 'Nói' } as const;
export const SKILL_EN = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' } as const;

export const examSections = (t: TestInfo, skills: Array<keyof typeof MINUTES>): Section[] =>
  skills.map((skill) => ({ skill, minutes: MINUTES[skill], units: t[skill] }));
