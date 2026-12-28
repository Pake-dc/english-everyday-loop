import { useGrammarPosition } from '../grammarNavigation';
import { useEffect, useState } from 'react';
import { DailyBanner, SkillTile } from '../components/Dashboard';
import { GrammarTheory } from '../components/GrammarTheory';
import { VocabLearn } from '../components/VocabLearn';
import { AppHeader, Icon, PageHeader, Week, type Tab } from '../components/Navigation';
import { examSections, loadCatalog, SKILL_NAME } from './data';
import { Guide } from './Guide';
import { fmtDate, fmtScore, Result } from './Results';
import { Runner } from './Runner';
import { countCorrect, level, overall, scoreAttempt } from './scoring';
import { clearRecordings, loadSession, loadStore, saveSession, saveStore } from './storage';
import type { Attempt, Catalog, Session, Skill, Store, Unit } from './types';
import { Confirm } from './ui';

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
  const [grammar, setGrammar] = useGrammarPosition('VSTEP');
  const [grammarMode, setGrammarMode] = useState<'knowledge' | 'practice'>('knowledge');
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
  const [vocabLearnOpen, setVocabLearnOpen] = useState(false);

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

  const goTab = (t: Tab) => { setVocabLearnOpen(false); setTab(t); setSkill(null); setViewing(null); window.scrollTo(0, 0); };
  const navigate = (t: Tab) => {
    if (tab === 'knowledge') setGrammar((prev) => ({ ...prev, scroll: window.scrollY }));
    if (t === 'knowledge') setGrammarMode('knowledge');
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
        <DailyBanner onStart={() => setVocabLearnOpen(true)} />
        <div className="section-heading row"><h2>Luyện theo kỹ năng</h2></div>
        <div className="skillGrid vstep-skills">
          {SKILLS.map((k) => (
            <SkillTile key={k} skill={k.toLowerCase() as Lowercase<Skill>} label={SKILL_NAME[k]} detail={SKILL_DESC[k]}
              onChoose={() => { setSkill(k); window.scrollTo(0, 0); }} />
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
        <button type="button" className="card examRow" onClick={() => start(SKILLS, 'Đầy đủ')}>
          <span className="exam-icon"><Icon name="full" size={28} /></span>
          <span className="grow"><b>Thi đầy đủ 4 kỹ năng</b><span className="m block">Nghe 40′ · Đọc 60′ · Viết 60′ · Nói 12′ — tổng 172 phút</span></span>
          <Icon name="chevron" />
        </button>
        <h2>Thi riêng từng kỹ năng</h2>
        {examSections(test, SKILLS).map((s) => (
          <button key={s.skill} type="button" className="card" onClick={() => start([s.skill], SKILL_NAME[s.skill])}>
            <span className={`art mini-art ${s.skill.toLowerCase()}`} aria-hidden="true"/>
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
        <h1>Kết quả · Bậc VSTEP</h1>
        {!store.hist.length && (
          <div className="empty">
            <span className="exam-icon"><Icon name="full" size={34} /></span>
            <h2>Chưa có kết quả thi thử</h2>
            <p className="m">Làm một bài thi thử để theo dõi tiến bộ.</p>
            <button type="button" className="btn" onClick={() => goTab('mock')}>Chọn đề</button>
          </div>
        )}
        <details className="reveal vstep-guide">
          <summary>Cấu trúc và cách tính điểm</summary>
          <div><Guide /></div>
        </details>
        {store.hist.length > 0 && <h2>Lịch sử thi thử</h2>}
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

  const dashboard = tab === 'home' && !skill && !session && !vocabLearnOpen;

  return (
    <>
      <AppHeader focus={!!session} exam="VSTEP" tab={tab} onNavigate={navigate} />
      <main id="app" data-tab={tab} className={dashboard ? 'dashboard' : undefined}>
        {vocabLearnOpen ? (
          <VocabLearn exam="VSTEP" onClose={() => setVocabLearnOpen(false)} />
        ) : tab === 'knowledge' && !session ? (
          <GrammarTheory exam="VSTEP" mode={grammarMode} position={grammar}
            onPosition={(patch) => setGrammar((prev) => ({ ...prev, ...patch }))}
            onMode={setGrammarMode} />
        ) : error ? (
          <div className="card"><p role="alert">{error}</p><button type="button" className="btn" onClick={load}>Thử lại</button></div>
        ) : !catalog ? (
          <p className="m">Đang tải đề…</p>
        ) : session ? (
          <Runner key={`${session.id}-${session.si}`} session={session} catalog={catalog} onChange={change} onFinish={finish} onExit={leave} />
        ) : tab === 'home' ? renderHome(catalog)
          : tab === 'mock' ? renderMock(catalog)
          : renderResults(catalog)}
        {dashboard && <Week />}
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
