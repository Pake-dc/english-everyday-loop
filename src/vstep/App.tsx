import { useEffect, useState } from 'react';
import { FontSizeControl, ThemeToggle } from '../components/Icons';
import { AppBrand, ExamSwitch, Icon, PageHeader } from '../components/Navigation';
import { examSections, loadCatalog, SKILL_EN, SKILL_NAME } from './data';
import { Guide } from './Guide';
import { fmtDate, fmtScore, Result } from './Results';
import { Runner } from './Runner';
import { countCorrect, level, overall, scoreAttempt } from './scoring';
import { clearRecordings, loadSession, loadStore, saveSession, saveStore } from './storage';
import type { Attempt, Catalog, Session, Skill, Store, Unit } from './types';
import { Confirm } from './ui';

type Tab = 'home' | 'mock' | 'res' | 'guide';
const TABS: Array<[Tab, string, Parameters<typeof Icon>[0]['name']]> = [
  ['home', 'Kỹ năng', 'home'], ['mock', 'Thi thử', 'mock'], ['res', 'Kết quả', 'res'], ['guide', 'Cấu trúc', 'info'],
];
const SKILLS: Skill[] = ['L', 'R', 'W', 'S'];
const SKILL_DESC: Record<Skill, string> = {
  L: '3 phần · 35 câu', R: '4 bài · 40 câu', W: 'Thư và bài luận', S: '3 phần · ghi âm',
};
const uid = () => Date.now().toString(36);

const blank = (mode: Session['mode'], name: string, sections: Session['sections']): Session => ({
  id: uid(), mode, name, sections, si: 0, ui: 0,
  end: mode === 'exam' ? Date.now() + sections[0].minutes * 60000 : 0,
  answers: {}, texts: {}, flags: {}, played: {}, pos: {}, checked: {},
});

/** Danh sách bài luyện của một kỹ năng, chia theo nhóm. */
function groups(skill: Skill, cat: Catalog): Array<{ title: string; items: Array<{ key: string; label: string; note: string; units: string[] }> }> {
  const all = [...cat.units.values()];
  if (skill === 'L') {
    return cat.tests.map((t) => {
      const clips = t.L.map((id) => cat.units.get(id)!).filter((u): u is Extract<Unit, { kind: 'listen' }> => u.kind === 'listen');
      return {
        title: t.title,
        items: [
          { key: `${t.id}_l1`, label: 'Part 1 · 8 thông báo ngắn', note: '8 câu', units: clips.filter((c) => c.part === 1).map((c) => c.id) },
          ...clips.filter((c) => c.part !== 1).map((c) => ({ key: c.id, label: `Part ${c.part} · ${c.title.replace(/^(Conversation|Talk) \d: /, '')}`, note: `${c.q.length} câu`, units: [c.id] })),
        ],
      };
    });
  }
  if (skill === 'R') {
    return cat.tests.map((t) => ({
      title: t.title,
      items: t.R.map((id) => cat.units.get(id) as Extract<Unit, { kind: 'read' }>).map((p) => ({ key: p.id, label: p.title, note: `Độ khó ${p.level} · ${p.q.length} câu`, units: [p.id] })),
    }));
  }
  if (skill === 'W') {
    return ([1, 2] as const).map((n) => ({
      title: n === 1 ? 'Task 1 · Thư / Email' : 'Task 2 · Bài luận',
      items: all.filter((u): u is Extract<Unit, { kind: 'write' }> => u.kind === 'write' && u.task === n)
        .map((u) => ({ key: u.id, label: u.title, note: u.sample ? 'Có bài mẫu' : u.prompt.replace(/\n+/g, ' ').slice(0, 70) + '…', units: [u.id] })),
    }));
  }
  return ([1, 2, 3] as const).map((n) => ({
    title: ['Part 1 · Tương tác xã hội', 'Part 2 · Thảo luận giải pháp', 'Part 3 · Phát triển chủ đề'][n - 1],
    items: all.filter((u): u is Extract<Unit, { kind: 'speak' }> => u.kind === 'speak' && u.part === n)
      .map((u) => ({ key: u.id, label: u.title, note: u.sample ? 'Có câu trả lời mẫu' : 'Luyện nói và ghi âm', units: [u.id] })),
  }));
}

export function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [store, setStore] = useState<Store>(loadStore);
  const [session, setSession] = useState<Session | null>(loadSession);
  const [tab, setTab] = useState<Tab>(() => (loadSession()?.mode === 'exam' ? 'mock' : 'home'));
  const [skill, setSkill] = useState<Skill | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [testId, setTestId] = useState('t1');
  const [clearAsk, setClearAsk] = useState(false);
  const [leaveTo, setLeaveTo] = useState<Tab | null>(null);

  const load = () => {
    setError('');
    loadCatalog().then((c) => {
      setCatalog(c);
      // Phiên cũ trỏ tới đề không còn tồn tại thì bỏ.
      setSession((s) => (s && s.sections.every((sec) => sec.units.every((id) => c.units.has(id))) ? s : null));
    }).catch((e: Error) => setError(e.message));
  };
  useEffect(load, []);
  useEffect(() => saveStore(store), [store]);
  useEffect(() => saveSession(session), [session]);

  const open = (s: Session) => { setSession(s); setViewing(null); window.scrollTo(0, 0); };

  const change = (patch: (s: Session) => Session) => setSession((s) => (s ? patch(s) : s));

  // Rời bài luyện: ghi lại kết quả tốt nhất của những bài đã kiểm tra, giữ bản nháp viết.
  const leave = () => {
    if (session?.mode === 'practice' && catalog) {
      setStore((st) => {
        const best = { ...st.best };
        const drafts = { ...st.drafts };
        for (const id of session.sections.flatMap((s) => s.units)) {
          const u = catalog.units.get(id)!;
          if (u.kind === 'write') drafts[id] = session.texts[id] || '';
          if (!session.checked[id]) continue;
          const [ok, total] = countCorrect(u, session.answers);
          const next: [number, number] = total ? [ok, total] : [1, 1];
          if (!best[id] || next[0] >= best[id][0]) best[id] = next;
        }
        return { ...st, best, drafts };
      });
    }
    setSession(null);
    window.scrollTo(0, 0);
  };

  const finish = () => {
    if (!session) return;
    const att: Attempt = {
      id: session.id, at: Date.now(), name: session.name, skills: session.sections.map((s) => s.skill),
      sections: session.sections, answers: session.answers, texts: session.texts, marks: {},
    };
    setStore((st) => ({ ...st, hist: [att, ...st.hist.filter((a) => a.id !== att.id)].slice(0, 30) }));
    setSession(null);
    setTab('res');
    setViewing(att.id);
    window.scrollTo(0, 0);
  };

  const goTab = (t: Tab) => { setTab(t); setSkill(null); setViewing(null); window.scrollTo(0, 0); };
  const navigate = (t: Tab) => {
    if (session?.mode === 'exam') { setLeaveTo(t); return; }
    if (session) leave();
    goTab(t);
  };

  const startPractice = (sk: Skill, name: string, units: string[]) => {
    const s = blank('practice', name, [{ skill: sk, minutes: 0, units }]);
    for (const id of units) if (store.drafts[id]) s.texts[id] = store.drafts[id];
    open(s);
  };

  const renderHome = (cat: Catalog) => {
    if (skill) {
      return (
        <>
          <PageHeader title={`Luyện ${SKILL_NAME[skill]}`} onBack={() => setSkill(null)} />
          {groups(skill, cat).map((g) => (
            <section key={g.title}>
              <h2>{g.title}</h2>
              {g.items.map((it) => {
                const got = it.units.filter((id) => store.best[id]);
                const ok = got.reduce((a, id) => a + store.best[id][0], 0);
                const total = got.reduce((a, id) => a + store.best[id][1], 0);
                return (
                  <button key={it.key} type="button" className="card" onClick={() => startPractice(skill, it.label, it.units)}>
                    <span className="grow"><b>{it.label}</b><span className="m block">{it.note}</span></span>
                    {got.length > 0 && <span className="tag">{skill === 'L' || skill === 'R' ? `${ok}/${total}` : '✓'}</span>}
                    <Icon name="chevron" />
                  </button>
                );
              })}
            </section>
          ))}
        </>
      );
    }
    return (
      <>
        <div className="vhero">
          <p className="m">VSTEP bậc 3–5 · B1 – B2 – C1</p>
          <h1>Ôn VSTEP mỗi ngày</h1>
          <p>{cat.tests.length} đề đầy đủ bốn kỹ năng và ngân hàng đề Viết, Nói luyện thêm.</p>
          <button type="button" className="btn" onClick={() => goTab('mock')}>Thi thử ngay <Icon name="arrow" /></button>
        </div>
        <h2>Luyện theo kỹ năng</h2>
        <div className="vgrid">
          {SKILLS.map((k) => (
            <button key={k} type="button" className={`vtile ${k}`} onClick={() => { setSkill(k); window.scrollTo(0, 0); }}>
              <strong>{SKILL_NAME[k]}</strong>
              <span lang="en">{SKILL_EN[k]}</span>
              <small>{SKILL_DESC[k]}</small>
            </button>
          ))}
        </div>
      </>
    );
  };

  const renderMock = (cat: Catalog) => {
    const test = cat.tests.find((t) => t.id === testId) || cat.tests[0];
    const start = (skills: Skill[], label: string) =>
      open(blank('exam', `${test.title} · ${label}`, examSections(test, skills)));
    return (
      <>
        <h1>Thi thử VSTEP</h1>
        <p className="sub">Đúng thứ tự và thời gian. Mỗi bài nghe chỉ phát một lần. Hết giờ tự chuyển phần.</p>
        <div className="seg" role="group" aria-label="Chọn đề">
          {cat.tests.map((t, i) => (
            <button key={t.id} type="button" className={t.id === test.id ? 'sel' : ''} aria-pressed={t.id === test.id} onClick={() => setTestId(t.id)}>Đề {i + 1}</button>
          ))}
        </div>
        <button type="button" className="card" onClick={() => start(SKILLS, 'Đầy đủ')}>
          <Icon name="full" size={28} />
          <span className="grow"><b>Thi đầy đủ 4 kỹ năng</b><span className="m block">Nghe 40′ · Đọc 60′ · Viết 60′ · Nói 12′ — tổng 172 phút</span></span>
          <Icon name="chevron" />
        </button>
        <h2>Thi riêng từng kỹ năng</h2>
        {examSections(test, SKILLS).map((s) => (
          <button key={s.skill} type="button" className="card" onClick={() => start([s.skill], SKILL_NAME[s.skill])}>
            <span className={`dot ${s.skill}`}>{s.skill}</span>
            <span className="grow"><b>{SKILL_NAME[s.skill]}</b><span className="m block">{SKILL_DESC[s.skill]} · {s.minutes} phút</span></span>
            <Icon name="chevron" />
          </button>
        ))}
        <p className="m">Nên dùng tai nghe cho phần Nghe và cho phép micro cho phần Nói.</p>
      </>
    );
  };

  const renderResults = (cat: Catalog) => {
    const att = store.hist.find((a) => a.id === viewing);
    if (att) {
      return <Result attempt={att} catalog={cat} onBack={() => setViewing(null)}
        onMarks={(marks) => setStore((st) => ({ ...st, hist: st.hist.map((a) => (a.id === att.id ? { ...a, marks } : a)) }))} />;
    }
    return (
      <>
        <h1>Kết quả thi thử</h1>
        {!store.hist.length && (
          <div className="empty">
            <h2>Chưa có kết quả</h2>
            <p className="m">Làm một bài thi thử để theo dõi tiến bộ.</p>
            <button type="button" className="btn" onClick={() => goTab('mock')}>Chọn đề</button>
          </div>
        )}
        {store.hist.map((a) => {
          const res = scoreAttempt(a, cat.units);
          const total = res.length === 4 ? overall(res.filter((r) => r.score !== null).map((r) => r.score!)) : null;
          return (
            <button key={a.id} type="button" className="card" onClick={() => { setViewing(a.id); window.scrollTo(0, 0); }}>
              <span className="grow">
                <b>{a.name}</b>
                <span className="m block">{fmtDate(a.at)} · {res.map((r) => `${SKILL_NAME[r.skill]} ${fmtScore(r.score)}`).join(' · ')}</span>
              </span>
              {total !== null && <span className="tag">{fmtScore(total)} · {level(total)}</span>}
              <Icon name="chevron" />
            </button>
          );
        })}
        {store.hist.length > 0 && <button type="button" className="btn ghost" onClick={() => setClearAsk(true)}>Xoá lịch sử và bản ghi âm</button>}
      </>
    );
  };

  return (
    <>
      <header className="site-header">
        <div className="shell">
          <AppBrand exam="VSTEP" onHome={() => navigate('home')} />
          <ExamSwitch exam="VSTEP" />
          <nav className="main-nav" aria-label="Điều hướng chính">
            {TABS.map(([id, label, icon]) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => navigate(id)}>
                <Icon name={icon} size={21} /> {label}
              </button>
            ))}
          </nav>
          <div className="headerUtils">
            <FontSizeControl />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="app" className="with-footer">
        {error ? (
          <div className="card"><p role="alert">{error}</p><button type="button" className="btn" onClick={load}>Thử lại</button></div>
        ) : !catalog ? (
          <p className="m">Đang tải đề…</p>
        ) : session ? (
          <Runner key={`${session.id}-${session.si}`} session={session} catalog={catalog} onChange={change} onFinish={finish} onExit={leave} />
        ) : tab === 'home' ? renderHome(catalog)
          : tab === 'mock' ? renderMock(catalog)
          : tab === 'res' ? renderResults(catalog)
          : <Guide />}
      </main>
      <Confirm message={clearAsk ? 'Xoá toàn bộ kết quả thi thử VSTEP và bản ghi âm? Không thể hoàn tác.' : null}
        onCancel={() => setClearAsk(false)}
        onOk={() => { setClearAsk(false); clearRecordings(); setStore((s) => ({ ...s, hist: [] })); }} />
      <Confirm message={leaveTo ? 'Thoát bài thi? Bài đang làm sẽ không được lưu.' : null}
        onCancel={() => setLeaveTo(null)}
        onOk={() => { setSession(null); goTab(leaveTo!); setLeaveTo(null); }} />
    </>
  );
}
