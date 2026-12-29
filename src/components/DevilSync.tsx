import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { buildSyncUrl, decodeSyncCode, encodeSyncCode, type DecodedSync } from '../sync';
import type { DevilProgress } from '../devil';
import type { HistoryEntry } from '../types';

function makeQrSvg(text: string): string | null {
  try {
    const qr = qrcode(0, 'L');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch {
    // Mã quá dài để vừa 1 QR (tiến độ/lịch sử đã khá nhiều) — vẫn dùng được bằng cách copy/dán mã.
    return null;
  }
}

export const SyncPanel: React.FC<{
  progress: DevilProgress;
  hist: HistoryEntry[];
  onImport: (decoded: DecodedSync) => void;
}> = ({ progress, hist, onImport }) => {
  const code = useMemo(() => encodeSyncCode(progress, hist), [progress, hist]);
  const url = useMemo(() => buildSyncUrl(code), [code]);
  const qrSvg = useMemo(() => makeQrSvg(url), [url]);
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setImportMsg('Không copy được — hãy tự chọn và sao chép đoạn mã bên trên.');
    }
  };

  const doImport = () => {
    const raw = importText.includes('sync=') ? (importText.split('sync=')[1] ?? '').split('&')[0] : importText;
    const decoded = decodeSyncCode(decodeURIComponent(raw));
    if (!decoded) {
      setImportMsg('Mã không hợp lệ — hãy dán đúng mã hoặc link đã sao chép từ máy kia.');
      return;
    }
    const when = new Date(decoded.createdAt).toLocaleString('vi-VN');
    onImport(decoded);
    setImportMsg(
      decoded.hist
        ? `Đã đồng bộ Lộ trình và điểm Thi thử tạo lúc ${when}.`
        : `Đã đồng bộ Lộ trình tạo lúc ${when} (mã này chưa mang theo điểm Thi thử).`
    );
  };

  return (
    <div className="card col devil-sync-panel">
      <b className="m">Lấy mã từ máy này</b>
      <p className="m">
        Mở link này (hoặc quét mã QR) trên thiết bị kia để kéo đúng tiến độ Lộ trình và điểm Thi thử hiện tại về máy
        đó — sẽ ghi đè dữ liệu tương ứng trên thiết bị kia.
      </p>
      {qrSvg ? (
        <div className="devil-sync-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
      ) : (
        <p className="m">Dữ liệu đã khá nhiều nên mã quá dài để làm QR — hãy dùng cách sao chép mã bên dưới.</p>
      )}
      <textarea className="devil-sync-code" readOnly value={url} rows={3} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn" onClick={() => void copy()}>
        {copied ? '✓ Đã sao chép' : 'Sao chép link'}
      </button>

      <b className="m" style={{ marginTop: '.75rem' }}>
        Nhập mã từ máy khác
      </b>
      <p className="m">Dán link hoặc mã đã sao chép từ thiết bị kia vào đây.</p>
      <textarea
        className="devil-sync-code"
        value={importText}
        onChange={(e) => setImportText(e.target.value)}
        rows={3}
        placeholder="Dán mã hoặc link ở đây…"
      />
      <button type="button" className="btn alt" onClick={doImport} disabled={!importText.trim()}>
        Dùng mã này
      </button>
      {importMsg && <p className="m">{importMsg}</p>}
    </div>
  );
};
