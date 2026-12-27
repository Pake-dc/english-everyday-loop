import { useEffect, useState } from 'react';
import { examRoot, Icon, PageHeader, type Exam } from './Navigation';

interface RuleTable {
  columns: string[];
  rows: string[][];
}

interface Lesson {
  id: string;
  part: string;
  title: string;
  relatedTopic: string | null;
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

function TheoryTable({ title, table }: { title: string; table: RuleTable }) {
  return (
    <div className="score-table-scroll theory-table" role="region" aria-label={title} tabIndex={0}>
      <table className="score-table">
        <caption>{title}</caption>
        <thead><tr>{table.columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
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
  const [opening, setOpening] = useState(false);
  const [practiceError, setPracticeError] = useState('');
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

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

  if (lesson) {
    const topic = lesson.relatedTopic;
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
        <PageHeader title={lesson.title} backDisabled={opening} onBack={() => {
          setLesson(null);
          setPracticeError('');
          setActiveGroup(null);
          window.scrollTo(0, 0);
        }} />
        <p className="m">{lesson.part}</p>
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
        {topic && (onPractice ? (
          <button type="button" className="btn" disabled={opening} onClick={async () => {
            setOpening(true);
            setPracticeError('');
            try {
              await onPractice(topic);
            } catch (err) {
              setPracticeError(err instanceof Error ? err.message : 'Không mở được bài luyện tập.');
            } finally {
              setOpening(false);
            }
          }}>
            {opening ? 'Đang mở bài…' : 'Luyện tập chủ đề này'} <Icon name="arrow" />
          </button>
        ) : (
          <a className="btn theory-practice" href={`../?${new URLSearchParams({ grammarTopic: topic })}`}>
            Luyện tập chủ đề này trên Aptis <Icon name="arrow" />
          </a>
        ))}
        {practiceError && <p role="alert">{practiceError}</p>}
      </article>
    );
  }

  const parts = new Map<string, Lesson[]>();
  for (const item of data?.lessons ?? []) {
    if (!parts.has(item.part)) parts.set(item.part, []);
    parts.get(item.part)!.push(item);
  }
  return (
    <section className="grammar-theory">
      <h1>Lý thuyết ngữ pháp cơ bản</h1>
      {!data && (error ? (
        <div className="empty">
          <p role="alert">Không tải được bài học ngữ pháp.</p>
          <button type="button" className="btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button>
        </div>
      ) : <p className="sub" role="status">Đang tải bài học…</p>)}
      {data && !parts.size && <p className="sub">Chưa có bài học.</p>}
      {[...parts].map(([part, lessons]) => (
        <section key={part}>
          <h2>{part}</h2>
          {lessons.map((item) => (
            <button key={item.id} type="button" className="card theory-lesson" onClick={() => {
              setOpening(false);
              setLesson(item);
              setActiveGroup(null);
              window.scrollTo(0, 0);
            }}>
              <span className="exam-icon"><Icon name="knowledge" /></span>
              <strong className="grow">{item.title}</strong>
              <Icon name="chevron" />
            </button>
          ))}
        </section>
      ))}
    </section>
  );
}
