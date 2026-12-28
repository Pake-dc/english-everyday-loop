import type { DevilDay } from './grammarCatalog';
import type { PartCode } from './types';

export const DEVIL_KEY = 'aptis_devil_v2';
/** Ngưỡng đạt cho Ngữ pháp/Đọc/Nghe (bài có đáp án đúng/sai rõ ràng, chấm tự động). */
export const DEVIL_PASS_RATIO = 0.8;

export type DevilSkill = 'g' | 'r' | 'l' | 'w' | 's';

export const DEVIL_SKILLS: Array<{ skill: DevilSkill; label: string; scored: boolean }> = [
  { skill: 'g', label: 'Ngữ pháp', scored: true },
  { skill: 'r', label: 'Đọc', scored: true },
  { skill: 'l', label: 'Nghe', scored: true },
  { skill: 'w', label: 'Viết', scored: false },
  { skill: 's', label: 'Nói', scored: false },
];

// Viết/Nói trên web này chưa có AI chấm điểm tự động (phải tự copy bài sang AI ngoài rồi
// nhập điểm tay) — nên "qua bước" với 2 kỹ năng này chỉ đòi hỏi đã nộp bài (bắt buộc nhập
// điểm mới bấm "Tiếp theo" được, xem Runner.tsx), không ép ngưỡng điểm cụ thể.
const DEVIL_READING: PartCode[] = ['r1', 'r2', 'r3', 'r4'];
const DEVIL_LISTENING: PartCode[] = ['l1', 'l2', 'l3', 'l4'];
const DEVIL_WRITING: PartCode[] = ['wc1', 'wc2', 'wc3', 'wc4'];
const DEVIL_SPEAKING: PartCode[] = ['s5'];

/** Mỗi bước xoay vòng qua các Part khác nhau của từng kỹ năng, để 20 bước phủ đủ hết
 * Part 1-4 Đọc/Nghe và cả 4 dạng bài Viết, thay vì lặp lại mãi 1 dạng. */
export function devilTaskPart(day: DevilDay, skill: Exclude<DevilSkill, 'g'>): PartCode {
  const list =
    skill === 'r' ? DEVIL_READING : skill === 'l' ? DEVIL_LISTENING : skill === 'w' ? DEVIL_WRITING : DEVIL_SPEAKING;
  return list[(day.n - 1) % list.length];
}

export interface DevilTaskState {
  pass: boolean;
  attempts: number;
  /** % câu đúng lần gần nhất (0-100) — chỉ có với Ngữ pháp/Đọc/Nghe. */
  lastScorePct?: number;
}

export interface DevilProgress {
  /** id bài lý thuyết đã tự đánh dấu "Đã đọc xong". */
  lessonsRead: Record<string, true>;
  /** khoá `${day}:${skill}` → trạng thái bài kiểm tra bắt buộc của bước đó. */
  tasks: Record<string, DevilTaskState>;
}

function emptyProgress(): DevilProgress {
  return { lessonsRead: {}, tasks: {} };
}

export function loadDevilProgress(): DevilProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(DEVIL_KEY) ?? 'null') as Partial<DevilProgress> | null;
    if (raw && typeof raw === 'object') {
      return {
        lessonsRead: raw.lessonsRead && typeof raw.lessonsRead === 'object' ? raw.lessonsRead : {},
        tasks: raw.tasks && typeof raw.tasks === 'object' ? raw.tasks : {},
      };
    }
  } catch {
    // bỏ qua, dùng tiến trình rỗng
  }
  return emptyProgress();
}

export function saveDevilProgress(p: DevilProgress): void {
  try {
    localStorage.setItem(DEVIL_KEY, JSON.stringify(p));
  } catch {
    // vẫn dùng được trong phiên này dù không lưu được
  }
}

export function taskKey(day: number, skill: DevilSkill): string {
  return `${day}:${skill}`;
}

/** Ghi nhận 1 lần làm bài kiểm tra của bước — không hạ "đã đạt" xuống "chưa đạt" nếu
 * trước đó đã từng đạt (để không khoá lại bước đã qua chỉ vì luyện lại điểm thấp hơn). */
export function recordDevilTaskResult(
  p: DevilProgress,
  day: number,
  skill: DevilSkill,
  pass: boolean,
  lastScorePct?: number
): DevilProgress {
  const key = taskKey(day, skill);
  const prev = p.tasks[key];
  return {
    ...p,
    tasks: {
      ...p.tasks,
      [key]: { pass: Boolean(prev?.pass) || pass, attempts: (prev?.attempts ?? 0) + 1, lastScorePct },
    },
  };
}

export function isDayTheoryDone(p: DevilProgress, day: DevilDay): boolean {
  return day.lessons.every((l) => p.lessonsRead[l.id]);
}

export function isDayComplete(p: DevilProgress, day: DevilDay): boolean {
  return isDayTheoryDone(p, day) && DEVIL_SKILLS.every(({ skill }) => p.tasks[taskKey(day.n, skill)]?.pass);
}
