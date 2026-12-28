export type SkillCode = 'g' | 'r' | 'l' | 'w' | 's' | 'v';
export type PartCode =
  | 'g'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'l1'
  | 'l2'
  | 'l3'
  | 'l4'
  | 'l5'
  | 'v1'
  | 'v2'
  | 'v3'
  | 'v4'
  | 'w1'
  | 'w2'
  | 'w3'
  | 'w4'
  | 'w5'
  | 's1'
  | 's2'
  | 's3'
  | 's4'
  | 's5'
  | 'wc1'
  | 'wc2'
  | 'wc3'
  | 'wc4';

export interface BaseMeta {
  id: string;
  source: 'own' | 'real';
  status: 'ready' | 'provisional' | 'draft';
}

export interface GrammarItem extends Omit<BaseMeta, 'source'> {
  source: BaseMeta['source'] | 'ngpgt' | 'egu' | 'destination_b2';
  t: string;
  q: string;
  o: [string, string, string, string] | [string, string, string];
  a: 0 | 1 | 2 | 3;
  e?: string;
  /** Bản trùng đã phát hành: giữ ID để xem lại, bỏ khỏi lượt luyện mới. */
  duplicateOf?: string;
}

export interface ReadingP1Sub {
  q: string;
  o: [string, string, string];
  a: 0 | 1 | 2;
  e?: string;
}

export interface ReadingP1Item extends BaseMeta {
  audio?: string;
  t: string;
  i: ReadingP1Sub[];
}

export interface ReadingP2Item extends BaseMeta {
  audio?: string;
  t: string;
  f: string;
  s: string[];
  e?: string;
  vi?: string;
  prov?: boolean;
}

export interface ReadingP3Sub {
  q: string;
  a: 0 | 1 | 2 | 3;
  e?: string;
}

export interface ReadingP3Item extends BaseMeta {
  audio?: string;
  p_vi?: string[];
  t: string;
  p: string[];
  q: ReadingP3Sub[];
}

export interface ReadingP4Item extends BaseMeta {
  audio?: string;
  p_vi?: string[];
  title: string;
  instr: string;
  headings: string[];
  p: string[];
  a: number[];
  e?: string[];
}

export interface ListeningP1Item extends BaseMeta {
  no?: number;
  q: string;
  vi?: string;
  o: [string, string, string];
  a: 0 | 1 | 2;
  script?: string;
  script_vi?: string;
  audio?: string;
  e?: string;
}

export interface ListeningP2Sub {
  q: string;
  a: 0 | 1 | 2 | 3;
  e?: string;
}

export interface ListeningP2Item extends BaseMeta {
  t: string;
  sp: string[];
  sp_vi?: string[];
  q: ListeningP2Sub[];
  audio?: string;
}

export interface ListeningP3Sub {
  q: string;
  a: 0 | 1 | 2;
  e?: string;
}

export interface ListeningP3Item extends BaseMeta {
  t: string;
  d: Array<['M' | 'W', string]>;
  d_vi?: string[];
  q: ListeningP3Sub[];
  audio?: string;
  audioFlip?: string;
}

export interface ListeningP4Sub {
  q: string;
  o: [string, string, string];
  a: 0 | 1 | 2;
  e?: string;
}

export interface ListeningP4Item extends BaseMeta {
  t: string;
  script: string;
  script_vi?: string;
  audio?: string;
  q: ListeningP4Sub[];
}

export interface ListeningP5Sub {
  q: string;
  o: string[];
  a: number;
  e?: string;
}

export interface ListeningP5Item extends BaseMeta {
  t: string;
  script: string;
  script_vi?: string;
  audio?: string;
  q: ListeningP5Sub[];
}

export interface VocabSub {
  q: string;
  a: number;
  e?: string;
}

export interface VocabItem extends BaseMeta {
  t: 'v1' | 'v2' | 'v3' | 'v4';
  n: number;
  instr: string;
  example?: string;
  o: string[];
  q: VocabSub[];
}

export interface SpeakingTopicSub {
  q: string;
  starter: string;
  sample: string;
  sampleB1?: string;
  audio?: string;
}

export interface SpeakingTopicItem extends BaseMeta {
  t: 's5';
  n: number;
  topic: string;
  img: string[];
  q: SpeakingTopicSub[];
}

export interface WritingClubP1Task {
  q: string;
  hint: string;
}

export interface WritingClubP1Item extends BaseMeta {
  t: 'wc1';
  club: string;
  context: string;
  tasks: WritingClubP1Task[];
}

export interface WritingClubP2Item extends BaseMeta {
  t: 'wc2';
  club: string;
  version: string;
  question: string;
  opening_hint: string;
  model_answer: string;
  key_ideas: string;
  note?: string;
}

export interface WritingClubP3Task {
  raw_q: string;
  opening_hint: string;
  model_answer: string;
  note?: string;
}

export interface WritingClubP3Item extends BaseMeta {
  t: 'wc3';
  club: string;
  note?: string | null;
  instruction: string;
  tasks: WritingClubP3Task[];
}

export interface WritingClubP4Task {
  instr: string;
  model_answer: string;
}

export interface WritingClubP4Item extends BaseMeta {
  t: 'wc4';
  club: string;
  variant: string;
  context: string;
  tasks: WritingClubP4Task[];
}

export interface WritingSpeakingTask extends BaseMeta {
  n: number;
  x: string[];
  img: string[];
  frame?: boolean;
}

/** Mục từ vựng của tính năng "Học từ mới" — độc lập với VocabItem (v1-v4, luyện thi). */
export interface VocabLearnEntry {
  id: string;
  w: string;
  pos: 'n' | 'v' | 'adj' | 'adv' | 'conj' | 'prep' | 'pron' | 'phr.v' | 'expr' | 'idiom';
  vi: string;
  topic: string;
  ex?: string;
}

export interface VocabLearnData {
  words: VocabLearnEntry[];
  phrases: VocabLearnEntry[];
}

export interface ExamBundle extends BaseMeta {
  n: number;
  w: Record<string, WritingSpeakingTask>;
  s: Record<string, WritingSpeakingTask>;
}

export type AnyItemData =
  | GrammarItem
  | ReadingP1Item
  | ReadingP2Item
  | ReadingP3Item
  | ReadingP4Item
  | ListeningP1Item
  | ListeningP2Item
  | ListeningP3Item
  | ListeningP4Item
  | ListeningP5Item
  | VocabItem
  | SpeakingTopicItem
  | WritingSpeakingTask
  | WritingClubP1Item
  | WritingClubP2Item
  | WritingClubP3Item
  | WritingClubP4Item;

export interface RunItem {
  t: PartCode;
  d: AnyItemData;
  a: Record<string, number | string | undefined>;
  ord?: number[];
  /** r2: thứ tự câu người dùng đã chạm xếp vào ô (chỉ số gốc trong d.s), theo đúng vị trí ô. */
  placed?: (number | undefined)[];
  checked?: boolean;
  plays?: number;
  /** l3: phát bản đảo vai. Đáp án a vẫn lưu chỉ số vai theo transcript gốc. */
  audioFlipped?: boolean;
}

export interface RunSection {
  k: SkillCode;
  min: number;
  items: RunItem[];
}

export interface StoredItem {
  t: PartCode;
  id: string;
  a: Record<string, number | string | undefined>;
  ord?: number[];
  placed?: (number | undefined)[];
  audioFlipped?: boolean;
}

export type MockMode = 'standard' | 'mixed';

export type MockId = '5' | '30' | '60' | 'quick' | 'short' | 'full';

export interface HistoryEntry {
  n: string;
  d: string;
  at: string;
  sc: Partial<Record<SkillCode, number>>;
  sum: Partial<Record<SkillCode, [number, number]>>;
  pend: SkillCode[];
  items: StoredItem[];
  /** Mã đề thi thử ('5'/'30'/'60'/'full') nếu đây là lượt làm thi thử — dùng để
   * biết bài ngắn (Nhanh/Vừa/Dài) và không coi điểm/CEFR là chính xác như "full". */
  mockId?: MockId;
  mockMode?: MockMode;
}

export interface UserState {
  hist: HistoryEntry[];
  done: Record<string, 1>;
  ratio: number;
  mockMode?: MockMode;
  /** Vị trí hiển thị (0=A,1=B,2=C) của đáp án đúng ở lần làm gần nhất, theo id câu hỏi. */
  lastPos?: Record<string, number>;
}

export interface ActiveSession {
  name: string;
  secs: Array<{
    k: SkillCode;
    min: number;
    items: Array<{
      t: PartCode;
      id: string;
      a: Record<string, number | string | undefined>;
      ord?: number[];
      placed?: (number | undefined)[];
      checked?: boolean;
      plays?: number;
      audioFlipped?: boolean;
    }>;
  }>;
  s: number;
  i: number;
  end: number;
  t0: number;
  tAll?: number;
  mock: boolean;
  key?: string;
  mockId?: MockId;
  mockMode?: MockMode;
  nav?: RunState['nav'];
  devil?: RunState['devil'];
}

export interface RunState {
  name: string;
  secs: RunSection[];
  s: number;
  i: number;
  end: number;
  t0: number;
  /** Mốc bắt đầu toàn bộ bài thi (không đổi khi sang phần mới) — dùng cho đồng hồ đếm tổng. */
  tAll?: number;
  done: boolean;
  mock: boolean;
  key?: string;
  mockId?: MockId;
  mockMode?: MockMode;
  h?: HistoryEntry;
  pend: SkillCode[];
  sum: Partial<Record<SkillCode, [number, number]>>;
  /** Chủ đề đang luyện (bài luyện tập Kỹ năng, không dùng cho Thi thử) — để màn kết quả
   * biết đường điều hướng "Bài tập tiếp theo" / chọn phiên bản khác của cùng chủ đề. */
  nav?: {
    t: PartCode; topicN: string; verIdx?: number; verCount?: number;
    grammarOrder?: string[];
    grammarReturn?: 'knowledge';
  };
  /** Đánh dấu phiên này là 1 bài kiểm tra bắt buộc của "Lộ trình ma quỷ" — dùng để
   * tự chấm đạt/chưa đạt và điều hướng quay lại đúng màn lộ trình khi thoát/xem kết quả. */
  devil?: { day: number; skill: 'g' | 'r' | 'l' | 'w' | 's' };
}
