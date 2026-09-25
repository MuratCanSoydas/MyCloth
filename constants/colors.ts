export const COLORS = {
  primary: "#38C99E",
  warning: "#F59E0B",
  error: "#F87171",

  background: "#FFFFFF",
  surface: "#F7F8FA",
  border: "#E5E7EB",

  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",

  white: "#FFFFFF",
  black: "#000000",
} as const;

export type ColorKey = keyof typeof COLORS;
