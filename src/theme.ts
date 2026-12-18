const THEME_KEY = 'aptis_theme_v1';

// Đồng bộ với đoạn script inline trong index.html (chạy trước khi React render để tránh
// nháy sáng->tối): class "dark" trên <html> quyết định toàn bộ biến màu tối trong styles.css.
export function isDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

export function toggleTheme(): boolean {
  const next = !isDark();
  document.documentElement.classList.toggle('dark', next);
  try {
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  } catch {
    // ignore quota errors
  }
  return next;
}
