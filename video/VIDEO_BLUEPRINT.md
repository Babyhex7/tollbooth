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
