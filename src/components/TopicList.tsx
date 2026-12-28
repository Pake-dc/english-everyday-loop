import { Fragment } from 'react';
import { aptisGrammarHref, clusterTopics, matchesGrammarSearch, type GrammarBank, type GrammarCluster, type GrammarLevel } from '../grammarCatalog';
import type { GrammarPosition } from '../grammarNavigation';
import { PART_META, type TopicGroup } from '../data';
import type { PartCode, UserState } from '../types';
import { Icon } from './Navigation';

export { searchKey } from '../grammarCatalog';

export function mixSizes(part: PartCode, count: number) {
  const choices = part === 'g' || part === 'l1' ? [5, 10, 20, 30] : [1, 2, 3];
  return count < choices[0] ? [count] : choices.filter((v) => v <= count);
}

export function defaultSize(part: PartCode, count: number) {
  const sizes = mixSizes(part, count);
  return sizes.includes(PART_META[part].def) ? PART_META[part].def : sizes[0];
}

interface Props {
  part: PartCode;
  topics: TopicGroup[];
  done: UserState['done'];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  query: string;
  setQuery: (value: string) => void;
  onMix: () => void;
  onSelect: (topic: TopicGroup) => void;
}

export function TopicList({ part, topics, done, loading, error, onRetry, query, setQuery, onMix, onSelect }: Props) {
  const batch = part === 'l1';
  return (
    <>
      <div className="topic-tools">
        <label className="search">
          <Icon name="search" />
          <input type="search" aria-label="Tìm chủ đề" placeholder="Tìm chủ đề…" value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button className="btn alt" type="button" disabled={loading || !!error} onClick={onMix}>
          <Icon name="shuffle" /> Luyện trộn
        </button>
      </div>
      {loading ? <p role="status">Đang tải chủ đề…</p> : error ? (
        <div role="alert" className="card">{error}<button type="button" className="btn alt" onClick={onRetry}>Thử lại</button></div>
      ) : !topics.length ? (
        <div className="empty">
          <Icon name="search" size={32}/><h2>Không tìm thấy chủ đề</h2>
          <button className="btn alt" type="button" onClick={() => setQuery('')}>Xóa bộ lọc</button>
        </div>
      ) : (
        <>
          <p className="m topic-count" role="status">{topics.length} chủ đề</p>
          {topics.map((x, i) => {
            const key = `${x.t}:${x.n}`;
            const variants = !batch && x.items.length > 1;
            const completed = variants
              ? x.items.filter((_, j) => done[`${key}:${j}`]).length
              : done[key] || 0;
            return (
              <Fragment key={key}>
                <button type="button" className="card topic" onClick={() => onSelect(x)}>
                  <span className="part-no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="grow">
                    <b>{x.n.replace(/^🔊 /, '')}</b>
                    {variants ? <span className="m">{completed ? `${completed}/` : ''}{x.items.length} phiên bản</span>
                      : batch ? <span className="m">{x.items.length} câu</span> : null}
                  </span>
                  {completed === (variants ? x.items.length : 1)
                    ? <span className="chk" aria-label="Đã hoàn thành">✓</span> : <Icon name="chevron" size={18}/>}
                </button>
              </Fragment>
            );
          })}
        </>
      )}
    </>
  );
}

interface GrammarPracticeProps {
  cluster: GrammarCluster | undefined;
  topics?: TopicGroup[];
  position: GrammarPosition;
  onPosition: (patch: Partial<GrammarPosition>) => void;
  done?: UserState['done'];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSelect?: (topic: TopicGroup) => void;
  onMix?: (cluster: string, level: GrammarLevel) => void;
}

export const GRAMMAR_LEVEL_LABELS = { all: 'Tất cả', basic: 'Cơ bản', advanced: 'Nâng cao' } as const;

export function GrammarPracticeList({ cluster, topics, position, onPosition, done = {}, loading, error, onRetry, onSelect, onMix }: GrammarPracticeProps) {
  const { practiceLevel, row: openedRow, bankLevel } = position;
  const available = new Map(topics?.map((topic) => [topic.n, topic]));
  const count = (bank: GrammarBank) => available.get(bank.n)?.items.length ?? bank.count;
  const isDone = (bank: GrammarBank) => Boolean(done[`g:${bank.n}`]);
  const openBank = (bank: GrammarBank) => {
    const topic = available.get(bank.n);
    if (topic) onSelect?.(topic);
  };

  if (loading) return <p role="status">Đang tải bài tập…</p>;
  if (error) return <div className="card"><p role="alert">{error}</p><button className="btn alt" type="button" onClick={onRetry}>Thử lại</button></div>;
  if (!cluster) return (
    <>
      <p className="m" role="status">Các bộ mới đang chờ phân nhóm.</p>
      {clusterTopics(topics ?? [], null, practiceLevel).filter((topic) => matchesGrammarSearch(position.query, [topic.n])).map((topic) => (
        <button key={topic.n} type="button" className="card" onClick={() => onSelect?.(topic)}>
          <span className="grow"><strong>{topic.n}</strong><span className="m grammar-meta">{topic.items.length} câu</span></span>
          {done[`g:${topic.n}`] ? <span className="chk" aria-label="Đã xong">✓</span> : <Icon name="chevron" />}
        </button>
      ))}
    </>
  );

  const rows = cluster.practice.map((row) => {
    const banks = topics ? row.banks.filter((bank) => {
      const topic = available.get(bank.n);
      return topic?.cat === bank.cat && topic.lvl === bank.lvl;
    }) : row.banks;
    return { ...row, banks, visible: banks.filter((bank) => practiceLevel === 'all' || practiceLevel === bank.lvl) };
  }).filter((row) => row.visible.length);

  return (
    <>
      {onMix && rows.length > 0 && <div className="row grammar-practice-tools">
        <button type="button" className="btn alt" onClick={() => onMix(cluster.id, practiceLevel)}>
          <Icon name="shuffle" /> Trộn trong cụm{practiceLevel !== 'all' && ` · ${GRAMMAR_LEVEL_LABELS[practiceLevel]}`}
        </button>
      </div>}
      {!rows.length && <div className="empty">
        <p>Cụm này chưa có bài tập ở mức đã chọn.</p>
        <button type="button" className="btn alt" onClick={() => onPosition({ practiceLevel: 'all' })}>Xem mọi mức</button>
      </div>}
      {rows.map((row) => {
        const open = openedRow === row.id;
        const complete = row.banks.filter(isDone).length;
        const levels = ['basic', 'advanced'] as const;
        return (
          <section className="card grammar-practice-row" key={row.id}>
            <button className="grammar-row-head" type="button" aria-expanded={open} onClick={() => onPosition({ row: open ? null : row.id, bankLevel: 'all' })}>
              <span className="grow"><strong>{row.title}</strong>
                <span className="m grammar-meta">{row.visible.reduce((sum, bank) => sum + count(bank), 0)} câu{topics && ` · ${complete}/${row.banks.length} bộ`}</span>
              </span>
              {complete === row.banks.length && <span className="chk" aria-label="Đã xong">✓</span>}
              <Icon name="chevron" />
            </button>
            {open && <div className="grammar-bank-list">
              {levels.map((level) => {
                const banks = row.visible.filter((bank) => bank.lvl === level);
                if (!banks.length) return null;
                const label = `${GRAMMAR_LEVEL_LABELS[level]} · ${banks.reduce((sum, bank) => sum + count(bank), 0)} câu`;
                const checked = banks.every(isDone) && <span aria-label="Đã xong"> ✓</span>;
                return <div key={level}>
                  {banks.length === 1 && !onSelect ? <a className="grammar-bank" href={aptisGrammarHref(banks[0].id)}>{label} · Luyện trên Aptis</a> : (
                    <button type="button" className="lvl-chip" aria-expanded={banks.length > 1 ? bankLevel === level : undefined} onClick={() => {
                      if (banks.length === 1) openBank(banks[0]);
                      else onPosition({ bankLevel: bankLevel === level ? 'all' : level });
                    }}>{label}{checked}</button>
                  )}
                  {banks.length > 1 && bankLevel === level && banks.map((bank, i) => {
                    const name = bank.label === GRAMMAR_LEVEL_LABELS[level] ? `Bộ ${i + 1}` : bank.label;
                    const text = <><span>{name} · {count(bank)} câu</span>{isDone(bank) && <span className="chk" aria-label="Đã xong">✓</span>}</>;
                    return onSelect ? (
                      <button type="button" className="grammar-bank" key={bank.id} onClick={() => openBank(bank)}>{text}</button>
                    ) : (
                      <a className="grammar-bank" key={bank.id} href={aptisGrammarHref(bank.id)}>{text}<span>Luyện trên Aptis</span></a>
                    );
                  })}
                </div>;
              })}
            </div>}
          </section>
        );
      })}
    </>
  );
}
