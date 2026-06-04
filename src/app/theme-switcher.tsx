"use client";

import { Moon, Monitor, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { getAppliedTheme, isThemeMode, type ThemeMode } from "@/lib/theme";

const STORAGE_KEY = "github-daily-theme";

const options: Array<{
  mode: ThemeMode;
  label: string;
  Icon: typeof Moon;
}> = [
  { mode: "dark", label: "深色模式", Icon: Moon },
  { mode: "system", label: "跟随系统", Icon: Monitor },
  { mode: "light", label: "浅色模式", Icon: Sun }
];

export function ThemeBootScript() {
  const code = `
(() => {
  try {
    const mode = window.localStorage.getItem("${STORAGE_KEY}") || "system";
    if (mode === "light" || mode === "dark") {
      document.documentElement.dataset.theme = mode;
    } else {
      delete document.documentElement.dataset.theme;
    }
  } catch (_) {}
})();
`;

  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

export function ThemeSwitcher() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const storedMode = window.localStorage.getItem(STORAGE_KEY);
    if (isThemeMode(storedMode)) {
      setMode(storedMode);
      applyTheme(storedMode);
    }
  }, []);

  function selectTheme(nextMode: ThemeMode) {
    setMode(nextMode);
    window.localStorage.setItem(STORAGE_KEY, nextMode);
    applyTheme(nextMode);
  }

  return (
    <div className="theme-switcher" role="group" aria-label="切换配色">
      {options.map(({ mode: optionMode, label, Icon }) => (
        <button
          aria-label={label}
          aria-pressed={mode === optionMode}
          className={mode === optionMode ? "theme-button theme-button-active" : "theme-button"}
          key={optionMode}
          onClick={() => selectTheme(optionMode)}
          title={label}
          type="button"
        >
          <Icon aria-hidden="true" size={15} strokeWidth={1.9} />
        </button>
      ))}
    </div>
  );
}

function applyTheme(mode: ThemeMode) {
  const appliedTheme = getAppliedTheme(mode);

  if (appliedTheme) {
    document.documentElement.dataset.theme = appliedTheme;
    return;
  }

  delete document.documentElement.dataset.theme;
}

