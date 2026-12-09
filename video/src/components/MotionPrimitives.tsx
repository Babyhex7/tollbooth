import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING_CRISP, THEME } from "./theme";

export const SceneFade: React.FC<{
  durationInFrames: number;
  fadeIn?: number;
  fadeOut?: number;
  children: React.ReactNode;
}> = ({ durationInFrames, fadeIn = 8, fadeOut = 8, children }) => {
  const frame = useCurrentFrame();
  const inOpacity = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const outOpacity =
    fadeOut > 0
      ? interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  return <div style={{ width: "100%", height: "100%", opacity: Math.min(inOpacity, outOpacity) }}>{children}</div>;
};

export const AnimatedHeadline: React.FC<{
  text: string;
  delay?: number;
  size?: number;
  color?: string;
  align?: "left" | "center";
  maxWidth?: number;
}> = ({ text, delay = 0, size = 56, color = THEME.ink, align = "left", maxWidth = 1200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: SPRING_CRISP });
  const y = interpolate(p, [0, 1], [22, 0]);
  const opacity = interpolate(frame, [delay, delay + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ overflow: "hidden", maxWidth }}>
      <h1
        style={{
          margin: 0,
          fontFamily: THEME.fontSans,
          fontSize: size,
          fontWeight: 700,
          letterSpacing: "-0.035em",
          lineHeight: 1.08,
          color,
          textAlign: align,
          transform: `translateY(${y}px)`,
          opacity,
        }}
      >
        {text}
      </h1>
    </div>
  );
};

export const MetricCard: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  sublabel: string;
  delay: number;
  dark?: boolean;
}> = ({ value, prefix = "", suffix = "", decimals = 0, label, sublabel, delay, dark = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: Math.max(0, frame - delay), fps, config: SPRING_CRISP });
  const countProgress = interpolate(frame, [delay + 4, delay + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - countProgress, 3);
  const current = value * eased;
  const formatted =
    decimals > 0
      ? current.toFixed(decimals)
      : Math.round(current).toLocaleString("en-US");

  return (
    <div
      style={{
        background: dark ? THEME.darkSurface : THEME.surface,
        border: `1px solid ${dark ? THEME.darkBorder : THEME.border}`,
        borderRadius: 12,
        padding: "26px 28px",
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 48,
          fontWeight: 700,
          color: dark ? "#FFFFFF" : THEME.ink,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
        }}
      >
        {prefix}
        {formatted}
        <span style={{ color: THEME.emeraldBright }}>{suffix}</span>
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: THEME.fontSans,
          fontSize: 19,
          fontWeight: 600,
          color: dark ? "#E6EFEA" : THEME.ink,
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontFamily: THEME.fontMono,
          fontSize: 13,
          color: dark ? THEME.darkMuted : THEME.muted,
        }}
      >
        {sublabel}
      </div>
    </div>
  );
};

export const BrowserFrame: React.FC<{
  url: string;
  badge?: string;
  children: React.ReactNode;
}> = ({ url, badge, children }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        borderRadius: 12,
        overflow: "hidden",
        border: `1px solid ${THEME.border}`,
        background: THEME.surface,
        boxShadow: "0 20px 56px -18px rgba(16, 24, 22, 0.16)",
      }}
    >
      <div
        style={{
          height: 40,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          background: "#F1F5F3",
          borderBottom: `1px solid ${THEME.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div style={{ width: 8, height: 8, borderRadius: 99, background: THEME.emeraldBright }} />
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 13,
              color: THEME.inkSoft,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {url}
          </span>
        </div>
        {badge && (
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 11,
              fontWeight: 600,
              color: THEME.emerald,
              background: THEME.emeraldTint,
              padding: "3px 9px",
              borderRadius: 6,
              letterSpacing: "0.04em",
              flexShrink: 0,
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", background: "#FFFFFF" }}>
        {children}
      </div>
    </div>
  );
};

export const SubtitleBar: React.FC<{
  step: string;
  text: string;
  dark?: boolean;
}> = ({ step, text, dark = false }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 24,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1340,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "13px 22px",
          borderRadius: 10,
          background: dark ? "rgba(22, 34, 31, 0.94)" : "rgba(16, 24, 22, 0.92)",
          border: `1px solid ${dark ? THEME.darkBorder : "rgba(255,255,255,0.12)"}`,
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.24)",
        }}
      >
        <span
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 13,
            fontWeight: 700,
            color: "#0A1412",
            background: THEME.emeraldBright,
            padding: "4px 10px",
            borderRadius: 6,
            letterSpacing: "0.06em",
            flexShrink: 0,
          }}
        >
          {step}
        </span>
        <span
          style={{
            fontFamily: THEME.fontSans,
            fontSize: 21,
            fontWeight: 500,
            color: "#F7F9F8",
            lineHeight: 1.32,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};
