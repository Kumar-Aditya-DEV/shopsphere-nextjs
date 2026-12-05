"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";

type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "shopsphere-theme";
const THEME_CHANGE_EVENT = "shopsphere-theme-change";

function readCurrentTheme(): ThemeMode {
  if (typeof document === "undefined") {
    return "light";
  }
  const hasDarkClass = document.documentElement.classList.contains("dark");
  return hasDarkClass ? "dark" : "light";
}

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const isHydrated = useHydrated();
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    function syncThemeFromDocument() {
      setTheme(readCurrentTheme());
    }

    const timer = setTimeout(syncThemeFromDocument, 0);
    window.addEventListener(THEME_CHANGE_EVENT, syncThemeFromDocument);
    window.addEventListener("storage", syncThemeFromDocument);

    return () => {
      clearTimeout(timer);
      window.removeEventListener(THEME_CHANGE_EVENT, syncThemeFromDocument);
      window.removeEventListener("storage", syncThemeFromDocument);
    };
  }, []);

  function handleToggleTheme() {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors if localStorage is blocked
    }

    setTheme(nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  if (!isHydrated) {
    return (
      <div
        aria-hidden="true"
        className="h-10 w-10 rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {isDark ? (
        <Sun className="h-5 w-5 text-amber-400" />
      ) : (
        <Moon className="h-5 w-5 text-slate-700" />
      )}
      {showLabel && (
        <span className="text-sm font-semibold">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      )}
    </button>
  );
}
