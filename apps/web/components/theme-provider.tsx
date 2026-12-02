"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type ThemeName = "canvas" | "pulse" | "social" | "gather" | "afterhours";

export const themes: {
  id: ThemeName;
  name: string;
  inspiration: string;
  description: string;
  swatches: string[];
}[] = [
  { id: "canvas", name: "Canvas", inspiration: "Luma-inspired", description: "Quiet, considered and easy to spend time in.", swatches: ["#F5F5F2", "#191B24", "#4F46B5", "#B9B6FF"] },
  { id: "pulse", name: "Pulse", inspiration: "Eventbrite-inspired", description: "Warm, optimistic and full of momentum.", swatches: ["#FFF8F2", "#241A16", "#B9381B", "#EF6A4C"] },
  { id: "social", name: "Social", inspiration: "Partiful-inspired", description: "Expressive colour for people-first experiences.", swatches: ["#FFF6FA", "#26172B", "#9C245E", "#FF8AB3"] },
  { id: "gather", name: "Gather", inspiration: "Splash-inspired", description: "Clear, composed and ready for professional events.", swatches: ["#F2F7FA", "#152332", "#155E75", "#2D84B7"] },
  { id: "afterhours", name: "Afterhours", inspiration: "Experiential-agency inspired", description: "A cinematic dark palette with a softer edge.", swatches: ["#101019", "#F7F4FC", "#F090BE", "#261322"] }
];

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "events-platform-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>("canvas");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const validTheme: ThemeName = themes.some((item) => item.id === saved)
      ? (saved as ThemeName)
      : "canvas";
    setThemeState(validTheme);
    document.documentElement.dataset.theme = validTheme;
  }, []);

  const setTheme = (nextTheme: ThemeName) => {
    setThemeState(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
  };

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
