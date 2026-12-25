import type { Attempt, Skill, Unit } from './types';

/** Làm tròn đến 0,5 (lẻ ,25 → ,5; lẻ ,75 → lên số nguyên) theo QĐ 729/QĐ-BGDĐT. */
export const roundHalf = (x: number) => Math.floor(x * 2 + 0.5 + 1e-9) / 2;

/** Nghe/Đọc: quy đổi tuyến tính số câu đúng sang thang 10 (ước tính của ứng dụng). */
export const rawToTen = (ok: number, total: number) => (total ? roundHalf((ok / total) * 10) : 0);

/** Viết: Task 1 chiếm 1/3, Task 2 chiếm 2/3. */
export const writingScore = (t1: number, t2: number) => roundHalf((t1 + 2 * t2) / 3);

export const overall = (scores: number[]) =>
  scores.length === 4 ? roundHalf(scores.reduce((a, b) => a + b, 0) / 4) : null;

export function level(score: number): 'Dưới bậc 3' | 'Bậc 3 (B1)' | 'Bậc 4 (B2)' | 'Bậc 5 (C1)' {
  if (score >= 8.5) return 'Bậc 5 (C1)';
  if (score >= 6) return 'Bậc 4 (B2)';
  if (score >= 4) return 'Bậc 3 (B1)';
  return 'Dưới bậc 3';
}

export function countCorrect(unit: Unit, answers: Record<string, number>): [number, number] {
  if (unit.kind !== 'listen' && unit.kind !== 'read') return [0, 0];
  return [unit.q.filter((q) => answers[q.id] === q.a).length, unit.q.length];
}

export interface SkillResult { skill: Skill; score: number | null; ok?: number; total?: number }

export function scoreAttempt(att: Attempt, units: Map<string, Unit>): SkillResult[] {
  return att.sections.map(({ skill, units: ids }) => {
    if (skill === 'L' || skill === 'R') {
      let ok = 0, total = 0;
      for (const id of ids) {
        const u = units.get(id);
        if (!u) continue;
        const [a, b] = countCorrect(u, att.answers);
        ok += a; total += b;
      }
      return { skill, ok, total, score: rawToTen(ok, total) };
    }
    if (skill === 'W') {
      const task = (n: 1 | 2) => ids.find((id) => { const u = units.get(id); return u?.kind === 'write' && u.task === n; });
      // Bài bỏ trống được 0 điểm; bài có viết thì chờ người học nhập điểm.
      const mark = (id?: string) => (!id ? undefined : att.marks[id] ?? (att.texts[id]?.trim() ? undefined : 0));
      const a = mark(task(1)), b = mark(task(2));
      return { skill, score: a === undefined || b === undefined ? null : writingScore(a, b) };
    }
    // Nói: giám khảo chấm chung cả 3 phần, nên nhập một điểm.
    return { skill, score: att.marks.speaking ?? null };
  });
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
