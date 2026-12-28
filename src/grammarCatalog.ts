import catalog from './grammarCatalog.json';
import type { TopicGroup } from './data';

export const grammarGroups = catalog.groups;
export type GrammarGroup = typeof grammarGroups[number];
export type GrammarCluster = GrammarGroup['clusters'][number];
export type GrammarBank = GrammarCluster['practice'][number]['banks'][number];
export type GrammarLevel = 'all' | 'basic' | 'advanced';

export const grammarClusters = grammarGroups.flatMap((group) => group.clusters);
export const grammarCounts = `${grammarGroups.length} nhóm · ${grammarClusters.length} cụm`;
export const clusterById = new Map(grammarClusters.map((cluster) => [cluster.id, cluster]));
export const lessonById = new Map(grammarClusters.flatMap((cluster) =>
  cluster.lessons.map((lesson) => [lesson.id, lesson] as const)));
export const practiceRowById = new Map(grammarGroups.flatMap((group) => group.clusters.flatMap((cluster) =>
  cluster.practice.map((row) => [row.id, { group, cluster, row }] as const))));
export const lessonClusterById = new Map(grammarGroups.flatMap((group) => group.clusters.flatMap((cluster) =>
  cluster.lessons.map((lesson) => [lesson.id, { group, cluster }] as const))));
export const bankById = new Map(grammarClusters.flatMap((cluster) =>
  cluster.practice.flatMap((row) => row.banks.map((bank) => [bank.id, bank] as const))));
const bankByName = new Map([...bankById.values()].map((bank) => [bank.n, bank]));
const aliases = new Map(Object.entries(catalog.legacyAliases));

export function searchKey(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

export function matchesGrammarSearch(query: string, texts: string[]) {
  const keywords = searchKey(query).trim().split(/\s+/).filter(Boolean);
  const text = texts.map(searchKey).join(' ');
  return keywords.every((keyword) => text.includes(keyword));
}

export function matchingGrammarClusters(query: string, theoryLevel: string | null, practiceLevel?: GrammarLevel) {
  return grammarGroups.flatMap((group) => group.clusters.filter((cluster) => {
    const lessons = cluster.lessons.filter((lesson) => !theoryLevel || lesson.level === theoryLevel);
    const rows = cluster.practice.filter((row) => row.banks.some((bank) => !practiceLevel || practiceLevel === 'all' || bank.lvl === practiceLevel));
    if (practiceLevel ? !rows.length : !lessons.length) return false;
    return matchesGrammarSearch(query, [
      group.id, group.title, cluster.id, cluster.title, ...cluster.search,
      ...lessons.flatMap((lesson) => [lesson.id, lesson.title, lesson.oldTitle]),
      ...rows.flatMap((row) => [row.id, row.title, ...row.banks.flatMap((bank) => [bank.id, bank.n, bank.cat])]),
    ]);
  }).map((cluster) => ({ group, cluster })));
}

export function grammarBankFor(raw: string) {
  return bankByName.get(raw) ?? bankById.get(raw) ?? bankByName.get(aliases.get(raw) ?? '');
}

export function resolveGrammarTopic(raw: string, byName: ReadonlyMap<string, TopicGroup>) {
  return byName.get(raw) ?? byName.get(grammarBankFor(raw)?.n ?? aliases.get(raw) ?? '');
}

export function grammarClusterForBank(name: string) {
  return grammarClusters.find((cluster) => cluster.practice.some((row) => row.banks.some((bank) => bank.n === name)));
}

export function clusterTopics(topics: TopicGroup[], clusterId: string | null, level: GrammarLevel) {
  const cluster = clusterId ? clusterById.get(clusterId) : undefined;
  const byName = new Map(topics.map((topic) => [topic.n, topic]));
  const ordered = cluster
    ? cluster.practice.flatMap((row) => row.banks).flatMap((bank) => {
        const topic = byName.get(bank.n);
        return topic && topic.cat === bank.cat && topic.lvl === bank.lvl ? [topic] : [];
      })
    : topics.filter((topic) => !bankByName.has(topic.n));
  return ordered.filter((topic) => level === 'all' || topic.lvl === level);
}

export function aptisGrammarHref(topic: string) {
  return `../?${new URLSearchParams({ grammarTopic: topic })}`;
}

export function scopedGrammarPool(pool: { own: TopicGroup['items']; real: TopicGroup['items'] }, topics: TopicGroup[], clusterId: string, level: GrammarLevel) {
  const ids = new Set(clusterTopics(topics, clusterId, level).flatMap((topic) => topic.items.map((item) => item.id)));
  return {
    own: pool.own.filter((item) => ids.delete(item.id)),
    real: pool.real.filter((item) => ids.delete(item.id)),
  };
}
