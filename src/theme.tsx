import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";

const ThemeContext = createContext({ light: false, toggle: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [light, setLight] = useState(
    () => document.documentElement.dataset.theme === "light"
  );

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = light ? "light" : "dark";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--color-bg").trim();
  }, [light]);

  function toggle() {
    setLight(!light);
    try {
      localStorage.setItem("portfolio-theme", light ? "dark" : "light");
    } catch {
      // Switching still works when the browser blocks storage.
    }
  }

  return <ThemeContext.Provider value={{ light, toggle }}>{children}</ThemeContext.Provider>;
}
