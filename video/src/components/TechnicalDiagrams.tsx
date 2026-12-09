import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING_CRISP, THEME } from "./theme";

const FLOW_STEPS = [
  { num: "01", title: "AGENT REQUEST", detail: "Calls paid API without receipt" },
  { num: "02", title: "HTTP 402 PAYMENT REQUIRED", detail: "Provider returns price + unique callID" },
  { num: "03", title: "MCP BRIDGE", detail: "Signs Charge() with agent key" },
  { num: "04", title: "GNO.LAND CHARGE", detail: "Escrow debits owner, credits provider" },
  { num: "05", title: "ISPAID() VERIFIED", detail: "Provider checks receipt on-chain" },
  { num: "06", title: "API DATA RELEASED", detail: "Response served once per callID" },
] as const;

export const TransactionFlow: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        height: "100%",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: THEME.emerald,
          marginBottom: 4,
        }}
      >
        HTTP 402 SETTLEMENT FLOW
      </div>
      {FLOW_STEPS.map((s, idx) => {
        const isActive = idx === activeIndex;
        const isDone = idx < activeIndex;
        const appear = spring({ frame: Math.max(0, frame - idx * 5), fps, config: SPRING_CRISP });
        return (
          <div key={s.num} style={{ opacity: appear }}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "13px 15px",
                borderRadius: 10,
                background: isActive ? "#FFFFFF" : isDone ? THEME.surfaceMuted : "#F7F9F8",
                border: `1px solid ${isActive ? THEME.emerald : THEME.border}`,
                boxShadow: isActive ? "0 8px 20px -10px rgba(11, 93, 75, 0.25)" : "none",
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 12,
                  fontWeight: 700,
                  color: isActive || isDone ? "#FFFFFF" : THEME.muted,
                  background: isActive ? THEME.emerald : isDone ? THEME.emeraldBright : "#E1E8E5",
                  padding: "3px 7px",
                  borderRadius: 5,
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {s.num}
              </span>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: isActive ? THEME.emerald : THEME.ink,
                    letterSpacing: "0.02em",
                  }}
                >
                  {s.title}
                </div>
                <div
                  style={{
                    fontFamily: THEME.fontSans,
                    fontSize: 13.5,
                    color: THEME.muted,
                    marginTop: 3,
                    lineHeight: 1.35,
                  }}
                >
                  {s.detail}
                </div>
              </div>
            </div>
            {idx < FLOW_STEPS.length - 1 && (
              <div
                style={{
                  width: 2,
                  height: 10,
                  marginLeft: 26,
                  background: isDone ? THEME.emeraldBright : THEME.border,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export const PolicyVisualizer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bar1 = interpolate(frame, [30, 120], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar2 = interpolate(frame, [150, 260], [0.35, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const checks = [
    {
      callId: "call_019a_valid",
      amount: "0.02 GNOT",
      rule: "Within MaxPerCall (0.03) & DailyCap (0.05)",
      status: "ACCEPTED",
      tone: "ok" as const,
      at: 40,
    },
    {
      callId: "call_019b_spike",
      amount: "0.08 GNOT",
      rule: "ErrExceedsCall: > MaxPerCall (0.03 GNOT)",
      status: "REJECTED",
      tone: "err" as const,
      at: 190,
    },
    {
      callId: "call_019a_valid",
      amount: "0.02 GNOT",
      rule: "ErrReplay: callID already settled on-chain",
      status: "REJECTED",
      tone: "err" as const,
      at: 340,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, height: "100%", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: THEME.emerald,
        }}
      >
        CONTRACT SPENDING POLICY
      </div>

      <div
        style={{
          background: THEME.surface,
          border: `1px solid ${THEME.border}`,
          borderRadius: 10,
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 12 }}>
            <span style={{ fontWeight: 700, color: THEME.ink }}>MAX PER CALL</span>
            <span style={{ color: THEME.emerald }}>0.03 GNOT</span>
          </div>
          <div style={{ height: 8, background: THEME.surfaceMuted, borderRadius: 4, marginTop: 6, overflow: "hidden" }}>
            <div style={{ width: `${Math.round(bar1 * 100)}%`, height: "100%", background: THEME.emeraldBright }} />
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 12 }}>
            <span style={{ fontWeight: 700, color: THEME.ink }}>DAILY CAP</span>
            <span style={{ color: THEME.emerald }}>0.05 GNOT</span>
          </div>
          <div style={{ height: 8, background: THEME.surfaceMuted, borderRadius: 4, marginTop: 6, overflow: "hidden" }}>
            <div
              style={{
                width: `${Math.round(bar2 * 100)}%`,
                height: "100%",
                background: bar2 > 0.85 ? THEME.danger : THEME.emerald,
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {checks.map((c, idx) => {
          const p = spring({ frame: Math.max(0, frame - c.at), fps, config: SPRING_CRISP });
          const isOk = c.tone === "ok";
          return (
            <div
              key={`${c.callId}-${idx}`}
              style={{
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [12, 0])}px)`,
                background: THEME.surface,
                border: `1px solid ${isOk ? THEME.emeraldBright : THEME.danger}`,
                borderRadius: 10,
                padding: "13px 15px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 600, color: THEME.ink }}>
                  {c.callId}
                </span>
                <span
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: 5,
                    color: isOk ? THEME.emerald : THEME.danger,
                    background: isOk ? THEME.emeraldTint : THEME.dangerTint,
                  }}
                >
                  {c.status}
                </span>
              </div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 12, color: THEME.muted, marginTop: 6 }}>
                {c.amount} · {c.rule}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 13,
          fontWeight: 700,
          color: THEME.ink,
          letterSpacing: "0.04em",
          marginTop: 4,
        }}
      >
        PAYMENTS ARE CONTROLLED ON-CHAIN.
      </div>
    </div>
  );
};

export const ArchitectureCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - 18), fps, config: SPRING_CRISP });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px)`,
      }}
    >
      <div
        style={{
          background: THEME.surfaceMuted,
          border: `1px solid ${THEME.border}`,
          borderRadius: 10,
          padding: "14px 16px",
        }}
      >
        <div style={{ fontFamily: THEME.fontMono, fontSize: 11, color: THEME.muted, fontWeight: 700 }}>
          TRADITIONAL DASHBOARD
        </div>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.muted, marginTop: 6 }}>
          Contract → Indexer → Backend → DB → Frontend
        </div>
      </div>

      <div
        style={{
          background: THEME.darkBg,
          border: `1px solid ${THEME.emeraldBright}`,
          borderRadius: 10,
          padding: "16px 18px",
        }}
      >
        <div style={{ fontFamily: THEME.fontMono, fontSize: 11, color: THEME.emeraldBright, fontWeight: 700 }}>
          TOLLBOOTH ON GNO.LAND
        </div>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, color: "#FFFFFF", fontWeight: 700, marginTop: 6 }}>
          Smart Contract → Render(path) → SVG → gnoweb
        </div>
        <div style={{ fontFamily: THEME.fontSans, fontSize: 13, color: THEME.darkMuted, marginTop: 8, lineHeight: 1.4 }}>
          Escrow balance, provider earnings, and paid call receipts rendered natively by the realm.
        </div>
      </div>
    </div>
  );
};

const PAYWALL_LINES = [
  'import { Chain } from "./bridge/src/chain.ts";',
  'import { paywall } from "./bridge/src/paywall.ts";',
  "",
  "const guard = paywall({",
  '  chain: new Chain(), provider: "ai-oracle",',
  '  pricePerUnit: 25_000n, service: "oracle-feed",',
  "});",
  "",
  "export const fetch = (req: Request) =>",
  "  guard(req, () => Response.json(data));",
];

export const CodeAndTestsPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const testReveal = spring({ frame: Math.max(0, frame - 90), fps, config: SPRING_CRISP });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, height: "100%" }}>
      <div
        style={{
          background: THEME.darkBg,
          border: `1px solid ${THEME.darkBorder}`,
          borderRadius: 12,
          padding: "18px 20px",
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: THEME.fontMono,
            fontSize: 11,
            color: THEME.darkMuted,
            marginBottom: 12,
          }}
        >
          <span>bridge/src/paywall.ts — 5-LINE SDK</span>
          <span style={{ color: THEME.emeraldBright }}>HTTP 402 MIDDLEWARE</span>
        </div>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, lineHeight: 1.6 }}>
          {PAYWALL_LINES.map((line, i) => {
            const op = interpolate(frame, [i * 4, i * 4 + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const highlight = i === 9;
            return (
              <div
                key={i}
                style={{
                  opacity: op,
                  color: highlight ? "#FFFFFF" : "#C9D8D2",
                  background: highlight ? "rgba(22, 160, 133, 0.22)" : "transparent",
                  padding: highlight ? "2px 8px" : "0 8px",
                  borderRadius: 5,
                  whiteSpace: "pre",
                }}
              >
                {line || " "}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          background: "#0C1311",
          border: `1px solid ${THEME.darkBorder}`,
          borderRadius: 12,
          padding: "16px 20px",
          opacity: testReveal,
          transform: `translateY(${interpolate(testReveal, [0, 1], [12, 0])}px)`,
        }}
      >
        <div style={{ fontFamily: THEME.fontMono, fontSize: 11, color: THEME.darkMuted, marginBottom: 10 }}>
          VERIFIED TEST RESULTS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontFamily: THEME.fontMono, fontSize: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#E6EFEA" }}>
            <span>./scripts/gnotest.sh (meter, tollbooth, premiumprompts)</span>
            <span style={{ color: THEME.emeraldBright, fontWeight: 700 }}>16/16 PASS</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#E6EFEA" }}>
            <span>bridge npm test (402 → Charge → IsPaid → replay block)</span>
            <span style={{ color: THEME.emeraldBright, fontWeight: 700 }}>2/2 PASS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
