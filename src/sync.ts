// Đồng bộ dữ liệu giữa các thiết bị (điện thoại/iPad/laptop) KHÔNG cần đăng nhập hay máy
// chủ ngoài: thiết bị A tạo ra 1 đoạn mã (và mã QR tương ứng) chứa tiến độ Lộ trình VÀ
// điểm Thi thử hiện tại, thiết bị B dán mã đó (hoặc quét QR mở đúng link) để ghi đè dữ
// liệu của nó. Hoàn toàn thủ công — không tự động đẩy/kéo liên tục — nên không có rủi ro
// máy chủ thứ ba đọc được dữ liệu học tập của người dùng.
import { DEVIL_TRACKS, type DevilProgress, type DevilTrackLen } from './devil';
import type { HistoryEntry } from './types';

const SYNC_VERSION = 2;

// Chỉ mang theo tối đa ngần này lượt Thi thử gần nhất — đủ dùng, tránh mã phình to vô hạn
// theo thời gian (mỗi lượt Thi thử "full" có thể vài chục câu kèm đáp án đã chọn).
const MAX_HIST = 20;

interface SyncPayload {
  v: number;
  /** Thời điểm tạo mã (ms) — hiện ra khi nhập mã để người dùng biết mã mới hay cũ. */
  t: number;
  trackDays: DevilTrackLen | null;
  lessonsRead: Record<string, true>;
  /** Bỏ seenIds (chống trùng câu) khi đồng bộ — không quan trọng bằng tiến độ đạt/chưa
   * đạt, và giữ mã đủ ngắn để còn vừa 1 mã QR. */
  tasks: Record<string, { pass: boolean; attempts: number; lastScorePct?: number }>;
  /** Điểm/lịch sử Thi thử gần nhất (xem MAX_HIST) — không có ở mã tạo từ bản cũ (v1). */
  hist?: HistoryEntry[];
}

function toBase64Url(s: string): string {
  const b64 = btoa(unescape(encodeURIComponent(s)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  return decodeURIComponent(escape(atob(b64)));
}

export function encodeSyncCode(progress: DevilProgress, hist: HistoryEntry[]): string {
  const tasks: SyncPayload['tasks'] = {};
  for (const [k, v] of Object.entries(progress.tasks)) {
    tasks[k] = { pass: v.pass, attempts: v.attempts, lastScorePct: v.lastScorePct };
  }
  const payload: SyncPayload = {
    v: SYNC_VERSION,
    t: Date.now(),
    trackDays: progress.trackDays,
    lessonsRead: progress.lessonsRead,
    tasks,
    hist: hist.slice(0, MAX_HIST),
  };
  return toBase64Url(JSON.stringify(payload));
}

export interface DecodedSync {
  createdAt: number;
  trackDays: DevilTrackLen | null;
  progress: DevilProgress;
  /** null nếu mã này tạo từ bản cũ chưa có đồng bộ điểm Thi thử — khi đó không đụng gì
   * đến lịch sử Thi thử hiện có trên máy đang nhập mã. */
  hist: HistoryEntry[] | null;
}

export function decodeSyncCode(code: string): DecodedSync | null {
  try {
    const raw = JSON.parse(fromBase64Url(code.trim())) as Partial<SyncPayload> | null;
    if (!raw || typeof raw !== 'object' || !raw.lessonsRead || !raw.tasks) return null;
    const trackDays = DEVIL_TRACKS.includes(raw.trackDays as DevilTrackLen) ? (raw.trackDays as DevilTrackLen) : null;
    const tasks: DevilProgress['tasks'] = {};
    for (const [k, v] of Object.entries(raw.tasks)) {
      if (v && typeof v === 'object') tasks[k] = { pass: Boolean(v.pass), attempts: Number(v.attempts) || 0, lastScorePct: v.lastScorePct };
    }
    return {
      createdAt: typeof raw.t === 'number' ? raw.t : Date.now(),
      trackDays,
      progress: { lessonsRead: raw.lessonsRead as Record<string, true>, tasks, trackDays },
      hist: Array.isArray(raw.hist) ? (raw.hist as HistoryEntry[]) : null,
    };
  } catch {
    return null;
  }
}

export function buildSyncUrl(code: string): string {
  const base = `${location.origin}${location.pathname}`;
  return `${base}?sync=${code}`;
}
