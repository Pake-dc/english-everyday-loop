import type {
  AnyItemData,
  ExamBundle,
  GrammarItem,
  ListeningP1Item,
  MockId,
  PartCode,
  SkillCode,
  VocabLearnData,
  WritingSpeakingTask,
} from './types';

export const SKILL_NAMES: Record<SkillCode, string> = {
  g: 'Ngữ pháp',
  r: 'Đọc',
  l: 'Nghe',
  w: 'Viết',
  s: 'Nói',
  v: 'Từ vựng',
};

export const SKILL_LIST: Array<{ k: SkillCode; n: string; d: string; c: string }> = [
  { k: 'r', n: 'Đọc', d: 'Luyện kỹ năng đọc hiểu', c: '#3d97db' },
  { k: 'l', n: 'Nghe', d: 'Rèn luyện khả năng nghe', c: '#d6508f' },
  { k: 'w', n: 'Viết', d: 'Phát triển kỹ năng viết', c: '#3fa877' },
  { k: 's', n: 'Nói', d: 'Chuẩn bị cho phần thi nói', c: '#d9534f' },
  { k: 'g', n: 'Ngữ pháp', d: 'Bài tập từ cơ bản đến nâng cao', c: '#4a78e6' },
  { k: 'v', n: 'Từ vựng', d: 'Từ và nghĩa theo chủ đề', c: '#c77d1e' },
];

export interface PartMeta {
  k: SkillCode;
  n: string;
  def: number;
  min: number;
  hasOwn?: boolean;
  hasReal?: boolean;
}

export const PART_META: Record<PartCode, PartMeta> = {
  g: { k: 'g', n: 'Ngữ pháp · trắc nghiệm', def: 10, min: 0.5, hasOwn: true },
  r1: { k: 'r', n: 'Part 1 · Hoàn thành câu', def: 2, min: 2, hasOwn: true },
  r2: { k: 'r', n: 'Part 2 · Tính liên kết văn bản', def: 2, min: 3, hasOwn: true },
  r3: { k: 'r', n: 'Part 3 · Ghép ý kiến', def: 1, min: 7, hasOwn: true },
  r4: { k: 'r', n: 'Part 4 · Đọc hiểu văn bản dài', def: 1, min: 8, hasReal: true },
  l1: { k: 'l', n: 'Part 1 · Nhận biết thông tin', def: 8, min: 1, hasOwn: true },
  l2: { k: 'l', n: 'Part 2 · Ghép thông tin', def: 2, min: 3, hasOwn: true },
  l3: { k: 'l', n: 'Part 3 · Ghép ý kiến', def: 1, min: 4, hasOwn: true },
  l4: { k: 'l', n: 'Part 4 · Nghe hiểu độc thoại', def: 1, min: 5, hasOwn: true },
  l5: { k: 'l', n: 'Mở rộng · Nghe nâng cao', def: 1, min: 5, hasOwn: true },
  v1: { k: 'v', n: 'Phần 1 · Ghép từ', def: 1, min: 3, hasOwn: true },
  v2: { k: 'v', n: 'Phần 2 · Hoàn thành định nghĩa', def: 1, min: 3, hasOwn: true },
  v3: { k: 'v', n: 'Phần 3 · Hoàn thành câu', def: 1, min: 3, hasOwn: true },
  v4: { k: 'v', n: 'Phần 4 · Kết hợp từ', def: 1, min: 3, hasOwn: true },
  w1: { k: 'w', n: 'Part 1 · Viết cấp độ từ', def: 1, min: 3, hasReal: true },
  w2: { k: 'w', n: 'Part 2 · Viết văn bản ngắn', def: 1, min: 7, hasReal: true },
  w3: { k: 'w', n: 'Part 3 · Ba phần văn bản viết', def: 1, min: 10, hasReal: true },
  w4: { k: 'w', n: 'Part 4 · Viết thư trang trọng và không trang trọng', def: 1, min: 30, hasReal: true },
  w5: { k: 'w', n: 'Viết theo hình', def: 1, min: 10, hasReal: true },
  s1: { k: 's', n: 'Part 1 · Thông tin cá nhân', def: 1, min: 2, hasReal: true },
  s2: { k: 's', n: 'Part 2 · Mô tả, bày tỏ ý kiến', def: 1, min: 3, hasReal: true },
  s3: { k: 's', n: 'Part 3 · Mô tả, so sánh', def: 1, min: 3, hasReal: true },
  s4: { k: 's', n: 'Part 4 · Thảo luận kinh nghiệm', def: 1, min: 4, hasReal: true },
  s5: { k: 's', n: 'Luyện theo chủ đề · Tả ảnh & nêu ý kiến', def: 1, min: 6, hasOwn: true },
  wc1: { k: 'w', n: 'Thư viện Club · Part 1 viết cấp độ từ', def: 1, min: 2, hasReal: true },
  wc2: { k: 'w', n: 'Thư viện Club · Part 2 viết văn bản ngắn', def: 1, min: 3, hasReal: true },
  wc3: { k: 'w', n: 'Thư viện Club · Part 3 ba phần văn bản', def: 1, min: 4, hasReal: true },
  wc4: { k: 'w', n: 'Thư viện Club · Part 4 viết email', def: 1, min: 5, hasReal: true },
};

export interface MockConfig {
  id: Extract<MockId, 'quick' | 'short' | 'full'>;
  n: string;
  label: string;
  sec: Array<[SkillCode, number, Partial<Record<PartCode, number>>]>;
}

const FULL_SECTIONS: MockConfig['sec'] = [
  ['g', 25, { g: 25, v1: 2, v2: 1, v3: 1, v4: 1 }],
  ['r', 35, { r1: 1, r2: 2, r3: 1, r4: 1 }],
  ['l', 40, { l1: 13, l2: 1, l3: 1, l4: 2 }],
  ['w', 50, { w1: 1, w2: 1, w3: 1, w4: 1 }],
  ['s', 12, { s1: 1, s2: 1, s3: 1, s4: 1 }],
];

export const MOCK_CONFIGS: MockConfig[] = [
  {
    id: 'quick',
    n: 'Nhanh',
    label: '30 phút',
    sec: [
      ['g', 6, { g: 15 }],
      ['r', 9, { r1: 1, r2: 1, r3: 1 }],
      ['l', 7, { l1: 6, l2: 1 }],
      ['w', 5, { w1: 1, w2: 1 }],
      ['s', 3, { s2: 1 }],
    ],
  },
  {
    id: 'short',
    n: 'Rút gọn',
    label: '150 phút',
    sec: FULL_SECTIONS.filter(([skill]) => skill !== 's'),
  },
  {
    id: 'full',
    n: 'Thi Thử',
    label: '162 phút',
    sec: FULL_SECTIONS,
  },
];

const jsonCache = new Map<string, Promise<unknown>>();

async function fetchJson<T>(file: string, root = './'): Promise<T> {
  const key = `${root}data/${file}`;
  if (!jsonCache.has(key)) {
    jsonCache.set(
      key,
      fetch(`${root}data/${file}`).then((res) => {
        if (!res.ok) throw new Error(`Không tải được ${file} (${res.status})`);
        return res.json();
      }).catch((error) => {
        jsonCache.delete(key);
        throw error;
      })
    );
  }
  return jsonCache.get(key) as Promise<T>;
}

const W5_PLACEHOLDERS: WritingSpeakingTask[] = [1, 2, 3].map((n) => ({
  id: `w5_frame_${n}`,
  source: 'real',
  status: 'draft',
  n,
  frame: true,
  img: [],
  x: ['Nhìn hình và viết câu trả lời của bạn.'],
}));

export const PART_FILE: Partial<Record<PartCode, string>> = {
  g: 'grammar.json',
  r1: 'reading_p1.json',
  r2: 'reading_p2.json',
  r3: 'reading_p3.json',
  r4: 'reading_p4.json',
  l1: 'listening_p1.json',
  l2: 'listening_p2.json',
  l3: 'listening_p3.json',
  l4: 'listening_p4.json',
  l5: 'listening_p5.json',
  v1: 'vocab_v1.json',
  v2: 'vocab_v2.json',
  v3: 'vocab_v3.json',
  v4: 'vocab_v4.json',
  s5: 'speaking_p2_topics.json',
  wc1: 'writing_club_p1.json',
  wc2: 'writing_club_p2.json',
  wc3: 'writing_club_p3.json',
  wc4: 'writing_club_p4.json',
};

export async function loadExams(): Promise<ExamBundle[]> {
  return fetchJson<ExamBundle[]>('exams_writing_speaking.json');
}

/** Gợi ý câu trả lời ngắn cho từng câu hỏi Nói (s1-s4), khoá theo norm() của câu hỏi gốc. */
export async function loadSpeakingHints(): Promise<Record<string, string>> {
  return fetchJson<Record<string, string>>('speaking_hints.json');
}

/** Gợi ý trả lời cho các đề Viết thật (w1-w4), khoá theo norm() của câu hỏi/đoạn đề gốc. */
export async function loadWritingHints(): Promise<Record<string, string>> {
  return fetchJson<Record<string, string>>('writing_hints.json');
}

export async function loadPartCounts(): Promise<Partial<Record<PartCode, number>>> {
  return fetchJson<Partial<Record<PartCode, number>>>('part_counts.json');
}

/** Tính năng "Học từ mới" (sổ tay từ vựng, độc lập với v1-v4 luyện thi). Dùng chung cho cả
 * Aptis và VSTEP — root là tiền tố đường dẫn tới thư mục gốc chứa "data/" (xem examRoot()). */
export async function loadVocabLearn(root = './'): Promise<VocabLearnData> {
  return fetchJson<VocabLearnData>('vocab_learn.json', root);
}

/** Bảng tra cứu từ đồng nghĩa dựng sẵn từ vocab_v1-v4.json (chỉ đọc, không sửa 4 file đó) —
 * dùng để gợi ý "từ đồng nghĩa hay gặp trong đề" ở màn "Học từ mới". */
export async function loadVocabSynonymLinks(root = './'): Promise<Record<string, string[]>> {
  return fetchJson<Record<string, string[]>>('vocab_synonym_links.json', root);
}

export async function loadPartData(t: PartCode): Promise<{ own: AnyItemData[]; real: AnyItemData[] }> {
  if (t === 'w5') {
    // Chưa có ảnh nguồn cho các bài này — không đưa vào danh sách để tránh mở
    // một đề thiếu ảnh. Bổ sung lại khi có ảnh đã được duyệt.
    return { own: [], real: W5_PLACEHOLDERS.filter((x) => x.img.length > 0) };
  }
  const file = PART_FILE[t];
  if (file) {
    const raw = await fetchJson<AnyItemData[]>(file);
    const items = t === 'g' ? raw.filter((x) => !(x as GrammarItem).duplicateOf) : raw;
    return {
      own: items.filter((x) => x.source === 'own' || (t === 'g' && x.status !== 'draft' &&
        (x.source === 'ngpgt' || x.source === 'egu' || x.source === 'destination_b2'))),
      real: items.filter((x) => x.source === 'real'),
    };
  }
  const exams = await loadExams();
  const sk = t[0] as 'w' | 's';
  const part = t[1];
  const real = exams
    .filter((e) => e[sk]?.[part])
    .map((e) => ({ ...e[sk][part], n: e.n }));
  return { own: [], real };
}

export async function loadAllForMock(sec: MockConfig['sec']): Promise<void> {
  const parts = new Set<PartCode>();
  for (const [, , map] of sec) {
    for (const k of Object.keys(map) as PartCode[]) {
      parts.add(k);
    }
  }
  await Promise.all([...parts].map((p) => loadPartData(p)));
}

export async function findItemById(t: PartCode, id: string): Promise<AnyItemData | undefined> {
  // Lịch sử và phiên làm dở phải đọc được cả các câu trùng đã phát hành.
  if (t === 'g') return (await fetchJson<GrammarItem[]>('grammar.json')).find((x) => x.id === id);
  const { own, real } = await loadPartData(t);
  return [...own, ...real].find((x) => x.id === id);
}

export function shuf<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Xáo vị trí hiển thị các lựa chọn (trả về mảng ord: ord[vị trí hiển thị] = chỉ số gốc).
 * Tránh lặp lại đúng vị trí chữ cái của đáp án đúng so với lần làm trước đó. */
export function shuffleOpt(n: number, correctIdx: number, prevPos?: number): number[] {
  let ord = shuf([...Array(n).keys()]);
  if (prevPos !== undefined) {
    let tries = 0;
    while (ord.indexOf(correctIdx) === prevPos && tries < 8) {
      ord = shuf([...Array(n).keys()]);
      tries++;
    }
  }
  return ord;
}

export function norm(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

export function titleOf(t: PartCode, d: AnyItemData, exams: ExamBundle[] = []): string {
  if (t === 'r1') return (d as { t: string }).t.replace(/^Reading – /, '');
  if (t === 'r2') return (d as { t: string }).t.replace(/ · v\d+$/, '');
  if (t === 'r3') {
    return (d as { t: string }).t
      .replace(/^\d+ \| /, '')
      .replace(/ — .*$/, '')
      .toLowerCase()
      .replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
  }
  if (t === 'r4') return (d as { title: string }).title.replace(/\s*[–-]\s*Version\s*\d+$/i, '');
  if (t === 'l2' || t === 'l3' || t === 'l4' || t === 'l5') {
    return (d as { t: string }).t
      .replace(/^Topic:\s*/i, '')
      .replace(/\s*\(.*$/, '')
      .replace(/[.\s]+$/, '')
      .replace(/^./, (c) => c.toUpperCase());
  }
  if (t === 'v1' || t === 'v2' || t === 'v3' || t === 'v4') {
    return `Bài ${(d as { n: number }).n}`;
  }
  if (t === 's5') return (d as { topic: string }).topic;
  if (t === 'wc1' || t === 'wc3') return (d as { club: string }).club;
  if (t === 'wc2' || t === 'wc4') {
    const x = d as { club: string; version?: string; variant?: string };
    const v = x.version || x.variant;
    return v ? `${x.club} ${v}`.trim() : x.club;
  }
  if (t === 'w5') return `Bài hình ${(d as WritingSpeakingTask).n}`;
  const ws = d as WritingSpeakingTask;
  if (PART_META[t].k === 'w') {
    const ex = exams.find((e) => e.n === ws.n);
    const text = ex?.w['1']?.x.join(' ') || ws.x.join(' ');
    const m = text.match(/(?:join(?:ed)?|member of)\s+(?:a|an|the)\s+([\w ]+?)\s+club/i);
    return m ? `${m[1].trim().replace(/^./, (c) => c.toUpperCase())} Club` : `Đề ${ws.n}`;
  }
  const qs = ws.x.filter(
    (l) => /\?|^Q\d/.test(l) && !/describe (the|this|a|2|two)? ?(picture|photo)/i.test(l)
  );
  return (qs[0] || `Đề ${ws.n}`).replace(/^Q\d[.:]?\s*/, '');
}

export interface TopicGroup {
  n: string;
  items: AnyItemData[];
  /** Part thật của các item trong nhóm (dùng khi 1 màn hình gộp nhiều Part, vd s5 gộp vào s2). */
  t: PartCode;
  /** Chỉ dùng cho Ngữ pháp: khóa gộp các mức (Cơ bản/Nâng cao) của cùng 1 chủ đề vào 1 thẻ. */
  cat?: string;
  /** Chỉ dùng cho Ngữ pháp: mức độ, để hiển thị đúng nhãn nút. */
  lvl?: 'basic' | 'advanced';
}

// Mỗi câu Nâng cao đã được phân loại đúng vào đúng chủ đề (vd từng câu "Các thì hiện
// tại" đã được gắn lại thành "Thì hiện tại đơn"/"...tiếp diễn"/"...hoàn thành" dựa theo
// đáp án đúng — xem tools/check_data.py không đổi gì, việc này làm 1 lần trong dữ liệu).
// Chỉ còn khác tên gọi (không khác nội dung) mới cần ánh xạ thủ công ở đây.
const GRAMMAR_ADV_TO_BASIC: Record<string, string[]> = {
  'Liên từ': ['Từ nối/Liên từ'],
};

function poolAdvanced(items: AnyItemData[]): AnyItemData[] {
  const byBo = new Map<number, AnyItemData[]>();
  for (const q of items) {
    const m = /· Bộ (\d+)$/.exec((q as { t: string }).t);
    const bo = m ? Number(m[1]) : 0;
    if (!byBo.has(bo)) byBo.set(bo, []);
    byBo.get(bo)!.push(q);
  }
  return [...byBo.keys()].sort((a, b) => a - b).flatMap((bo) => byBo.get(bo)!);
}

async function getTopicsRaw(t: PartCode): Promise<TopicGroup[]> {
  const { own, real } = await loadPartData(t);
  const all = [...own, ...real];
  if (t === 'g') {
    const basicOrder: string[] = [];
    const basicItems = new Map<string, AnyItemData[]>();
    const advByCat = new Map<string, AnyItemData[]>();
    for (const q of all) {
      const topic = (q as { t: string }).t;
      if (topic.startsWith('Nâng cao · ')) {
        const cat = topic.slice('Nâng cao · '.length).replace(/ · Bộ \d+$/, '');
        if (!advByCat.has(cat)) advByCat.set(cat, []);
        advByCat.get(cat)!.push(q);
      } else {
        if (!basicItems.has(topic)) { basicItems.set(topic, []); basicOrder.push(topic); }
        basicItems.get(topic)!.push(q);
      }
    }
    // Đảo ánh xạ Nâng cao tổng hợp -> tên Cơ bản, để tra theo chủ đề Cơ bản.
    const advForBasic = new Map<string, string>();
    for (const [advCat, basics] of Object.entries(GRAMMAR_ADV_TO_BASIC)) {
      for (const b of basics) advForBasic.set(b, advCat);
    }
    const consumedAdv = new Set<string>();
    const groups: TopicGroup[] = [];
    for (const name of basicOrder) {
      groups.push({ n: name, items: basicItems.get(name)!, t, cat: name, lvl: 'basic' });
      const advCat = advByCat.has(name) ? name : advForBasic.get(name);
      if (advCat && advByCat.has(advCat)) {
        groups.push({
          n: `${name} · Nâng cao`,
          items: poolAdvanced(advByCat.get(advCat)!),
          t,
          cat: name,
          lvl: 'advanced',
        });
        consumedAdv.add(advCat);
      }
    }
    for (const [advCat, items] of advByCat) {
      if (consumedAdv.has(advCat)) continue;
      groups.push({ n: `Nâng cao · ${advCat}`, items: poolAdvanced(items), t, cat: advCat, lvl: 'advanced' });
    }
    return groups;
  }
  if (t === 'l1') {
    const withAudio = all.filter((d) => Boolean((d as ListeningP1Item).audio));
    const noAudio = all.filter((d) => !(d as ListeningP1Item).audio);
    const groups: TopicGroup[] = [];
    for (let i = 0; i < withAudio.length; i += 13) {
      groups.push({
        n: `Bộ đề ${groups.length + 1}`,
        items: withAudio.slice(i, i + 13),
        t,
      });
    }
    const audioGroups = groups.length;
    for (let i = 0; i < noAudio.length; i += 13) {
      groups.push({
        n: `Bộ đề ${groups.length - audioGroups + 1} (chưa có audio)`,
        items: noAudio.slice(i, i + 13),
        t,
      });
    }
    return groups;
  }
  if (t === 'r1') {
    // Mỗi câu là 1 "chủ đề" độc lập (không ghép theo bộ đề nguồn) — đặt tên tuần tự
    // "Bài N" khớp đúng số thứ tự hiển thị ở huy hiệu tròn, tránh lẫn 2 cách đếm khác
    // nhau ("Bộ đề X – Bài Y" lấy nguyên từ dữ liệu nguồn, số Y lặp lại ở mỗi bộ).
    return all.map((d, i) => ({ n: `Bài ${i + 1}`, items: [d], t }));
  }
  const exams = PART_META[t].k === 'w' || PART_META[t].k === 's' ? await loadExams() : [];
  const map = new Map<string, TopicGroup>();
  for (const d of all) {
    let n = titleOf(t, d, exams);
    if (PART_META[t].k === 's' && t !== 's5') n = `${n} (đề ${(d as WritingSpeakingTask).n})`;
    if (!PART_FILE[t] && t !== 'w5') {
      const exam = exams.find(e => e.n === (d as WritingSpeakingTask).n);
      // Mỗi kỹ năng kiểm tra đúng ngân hàng của mình (exam.w cho Viết, exam.s cho
      // Nói) — trước đây luôn tra exam.w kể cả khi đang liệt kê đề Nói, nên 1 đề
      // thiếu Viết P1 bị gắn nhãn "thiếu Viết P1" nhầm sang cả danh sách Nói dù
      // phần Nói của đề đó đầy đủ.
      const bank = PART_META[t].k === 's' ? exam?.s : exam?.w;
      const missing = bank ? ['1','2','3','4'].filter(p => !bank[p]) : [];
      const skillLabel = PART_META[t].k === 's' ? 'Nói' : 'Viết';
      if (missing.length) n += ` · Đề ${(d as WritingSpeakingTask).n} thiếu ${skillLabel} P${missing.join(', P')}`;
    }
    const key = norm(n);
    if (!map.has(key)) map.set(key, { n, items: [], t });
    map.get(key)!.items.push(d);
  }
  return [...map.values()];
}

// Part 2 Nói gộp thêm chủ đề "Tả ảnh & nêu ý kiến" (s5); mỗi Part Viết 1-4 gộp thêm
// "Thư viện Club" tương ứng (wc1-4) — các mã này không còn là 1 Part riêng trong
// danh sách Part của kỹ năng, nhưng chủ đề của chúng vẫn xuất hiện và luyện được ở đây.
const MERGE_EXTRA: Partial<Record<PartCode, PartCode>> = {
  s2: 's5',
  w1: 'wc1',
  w2: 'wc2',
  w3: 'wc3',
  w4: 'wc4',
};

// Chỉ đếm các phần có màn riêng. Dữ liệu Club và Nói theo chủ đề nằm trong phần chính.
export function partsOf(skill: SkillCode): PartCode[] {
  const merged = Object.values(MERGE_EXTRA);
  return (Object.keys(PART_META) as PartCode[]).filter(
    (t) => PART_META[t].k === skill && t !== 'w5' && !merged.includes(t)
  );
}

export async function getTopics(t: PartCode): Promise<TopicGroup[]> {
  const extra = MERGE_EXTRA[t];
  if (extra) {
    const [main, extraGroups] = await Promise.all([getTopicsRaw(t), getTopicsRaw(extra)]);
    return [...main, ...extraGroups];
  }
  return getTopicsRaw(t);
}

export function realItemCount(own: number, real: number, n: number, ratio: number) {
  return Math.min(real, Math.max(n - own, Math.round((n * ratio) / 100)));
}

export function pickFromPool(own: AnyItemData[], real: AnyItemData[], n: number, ratio: number): AnyItemData[] {
  const nr = realItemCount(own.length, real.length, n, ratio);
  return shuf([...shuf(real).slice(0, nr), ...shuf(own).slice(0, n - nr)]);
}
