import { useEffect, useState } from 'react';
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

export function GrammarTheory({ exam, onPractice }: {
  exam: Exam;
  onPractice?: (topic: string) => Promise<void>;
}) {
  const [data, setData] = useState<{ lessons: Lesson[] } | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [opening, setOpening] = useState<string | null>(null);
  const [practiceError, setPracticeError] = useState('');
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [openParts, setOpenParts] = useState<string[]>([ROADMAP[0].parts[0].name]);
  // Bài vừa đọc xong, để quay lại đúng chỗ trong danh sách.
  const [lastRead, setLastRead] = useState<string | null>(null);

  useEffect(() => {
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
        return { lessons };
      })
      .then((result) => { if (!controller.signal.aborted) setData(result); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [exam, retry]);

  useEffect(() => {
    if (!lesson && lastRead) document.getElementById(`theory-${lastRead}`)?.scrollIntoView({ block: 'center' });
  }, [lesson, lastRead]);

  const all = data?.lessons ?? [];
  const openLesson = (item: Lesson) => {
    setOpening(null);
    setPracticeError('');
    setLesson(item);
    setActiveGroup(null);
    window.scrollTo(0, 0);
  };

  if (lesson) {
    const topics = lessonTopics(lesson);
    const index = all.findIndex((item) => item.id === lesson.id);
    const previous = all[index - 1];
    const next = all[index + 1];
    const groups: string[] = [];
    for (const usage of lesson.usages) {
      if (usage.group && !groups.includes(usage.group)) groups.push(usage.group);
    }
    const hasGroups = groups.length >= 2;
    const selectedGroup = hasGroups ? (activeGroup && groups.includes(activeGroup) ? activeGroup : groups[0]) : null;
    const visibleUsages = hasGroups
      ? lesson.usages.filter((usage) => usage.group === selectedGroup)
      : lesson.usages;
    return (
      <article className="grammar-theory">
        <PageHeader title={lesson.title} backDisabled={Boolean(opening)} onBack={() => {
          setOpenParts((parts) => (parts.includes(lesson.part) ? parts : [...parts, lesson.part]));
          if (lesson.level !== level) setLevel(null);
          setLastRead(lesson.id);
          setLesson(null);
          setPracticeError('');
          setActiveGroup(null);
        }} />
        <p className="m">{[`Bài ${index + 1}/${all.length}`, lesson.part, lesson.level].filter(Boolean).join(' · ')}</p>
        {lesson.desc && <p className="theory-desc">{lesson.desc}</p>}
        {hasGroups && (
          <div className="usage-group-tabs" role="group" aria-label="Chọn dạng">
            {groups.map((group) => (
              <button
                key={group}
                type="button"
                className={group === selectedGroup ? 'sel' : ''}
                aria-pressed={group === selectedGroup}
                onClick={() => setActiveGroup(group)}
              >
                {group}
              </button>
            ))}
          </div>
        )}
        {visibleUsages.map((usage) => (
          <section key={usage.code} className="card theory-usage">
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
              <>
                <h3>Tóm tắt</h3>
                <ul>{usage.summary.map((line) => <li key={line}>{line}</li>)}</ul>
              </>
            )}
          </section>
        ))}
        {topics.map((topic) => {
          const name = topic.replace(/^Nâng cao · (.+)$/, '$1 · Nâng cao');
          const label = topics.length > 1 ? `Luyện tập: ${name}` : 'Luyện tập chủ đề này';
          return onPractice ? (
            <button key={topic} type="button" className="btn" disabled={Boolean(opening)} onClick={async () => {
              setOpening(topic);
              setPracticeError('');
              try {
                await onPractice(topic);
              } catch (err) {
                setPracticeError(err instanceof Error ? err.message : 'Không mở được bài luyện tập.');
              } finally {
                setOpening(null);
              }
            }}>
              {opening === topic ? 'Đang mở bài…' : label} <Icon name="arrow" />
            </button>
          ) : (
            <a key={topic} className="btn theory-practice" href={`../?${new URLSearchParams({ grammarTopic: topic })}`}>
              {label} trên Aptis <Icon name="arrow" />
            </a>
          );
        })}
        {practiceError && <p role="alert">{practiceError}</p>}
        <nav className="theory-next" aria-label="Chuyển bài">
          {next && (
            <button type="button" className="card" disabled={Boolean(opening)} onClick={() => openLesson(next)}>
              <span className="grow"><span className="m">Bài tiếp theo</span><strong>{index + 2}. {next.title}</strong></span>
              <Icon name="chevron" />
            </button>
          )}
          {previous && (
            <button type="button" className="card" disabled={Boolean(opening)} onClick={() => openLesson(previous)}>
              <span className="grow"><span className="m">Bài trước</span><strong>{index}. {previous.title}</strong></span>
            </button>
          )}
        </nav>
      </article>
    );
  }

  const known = new Set(ROADMAP.flatMap((stage) => stage.parts.map((part) => part.name)));
  const extra = [...new Set(all.map((item) => item.part))].filter((name) => !known.has(name));
  const stages = extra.length
    ? [...ROADMAP, { stage: 'Phần khác', hint: '', parts: extra.map((name) => ({ name, goal: '', exam: '' })) }]
    : ROADMAP;
  return (
    <section className="grammar-theory">
      <h1>Kiến thức ngữ pháp</h1>
      {!data && (error ? (
        <div className="empty">
          <p role="alert">Không tải được bài học ngữ pháp.</p>
          <button type="button" className="btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button>
        </div>
      ) : <p className="sub" role="status">Đang tải bài học…</p>)}
      {data && !all.length && <p className="sub">Chưa có bài học.</p>}
      {all.length > 0 && (
        <>
          <ul className="theory-guide">
            <li>{all.length} bài, xếp từ dễ đến khó. Mỗi bài dạy một chủ đề.</li>
            <li>Bài có nhiều thẻ: đọc thẻ đầu tiên trước, các thẻ sau là phần mở rộng.</li>
            <li>Sắp thi: ưu tiên bài có nhãn <b>Trọng tâm</b> (có từ 100 câu luyện tập trở lên).</li>
          </ul>
          <div className="usage-group-tabs" role="group" aria-label="Lọc theo trình độ">
            {[null, ...LEVELS].map((value) => (
              <button key={value ?? 'all'} type="button" className={value === level ? 'sel' : ''}
                aria-pressed={value === level} onClick={() => { setLastRead(null); setLevel(value); }}>
                {value ?? 'Tất cả'}
              </button>
            ))}
          </div>
          <details className="card theory-legend">
            <summary>Ký hiệu trong bài: S, V, V3, sb, st…</summary>
            <dl>{SYMBOLS.map(([sign, meaning]) => [<dt key={sign}>{sign}</dt>, <dd key={meaning}>{meaning}</dd>])}</dl>
          </details>
        </>
      )}
      {all.length > 0 && stages.map(({ stage, hint, parts }) => {
        const shown = parts
          .map((part) => ({ ...part, lessons: all.filter((item) => item.part === part.name && (!level || item.level === level)) }))
          .filter((part) => part.lessons.length);
        if (!shown.length) return null;
        return (
          <section key={stage} className="theory-stage">
            <h2>{stage}</h2>
            {hint && <p className="m">{hint}</p>}
            {shown.map((part) => {
              const open = Boolean(level) || openParts.includes(part.name);
              return (
                <div key={part.name} className="card theory-part">
                  <button type="button" className="theory-part-head" aria-expanded={open} disabled={Boolean(level)}
                    onClick={() => setOpenParts((names) => (
                      names.includes(part.name) ? names.filter((name) => name !== part.name) : [...names, part.name]
                    ))}>
                    <span className="grow">
                      <strong>{part.name}</strong>
                      <span className="m">{part.lessons.length} bài{part.goal && ` · ${part.goal}`}</span>
                    </span>
                    <Icon name="chevron" />
                  </button>
                  {open && (
                    <>
                      {part.exam && <p className="theory-exam"><b>Dùng khi thi:</b> {part.exam}</p>}
                      {part.lessons.map((item) => (
                        <button key={item.id} id={`theory-${item.id}`} type="button" className="theory-row" onClick={() => openLesson(item)}>
                          <span className="theory-num">{all.indexOf(item) + 1}</span>
                          <span className="grow">
                            <strong>{item.title}</strong>
                            {item.desc && <span className="m">{item.desc}</span>}
                            <span className="theory-tags">
                              {item.level && <span className="tag">{item.level}</span>}
                              {item.focus && <span className="tag h">Trọng tâm</span>}
                            </span>
                          </span>
                          <Icon name="chevron" />
                        </button>
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}
    </section>
  );
}
