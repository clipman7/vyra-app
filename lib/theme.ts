/**
 * Vyra design tokens.
 *
 * Identity: "aura" — a warm-cool gradient (violet -> coral) used sparingly
 * as the one signature accent (wordmark, primary actions, the active-story
 * ring around an avatar). Everything else stays quiet and disciplined so
 * the aura reads as intentional rather than decorative noise.
 */
import { TextStyle } from "react-native";

export const colors = {
  ink: "#111827", // darker text on light surface
  inkElevated: "#1F2937",
  paper: "#F7F5FD", // soft off-white with a violet tint
  paperElevated: "#FFFFFF",
  auraVioletP: "#6D5DF6",
  auraCoral: "#FF6F5E",
  auraMint: "#2FE6B8", // online / success
  slate: "#5F6370", // secondary text
  slateSoft: "#8F92A1",
  border: "rgba(109, 93, 246, 0.16)",
  borderDark: "rgba(255, 255, 255, 0.10)",
  danger: "#E5484D",
} as const;

export const gradients = {
  aura: [colors.auraVioletP, colors.auraCoral] as const,
};

type Weight = TextStyle["fontWeight"];

const w = (weight: Weight) => weight;

export const typography = {
  display: { fontSize: 32, fontWeight: w("800"), letterSpacing: -0.75 },
  h1: { fontSize: 24, fontWeight: w("700"), letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: w("700"), letterSpacing: -0.2 },
  body: { fontSize: 16, fontWeight: w("400"), letterSpacing: 0 },
  bodyMedium: { fontSize: 15, fontWeight: w("600"), letterSpacing: 0 },
  caption: { fontSize: 13, fontWeight: w("400"), letterSpacing: 0.2 },
  small: { fontSize: 11, fontWeight: w("600"), letterSpacing: 0.3 },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radii = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 };

export type ThemeMode = "light" | "dark";

export function themeFor(mode: ThemeMode) {
  const isDark = mode === "dark";
  return {
    mode,
    background: isDark ? colors.ink : colors.paper,
    surface: isDark ? colors.inkElevated : colors.paperElevated,
    text: isDark ? "#F4F2FA" : "#1A1526",
    textSecondary: colors.slate,
    border: isDark ? colors.borderDark : colors.border,
    tint: colors.auraVioletP,
  };
}
