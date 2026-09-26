import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

// Mirrors --color-surface-primary's two values (src/tokens/tokens.json) —
// keep in sync if that token ever changes. Duplicated as a literal rather
// than read from CSS since <meta name="theme-color"> needs a plain hex
// string, not a var() the browser chrome can't resolve.
const SURFACE_PRIMARY: Record<Theme, string> = { light: "#F2F2F6", dark: "#161617" };

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Light mode's toggle is temporarily removed from the UI, so always start
  // dark — ignoring any "light" a visitor's browser may still have stored,
  // which would otherwise leave them stuck there with no way back.
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    // index.html's static meta tags only track OS-level prefers-color-scheme,
    // which can disagree with this in-app toggle and leave the iOS status
    // bar on the wrong color.
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SURFACE_PRIMARY[theme]);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
