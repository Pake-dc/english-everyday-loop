import { grammarCounts } from '../grammarCatalog';
import { useState } from 'react';
import { SKILL_LIST, partsOf } from '../data';
import type { PartCode, SkillCode } from '../types';
import bunny from '../bunny.webp';
import { Icon } from './Navigation';


const english: Record<SkillCode, string> = {
  r: 'Reading', l: 'Listening', w: 'Writing', s: 'Speaking', g: 'Grammar', v: 'Vocabulary',
};

export function DailyBanner({ onStart }: { onStart: () => void }) {
  return (
    <section className="daily-banner">
      <div className="bunny-sky" aria-hidden="true">
        <svg viewBox="0 0 920 140" preserveAspectRatio="none" className="clouds">
          <path fill="currentColor" opacity=".55" d="M0 54 Q32 38 47 86 Q84 71 117 113 Q147 58 182 95 Q203 58 225 98 Q264 93 277 140 H0ZM480 140 Q516 81 555 115 Q592 53 652 110 Q685 79 730 119 Q760 85 818 99 Q854 58 878 76 Q887 41 920 51 V140Z"/>
          <path fill="currentColor" d="M0 87 Q35 66 66 113 Q117 86 140 115 Q166 89 192 121 Q224 117 233 140 H0ZM573 140 Q607 100 635 130 Q671 71 718 123 Q747 99 776 122 Q808 74 864 103 Q891 71 920 87V140Z"/>
        </svg>
        <i/><i/><i/><i/><i/>
        <svg className="sky-heart" viewBox="0 0 24 22" fill="currentColor"><path d="M12 5C3-6-5 6 4 14L12 21L20 14C29 6 21-6 12 5Z"/></svg>
      </div>
      <img className="daily-bunny" src={bunny} width="116" height="116" alt="" fetchPriority="high"/>
      <div className="banner-copy">
        <h1>Từ vựng mỗi ngày</h1>
        <p>30 hoặc 50 câu <span>·</span> Anh – Việt</p>
      </div>
      <button type="button" className="btn cta" onClick={onStart}><Icon name="play" size={15}/>Học ngay</button>
    </section>
  );
}

export function SkillTile({ skill, label, detail, onChoose }: {
  skill: SkillCode;
  label: string;
  detail: string;
  onChoose: () => void;
}) {
  return (
    <button type="button" className={`skillTile ${skill}`} onClick={onChoose}>
      <span className="art" aria-hidden="true"><i/><i/></span>
      <span className="skill-copy">
        <strong>{label}</strong>
        <span lang="en">{english[skill]}</span>
        <small><Icon name="layers" size={15} />{detail}</small>
      </span>

    </button>
  );
}

export function SkillGrid({ counts, rank, onChoose }: {
  counts: Partial<Record<PartCode, number>>;
  rank?: string | null;
  onChoose: (skill: SkillCode) => void;
}) {
  const [list, setList] = useState(() => {
    try { return localStorage.getItem('aptis_skill_view') === 'list'; } catch { return false; }
  });
  return (
    <section>
      <div className="section-heading row">
        <h2 className="grow">Luyện theo kỹ năng</h2>
        {rank && <span className="tag">CEFR · {rank}</span>}
        <div className="view-switch" role="group" aria-label="Cách hiển thị">
          {(['home', 'list'] as const).map((view) => {
            const label = view === 'list' ? 'Danh sách' : 'Lưới';
            return (
              <button type="button" key={view} title={label} aria-label={label} aria-pressed={list === (view === 'list')}
                onClick={() => {
                  setList(view === 'list');
                  try { localStorage.setItem('aptis_skill_view', view); } catch { /* Vẫn dùng được khi tắt lưu trữ. */ }
                }}>
                <Icon name={view} size={19}/>
              </button>
            );
          })}
        </div>
      </div>
      <div className={list ? 'skillGrid list' : 'skillGrid'}>
        {SKILL_LIST.map(({ k, n }) => {
          const parts = partsOf(k);
          const topics = parts.reduce((sum, part) => sum + (counts[part] || 0), 0);
          return (
            <SkillTile key={k} skill={k} label={n} onChoose={() => onChoose(k)}
              detail={k === 'g' ? grammarCounts : topics ? `${topics} chủ đề` : `${parts.length} phần`} />
          );
        })}
      </div>
    </section>
  );
}
