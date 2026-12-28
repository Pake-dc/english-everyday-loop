import { useEffect, useLayoutEffect, useState } from 'react';
import type { TopicGroup } from '../data';
import {
  aptisGrammarHref, bankById, clusterById, clusterTopics, grammarBankFor, grammarCounts,
  grammarGroups, lessonById, lessonClusterById, matchesGrammarSearch, matchingGrammarClusters, practiceRowById, type GrammarLevel,
} from '../grammarCatalog';
import type { GrammarPosition } from '../grammarNavigation';
import type { UserState } from '../types';
import { GRAMMAR_LEVEL_LABELS, GrammarPracticeList } from './TopicList';
import { examRoot, Icon, PageHeader, type Exam } from './Navigation';
import './GrammarTheory.css';

interface RuleTable {
  columns: string[];
  rows: string[][];
}

interface Lesson {
  id: string;
  part: string;
  title: string;
  /** Một câu nói bài này dùng để làm gì. */
  desc?: string;
  /** Mức nên học, vd "A1–A2". */
  level?: string;
  /** Bài nối với từ 100 câu luyện tập trở lên. */
  focus?: boolean;
  relatedTopic: string | null;
  /** Các thẻ luyện tập khác của cùng bài, đúng tên thẻ ở màn Ngữ pháp. */
  moreTopics?: string[];
  usages: {
    code: string;
    title: string;
    lead_example?: { en: string; vi: string | null } | null;
    rule_table?: RuleTable | null;
    pattern_table?: RuleTable | null;
    note?: string | null;
    summary?: string[];
    group?: string;
  }[];
}

// Thứ tự học: chặng → phần. Tên phần phải khớp trường `part` trong grammar_theory.json.
const ROADMAP: { stage: string; hint: string; parts: { name: string; goal: string; exam: string }[] }[] = [
  {
    stage: 'Chặng 1: Lấy gốc',
    hint: 'Mới bắt đầu hoặc mất gốc: học lần lượt từ Bài 1.',
    parts: [
      { name: 'Phần 1: Câu đơn đầu tiên', goal: 'Giới thiệu người, đồ vật, nơi chốn bằng câu ngắn.', exam: 'Aptis và VSTEP Nói Part 1, khi giới thiệu bản thân.' },
      { name: 'Phần 2: Danh từ, mạo từ và lượng từ', goal: 'Dùng đúng a, an, the, some, many, all.', exam: 'câu trắc nghiệm mạo từ, lượng từ; mô tả ảnh ở Aptis Nói Part 2.' },
      { name: 'Phần 3: Các thì', goal: 'Kể việc hiện tại, quá khứ, tương lai đúng thì.', exam: 'câu trắc nghiệm chọn thì; kể trải nghiệm khi Nói và viết thư.' },
    ],
  },
  {
    stage: 'Chặng 2: Diễn đạt rõ hơn',
    hint: 'Học khi đã chia được các thì cơ bản.',
    parts: [
      { name: 'Phần 4: Câu hỏi và động từ khuyết thiếu', goal: 'Hỏi, xin phép, khuyên và suy đoán.', exam: 'viết thư hỏi thông tin, đề nghị; VSTEP Nói Part 2 (chọn giải pháp).' },
      { name: 'Phần 5: Tính từ, trạng từ và so sánh', goal: 'Mô tả và so sánh người, vật, cách làm.', exam: 'Aptis Nói Part 3 (so sánh); so các phương án ở VSTEP Nói Part 2.' },
      { name: 'Phần 6: Giới từ', goal: 'Nói đúng lúc nào, ở đâu, đi đâu và cụm có giới từ.', exam: 'câu trắc nghiệm giới từ; tả vị trí trong ảnh.' },
      { name: 'Phần 7: V-ing và to V', goal: 'Chọn đúng dạng động từ đứng sau từ khác.', exam: 'câu trắc nghiệm dạng động từ; nói về sở thích, dự định.' },
    ],
  },
  {
    stage: 'Chặng 3: Câu dài và ôn thi',
    hint: 'Học khi đã vững hai chặng trước.',
    parts: [
      { name: 'Phần 8: Nối ý, câu điều kiện và câu ước', goal: 'Nêu lý do, ý trái ngược, điều kiện và giả định.', exam: 'bài luận VSTEP Task 2; nêu và bảo vệ ý kiến khi Nói.' },
      { name: 'Phần 9: Bị động, tường thuật và mệnh đề quan hệ', goal: 'Viết câu dài, trang trọng và kể lại lời người khác.', exam: 'viết thư trang trọng, bài luận; đọc hiểu câu dài.' },
      { name: 'Phần 10: Nâng cao', goal: 'Hòa hợp chủ ngữ và động từ, rút gọn câu, giả định, đảo ngữ.', exam: 'câu trắc nghiệm khó; câu văn trang trọng trong bài luận.' },
    ],
  },
  {
    stage: 'Tra cứu',
    hint: 'Mở ra tra khi cần, không phải học thuộc cả bảng.',
    parts: [
      { name: 'Phần 11: Từ vựng để tra cứu', goal: 'Từ loại, cụm động từ, cụm từ cố định, thành ngữ.', exam: 'phần Từ vựng của Aptis; bài đọc của cả hai kỳ thi.' },
    ],
  },
];

const LEVELS = ['A1–A2', 'B1', 'B2'];

const SYMBOLS = [
  ['S', 'chủ ngữ'], ['V', 'động từ'], ['O', 'tân ngữ'],
  ['V nguyên mẫu', 'động từ chưa chia: go, work'], ['V-ing', 'going, working'], ['to V', 'to go, to work'],
  ['V2', 'dạng quá khứ: went, worked'], ['V3', 'quá khứ phân từ: gone, worked'],
  ['N', 'danh từ'], ['adj / adv', 'tính từ / trạng từ'], ['sb / st', 'somebody (ai) / something (cái gì)'],
];

const lessonTopics = (lesson: Lesson) =>
  [lesson.relatedTopic, ...(lesson.moreTopics ?? [])].filter((topic): topic is string => Boolean(topic));

// Cho phép xuống hàng sau dấu "/" để bảng hẹp trên điện thoại không bẻ đôi một từ.
const breakable = (text: string) => text.split('/').flatMap((piece, i) => (i ? ['/', <wbr key={i} />, piece] : [piece]));

function TheoryTable({ title, table }: { title: string; table: RuleTable }) {
  return (
    <div className="score-table-scroll theory-table" role="region" aria-label={title} tabIndex={0}>
      <table className="score-table">
        <caption>{title}</caption>
        <thead><tr>{table.columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => <td key={j}>{breakable(cell)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsageCard({ lessonId, usage }: { lessonId: string; usage: Lesson['usages'][number] }) {
  return (
    <section id={`usage-${lessonId}-${usage.code}`} className="card theory-usage" tabIndex={-1}>
      <h2>{usage.title}</h2>
      {usage.lead_example && (
        <blockquote className="theory-example">
          <p lang="en">{usage.lead_example.en}</p>
          {usage.lead_example.vi && <p className="m">{usage.lead_example.vi}</p>}
        </blockquote>
      )}
      {usage.rule_table && <TheoryTable title="Quy tắc và ví dụ" table={usage.rule_table} />}
      {usage.pattern_table && <TheoryTable title="Mẫu câu" table={usage.pattern_table} />}
      {usage.note && <p className="theory-note"><strong>Lưu ý</strong> {usage.note}</p>}
      {!!usage.summary?.length && (
        <><h3>Tóm tắt</h3><ul>{usage.summary.map((line) => <li key={line}>{line}</li>)}</ul></>
      )}
    </section>
  );
}

const lookupLessons = new Set(['ktB_03', 'ktB_09', 'ktB_10']);

interface Props {
  exam: Exam;
  mode: 'knowledge' | 'practice';
  position: GrammarPosition;
  onPosition: (patch: Partial<GrammarPosition>) => void;
  onMode: (mode: 'knowledge' | 'practice') => void;
  onBack?: () => void;
  onPractice?: (topic: string, order: string[]) => Promise<void>;
  practice?: {
    topics: TopicGroup[];
    done: UserState['done'];
    loading: boolean;
    error: string | null;
    onRetry: () => void;
    onSelect: (topic: TopicGroup) => void;
    onMix: (cluster: string, level: GrammarLevel) => void;
    onMixAll: () => void;
  };
}

export function GrammarTheory({ exam, mode, position, onPosition, onMode, onBack, onPractice, practice }: Props) {
  const [data, setData] = useState<Lesson[] | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [opening, setOpening] = useState<string | null>(null);
  const [practiceError, setPracticeError] = useState('');
  const knowledge = mode === 'knowledge';
  const { cluster: clusterId, lesson: selectedLesson, roadmap, theoryLevel, practiceLevel, query } = position;
  const cluster = clusterId ? clusterById.get(clusterId) : undefined;
  const all = data ?? [];
  const byLesson = new Map(all.map((lesson) => [lesson.id, lesson]));
  const lesson = knowledge && selectedLesson ? byLesson.get(selectedLesson) : undefined;
  const inRoadmap = knowledge && roadmap;
  const activeGroup = grammarGroups.find((group) => group.id === position.group);

  useEffect(() => {
    if (!knowledge || data) return;
    const controller = new AbortController();
    setError(false);
    fetch(`${examRoot(exam)}data/grammar_theory.json`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Không tải được lý thuyết.');
        const lessons: Lesson[] = await response.json();
        if (!Array.isArray(lessons)) throw new Error('Dữ liệu lý thuyết không hợp lệ.');
        if (!controller.signal.aborted) setData(lessons);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [exam, retry, knowledge, data]);

  useLayoutEffect(() => {
    if (!knowledge || data || error) {
      if (position.scroll) window.scrollTo(0, position.scroll);
    }
  // On a return from the runner, wait for data before restoring the list or lesson.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knowledge, Boolean(data), error, practice?.loading]);

  useEffect(() => {
    if (!lesson || !position.card) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(`usage-${lesson.id}-${position.card}`)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [lesson, position.card]);

  const openCluster = (id: string, group: string | null) => {
    onPosition({
      group, cluster: id, lesson: null, card: null, row: null, bankLevel: 'all',
      scroll: 0, theoryScroll: 0, practiceScroll: 0, indexScroll: window.scrollY,
    });
    window.scrollTo(0, 0);
  };
  const backToGroups = () => {
    onPosition({ cluster: null, lesson: null, card: null, row: null, scroll: position.indexScroll });
    requestAnimationFrame(() => window.scrollTo(0, position.indexScroll));
  };
  const openLesson = (item: Lesson, card: string | null = null) => {
    setPracticeError('');
    onPosition({
      lesson: item.id, card, usageGroup: null, lookup: '', scroll: 0,
      listScroll: lesson ? position.listScroll : window.scrollY,
    });
    window.scrollTo(0, 0);
  };
  const leaveLesson = () => {
    setPracticeError('');
    onPosition({ lesson: null, card: null, usageGroup: null, lookup: '', scroll: position.listScroll });
    requestAnimationFrame(() => window.scrollTo(0, position.listScroll));
  };

  const switchMode = (next: 'knowledge' | 'practice', patch: Partial<GrammarPosition> = {}) => {
    if (next === mode) return;
    const saved = knowledge ? { theoryScroll: window.scrollY, scroll: position.practiceScroll }
      : { practiceScroll: window.scrollY, scroll: position.theoryScroll };
    onPosition({ ...saved, ...patch });
    onMode(next);
  };

  const keepLevel = (item: Lesson) => !theoryLevel || item.level === theoryLevel;
  const unknownLessons = all.filter((item) => !lessonById.has(item.id) && keepLevel(item));
  const unknownTopics = clusterTopics(practice?.topics ?? [], null, practiceLevel);
  const catalogLessons = (cluster?.lessons ?? []).flatMap((entry) => {
    const item = byLesson.get(entry.id);
    return item && keepLevel(item) ? [{ item, entry }] : [];
  });
  const shownLessons = inRoadmap
    ? all.filter((item) => keepLevel(item) && matchesGrammarSearch(query, [item.id, item.title, item.part]))
    : clusterId === 'unassigned' ? unknownLessons : catalogLessons.map(({ item }) => item);

  const lessonRow = (item: Lesson, title = item.title, label?: string) => (
    <button key={item.id} id={`theory-${item.id}`} type="button" className="theory-row" onClick={() => openLesson(item)}>
      <span className="grow">
        <strong>{title}</strong>
        <span className="theory-tags">
          {label && <span className="tag">{label}</span>}
          {item.level && <span className="tag">{item.level}</span>}
          {item.focus && <span className="tag h">Trọng tâm</span>}
        </span>
      </span>
      <Icon name="chevron" size={17} />
    </button>
  );

  const lookupMarkup = (item: Lesson) => {
    const groups = [...new Set(item.usages.flatMap((usage) => usage.group ? [usage.group] : []))];
    const lookup = lookupLessons.has(item.id);
    const requested = item.usages.find((usage) => usage.code === position.card);
    const selected = requested?.group ?? position.usageGroup ?? groups[0];
    const searched = lookup && position.lookup.trim();
    const usages = item.usages.flatMap((usage) => {
      if (searched) {
        const text = [usage.title, usage.code];
        if (matchesGrammarSearch(position.lookup, text)) return [usage];
        const tables = [usage.rule_table, usage.pattern_table];
        const matched = tables.map((table) => table && { ...table, rows: table.rows.filter((row) => matchesGrammarSearch(position.lookup, row)) });
        if (!matched.some((table) => table?.rows.length)) return [];
        return [{ ...usage, rule_table: matched[0]?.rows.length ? matched[0] : null, pattern_table: matched[1]?.rows.length ? matched[1] : null }];
      }
      if (!inRoadmap && item.id === 'gt_09' && !position.card) return usage.code === '5.7' ? [] : [usage];
      return groups.length >= 2 && usage.group !== selected && usage.group !== undefined ? [] : [usage];
    });
    const activity = item.id === 'gt_09' ? item.usages.find((usage) => usage.code === '5.7') : undefined;
    const haveExamples = item.id === 'gt_09' ? byLesson.get('egu_17') : undefined;
    return (
      <>
        {lookup && <label className="search grammar-lookup"><Icon name="search" />
          <input type="search" aria-label="Tra cứu trong bài" value={position.lookup} onChange={(event) => onPosition({ lookup: event.target.value, card: null })}
            placeholder={item.id === 'ktB_03' ? 'Tìm theo động từ hoặc cụm từ…' : 'Tìm trong bảng…'} />
        </label>}
        {!(item.id === 'gt_09' && !inRoadmap && !position.card) && groups.length >= 2 && !searched && (
          <div className="usage-group-tabs" role="group" aria-label="Chọn dạng">
            {groups.map((group) => (
              <button key={group} type="button" className={group === selected ? 'sel' : ''} aria-pressed={group === selected}
                onClick={() => onPosition({ usageGroup: group, card: null })}>{group}</button>
            ))}
          </div>
        )}
        {usages.map((usage) => <UsageCard key={`${item.id}:${usage.code}`} lessonId={item.id} usage={usage} />)}
        {!usages.length && <div className="empty"><p>Không có dòng phù hợp.</p>
          <button className="btn alt" type="button" onClick={() => onPosition({ lookup: '' })}>Xóa tìm kiếm</button>
        </div>}
        {activity && !inRoadmap && !position.card && <details className="card grammar-detail"><summary>Have trong các cụm hoạt động</summary>
          <UsageCard lessonId={item.id} usage={activity} />
        </details>}
        {haveExamples && !inRoadmap && (!theoryLevel || theoryLevel === haveExamples.level) && (
          <details className="card grammar-detail"><summary>Xem thêm ví dụ</summary>
            {haveExamples.usages.map((usage) => <section key={`${haveExamples.id}:${usage.code}`} className="grammar-example-extra">
              <h3>{usage.title}</h3>
              {usage.lead_example && <p><span lang="en">{usage.lead_example.en}</span>{usage.lead_example.vi && <> · {usage.lead_example.vi}</>}</p>}
            </section>)}
            {lessonRow(haveExamples, lessonById.get(haveExamples.id)?.title)}
          </details>
        )}
      </>
    );
  };

  const renderLesson = (item: Lesson) => {
    const meta = lessonById.get(item.id);
    const i = shownLessons.findIndex((l) => l.id === item.id);
    const previous = shownLessons[i - 1];
    const next = i < 0 ? undefined : shownLessons[i + 1];
    const banks = [...new Set([
      ...(meta ? [...meta.bankIds, ...meta.addBankIds] : lessonTopics(item).map((topic) => grammarBankFor(topic)?.id ?? topic)),
      ...(!inRoadmap && item.id === 'gt_09' ? lessonById.get('egu_17')?.addBankIds ?? [] : []),
    ])];
    const ownCluster = inRoadmap ? lessonClusterById.get(item.id)?.cluster : cluster;
    const related = (meta?.seeUnits ?? []).flatMap((id) => {
      const match = practiceRowById.get(id);
      return match ? [match] : [];
    });
    const levels = ['basic', 'advanced'] as const;
    const bankButton = (id: string, ids: string[], label: string) => onPractice ? (
      <button key={id} type="button" className="btn alt" disabled={Boolean(opening)} onClick={async () => {
        setOpening(id);
        setPracticeError('');
        try {
          await onPractice(id, ids);
        } catch (err) {
          setPracticeError(err instanceof Error ? err.message : 'Không mở được bài luyện tập.');
        } finally {
          setOpening(null);
        }
      }}>{opening === id ? 'Đang mở bài…' : label}</button>
    ) : <a key={id} className="btn alt theory-practice" href={aptisGrammarHref(id)}>{label} · Luyện trên Aptis</a>;
    return (
      <article>
        <PageHeader title={inRoadmap ? item.title : meta?.title ?? item.title} onBack={leaveLesson} backDisabled={Boolean(opening)} />
        <p className="m">{[inRoadmap ? item.part : cluster?.title, item.level].filter(Boolean).join(' · ')}</p>
        {item.desc && <p className="theory-desc">{item.desc}</p>}
        {lookupMarkup(item)}
        {banks.length === 1 && bankButton(banks[0], banks, 'Luyện đúng bài')}
        {banks.length > 1 && <section className="grammar-links">
          <h3>Luyện đúng bài</h3>
          {levels.map((level) => {
            const ids = banks.filter((id) => (bankById.get(id)?.lvl ?? (/Nâng cao/.test(id) ? 'advanced' : 'basic')) === level);
            return ids.length > 0 && <details className="card grammar-detail" key={level}>
              <summary>{GRAMMAR_LEVEL_LABELS[level]} · {ids.length} bộ</summary>
              {ids.map((id) => {
                const bank = bankById.get(id);
                return bankButton(id, ids, bank ? `${bank.n} · ${bank.count} câu` : id);
              })}
            </details>;
          })}
        </section>}
        {ownCluster && (
          <>
            {!!related.length && <div className="grammar-related">
              <h3>Dạng liên quan</h3>
              {related.map(({ row, cluster: target, group }) => (
                <button key={row.id} className="btn alt" type="button" onClick={() => switchMode('practice', {
                  group: group.id, cluster: target.id, row: row.id, bankLevel: 'all', scroll: 0,
                })}>{row.title}</button>
              ))}
            </div>}
            <button className="btn alt" type="button" onClick={() => switchMode('practice', {
              cluster: ownCluster.id, group: grammarGroups.find((group) => group.clusters.includes(ownCluster))?.id ?? null,
              row: null, bankLevel: 'all', scroll: 0,
            })}>Xem bài tập trong cụm</button>
          </>
        )}
        {practiceError && <p role="alert">{practiceError}</p>}
        <nav className="theory-next" aria-label="Chuyển bài">
          {([[previous, 'Bài trước'], [next, 'Bài tiếp theo']] as const).map(([target, label]) => target && (
            <button key={label} type="button" className="card" disabled={Boolean(opening)} onClick={() => openLesson(target)}>
              <span className="grow"><span className="m">{label}</span><strong>{(inRoadmap ? null : lessonById.get(target.id)?.title) ?? target.title}</strong></span>
              <Icon name={target === previous ? 'back' : 'chevron'} />
            </button>
          ))}
        </nav>
      </article>
    );
  };

  const renderClusterLessons = () => {
    if (!cluster) return <><p className="m" role="status">Các bài mới đang chờ phân nhóm.</p>{shownLessons.filter((item) => matchesGrammarSearch(query, [item.id, item.title])).map((item) => lessonRow(item))}</>;
    if (!catalogLessons.length) return <div className="empty">
      <p>Cụm này chưa có bài ở trình độ đã chọn.</p>
      <button type="button" className="btn alt" onClick={() => onPosition({ theoryLevel: null })}>Xem mọi trình độ</button>
    </div>;
    const refs = cluster.references.flatMap(({ lessonId, code, label }) => {
      const item = byLesson.get(lessonId);
      return item && keepLevel(item) ? [{ item, code, label }] : [];
    });
    const link = (item: Lesson, code: string | null, label: string) => (
      <button type="button" key={`${item.id}:${code ?? label}`} className="theory-row" onClick={() => openLesson(item, code)}>
        <span className="grow">{label}</span><Icon name="chevron" size={17} />
      </button>
    );
    const rows = (role: string, except: string[] = []) => catalogLessons
      .filter(({ entry }) => entry.role === role && !except.includes(entry.id))
      .map(({ item, entry }) => lessonRow(item, entry.title, cluster.id === 'g01b' && entry.id === 'egu_17' ? 'Ví dụ' : undefined));
    const haveCombined = cluster.id === 'g01b' && catalogLessons.some(({ item }) => item.id === 'gt_09');
    const comparison = catalogLessons.find(({ item }) => item.id === 'egu_03');
    const article = catalogLessons.find(({ item }) => item.id === 'db2_03');
    const conditions = catalogLessons.find(({ item }) => item.id === 'egu_37');
    const specific = ['egu_03', 'db2_03'];
    const extension = rows('extension', haveCombined ? ['egu_17'] : []);
    const reference = rows('reference', specific);
    const primary = catalogLessons.find(({ entry }) => entry.role === 'core')?.item.usages[0];
    const quick = primary?.lead_example && primary.summary?.[0] ? primary : undefined;
    return (
      <>
        {quick && <aside className="card grammar-quick">
          <h3>Nhớ nhanh</h3><p>{quick.summary?.[0]}</p>
          <p><span lang="en">{quick.lead_example?.en}</span>{quick.lead_example?.vi && <> · {quick.lead_example.vi}</>}</p>
        </aside>}
        {cluster.id === 'g06c' && conditions && link(conditions.item, '78.10', 'Bảng đối chiếu các loại câu điều kiện')}
        {cluster.id === 'g06a' && rows('core').length > 0 && <h3>Thời gian, nơi chốn, di chuyển</h3>}
        <div className="card grammar-lesson-list">{rows('core')}</div>
        {cluster.id === 'g03a' && comparison && link(comparison.item, null, 'Phân biệt hai thì')}
        {cluster.id === 'g02b' && article && <div className="card grammar-lesson-list">
          {link(article.item, '3.1', 'Mạo từ (a/an) trong bài tổng hợp')}
          {lessonRow(article.item, article.entry.title, 'Tra cứu')}
        </div>}
        {!!extension.length && <details className="card grammar-detail"><summary>{cluster.id === 'g06a' ? 'Từ đi với giới từ' : 'Mở rộng'}</summary>{extension}</details>}
        {(!!reference.length || !!refs.length) && <details className="card grammar-detail"><summary>Tra cứu</summary>
          {reference}
          {refs.map(({ item, code, label }) => link(item, code, label))}
        </details>}
      </>
    );
  };

  const renderRoadmap = () => {
    const known = new Set(ROADMAP.flatMap((stage) => stage.parts.map((part) => part.name)));
    const extra = [...new Set(all.map((item) => item.part))].filter((part) => !known.has(part));
    const stages = [...ROADMAP, { stage: 'Chưa phân nhóm', hint: '', parts: extra.map((name) => ({ name, goal: '', exam: '' })) }];
    return (
      <>
        {stages.map(({ stage, hint, parts }) => {
          const shown = parts.map((part) => ({ ...part, lessons: shownLessons.filter((item) => item.part === part.name) })).filter((part) => part.lessons.length);
          if (!shown.length) return null;
          return <section key={stage} className="theory-stage">
            <h2>{stage}</h2>{hint && <p className="m">{hint}</p>}
            {shown.map((part) => {
              const open = position.openParts.includes(part.name);
              return <div key={part.name} className="card theory-part">
                <button className="theory-part-head" type="button" aria-expanded={open} onClick={() => onPosition({
                  openParts: open ? position.openParts.filter((name) => name !== part.name) : [...position.openParts, part.name],
                })}>
                  <span className="grow"><strong>{part.name}</strong><span className="m">{part.lessons.length} bài{part.goal && ` · ${part.goal}`}</span></span>
                  <Icon name="chevron" />
                </button>
                {open && <>{part.exam && <p className="theory-exam">{part.exam}</p>}{part.lessons.map((item) => lessonRow(item))}</>}
              </div>;
            })}
          </section>;
        })}
        {!shownLessons.length && <p>Không tìm thấy bài học.</p>}
      </>
    );
  };

  const matches = matchingGrammarClusters(query, knowledge ? theoryLevel : null, knowledge ? undefined : practiceLevel);
  const countsByGroup = new Map(grammarGroups.map((group) => [group.id, matches.filter((match) => match.group.id === group.id)]));
  // Khi đang lọc theo 1 trình độ (vd B2), dòng tổng số đầu trang phải đổi theo đúng
  // số nhóm/cụm/bài còn hiển thị — trước đây luôn ghi cứng tổng toàn kho (8 nhóm ·
  // 32 cụm) dù đã lọc chỉ còn vài nhóm, khiến con số đầu trang và danh sách bên dưới
  // lệch nhau.
  const catalogCounts = knowledge && theoryLevel
    ? `${theoryLevel} · ${new Set(matches.map((m) => m.group.id)).size} nhóm · ${matches.length} cụm · ${matches.reduce((sum, m) => sum + m.cluster.lessons.filter((l) => l.level === theoryLevel).length, 0)} bài`
    : grammarCounts;
  const unknownMatch = knowledge
    ? unknownLessons.some((item) => matchesGrammarSearch(query, [item.id, item.title]))
    : unknownTopics.some((topic) => matchesGrammarSearch(query, [topic.n]));
  const clearFilters = () => onPosition({ query: '', ...(knowledge ? { theoryLevel: null } : { practiceLevel: 'all' }) });
  const levelControl = knowledge ? (
    <div className="usage-group-tabs" role="group" aria-label="Lọc theo trình độ">
      {[null, ...LEVELS].map((value) => <button key={value ?? 'all'} type="button" className={value === theoryLevel ? 'sel' : ''}
        aria-pressed={value === theoryLevel} onClick={() => onPosition({ theoryLevel: value })}>{value ?? 'Tất cả'}</button>)}
    </div>
  ) : (
    <div className="usage-group-tabs" role="group" aria-label="Lọc mức bài tập">
      {(['all', 'basic', 'advanced'] as const).map((value) => <button key={value} type="button"
        className={value === practiceLevel ? 'sel' : ''} aria-pressed={value === practiceLevel}
        onClick={() => onPosition({ practiceLevel: value, bankLevel: 'all' })}>{GRAMMAR_LEVEL_LABELS[value]}</button>)}
    </div>
  );
  const directory = (
    <nav className="grammar-groups" aria-label="Nhóm ngữ pháp">
      {query.trim() ? matches.map(({ group, cluster: result }) => (
        <button type="button" className="grammar-directory-row" key={result.id} aria-pressed={clusterId === result.id}
          onClick={() => openCluster(result.id, group.id)}>
          <span><strong>{result.title}</strong><span className="m grammar-meta">{group.title}</span></span><Icon name="chevron" />
        </button>
      )) : grammarGroups.map((group) => {
        const entries = countsByGroup.get(group.id) ?? [];
        if (!entries.length) return null;
        const open = activeGroup?.id === group.id;
        const count = knowledge && theoryLevel ? entries.reduce((sum, { cluster }) => sum + cluster.lessons.filter((l) => l.level === theoryLevel).length, 0) : null;
        return <div key={group.id}>
          <button type="button" className="grammar-directory-row" aria-expanded={open} onClick={() => {
            // Mở rộng 1 nhóm KHÁC để xem danh sách cụm của nó không được xoá cụm đang xem —
            // nếu không, màn 2 cột (sidebar + nội dung) bị sập về danh sách phẳng ngay khi bấm
            // sang nhóm khác, dù người dùng chỉ muốn duyệt thêm chứ chưa chọn cụm mới. Chỉ xoá
            // khi đóng đúng nhóm đang mở (coi như bấm "quay lại").
            onPosition({ group: open ? null : group.id, ...(open ? { cluster: null, lesson: null, card: null } : {}) });
          }}>
            <span><strong>{group.title}</strong><span className="m grammar-meta">{entries.length} cụm{count !== null && ` · ${count} bài`}</span></span>
            <Icon name="chevron" />
          </button>
          {open && <div className="grammar-group-children">
            {entries.map(({ cluster: entry }) => <button key={entry.id} type="button" aria-pressed={clusterId === entry.id}
              onClick={() => openCluster(entry.id, group.id)}>{entry.title}</button>)}
          </div>}
        </div>;
      })}
      {unknownMatch && <button type="button" className="grammar-directory-row" aria-pressed={clusterId === 'unassigned'}
        onClick={() => openCluster('unassigned', null)}>Chưa phân nhóm <Icon name="chevron" /></button>}
      {!matches.length && !unknownMatch && <div className="empty"><p>Không tìm thấy cụm.</p>
        <button className="btn alt" type="button" onClick={clearFilters}>Xóa bộ lọc</button></div>}
    </nav>
  );
  const loadingTheory = knowledge && !data && !error;
  const theoryStatus = loadingTheory
    ? <p role="status">Đang tải bài học…</p>
    : error ? <div className="card"><p role="alert">Không tải được bài học ngữ pháp.</p>
      <button className="btn alt" type="button" onClick={() => setRetry((n) => n + 1)}>Thử lại</button>
    </div> : null;

  return (
    <section className="grammar-theory grammar-catalog">
      {(!clusterId || inRoadmap) && !lesson && (
        <>
          {onBack && !knowledge ? <PageHeader title="Ngữ pháp" onBack={onBack} /> : <h1>Kiến thức ngữ pháp</h1>}
          <p className="m grammar-catalog-count">{catalogCounts}</p>
        </>
      )}
      {(!lesson && (!clusterId || inRoadmap)) && (
        <div className="grammar-catalog-tools">
          <label className="search"><Icon name="search" />
            <input type="search" aria-label="Tìm ngữ pháp" placeholder="Tìm ngữ pháp…" value={query}
              onChange={(event) => onPosition({ query: event.target.value })} />
          </label>
          {knowledge && <button type="button" className="btn alt" aria-pressed={roadmap} onClick={() => onPosition({ roadmap: !roadmap, scroll: 0 })}>
            {roadmap ? 'Xem theo nhóm' : 'Học theo lộ trình'}
          </button>}
          {!knowledge && practice && <button type="button" className="btn alt" disabled={practice.loading || !!practice.error} onClick={practice.onMixAll}>
            <Icon name="shuffle" /> Luyện trộn toàn bộ
          </button>}
        </div>
      )}
      {(!lesson && (!clusterId || inRoadmap)) && levelControl}
      {knowledge && !lesson && (!clusterId || inRoadmap) && (
        <details className="card theory-legend"><summary>Trợ giúp</summary>
          <p className="m">Chọn nhóm và cụm để đọc bài hoặc luyện tập. Nhãn Trọng tâm đánh dấu bài có nhiều câu luyện.</p>
          <dl>{SYMBOLS.map(([sign, meaning]) => [<dt key={sign}>{sign}</dt>, <dd key={sign}>{meaning}</dd>])}</dl>
        </details>
      )}
      {inRoadmap ? (theoryStatus ?? (lesson ? renderLesson(lesson) : renderRoadmap())) : (
        <div className={`grammar-browser${clusterId ? ' in-cluster' : ''}`}>
          {directory}
          {clusterId && (
            <div className="grammar-cluster-pane">
              {lesson ? renderLesson(lesson) : (
                <>
                  <PageHeader title={cluster?.title ?? 'Chưa phân nhóm'} onBack={backToGroups} />
                  <div className="usage-group-tabs" role="group" aria-label="Nội dung cụm">
                    {(['knowledge', 'practice'] as const).map((name) => <button key={name} type="button"
                      className={name === mode ? 'sel' : ''} aria-pressed={name === mode}
                      onClick={() => switchMode(name)}>{name === 'knowledge' ? 'Kiến thức' : 'Bài tập'}</button>)}
                  </div>
                  {levelControl}
                  {knowledge ? theoryStatus ?? renderClusterLessons() : (
                    <GrammarPracticeList {...practice} cluster={cluster} position={position} onPosition={onPosition} />
                  )}
                </>
              )}
            </div>
          )}
          {!clusterId && (knowledge ? theoryStatus : practice && (practice.loading ? <p role="status">Đang tải bài tập…</p> : practice.error && (
            <div className="card"><p role="alert">{practice.error}</p><button type="button" className="btn alt" onClick={practice.onRetry}>Thử lại</button></div>
          )))}
        </div>
      )}
    </section>
  );
}
