import { useEffect, useState } from 'react';
import { clusterById, grammarGroups, type GrammarLevel } from './grammarCatalog';
import type { Exam } from './components/Navigation';

export interface GrammarPosition {
  group: string | null;
  cluster: string | null;
  lesson: string | null;
  card: string | null;
  usageGroup: string | null;
  lookup: string;
  query: string;
  theoryLevel: string | null;
  practiceLevel: GrammarLevel;
  roadmap: boolean;
  openParts: string[];
  row: string | null;
  bankLevel: GrammarLevel;
  scroll: number;
  listScroll: number;
  indexScroll: number;
  theoryScroll: number;
  practiceScroll: number;
  entry: 'knowledge' | 'practice';
}

const initial: GrammarPosition = {
  group: null, cluster: null, lesson: null, card: null, usageGroup: null, lookup: '', query: '',
  theoryLevel: null, practiceLevel: 'all', roadmap: false, openParts: [],
  row: null, bankLevel: 'all', scroll: 0, listScroll: 0, indexScroll: 0, theoryScroll: 0, practiceScroll: 0, entry: 'knowledge',
};

export function useGrammarPosition(exam: Exam) {
  const key = `english_everyday_grammar_nav_${exam.toLowerCase()}_v1`;
  const [position, setPosition] = useState<GrammarPosition>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Partial<GrammarPosition> | null;
      return {
        ...initial, ...saved,
        group: grammarGroups.some(({ id }) => id === saved?.group) ? saved!.group! : null,
        cluster: saved?.cluster === 'unassigned' || (saved?.cluster && clusterById.has(saved.cluster)) ? saved.cluster : null,
        openParts: Array.isArray(saved?.openParts) ? saved.openParts : [],
      };
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(position)); } catch { /* Navigation still works in memory. */ }
  }, [key, position]);
  return [position, setPosition] as const;
}
