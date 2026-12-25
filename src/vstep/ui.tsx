import React, { useEffect, useRef, useState } from 'react';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  return (
    <>
      <button type="button" className="btn alt" onClick={async () => {
        try { await navigator.clipboard.writeText(text); setState('ok'); } catch { setState('fail'); }
        window.setTimeout(() => setState((s) => (s === 'ok' ? 'idle' : s)), 2500);
      }}>
        {state === 'ok' ? 'Đã sao chép ✓' : label}
      </button>
      {state === 'fail' && <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} aria-label="Nội dung để tự sao chép" />}
    </>
  );
}

export function Reveal({ label, children }: { label: string; children: React.ReactNode }) {
  // Chỉ dựng nội dung khi mở: tránh tải hàng loạt audio và để bản ghi âm kịp lưu xong.
  const [opened, setOpened] = useState(false);
  return (
    <details className="reveal" onToggle={(e) => { if (e.currentTarget.open) setOpened(true); }}>
      <summary>{label}</summary>
      {opened && <div>{children}</div>}
    </details>
  );
}

export const Paragraphs = ({ text }: { text: string }) => (
  <>{text.split('\n\n').map((p, i) => <p key={i} className="para">{p}</p>)}</>
);

export function Confirm({ message, onOk, onCancel }: { message: string | null; onOk: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (message && !d.open) d.showModal();
    if (!message && d.open) d.close();
  }, [message]);
  return (
    <dialog ref={ref} className="confirm" onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <p>{message}</p>
      <div className="row">
        <button type="button" className="btn ghost" onClick={onCancel}>Huỷ</button>
        <button type="button" className="btn" onClick={onOk}>Đồng ý</button>
      </div>
    </dialog>
  );
}

export const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
