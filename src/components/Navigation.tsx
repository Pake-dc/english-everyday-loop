import { activeDays, dayId } from '../activity';
import { useEffect, useRef, useState } from 'react';
import { FONT_LABELS, FONT_STEPS, MoonIcon, SunIcon, useFontSizeIndex } from './Icons';
import { isDark, toggleTheme } from '../theme';

const paths = {
  calendar: 'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM7 3V7M17 3V7M3 10H21M8 15H9M14 15H15',
  leaf: 'M4 18C0 4 15 8 21 2C22 14 16 23 4 18ZM2 22L14 10',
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
  lock: 'M6 11V8A6 6 0 1 1 18 8V11M5 11H19Q20 11 20 12V20Q20 21 19 21H5Q4 21 4 20V12Q4 11 5 11ZM12 15V17',
  settings: 'M12 15A3 3 0 1 0 12 9A3 3 0 1 0 12 15Z'
    + 'M19.4 15A1.65 1.65 0 0 0 19.73 16.82L19.79 16.88A2 2 0 1 1 16.96 19.71L16.9 19.65A1.65 1.65 0 0 0 15.08 19.32A1.65 1.65 0 0 0 14.08 20.83V21A2 2 0 1 1 10.08 21V20.91A1.65 1.65 0 0 0 9.08 19.4A1.65 1.65 0 0 0 7.26 19.73L7.2 19.79A2 2 0 1 1 4.37 16.96L4.43 16.9A1.65 1.65 0 0 0 4.76 15.08A1.65 1.65 0 0 0 3.25 14.08H3A2 2 0 1 1 3 10.08H3.09A1.65 1.65 0 0 0 4.6 9.08A1.65 1.65 0 0 0 4.27 7.26L4.21 7.2A2 2 0 1 1 7.04 4.37L7.1 4.43A1.65 1.65 0 0 0 8.92 4.76A1.65 1.65 0 0 0 9.92 3.25V3A2 2 0 1 1 13.92 3V3.09A1.65 1.65 0 0 0 14.92 4.6A1.65 1.65 0 0 0 16.74 4.27L16.8 4.21A2 2 0 1 1 19.63 7.04L19.57 7.1A1.65 1.65 0 0 0 19.24 8.92A1.65 1.65 0 0 0 20.75 9.92H21A2 2 0 1 1 21 13.92H20.91A1.65 1.65 0 0 0 19.4 14.92Z',
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

/** Biểu tượng hai tông màu cho thanh bên và thanh tab. */
function TabArt({name}: {name: Tab | 'devil'}) {
  const paths = {
    home: <><path fill="#ba9df7" d="M3 14Q1 12 4 10L12 3Q14 1.5 16 3L24 10Q27 12 25 14L24 15V22Q24 25 21 25H7Q4 25 4 22V15Z"/><path fill="#fff5fc" d="M14 21C6 16 11 12 14 15C17 12 22 16 14 21Z"/></>,
    knowledge: <><path fill="#88c7fd" d="M2 7Q2 5 5 5Q10 5 14 8Q18 5 23 5Q26 5 26 7V22Q26 23 24 23Q18 22 14 25Q9 22 4 23Q2 23 2 22Z"/><path d="M14 8V24M6 11L10 12M6 15L10 16M18 12L22 11"/><path d="M19 5V14L21 12L23 13V5" fill="#ffe193"/></>,
    mock: <><rect x="5" y="5" width="18" height="20" rx="4" fill="#ffbab8"/><rect x="10" y="2" width="8" height="6" rx="2" fill="#fff2c3"/><path d="M10 13L12 15L17 11M10 20H18"/></>,
    res: <><path d="M7 5H3Q2 14 10 14M21 5H25Q26 14 18 14M14 17V23M9 24H19"/><path fill="#ffcf61" d="M7 4H21V10Q21 18 14 18Q7 18 7 10Z"/><path stroke="none" fill="#fff9e8" d="M14 6L15.4 9L19 9.5L16.5 12L17 15L14 13.5L11 15L11.5 12L9 9.5L12.5 9Z"/></>,
    devil: <><ellipse cx="14" cy="19" rx="8" ry="6.4" fill="#ffcf9e" stroke="none"/>
      <ellipse cx="6" cy="10" rx="3" ry="3.6" fill="#ffcf9e" stroke="none"/>
      <ellipse cx="13" cy="5.5" rx="3" ry="3.6" fill="#ffcf9e" stroke="none"/>
      <ellipse cx="21" cy="7.5" rx="3" ry="3.6" fill="#ffcf9e" stroke="none"/>
      <ellipse cx="24.5" cy="14" rx="2.6" ry="3.2" fill="#ffcf9e" stroke="none"/></>,
  };
  return <svg className="tab-art" viewBox="0 0 28 28" width="25" height="25" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65" fill="none" aria-hidden="true">{paths[name]}</svg>;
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

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Cỡ chữ, chế độ hiển thị, và (nếu có) đồng bộ thiết bị khác. */
function SettingsMenu({ dark, toggle, onOpenSync }: { dark: boolean; toggle: () => void; onOpenSync?: () => void }) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const [fontIdx, setFontIdx] = useFontSizeIndex();


  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!details.current?.contains(event.target as Node)) details.current?.removeAttribute('open');
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  return (
    <details ref={details} className="settings-menu" onKeyDown={(event) => {
      if (event.key === 'Escape' && details.current?.open) {
        details.current.open = false;
        summary.current?.focus();
      }
    }}>
      <summary ref={summary} aria-label="Cài đặt" title="Cài đặt">
        <Icon name="settings" size={19} />
      </summary>
      <div className="settings-panel">
        <p className="settings-label">Cỡ chữ</p>
        <div className="settings-group" role="group" aria-label="Chọn cỡ chữ">
          {FONT_STEPS.map((px, i) => (
            <button key={px} type="button" aria-pressed={i === fontIdx} onClick={() => setFontIdx(i)}>
              <span>{FONT_LABELS[i]}</span>
              {i === fontIdx ? <CheckIcon /> : null}
            </button>
          ))}
        </div>
        <p className="settings-label">Giao diện</p>
        <div className="settings-group" role="group" aria-label="Chọn giao diện">
          <button type="button" aria-pressed={!dark} onClick={() => dark && toggle()}>
            <span><SunIcon /> Sáng</span>
            {!dark ? <CheckIcon /> : null}
          </button>
          <button type="button" aria-pressed={dark} onClick={() => !dark && toggle()}>
            <span><MoonIcon /> Tối</span>
            {dark ? <CheckIcon /> : null}
          </button>
        </div>
        {onOpenSync && (
          <>
            <p className="settings-label">Đồng bộ</p>
            <div className="settings-group" role="group" aria-label="Đồng bộ thiết bị">
              <button type="button" onClick={() => { details.current?.removeAttribute('open'); onOpenSync(); }}>
                <span>📱 Đồng bộ thiết bị khác</span>
              </button>
            </div>
          </>
        )}
      </div>
    </details>
  );
}

export function AppBrand({ exam, onHome }: { exam: Exam; onHome?: () => void }) {
  const logo = (
    <>
      <img src={`${examRoot(exam)}icon-180.png`} width="42" height="42" alt="" />
      <span className="brand-label">English <em>Everyday</em></span>
    </>
  );
  return onHome ? (
    <button className="brand" type="button" onClick={onHome} aria-label="English Everyday · Trang chủ">
      {logo}
    </button>
  ) : <div className="brand">{logo}</div>;
}

export function Week({date = new Date()}: {date?: Date}) {
  const [days, setDays] = useState(activeDays);
  useEffect(() => {
    const read = () => setDays(activeDays());
    window.addEventListener('ee-study', read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('ee-study', read);
      window.removeEventListener('storage', read);
    };
  }, []);
  const week = Array.from({length: 7}, (_, i) => {
    const d = new Date(date);
    d.setDate(date.getDate() - (date.getDay() + 6) % 7 + i);
    return { id: dayId(d), name: i === 6 ? 'CN' : 'T' + (i + 2), done: days.includes(dayId(d)) };
  });
  const n = week.filter(x => x.done).length;
  return <aside className="week" aria-label="Số ngày luyện tập trên thiết bị này">
    <div className="week-title"><Icon name="sparkles" size={18}/>Tuần này</div>
    <div className="days">{week.map(d =>
      <span key={d.id} aria-current={d.id === dayId(date) ? 'date' : undefined}
        title={d.done ? 'Đã luyện tập' : d.id} className={d.done ? 'studied' : ''}>
        {d.name}<i>{d.done ? <CheckIcon/> : ''}</i>
      </span>)}</div>
    <p>Đã luyện tập <b>{n}/7 ngày</b></p>
  </aside>;
}

export function AppHeader({ exam, tab, onNavigate, focus, extraTab, onOpenSync }: {
  exam: Exam; tab: Tab; onNavigate?: (id: Tab) => void; focus?: boolean;
  /** Mục điều hướng thêm ngoài 4 tab cố định (hiện chỉ dùng cho "Lộ trình" bên Aptis) —
   * tách riêng khỏi Tab/onNavigate vì không phải lúc nào cũng gắn với 1 `tab` cụ thể. */
  extraTab?: { label: string; active: boolean; onClick: () => void };
  /** Mở màn đồng bộ thiết bị (mã/QR) từ mục Cài đặt — chỉ Aptis truyền vào, vì đây là nơi
   * có cả tiến độ Lộ trình lẫn điểm Thi thử cần mang theo. */
  onOpenSync?: () => void;
}) {
  const [dark, setDark] = useState(isDark);
  const toggle = () => setDark(toggleTheme());
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setDate(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const tabs = [
    ['home', 'Luyện tập'], ['knowledge', 'Kiến thức'], ['mock', 'Thi Thử'], ['res', 'Bậc CEFR'],
  ] as const;
  const brand = <AppBrand exam={exam} onHome={onNavigate && (() => onNavigate('home'))} />;
  // Thứ tự hiển thị: Luyện tập · Tiến độ (Lộ trình) · Kiến thức · Thi Thử · Bậc CEFR —
  // "Tiến độ" chèn ngay sau "Luyện tập" thay vì luôn nằm cuối cùng như trước.
  const items: Array<{ id: Tab | 'devil'; label: string; active: boolean; onClick: () => void }> = [];
  for (const [id, label] of tabs) {
    items.push({ id, label, active: !extraTab?.active && tab === id, onClick: () => onNavigate!(id) });
    if (id === 'home' && extraTab) {
      items.push({ id: 'devil', label: extraTab.label, active: extraTab.active, onClick: extraTab.onClick });
    }
  }
  return <header className={focus ? 'site-header focus' : 'site-header'}>
    <div className="rail">
      {brand}
      {!focus && <nav className="exam-pick" aria-label="Chọn kỳ thi">
        {EXAMS.map(({label,path}) => <a key={label} href={examRoot(exam) + path}
          aria-current={exam === label ? 'page' : undefined}
          onClick={exam === label ? e => e.preventDefault() : undefined}>{label}</a>)}
      </nav>}
      {onNavigate && <nav className={extraTab ? 'main-nav has-extra' : 'main-nav'} aria-label="Điều hướng chính">
        {items.map(({ id, label, active, onClick }) => (
          <button key={id} type="button" aria-current={active ? 'page' : undefined} onClick={onClick}>
            <TabArt name={id} /> {label}
          </button>
        ))}
      </nav>}
      <Week date={date}/>
    </div>
    <div className="shell">
      <strong className="page-label">{items.find(it => it.active)?.label ?? tabs.find(([id]) => id === tab)?.[1]}</strong>
      <span className="date"><Icon name="calendar" size={18}/>{date.toLocaleDateString('vi-VN', {weekday:'long',day:'numeric',month:'long'})}</span>
      <button className="night" type="button" aria-label={dark ? 'Chế độ sáng' : 'Chế độ tối'} onClick={toggle}>
        {dark ? <SunIcon/> : <MoonIcon/>}
      </button>
      <SettingsMenu dark={dark} toggle={toggle} onOpenSync={onOpenSync} />
    </div>
  </header>;
}

export function PageHeader({ title, onBack, backDisabled, right }: {
  title: string; onBack: () => void; backDisabled?: boolean;
  /** Nội dung thêm ở cuối hàng tiêu đề (vd. nút "Đổi nhịp học" của Lộ trình) — tránh
   * chèn nút hành động xuống đoạn văn bên dưới, dễ bị đè/vỡ dòng ở màn hẹp. */
  right?: React.ReactNode;
}) {
  return (
    <div className="top row">
      <button type="button" aria-label="Quay lại" disabled={backDisabled} onClick={onBack}><Icon name="back" /></button>
      <h1 className="grow">{title}</h1>
      {right}
    </div>
  );
}
