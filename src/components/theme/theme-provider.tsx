/**
 * @fileoverview Theme provider with system preference detection.
 * Manages light/dark/system theme state, persists to localStorage,
 * and toggles the `.dark` class on the document root.
 *
 * @module components/theme/theme-provider
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/** Available theme options */
export type Theme = "light" | "dark" | "system";

/** Resolved theme after evaluating system preference */
type ResolvedTheme = "light" | "dark";

/** localStorage key for persisting theme preference */
const STORAGE_KEY = "theme-preference";

/**
 * Theme context value provided to consumers.
 */
interface ThemeContextValue {
  /** Current theme setting (may be 'system') */
  theme: Theme;
  /** Actual applied theme after resolving system preference */
  resolvedTheme: ResolvedTheme;
  /** Update the theme preference */
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * Props for the ThemeProvider component.
 */
interface ThemeProviderProps {
  /** Child components that need theme access */
  children: React.ReactNode;
}

/**
 * Resolves the system color scheme preference.
 *
 * @returns {ResolvedTheme} 'dark' if system prefers dark, 'light' otherwise
 */
function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Applies the resolved theme by toggling the `.dark` class on `<html>`.
 *
 * @param {ResolvedTheme} resolved - The theme to apply
 */
function applyTheme(resolved: ResolvedTheme) {
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

/**
 * Theme provider component.
 * Wraps the application with theme context, handling system preference
 * detection, localStorage persistence, and `.dark` class management.
 *
 * @param {ThemeProviderProps} props - Component props
 * @returns {JSX.Element} Theme context provider wrapping children
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    return (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system";
  });
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => {
    if (typeof window === "undefined") return "light";
    const stored = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system";
    return stored === "system" ? getSystemTheme() : stored;
  });

  // Apply theme to DOM on mount and when resolved theme changes
  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  // Listen for system preference changes when theme is 'system'
  useEffect(() => {
    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      const resolved = e.matches ? "dark" : "light";
      setResolvedTheme(resolved);
      applyTheme(resolved);
    };

    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);

    const resolved = newTheme === "system" ? getSystemTheme() : newTheme;
    setResolvedTheme(resolved);
    applyTheme(resolved);
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Hook to access the current theme context.
 * Must be used within a ThemeProvider.
 *
 * @returns {ThemeContextValue} Current theme state and setter
 * @throws {Error} If used outside of ThemeProvider
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
