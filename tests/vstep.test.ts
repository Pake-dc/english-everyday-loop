import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { buildCatalog, examSections } from '../src/vstep/data';
import { level, overall, rawToTen, roundHalf, scoreAttempt, writingScore } from '../src/vstep/scoring';
import type { Attempt } from '../src/vstep/types';

const json = (f: string) => JSON.parse(readFileSync(`public/data/vstep/${f}`, 'utf8'));
const cat = buildCatalog((json('index.json') as Array<{ id: string }>).map((t) => json(`${t.id}.json`)), json('banks.json'));

test('làm tròn và quy đổi bậc theo QĐ 729', () => {
  assert.deepEqual([3.74, 3.75, 5.25, 5.75].map(roundHalf), [3.5, 4, 5.5, 6]);
  assert.equal(rawToTen(28, 35), 8);
  assert.equal(writingScore(6, 7.5), 7);
  assert.equal(overall([4, 4, 4, 3]), 4);
  assert.equal(overall([4, 4, 4]), null);
  assert.deepEqual([3.5, 4, 5.5, 6, 8, 8.5].map(level), ['Dưới bậc 3', 'Bậc 3 (B1)', 'Bậc 3 (B1)', 'Bậc 4 (B2)', 'Bậc 4 (B2)', 'Bậc 5 (C1)']);
});

test('mỗi đề đủ cấu trúc và đủ file nghe', () => {
  for (const t of cat.tests) {
    const count = (ids: string[]) => ids.reduce((n, id) => { const u = cat.units.get(id)!; return n + ('q' in u ? u.q.length : 0); }, 0);
    assert.equal(count(t.L), 35);
    assert.equal(count(t.R), 40);
    assert.equal(t.W.length, 2);
    assert.equal(t.S.length, 3);
    for (const id of t.L) assert.ok(existsSync(`public/data/vstep/audio/${id}.m4a`), `thiếu audio ${id}`);
  }
  const ids = [...cat.units.values()].flatMap((u) => ('q' in u ? u.q.map((q) => q.id) : []));
  assert.equal(new Set(ids).size, ids.length);
});

test('chấm cả bài: đúng hết Nghe, Đọc; Viết/Nói chờ điểm', () => {
  const sections = examSections(cat.tests[0], ['L', 'R', 'W', 'S']);
  const answers: Record<string, number> = {};
  for (const u of cat.units.values()) if ('q' in u) for (const q of u.q) answers[q.id] = q.a;
  const att: Attempt = { id: 'x', at: 0, name: 'x', skills: ['L', 'R', 'W', 'S'], sections, answers, texts: { t1_w1: 'a', t1_w2: 'b' }, marks: {} };
  assert.deepEqual(scoreAttempt(att, cat.units).map((r) => r.score), [10, 10, null, null]);
  att.marks = { t1_w1: 6, t1_w2: 7.5, speaking: 8 };
  assert.deepEqual(scoreAttempt(att, cat.units).map((r) => r.score), [10, 10, 7, 8]);
  att.texts = {}; att.marks = {};
  assert.equal(scoreAttempt(att, cat.units)[2].score, 0);
});
