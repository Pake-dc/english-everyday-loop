import { Fragment } from 'react';
import { PART_META, type TopicGroup } from '../data';
import type { PartCode, UserState } from '../types';
import { Icon } from './Navigation';

export function searchKey(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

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
  level: string;
  setLevel: (value: string) => void;
  onMix: () => void;
  onSelect: (topic: TopicGroup) => void;
}

export function TopicList({ part, topics, done, loading, error, onRetry, query, setQuery, level, setLevel, onMix, onSelect }: Props) {
  const batch = part === 'g' || part === 'l1';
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
      {part === 'g' && (
        <div className="seg" role="group" aria-label="Độ khó">
          {[['all', 'Tất cả'], ['basic', 'Cơ bản'], ['advanced', 'Nâng cao']].map(([id, label]) => (
            <button type="button" key={id} className={level === id ? 'sel' : ''}
              aria-pressed={level === id} onClick={() => setLevel(id)}>{label}</button>
          ))}
        </div>
      )}
      {loading ? <p role="status">Đang tải chủ đề…</p> : error ? (
        <div role="alert" className="card">{error}<button type="button" className="btn alt" onClick={onRetry}>Thử lại</button></div>
      ) : !topics.length ? (
        <div className="empty">
          <Icon name="search" size={32}/><h2>Không tìm thấy chủ đề</h2>
          <button className="btn alt" type="button" onClick={() => { setQuery(''); setLevel('all'); }}>Xóa bộ lọc</button>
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
            const advanced = part === 'g' && x.n.startsWith('Nâng cao · ');
            const header = part === 'g' && level === 'all' && (!i || advanced !== topics[i - 1].n.startsWith('Nâng cao · '));
            return (
              <Fragment key={key}>
                {header && <h2>{advanced ? 'Nâng cao' : 'Cơ bản'}</h2>}
                <button type="button" className="card topic" onClick={() => onSelect(x)}>
                  <span className="part-no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="grow">
                    <b>{advanced ? x.n.slice('Nâng cao · '.length) : x.n.replace(/^🔊 /, '')}</b>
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
