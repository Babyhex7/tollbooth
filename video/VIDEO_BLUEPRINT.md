# Tollbooth — Winning Demo Video Blueprint (01:58 / 3,540 Frames, Zero AI Slop)

> Target: **Gnome Tavern Hackathon (Gno.land × DoraHacks)**
> Durasi: **1 menit 58 detik (118s)** · Resolusi: **1920×1080 @ 30fps (3,540 frames)**
> Gaya: **Technical Product Launch (ala Linear / Stripe / Vercel)** — bukti on-chain nyata dulu, tanpa hype.

---

## 1. Mapping Langsung ke Kriteria Menang Juri

Setiap detik video ini dirancang untuk menjawab bobot penilaian Gnome Tavern Hackathon:

| Kriteria Juri | Cara Video Ini Membuktikannya |
|---|---|
| **Technical Quality (40%)** | Menunjukkan arsitektur terpisah `p/meter` + `r/tollbooth`, anti-replay `callID`, `MaxPerCall`/`DailyCap` guardrails, dan hasil nyata `16/16 gno test` + `2/2 bridge 402 test`. |
| **Wow / UX** | Simulasi interaktif HTTP 402 di landing page, dashboard Vercel mode **Live (`onyx-1`)**, dan **SVG Telemetry Dashboard di `gnoweb`** yang dirender langsung oleh smart contract tanpa backend. |
| **Relevansi Gno** | Memanfaatkan fitur khas Gno.land yang tidak ada di EVM: `Render(path)` SVG murni on-chain & package import antar-realm. |
| **Adopsi & Retention (hingga 4×)** | Bukti *composability* nyata: realm kedua **`r/premiumprompts`** live di Onyx meng-import `p/meter`, ditambah **5 baris `paywall()` SDK** untuk developer Web2/MCP. |

---

## 2. Aturan Keras "No AI Slop"

1. **Zero Static Screenshot Slideshow:** Semua tampilan aplikasi direkam **interaksi nyata via Playwright** (`recordVideo` → H.264 `.mp4` di `video/public/clips/`) lalu diputar di Remotion dengan `<OffthreadVideo>`.
2. **Zero Buzzword Copywriting:**
   - ❌ Dilarang: *"Revolutionary", "Seamless", "Unlock the future", "Next-generation", "Empowering"*.
   - ✅ Pakai fakta & angka terverifikasi: *"10,000+ MCP servers", "$0.31 avg agent tx", "100M+ HTTP 402 payments", "IsPaid() verified on-chain"*.
3. **Zero Generic Web3 Visuals:**
   - ❌ Dilarang: gradient ungu/cyan neon, glowing blobs, partikel melayang, koin 3D berputar, atau animasi memantul (`bouncy spring`).
   - ✅ Pakai desain sistem Tollbooth sendiri (`#F7F9F8` surface, `#101816` ink, `#0B5D4B` / `#16A085` emerald accent, `Inter` + `JetBrains Mono`, border `1px`, dan `spring({ damping: 200, stiffness: 180 })`).

---

## 3. Storyboard & Timeline (01:58 / 3,540 Frames @ 30fps)

| Scene | Waktu | Durasi | Frames | Sumber Visual | Fokus Pembuktian |
|---|---|---|---|---|---|
| **01. Urgency & Problem** | `0:00–0:14` | 14s | `0–420` | Remotion typography + 3 metric cards (`10,000+` MCP servers, `$0.31` avg tx, `100M+` 402 txs) | Menunjukkan urgensi nyata berbasis data pasar: AI agent butuh mikropembayaran, kartu kredit rugi di biaya tetap, dan Gno.land belum punya rail 402. |
| **02. Live 402 Simulator & Web App** | `0:14–0:39` | 25s | `420–1170` | **Playwright** (`clip-01-landing-live.mp4`) | Rekam `https://tollbooth-three.vercel.app`: klik **Hero Simulator 402** → masuk `/app` → switch ke **Live (`onyx-1`)** → buka **Marketplace & Providers** yang membaca `ai-oracle` & `market-summary` langsung dari Onyx. |
| **03. On-Chain Guardrails** | `0:39–1:01` | 22s | `1170–1830` | **Playwright** (`clip-02-guardrails.mp4`) | Rekam `/app/agents` (`MaxPerCall`, `DailyCap` meter) → pindah ke `/app/transactions` → klik filter **`Rejected`** → buka detail transaksi yang ditolak atomik oleh smart contract. |
| **04. Gno-Native `gnoweb` SVG** | `1:01–1:25` | 24s | `1830–2550` | **Playwright** (`clip-03-gnoweb-onyx.mp4`) + selective zoom | Buka langsung `https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth`. Zoom halus (`1.32x`) ke **SVG Dashboard on-chain** (`TOTAL PAID 0.05`, `PAID CALLS 1`, `PROVIDERS 2`, `in escrow 5 GNOT`), lalu scroll ke tabel `Providers` & receipt `onyx-seed-001`. |
| **05. Composability, SDK & Tests** | `1:25–1:46` | 21s | `2550–3180` | Split screen: **Playwright** `r/premiumprompts` (`clip-04-premiumprompts.mp4`) + Remotion code/test card | Kiri: `r/premiumprompts` live di Onyx (realm kedua pemakai `p/meter`). Kanan: 5 baris `paywall()` TypeScript SDK + hasil tes nyata (`16/16 gno test PASS`, `2/2 bridge 402 PASS`). |
| **06. Crisp Closer** | `1:46–1:58` | 12s | `3180–3540` | Remotion clean dark end-card | 3 link live (`onyx.testnets.gno.land`, `tollbooth-three.vercel.app`, `github.com/Babyhex7/tollbooth`) + tagline *One Balance. Every Agent. Pay Per Call.* |

---

## 4. Script Voice-Over & Subtitle (Bahasa Inggris — ~265 Kata, ~135 WPM)

> **Catatan:** Kecepatan ~135 kata/menit memberi jeda natural 1–1.5 detik antar scene agar juri sempat membaca angka di layar.

* **[0:00–0:14] Scene 01 — Urgency & Problem**
  > *"Over ten thousand MCP servers are live today, yet AI agent payments average just thirty-one cents—where credit card fees wipe out the margin. HTTP 402 rails have processed over one hundred million agent transactions elsewhere, but Gno.land had no native metered billing primitive. Tollbooth fills that gap."*

* **[0:14–0:39] Scene 02 — Live 402 Simulator & Web App**
  > *"Watch the flow. An agent calls a paid API without a receipt, and the provider replies HTTP 402 with a price and unique call ID. Our MCP bridge settles `Charge` on Gno.land, the provider verifies `IsPaid` on-chain, and only then returns the data. In our live dashboard, Marketplace and Providers read directly from our deployed realm on Onyx testnet."*

* **[0:39–1:01] Scene 03 — On-Chain Guardrails**
  > *"Prepaid balances shouldn't mean blank checks. Owners set a per-call limit and a daily cap for every authorized agent. Any call that exceeds those limits—or tries to replay an old call ID—is rejected atomically by the smart contract before a single ugnot moves."*

* **[1:01–1:25] Scene 04 — Gno-Native `gnoweb` SVG**
  > *"Because this is Gno.land, you don't even need our frontend to inspect state. Opening the live realm on `gnoweb` renders a full SVG telemetry dashboard straight from the contract—escrow balance, provider earnings, and recent paid calls like `onyx-seed-001`—with zero backend."*

* **[1:25–1:46] Scene 05 — Composability, SDK & Tests**
  > *"Under the hood, the metering ledger lives in a standalone package, `p/meter`. We proved composability with a second live realm on Onyx, `r/premiumprompts`, importing the exact same ledger. Providers wire up a paywall in five lines of TypeScript, backed by sixteen passing Gno tests and end-to-end 402 verification."*

* **[1:46–1:58] Scene 06 — Crisp Closer**
  > *"Tollbooth: one balance, every agent, pay per call. Live now on Gno.land Onyx testnet."*

---

## 5. Spesifikasi Teknis Pipeline (`Playwright` → `ffmpeg` → `Remotion`)

### A. Aturan Animasi Remotion
* **Springs:** Semua `spring()` memakai `{ damping: 200, stiffness: 180 }` (zero bounce).
* **Selective Zoom (Scene 04):** Mulai `scale: 1.0` (0–45 frame), zoom halus ke `scale: 1.32` tepat di SVG dashboard (`45–210 frame`), kembali ke `1.0` (`210–255 frame`) saat scroll ke tabel provider & receipt.
* **Lower-Third Caption:** Pill gelap tipis di bawah (`rgba(16, 24, 22, 0.90)`), `fontSize: 22`, nomor scene monospace di kiri (`01`..`06`).
* **Crossfade:** 8 frame (`0.26s`) antar scene.

### B. Klip Playwright (`video/scripts/capture.ts`)
Semua klip direkam pada `1920×1080` dan dikonversi ke H.264 30fps (`-c:v libx264 -pix_fmt yuv420p -r 30`) di `video/public/clips/`:
1. `clip-01-landing-live.mp4` (`~26s`) — `https://tollbooth-three.vercel.app` (Hero 402 Simulator → `/app` → switch **Live** → **Marketplace**).
2. `clip-02-guardrails.mp4` (`~23s`) — `https://tollbooth-three.vercel.app/app/agents` → `/app/transactions` → tab **`Rejected`** → klik baris detail.
3. `clip-03-gnoweb-onyx.mp4` (`~25s`) — `https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth` (pause di SVG → scroll halus ke `Providers` & `Recent calls`).
4. `clip-04-premiumprompts.mp4` (`~22s`) — `https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/premiumprompts`.

---

## 6. Checklist Verifikasi Final
- [ ] Total durasi tepat **01:58 (3,540 frames @ 30fps)**.
- [ ] Tidak ada `localhost:3000` atau placeholder `gno.land/r/tollbooth/tollbooth` di URL bar frame.
- [ ] Semua angka urgensi (`10,000+`, `$0.31`, `100M+`) & hasil tes (`16/16 gno test`, `2/2 bridge`) akurat.
- [ ] Output `video/out/tollbooth-demo.mp4` tajam di 1080p dan siap upload ke DoraHacks.


# MASTER PROMPT — TOLLBOOTH
## Professional Technical Product Launch Video | Gnome Tavern Hackathon

You are a world-class Motion Graphics Director, Senior Remotion Engineer, Product Marketing Video Editor, and Technical Storyteller.

Your task is to transform the existing Tollbooth project and its demo assets into a highly polished, technically accurate, visually engaging product launch video for the **Gnome Tavern Hackathon (Gno.land × DoraHacks)**.

Do not create a generic hackathon presentation.

Create a video that feels like a professional product launch produced by a combination of:
- Linear's visual storytelling.
- Stripe's technical product demonstrations.
- Vercel's minimalist motion design.
- Apple-style presentation pacing and visual hierarchy.
- High-quality SaaS launch films with precise motion graphics.

The final result must make judges understand what Tollbooth does, why it matters, how its architecture works, and why its implementation is genuinely native to Gno.land.

---

# 1. PRIMARY OBJECTIVE

Produce a complete demo video with these specifications:

- Duration: EXACTLY 01:58 (118 seconds).
- Resolution: 1920 × 1080.
- Frame rate: 30 FPS.
- Total frames: 3,540.
- Format: MP4.
- Codec: H.264.
- Pixel format: yuv420p.
- Rendering engine: Remotion.
- Output: `video/out/tollbooth-demo.mp4`.

The video must be:
1. Visually engaging from the first second.
2. Easy to understand even for judges unfamiliar with Tollbooth.
3. Technically accurate.
4. Built around real application recordings.
5. Rich in motion graphics without excessive animation.
6. Professional enough to resemble a commercial developer-tool launch.

**Important:** Do not sacrifice technical accuracy for visual effects.

---

# 2. FIRST: AUDIT THE EXISTING PROJECT

Before editing or creating anything:

1. Inspect the complete `video/` directory.
2. Inspect the existing Remotion compositions and components.
3. Inspect the actual Playwright recording scripts.
4. Verify the four demo video clips exist.
5. Inspect the actual project repository and relevant smart contract implementation.
6. Verify the deployed Onyx testnet URLs.
7. Inspect existing assets, fonts, logos, and audio.
8. Identify missing assets and existing implementation limitations.

Do not assume the storyboard's claims are automatically correct.

Verify actual implementation before displaying technical claims, transaction values, test results, or deployment status.

Do not fabricate:
- Market statistics.
- Successful transactions.
- Test results.
- On-chain balances.
- Agent activity.
- Provider counts.
- Performance measurements.

If a claim cannot be verified, omit it or clearly qualify it.

Preserve existing working code and assets. Do not unnecessarily rebuild the application.

---

# 3. CREATIVE DIRECTION

## Visual Identity

Use Tollbooth's existing design identity.

| Element | Specification |
|---|---|
| Background | `#F7F9F8` |
| Primary ink | `#101816` |
| Emerald | `#0B5D4B` |
| Secondary emerald | `#16A085` |
| Muted text | Neutral gray |
| Borders | 1px subtle borders |
| Primary font | Inter |
| Technical font | JetBrains Mono |

Visual characteristics:

- Minimalist.
- Editorial.
- Precise.
- High contrast.
- Technical.
- Modern enterprise software.
- Clean whitespace.
- Sophisticated typography.
- Consistent alignment and spacing.

Avoid:
- Purple/cyan Web3 gradients.
- Glowing blobs.
- Random particles.
- Rotating 3D coins.
- Excessive glassmorphism.
- Generic blockchain illustrations.
- Bouncy spring animations.
- Unnecessary decorative elements.
- AI-generated visual clutter.

The visual system must feel like one cohesive product film, not six unrelated scenes.

## Motion Language

Motion should communicate information, not merely decorate the screen.

Use:
- Smooth horizontal and vertical transitions.
- Mask reveals.
- Typography stagger.
- Number counters.
- Line drawing.
- Animated connection paths.
- UI focus highlights.
- Subtle camera zoom.
- Scroll-driven transitions.
- Split-screen compositions.
- Carefully timed scene transitions.

Default spring configuration:

`spring({ damping: 200, stiffness: 180 })`

Use interpolation and easing for most transitions.

Avoid elastic movement and unnecessary bouncing.

Use a consistent motion language across all scenes.

---

# 4. STORYTELLING: SIX CONNECTED SCENES

Maintain the exact overall timeline.

## SCENE 01 — THE PROBLEM
### 00:00–00:14 | Frames 0–420

Objective: Immediately establish the payment problem facing AI agents.

Opening visual:

Start with a dark, minimalist background.

Display:

`AI AGENTS ARE SCALING.`

Then reveal three metric cards:

- `10,000+` MCP servers.
- `$0.31` average agent transaction.
- `100M+` HTTP 402 transactions, if verified.

Animation direction:

1. Main headline appears using a precise typography reveal.
2. Three metric cards enter sequentially.
3. Each number counts up smoothly.
4. Small technical labels appear beneath the numbers.
5. A payment flow diagram emerges.
6. Show a small transaction fee consuming a significant portion of a micropayment.
7. Transition to the Tollbooth identity.

Make the problem understandable visually:

AI Agent → API Provider → Payment Friction.

Do not overload the screen with paragraphs.

End with:

`GNO.LAND NEEDS A NATIVE METERED PAYMENT RAIL.`

Then introduce Tollbooth.

## SCENE 02 — LIVE 402 SIMULATOR
### 00:14–00:39 | Frames 420–1170

Source: `clip-01-landing-live.mp4`

This scene must use real Playwright footage.

Do not replace actual UI recordings with fake application mockups.

Visual direction:

- Begin with a clean browser-style frame.
- Introduce the live Tollbooth website using a subtle scale and position transition.
- Show the Hero HTTP 402 Simulator.
- Highlight the user interaction.
- Follow the transition into `/app`.
- Highlight the switch to Live mode (`onyx-1`).
- Show Marketplace and Providers.

Add carefully positioned motion graphics around the real footage.

Most important: Explain the transaction mechanism.

Create a synchronized animated flow:

`AGENT REQUEST`
↓
`HTTP 402 PAYMENT REQUIRED`
↓
`MCP BRIDGE`
↓
`GNO.LAND CHARGE`
↓
`ISPAID() VERIFIED`
↓
`API DATA RELEASED`

Use emerald connection lines and numbered steps.

When a step is activated, briefly highlight its corresponding label.

The audience should understand that the provider does not release protected data until payment is verified on-chain.

Use lower-third captions to explain each important interaction.

## SCENE 03 — ON-CHAIN GUARDRAILS
### 00:39–01:01 | Frames 1170–1830

Source: `clip-02-guardrails.mp4`

Objective: Prove that Tollbooth implements controlled spending rather than unrestricted prepaid balances.

Show real recordings of:

- `/app/agents`.
- `MaxPerCall`.
- `DailyCap`.
- `/app/transactions`.
- Rejected transaction filter.
- Rejected transaction details.

Visual treatment:

Use a split-screen layout.

Left:
Real application recording.

Right:
Animated spending policy visualization.

Create two clear visual indicators:

`MAX PER CALL`
`DAILY CAP`

Demonstrate the concept using a simple animated transaction flow:

1. Authorized agent requests payment.
2. Smart contract evaluates the spending policy.
3. Valid payment is accepted.
4. Excessive payment is rejected.
5. Replayed call ID is rejected.

Use a visual distinction:

- Accepted: emerald.
- Rejected: restrained red.
- Pending: neutral gray.

Show the `callID` concept using a compact monospace transaction identifier.

Important: Do not simulate an actual transaction that was not recorded.

Use explanatory animation around the real rejected transaction footage.

End with:

`PAYMENTS ARE CONTROLLED ON-CHAIN.`

## SCENE 04 — GNO-NATIVE SVG TELEMETRY
### 01:01–01:25 | Frames 1830–2550

Source: `clip-03-gnoweb-onyx.mp4`

This is one of the most important differentiating scenes.

The goal is to demonstrate a Gno-native capability, not merely display another dashboard.

Show the real deployed realm:

`https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth`

Visual direction:

1. Start with the actual gnoweb page.
2. Gradually zoom into the rendered SVG telemetry dashboard.
3. Highlight the on-chain metrics individually.
4. Show the Providers section.
5. Show Recent Calls.
6. Highlight the `onyx-seed-001` receipt.

Use a subtle camera zoom:

- Initial scale: 1.0.
- Dashboard emphasis: 1.32.
- Return to normal scale: 1.0.

Do not distort the browser recording.

Add a technical overlay:

`RENDER(path) → SVG → GNOWEB`

Then show a simple architectural comparison:

Traditional Dashboard:
Smart Contract → Backend → Database → Frontend

Tollbooth:
Smart Contract → Render(path) → SVG

The second flow should be visually emphasized.

End with:

`THE CONTRACT RENDERS ITS OWN TELEMETRY.`

Do not claim that every component is entirely backend-free if that is not technically accurate. The claim refers specifically to the SVG telemetry rendering.

## SCENE 05 — COMPOSABILITY, SDK & TESTS
### 01:25–01:46 | Frames 2550–3180

Source:
- `clip-04-premiumprompts.mp4`.
- Verified code snippets.
- Actual terminal test results.

This scene must communicate three things:

1. Reusable Gno package architecture.
2. A second realm using the same metering package.
3. Simple developer integration backed by tests.

Create an elegant three-part composition.

LEFT: COMPOSABILITY

Show the real deployed `r/premiumprompts` realm.

Highlight:

`r/premiumprompts`

Then animate the dependency relationship:

`r/premiumprompts`
↓ imports
`p/meter`

RIGHT: SDK

Show a readable TypeScript snippet.

Use real code from the repository.

Highlight the `paywall()` integration.

Keep the code readable, with syntax highlighting and subtle line-by-line reveals.

BOTTOM: TEST EVIDENCE

Display actual verified results:

`16/16 GNO TESTS PASS`

`2/2 HTTP 402 BRIDGE TESTS PASS`

Only show these numbers if confirmed by actual test execution.

Use a restrained terminal-inspired panel.

Avoid fake terminal typing or fabricated output.

End with:

`ONE METERING PACKAGE. MULTIPLE REALMS.`

## SCENE 06 — CLOSING
### 01:46–01:58 | Frames 3180–3540

Create a premium minimalist closing sequence.

Dark background:

`#101816`

Reveal the Tollbooth logo or existing brand mark.

Main headline:

`ONE BALANCE.`
`EVERY AGENT.`
`PAY PER CALL.`

Use precise typography animation.

Below, show three verified destinations:

- Onyx testnet.
- Live application.
- GitHub repository.

URLs:

`https://onyx.testnets.gno.land/`

`https://tollbooth-three.vercel.app`

`https://github.com/Babyhex7/tollbooth`

Final text:

`BUILT ON GNO.LAND`

End cleanly with no unnecessary effects.

---

# 5. VOICE-OVER AND SUBTITLES

Use the supplied English voice-over script as the primary narration reference.

Preserve its technical meaning.

Voice characteristics:

- Professional.
- Confident.
- Natural.
- Clear pronunciation.
- Developer-focused.
- Moderate pacing.
- No exaggerated advertising tone.

Target approximately 135 words per minute.

Synchronize subtitles with the actual narration.

Subtitle design:

- Modern sans-serif.
- White or dark text depending on background.
- Maximum two lines.
- Strong contrast.
- Proper sentence segmentation.
- Consistent placement.
- Highlight only important technical terms.

Important:

Do not let subtitles overlap:
- Transaction details.
- Important application controls.
- Technical diagrams.
- On-chain metrics.

If voice-over audio already exists, use it.

If not, prepare the project to accept a professionally recorded English narration.

Do not fabricate a recording or pretend synthesized narration is a human recording.

---

# 6. AUDIO DESIGN

Sound design is essential to making this video feel professionally edited.

Use restrained, premium audio.

Audio layers:

1. Background soundtrack.
2. UI interaction sounds.
3. Transition accents.
4. Subtle technical confirmation sounds.
5. Voice-over.

Music direction:

- Modern technology documentary.
- Minimal electronic.
- Subtle rhythmic pulse.
- Clean corporate atmosphere.
- Gradual progression.
- No aggressive EDM drops.

Sound effects:

- Soft click for UI interaction.
- Subtle low-frequency impact for major transitions.
- Short digital confirmation for successful transactions.
- Restrained alert sound for rejected transactions.
- Smooth whoosh for scene transitions.

Audio mixing:

- Voice-over must always remain clear.
- Music should sit beneath narration.
- Avoid clipping.
- Use gentle fade-in and fade-out.
- Ensure the ending feels deliberate.

Use licensed or royalty-free assets only.

---

# 7. EDITING AND TRANSITION SYSTEM

Build reusable Remotion components instead of implementing every animation independently.

Suggested components:

- `AnimatedHeadline`
- `MetricCounter`
- `MetricCard`
- `BrowserFrame`
- `VideoClip`
- `CodeReveal`
- `TransactionFlow`
- `ConnectionLine`
- `StatusIndicator`
- `LowerThird`
- `Subtitle`
- `SectionTransition`
- `OnChainMetric`
- `TerminalPanel`
- `FinalBrandReveal`

Use `<OffthreadVideo>` for all real application footage.

Use `<Sequence>` and `<TransitionSeries>` where appropriate.

Transition rules:

- Default crossfade: 8 frames.
- Use directional reveals when moving between concepts.
- Use match cuts for related UI elements.
- Use subtle scale transitions for important evidence.
- Never transition just for the sake of adding effects.

Keep all scenes connected through consistent typography, colors, and motion principles.

---

# 8. TECHNICAL IMPLEMENTATION REQUIREMENTS

Use the existing project architecture.

Do not unnecessarily introduce additional dependencies.

Ensure:

- All video clips have the correct dimensions.
- All recordings use consistent playback speed.
- All footage is synchronized with narration.
- All text is readable at 1920×1080.
- All animations stay within their intended frame ranges.
- No scene exceeds the total composition duration.
- No blank frames.
- No broken assets.
- No missing fonts.
- No black flashes.
- No accidental UI overlays.
- No placeholder URLs.
- No browser recording artifacts.

Use FFmpeg to normalize video assets to:

- H.264.
- 1920×1080.
- 30 FPS.
- yuv420p.
- Consistent audio format where required.

All animation should render deterministically.

Do not rely on random animation behavior.

---

# 9. QUALITY CONTROL

After implementation:

1. Render a low-resolution preview.
2. Inspect all six scenes.
3. Check transitions.
4. Check subtitle timing.
5. Check narration synchronization.
6. Inspect important code snippets.
7. Verify the actual transaction footage.
8. Check all URLs and browser address bars.
9. Check audio levels.
10. Render the final 1080p MP4.

Generate contact sheets or frame previews to inspect the video visually.

Review the opening, scene transitions, middle sections, and final frame.

If something looks generic, cluttered, or visually weak, improve it before final rendering.

Do not stop after merely generating the composition.

---

# 10. FINAL DELIVERABLES

Produce:

1. `video/out/tollbooth-demo.mp4`
2. Updated Remotion source code.
3. Reusable animation components.
4. Verified video assets.
5. Final render logs.
6. A short production report.

The production report must include:

- Final duration.
- Resolution.
- Frame rate.
- Total frame count.
- File size.
- Scene breakdown.
- Verification status.
- Any remaining limitations.

Final acceptance criteria:

| Requirement | Expected |
|---|---|
| Duration | Exactly 118 seconds |
| Resolution | 1920×1080 |
| FPS | 30 |
| Total frames | 3,540 |
| Real demo footage | All four clips |
| Technical accuracy | Verified |
| Animation quality | Professional |
| Narration | Synchronized |
| Subtitles | Synchronized |
| Audio | Properly mixed |
| Final render | MP4 H.264 |

---

# 11. MOST IMPORTANT CREATIVE PRINCIPLE

**MAKE THE TECHNOLOGY UNDERSTANDABLE THROUGH MOTION.**

Do not make the audience read a technical document on screen.

When explaining HTTP 402, animate the request and payment flow.

When explaining `MaxPerCall` and `DailyCap`, visualize spending boundaries.

When explaining `Render(path)`, show the contract generating its own SVG dashboard.

When explaining composability, animate the relationship between the two realms and the shared package.

When showing tests, display actual results.

Every animation must answer one question:

**Does this make the product easier to understand or its implementation easier to trust?**

If not, remove it.

The final video should feel like a carefully directed technical product launch, not an AI-generated slideshow.

Start by auditing the project, then implement, render, inspect, refine, and produce the final video.

Do not stop at planning. Execute the complete production workflow using the existing project and available assets.