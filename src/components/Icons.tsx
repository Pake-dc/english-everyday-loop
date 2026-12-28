import React from 'react';
import type { SkillCode } from '../types';

const ICON_PATHS: Record<SkillCode, string> = {
  r: 'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zm0 0v14',
  l: 'M4 17v-5a8 8 0 0116 0v5M4 14h3v6H4zM17 14h3v6h-3z',
  w: 'M4 6h12M4 11h8M4 16h5M13 19l1-4 5-5 3 3-5 5z',
  s: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
  g: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  v: 'M4 4h8v16l-4-2-4 2V4zM12 4h8v16l-4-2-4 2V4z',
};

const shade = (hex: string, factor: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
};

export const SkillIcon: React.FC<{ k: SkillCode; color: string }> = ({ k, color }) => (
  <span
    className="ico"
    style={{ background: `linear-gradient(145deg, ${shade(color, 1.18)}, ${shade(color, 0.72)})` }}
  >
    <svg viewBox="0 0 24 24">
      <path d={ICON_PATHS[k]} />
    </svg>
  </span>
);

export const FONT_STEPS = [14, 16, 18, 20];
const FONT_KEY = 'aptis_fontsize';

export const FONT_LABELS = ['Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'];

/** Cỡ chữ đang chọn (index trong FONT_STEPS), áp dụng và lưu lại mỗi khi đổi. */
export function useFontSizeIndex() {
  const [idx, setIdx] = React.useState(() => {
    let saved: number;
    try { saved = Number(localStorage.getItem(FONT_KEY)); } catch { return 1; }
    const found = FONT_STEPS.indexOf(saved);
    return found >= 0 ? found : 1;
  });

  React.useEffect(() => {
    const px = FONT_STEPS[idx];
    document.documentElement.style.fontSize = `${px}px`;
    try { localStorage.setItem(FONT_KEY, String(px)); } catch { /* Không có quyền lưu. */ }
  }, [idx]);

  return [idx, setIdx] as const;
}

export const SunIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
    <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 2.5v2.6M12 18.9v2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12h2.6M18.9 12h2.6M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const MoonIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
    <path d="M20 14.6A8.6 8.6 0 1 1 9.4 4a7.1 7.1 0 0 0 10.6 10.6z" fill="currentColor" />
  </svg>
);

export const ConfirmDialog: React.FC<{
  message: string | null;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ message, danger, onConfirm, onCancel }) => {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    if (message) dialog.current?.showModal();
    else dialog.current?.close();
  }, [message]);
  return (
    <dialog className="confirm" ref={dialog} aria-labelledby={id} onCancel={onCancel}>
      <div className="card">
        <p id={id}>
          <b>{message}</b>
        </p>
        <br />
        <button type="button" className={`btn ${danger ? 'danger' : ''}`} onClick={onConfirm}>
          {message?.startsWith('Xoá') ? 'Xóa lịch sử' : message?.startsWith('Thoát') ? 'Thoát bài' : 'Đồng ý'}
        </button>
        <button type="button" className="btn ghost" onClick={onCancel}>
          {danger && message?.startsWith('Thoát') ? 'Ở lại' : 'Hủy'}
        </button>
      </div>
    </dialog>
  );
};
