import { study } from '../activity';
import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader, examRoot, type Exam } from './Navigation';
import { ConfirmDialog } from './Icons';
import { searchKey } from './TopicList';
import { loadVocabLearn, loadVocabSynonymLinks, norm, shuf } from '../data';
import type { VocabLearnData, VocabLearnEntry } from '../types';
import { DEVIL_PASS_RATIO, DEVIL_VOCAB_QUIZ_SIZE } from '../devil';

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

interface SavedQuiz {
  dir: Dir;
  questions: { id: string; options: string[] }[];
  qi: number;
  picked: number | null;
  wrongIds: string[];
}

interface Store {
  quiz?: SavedQuiz;
  learned: string[];
  batch: string[] | null;
}

const POS_LABEL: Record<VocabLearnEntry['pos'], string> = {
  n: 'danh từ',
  v: 'động từ',
  adj: 'tính từ',
  adv: 'trạng từ',
  conj: 'liên từ',
  prep: 'giới từ',
  pron: 'đại từ',
  'phr.v': 'cụm động từ',
  expr: 'cụm từ',
  idiom: 'thành ngữ',
};

// Đợt 30 gộp hai mục "take part in" cùng nghĩa; giữ tiến độ ở ID còn lại.
function canonicalId(id: string): string {
  return id === 'vp_0112' ? 'vp_0083' : id;
}

function migrateIds(ids: unknown): string[] {
  return Array.isArray(ids)
    ? [...new Set(ids.filter((id): id is string => typeof id === 'string').map(canonicalId))]
    : [];
}

function loadStore(): Store {
  const def: Store = { learned: [], batch: null };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    // Tương thích dữ liệu cũ (bản tách 2 nhóm words/phrases) — gộp lại thành 1 danh sách.
    if (parsed?.learned && !Array.isArray(parsed.learned)) {
      const learned = [...(parsed.learned.words || []), ...(parsed.learned.phrases || [])];
      return { learned: migrateIds(learned), batch: null };
    }
    return {
      learned: migrateIds(parsed?.learned),
      quiz: parsed?.quiz,
      batch: Array.isArray(parsed?.batch) ? migrateIds(parsed.batch) : null,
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

// Khôi phục theo ID và kiểm tra lại với bộ từ đang có, kể cả khi dữ liệu vừa cập nhật.
function restoreQuiz(pool: VocabLearnEntry[], quiz?: SavedQuiz) {
  if (!quiz || !Array.isArray(quiz.questions) || ![30, 50].includes(quiz.questions.length) ||
      !['enVi', 'viEn'].includes(quiz.dir) || !Number.isInteger(quiz.qi) || quiz.qi < 0 ||
      quiz.qi >= quiz.questions.length || !Array.isArray(quiz.wrongIds) ||
      (quiz.picked !== null && (!Number.isInteger(quiz.picked) || quiz.picked < 0 || quiz.picked > 5))) return null;
  const byId = new Map(pool.map((entry) => [entry.id, entry]));
  const questions: Question[] = [];
  for (const q of quiz.questions) {
    if (!q || !Array.isArray(q.options) || q.options.length !== 6 || !q.options.includes(q.id)) return null;
    const options = q.options.map((id) => byId.get(canonicalId(id))).filter((v): v is VocabLearnEntry => !!v);
    if (new Set(options).size !== 6) return null;
    const correctIdx = q.options.indexOf(q.id);
    questions.push({ dir: quiz.dir, entry: options[correctIdx], options, correctIdx });
  }
  return { ...quiz, questions, wrongIds: migrateIds(quiz.wrongIds) };
}

export const VocabLearn: React.FC<{
  onClose: () => void;
  exam?: Exam;
  goalHint?: string;
  /** Mở từ bài kiểm tra bắt buộc Từ vựng của Lộ trình — vào thẳng 1 lượt trắc nghiệm
   * Anh → Việt cố định {@link DEVIL_VOCAB_QUIZ_SIZE} câu, không cho chọn chiều dịch/số câu. */
  devilMode?: boolean;
  /** Gọi mỗi khi vừa làm xong 1 lượt (tới màn tổng kết) trong devilMode, để nơi gọi tự
   * chấm đạt/chưa đạt và ghi lại kết quả — giống cách Ngữ pháp/Đọc/Nghe tự chấm. */
  onDevilResult?: (correct: number, total: number) => void;
}> = ({
  onClose,
  exam = 'Aptis',
  goalHint,
  devilMode,
  onDevilResult,
}) => {
  const root = examRoot(exam);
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
  const [replaceSize, setReplaceSize] = useState<number | null>(null);
  const [fromQuiz, setFromQuiz] = useState(false);
  const [limit, setLimit] = useState(40);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([loadVocabLearn(root), loadVocabSynonymLinks(root)])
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
  const saved = useMemo(() => screen === 'start' ? restoreQuiz(pool, store.quiz) : null, [screen, pool, store.quiz]);

  useEffect(() => { window.scrollTo(0, 0); }, [screen, qi]);
  useEffect(() => {
    if (screen !== 'quiz' || !questions.length) return;
    const quiz = {
      qi, picked, dir, wrongIds,
      questions: questions.map((q) => ({ id: q.entry.id, options: q.options.map((o) => o.id) })),
    };
    setStore((prev) => ({ ...prev, quiz }));
  }, [screen, qi, picked, dir, wrongIds, questions]);

  useEffect(() => { saveStore(store); }, [store]);

  // Lộ trình: bài Từ vựng là 1 lượt trắc nghiệm Anh → Việt cố định, không cho chọn chiều
  // dịch/số câu — vào thẳng lượt (khôi phục lượt dở đúng dạng nếu có) ngay khi dữ liệu tải xong.
  useEffect(() => {
    if (!devilMode || !data || screen !== 'start') return;
    if (saved && saved.dir === 'enVi' && saved.questions.length === DEVIL_VOCAB_QUIZ_SIZE) resume();
    else openSize(DEVIL_VOCAB_QUIZ_SIZE, 'enVi');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devilMode, data, screen]);

  // Lộ trình: ghi nhận kết quả mỗi lần vừa làm xong 1 lượt, để nơi gọi tự chấm đạt/chưa đạt.
  useEffect(() => {
    if (!devilMode || screen !== 'summary' || !onDevilResult || !questions.length) return;
    onDevilResult(questions.length - wrongIds.length, questions.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devilMode, screen]);

  const resume = () => {
    if (!saved) return;
    setDir(saved.dir);
    setQuestions(saved.questions);
    setBatchSize(saved.questions.length);
    setQi(saved.qi);
    setPicked(saved.picked);
    setWrongIds(saved.wrongIds);
    setScreen('quiz');
  };

  const browse = () => {
    setFromQuiz(screen === 'quiz');
    setSearch('');
    setLimit(40);
    setExpanded(null);
    setScreen('browse');
  };

  const toggleLearned = (id: string) => {
    setStore((prev) => {
      const cur = new Set(prev.learned);
      if (cur.has(id)) cur.delete(id);
      else cur.add(id);
      const next = { ...prev, learned: [...cur] };
      return next;
    });
  };

  const startQuizFor = (batchIds: string[], useDir: Dir = dir) => {
    const items = pool.filter((x) => batchIds.includes(x.id));
    setQuestions(buildQuestions(items, pool, useDir, synonyms));
    if (useDir !== dir) setDir(useDir);
    setQi(0);
    setPicked(null);
    setWrongIds([]);
    setScreen('quiz');
  };

  const openSize = (size: number, useDir: Dir = dir) => {
    setBatchSize(size);
    const batchIds = pickBatch(pool, learnedSet, size);
    const next = { ...store, batch: batchIds };
    setStore(next);
    startQuizFor(batchIds, useDir);
  };

  const newBatch = (useDir: Dir = dir) => {
    const batchIds = pickBatch(pool, learnedSet, batchSize);
    const next = { ...store, batch: batchIds };
    setStore(next);
    startQuizFor(batchIds, useDir);
  };

  const retryBatch = () => {
    startQuizFor(store.batch || []);
  };

  const answer = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const q = questions[qi];
    if (idx !== q.correctIdx) {
      setWrongIds((w) => [...w, q.entry.id]);
    }
  };

  const next = () => {
    if (qi + 1 < questions.length) {
      setQi((i) => i + 1);
      setPicked(null);
    } else {
      setStore((prev) => ({ ...prev, quiz: undefined }));
      setScreen('summary');
    }
  };

  const browseList = useMemo(() => {
    const s = searchKey(search.trim());
    if (!s) return pool;
    return pool.filter((it) => searchKey(it.w).includes(s) || searchKey(it.vi).includes(s));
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
    if (devilMode) {
      // Luôn tự chuyển thẳng vào lượt trắc nghiệm (xem effect ở trên) — không cho dừng ở
      // đây để chọn chiều dịch/số câu như luyện tập thường.
      return (
        <>
          <PageHeader title="Từ vựng mỗi ngày" onBack={onClose} />
          <p className="sub">Đang chuẩn bị bộ câu hỏi…</p>
        </>
      );
    }
    const learnedCount = pool.filter((x) => learnedSet.has(x.id)).length;
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={onClose} />
        {goalHint && <p className="m devil-vocab-hint">{goalHint}</p>}
        <section className="card wordbook">
          <div className="row">
            <div className="grow">
              <b>Sổ tay từ vựng</b>
              <p className="m">Đã thuộc {learnedCount}/{pool.length} từ và cụm từ</p>
            </div>
            <button className="tag" type="button" onClick={browse}>Xem danh sách</button>
          </div>
          <div className="bar"><i style={{ width: (100 * learnedCount / pool.length) + '%' }} /></div>
        </section>
        {saved && <button type="button" className="btn" onClick={resume}>
          Học tiếp câu {saved.qi + 1}/{saved.questions.length} · {saved.dir === 'enVi' ? 'Anh → Việt' : 'Việt → Anh'}
          
        </button>}
        <h2>Chọn chiều dịch</h2>
        <div className="seg" aria-label="Chiều dịch">
          {(['enVi', 'viEn'] as const).map((value) => (
            <button key={value} type="button" className={dir === value ? 'sel' : ''}
              aria-pressed={dir === value} onClick={() => setDir(value)}>
              {value === 'enVi' ? 'Anh → Việt' : 'Việt → Anh'}
            </button>
          ))}
        </div>
        <h2>Chọn số câu</h2>
        <div className="grid2 daily-choices">
          {SIZES.map((size) => (
            <button key={size} type="button" className="card sk" onClick={() => saved ? setReplaceSize(size) : openSize(size)}>
              <span className="grow">
                <b>{size} câu</b>
                <div className="m">Trắc nghiệm</div>
              </span>
              
            </button>
          ))}
        </div>
        <p className="m">Mỗi từ xuất hiện một lần. Chọn một trong sáu đáp án để kiểm tra ngay.</p>
        <ConfirmDialog message={replaceSize ? 'Bắt đầu lượt mới sẽ thay thế lượt từ vựng đang làm. Tiếp tục?' : null}
          danger onCancel={() => setReplaceSize(null)} onConfirm={() => {
            if (replaceSize) openSize(replaceSize);
            setReplaceSize(null);
          }} />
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
          <button type="button" className="tag" onClick={browse}>
            Xem danh sách
          </button>
        </div>
        <div className="bar"><i style={{ width: (100 * (qi + 1) / questions.length) + '%' }} /></div>
        <div className="word-prompt">
          <b className="q">{prompt}</b>
        </div>
        <div className="word-options">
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
              onClick={() => { study(); answer(i); }}
            >
              <span className="ltr">{'ABCDEF'[i]}</span>
              <span className="tx">{label}</span>
              {cls === 'ok' ? <span className="st">✓</span> : cls === 'no' ? <span className="st">✕</span> : null}
            </button>
          );
        })}
        </div>
        {picked !== null ? (
          <div className="word-actions">
            {/* Vừa chọn sai thì không cho tự nhận "đã thuộc" ngay — phải trả lời đúng ở
             * lượt sau (Làm lại nhóm này) mới tự đánh dấu được, tránh lẫn giữa "tự nhận
             * biết" với "đã thực sự nhớ đúng". */}
            <button
              type="button"
              className="btn alt"
              disabled={!isLearned && picked !== q.correctIdx}
              onClick={() => toggleLearned(q.entry.id)}
            >
              {isLearned ? '★ Đã thuộc' : '☆ Đánh dấu đã thuộc'}
            </button>
            <button type="button" className="btn" onClick={next}>
              {qi + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
            </button>
          </div>
        ) : null}
        {picked !== null && !isLearned && picked !== q.correctIdx ? (
          <p className="m">Vừa chọn sai nên chưa thể tự đánh dấu đã thuộc — làm lại đúng ở lượt sau để đánh dấu.</p>
        ) : null}
      </>
    );
  }

  if (screen === 'summary') {
    const total = questions.length;
    const correct = total - wrongIds.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const devilPass = devilMode && total > 0 && correct / total >= DEVIL_PASS_RATIO;
    const wrongUnique = [...new Set(wrongIds)]
      .map((id) => pool.find((x) => x.id === id))
      .filter(Boolean) as VocabLearnEntry[];
    return (
      <>
        <PageHeader title="Từ vựng mỗi ngày" onBack={devilMode ? onClose : () => setScreen('start')} />
        <div className="hero"><b>Bạn đã trả lời đúng</b><h2>{correct}/{total} câu ({pct}%)</h2></div>
        {devilMode ? (
          <p className="m">
            {devilPass
              ? `Đạt ≥ ${Math.round(DEVIL_PASS_RATIO * 100)}% — đã qua phần Từ vựng của bước này.`
              : `Chưa đạt (cần ≥ ${Math.round(DEVIL_PASS_RATIO * 100)}%) — bấm "Làm lại · câu mới" để thử lại.`}
          </p>
        ) : null}
        <div className="word-actions">
          {devilMode ? (
            devilPass ? (
              <button type="button" className="btn" onClick={onClose}>Quay lại Lộ trình</button>
            ) : (
              <button type="button" className="btn" onClick={() => newBatch('enVi')}>Làm lại · câu mới</button>
            )
          ) : (
            <>
              <button type="button" className="btn alt" onClick={retryBatch}>Làm lại nhóm này</button>
              <button type="button" className="btn" onClick={() => newBatch()}>Lấy nhóm từ mới</button>
            </>
          )}
        </div>
        {wrongUnique.length ? (
          <>
            <h2>Từ cần ôn lại</h2>
            <p className="m">Vừa sai nên chưa tự đánh dấu "đã thuộc" được ở đây — bấm "Làm lại nhóm này" ở trên, trả lời đúng để đánh dấu.</p>
            {wrongUnique.map((it) => (
              <div key={it.id} className="card sec-row">
                <span className="grow">
                  <b>{it.w}</b>
                  <div className="m">
                    ({POS_LABEL[it.pos] || it.pos}) {it.vi}
                  </div>
                </span>
                <button
                  type="button"
                  className="tag"
                  aria-label={`Đã thuộc ${it.w}`}
                  aria-pressed={learnedSet.has(it.id)}
                  disabled={!learnedSet.has(it.id)}
                  onClick={() => toggleLearned(it.id)}
                >
                  {learnedSet.has(it.id) ? '★' : '☆'}
                </button>
              </div>
            ))}
          </>
        ) : (
          <p className="card m">Không sai câu nào 🎉</p>
        )}
      </>
    );
  }

  // screen === 'browse'
  const allLearned = pool.length > 0 && pool.every((x) => learnedSet.has(x.id));
  return (
    <>
      <PageHeader
        title="Từ vựng mỗi ngày · Danh sách"
        onBack={() => setScreen(fromQuiz ? 'quiz' : 'start')}
      />
      {allLearned ? <p className="card m">Bạn đã thuộc hết, có thể ôn lại ngẫu nhiên 🎉</p> : null}
      <input
        type="search"
        aria-label="Tìm theo từ hoặc nghĩa"
        placeholder="Tìm theo từ hoặc nghĩa…"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setLimit(40); }}
        style={{ marginBottom: '0.625rem' }}
      />
      <p role="status" className="m topic-count">{browseList.length ? `${browseList.length} từ và cụm từ` : 'Không tìm thấy từ phù hợp.'}</p>
      {browseList.slice(0, limit).map((it) => {
        const syn = synonyms[it.w.toLowerCase()];
        const isOpen = expanded === it.id;
        return (
          <div key={it.id} className="card vocab-entry">
            <div className="row">
              <button type="button" className="grow" aria-expanded={isOpen}
                onClick={() => setExpanded(isOpen ? null : it.id)}>
                <b>{it.w}</b>
                <span className="m">({POS_LABEL[it.pos] || it.pos}) {it.vi}</span>
              </button>
              <button
                type="button"
                className="tag"
                aria-label={`Đã thuộc ${it.w}`}
                aria-pressed={learnedSet.has(it.id)}
                onClick={() => toggleLearned(it.id)}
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
      {limit < browseList.length && (
        <button type="button" className="btn alt" onClick={() => setLimit(limit + 40)}>Xem thêm</button>
      )}
    </>
  );
};
