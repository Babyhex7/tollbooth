import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  bg: "#F7F9F8",
  surface: "#FFFFFF",
  text: "#172B27",
  muted: "#75847F",
  border: "#E6ECE9",
  primary: "#0B5D4B",
  accent: "#16A085",
  dark: "#101816",
};

const CaptionBar: React.FC<{ step: string; text: string }> = ({ step, text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 42,
      left: 80,
      right: 80,
      background: "rgba(23, 43, 39, 0.94)",
      color: "#FFFFFF",
      borderRadius: 12,
      padding: "18px 28px",
      display: "flex",
      alignItems: "center",
      gap: 18,
      fontFamily: "Inter, system-ui, sans-serif",
      boxShadow: "0 12px 32px rgba(16, 24, 22, 0.22)",
    }}
  >
    <span
      style={{
        background: C.accent,
        color: "#0B1412",
        fontWeight: 700,
        fontSize: 16,
        padding: "6px 14px",
        borderRadius: 8,
        letterSpacing: 1,
        flexShrink: 0,
      }}
    >
      {step}
    </span>
    <span style={{ fontSize: 24, fontWeight: 500, lineHeight: 1.3 }}>{text}</span>
  </div>
);

const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        justifyContent: "center",
        alignItems: "center",
        padding: 120,
        fontFamily: "Inter, system-ui, sans-serif",
        opacity,
      }}
    >
      <div style={{ transform: `scale(${0.92 + pop * 0.08})`, textAlign: "center", maxWidth: 1200 }}>
        <div
          style={{
            display: "inline-block",
            background: "rgba(22, 160, 133, 0.12)",
            color: C.primary,
            border: "1px solid rgba(11, 93, 75, 0.25)",
            padding: "8px 20px",
            borderRadius: 999,
            fontSize: 20,
            fontWeight: 600,
            marginBottom: 30,
          }}
        >
          GNO.LAND PAYMENT INFRASTRUCTURE · HTTP 402 + MCP
        </div>
        <h1 style={{ fontSize: 84, fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.08 }}>
          Give Your AI Agents the Power to Pay.
        </h1>
        <p style={{ fontSize: 32, color: C.muted, marginTop: 28, lineHeight: 1.4 }}>
          One Balance. Every Agent. Pay Per Call.
        </p>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            justifyContent: "center",
            gap: 24,
            fontSize: 22,
            color: C.text,
          }}
        >
          {["Prepaid GNOT Escrow", "Contract Guardrails", "Trustless 402 Verification"].map((item) => (
            <div
              key={item}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                padding: "16px 26px",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              ✓ {item}
            </div>
          ))}
        </div>
      </div>
      <CaptionBar
        step="01 / PROBLEM"
        text="AI agents can't hold credit cards or juggle API keys. Tollbooth gives them a prepaid GNOT rail."
      />
    </AbsoluteFill>
  );
};

const SceneFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = [
    ["1. Deposit", "Owner funds prepaid GNOT vault"],
    ["2. Authorize", "Set MaxPerCall & DailyCap limits"],
    ["3. 402 Challenge", "API returns amount + unique callID"],
    ["4. Charge()", "MCP Bridge settles on-chain"],
    ["5. IsPaid()", "Provider verifies on Gno before serving"],
  ];

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        padding: "80px 90px",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 700, color: C.primary, letterSpacing: 1.5 }}>
        CORE ARCHITECTURE
      </div>
      <h2 style={{ fontSize: 54, fontWeight: 700, color: C.text, margin: "10px 0 48px" }}>
        HTTP 402 Challenge → On-Chain Charge → Verified Fulfillment
      </h2>
      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        {steps.map(([title, desc], idx) => {
          const appear = interpolate(frame, [idx * 18, idx * 18 + 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={title}
              style={{
                flex: 1,
                background: C.surface,
                border: `2px solid ${appear > 0.8 ? C.primary : C.border}`,
                borderRadius: 14,
                padding: 28,
                opacity: appear,
                transform: `translateY(${(1 - appear) * 24}px)`,
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 700, color: C.primary, marginBottom: 14 }}>
                {title}
              </div>
              <div style={{ fontSize: 21, color: C.muted, lineHeight: 1.4 }}>{desc}</div>
            </div>
          );
        })}
      </div>
      <CaptionBar
        step="02 / FLOW"
        text="Every paid call is verified on-chain via Tollbooth.IsPaid() before protected content is released."
      />
    </AbsoluteFill>
  );
};

const SceneShot: React.FC<{
  title: string;
  subtitle: string;
  img: string;
  step: string;
  caption: string;
}> = ({ title, subtitle, img, step, caption }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 300], [1, 1.03], { extrapolateRight: "clamp" });
  const fade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        padding: "46px 80px 130px",
        fontFamily: "Inter, system-ui, sans-serif",
        opacity: fade,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
        <div>
          <span style={{ fontSize: 18, fontWeight: 700, color: C.primary, letterSpacing: 1.2 }}>
            {subtitle}
          </span>
          <h2 style={{ fontSize: 40, fontWeight: 700, color: C.text, margin: "4px 0 0" }}>{title}</h2>
        </div>
        <span style={{ fontSize: 18, color: C.muted, fontFamily: "monospace" }}>
          gno.land/r/tollbooth/tollbooth
        </span>
      </div>
      <div
        style={{
          flex: 1,
          borderRadius: 14,
          overflow: "hidden",
          border: `1px solid ${C.border}`,
          background: C.surface,
          boxShadow: "0 16px 40px rgba(16, 24, 22, 0.08)",
        }}
      >
        <Img
          src={staticFile(img)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", transform: `scale(${scale})` }}
        />
      </div>
      <CaptionBar step={step} text={caption} />
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: C.dark,
        color: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        padding: 120,
        fontFamily: "Inter, system-ui, sans-serif",
        opacity: fade,
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 1150 }}>
        <div style={{ fontSize: 22, color: C.accent, fontWeight: 700, letterSpacing: 2 }}>
          COMPOSABLE GNO.LAND INFRASTRUCTURE
        </div>
        <h2 style={{ fontSize: 64, fontWeight: 700, margin: "18px 0 36px" }}>
          Ready for Developers, Agents & Ecosystems
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 24,
            textAlign: "left",
            fontSize: 22,
          }}
        >
          {[
            ["p/tollbooth/meter", "Reusable ledger package with invariant & replay safety"],
            ["r/tollbooth/tollbooth", "Escrow vault, guardrails & live gnoweb SVG Render()"],
            ["r/tollbooth/premiumprompts", "Second consumer realm proving real composability"],
          ].map(([k, v]) => (
            <div
              key={k}
              style={{
                background: "#15211E",
                border: "1px solid #233630",
                borderRadius: 12,
                padding: 26,
              }}
            >
              <div style={{ fontFamily: "monospace", color: C.accent, fontWeight: 700, marginBottom: 10 }}>
                {k}
              </div>
              <div style={{ color: "#C8D5D0", fontSize: 19, lineHeight: 1.4 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 44, fontSize: 24, color: "#8EA39D" }}>
          Tollbooth · Built for Gnome Tavern Hackathon (Gno.land × DoraHacks) · MIT License
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const TollboothDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={270}>
        <SceneIntro />
      </Sequence>
      <Sequence from={270} durationInFrames={330}>
        <SceneFlow />
      </Sequence>
      <Sequence from={600} durationInFrames={360}>
        <SceneShot
          subtitle="LIVE DASHBOARD"
          title="Prepaid Balance, Spending Velocity & Agent Telemetry"
          img="overview-desktop.png"
          step="03 / DASHBOARD"
          caption="Monitor GNOT escrow balance, 7-day spend velocity, and real-time settlement receipts."
        />
      </Sequence>
      <Sequence from={960} durationInFrames={360}>
        <SceneShot
          subtitle="CONTRACT GUARDRAILS"
          title="Per-Call & Daily Spending Caps Enforced On-Chain"
          img="agents-desktop.png"
          step="04 / GUARDRAILS"
          caption="Agents attempting to exceed DailyCap are blocked atomically by the smart contract."
        />
      </Sequence>
      <Sequence from={1320} durationInFrames={330}>
        <SceneShot
          subtitle="MCP & API MARKETPLACE"
          title="Discover Services Accepting HTTP 402 + GNOT"
          img="marketplace-desktop.png"
          step="05 / MARKETPLACE"
          caption="5-line Paywall SDK + MCP Bridge let any API or tool monetize per call in minutes."
        />
      </Sequence>
      <Sequence from={1650} durationInFrames={300}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
