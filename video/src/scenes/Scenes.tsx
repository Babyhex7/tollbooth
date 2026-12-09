import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandMark } from "../components/BrandMark";
import {
  AnimatedHeadline,
  BrowserFrame,
  MetricCard,
  SceneFade,
  SubtitleBar,
} from "../components/MotionPrimitives";
import {
  ArchitectureCompare,
  CodeAndTestsPanel,
  PolicyVisualizer,
  TransactionFlow,
} from "../components/TechnicalDiagrams";
import { SPRING_CRISP, THEME, TIMELINE } from "../components/theme";

/* ---------------- SCENE 01: THE PROBLEM (0:00 - 0:14) ---------------- */
export const Scene01Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frictionIn = spring({ frame: Math.max(0, frame - 150), fps, config: SPRING_CRISP });
  const feeBarWidth = interpolate(frame, [165, 225], [0, 96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealOut = spring({ frame: Math.max(0, frame - 290), fps, config: SPRING_CRISP });

  return (
    <SceneFade durationInFrames={TIMELINE.s1.duration} fadeIn={0} fadeOut={10}>
      <AbsoluteFill
        style={{
          background: THEME.darkBg,
          padding: "76px 96px 110px",
          fontFamily: THEME.fontSans,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: THEME.fontMono,
              fontSize: 14,
              color: THEME.emeraldBright,
              letterSpacing: "0.12em",
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            <BrandMark size={28} dark maskId="tb-s1-top" />
            <span>TOLLBOOTH // GNO.LAND PAYMENT RAIL</span>
          </div>
          <AnimatedHeadline
            text="AI AGENTS ARE SCALING. PAYMENT RAILS AREN'T."
            size={64}
            color="#FFFFFF"
            delay={4}
            maxWidth={1450}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
          <MetricCard
            value={10000}
            suffix="+"
            label="Public MCP Servers"
            sublabel="Agents already call external tools"
            delay={24}
            dark
          />
          <MetricCard
            value={0.31}
            prefix="$"
            decimals={2}
            label="Avg. Agent Transaction"
            sublabel="Card fees (~$0.30 + 2.9%) wipe margin"
            delay={42}
            dark
          />
          <MetricCard
            value={100}
            suffix="M+"
            label="HTTP 402 Agent Txs"
            sublabel="Proven on other chains — missing on Gno"
            delay={60}
            dark
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 28,
            alignItems: "center",
            opacity: frictionIn,
            transform: `translateY(${interpolate(frictionIn, [0, 1], [16, 0])}px)`,
          }}
        >
          <div
            style={{
              background: THEME.darkSurface,
              border: `1px solid ${THEME.darkBorder}`,
              borderRadius: 12,
              padding: "20px 24px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 13 }}>
              <span style={{ color: "#E6EFEA", fontWeight: 600 }}>MICROPAYMENT FRICTION ($0.31 API CALL)</span>
              <span style={{ color: "#E86C5F", fontWeight: 700 }}>~97% LOST TO CARD FEE</span>
            </div>
            <div
              style={{
                height: 12,
                background: "#23332E",
                borderRadius: 6,
                marginTop: 12,
                overflow: "hidden",
              }}
            >
              <div style={{ width: `${feeBarWidth}%`, height: "100%", background: THEME.danger }} />
            </div>
          </div>

          <div
            style={{
              opacity: revealOut,
              transform: `translateY(${interpolate(revealOut, [0, 1], [12, 0])}px)`,
              background: "rgba(11, 93, 75, 0.18)",
              border: `1px solid ${THEME.emeraldBright}`,
              borderRadius: 12,
              padding: "20px 24px",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 12, color: THEME.emeraldBright, fontWeight: 700 }}>
              GNO.LAND NEEDS A NATIVE METERED PAYMENT RAIL.
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#FFFFFF", marginTop: 6 }}>
              Introducing Tollbooth — live on Onyx Testnet.
            </div>
          </div>
        </div>

        <SubtitleBar
          step="01"
          dark
          text="10,000+ MCP servers are live, yet $0.31 agent calls break credit card rails. Tollbooth brings native HTTP 402 metering to Gno.land."
        />
      </AbsoluteFill>
    </SceneFade>
  );
};

/* ---------------- SCENE 02: LIVE 402 SIMULATOR & WEB APP (0:14 - 0:39) ---------------- */
export const Scene02Live402: React.FC = () => {
  const frame = useCurrentFrame();
  // Cycle through the 6 HTTP 402 flow steps across 750 frames
  const activeStep = Math.min(5, Math.floor(frame / 115));

  const subtitle =
    frame < 370
      ? "Agent hits a paid API without a receipt → 402 challenge → Charge() on Gno.land → IsPaid() verified before data releases."
      : "Switching the web dashboard to Live mode (onyx-1) reads Marketplace and Providers directly from our deployed realm.";

  return (
    <SceneFade durationInFrames={TIMELINE.s2.duration}>
      <AbsoluteFill
        style={{
          background: THEME.bg,
          padding: "42px 54px 96px",
          display: "grid",
          gridTemplateColumns: "1.95fr 1fr",
          gap: 32,
        }}
      >
        <BrowserFrame url="https://tollbooth-three.vercel.app" badge="LIVE · ONYX-1">
          <OffthreadVideo
            src={staticFile("clips/clip-01-landing-live.mp4")}
            style={{ width: "100%", height: "100%", objectFit: "contain", background: "#FFFFFF" }}
          />
        </BrowserFrame>

        <TransactionFlow activeIndex={activeStep} />

        <SubtitleBar step="02 / HTTP 402" text={subtitle} />
      </AbsoluteFill>
    </SceneFade>
  );
};

/* ---------------- SCENE 03: ON-CHAIN GUARDRAILS (0:39 - 1:01) ---------------- */
export const Scene03Guardrails: React.FC = () => {
  const frame = useCurrentFrame();
  const subtitle =
    frame < 330
      ? "Owners authorize each agent with contract-enforced MaxPerCall and DailyCap spending boundaries."
      : "Any call exceeding policy limits—or attempting to replay a settled callID—is rejected atomically on-chain.";

  return (
    <SceneFade durationInFrames={TIMELINE.s3.duration}>
      <AbsoluteFill
        style={{
          background: THEME.bg,
          padding: "42px 54px 96px",
          display: "grid",
          gridTemplateColumns: "1.65fr 1fr",
          gap: 32,
        }}
      >
        <BrowserFrame url="https://tollbooth-three.vercel.app/app/agents" badge="ON-CHAIN POLICY">
          <OffthreadVideo
            src={staticFile("clips/clip-02-guardrails.mp4")}
            style={{ width: "100%", height: "100%", objectFit: "contain", background: "#FFFFFF" }}
          />
        </BrowserFrame>

        <PolicyVisualizer />

        <SubtitleBar step="03 / GUARDRAILS" text={subtitle} />
      </AbsoluteFill>
    </SceneFade>
  );
};

/* ---------------- SCENE 04: GNO-NATIVE SVG TELEMETRY (1:01 - 1:25) ---------------- */
export const Scene04GnowebSvg: React.FC = () => {
  const frame = useCurrentFrame();

  // Selective camera zoom: 1.0 -> 1.30 on the SVG dashboard -> 1.0 for provider table & receipt
  const zoom = interpolate(frame, [40, 100, 300, 360], [1, 1.3, 1.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shiftY = interpolate(frame, [40, 100, 300, 360], [0, -34, -34, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subtitle =
    frame < 360
      ? "Opening the live realm on gnoweb renders a full SVG telemetry dashboard straight from the contract via Render(path)."
      : "Providers (ai-oracle, market-summary) and paid receipt onyx-seed-001 live on Onyx Testnet—no backend required for telemetry.";

  return (
    <SceneFade durationInFrames={TIMELINE.s4.duration}>
      <AbsoluteFill
        style={{
          background: THEME.bg,
          padding: "42px 54px 96px",
          display: "grid",
          gridTemplateColumns: "1.85fr 1fr",
          gap: 32,
        }}
      >
        <BrowserFrame
          url="https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth"
          badge="GNOWEB · LIVE SVG"
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              transform: `scale(${zoom}) translateY(${shiftY}px)`,
              transformOrigin: "38% 22%",
            }}
          >
            <OffthreadVideo
              src={staticFile("clips/clip-03-gnoweb-onyx.mp4")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top left" }}
            />
          </div>
        </BrowserFrame>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: THEME.emerald,
            }}
          >
            GNO-NATIVE TELEMETRY
          </div>
          <div
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
              color: THEME.ink,
            }}
          >
            The contract renders its own SVG dashboard.
          </div>

          <ArchitectureCompare />

          <div
            style={{
              background: THEME.surface,
              border: `1px solid ${THEME.border}`,
              borderRadius: 10,
              padding: "14px 16px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              fontFamily: THEME.fontMono,
              fontSize: 12.5,
            }}
          >
            <div>
              <div style={{ color: THEME.muted, fontSize: 11 }}>NETWORK STATE</div>
              <div style={{ color: THEME.ink, fontWeight: 700, marginTop: 2 }}>LIVE · ONYX-1</div>
            </div>
            <div>
              <div style={{ color: THEME.muted, fontSize: 11 }}>VERIFIED RECEIPT</div>
              <div style={{ color: THEME.emerald, fontWeight: 700, marginTop: 2 }}>onyx-seed-001</div>
            </div>
          </div>
        </div>

        <SubtitleBar step="04 / GNOWEB SVG" text={subtitle} />
      </AbsoluteFill>
    </SceneFade>
  );
};

/* ---------------- SCENE 05: COMPOSABILITY, SDK & TESTS (1:25 - 1:46) ---------------- */
export const Scene05Composability: React.FC = () => {
  return (
    <SceneFade durationInFrames={TIMELINE.s5.duration}>
      <AbsoluteFill
        style={{
          background: THEME.bg,
          padding: "32px 54px 118px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div
              style={{
                fontFamily: THEME.fontMono,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: THEME.emerald,
              }}
            >
              COMPOSABILITY · DEVELOPER EXPERIENCE · VERIFICATION
            </div>
            <div
              style={{
                fontFamily: THEME.fontSans,
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: THEME.ink,
                marginTop: 4,
              }}
            >
              One Metering Package. Multiple Live Realms.
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: THEME.fontMono,
              fontSize: 13,
              background: THEME.surface,
              border: `1px solid ${THEME.border}`,
              padding: "8px 14px",
              borderRadius: 8,
            }}
          >
            <span style={{ color: THEME.ink, fontWeight: 700 }}>r/premiumprompts</span>
            <span style={{ color: THEME.emeraldBright, fontWeight: 700 }}>→ imports →</span>
            <span style={{ color: THEME.emerald, fontWeight: 700 }}>p/meter</span>
          </div>
        </div>

        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1.05fr", gap: 28, minHeight: 0 }}>
          <BrowserFrame
            url="https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/premiumprompts"
            badge="2ND LIVE REALM"
          >
            <OffthreadVideo
              src={staticFile("clips/clip-04-premiumprompts.mp4")}
              style={{ width: "100%", height: "100%", objectFit: "contain", background: "#FFFFFF" }}
            />
          </BrowserFrame>

          <CodeAndTestsPanel />
        </div>

        <SubtitleBar
          step="05 / COMPOSABILITY"
          text="r/premiumprompts imports p/meter on Onyx Testnet. Providers add HTTP 402 billing in 5 lines of TypeScript — 16/16 Gno tests and 2/2 bridge tests pass."
        />
      </AbsoluteFill>
    </SceneFade>
  );
};

/* ---------------- SCENE 06: CLOSING (1:46 - 1:58) ---------------- */
export const Scene06Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame, fps, config: SPRING_CRISP });
  const linksIn = spring({ frame: Math.max(0, frame - 36), fps, config: SPRING_CRISP });

  const links = [
    { label: "ONYX TESTNET REALM", url: "onyx.testnets.gno.land/r/g1ydke...f4rx/tollbooth" },
    { label: "LIVE WEB APPLICATION", url: "https://tollbooth-three.vercel.app" },
    { label: "OPEN-SOURCE REPOSITORY", url: "https://github.com/Babyhex7/tollbooth" },
  ];

  return (
    <SceneFade durationInFrames={TIMELINE.s6.duration} fadeIn={10} fadeOut={0}>
      <AbsoluteFill
        style={{
          background: THEME.darkBg,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "80px 120px",
          fontFamily: THEME.fontSans,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: logoIn,
            transform: `translateY(${interpolate(logoIn, [0, 1], [16, 0])}px)`,
          }}
        >
          <BrandMark size={64} dark maskId="tb-s6-close" />
          <span style={{ fontSize: 42, fontWeight: 700, letterSpacing: "-0.03em", color: "#FFFFFF" }}>
            Tollbooth
          </span>
        </div>

        <div style={{ marginTop: 28, textAlign: "center" }}>
          <AnimatedHeadline
            text="ONE BALANCE. EVERY AGENT. PAY PER CALL."
            size={62}
            color="#FFFFFF"
            align="center"
            delay={12}
            maxWidth={1450}
          />
        </div>

        <div
          style={{
            marginTop: 52,
            width: "100%",
            maxWidth: 1320,
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 20,
            opacity: linksIn,
            transform: `translateY(${interpolate(linksIn, [0, 1], [14, 0])}px)`,
          }}
        >
          {links.map((item) => (
            <div
              key={item.label}
              style={{
                background: THEME.darkSurface,
                border: `1px solid ${THEME.darkBorder}`,
                borderRadius: 10,
                padding: "20px 22px",
              }}
            >
              <div
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 11,
                  fontWeight: 700,
                  color: THEME.emeraldBright,
                  letterSpacing: "0.08em",
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 13,
                  color: "#E6EFEA",
                  marginTop: 8,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.url}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 56,
            fontFamily: THEME.fontMono,
            fontSize: 14,
            letterSpacing: "0.14em",
            color: THEME.darkMuted,
            fontWeight: 600,
          }}
        >
          BUILT ON GNO.LAND · GNOME TAVERN HACKATHON · MIT LICENSE
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};
