export const THEME_MODES = ["dark", "system", "light"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

export function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return THEME_MODES.includes(value as ThemeMode);
}

export function getAppliedTheme(mode: ThemeMode): "dark" | "light" | null {
  return mode === "system" ? null : mode;
}

