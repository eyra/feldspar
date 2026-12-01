import { useState } from "react";

// Dev-only switch for Prism's light and dark mode. App.tsx renders it behind import.meta.env.DEV,
// so production builds leave it out. "System" removes data-theme and follows prefers-color-scheme.
type Theme = "light" | "system" | "dark";
const themes: Theme[] = ["light", "system", "dark"];
const storageKey = "feldspar-dev-theme";

function apply(theme: Theme) {
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

function stored(): Theme {
  try {
    const value = localStorage.getItem(storageKey);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage blocked: fall back to the system setting.
  }
  return "system";
}

export function ThemeToggle() {
  // Applied here, not at import, so the module has no side effects and production drops it.
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = stored();
    apply(initial);
    return initial;
  });

  const choose = (next: Theme) => {
    apply(next);
    setTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Storage blocked: the choice lasts until reload.
    }
  };

  // Inline styles: Feldspar's stylesheet only generates classes used in Feldspar's own source.
  return (
    <div
      role="group"
      aria-label="Theme (dev only)"
      style={{
        position: "fixed",
        right: 12,
        bottom: 12,
        zIndex: 1000,
        display: "flex",
        gap: 2,
        padding: 2,
        borderRadius: 8,
        font: "12px sans-serif",
        background: "rgb(var(--prism-surface-container-high))",
        boxShadow: "0 2px 8px rgb(var(--prism-shadow) / 0.25)",
      }}
    >
      {themes.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={theme === option}
          onClick={() => choose(option)}
          style={{
            padding: "4px 10px",
            border: 0,
            borderRadius: 6,
            cursor: "pointer",
            textTransform: "capitalize",
            color: theme === option ? "rgb(var(--prism-on-accent))" : "rgb(var(--prism-on-surface))",
            background: theme === option ? "rgb(var(--prism-primary))" : "transparent",
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
