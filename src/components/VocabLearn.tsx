import React, { useEffect, useMemo, useState } from 'react';
import { loadVocabLearn, loadVocabSynonymLinks, norm, shuf } from '../data';
import type { VocabLearnData, VocabLearnEntry } from '../types';

const STORE_KEY = 'aptis_vocab_learn_v1';
const SIZES = [30, 50] as const;

type Screen = 'start' | 'quiz' | 'summary' | 'browse';
type Dir = 'enVi' | 'viEn';

interface Question {
  entry: VocabLearnEntry;
  dir: Dir;
  options: VocabLearnEntry[];
  correctIdx: number;
}

interface Store {
  learned: string[];
  batch: string[] | null;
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
  const def: Store = { learned: [], batch: null };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    // Tương thích dữ liệu cũ (bản tách 2 nhóm words/phrases) — gộp lại thành 1 danh sách.
    if (parsed?.learned && !Array.isArray(parsed.learned)) {
      const learned = [...(parsed.learned.words || []), ...(parsed.learned.phrases || [])];
      return { learned, batch: null };
    }
    return {
      learned: Array.isArray(parsed?.learned) ? parsed.learned : [],
      batch: Array.isArray(parsed?.batch) ? parsed.batch : null,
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

function pickBatch(pool: VocabLearnEntry[], learnedIds: Set<string>, size: number): string[] {
  const fresh = shuf(pool.filter((x) => !learnedIds.has(x.id)));
  const done = shuf(pool.filter((x) => learnedIds.has(x.id)));
  const words = new Set<string>();
  const meanings = new Set<string>();
  const ids: string[] = [];
  for (const entry of [...fresh, ...done]) {
    const word = norm(entry.w);
    const meaning = norm(entry.vi);
    if (words.has(word) || meanings.has(meaning)) continue;
    words.add(word);
    meanings.add(meaning);
    ids.push(entry.id);
    if (ids.length === size) break;
  }
  return ids;
}

function meaningKeys(entry: VocabLearnEntry): string[] {
  return entry.vi.replace(/\([^)]*\)/g, '').split(/[,;\/]/).map(norm).filter(Boolean);
}

function buildQuestions(
  batchItems: VocabLearnEntry[], pool: VocabLearnEntry[], dir: Dir,
  synonyms: Record<string, string[]>,
): Question[] {
  return shuf(batchItems).map((entry) => {
    const options = [entry];
    const words = new Set([norm(entry.w), ...(synonyms[entry.w.toLowerCase()] || []).map(norm)]);
    const meanings = new Set(meaningKeys(entry));
    for (const candidate of shuf(pool)) {
      const word = norm(candidate.w);
      const keys = meaningKeys(candidate);
      if (words.has(word) || keys.some((key) => meanings.has(key))) continue;
      if ((synonyms[candidate.w.toLowerCase()] || []).some((syn) => words.has(norm(syn)))) continue;
      options.push(candidate);
      words.add(word);
      keys.forEach((key) => meanings.add(key));
      if (options.length === 6) break;
    }
    const shuffled = shuf(options);
    return { entry, dir, options: shuffled, correctIdx: shuffled.findIndex((o) => o.id === entry.id) };
  });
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

  const [screen, setScreen] = useState<Screen>('start');
  const [batchSize, setBatchSize] = useState<number>(30);
  const [dir, setDir] = useState<Dir>('enVi');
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

  const pool = useMemo<VocabLearnEntry[]>(() => (data ? [...data.words, ...data.phrases] : []), [data]);
  const learnedSet = new Set(store.learned);

  const toggleLearned = (id: string) => {
    setStore((prev) => {
      const cur = new Set(prev.learned);
      if (cur.has(id)) cur.delete(id);
      else cur.add(id);
      const next = { ...prev, learned: [...cur] };
      saveStore(next);
      return next;
    });
  };

  const startQuizFor = (batchIds: string[]) => {
    const items = pool.filter((x) => batchIds.includes(x.id));
    setQuestions(buildQuestions(items, pool, dir, synonyms));
    setQi(0);
    setPicked(null);
    setScore(0);
    setWrongIds([]);
    setScreen('quiz');
  };

  const openSize = (size: number) => {
    setBatchSize(size);
    const batchIds = pickBatch(pool, learnedSet, size);
    const next = { ...store, batch: batchIds };
    setStore(next);
    saveStore(next);
    startQuizFor(batchIds);
  };

  const newBatch = () => {
    const batchIds = pickBatch(pool, learnedSet, batchSize);
    const next = { ...store, batch: batchIds };
    setStore(next);
    saveStore(next);
    startQuizFor(batchIds);
  };

  const retryBatch = () => {
    startQuizFor(store.batch || []);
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

  const browseList = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return pool;
    return pool.filter((it) => it.w.toLowerCase().includes(s) || it.vi.toLowerCase().includes(s));
  }, [pool, search]);

  if (err) {
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={onClose} />
        <div className="card m">{err}</div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={onClose} />
        <p className="sub">Đang tải…</p>
      </>
    );
  }

  if (screen === 'start') {
    const learnedCount = store.learned.length;
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={onClose} />
        <p className="eyebrow">Sổ tay từ vựng</p>
        <h1>Chọn số lượng để luyện</h1>
        <p className="sub">
          {pool.length} mục (từ đơn + cụm động từ/cụm từ) · Đã thuộc {learnedCount}/{pool.length}. Mỗi lượt có một chiều dịch cố định và 6 đáp án mỗi câu.
        </p>
        <div className="seg" aria-label="Chiều dịch">
          {(['enVi', 'viEn'] as const).map((value) => (
            <button key={value} type="button" className={dir === value ? 'sel' : ''}
              aria-pressed={dir === value} onClick={() => setDir(value)}>
              {value === 'enVi' ? 'Anh → Việt' : 'Việt → Anh'}
            </button>
          ))}
        </div>
        <div className="grid2 daily-choices">
          {SIZES.map((size) => (
            <button key={size} type="button" className="card sk" onClick={() => openSize(size)}>
              <span className="grow">
                <b>{size} câu</b>
                <div className="m">Trắc nghiệm</div>
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="tag"
          style={{ marginTop: '0.75rem' }}
          onClick={() => setScreen('browse')}
        >
          Xem toàn bộ danh sách
        </button>
      </>
    );
  }

  if (screen === 'quiz') {
    if (!questions.length) {
      return (
        <>
          <PageHeader title="Từ vựng mỗi ngày" onBack={() => setScreen('start')} />
          <div className="card m">Chưa có từ nào.</div>
        </>
      );
    }
    const q = questions[qi];
    const prompt = q.dir === 'enVi' ? q.entry.w : q.entry.vi;
    const isLearned = learnedSet.has(q.entry.id);
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={() => setScreen('start')} />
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
              <span className="ltr">{'ABCDEF'[i]}</span>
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
              onClick={() => toggleLearned(q.entry.id)}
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
      .map((id) => pool.find((x) => x.id === id))
      .filter(Boolean) as VocabLearnEntry[];
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={() => setScreen('start')} />
        <h1>
          Kết quả: {score}/{total}
        </h1>
        <p className="sub">Lô {batchSize} từ này vẫn giữ nguyên cho tới khi bạn bấm "Lấy nhóm từ mới".</p>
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
                <button type="button" className="tag" onClick={() => toggleLearned(it.id)}>
                  {learnedSet.has(it.id) ? '★' : '☆'}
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
  const allLearned = pool.length > 0 && pool.every((x) => learnedSet.has(x.id));
  return (
    <>
      <PageHeader
        title="Từ vựng mỗi ngày · Danh sách"
        onBack={() => setScreen(questions.length ? 'quiz' : 'start')}
      />
      {allLearned ? <p className="card m">Bạn đã thuộc hết, có thể ôn lại ngẫu nhiên 🎉</p> : null}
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
                  toggleLearned(it.id);
                }}
              >
                {learnedSet.has(it.id) ? '★' : '☆'}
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
