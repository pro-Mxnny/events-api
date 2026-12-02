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
  { id: "canvas", name: "Canvas", inspiration: "Luma-inspired", description: "A calm, editorial space with violet accents and warm neutral surfaces.", swatches: ["#F7F5F0", "#242329", "#6554C0", "#C7BDF4"] },
  { id: "pulse", name: "Pulse", inspiration: "Eventbrite-inspired", description: "Warm ivory, charcoal and lively coral for events with momentum.", swatches: ["#FFF7F0", "#28221F", "#D94F32", "#F28A65"] },
  { id: "social", name: "Social", inspiration: "Partiful-inspired", description: "Blush, plum and berry tones made for expressive gatherings.", swatches: ["#FFF5F8", "#30202D", "#A52F68", "#E98AB4"] },
  { id: "gather", name: "Gather", inspiration: "Splash-inspired", description: "Cool whites, deep navy and clear teal for polished events.", swatches: ["#F2F7F8", "#172B39", "#167B83", "#75BFC0"] },
  { id: "afterhours", name: "Afterhours", inspiration: "Experiential-agency inspired", description: "A cinematic dark palette with soft rose and warm contrast.", swatches: ["#14131A", "#F6F1F4", "#E58DB5", "#332532"] }
];

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "la-plaza-theme";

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
