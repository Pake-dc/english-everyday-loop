// Lưu ngày có hoạt động trên thiết bị, không lưu nội dung câu trả lời.
const key = 'ee_active_days_v1';
export const dayId = (d: Date) => d.toLocaleDateString('sv-SE');
export function activeDays(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}
let latest = '';
export function study() {
  const today = dayId(new Date());
  if (latest === today) return;
  latest = today;
  const days = activeDays();
  if (days.includes(today)) return;
  try {
    localStorage.setItem(key, JSON.stringify(days.concat(today).slice(-14)));
    window.dispatchEvent(new Event('ee-study'));
  } catch { /* Các bài tập vẫn dùng được nếu không thể lưu. */ }
}
