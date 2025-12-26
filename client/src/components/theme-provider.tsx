import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type AppColor = "auto" | "turquoise" | "pink" | "lightblue" | "lavender" | "coral" | "khaki" | "orange" | "navy" | "mint" | "darkgray";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  appColor: AppColor;
  setAppColor: (color: AppColor) => void;
  primaryColor: string;
};

const colorMap: Record<AppColor, string> = {
  auto: "#5DBDBD",
  turquoise: "#5DBDBD",
  pink: "#E91E8C",
  lightblue: "#64B5F6",
  lavender: "#9575CD",
  coral: "#FF7043",
  khaki: "#8D6E63",
  orange: "#FF9800",
  navy: "#3F51B5",
  mint: "#26A69A",
  darkgray: "#607D8B"
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme") as Theme;
      if (stored) return stored;
      return "system";
    }
    return "light";
  });

  const [appColor, setAppColorState] = useState<AppColor>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("appColor") as AppColor;
      if (stored) return stored;
      return "turquoise";
    }
    return "turquoise";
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
    const color = appColor === "auto" 
      ? Object.values(colorMap)[Math.floor(Math.random() * (Object.keys(colorMap).length - 1)) + 1]
      : colorMap[appColor];
    root.style.setProperty("--primary-color", color);
    localStorage.setItem("appColor", appColor);
  }, [appColor]);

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
    ? colorMap.turquoise 
    : colorMap[appColor];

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
