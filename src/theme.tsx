import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** Ink and surfaces copied from the Grok page tokens the canvas was designed against. */
export interface Theme {
  kind: "light" | "dark";
  bg: { base: string; subtle: string; elevated: string };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    onPrimary: string;
    accent: string;
    warning: string;
  };
  fill: { primary: string; secondary: string; accentSubtle: string };
  border: { default: string; strong: string; focus: string };
  font: { family: string; mono: string };
}

const font = {
  family: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif',
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

const light: Theme = {
  kind: "light",
  bg: { base: "#fcfcfc", subtle: "#f7f7f7", elevated: "#fcfcfc" },
  text: {
    primary: "#141414",
    secondary: "#14141499",
    tertiary: "#14141466",
    onPrimary: "#fcfcfc",
    accent: "#0c64c1",
    warning: "#c27400",
  },
  fill: { primary: "#070707", secondary: "#77777717", accentSubtle: "#1084fe17" },
  border: { default: "#14141426", strong: "#1414144d", focus: "#14141466" },
  font,
};

const dark: Theme = {
  kind: "dark",
  bg: { base: "#070707", subtle: "#111111", elevated: "#181818" },
  text: {
    primary: "#fcfcfc",
    secondary: "#fcfcfc99",
    tertiary: "#fcfcfc66",
    onPrimary: "#141414",
    accent: "#459ffe",
    warning: "#ffaf38",
  },
  fill: { primary: "#fafafa", secondary: "#7777772c", accentSubtle: "#1084fe2c" },
  border: { default: "#fcfcfc26", strong: "#fcfcfc4d", focus: "#fcfcfc66" },
  font,
};

const ThemeContext = createContext<Theme>(light);

function systemKind(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<"light" | "dark">(systemKind);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setKind(mq.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const theme = useMemo(() => (kind === "dark" ? dark : light), [kind]);
  useEffect(() => {
    document.documentElement.style.colorScheme = kind;
    document.documentElement.style.background = theme.bg.base;
    document.body.style.background = theme.bg.base;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.bg.base);
  }, [kind, theme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useGrokTheme(): Theme {
  return useContext(ThemeContext);
}
