import { useState } from 'react';
import { SKILL_LIST, partsOf } from '../data';
import type { PartCode, SkillCode } from '../types';
import { SkillArt } from './SkillArt';
import { Icon } from './Navigation';
import fox from '../reading-fox.webp';

const english: Record<SkillCode, string> = {
  r: 'Reading', l: 'Listening', w: 'Writing', s: 'Speaking', g: 'Grammar', v: 'Vocabulary',
};

export function DailyBanner({ onStart }: { onStart: () => void }) {
  return (
    <section className="daily-banner">
      <svg className="scenery" aria-hidden="true" viewBox="0 0 1100 300" preserveAspectRatio="none">
        <path fill="currentColor" opacity=".4" d="M330 300Q498 287 576 168T830 94T1100 0V300Z" />
        <path fill="currentColor" opacity=".55" d="M234 300Q445 286 549 227T819 168Q944 185 1100 69V300Z" />
        <path fill="#fff" opacity=".48" d="M880 300Q1024 268 1100 194V300ZM367 300Q509 275 655 287T907 300Z" />
        <path fill="#fff" opacity=".8" d="M992 70Q990 58 1008 58C1011 28 1050 26 1055 52Q1081 48 1081 70ZM514 196Q514 186 525 186C528 166 554 165 557 185Q573 179 577 196Z" />
      </svg>
      <svg className="plane" viewBox="0 0 170 112" fill="none" aria-hidden="true">
        <path d="M2 104C73 102 115 57 74 55C44 54 66 107 129 39" stroke="currentColor" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round"/>
        <path d="M106 23L167 3L143 49L131 31Z" fill="white"/>
        <path d="M125 29L167 3L132 33L125 42Z" fill="#7297f3"/><path d="M125 42L132 33L136 39Z" fill="#5375cf"/>
      </svg>
      <img className="fox" src={fox} alt="" fetchPriority="high" />
      <div className="banner-copy">
        <div className="daily-label"><Icon name="sparkles" size={18}/>Gợi ý hôm nay</div>
        <h1>Từ vựng <span>mỗi ngày</span></h1>
        <p className="wide-copy">Luyện 30 hoặc 50 câu trắc nghiệm theo chiều Anh → Việt hoặc Việt → Anh.</p>
        <p className="compact-copy">30 hoặc 50 câu hỏi.<br/>Tự chọn chiều dịch.</p>
        <button type="button" className="btn cta" onClick={onStart}>Học ngay <Icon name="arrow" /></button>
      </div>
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
      <SkillArt k={skill} />
      <span className="skill-copy">
        <strong>{label}</strong>
        <span lang="en">{english[skill]}</span>
        <small><Icon name="layers" size={15} />{detail}</small>
      </span>
      <span className="tile-arrow"><Icon name="arrow" size={18} /></span>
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
              detail={topics ? `${topics} chủ đề` : `${parts.length} phần`} />
          );
        })}
      </div>
    </section>
  );
}
