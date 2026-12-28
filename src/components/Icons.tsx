import React from 'react';
import type { SkillCode } from '../types';

export const SkillIcon: React.FC<{ k: SkillCode; color?: string }> = ({ k }) => (
  <span className={`art mini-art ${k}`} aria-hidden="true" />
);

export const FONT_STEPS = [14, 16, 18];
const FONT_KEY = 'aptis_fontsize';

export const FONT_LABELS = ['Nhỏ', 'Vừa', 'Lớn'];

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
          {message?.startsWith('Xoá')
            ? 'Xóa lịch sử'
            : message?.startsWith('Thoát')
              ? 'Thoát bài'
              : message?.startsWith('Bỏ qua câu này')
                ? 'Bỏ qua'
                : 'Đồng ý'}
        </button>
        <button type="button" className="btn ghost" onClick={onCancel}>
          {danger && (message?.startsWith('Thoát') || message?.startsWith('Bỏ qua câu này')) ? 'Ở lại' : 'Hủy'}
        </button>
      </div>
    </dialog>
  );
};
