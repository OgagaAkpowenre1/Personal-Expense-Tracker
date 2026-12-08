export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'default' | 'forest' | 'sunset';

export function applyTheme(mode: ThemeMode, palette: ThemePalette) {
  document.documentElement.dataset.mode = mode;
  document.documentElement.dataset.palette = palette;
  localStorage.setItem('theme-mode', mode);
  localStorage.setItem('theme-palette', palette);
}

export function initTheme() {
  const mode = (localStorage.getItem('theme-mode') as ThemeMode) || 'dark';
  const palette = (localStorage.getItem('theme-palette') as ThemePalette) || 'forest';
  applyTheme(mode, palette);
}