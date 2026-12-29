import React, { useEffect, useRef, useState } from 'react';
import { audioCtrl } from './audio';
import { ConfirmDialog, SkillIcon } from './components/Icons';
import { ResultView } from './components/ResultView';
import { Runner } from './components/Runner';
import { DailyBanner, SkillGrid } from './components/Dashboard';
import { GrammarTheory } from './components/GrammarTheory';
import { AppHeader, Icon, PageHeader, Week, type Tab } from './components/Navigation';
import { TopicList, defaultSize, mixSizes, GRAMMAR_LEVEL_LABELS } from './components/TopicList';
import { buildDevilDays, clusterById, clusterTopics, cumulativeBankIds, grammarClusterForBank, grammarGroups, resolveGrammarTopic, scopedGrammarPool, scopedGrammarPoolByBankIds, searchKey, type DevilDay, type GrammarLevel } from './grammarCatalog';
import { DevilRoadmap } from './components/DevilRoadmap';
import { SyncPanel } from './components/DevilSync';
import { decodeSyncCode, type DecodedSync } from './sync';
import {
  addSeenIds,
  devilTaskPart,
  loadDevilProgress,
  recordDevilTaskResult,
  saveDevilProgress,
  seenIdsFor,
  DEVIL_MIX_RATIO,
  DEVIL_PASS_RATIO,
  DEVIL_VOCAB_MIN_NEW,
  type DevilSkill,
} from './devil';
import { useGrammarPosition, type GrammarPosition } from './grammarNavigation';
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
  partsOf,
  pickFromPool,
  realItemCount,
  shuf,
  shuffleOpt,
  SKILL_LIST,
  SKILL_NAMES,
  type MockConfig,
  type TopicGroup,
} from './data';
import { answerProgress, autoScore, CUT, grade, LV, onlyG, rank, total } from './scoring';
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

import { sectionEndTime } from './timing';

export const App: React.FC = () => {
  const [state, setState] = useState<UserState>(loadState);
  const [tab, setTab] = useState<Tab>('home');
  const [sk, setSk] = useState<SkillCode | null>(null);
  const [part, setPart] = useState<PartCode | null>(null);
  const [query, setQuery] = useState('');
  const [grammar, setGrammar] = useGrammarPosition('Aptis');
  const patchGrammar = (patch: Partial<GrammarPosition>) => setGrammar((prev) => ({ ...prev, ...patch }));
  const [retry, setRetry] = useState(0);
  const topicScroll = useRef(0);
  const [topics, setTopics] = useState<TopicGroup[]>([]);
  const [partCounts, setPartCounts] = useState<Partial<Record<PartCode, number>>>({});
  const [cfg, setCfg] = useState<{
    t: PartCode; n: number; ownLen: number; realLen: number;
    scope?: { clusterId: string; level: GrammarLevel } | { bankIds: string[]; title: string };
  } | null>(
    null
  );
  const [devilOpen, setDevilOpen] = useState(false);
  const [devilReturnDay, setDevilReturnDay] = useState<number | null>(null);
  // Đồng bộ thiết bị (mã/QR) — mở từ ⚙️ Cài đặt, ở ngoài mọi màn hình khác vì mang theo
  // cả tiến độ Lộ trình lẫn điểm Thi thử, không chỉ riêng 1 trong 2.
  const [syncOpen, setSyncOpen] = useState(false);
  const [mockDetail, setMockDetail] = useState<MockConfig | null>(null);
  const mockMode = state.mockMode ?? 'standard';
  const mockRatio = mockMode === 'standard' ? 100 : 0;
  const [mockMix, setMockMix] = useState<{ real: number; own: number; missing: number } | null>(null);
  useEffect(() => {
    setMockMix(null);
    if (!mockDetail) return;
    let live = true;
    Promise.all(mockDetail.sec.flatMap(([, , map]) => (Object.entries(map) as [PartCode, number][]).map(async ([t, n]) => {
      const { own, real } = await loadPartData(t);
      const nr = realItemCount(own.length, real.length, n, mockRatio);
      const no = Math.min(own.length, n - nr);
      return { real: nr, own: no, missing: n - nr - no };
    }))).then(rows => {
      if (live) setMockMix(rows.reduce((a, b) => ({ real: a.real + b.real, own: a.own + b.own, missing: a.missing + b.missing }), { real: 0, own: 0, missing: 0 }));
    }).catch(() => { if (live) setErrMsg('Không tải được thống kê nguồn đề.'); });
    return () => { live = false; };
  }, [mockDetail, mockRatio]);
  // Chủ đề có nhiều phiên bản (vd "· v1"/"· v2"): bấm thẻ chủ đề trước, rồi mới hiện
  // màn chọn V1/V2/...VN — không hiện thẳng các nút phiên bản trong danh sách chủ đề.
  const [verChoice, setVerChoice] = useState<TopicGroup | null>(null);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
  const [confirmClearHist, setConfirmClearHist] = useState(false);
  const [run, setRun] = useState<RunState | null>(null);
  const [pendingTheoryTopic, setPendingTheoryTopic] = useState<string | null>(null);
  const [pendingTab, setPendingTab] = useState<Tab | 'devil' | null>(null);
  const [vocabLearnOpen, setVocabLearnOpen] = useState(false);
  // Bước nào của Lộ trình ma quỷ vừa mở màn Từ vựng (khác null) — để biết lúc đóng màn
  // có cần ghi nhận "đã học" cho đúng bước đó không, tránh ghi nhầm khi mở Từ vựng
  // bình thường từ trang chủ (không liên quan Lộ trình).
  const [devilVocabDay, setDevilVocabDay] = useState<number | null>(null);
  const vocabLearnedBeforeRef = useRef(0);
  // Link đồng bộ Lộ trình từ thiết bị khác (?sync=...) — hỏi xác nhận trước khi ghi đè,
  // vì sẽ thay toàn bộ tiến độ hiện tại trên máy này.
  const [pendingSync, setPendingSync] = useState<DecodedSync | null>(null);
  const [loading, setLoading] = useState(false);
  // Bỏ qua kết quả tải chậm nếu người dùng đã sang màn khác.
  const requestId = useRef(0);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const id = ++requestId.current;
    restoreActiveSession().then((restored) => {
      if (requestId.current !== id) return;
      const url = new URL(window.location.href);
      const topic = url.searchParams.get('grammarTopic');
      if (topic) {
        url.searchParams.delete('grammarTopic');
        window.history.replaceState(window.history.state, '', url);
      }
      if (restored) {
        setRun(restored);
        if (restored.mock) setTab('mock');
        else {
          const t = restored.nav?.t ?? restored.secs[0].items[0].t;
          setSk(PART_META[t].k);
          setPart(t === 's5' ? 's2' : t.startsWith('wc') ? `w${t[2]}` as PartCode : t);
          if (t === 'g' && restored.nav && !restored.nav.grammarOrder) {
            const cluster = grammarClusterForBank(restored.nav.topicN);
            if (cluster) patchGrammar({ group: grammarGroups.find((group) => group.clusters.includes(cluster))!.id, cluster: cluster.id });
          }
        }
        if (topic) setPendingTheoryTopic(topic);
      } else if (topic) {
        setTab('knowledge');
        void openTheoryPractice(topic, undefined, setErrMsg);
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
    let active = true;
    loadPartCounts()
      .then((counts) => { if (active) setPartCounts(counts); })
      .catch(() => { if (active) setPartCounts({}); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('sync');
    if (!raw) return;
    const decoded = decodeSyncCode(raw);
    window.history.replaceState(null, '', window.location.pathname);
    if (decoded) setPendingSync(decoded);
  }, []);

  useEffect(() => {
    if (!part) {
      setQuery('');
      topicScroll.current = 0;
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
  }, [part, retry]);

  const startSession = (
    name: string,
    secs: RunSection[],
    opts: {
      mock?: boolean;
      key?: string;
      mockId?: MockConfig['id'];
      mockMode?: RunState['mockMode'];
      nav?: RunState['nav'];
      devil?: RunState['devil'];
    } = {}
  ) => {
    const firstSec = secs[0];
    const now = Date.now();
    const lastPos = { ...(state.lastPos || {}) };
    const preparedSecs = secs.map((s) => ({
      ...s,
      items: s.items.map((it) => {
        if (it.t === 'r2') {
          // `it.ord || shuf(...)` không thay thế được mảng rỗng `[]` (vẫn là giá trị "có" với
          // JS `||`), khiến khu kéo thả trống hẳn nếu ord từng bị lưu sai thành []. Kiểm tra
          // đúng 5 phần tử thay vì chỉ dựa vào truthy.
          return { ...it, ord: it.ord?.length === 5 ? it.ord : shuf([0, 1, 2, 3, 4]), placed: it.placed || [] };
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
      updateState((prev) => ({ ...prev, lastPos }));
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
      mockMode: opts.mockMode,
      pend: [],
      sum: {},
      nav: opts.nav,
      devil: opts.devil,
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
      mockMode: current.mockMode,
      items: allItems.map((x) => ({
        t: x.t,
        id: x.d.id,
        a: x.a,
        ord: x.ord,
        placed: x.placed,
        audioFlipped: x.audioFlipped,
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
    } else if (!run.nav) {
      // Phiên "Luyện trộn" (toàn bộ hoặc trong cụm): nhiều câu nhưng không gắn 1 bài cụ thể để
      // có "bài tiếp theo" điều hướng tới, nên cần hiện tổng kết điểm + xem lại câu sai giống
      // finishRun — updateState() bên trong đã tự bỏ qua lưu lịch sử/đánh dấu "đã xong" vì
      // run.mock=false và run.key=undefined ở đây, đúng quy tắc không tính vào Kết quả.
      finishRun(run);
    } else {
      finishPractice(run);
    }
  };

  const queryKey = searchKey(query.trim());
  const visibleTopics = topics.filter((x) => !queryKey || searchKey(x.cat || x.n).includes(queryKey));
  const returnToTopics = (nav?: RunState['nav']) => {
    ++requestId.current;
    setRun(null);
    setVerChoice(null);
    setCfg(null);
    setLoading(false);
    if (nav?.grammarReturn === 'knowledge') {
      setTab('knowledge');
      setPart(null);
      setSk(null);
    } else if (part !== 'g') {
      requestAnimationFrame(() => window.scrollTo(0, topicScroll.current));
    }
  };

  const getAdjacentTopic = (nav: RunState['nav'], offset: -1 | 1): TopicGroup | undefined => {
    if (!nav) return undefined;
    if (nav.t === 'g') {
      const names = nav.grammarOrder ?? clusterTopics(topics, grammar.cluster, grammar.practiceLevel).map((topic) => topic.n);
      const index = names.indexOf(nav.topicN);
      if (index < 0) return undefined;
      return topics.find((topic) => topic.n === names[index + offset]);
    }
    const index = visibleTopics.findIndex((topic) => topic.t === nav.t && topic.n === nav.topicN);
    return index < 0 ? undefined : visibleTopics[index + offset];
  };

  const finishPractice = (current: RunState, offset: -1 | 1 = 1) => {
    audioCtrl.stop();
    clearActiveSession();
    const { answered, count } = answerProgress(current.secs.flatMap((section) => section.items));
    if (current.key && answered === count) {
      const key = current.key;
      updateState((prev) => ({ ...prev, done: { ...prev.done, [key]: 1 as const } }));
    }
    const next = getAdjacentTopic(current.nav, offset);
    setRun(null);
    if (next) {
      startTopicSession(next, undefined, current.nav);
    } else {
      returnToTopics(current.nav);
    }
  };

  const practicePool = async (t: PartCode, scope?: NonNullable<typeof cfg>['scope']) => {
    const pool = await loadPartData(t);
    if (!scope) return pool;
    if ('bankIds' in scope) return scopedGrammarPoolByBankIds(pool, await getTopics('g'), scope.bankIds);
    return scopedGrammarPool(pool, await getTopics('g'), scope.clusterId, scope.level);
  };

  const openConfig = async (t: PartCode, scope?: NonNullable<typeof cfg>['scope']) => {
    const id = ++requestId.current;
    setLoading(true);
    setErrMsg(null);
    try {
      const { own, real } = await practicePool(t, scope);
      if (id !== requestId.current) return;
      const count = own.length + real.length;
      if (!count) return;
      setCfg({ t, n: defaultSize(t, count), ownLen: own.length, realLen: real.length, scope });
      window.scrollTo(0, 0);
    } catch {
      if (id === requestId.current) setErrMsg('Không tải được bộ đề. Vui lòng thử lại.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const returnToDevil = () => {
    ++requestId.current;
    setRun(null);
    setVerChoice(null);
    setCfg(null);
    setLoading(false);
    setDevilOpen(true);
    window.scrollTo(0, 0);
  };

  // Ngày N phải ôn tích lũy đủ ngữ pháp từ ngày 1 đến ngày N (không riêng lẻ phần mới),
  // nên cần danh sách đủ 20 bước để gộp bankIds các bước trước — tính 1 lần, dùng lại.
  const devilDays = React.useMemo(() => buildDevilDays(20), []);

  // "Lộ trình ma quỷ": mỗi bước áp đặt sẵn đúng 1 bài kiểm tra cho từng kỹ năng, không cho
  // người học tự chọn số lượng câu — số câu lấy từ defaultSize() y hệt logic size mặc định
  // đã dùng ở các màn luyện tập khác trong app, chỉ bỏ qua bước chọn kích cỡ. Làm lại khi
  // chưa đạt sẽ ưu tiên ra câu chưa từng gặp ở những lần làm trước của chính bài đó.
  const startDevilTask = async (day: DevilDay, skill: DevilSkill) => {
    if (skill === 'v') {
      // Từ vựng không phải bài trắc nghiệm — mở thẳng màn học từ vựng dùng chung của app,
      // ghi nhận "đạt" khi đóng lại nếu đã học thêm ít nhất 1 từ/cụm từ mới trong lượt này.
      try {
        const raw = JSON.parse(localStorage.getItem('aptis_vocab_learn_v1') ?? 'null') as { learned?: unknown } | null;
        vocabLearnedBeforeRef.current = Array.isArray(raw?.learned) ? raw!.learned!.length : 0;
      } catch {
        vocabLearnedBeforeRef.current = 0;
      }
      setDevilOpen(false);
      setDevilReturnDay(day.n);
      setDevilVocabDay(day.n);
      setVocabLearnOpen(true);
      window.scrollTo(0, 0);
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    setErrMsg(null);
    try {
      const t: PartCode = skill === 'g' ? 'g' : devilTaskPart(day, skill);
      const scope =
        skill === 'g'
          ? ({ bankIds: cumulativeBankIds(devilDays, day.n), title: `Bước ${day.n} · Kiểm tra Ngữ pháp` } as const)
          : undefined;
      const { own, real } = await practicePool(t, scope);
      if (id !== requestId.current) return;
      const count = own.length + real.length;
      if (!count) {
        setErrMsg('Chưa có đủ câu hỏi cho bài kiểm tra này.');
        return;
      }
      const seen = new Set(seenIdsFor(loadDevilProgress(), day.n, skill));
      const freshOwn = own.filter((d) => !seen.has(d.id));
      const freshReal = real.filter((d) => !seen.has(d.id));
      const n = Math.min(defaultSize(t, count), count);
      // Chỉ loại câu đã gặp khi kho câu mới còn đủ cho 1 lượt; hết câu mới thì đành lặp lại
      // (còn hơn không đủ câu để làm bài) — không chặn người học vì pool nhỏ.
      const enoughFresh = freshOwn.length + freshReal.length >= n;
      const picked = enoughFresh
        ? pickFromPool(freshOwn, freshReal, n, DEVIL_MIX_RATIO)
        : pickFromPool(own, real, n, DEVIL_MIX_RATIO);
      const items: RunItem[] = picked.map((d) => ({ t, d, a: {} }));
      const k = PART_META[t].k;
      setDevilOpen(false);
      setDevilReturnDay(day.n);
      startSession(`Bước ${day.n} · ${SKILL_NAMES[k]}`, [{ k, min: Math.ceil(PART_META[t].min * n), items }], {
        devil: { day: day.n, skill },
      });
    } catch {
      if (id === requestId.current) setErrMsg('Không tải được bộ đề. Vui lòng thử lại.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  // Chấm đạt/chưa đạt 1 bài kiểm tra của "Lộ trình ma quỷ" ngay khi vừa làm xong (run.done),
  // và ghi lại các id câu vừa ra để lần làm lại sau ưu tiên câu mới, không trùng.
  useEffect(() => {
    if (!run?.done || !run.devil) return;
    const { day, skill } = run.devil;
    let progress = loadDevilProgress();
    const pair = run.sum[skill];
    const pass = skill === 'w' || skill === 's' ? true : pair ? pair[0] / pair[1] >= DEVIL_PASS_RATIO : false;
    const scorePct = pair ? Math.round((pair[0] / pair[1]) * 100) : undefined;
    const usedIds = run.secs.flatMap((s) => s.items.map((it) => it.d.id));
    progress = recordDevilTaskResult(progress, day, skill, pass, scorePct);
    progress = addSeenIds(progress, day, skill, usedIds);
    saveDevilProgress(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.h]);

  const startRandomMix = async () => {
    if (!cfg) return;
    const id = ++requestId.current;
    setLoading(true);
    try {
      const { own, real } = await practicePool(cfg.t, cfg.scope);
      if (id !== requestId.current) return;
      const picked = pickFromPool(own, real, cfg.n, state.ratio);
      const k = PART_META[cfg.t].k;
      const items: RunItem[] = picked.map((d) => ({ t: cfg.t, d, a: {} }));
      const scopeTitle = cfg.scope && ('bankIds' in cfg.scope ? cfg.scope.title : clusterById.get(cfg.scope.clusterId)?.title);
      startSession(`Luyện trộn · ${scopeTitle || SKILL_NAMES[k]}`, [
        { k, min: Math.ceil(PART_META[cfg.t].min * cfg.n), items },
      ]);
      setCfg(null);
    } catch {
      if (id === requestId.current) setErrMsg('Không tải được bộ đề. Vui lòng thử lại.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const startMock = async (m: MockConfig) => {
    const id = ++requestId.current;
    setLoading(true);
    setErrMsg(null);
    try {
      await loadAllForMock(m.sec);
      const exams = await loadExams();
      const fullExam = shuf(exams.filter((e) => ['1', '2', '3', '4'].every((p) => e.w[p])))[0];
      if ((m.id === 'full' || m.id === 'short') && !fullExam) throw new Error('Chưa có bộ đề Viết đủ 4 phần.');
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
          const picked = pickFromPool(own, real, count, mockRatio);
          if (picked.length !== count) throw new Error(`Không đủ đề cho ${PART_META[t].n}.`);
          for (const d of picked) items.push({ t, d, a: {} });
        }
        secs.push({ k, min, items });
      }
      if (id !== requestId.current) return;
      startSession(m.id === 'full' ? 'Thi thử' : `${m.n} · ${m.label}`, secs, {
        mock: true,
        mockId: m.id,
        mockMode,
      });
    } catch (e) {
      if (id === requestId.current) setErrMsg(e instanceof Error ? e.message : 'Lỗi tải đề thi');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const openHistory = async (h: HistoryEntry) => {
    const id = ++requestId.current;
    setLoading(true);
    setErrMsg(null);
    try {
      const resolved: RunItem[] = [];
      for (const item of h.items || []) {
        const d = await findItemById(item.t, item.id);
        if (d) {
          resolved.push({
            t: item.t,
            d,
            a: item.a || {},
            ord: item.ord,
            placed: item.placed,
            audioFlipped: item.t === 'l3' && item.audioFlipped === true ? true : undefined,
          });
        }
      }
      if (id !== requestId.current) return;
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
        mockMode: h.mockMode,
        h,
        pend: h.pend || [],
        sum: h.sum || {},
      });
      window.scrollTo(0, 0);
    } catch {
      if (id === requestId.current) setErrMsg('Không tải được chi tiết lần thi. Vui lòng thử lại.');
    } finally {
      if (id === requestId.current) setLoading(false);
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
    ++requestId.current;
    setLoading(false);
    audioCtrl.stop();
    clearActiveSession();
    setRun(null);
    setErrMsg(null);
    setShowScoreInfo(false);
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
    quick: 'Thử sức với cả 5 phần. Xem số câu đúng và bậc tham khảo.',
    short: 'Bỏ phần Nói. Xem điểm Đọc, Nghe và Viết trên thang 150.',
    full: 'Thi đủ 5 phần. Ước tính bậc CEFR khi có đủ điểm 4 kỹ năng.',
  };

  // "g" (Ngữ pháp) và "l1" (Nghe Part 1) gộp cả đề thi thật + tự soạn thành 1 nhóm/chủ đề duy
  // nhất (không có "phiên bản" riêng) — mọi mã khác, nhóm có >1 mục mới coi là nhiều phiên bản.
  const isBatchPart = (t: PartCode) => t === 'g' || t === 'l1';

  // Bắt đầu luyện 1 chủ đề (đã bấm thẻ chủ đề ở màn danh sách, hoặc "Bài tập tiếp theo" từ màn
  // kết quả). Nếu có nhiều phiên bản và chưa chỉ rõ bản nào (verIdx) thì mở màn chọn phiên bản
  // trước, giống hệt khi bấm trực tiếp từ danh sách chủ đề.
  const startTopicSession = (x: TopicGroup, verIdx?: number, grammarNav?: RunState['nav']) => {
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
      { key: doneKey, nav: {
        t: x.t, topicN: x.n,
        grammarOrder: x.t === 'g' ? grammarNav?.grammarOrder : undefined,
        grammarReturn: x.t === 'g' ? grammarNav?.grammarReturn : undefined,
      } }
    );
  };

  const openTheoryPractice = async (topic: string, order?: string[], onError?: (message: string) => void) => {
    const id = ++requestId.current;
    try {
      const groups = await getTopics('g').catch(() => {
        throw new Error('Không tải được bộ đề ngữ pháp. Vui lòng thử lại.');
      });
      if (id !== requestId.current) return;
      const byName = new Map(groups.map((group) => [group.n, group]));
      const group = resolveGrammarTopic(topic, byName);
      if (!group) throw new Error('Không tìm thấy bộ câu hỏi ngữ pháp.');
      const cluster = grammarClusterForBank(group.n);
      const scroll = window.scrollY;
      goTab('home');
      setSk('g');
      setPart('g');
      if (order) {
        patchGrammar({ scroll });
      } else {
        const owner = grammarGroups.find((item) => cluster && item.clusters.includes(cluster));
        patchGrammar({
          group: owner?.id ?? null, cluster: cluster?.id ?? 'unassigned', lesson: null, card: null, roadmap: false,
          practiceLevel: group.lvl ?? 'all', scroll: 0, listScroll: 0, indexScroll: 0, entry: 'practice',
        });
      }
      const names = order
        ? [...new Set(order.flatMap((raw) => {
            const match = resolveGrammarTopic(raw, byName);
            return match ? [match.n] : [];
          }))]
        : clusterTopics(groups, cluster?.id ?? null, group.lvl ?? 'all').map((match) => match.n);
      startTopicSession(group, undefined, {
        t: 'g', topicN: group.n, grammarOrder: names, grammarReturn: order ? 'knowledge' : undefined,
      });
    } catch (error) {
      if (id !== requestId.current) return;
      if (!onError) throw error;
      onError(error instanceof Error ? error.message : 'Không mở được bài luyện tập.');
    }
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
          <PageHeader title={x.n} onBack={() => returnToTopics()} />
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
      const opts = mixSizes(cfg.t, cfg.ownLen + cfg.realLen);
      return (
        <>
          <PageHeader title={cfg.scope && 'bankIds' in cfg.scope ? cfg.scope.title : cfg.scope ? 'Trộn trong cụm' : cfg.t === 'g' ? 'Luyện trộn toàn bộ' : 'Luyện trộn'}
            onBack={() => returnToTopics()} />
          <p className="m">{cfg.scope
            ? 'bankIds' in cfg.scope
              ? `${cfg.ownLen + cfg.realLen} câu`
              : `${clusterById.get(cfg.scope.clusterId)?.title} · ${GRAMMAR_LEVEL_LABELS[cfg.scope.level]} · ${cfg.ownLen + cfg.realLen} câu`
            : meta.n}</p>
          <h2>Số {unit}</h2>
          <div className="seg">
            {opts
              .map((v) => (
                <button
                  key={v}
                  type="button"
                  className={cfg.n === v ? 'sel' : ''}
                  aria-pressed={cfg.n === v}
                  onClick={() => setCfg({ ...cfg, n: v })}
                >
                  {v}
                </button>
              ))}
          </div>
          <br />
          {errMsg && <p role="alert">{errMsg}</p>}
          <button type="button" className="btn" disabled={loading || !cfg.n} onClick={startRandomMix}>
            Bắt đầu · {cfg.n} {unit}
          </button>
        </>
      );
    }

    if (part) {
      return (
        <>
          <PageHeader title={PART_META[part].n.replace('Part', 'Phần')} onBack={() => {
            setPart(null);
            if (partsOf(PART_META[part].k).length === 1) setSk(null);
            window.scrollTo(0, 0);
          }} />
          <section className="topics"><TopicList part={part} topics={visibleTopics} done={state.done}
            loading={loading} error={errMsg} onRetry={() => setRetry((v) => v + 1)}
            query={query} setQuery={setQuery}
            onMix={() => {
              topicScroll.current = window.scrollY;
              openConfig(part);
            }}
            onSelect={(x) => {
              topicScroll.current = window.scrollY;
              startTopicSession(x);
            }} /></section>
        </>
      );
    }

    if (sk) {
      const skill = SKILL_LIST.find((s) => s.k === sk)!;
      const ps = partsOf(sk);
      return (
        <>
          <PageHeader title={`Luyện kỹ năng ${skill.n}`} onBack={() => { setSk(null); window.scrollTo(0, 0); }} />
          <div className={`part-intro skillTile ${skill.k}`}>
            <span className="art" aria-hidden="true" />
            <div><b>{skill.d}</b><p className="m">Chọn một trong {ps.length} phần để bắt đầu.</p></div>
          </div>
          {ps.map((t, i) => (
            <button
              key={t}
              type="button"
              className="card sk"
              onClick={() => {
                setPart(t);
                window.scrollTo(0, 0);
              }}
            >
              <span className="part-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="grow">
                <b>{PART_META[t].n.split(' · ')[1]}</b>
                <div className="m">
                  {partCounts[t] != null ? `${partCounts[t]} chủ đề` : `Phần ${i + 1}`}
                </div>
              </span>
              <Icon name="chevron" />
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
        <DailyBanner onStart={() => {
          ++requestId.current;
          setVocabLearnOpen(true);
          window.scrollTo(0, 0);
        }} />
        <SkillGrid rank={lastRanked && rank(lastRanked)} counts={partCounts} onChoose={(k) => {
          ++requestId.current;
          const parts = partsOf(k);
          setSk(k);
          if (parts.length === 1) setPart(parts[0]);
          if (k === 'g') patchGrammar({ entry: 'practice' });
          window.scrollTo(0, 0);
        }} />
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
          <PageHeader title={m.id === 'full' ? 'Thi thử đầy đủ' : 'Thi thử ' + m.n.toLowerCase()}
            onBack={() => goTab('mock')} />
          <p className="sub">{mockMode === 'standard' ? 'Bám sát đề thi thật' : 'Mở rộng · đề sưu tầm'} · {MOCK_DESC[m.id]}</p>
          <div className="row" style={{ gap: '0.625rem', marginBottom: '0.875rem' }}>
            <div className="statbox grow">
              <div className="m">Số mục làm bài</div>
              <b>{totalQ}</b>
              <div className="m" style={{ marginTop: 2 }}>Một số mục gồm nhiều câu nhỏ; điểm tính theo câu, không theo mục.</div>
            </div>
            <div className="statbox grow">
              <div className="m">Thời gian</div>
              <b>{fmtMin(totalMin)}</b>
            </div>
          </div>
          <div className="card col">
            <b>{mockMode === 'standard' ? 'Bám sát đề thi thật' : 'Đề mở rộng · tự soạn và sưu tầm'}</b>
            {mockMix && mockMix.missing > 0 ? (
              <p className="m" role="alert">Kho đề hiện chưa đủ, thiếu {mockMix.missing} mục — chưa thể bắt đầu.</p>
            ) : null}
          </div>
          {errMsg ? <div className="card m">{errMsg}</div> : null}
          <button type="button" className="btn" disabled={loading || !mockMix || mockMix.missing > 0} onClick={() => startMock(m)}>
            {loading ? 'Đang tải đề…' : 'Bắt đầu thi'} 
          </button>
          <p className="m">Mỗi phần có đồng hồ riêng. Bạn có thể xem lại câu đã qua trong cùng phần nhưng không thể sửa. {m.id === 'short' ? 'Phần Viết cần nhập điểm bên ngoài.' : 'Phần Viết và Nói cần nhập điểm bên ngoài.'}</p>
          <h2>Các phần thi</h2>
          {m.sec.map(([k, min, partMap]) => (
            <div key={k} className="card sec-row">
              <SkillIcon k={k} color={SKILL_LIST.find((item) => item.k === k)!.c} />
              <b className="grow">{partMap.v1 ? 'Core · Ngữ pháp và Từ vựng' : SKILL_NAMES[k]}</b>
              <span className="m">
                {Object.values(partMap).reduce((a, b) => a + b, 0)} mục · {min} phút
              </span>
            </div>
          ))}
        </>
      );
    }
    return (
      <>
        <h1>Thi thử Aptis</h1>
        <p className="sub">Chọn bài thi theo thời gian và kỹ năng bạn muốn kiểm tra.</p>
        <div className="seg" aria-label="Chế độ thi thử">
          <button type="button" className={mockMode === 'standard' ? 'sel' : ''} aria-pressed={mockMode === 'standard'} onClick={() => updateState(p => ({ ...p, mockMode: 'standard', ratio: 0 }))}>Bám sát</button>
          <button type="button" className={mockMode === 'mixed' ? 'sel' : ''} aria-pressed={mockMode === 'mixed'} onClick={() => updateState(p => ({ ...p, mockMode: 'mixed', ratio: 0 }))}>Mở rộng</button>
        </div>
        <p className="m">{mockMode === 'standard' ? 'Bám sát đề thi thật: ưu tiên 100% nguồn thực tế. Khi thiếu, app báo số mục tự soạn được bù trước giờ thi.' : 'Mở rộng: 100% đề do app tự soạn và sưu tầm thêm (ngoài đề thi thật).'}</p>
        {MOCK_CONFIGS.map((m) => (
          <button key={m.id} type="button" className={`card examRow ${m.id}`} onClick={() => {
            setMockDetail(m);
            window.scrollTo(0, 0);
          }}>
            <span className="exam-icon"><Icon name={m.id} size={28} /></span>
            <span className="grow">
              <span className="exam-heading">
                <strong>{m.id === 'full' ? 'Đầy đủ' : m.n}</strong>
                <span className="tag"><Icon name="time" size={16}/>{m.label}</span>
              </span>
              <span className="m">{MOCK_DESC[m.id]}</span>
            </span>
            <Icon name="chevron" />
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
    const rawAutoLast = last ? autoScore(last) : [0, 0];
    return (
      <>
        <h1 style={{ marginBottom: 14 }}>Kết quả · CEFR</h1>
        {last && isQuickLast ? (
          <>
            <div className="hero row">
              <span className="rank">{roughLevel(rawAutoLast[0], rawAutoLast[1])}</span>
              <span className="grow">
                <b>Bậc tham khảo</b>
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
              Bậc này chỉ dựa trên tỉ lệ đúng của Ngữ pháp, Đọc và Nghe. Chọn bài đầy đủ để ước tính CEFR cho cả bốn kỹ năng.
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
        ) : !last ? (
          <div className="empty">
            <span className="exam-icon"><Icon name="full" size={34} /></span>
            <h2>Chưa có kết quả thi thử</h2>
            <p className="m">Làm bài thi thử để xem điểm và theo dõi tiến bộ. Trang này chỉ ghi điểm thi thử, không lưu lại từng lượt luyện theo kỹ năng.</p>
            <div className="seg">
              <button type="button" className="btn" onClick={() => goTab('mock')}>Chọn bài thi</button>
              <button type="button" className="btn alt" onClick={() => goTab('home')}>Luyện tập ngay</button>
            </div>
          </div>
        ) : (
          <button className="card" type="button" onClick={() => openHistory(last)}>
            <Icon name="info" /><span className="grow">Bổ sung điểm còn thiếu để xem bậc CEFR</span><Icon name="chevron"/>
          </button>
        )}
        <button
          type="button"
          className="btn alt"
          aria-expanded={showScoreInfo}
          onClick={() => setShowScoreInfo((v) => !v)}
        >
          <Icon name="info" /> {showScoreInfo ? 'Ẩn cách tính điểm' : 'Ứng dụng tính điểm thế nào?'}
        </button>
        {showScoreInfo ? (
          <div className="card score-info">
            <b>Bài đầy đủ</b>
            <p>Ứng dụng quy đổi tỉ lệ đúng của Đọc và Nghe sang thang 50. Điểm Viết và Nói lấy từ điểm bạn nhập. Tổng bốn kỹ năng tối đa 200 điểm.</p>
            <p>Mỗi kỹ năng được quy ra một bậc từ A0 đến C. Ứng dụng đánh số các bậc từ 0 đến 5, lấy trung bình rồi làm tròn đến bậc gần nhất. Đây là ước tính để ôn tập.</p>
            <b>Bài rút gọn và bài nhanh</b>
            <p>Bài rút gọn chỉ tính ba kỹ năng trên thang 150. Bài nhanh ước tính bậc từ tỉ lệ đúng của Ngữ pháp, Đọc và Nghe.</p>
            <div className="score-table-scroll" role="region" aria-label="Bảng mốc điểm CEFR" tabIndex={0}>
              <table className="score-table">
                <caption>Mốc điểm tối thiểu (/50)</caption>
                <thead>
                  <tr>
                    <th scope="col">Kỹ năng</th>
                    {LV.slice(1).map((level) => <th scope="col" key={level}>{level}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {(['l', 'r', 'w', 's'] as const).map((k) => (
                    <tr key={k}>
                      <th scope="row">{SKILL_NAMES[k]}</th>
                      {CUT[k]?.map((point, i) => <td key={LV[i + 1]}>{point}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m">Các số trong bảng là mức điểm tối thiểu để đạt từng bậc. Ví dụ Nghe 36/50 thuộc B2. Dưới mốc A1 là A0.</p>
            <p className="m">Core (Ngữ pháp + Từ vựng) có điểm riêng, không có bậc CEFR riêng và không cộng vào tổng điểm bốn kỹ năng. Theo quy chế Aptis, Core có thể được xét thêm khi một kỹ năng sát ngưỡng. Ứng dụng hiện chưa xét vùng xám này.</p>
          </div>
        ) : null}
        {last && <>
          <button type="button" className="btn" onClick={() => goTab('mock')}>Thi thử lần nữa</button>
          <h2>Lịch sử thi thử</h2>
        </>}
        {errMsg && <p role="alert">{errMsg}</p>}
        {state.hist.length ? (
          state.hist.map((h, idx) => {
            const isQuick = Boolean(h.mockId) && h.mockId !== 'full' && h.mockId !== 'short';
            const t = total(h);
            const r = rank(h);
            const rawAuto = autoScore(h);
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
        ) : null}
        {state.hist.length ? (
          <button
            type="button"
            className="btn ghost clear-history"
            onClick={() => setConfirmClearHist(true)}
          >
            Xóa lịch sử thi thử
          </button>
        ) : null}
      </>
    );
  };

  // Thanh điều hướng chính luôn cố định, không ẩn trong bất kỳ hoàn cảnh nào — kể cả đang
  // làm Thi thử thật có tính giờ — để người học luôn biết đang ở mục nào. navigate() đã tự
  // hỏi xác nhận "Thoát bài? Bài đang làm sẽ không được lưu." trước khi rời nếu đang làm dở,
  // nên bấm nhầm sang mục khác không làm mất bài ngay lập tức.
  const showNavigation = true;
  const dashboard = tab === 'home' && !sk && !run && !vocabLearnOpen && !devilOpen && !syncOpen;
  const grammarVisible = tab === 'knowledge' || (part === 'g' && tab === 'home' && !cfg);
  const navigate = (id: Tab) => {
    if (run && !run.done) setPendingTab(id);
    else {
      if (grammarVisible) patchGrammar({ scroll: window.scrollY });
      if (id === 'knowledge') patchGrammar({ entry: 'knowledge' });
      goTab(id);
    }
  };
  const openDevil = () => {
    if (run && !run.done) setPendingTab('devil');
    else {
      setDevilOpen(true);
      window.scrollTo(0, 0);
    }
  };
  const changeGrammarMode = (mode: 'knowledge' | 'practice') => {
    ++requestId.current;
    setErrMsg(null);
    setTab(mode === 'knowledge' ? 'knowledge' : 'home');
    setPart(mode === 'knowledge' ? null : 'g');
    setSk(mode === 'knowledge' ? null : 'g');
  };

  return (
    <>
      <AppHeader
        focus={!showNavigation}
        exam="Aptis"
        tab={tab}
        onNavigate={showNavigation ? navigate : undefined}
        extraTab={showNavigation ? { label: 'Lộ trình', active: devilOpen, onClick: openDevil } : undefined}
        onOpenSync={() => setSyncOpen(true)}
      />
      <main id="app" data-tab={tab} className={dashboard ? 'dashboard' : undefined}>
        {run && !run.done && errMsg && <p role="alert">{errMsg}</p>}
        {syncOpen ? (
          <>
            <PageHeader title="Đồng bộ thiết bị" onBack={() => setSyncOpen(false)} />
            <SyncPanel
              progress={loadDevilProgress()}
              hist={state.hist}
              onImport={(decoded) => {
                saveDevilProgress(decoded.progress);
                if (decoded.hist) updateState((prev) => ({ ...prev, hist: decoded.hist! }));
                // Đóng luôn Lộ trình nếu đang mở dở để lần mở lại đọc đúng dữ liệu vừa đồng bộ.
                setDevilOpen(false);
              }}
            />
          </>
        ) : devilOpen ? (
          <DevilRoadmap
            initialStepN={devilReturnDay}
            onClose={() => { setDevilOpen(false); setDevilReturnDay(null); window.scrollTo(0, 0); }}
            onOpenLesson={(groupId, clusterId) => {
              setDevilOpen(false);
              setTab('knowledge');
              patchGrammar({ group: groupId, cluster: clusterId, entry: 'knowledge' });
              window.scrollTo(0, 0);
            }}
            onStartTask={(day, skill) => void startDevilTask(day, skill)}
          />
        ) : vocabLearnOpen ? (
          <VocabLearn
            goalHint={
              devilVocabDay != null
                ? `Lộ trình — Bước ${devilVocabDay}: đánh dấu "Đã thuộc" ít nhất ${DEVIL_VOCAB_MIN_NEW} từ/cụm mới trong lượt này để qua bước.`
                : undefined
            }
            onClose={() => {
              setVocabLearnOpen(false);
              const day = devilVocabDay;
              setDevilVocabDay(null);
              if (day == null) {
                goTab('home');
                return;
              }
              try {
                const raw = JSON.parse(localStorage.getItem('aptis_vocab_learn_v1') ?? 'null') as { learned?: unknown } | null;
                const learnedNow = Array.isArray(raw?.learned) ? raw!.learned!.length : 0;
                if (learnedNow - vocabLearnedBeforeRef.current >= DEVIL_VOCAB_MIN_NEW) {
                  let progress = loadDevilProgress();
                  progress = recordDevilTaskResult(progress, day, 'v', true);
                  saveDevilProgress(progress);
                }
              } catch {
                // không ghi nhận được thì để nguyên trạng thái cũ, không chặn người học
              }
              setDevilOpen(true);
              window.scrollTo(0, 0);
            }}
          />
        ) : run ? (
          run.done ? (
            <ResultView
              key={state.hist.indexOf(run.h!)}
              run={run}
              hist={state.hist}
              onOpenHistory={openHistory}
              onGoResults={() => (run.devil ? returnToDevil() : goTab('res'))}
              onUpdateScore={onUpdateScore}
            />
          ) : (
            <Runner
              key={`${run.s}:${run.t0}:${run.nav?.topicN ?? ''}`}
              run={run}
              onUpdate={(next) => {
                saveActiveSession(next);
                setRun(next);
              }}
              hasNextTopic={Boolean(getAdjacentTopic(run.nav, 1))}
              onPreviousTopic={run.nav?.t === 'g' && getAdjacentTopic(run.nav, -1) ? () => finishPractice(run, -1) : undefined}
              onNextSection={handleNextSection}
              onQuit={() => {
                clearActiveSession();
                if (run.mock) {
                  setRun(null);
                  window.scrollTo(0, 0);
                } else if (run.devil) returnToDevil();
                else returnToTopics(run.nav);
              }}
            />
          )
        ) : grammarVisible ? (
          <>
            {tab === 'knowledge' && errMsg && <div className="card"><p role="alert">{errMsg}</p>
              <button type="button" className="btn alt" onClick={() => changeGrammarMode('practice')}>Về danh mục bài tập</button>
            </div>}
            <GrammarTheory exam="Aptis" mode={tab === 'knowledge' ? 'knowledge' : 'practice'}
              position={grammar} onPosition={patchGrammar} onMode={changeGrammarMode} onPractice={openTheoryPractice}
              onBack={() => navigate('home')} practice={{
                topics: part === 'g' ? topics : [], done: state.done, loading, error: errMsg,
                onRetry: () => setRetry((n) => n + 1),
                onSelect: (topic) => {
                  patchGrammar({ scroll: window.scrollY });
                  startTopicSession(topic, undefined, {
                    t: 'g', topicN: topic.n,
                    grammarOrder: clusterTopics(topics, grammar.cluster, grammar.practiceLevel).map((item) => item.n),
                  });
                },
                onMix: (clusterId, level) => {
                  patchGrammar({ scroll: window.scrollY });
                  void openConfig('g', { clusterId, level });
                },
                onMixAll: () => {
                  patchGrammar({ scroll: window.scrollY });
                  void openConfig('g');
                },
              }} />
          </>
        ) : tab === 'home' ? (
          renderHome()
        ) : tab === 'mock' ? (
          renderMock()
        ) : (
          renderResults()
        )}
        {dashboard && <Week />}
      </main>

      <ConfirmDialog
        message={pendingTheoryTopic ? 'Thoát bài đang làm để mở bài luyện ngữ pháp?' : null}
        danger
        onCancel={() => setPendingTheoryTopic(null)}
        onConfirm={() => {
          if (!pendingTheoryTopic) return;
          const topic = pendingTheoryTopic;
          setPendingTheoryTopic(null);
          setErrMsg(null);
          void openTheoryPractice(topic, undefined, setErrMsg);
        }}
      />
      <ConfirmDialog
        message={pendingTab ? 'Thoát bài? Bài đang làm sẽ không được lưu.' : null}
        danger
        onCancel={() => setPendingTab(null)}
        onConfirm={() => {
          if (pendingTab === 'devil') {
            setDevilOpen(true);
            window.scrollTo(0, 0);
          } else if (pendingTab) goTab(pendingTab);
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
      <ConfirmDialog
        message={
          pendingSync
            ? `Đồng bộ ${pendingSync.hist ? 'tiến độ Lộ trình và điểm Thi thử' : 'tiến độ Lộ trình'} từ thiết bị khác (tạo lúc ${new Date(pendingSync.createdAt).toLocaleString('vi-VN')})? Việc này sẽ ghi đè ${pendingSync.hist ? 'dữ liệu tương ứng' : 'tiến độ Lộ trình'} hiện tại trên máy này.`
            : null
        }
        danger
        onCancel={() => setPendingSync(null)}
        onConfirm={() => {
          if (!pendingSync) return;
          saveDevilProgress(pendingSync.progress);
          if (pendingSync.hist) updateState((prev) => ({ ...prev, hist: pendingSync.hist! }));
          setPendingSync(null);
          setDevilOpen(true);
          setDevilReturnDay(null);
        }}
      />
    </>
  );
};
