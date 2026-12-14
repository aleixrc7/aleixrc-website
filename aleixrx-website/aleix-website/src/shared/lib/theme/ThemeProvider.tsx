"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { defaultTheme, isTheme, themeStorageKey, type Theme } from "./theme";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Theme {
  const current = document.documentElement.dataset.bsTheme;
  return isTheme(current) ? current : defaultTheme;
}

function getServerSnapshot(): Theme {
  return defaultTheme;
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.bsTheme = next;
  window.localStorage.setItem(themeStorageKey, next);
  listeners.forEach((listener) => listener());
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    applyTheme(getSnapshot() === "dark" ? "light" : "dark");
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
