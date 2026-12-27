import { useEffect, useRef } from 'react';
import { FontSizeControl, ThemeToggle } from './Icons';

const paths = {
  knowledge: 'M12 6C9 3 5 3 2 4V19C5 18 9 18 12 21C15 18 19 18 22 19V4C19 3 15 3 12 6ZM12 6V21',
  down: 'M6 9L12 15L18 9',
  home: 'M3 4Q3 3 4 3H9Q10 3 10 4V9Q10 10 9 10H4Q3 10 3 9ZM14 4Q14 3 15 3H20Q21 3 21 4V9Q21 10 20 10H15Q14 10 14 9ZM3 15Q3 14 4 14H9Q10 14 10 15V20Q10 21 9 21H4Q3 21 3 20ZM14 15Q14 14 15 14H20Q21 14 21 15V20Q21 21 20 21H15Q14 21 14 20Z',
  mock: 'M8 5H6Q4 5 4 7V20Q4 22 6 22H18Q20 22 20 20V7Q20 5 18 5H16M8 3Q8 2 9 2H15Q16 2 16 3V6H8ZM8 11H16M8 15H13',
  res: 'M9 21H3V12H9M9 21V7H15V21M15 21H21V3H15V7M9 21H15',
  sparkles: 'M10 4C11 10 12 11 18 12C12 13 11 14 10 20C9 14 8 13 2 12C8 11 9 10 10 4ZM19 2V7M16.5 4.5H21.5M19 17V21M17 19H21',
  arrow: 'M4 12H20M13 5L20 12L13 19',
  back: 'M20 12H4M11 5L4 12L11 19',
  chevron: 'M9 5L16 12L9 19',
  close: 'M6 6L18 18M18 6L6 18',
  list: 'M4 5H4.2M4 12H4.2M4 19H4.2M9 5H21M9 12H21M9 19H21',
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5ZM16 16L21 21',
  shuffle: 'M3 6H5C11 6 13 18 19 18H21M17 14L21 18L17 22M3 18H5Q8 18 10 15M14 9Q16 6 19 6H21M17 2L21 6L17 10',
  layers: 'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
  time: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM12 7V12L15 14',
  quick: 'M13 2L4 14H11L10 22L20 9H13Z',
  short: 'M6 4H20V21H6ZM3 8H8M3 13H8M3 18H8M12 9H16M12 13H16',
  full: 'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M8 21H16',
  info: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM12 11V16M12 7.5V8',
  play: 'M6 3L20 12L6 21Z',
  stop: 'M5 5H19V19H5Z',
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export type Tab = 'knowledge' | 'home' | 'mock' | 'res';

const EXAMS = [
  { label: 'Aptis', path: '' },
  { label: 'VSTEP', path: 'vstep/' },
] as const;

export type Exam = typeof EXAMS[number]['label'];

export function examRoot(exam: Exam) {
  return exam === 'Aptis' ? './' : '../';
}

export function ExamSwitch({ exam }: { exam: Exam }) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!details.current?.contains(event.target as Node)) details.current?.removeAttribute('open');
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  return (
    <details ref={details} className="exam-switch" onKeyDown={(event) => {
      if (event.key === 'Escape' && details.current?.open) {
        details.current.open = false;
        summary.current?.focus();
      }
    }}>
      <summary ref={summary} aria-label={`Chọn hệ thi · ${exam}`}>
        {exam} <Icon name="down" size={15} />
      </summary>
      <nav aria-label="Các hệ thi" className="exam-options">
        {EXAMS.map(({ label, path }) => (
          <a key={label} href={examRoot(exam) + path} aria-current={label === exam ? 'page' : undefined}
            onClick={label === exam ? (event) => {
              event.preventDefault();
              details.current?.removeAttribute('open');
              summary.current?.focus();
            } : undefined}>
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}

export function AppBrand({ exam, onHome }: { exam: Exam; onHome?: () => void }) {
  const logo = (
    <>
      <img src={`${examRoot(exam)}book.svg`} width="42" height="42" alt="" />
      <span className="brand-label">English Everyday</span>
    </>
  );
  return onHome ? (
    <button className="brand" type="button" onClick={onHome} aria-label="English Everyday · Trang chủ">
      {logo}
    </button>
  ) : <div className="brand">{logo}</div>;
}

export function AppHeader({ exam, tab, onNavigate }: { exam: Exam; tab: Tab; onNavigate?: (id: Tab) => void }) {
  const tabs = [
    ['knowledge', 'Kiến thức'], ['home', 'Luyện tập'], ['mock', 'Thi thử'],
    ['res', exam === 'Aptis' ? 'CEFR Level' : 'Bậc'],
  ] as const;
  return (
    <header className="site-header">
      <div className="shell">
        <AppBrand exam={exam} onHome={onNavigate && (() => onNavigate('home'))} />
        {onNavigate && (
          <nav className="main-nav" aria-label="Điều hướng chính">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined}
                onClick={() => onNavigate(id)}>
                <Icon name={id} size={21} /> {label}
              </button>
            ))}
          </nav>
        )}
        <ExamSwitch exam={exam} />
        <div className="headerUtils">
          <FontSizeControl />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function PageHeader({ title, onBack, backDisabled }: {
  title: string; onBack: () => void; backDisabled?: boolean;
}) {
  return (
    <div className="top row">
      <button type="button" aria-label="Quay lại" disabled={backDisabled} onClick={onBack}><Icon name="back" /></button>
      <h1 className="grow">{title}</h1>
    </div>
  );
}
