import { useState } from "react";

export type Theme = "dark" | "light";

// Kept in step with the script in index.html, which applies the theme before the page first paints.
const STORAGE_KEY = "theme";

// The browser tab / phone status bar colour for each theme (the page's --ink).
const THEME_COLOR: Record<Theme, string> = {
  dark: "#0b0d13",
  light: "#f3f4f8",
};

/** The theme index.html already put on <html>: saved choice, else the system setting. */
const current = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

export const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[theme]);
};

/** Light or dark, remembered in the browser between visits. */
export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(current);
  const choose = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage blocked (e.g. private mode): the choice just isn't remembered
    }
  };
  return [theme, choose] as const;
};
