import React, { Fragment, useEffect, useState } from 'react';
import { audioCtrl } from './audio';
import { ConfirmDialog, FontSizeControl, SkillIcon, ThemeToggle } from './components/Icons';
import { ResultView } from './components/ResultView';
import { Runner } from './components/Runner';
import { SkillArt } from './components/SkillArt';
import { VocabLearn } from './components/VocabLearn';
import {
  findItemById,
  getTopics,
  loadAllForMock,
  loadExams,
  loadPartCounts,
  loadPartData,
  MOCK_CONFIGS,
  PART_FILE,
  PART_META,
  pickFromPool,
  shuf,
  shuffleOpt,
  SKILL_LIST,
  SKILL_NAMES,
  type MockConfig,
  type TopicGroup,
} from './data';
import { grade, LV, onlyG, rank, total } from './scoring';
import {
  clearActiveSession,
  loadState,
  restoreActiveSession,
  saveActiveSession,
  saveState,
  today,
} from './storage';
import type {
  GrammarItem,
  HistoryEntry,
  ListeningP1Item,
  PartCode,
  RunItem,
  RunSection,
  RunState,
  SkillCode,
  UserState,
} from './types';

type Tab = 'home' | 'mock' | 'res';

const SKILL_EN: Record<SkillCode, string> = {
  r: 'Reading',
  l: 'Listening',
  w: 'Writing',
  s: 'Speaking',
  g: 'Grammar',
  v: 'Vocabulary',
};

// Đọc/Viết: âm thầm cộng thêm 2 phút vào deadline thật, bù thời gian chụp màn
// hình/gửi AI chấm; đồng hồ hiển thị (Runner.tsx) tự trừ lại đúng 2 phút đó.
const sectionEndTime = (sec: { k: SkillCode; min: number }, now: number): number => {
  if (!sec.min) return 0;
  const buf = sec.k === 'r' || sec.k === 'w' ? 2 : 0;
  return now + (sec.min + buf) * 60000;
};

const PageHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div className="top row">
    <button type="button" aria-label="Quay lại" onClick={onBack}>
      ←
    </button>
    <b className="grow">{title}</b>
  </div>
);

export const App: React.FC = () => {
  const [state, setState] = useState<UserState>(loadState);
  const [tab, setTab] = useState<Tab>('home');
  const [sk, setSk] = useState<SkillCode | null>(null);
  const [part, setPart] = useState<PartCode | null>(null);
  const [topics, setTopics] = useState<TopicGroup[]>([]);
  const [partCounts, setPartCounts] = useState<Partial<Record<PartCode, number>>>({});
  const [cfg, setCfg] = useState<{ t: PartCode; n: number; ownLen: number; realLen: number } | null>(
    null
  );
  const [mockDetail, setMockDetail] = useState<MockConfig | null>(null);
  // Chủ đề có nhiều phiên bản (vd "· v1"/"· v2"): bấm thẻ chủ đề trước, rồi mới hiện
  // màn chọn V1/V2/...VN — không hiện thẳng các nút phiên bản trong danh sách chủ đề.
  const [verChoice, setVerChoice] = useState<TopicGroup | null>(null);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
  const [confirmClearHist, setConfirmClearHist] = useState(false);
  const [run, setRun] = useState<RunState | null>(null);
  const [pendingTab, setPendingTab] = useState<Tab | null>(null);
  const [vocabLearnOpen, setVocabLearnOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    restoreActiveSession().then((restored) => {
      if (restored) {
        setRun(restored);
        if (restored.mock) setTab('mock');
        if (restored.nav) {
          setSk(PART_META[restored.nav.t].k);
          const t = restored.nav.t;
          setPart(t === 's5' ? 's2' : t.startsWith('wc') ? `w${t[2]}` as PartCode : t);
        }
      }
    });
  }, []);

  const updateState = (updater: (prev: UserState) => UserState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  };

  useEffect(() => {
    if (!sk) return;
    let active = true;
    loadPartCounts()
      .then((counts) => { if (active) setPartCounts(counts); })
      .catch(() => { if (active) setPartCounts({}); });
    return () => { active = false; };
  }, [sk]);

  useEffect(() => {
    if (!part) {
      setTopics([]);
      setLoading(false);
      return;
    }
    let active = true;
    setTopics([]);
    setLoading(true);
    setErrMsg(null);
    getTopics(part)
      .then((list) => { if (active) setTopics(list); })
      .catch((e) => { if (active) setErrMsg(e instanceof Error ? e.message : 'Lỗi tải dữ liệu'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [part]);

  const startSession = (
    name: string,
    secs: RunSection[],
    opts: {
      mock?: boolean;
      key?: string;
      mockId?: MockConfig['id'];
      nav?: RunState['nav'];
    } = {}
  ) => {
    const firstSec = secs[0];
    const now = Date.now();
    const lastPos = { ...(state.lastPos || {}) };
    const preparedSecs = secs.map((s) => ({
      ...s,
      items: s.items.map((it) => {
        if (it.t === 'r2') {
          return { ...it, ord: it.ord || shuf([0, 1, 2, 3, 4]), placed: it.placed || [] };
        }
        if ((it.t === 'g' || it.t === 'l1') && !it.ord) {
          const d = it.d as GrammarItem | ListeningP1Item;
          const ord = shuffleOpt(d.o.length, d.a, lastPos[d.id]);
          lastPos[d.id] = ord.indexOf(d.a);
          return { ...it, ord };
        }
        return it;
      }),
    }));
    if (Object.keys(lastPos).length) {
      const nextState = { ...state, lastPos };
      setState(nextState);
      saveState(nextState);
    }
    const nextRun: RunState = {
      name,
      secs: preparedSecs,
      s: 0,
      i: 0,
      // Chỉ đếm giờ ở "Thi thử" (mock); các bài luyện nhỏ trong phần kỹ năng
      // không giới hạn thời gian, không hiện đồng hồ, không tự chuyển phần.
      end: opts.mock ? sectionEndTime(firstSec, now) : 0,
      t0: now,
      tAll: now,
      done: false,
      mock: Boolean(opts.mock),
      key: opts.key,
      mockId: opts.mockId,
      pend: [],
      sum: {},
      nav: opts.nav,
    };
    saveActiveSession(nextRun);
    setRun(nextRun);
    window.scrollTo(0, 0);
  };

  const finishRun = (current: RunState) => {
    audioCtrl.stop();
    clearActiveSession();
    const sum: Partial<Record<SkillCode, [number, number]>> = {};
    const allItems = current.secs.flatMap((s) => s.items);
    for (const it of allItems) {
      const g = grade(it);
      if (g) {
        const k = PART_META[it.t].k;
        sum[k] = sum[k] || [0, 0];
        sum[k]![0] += g[0];
        sum[k]![1] += g[1];
      }
    }
    const sc: Partial<Record<SkillCode, number>> = {};
    for (const k of Object.keys(sum) as SkillCode[]) {
      const [ok, tot] = sum[k]!;
      sc[k] = Math.round((ok / tot) * 50);
    }
    // Đề thi viết/nói thật (w1-w4/w5/s1-4, không gồm Thư viện Club wc1-4): điểm nhập trực tiếp
    // dưới từng bài ("Nhập điểm AI") khi đang làm, gộp lại thành điểm trung bình của kỹ năng.
    const examTasks = allItems.filter((i) => PART_FILE[i.t] === undefined);
    const pend: SkillCode[] = [];
    for (const k of ['w', 's'] as SkillCode[]) {
      const tasks = examTasks.filter((i) => PART_META[i.t].k === k);
      if (!tasks.length) continue;
      const scores = tasks
        .map((i) => i.a.score)
        .filter((v): v is number => typeof v === 'number');
      if (scores.length === tasks.length) {
        sc[k] = Math.round(scores.reduce((a, v) => a + v, 0) / scores.length);
      } else {
        pend.push(k);
      }
    }
    const h: HistoryEntry = {
      n: current.name,
      d: today(),
      at: new Date().toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      }),
      sc,
      sum,
      pend,
      mockId: current.mockId,
      items: allItems.map((x) => ({
        t: x.t,
        id: x.d.id,
        a: x.a,
        ord: x.ord,
        placed: x.placed,
      })),
    };
    updateState((prev) => {
      const nextDone = current.key ? { ...prev.done, [current.key]: 1 as const } : prev.done;
      return {
        ...prev,
        // Chỉ lưu vào "Kết quả" khi là Thi thử — bài luyện tập nhỏ trong phần Kỹ
        // năng chỉ hiện điểm ngay lúc đó, không tính vào lịch sử/xếp hạng.
        hist: current.mock ? [h, ...prev.hist].slice(0, 60) : prev.hist,
        done: nextDone,
      };
    });
    setRun({
      ...current,
      done: true,
      h,
      pend,
      sum,
    });
    window.scrollTo(0, 0);
  };

  const handleNextSection = () => {
    if (!run) return;
    if (run.s < run.secs.length - 1) {
      const nextS = run.s + 1;
      const nextSec = run.secs[nextS];
      const now = Date.now();
      const nextRun: RunState = {
        ...run,
        s: nextS,
        i: 0,
        end: sectionEndTime(nextSec, now),
        t0: now,
      };
      saveActiveSession(nextRun);
      setRun(nextRun);
      window.scrollTo(0, 0);
    } else if (run.mock) {
      finishRun(run);
    } else {
      finishPractice(run);
    }
  };

  // Tìm chủ đề kế tiếp trong cùng danh sách (nav.topicN) để điều hướng "Bài tập tiếp theo"
  // mà không cần qua màn Kết quả — dùng cho bài luyện tập (không phải Thi thử).
  const getNextTopic = (nav?: RunState['nav']): TopicGroup | undefined => {
    if (!nav || part !== nav.t) return undefined;
    const idx = topics.findIndex((x) => x.n === nav.topicN);
    if (idx < 0) return undefined;
    return topics[idx + 1];
  };

  // Bài luyện tập Kỹ năng: không hiện màn Kết quả (CEFR/điểm) nữa — đánh dấu hoàn thành rồi đi
  // thẳng sang chủ đề kế tiếp, hoặc về lại màn danh sách chủ đề nếu đã hết. Luôn bỏ `run` trước
  // (dù có chủ đề kế tiếp hay không): nếu chủ đề kế tiếp có nhiều phiên bản, startTopicSession
  // chỉ mở màn "chọn phiên bản" (không tạo run mới ngay) — màn đó chỉ hiện được khi run là null.
  const finishPractice = (current: RunState) => {
    audioCtrl.stop();
    clearActiveSession();
    if (current.key) {
      const key = current.key;
      updateState((prev) => ({ ...prev, done: { ...prev.done, [key]: 1 as const } }));
    }
    const next = getNextTopic(current.nav);
    setRun(null);
    if (next) {
      startTopicSession(next);
    } else {
      window.scrollTo(0, 0);
    }
  };

  const openConfig = async (t: PartCode) => {
    setLoading(true);
    try {
      const { own, real } = await loadPartData(t);
      setCfg({ t, n: PART_META[t].def, ownLen: own.length, realLen: real.length });
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const startRandomMix = async () => {
    if (!cfg) return;
    setLoading(true);
    try {
      const { own, real } = await loadPartData(cfg.t);
      const picked = pickFromPool(own, real, cfg.n, state.ratio);
      const k = PART_META[cfg.t].k;
      const items: RunItem[] = picked.map((d) => ({ t: cfg.t, d, a: {} }));
      startSession(`Luyện trộn · ${SKILL_NAMES[k]}`, [
        { k, min: Math.ceil(PART_META[cfg.t].min * cfg.n), items },
      ]);
      setCfg(null);
    } finally {
      setLoading(false);
    }
  };

  const startMock = async (m: MockConfig) => {
    setLoading(true);
    setErrMsg(null);
    try {
      await loadAllForMock(m.sec);
      const exams = await loadExams();
      const fullExam = shuf(exams.filter((e) => ['1', '2', '3', '4'].every((p) => e.w[p])))[0];
      const secs: RunSection[] = [];
      for (const [k, min, partMap] of m.sec) {
        const items: RunItem[] = [];
        for (const [t, count] of Object.entries(partMap) as Array<[PartCode, number]>) {
          const { own, real } = await loadPartData(t);
          if ((m.id === 'full' || m.id === 'short') && k === 'w' && fullExam) {
            const match = real.find((d) => (d as { n?: number }).n === fullExam.n);
            if (match) {
              items.push({ t, d: match, a: {} });
              continue;
            }
          }
          const picked = pickFromPool(own, real, count, state.ratio);
          for (const d of picked) items.push({ t, d, a: {} });
        }
        secs.push({ k, min, items });
      }
      startSession(m.id === 'full' ? 'Thi thử' : `${m.n} · ${m.label}`, secs, {
        mock: true,
        mockId: m.id,
      });
    } catch (e) {
      setErrMsg(e instanceof Error ? e.message : 'Lỗi tải đề thi');
    } finally {
      setLoading(false);
    }
  };

  const openHistory = async (h: HistoryEntry) => {
    setLoading(true);
    setErrMsg(null);
    try {
      const resolved: RunItem[] = [];
      for (const item of h.items || []) {
        const d = await findItemById(item.t, item.id);
        if (d) {
          resolved.push({ t: item.t, d, a: item.a || {}, ord: item.ord, placed: item.placed });
        }
      }
      setRun({
        name: h.n,
        secs: [{ k: 'g', min: 0, items: resolved }],
        s: 0,
        i: 0,
        end: 0,
        t0: 0,
        done: true,
        mock: false,
        mockId: h.mockId,
        h,
        pend: h.pend || [],
        sum: h.sum || {},
      });
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const onUpdateScore = (k: SkillCode, score: number) => {
    if (!run || !run.h) return;
    const prevH = run.h;
    const nextH: HistoryEntry = {
      ...prevH,
      sc: { ...prevH.sc, [k]: score },
      pend: (prevH.pend || []).filter((x) => x !== k),
    };
    updateState((prev) => ({
      ...prev,
      hist: prev.hist.map((item) => (item === prevH ? nextH : item)),
    }));
    setRun({ ...run, h: nextH, pend: nextH.pend });
  };

  const goTab = (next: Tab) => {
    audioCtrl.stop();
    clearActiveSession();
    setRun(null);
    setVocabLearnOpen(false);
    setCfg(null);
    setSk(null);
    setPart(null);
    setVerChoice(null);
    setMockDetail(null);
    setTab(next);
    window.scrollTo(0, 0);
  };

  const MOCK_DESC: Record<MockConfig['id'], string> = {
    quick: 'Luyện cả 5 phần trong 30 phút.',
    short: 'Cấu trúc bài thi đầy đủ, gồm Ngữ pháp, Đọc, Nghe và Viết.',
    full: 'Làm liền mạch cả 5 phần theo đúng định dạng Aptis, rồi nhận điểm tổng quy đổi CEFR.',
  };

  // s5 gộp vào s2 (Nói), wc1-4 gộp vào w1-4 (Viết), w5 chưa có ảnh nguồn nên ẩn —
  // không tính các mã này là 1 Part riêng khi đếm số Part của từng kỹ năng.
  const MERGED_PARTS: PartCode[] = ['s5', 'w5', 'wc1', 'wc2', 'wc3', 'wc4'];
  const partsOf = (k: SkillCode): PartCode[] =>
    (Object.keys(PART_META) as PartCode[]).filter(
      (t) => PART_META[t].k === k && !MERGED_PARTS.includes(t)
    );

  // "g" (Ngữ pháp) và "l1" (Nghe Part 1) gộp cả đề thi thật + tự soạn thành 1 nhóm/chủ đề duy
  // nhất (không có "phiên bản" riêng) — mọi mã khác, nhóm có >1 mục mới coi là nhiều phiên bản.
  const isBatchPart = (t: PartCode) => t === 'g' || t === 'l1';

  // Bắt đầu luyện 1 chủ đề (đã bấm thẻ chủ đề ở màn danh sách, hoặc "Bài tập tiếp theo" từ màn
  // kết quả). Nếu có nhiều phiên bản và chưa chỉ rõ bản nào (verIdx) thì mở màn chọn phiên bản
  // trước, giống hệt khi bấm trực tiếp từ danh sách chủ đề.
  const startTopicSession = (x: TopicGroup, verIdx?: number) => {
    const doneKey = `${x.t}:${x.n}`;
    const hasVersions = !isBatchPart(x.t) && x.items.length > 1;
    if (hasVersions && verIdx === undefined) {
      setVerChoice(x);
      window.scrollTo(0, 0);
      return;
    }
    if (hasVersions) {
      const d = x.items[verIdx!];
      startSession(
        `${SKILL_NAMES[PART_META[x.t].k]} · ${x.n}`,
        [{ k: PART_META[x.t].k, min: Math.ceil(PART_META[x.t].min), items: [{ t: x.t, d, a: {} }] }],
        {
          key: `${doneKey}:${verIdx}`,
          nav: { t: x.t, topicN: x.n, verIdx, verCount: x.items.length },
        }
      );
      setVerChoice(null);
      return;
    }
    const list: RunItem[] = x.items.map((d) => ({ t: x.t, d, a: {} }));
    startSession(
      `${SKILL_NAMES[PART_META[x.t].k]} · ${x.n}`,
      [{ k: PART_META[x.t].k, min: Math.ceil(PART_META[x.t].min * list.length), items: list }],
      { key: doneKey, nav: { t: x.t, topicN: x.n } }
    );
  };

  const fmtMin = (mins: number) => {
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m ? `${h} giờ ${m} phút` : `${h} giờ`;
    }
    return `${mins} phút`;
  };

  const renderHome = () => {
    if (verChoice) {
      const x = verChoice;
      const skill = SKILL_LIST.find((s) => s.k === PART_META[x.t].k)!;
      const doneKey = `${x.t}:${x.n}`;
      return (
        <>
          <PageHeader title={x.n} onBack={() => setVerChoice(null)} />
          <p className="m">{x.items.length} phiên bản — chọn 1 để luyện</p>
          {x.items.map((_, i) => {
            const vKey = `${doneKey}:${i}`;
            return (
              <button
                key={i}
                type="button"
                className="card"
                onClick={() => startTopicSession(x, i)}
              >
                <SkillIcon k={skill.k} color={skill.c} />
                <span className="grow">
                  <b>Phiên bản {i + 1}</b>
                </span>
                {state.done[vKey] ? <span className="chk">✓</span> : null}
              </button>
            );
          })}
        </>
      );
    }

    if (cfg) {
      const meta = PART_META[cfg.t];
      const unit = cfg.t === 'g' || cfg.t === 'l1' ? 'câu' : 'bài';
      const opts = cfg.t === 'g' || cfg.t === 'l1' ? [5, 10, 20, 30] : [1, 2, 3];
      const maxLen = cfg.ownLen || cfg.realLen;
      return (
        <>
          <PageHeader title="Luyện trộn" onBack={() => setCfg(null)} />
          <p className="m">{meta.n}</p>
          <h2>Số {unit}</h2>
          <div className="seg">
            {opts
              .filter((v) => v <= maxLen)
              .map((v) => (
                <button
                  key={v}
                  type="button"
                  className={cfg.n === v ? 'sel' : ''}
                  onClick={() => setCfg({ ...cfg, n: v })}
                >
                  {v}
                </button>
              ))}
          </div>
          <h2>Tỉ lệ nguồn đề</h2>
          <div className="card">
            <div className="row">
              <b className="grow">Thực tế {state.ratio}%</b>
              <b>Tự soạn {100 - state.ratio}%</b>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={state.ratio}
              aria-label="Tỉ lệ đề thực tế"
              onChange={(e) => updateState((p) => ({ ...p, ratio: Number(e.target.value) }))}
            />
            {!cfg.realLen ? (
              <div className="m">Phần này hiện chỉ có đề tự soạn.</div>
            ) : !cfg.ownLen ? (
              <div className="m">Phần này hiện chỉ có đề thực tế.</div>
            ) : null}
          </div>
          <br />
          <button type="button" className="btn" onClick={startRandomMix}>
            Bắt đầu · {Math.ceil(meta.min * cfg.n)} phút
          </button>
        </>
      );
    }

    if (part) {
      const skill = SKILL_LIST.find((s) => s.k === PART_META[part].k)!;
      return (
        <>
          <PageHeader
            title={PART_META[part].n.replace('Part', 'Phần')}
            onBack={() => {
              // Kỹ năng chỉ có đúng 1 Part (vd Ngữ pháp): đã bỏ qua màn hình trung
              // gian lúc vào, nên lúc quay lại cũng về thẳng Trang chủ Kỹ năng.
              if (partsOf(PART_META[part].k).length === 1) {
                setPart(null);
                setSk(null);
              } else {
                setPart(null);
              }
            }}
          />
          {part !== 'w5' ? (
            <button
              type="button"
              className="btn alt"
              style={{ marginBottom: 10 }}
              onClick={() => openConfig(part)}
            >
              Luyện trộn ngẫu nhiên
            </button>
          ) : null}
          {loading ? <div className="card m">Đang tải dữ liệu…</div> : null}
          {errMsg ? <div className="card m">{errMsg}</div> : null}
          {topics.map((x, i) => {
            const doneKey = `${x.t}:${x.n}`;
            const isBatch = part === 'g' || part === 'l1';
            // Nhiều phiên bản (vd "· v1"/"· v2", "Version 1/2"...): bấm thẻ chủ đề
            // trước, rồi mới sang màn chọn đúng 1 phiên bản để luyện — không gộp hết
            // chạy nối tiếp không báo trước, và không hiện sẵn nút phiên bản ở đây.
            const hasVersions = !isBatch && x.items.length > 1;
            // Ngữ pháp có 139 chủ đề (29 cơ bản + 110 "Nâng cao · <điểm ngữ pháp> · Bộ N"):
            // tách 2 khu bằng tiêu đề nhỏ thay vì 1 danh sách thẳng rất dài, đỡ phải cuộn tìm.
            const isAdv = part === 'g' && x.n.startsWith('Nâng cao · ');
            const prevIsAdv = i > 0 && part === 'g' && topics[i - 1].n.startsWith('Nâng cao · ');
            const showHeader = part === 'g' && (i === 0 || isAdv !== prevIsAdv);
            const label = isAdv ? x.n.slice('Nâng cao · '.length) : x.n;
            return (
              <Fragment key={x.n}>
                {showHeader ? <h2 style={{ marginTop: i === 0 ? 0 : undefined }}>{isAdv ? 'Nâng cao' : 'Cơ bản'}</h2> : null}
                <button
                  type="button"
                  className="card"
                  onClick={() => startTopicSession(x)}
                >
                  <SkillIcon k={skill.k} color={skill.c} />
                  <span className="grow">
                    <b>{label}</b>
                    {hasVersions ? (
                      <div className="m">{x.items.length} phiên bản</div>
                    ) : x.items.length > 1 ? (
                      <div className="m">{x.items.length} câu</div>
                    ) : null}
                  </span>
                  {(hasVersions
                    ? x.items.some((_, vi) => state.done[`${doneKey}:${vi}`])
                    : state.done[doneKey]) ? (
                    <span className="chk">✓</span>
                  ) : null}
                </button>
              </Fragment>
            );
          })}
        </>
      );
    }

    if (sk) {
      const skill = SKILL_LIST.find((s) => s.k === sk)!;
      const ps = partsOf(sk);
      return (
        <>
          <PageHeader title={`Luyện tập kỹ năng ${skill.n}`} onBack={() => setSk(null)} />
          {ps.map((t) => (
            <button
              key={t}
              type="button"
              className="card sk"
              onClick={() => {
                setPart(t);
                window.scrollTo(0, 0);
              }}
            >
              <SkillIcon k={skill.k} color={skill.c} />
              <span className="grow">
                <b>{PART_META[t].n.replace('Part', 'Phần').replace(' · ', ': ')}</b>
                <div className="m">
                  {partCounts[t] != null ? `${partCounts[t]} chủ đề` : 'Đang tải…'}
                </div>
              </span>
            </button>
          ))}
        </>
      );
    }

    // Bài luyện nhanh/vừa/dài không đủ câu để coi là bậc CEFR đáng tin — chỉ lấy bậc
    // gần nhất từ "Thi thử" đầy đủ hoặc các lượt làm không phải thi thử rút gọn.
    const lastRanked = state.hist.find((h) => (!h.mockId || h.mockId === 'full') && rank(h));
    return (
      <>
        <div className="hero-banner">
          <div>
            <p className="eyebrow2">Sổ tay từ vựng</p>
            <h1>
              Từ vựng <em>mỗi ngày</em>
            </h1>
            <p>Luyện 30 hoặc 50 câu từ vựng, chọn chiều Anh → Việt hoặc Việt → Anh.</p>
            <button
              type="button"
              className="cta"
              onClick={() => {
                setVocabLearnOpen(true);
                window.scrollTo(0, 0);
              }}
            >
              Học ngay →
            </button>
          </div>
        </div>
        <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>Luyện theo kỹ năng</h2>
          {lastRanked ? <span className="tag">Bậc gần nhất · {rank(lastRanked)}</span> : null}
        </div>
        <div className="skillGrid">
          {SKILL_LIST.map((s) => (
            <button
              key={s.k}
              type="button"
              className={`skillTile ${s.k}`}
              onClick={() => {
                // Kỹ năng chỉ có đúng 1 Part (vd Ngữ pháp): vào thẳng danh sách chủ
                // đề luôn, bỏ qua màn hình trung gian chỉ có 1 nút để bấm tiếp.
                const parts = partsOf(s.k);
                setSk(s.k);
                if (parts.length === 1) setPart(parts[0]);
                window.scrollTo(0, 0);
              }}
            >
              <span>
                <strong>{s.n}</strong>
                <small lang="en">{SKILL_EN[s.k]}</small>
              </span>
              <SkillArt k={s.k} />
            </button>
          ))}
        </div>
      </>
    );
  };

  const renderMock = () => {
    if (mockDetail) {
      const m = mockDetail;
      const totalQ = m.sec.reduce(
        (s, [, , partMap]) => s + Object.values(partMap).reduce((a, b) => a + (b || 0), 0),
        0
      );
      const totalMin = m.sec.reduce((s, [, min]) => s + min, 0);
      return (
        <>
          <PageHeader title={m.n} onBack={() => setMockDetail(null)} />
          <h1 style={{ fontSize: '1.4rem', marginBottom: 6 }}>{m.n}</h1>
          <p className="sub">{MOCK_DESC[m.id]}</p>
          <div className="row" style={{ gap: '0.625rem', marginBottom: '0.875rem' }}>
            <div className="statbox grow">
              <div className="m">Số câu hỏi</div>
              <b>{totalQ}</b>
            </div>
            <div className="statbox grow">
              <div className="m">Thời gian</div>
              <b>{fmtMin(totalMin)}</b>
            </div>
          </div>
          {errMsg ? <div className="card m">{errMsg}</div> : null}
          <button type="button" className="btn" disabled={loading} onClick={() => startMock(m)}>
            Bắt đầu thi
          </button>
          <h2>Các phần thi</h2>
          {m.sec.map(([k, min, partMap]) => (
            <div key={k} className="card sec-row">
              <b className="grow">{SKILL_NAMES[k]}</b>
              <span className="m">
                {Object.keys(partMap).length} phần · {min} phút
              </span>
            </div>
          ))}
        </>
      );
    }
    return (
      <>
        <div className="hero-banner mini">
          <div>
            <p className="eyebrow2">Mô phỏng đề thi</p>
            <h1>
              Chọn thời lượng <em>phù hợp</em>
            </h1>
            <p>3 chế độ, từ 30 phút làm nhanh tới thi thử đầy đủ.</p>
          </div>
        </div>
        {MOCK_CONFIGS.map((m) => (
          <button key={m.id} type="button" className="examRow" onClick={() => setMockDetail(m)}>
            <span className="round">⏱</span>
            <span className="grow">
              <strong>{m.n}</strong>
              <small>{MOCK_DESC[m.id]}</small>
            </span>
            <span className="tag">{m.label}</span>
          </button>
        ))}
      </>
    );
  };

  // Ước tính rất thô bậc CEFR cho bài Nhanh/Vừa/Dài từ % câu đúng — khác hẳn `rank()` (quy đổi
  // điểm/50 theo từng kỹ năng) vì bài rút gọn không đủ câu để quy đổi đáng tin; chỉ dùng để hiển
  // thị tham khảo kèm ghi chú rõ "ước tính thô", không dùng để tính "Bậc gần nhất" ở trang chủ.
  const roughLevel = (correct: number, total: number): (typeof LV)[number] => {
    if (!total) return LV[0];
    const pct = correct / total;
    if (pct >= 0.9) return 'C';
    if (pct >= 0.7) return 'B2';
    if (pct >= 0.5) return 'B1';
    if (pct >= 0.3) return 'A2';
    if (pct >= 0.1) return 'A1';
    return 'A0';
  };

  const renderResults = () => {
    // state.hist chỉ chứa các lượt Thi thử/Nhanh/Vừa/Dài (lọc theo MOCK_NAMES khi tải state),
    // nên phần tử đầu luôn là lượt mock gần nhất — không phân biệt đầy đủ hay rút gọn.
    const last = state.hist[0];
    const lastRank = last ? rank(last) : null;
    const isQuickLast = last ? Boolean(last.mockId) && last.mockId !== 'full' && last.mockId !== 'short' : false;
    const rawAutoLast = last
      ? (['g', 'r', 'l'] as SkillCode[]).reduce(
          (acc, k) => {
            const m = last.sum[k];
            if (m) {
              acc[0] += m[0];
              acc[1] += m[1];
            }
            return acc;
          },
          [0, 0] as [number, number]
        )
      : ([0, 0] as [number, number]);
    return (
      <>
        <h1 style={{ marginBottom: 14 }}>CEFR Level</h1>
        {last && isQuickLast ? (
          <>
            <div className="hero row">
              <span className="rank">{roughLevel(rawAutoLast[0], rawAutoLast[1])}</span>
              <span className="grow">
                <b>Bậc ước tính (thô)</b>
                <div>{last.n}</div>
              </span>
              <span style={{ textAlign: 'right' }}>
                <b style={{ fontSize: 22 }}>{rawAutoLast[1] ? rawAutoLast[0] : '–'}</b>
                <span>/{rawAutoLast[1]}</span>
              </span>
            </div>
            <div className="ladder">
              {LV.map((l) => (
                <span key={l} className={l === roughLevel(rawAutoLast[0], rawAutoLast[1]) ? 'sel' : ''}>
                  {l}
                </span>
              ))}
            </div>
            <div className="why" style={{ marginBottom: 10 }}>
              Bài thi thời lượng ngắn có ít câu hơn nên bậc này chỉ là ước tính rất thô theo
              % câu đúng, không chính xác như "Thi thử" đầy đủ (162 phút).
            </div>
          </>
        ) : last?.mockId === 'short' ? (
          <div className="hero row">
            <span className="grow"><b>Điểm 3 kỹ năng</b><div>{last.n}</div></span>
            <span style={{ textAlign: 'right' }}>
              <b>{total(last).v ?? '–'}/{total(last).max}</b>
              {total(last).wait ? <div className="m">tạm tính</div> : null}
            </span>
          </div>
        ) : last && lastRank ? (
          <>
            <div className="hero row">
              <span className="rank">{lastRank}</span>
              <span className="grow">
                <b>Xếp hạng gần nhất</b>
                <div>{last.n}</div>
              </span>
            </div>
            <div className="ladder">
              {LV.map((l) => (
                <span key={l} className={l === lastRank ? 'sel' : ''}>
                  {l}
                </span>
              ))}
            </div>
          </>
        ) : null}
        <button
          type="button"
          className="btn alt"
          style={{ marginBottom: 10 }}
          onClick={() => setShowScoreInfo((v) => !v)}
        >
          {showScoreInfo ? 'Ẩn' : 'ℹ️ Cách tính điểm Aptis'}
        </button>
        {showScoreInfo ? (
          <div className="why" style={{ marginBottom: 12 }}>
            Aptis ESOL General chấm 4 kỹ năng Nghe/Đọc/Viết/Nói, mỗi kỹ năng 0–50 điểm, cộng lại
            tối đa 200 điểm rồi quy đổi ra bậc CEFR chung (A0–C) theo mốc điểm thấp nhất của từng
            kỹ năng trong 4 kỹ năng đó. Ngữ pháp và Từ vựng là phần luyện thêm, không tính vào bậc
            CEFR. Viết và Nói do AI/giám khảo chấm chủ quan nên app chỉ ước tính dựa trên điểm bạn
            nhập lại sau khi nhờ AI chấm.
          </div>
        ) : null}
        <button type="button" className="btn" onClick={() => goTab('mock')}>
          Kiểm tra ngay
        </button>
        <br />
        {state.hist.length ? (
          state.hist.map((h, idx) => {
            const isQuick = Boolean(h.mockId) && h.mockId !== 'full' && h.mockId !== 'short';
            const t = total(h);
            const r = rank(h);
            const rawAuto = (['g', 'r', 'l'] as SkillCode[]).reduce(
              (acc, k) => {
                const m = h.sum[k];
                if (m) {
                  acc[0] += m[0];
                  acc[1] += m[1];
                }
                return acc;
              },
              [0, 0] as [number, number]
            );
            return (
              <button
                key={idx}
                type="button"
                className="card"
                onClick={() => openHistory(h)}
              >
                <span className="grow">
                  <b>{h.n}</b>
                  <div className="m">{h.at || h.d}</div>
                </span>
                {!onlyG(h) && !isQuick ? <span className="lv">{r || (h.mockId === 'short' ? '3 kỹ năng' : 'Chờ điểm')}</span> : null}
                <span style={{ textAlign: 'right' }}>
                  {isQuick ? (
                    <>
                      <b style={{ fontSize: 22 }}>{rawAuto[1] ? rawAuto[0] : '–'}</b>
                      <span className="m">/{rawAuto[1]}</span>
                    </>
                  ) : (
                    <>
                      <b style={{ fontSize: 22 }}>{t.v ?? '–'}</b>
                      <span className="m">/{t.max}</span>
                      {t.wait ? <div className="m">tạm tính</div> : null}
                    </>
                  )}
                </span>
              </button>
            );
          })
        ) : (
          <div className="card m">Chưa có lần kiểm tra nào.</div>
        )}
        {state.hist.length ? (
          <button
            type="button"
            className="btn alt"
            style={{ marginTop: 10 }}
            onClick={() => setConfirmClearHist(true)}
          >
            Xoá toàn bộ lịch sử CEFR Level
          </button>
        ) : null}
      </>
    );
  };

  const hasFooter = !run || (!run.mock && !run.done && tab === 'home');
  const readingPractice = tab === 'home' && (sk === 'r' || run?.secs[run.s]?.k === 'r') && !run?.mock;
  const tabIndex = (['home', 'mock', 'res'] as const).indexOf(tab);

  return (
    <>
      <main id="app" className={`${hasFooter ? 'with-footer' : ''} ${readingPractice ? 'reading-practice' : ''}`}>
        <div className="headerUtils">
          <FontSizeControl />
          <ThemeToggle />
        </div>
        {vocabLearnOpen ? (
          <VocabLearn onClose={() => setVocabLearnOpen(false)} />
        ) : run ? (
          run.done ? (
            <ResultView
              run={run}
              hist={state.hist}
              onOpenHistory={openHistory}
              onGoResults={() => goTab('res')}
              onUpdateScore={onUpdateScore}
            />
          ) : (
            <Runner
              run={run}
              onUpdate={(next) => {
                saveActiveSession(next);
                setRun(next);
              }}
              onNextSection={handleNextSection}
              onQuit={() => {
                clearActiveSession();
                setRun(null);
              }}
            />
          )
        ) : tab === 'home' ? (
          renderHome()
        ) : tab === 'mock' ? (
          renderMock()
        ) : (
          renderResults()
        )}
      </main>

      {hasFooter ? (
        <nav className="bottom-nav">
          <div style={{ '--ix': tabIndex } as React.CSSProperties}>
            <i className="ind" />
            {(
              [
                ['home', '◉', 'Kỹ năng'],
                ['mock', '◷', 'Thi thử'],
                ['res', '★', 'CEFR Level'],
              ] as const
            ).map(([id, ico, label]) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id}
                onClick={() => {
                  if (run && !run.done) setPendingTab(id);
                  else goTab(id);
                }}
              >
                <b>{ico}</b>
                {label}
              </button>
            ))}
          </div>
        </nav>
      ) : null}

      <ConfirmDialog
        message={pendingTab ? 'Thoát bài? Bài đang làm sẽ không được lưu.' : null}
        danger
        onCancel={() => setPendingTab(null)}
        onConfirm={() => {
          if (pendingTab) goTab(pendingTab);
          setPendingTab(null);
        }}
      />
      <ConfirmDialog
        message={confirmClearHist ? 'Xoá toàn bộ kết quả đã kiểm tra? Không thể hoàn tác.' : null}
        danger
        onCancel={() => setConfirmClearHist(false)}
        onConfirm={() => {
          setConfirmClearHist(false);
          updateState((prev) => ({ ...prev, hist: [] }));
        }}
      />
    </>
  );
};
