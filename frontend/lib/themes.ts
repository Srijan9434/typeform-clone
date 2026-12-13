// Colour themes for a form. The chosen key is saved in form.theme.name.
import type { CSSProperties } from "react";

export const THEMES: Record<string, { label: string; accent: string; onAccent: string; bg: string; text: string }> = {
  classic: { label: "Classic blue", accent: "#0445af", onAccent: "#ffffff", bg: "#ffffff", text: "#262627" },
  plum: { label: "Plum", accent: "#3c323e", onAccent: "#ffffff", bg: "#ffffff", text: "#262627" },
  forest: { label: "Forest", accent: "#177767", onAccent: "#ffffff", bg: "#f4fbf8", text: "#12312b" },
  sunset: { label: "Sunset", accent: "#c2410c", onAccent: "#ffffff", bg: "#fff7ed", text: "#431407" },
  midnight: { label: "Midnight", accent: "#8ab4ff", onAccent: "#111827", bg: "#111827", text: "#f9fafb" },
};

/** CSS variables that the form's styles read. */
export function themeStyle(theme: Record<string, string>): CSSProperties {
  const { accent, onAccent, bg, text } = THEMES[theme.name] ?? THEMES.classic;
  return { "--accent": accent, "--on-accent": onAccent, "--bg": bg, "--fg": text } as CSSProperties;
}
