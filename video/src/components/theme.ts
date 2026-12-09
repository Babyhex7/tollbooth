export const THEME = {
  bg: "#F7F9F8",
  surface: "#FFFFFF",
  surfaceMuted: "#EEF3F1",
  ink: "#101816",
  inkSoft: "#1D2C28",
  muted: "#5C6E68",
  border: "#DCE4E0",
  emerald: "#0B5D4B",
  emeraldBright: "#16A085",
  emeraldTint: "rgba(11, 93, 75, 0.09)",
  danger: "#B9382C",
  dangerTint: "rgba(185, 56, 44, 0.10)",
  darkBg: "#101816",
  darkSurface: "#16221F",
  darkBorder: "#253732",
  darkMuted: "#8EA39D",
  fontSans: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

export const SPRING_CRISP = {
  damping: 200,
  stiffness: 180,
  mass: 1,
} as const;

export const TIMELINE = {
  fps: 30,
  totalFrames: 3540, // Exactly 118.0s (01:58)
  s1: { from: 0, duration: 420 }, // 0:00 - 0:14 (14s)
  s2: { from: 420, duration: 750 }, // 0:14 - 0:39 (25s)
  s3: { from: 1170, duration: 660 }, // 0:39 - 1:01 (22s)
  s4: { from: 1830, duration: 720 }, // 1:01 - 1:25 (24s)
  s5: { from: 2550, duration: 630 }, // 1:25 - 1:46 (21s)
  s6: { from: 3180, duration: 360 }, // 1:46 - 1:58 (12s)
} as const;
