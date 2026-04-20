import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type AppColor = "auto" | "teal" | "pink" | "blue" | "purple" | "coral" | "khaki" | "orange" | "navy" | "mint" | "charcoal" | "yellow";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  appColor: AppColor;
  setAppColor: (color: AppColor) => void;
  primaryColor: string;
};

const colorMap: Record<AppColor, { primary: string; light: string; dark: string }> = {
  auto: { primary: "#5DBDBD", light: "#7DD4D4", dark: "#4AA3A3" },
  teal: { primary: "#5DBDBD", light: "#7DD4D4", dark: "#4AA3A3" },
  pink: { primary: "#F5A3B5", light: "#F8BDC9", dark: "#E08A9C" },
  blue: { primary: "#87CEEB", light: "#A8DCF0", dark: "#6BB8D9" },
  purple: { primary: "#B19CD9", light: "#C7B5E3", dark: "#9A82C9" },
  coral: { primary: "#FF7F7F", light: "#FFA5A5", dark: "#E66767" },
  khaki: { primary: "#8B9A6B", light: "#A8B78C", dark: "#6E7A54" },
  orange: { primary: "#FFA54F", light: "#FFBE7A", dark: "#E68A3C" },
  navy: { primary: "#5B7AA2", light: "#7A96B8", dark: "#466285" },
  mint: { primary: "#98D7C2", light: "#B5E4D4", dark: "#7BC4AD" },
  charcoal: { primary: "#4A4A4A", light: "#6B6B6B", dark: "#333333" },
  yellow: { primary: "#F5B800", light: "#FFCC33", dark: "#D4A000" }
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme") as Theme;
      if (stored) return stored;
      return "light";
    }
    return "light";
  });

  const [appColor, setAppColorState] = useState<AppColor>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("appColor") as AppColor;
      if (stored && stored in colorMap) return stored;
      return "teal";
    }
    return "teal";
  });

  const [autoColor, setAutoColor] = useState<AppColor>(() => {
    const colorIds = (Object.keys(colorMap) as AppColor[]).filter((c) => c !== "auto");
    return colorIds[Math.floor(Math.random() * colorIds.length)];
  });

  const getResolvedTheme = (): "light" | "dark" => {
    if (theme === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return theme;
  };

  useEffect(() => {
    const root = document.documentElement;
    const resolvedTheme = getResolvedTheme();
    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    const colorSet = appColor === "auto" ? colorMap[autoColor] : colorMap[appColor];
    root.style.setProperty("--primary-color", colorSet.primary);
    localStorage.setItem("appColor", appColor);
  }, [appColor, autoColor]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "light" ? "dark" : prev === "dark" ? "light" : "light"));
  };

  const setAppColor = (color: AppColor) => {
    setAppColorState(color);
  };

  const primaryColor = appColor === "auto"
    ? colorMap[autoColor].primary
    : colorMap[appColor].primary;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, appColor, setAppColor, primaryColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
