"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

const attribute = "data-finzflow-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute={attribute}
      storageKey="finzflow-theme"
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
    >
      <ThemeSurface>{children}</ThemeSurface>
    </NextThemesProvider>
  );
}

function ThemeSurface({ children }: { children: ReactNode }) {
  const { theme } = useTheme();

  useLayoutEffect(() => {
    // The inline next-themes script handles reloads. Set the marker before
    // paint as well when the router mounts this scope after navigation.
    const root = document.documentElement;
    if (!theme && root.hasAttribute(attribute)) return;
    const resolved =
      theme === "light" || theme === "dark"
        ? theme
        : matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    root.setAttribute(attribute, resolved);
  }, [theme]);

  return (
    <div data-theme-scope="" className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();

  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">Color theme</span>
      <select
        className="rounded-md border border-input bg-card px-2 py-1.5 text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        value={theme ?? "system"}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
