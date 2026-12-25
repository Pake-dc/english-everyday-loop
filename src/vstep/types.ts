export type Skill = 'L' | 'R' | 'W' | 'S';

export interface Question { id: string; q: string; o: string[]; a: number; e: string }

export interface ListeningClip {
  id: string; part: 1 | 2 | 3; title: string; script: Array<['W' | 'M', string]>; audio: string; q: Question[];
}
export interface Passage { id: string; title: string; level: string; p: string[]; q: Question[] }
export interface WritingTask { id: string; task: 1 | 2; title: string; prompt: string; points?: string[]; sample?: string }
export interface SpeakingTask {
  id: string; part: 1 | 2 | 3; title: string; sample?: string;
  topics?: Array<{ topic: string; qs: string[] }>;
  situation?: string; options?: string[];
  topic?: string; ideas?: string[]; follow?: string[];
}

export type Unit =
  | ({ kind: 'listen' } & ListeningClip)
  | ({ kind: 'read' } & Passage)
  | ({ kind: 'write' } & WritingTask)
  | ({ kind: 'speak' } & SpeakingTask);

export interface TestInfo { id: string; title: string; L: string[]; R: string[]; W: string[]; S: string[] }
export interface Catalog { units: Map<string, Unit>; tests: TestInfo[] }

export interface Section { skill: Skill; minutes: number; units: string[] }

export interface Session {
  id: string;
  mode: 'practice' | 'exam';
  name: string;
  sections: Section[];
  si: number;
  ui: number;
  /** Mốc hết giờ của phần hiện tại (ms); 0 = không giới hạn (luyện tập). */
  end: number;
  answers: Record<string, number>;
  texts: Record<string, string>;
  flags: Record<string, boolean>;
  /** Thi thử: audio đã nghe hết (không cho nghe lại) và vị trí đang nghe dở. */
  played: Record<string, boolean>;
  pos: Record<string, number>;
  checked: Record<string, boolean>;
}

export interface Attempt {
  id: string;
  at: number;
  name: string;
  skills: Skill[];
  sections: Section[];
  answers: Record<string, number>;
  texts: Record<string, string>;
  /** Điểm Viết/Nói tự nhập (thang 10), theo id đề. */
  marks: Record<string, number>;
}

export interface Store {
  hist: Attempt[];
  /** Kết quả tốt nhất khi luyện: id -> [số đúng, tổng] (Viết/Nói: [1,1] = đã làm). */
  best: Record<string, [number, number]>;
  drafts: Record<string, string>;
}
