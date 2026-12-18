import React, { useEffect, useMemo, useState } from 'react';
import { loadVocabLearn, loadVocabSynonymLinks, shuf } from '../data';
import type { VocabLearnData, VocabLearnEntry } from '../types';

const STORE_KEY = 'aptis_vocab_learn_v1';
const BATCH_SIZE = 20;

type Group = 'words' | 'phrases';
type Screen = 'groups' | 'quiz' | 'summary' | 'browse';
type Dir = 'enVi' | 'viEn';

interface Question {
  entry: VocabLearnEntry;
  dir: Dir;
  options: VocabLearnEntry[];
  correctIdx: number;
}

interface Store {
  learned: Record<Group, string[]>;
  batch: Record<Group, string[] | null>;
}

const POS_LABEL: Record<string, string> = {
  n: 'danh từ',
  v: 'động từ',
  adj: 'tính từ',
  adv: 'trạng từ',
  conj: 'liên từ',
  prep: 'giới từ',
  'phr.v': 'cụm động từ',
  expr: 'cụm từ',
};

function loadStore(): Store {
  const def: Store = { learned: { words: [], phrases: [] }, batch: { words: null, phrases: null } };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      learned: {
        words: Array.isArray(parsed?.learned?.words) ? parsed.learned.words : [],
        phrases: Array.isArray(parsed?.learned?.phrases) ? parsed.learned.phrases : [],
      },
      batch: {
        words: Array.isArray(parsed?.batch?.words) ? parsed.batch.words : null,
        phrases: Array.isArray(parsed?.batch?.phrases) ? parsed.batch.phrases : null,
      },
    };
  } catch {
    return def;
  }
}

function saveStore(s: Store): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    // ignore quota errors
  }
}

function pickBatch(pool: VocabLearnEntry[], learnedIds: Set<string>): string[] {
  if (pool.length <= BATCH_SIZE) return shuf(pool).map((x) => x.id);
  const fresh = shuf(pool.filter((x) => !learnedIds.has(x.id)));
  const done = shuf(pool.filter((x) => learnedIds.has(x.id)));
  return [...fresh, ...done].slice(0, BATCH_SIZE).map((x) => x.id);
}

function buildQuestions(batchItems: VocabLearnEntry[]): Question[] {
  const qs: Question[] = [];
  for (const entry of batchItems) {
    for (const dir of ['enVi', 'viEn'] as Dir[]) {
      const others = shuf(batchItems.filter((x) => x.id !== entry.id)).slice(0, 3);
      const options = shuf([entry, ...others]);
      qs.push({ entry, dir, options, correctIdx: options.findIndex((o) => o.id === entry.id) });
    }
  }
  return shuf(qs);
}

const PageHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div className="top row">
    <button type="button" aria-label="Quay lại" onClick={onBack}>
      ←
    </button>
    <b className="grow">{title}</b>
  </div>
);

export const VocabLearn: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [data, setData] = useState<VocabLearnData | null>(null);
  const [synonyms, setSynonyms] = useState<Record<string, string[]>>({});
  const [err, setErr] = useState<string | null>(null);
  const [store, setStore] = useState<Store>(loadStore);

  const [screen, setScreen] = useState<Screen>('groups');
  const [group, setGroup] = useState<Group | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([loadVocabLearn(), loadVocabSynonymLinks()])
      .then(([vl, syn]) => {
        if (!alive) return;
        setData(vl);
        setSynonyms(syn);
      })
      .catch(() => alive && setErr('Không tải được dữ liệu từ vựng.'));
    return () => {
      alive = false;
    };
  }, []);

  const pool = (g: Group): VocabLearnEntry[] => (data ? data[g] : []);
  const learnedSet = (g: Group) => new Set(store.learned[g]);

  const toggleLearned = (g: Group, id: string) => {
    setStore((prev) => {
      const cur = new Set(prev.learned[g]);
      if (cur.has(id)) cur.delete(id);
      else cur.add(id);
      const next = { ...prev, learned: { ...prev.learned, [g]: [...cur] } };
      saveStore(next);
      return next;
    });
  };

  const startQuizFor = (g: Group, batchIds: string[]) => {
    const items = pool(g).filter((x) => batchIds.includes(x.id));
    setQuestions(buildQuestions(items));
    setQi(0);
    setPicked(null);
    setScore(0);
    setWrongIds([]);
    setScreen('quiz');
  };

  const openGroup = (g: Group) => {
    setGroup(g);
    const items = pool(g);
    let batchIds = store.batch[g];
    if (!batchIds || !batchIds.length || batchIds.some((id) => !items.find((x) => x.id === id))) {
      batchIds = pickBatch(items, learnedSet(g));
      const next = { ...store, batch: { ...store.batch, [g]: batchIds } };
      setStore(next);
      saveStore(next);
    }
    startQuizFor(g, batchIds);
  };

  const newBatch = () => {
    if (!group) return;
    const batchIds = pickBatch(pool(group), learnedSet(group));
    const next = { ...store, batch: { ...store.batch, [group]: batchIds } };
    setStore(next);
    saveStore(next);
    startQuizFor(group, batchIds);
  };

  const retryBatch = () => {
    if (!group) return;
    const batchIds = store.batch[group] || [];
    startQuizFor(group, batchIds);
  };

  const answer = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const q = questions[qi];
    if (idx === q.correctIdx) {
      setScore((s) => s + 1);
    } else {
      setWrongIds((w) => [...w, q.entry.id]);
    }
  };

  const next = () => {
    if (qi + 1 < questions.length) {
      setQi((i) => i + 1);
      setPicked(null);
    } else {
      setScreen('summary');
    }
  };

  const groupLabel = (g: Group) => (g === 'words' ? 'Từ đơn' : 'Cụm động từ');

  const browseList = useMemo(() => {
    if (!group) return [];
    const items = pool(group);
    const s = search.trim().toLowerCase();
    if (!s) return items;
    return items.filter(
      (it) => it.w.toLowerCase().includes(s) || it.vi.toLowerCase().includes(s)
    );
  }, [group, data, search]);

  if (err) {
    return (
      <>
        <PageHeader title="Học từ mới" onBack={onClose} />
        <div className="card m">{err}</div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader title="Học từ mới" onBack={onClose} />
        <p className="sub">Đang tải…</p>
      </>
    );
  }

  if (screen === 'groups') {
    return (
      <>
        <PageHeader title="Học từ mới" onBack={onClose} />
        <p className="eyebrow">Sổ tay từ vựng</p>
        <h1>Chọn nhóm để học</h1>
        <p className="sub">
          Khác với mục "Từ vựng" (luyện ghép từ đồng nghĩa) — đây là nơi học từ mới theo lô ngẫu
          nhiên, 2 chiều Anh↔Việt.
        </p>
        <div className="grid2">
          {(['words', 'phrases'] as Group[]).map((g) => {
            const items = pool(g);
            const learnedCount = store.learned[g].length;
            return (
              <button key={g} type="button" className="card sk" onClick={() => openGroup(g)}>
                <span className="grow">
                  <b>{groupLabel(g)}</b>
                  <div className="m">
                    {items.length} mục · Đã thuộc {learnedCount}/{items.length}
                  </div>
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  if (!group) return null;

  if (screen === 'quiz') {
    if (!questions.length) {
      return (
        <>
          <PageHeader title={groupLabel(group)} onBack={() => setScreen('groups')} />
          <div className="card m">Nhóm này chưa có từ nào.</div>
        </>
      );
    }
    const q = questions[qi];
    const prompt = q.dir === 'enVi' ? q.entry.w : q.entry.vi;
    const isLearned = learnedSet(group).has(q.entry.id);
    return (
      <>
        <PageHeader title={groupLabel(group)} onBack={() => setScreen('groups')} />
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="m" style={{ margin: 0 }}>
            Câu {qi + 1}/{questions.length} · {q.dir === 'enVi' ? 'Anh → Việt' : 'Việt → Anh'}
          </p>
          <button type="button" className="tag" onClick={() => setScreen('browse')}>
            Xem danh sách
          </button>
        </div>
        <div className="card">
          <b className="q">{prompt}</b>
        </div>
        {q.options.map((opt, i) => {
          const cls =
            picked === null
              ? ''
              : i === q.correctIdx
                ? 'ok'
                : i === picked
                  ? 'no'
                  : '';
          const label = q.dir === 'enVi' ? opt.vi : opt.w;
          return (
            <button
              key={opt.id}
              type="button"
              className={`opt ${cls}`}
              disabled={picked !== null}
              onClick={() => answer(i)}
            >
              <span className="ltr">{'ABCD'[i]}</span>
              <span className="tx">{label}</span>
              {cls === 'ok' ? <span className="st">✓</span> : cls === 'no' ? <span className="st">✕</span> : null}
            </button>
          );
        })}
        {picked !== null ? (
          <>
            <button
              type="button"
              className="btn alt"
              style={{ marginTop: '0.625rem' }}
              onClick={() => toggleLearned(group, q.entry.id)}
            >
              {isLearned ? '★ Đã thuộc (bấm để bỏ)' : '☆ Đánh dấu đã thuộc'}
            </button>
            <button type="button" className="btn" onClick={next}>
              {qi + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
            </button>
          </>
        ) : null}
      </>
    );
  }

  if (screen === 'summary') {
    const total = questions.length;
    const wrongUnique = [...new Set(wrongIds)]
      .map((id) => pool(group).find((x) => x.id === id))
      .filter(Boolean) as VocabLearnEntry[];
    return (
      <>
        <PageHeader title={groupLabel(group)} onBack={() => setScreen('groups')} />
        <h1>
          Kết quả: {score}/{total}
        </h1>
        <p className="sub">Lô 20 từ này vẫn giữ nguyên cho tới khi bạn bấm "Lấy nhóm từ mới".</p>
        {wrongUnique.length ? (
          <>
            <h2>Từ cần ôn lại</h2>
            {wrongUnique.map((it) => (
              <div key={it.id} className="card sec-row">
                <span className="grow">
                  <b>{it.w}</b>
                  <div className="m">
                    ({POS_LABEL[it.pos] || it.pos}) {it.vi}
                  </div>
                </span>
                <button type="button" className="tag" onClick={() => toggleLearned(group, it.id)}>
                  {learnedSet(group).has(it.id) ? '★' : '☆'}
                </button>
              </div>
            ))}
          </>
        ) : (
          <p className="card m">Không sai câu nào 🎉</p>
        )}
        <button type="button" className="btn alt" onClick={retryBatch}>
          Làm lại lô này
        </button>
        <button type="button" className="btn" onClick={newBatch}>
          Lấy nhóm từ mới
        </button>
      </>
    );
  }

  // screen === 'browse'
  const allLearned = pool(group).length > 0 && pool(group).every((x) => learnedSet(group).has(x.id));
  return (
    <>
      <PageHeader title={`${groupLabel(group)} · Danh sách`} onBack={() => setScreen('quiz')} />
      {allLearned ? <p className="card m">Bạn đã thuộc hết nhóm này, có thể ôn lại ngẫu nhiên 🎉</p> : null}
      <input
        type="text"
        placeholder="Tìm theo từ hoặc nghĩa…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '0.625rem' }}
      />
      {browseList.map((it) => {
        const syn = synonyms[it.w.toLowerCase()];
        const isOpen = expanded === it.id;
        return (
          <div key={it.id} className="card" onClick={() => setExpanded(isOpen ? null : it.id)}>
            <div className="row">
              <span className="grow">
                <b>{it.w}</b>
                <div className="m">
                  ({POS_LABEL[it.pos] || it.pos}) {it.vi}
                </div>
              </span>
              <button
                type="button"
                className="tag"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLearned(group, it.id);
                }}
              >
                {learnedSet(group).has(it.id) ? '★' : '☆'}
              </button>
            </div>
            {isOpen ? (
              <div className="m" style={{ marginTop: 6 }}>
                {it.ex ? <div>Ví dụ: {it.ex}</div> : <div>(chưa có ví dụ)</div>}
                {syn && syn.length ? (
                  <div>💡 Từ đồng nghĩa hay gặp trong đề: {syn.join(', ')}</div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
};
