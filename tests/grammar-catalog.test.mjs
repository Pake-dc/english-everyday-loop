import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const read = async (file) => JSON.parse(await readFile(resolve(root, file), 'utf8'));
const [source, proposal, theory, grammar] = await Promise.all([
  read('src/grammarCatalog.json'),
  read('tasks/dot50/grammarCatalog.proposed.json'),
  read('public/data/grammar_theory.json'),
  read('public/data/grammar.json'),
]);
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input) => {
  assert.match(String(input), /^\.\/data\/[\w.-]+\.json$/);
  return new Response(await readFile(resolve(root, 'public', String(input).slice(2)), 'utf8'));
};
const server = await createServer({ root, appType: 'custom', logLevel: 'silent', server: { middlewareMode: true } });
after(async () => {
  globalThis.fetch = originalFetch;
  await server.close();
});
const { getTopics, loadPartData, pickFromPool } = await server.ssrLoadModule('/src/data.ts');
const {
  bankById, clusterTopics, grammarClusters, grammarGroups, matchingGrammarClusters, resolveGrammarTopic, scopedGrammarPool,
} = await server.ssrLoadModule('/src/grammarCatalog.ts');
const topics = await getTopics('g');
const byName = new Map(topics.map((topic) => [topic.n, topic]));
const lessons = grammarClusters.flatMap((cluster) => cluster.lessons);
const byLesson = new Map(theory.map((lesson) => [lesson.id, lesson]));
const practiceRows = grammarClusters.flatMap((cluster) => cluster.practice);
const bankList = practiceRows.flatMap((row) => row.banks);
const unique = (values, label) => assert.equal(new Set(values).size, values.length, `Trùng ${label}`);

test('catalog preserves the reviewed mapping, and every source lesson and usage is covered once', () => {
  for (const group of proposal.groups) for (const cluster of group.clusters) delete cluster.brief;
  // Bank `count` is a live derived number (it tracks grammar.json, which keeps being cleaned up —
  // e.g. Đợt 50b removed 129 ngpgt "situational" questions that didn't match the real Aptis format),
  // not part of the reviewed structure. Strip it from both sides before comparing the rest unchanged.
  const stripCounts = (original) => {
    const doc = structuredClone(original);
    for (const group of doc.groups) for (const cluster of group.clusters) for (const row of cluster.practice)
      for (const bank of row.banks) delete bank.count;
    delete doc.expected.questions;
    return doc;
  };
  assert.deepEqual(stripCounts(source), stripCounts(proposal));
  assert.equal(grammarGroups.length, source.expected.groups);
  assert.equal(grammarClusters.length, source.expected.clusters);
  assert.equal(lessons.length, source.expected.lessons);
  unique(grammarGroups.map(({ id }) => id), 'mã nhóm');
  unique(grammarClusters.map(({ id }) => id), 'mã cụm');
  unique(lessons.map(({ id }) => id), 'mã bài');
  unique(practiceRows.map(({ id }) => id), 'mã dòng luyện');
  assert.deepEqual(new Set(lessons.map(({ id }) => id)), new Set(byLesson.keys()));
  const keys = [];
  for (const lesson of lessons) {
    const original = byLesson.get(lesson.id);
    assert.equal(original.level, lesson.level, lesson.id);
    assert.equal(original.usages.length, lesson.usageCount, lesson.id);
    for (const usage of original.usages) keys.push(`${lesson.id}:${usage.code}`);
    for (const rowId of lesson.seeUnits) assert.ok(practiceRows.some((row) => row.id === rowId), rowId);
  }
  assert.equal(keys.length, source.expected.usages);
  unique(keys, 'cặp bài và mã thẻ');
  for (const cluster of grammarClusters) for (const ref of cluster.references) {
    const lesson = byLesson.get(ref.lessonId);
    assert.ok(lesson, ref.lessonId);
    if (ref.code) assert.ok(lesson.usages.some((usage) => usage.code === ref.code), `${ref.lessonId}:${ref.code}`);
  }
  assert.deepEqual(['A1–A2', 'B1', 'B2'].map((level) => theory.filter((lesson) => lesson.level === level).length), [36, 55, 17]);
});

test('all practice banks resolve to distinct original topic groups with unchanged question IDs', () => {
  assert.equal(practiceRows.length, source.expected.rows);
  assert.equal(bankList.length, source.expected.banks);
  assert.equal(new Set(bankList.map(({ cat }) => cat)).size, source.expected.legacyCats);
  assert.equal(bankList.filter(({ lvl }) => lvl === 'basic').length, 60);
  assert.equal(bankList.filter(({ lvl }) => lvl === 'advanced').length, 47);
  unique(bankList.map(({ id }) => id), 'mã bộ');
  unique(bankList.map(({ cat, lvl }) => JSON.stringify([cat, lvl])), 'cặp chủ đề và mức');
  assert.deepEqual(new Set(bankList.map(({ n }) => n)), new Set(byName.keys()));
  const questionIds = [];
  for (const bank of bankList) {
    const topic = resolveGrammarTopic(bank.id, byName);
    assert.equal(topic, byName.get(bank.n), bank.id);
    assert.equal(topic.cat, bank.cat, bank.id);
    assert.equal(topic.lvl, bank.lvl, bank.id);
    assert.equal(topic.items.length, bank.count, bank.id);
    questionIds.push(...topic.items.map(({ id }) => id));
  }
  assert.equal(questionIds.length, source.expected.questions);
  unique(questionIds, 'mã câu hỏi luyện');
  assert.deepEqual(new Set(questionIds), new Set(grammar.filter((item) => !item.duplicateOf).map(({ id }) => id)));
});

test('every legacy theory link resolves exactly before aliases, and duplicate links collapse by bank', () => {
  let total = 0;
  let missingBefore = 0;
  let uniquePairs = 0;
  const additional = [];
  for (const entry of lessons) {
    const lesson = byLesson.get(entry.id);
    const raw = [lesson.relatedTopic, ...(lesson.moreTopics ?? [])].filter(Boolean);
    total += raw.length;
    missingBefore += raw.filter((name) => !byName.has(name)).length;
    const names = new Set(raw.map((name) => {
      const topic = resolveGrammarTopic(name, byName);
      assert.ok(topic, `${lesson.id}: ${name}`);
      return topic.n;
    }));
    uniquePairs += names.size;
    assert.deepEqual(names, new Set(entry.bankIds.map((id) => bankById.get(id)?.n)), entry.id);
    for (const id of entry.addBankIds) {
      assert.ok(resolveGrammarTopic(id, byName), id);
      assert.ok(!names.has(bankById.get(id).n), id);
      additional.push(`${entry.id}:${id}`);
    }
  }
  assert.equal(total, 119);
  assert.equal(missingBefore, 31);
  assert.equal(uniquePairs, 118);
  assert.deepEqual(new Set(additional), new Set(['ktB_02:p097', 'kt_02:p090', 'egu_17:p067']));
  assert.equal(resolveGrammarTopic('Nâng cao · Liên từ', byName).n, 'Nâng cao · Liên từ');
  assert.equal(resolveGrammarTopic('Nâng cao · Từ nối/Liên từ', byName).n, 'Từ nối/Liên từ · Nâng cao');
  assert.equal(resolveGrammarTopic('g50-missing', byName), undefined);
});

test('catalog search deduplicates clusters and scoped practice samples only the requested level', async () => {
  for (const query of ['hien tai don', 'Hiện tại đơn', 'present simple', 'p073']) {
    const found = matchingGrammarClusters(query, null);
    assert.ok(found.some(({ cluster }) => cluster.id === 'g03a'), query);
    unique(found.map(({ cluster }) => cluster.id), 'cụm tìm được');
  }
  assert.deepEqual(clusterTopics(topics, 'g03a', 'basic').map((topic) => topic.items.length), [14, 20, 13, 20]);
  assert.deepEqual(clusterTopics(topics, 'g03a', 'advanced').map((topic) => topic.items.length), [27, 23]);
  const pool = scopedGrammarPool(await loadPartData('g'), topics, 'g03a', 'advanced');
  const ids = new Set([...pool.own, ...pool.real].map(({ id }) => id));
  assert.equal(ids.size, 50);
  const selected = pickFromPool(pool.own, pool.real, 30, 100);
  assert.equal(selected.length, 30);
  unique(selected.map(({ id }) => id), 'mã câu trộn');
  assert.ok(selected.every(({ id }) => ids.has(id)));
  const extra = { ...topics[0], n: 'Chủ đề mới' };
  assert.deepEqual(clusterTopics([...topics, extra], null, 'all'), [extra]);
});
