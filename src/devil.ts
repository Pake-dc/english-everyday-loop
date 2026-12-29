import type { DevilDay } from './grammarCatalog';
import type { PartCode } from './types';

export const DEVIL_KEY = 'aptis_devil_v2';
/** Ngưỡng đạt cho Ngữ pháp/Đọc/Nghe (bài có đáp án đúng/sai rõ ràng, chấm tự động). */
export const DEVIL_PASS_RATIO = 0.9;
/** Số từ/cụm từ mới tối thiểu phải học (đánh dấu "Đã thuộc") trong 1 lượt để tính đạt
 * nhiệm vụ Từ vựng của bước — không chỉ cần học 1 từ cho có, phải đủ bắt buộc như các
 * kỹ năng khác. */
export const DEVIL_VOCAB_MIN_NEW = 5;
/** 3 mức lộ trình — cùng 20 bước/nội dung A2→B2 như nhau, chỉ khác mật độ số bước dồn
 * vào mỗi ngày (7 ngày dồn nặng nhất, 30 ngày thong thả nhất, có ngày nghỉ). */
export const DEVIL_TRACKS = [7, 15, 30] as const;
export type DevilTrackLen = (typeof DEVIL_TRACKS)[number];

/** Chia đều `totalSteps` bước vào `trackDays` ngày theo thứ tự — ngày nào không có bước
 * nào là "ngày nghỉ". Ví dụ 20 bước / 7 ngày → mỗi ngày ~3 bước; 20 bước / 30 ngày →
 * xen kẽ 1 bước rồi 1 ngày nghỉ. */
export function buildDayGroups(totalSteps: number, trackDays: number): number[][] {
  const groups: number[][] = Array.from({ length: trackDays }, () => []);
  for (let step = 1; step <= totalSteps; step++) {
    const dayIdx = Math.floor(((step - 1) * trackDays) / totalSteps);
    groups[dayIdx].push(step);
  }
  return groups;
}
/** Tỉ lệ câu "Bám sát" (đề thật) khi chọn câu cho 1 bài kiểm tra — cố định 50/50, không
 * theo tỉ lệ cài đặt chung của Thi thử, để ngày nào cũng xen kẽ đủ cả 2 loại: vừa quen
 * đúng dạng đề thật (Bám sát), vừa luyện thêm nội dung mở rộng (Mở rộng). */
export const DEVIL_MIX_RATIO = 50;

export type DevilSkill = 'g' | 'r' | 'l' | 'w' | 's' | 'v';

export const DEVIL_SKILLS: Array<{ skill: DevilSkill; label: string; scored: boolean }> = [
  { skill: 'g', label: 'Ngữ pháp', scored: true },
  { skill: 'r', label: 'Đọc', scored: true },
  { skill: 'l', label: 'Nghe', scored: true },
  { skill: 'w', label: 'Viết', scored: false },
  { skill: 's', label: 'Nói', scored: false },
  { skill: 'v', label: 'Từ vựng', scored: false },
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
  /** id các câu đã ra ở những lần làm trước — để lần làm lại ưu tiên ra câu mới, không trùng. */
  seenIds?: string[];
}

export interface DevilProgress {
  /** id bài lý thuyết đã tự đánh dấu "Đã đọc xong". */
  lessonsRead: Record<string, true>;
  /** khoá `${day}:${skill}` → trạng thái bài kiểm tra bắt buộc của bước đó. */
  tasks: Record<string, DevilTaskState>;
  /** Mức lộ trình đã chọn (7/15/30 ngày) — null nghĩa là chưa chọn, cần hỏi trước khi
   * vào danh sách bước. */
  trackDays: DevilTrackLen | null;
}

function emptyProgress(): DevilProgress {
  return { lessonsRead: {}, tasks: {}, trackDays: null };
}

export function loadDevilProgress(): DevilProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(DEVIL_KEY) ?? 'null') as Partial<DevilProgress> | null;
    if (raw && typeof raw === 'object') {
      return {
        lessonsRead: raw.lessonsRead && typeof raw.lessonsRead === 'object' ? raw.lessonsRead : {},
        tasks: raw.tasks && typeof raw.tasks === 'object' ? raw.tasks : {},
        trackDays: DEVIL_TRACKS.includes(raw.trackDays as DevilTrackLen) ? (raw.trackDays as DevilTrackLen) : null,
      };
    }
  } catch {
    // bỏ qua, dùng tiến trình rỗng
  }
  return emptyProgress();
}

export function setDevilTrack(p: DevilProgress, trackDays: DevilTrackLen): DevilProgress {
  return { ...p, trackDays };
}

/** Những id đã từng ra ở các lần làm trước của 1 bài kiểm tra — dùng để loại bớt khỏi
 * kho câu hỏi khi làm lại, ưu tiên ra câu mới thay vì lặp lại y hệt lần trước. */
export function seenIdsFor(p: DevilProgress, day: number, skill: DevilSkill): string[] {
  return p.tasks[taskKey(day, skill)]?.seenIds ?? [];
}

/** Ghi thêm các id câu vừa làm vào danh sách "đã ra" của bài kiểm tra này. */
export function addSeenIds(p: DevilProgress, day: number, skill: DevilSkill, ids: string[]): DevilProgress {
  const key = taskKey(day, skill);
  const prev = p.tasks[key];
  const seenIds = [...new Set([...(prev?.seenIds ?? []), ...ids])];
  return {
    ...p,
    tasks: {
      ...p.tasks,
      [key]: { pass: Boolean(prev?.pass), attempts: prev?.attempts ?? 0, lastScorePct: prev?.lastScorePct, seenIds },
    },
  };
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
      [key]: {
        pass: Boolean(prev?.pass) || pass,
        attempts: (prev?.attempts ?? 0) + 1,
        lastScorePct,
        seenIds: prev?.seenIds,
      },
    },
  };
}

export function isDayTheoryDone(p: DevilProgress, day: DevilDay): boolean {
  return day.lessons.every((l) => p.lessonsRead[l.id]);
}

export function isDayComplete(p: DevilProgress, day: DevilDay): boolean {
  return isDayTheoryDone(p, day) && DEVIL_SKILLS.every(({ skill }) => p.tasks[taskKey(day.n, skill)]?.pass);
}
