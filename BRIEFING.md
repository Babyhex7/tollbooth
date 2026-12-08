# 🛣️ TOLLBOOTH — Pay-per-Call Payment Rail for AI Agents on Gno.land

> Submission untuk **Gnome Tavern Hackathon (Gno.land × DoraHacks)**
> Deadline: **18 Des 2026, 01:00 UTC (08:00 WIB)** · Prize pool \$40k GNOT (1st \$2k, 2nd \$1k, 14× Builder Award \$500, + Retention hingga 4×)
> Nama proyek **tidak boleh diawali "Gno"** (risiko diskualifikasi). "Tollbooth" aman.

---

## 1. One-liner
**"E-money prabayar untuk AI agent."** Deposit GNOT sekali, lalu agent membayar API/tool apa pun *per panggilan* secara otomatis, dengan meteran live yang dirender langsung dari smart contract (`gnoweb` SVG).

## 2. Masalah
- AI agent tidak bisa membayar sendiri: harus daftar akun, kartu kredit, API key per layanan.
- Penyedia API kecil sulit monetisasi per-call (biaya payment gateway > harga call).
- Belum ada primitive on-chain di Gno.land untuk *metered billing* yang reusable.

## 3. Solusi
Empat lapis (versi God Tier):
1. **`p/` package (library reusable)** — logika metering: saldo prabayar, tarif, otorisasi, settlement.
2. **`r/` realm (aplikasi)** — deposit/withdraw, daftar provider, charge per call, halaman `Render()` berisi dashboard SVG.
3. **Bridge MCP + protokol 402** — agent memanggil tool; API membalas `402 Payment Required` (challenge: provider, amount, callID) → bridge otomatis `Charge` on-chain → agent ulangi request dengan `callID` → API **verifikasi ke chain** bahwa sudah dibayar → data dikembalikan (trustless, API tidak perlu percaya bridge).
4. **Paywall SDK (DX 5 baris)** — middleware kecil (Go/TS) agar provider Web2/MCP server bisa memasang paywall Tollbooth tanpa paham internal Gno.

## 3b. Upgrade God Tier (wajib, bagian dari scope)
1. **Alur 402 Challenge → Pay → Verify** (lihat butir 3 di §3).
2. **Composability nyata**: realm contoh kedua (`r/<ns>/premiumprompts`, registry prompt/oracle berbayar) yang meng-`import` `p/meter` → bukti adopsi & retention.
3. **Agent guardrail demo**: skenario agent "nakal/boros" (melebihi `MaxPerCall`/`DailyCap`) ditolak kontrak; ada di test dan video.
4. **Paywall SDK/middleware** untuk provider (DX 5 baris).
5. **Video otomatis**: Playwright (rekam skenario demo nyata) + Remotion (intro, diagram animasi, zoom/highlight, caption, voice-over) → render `.mp4` < 2 menit, tanpa rekam manual.

## 4. Kenapa ini menang (mapping ke kriteria juri)
| Kriteria | Cara kita menjawab |
|---|---|
| **Technical Quality (40%)** | Package `p/` + realm `r/` terpisah, test `_test.gno` lengkap (edge case: overflow, unauthorized, saldo kurang, double-charge, replay) |
| **Wow / UX** | Dashboard SVG live dari `Render()`: gauge saldo, bar usage, log call terakhir — tanpa backend |
| **Relevansi Gno** | Pakai fitur khas Gno: `Render(path)`, realm state, package import antar-realm |
| **Adopsi (Retention)** | Package di-import project lain; tiap call agent = 1 tx langsung ke realm (target 500 tx @3 bln) |
| **Anti-tabrakan** | BountyForge=escrow, Errand=A2A board, Cube Arena/Tavern Trivia=game → jalur *metering* kosong |

## 5. Arsitektur

```
 ┌────────────┐  1. call tool   ┌──────────────┐  2. Charge(provider,n)  ┌─────────────────────┐
 │  AI Agent  │ ──────────────► │  MCP Bridge  │ ──────────────────────► │ r/tollbooth (realm) │
 │ (IDE/LLM)  │ ◄────────────── │ (Go/TS tiny) │ ◄────────────────────── │  + p/meter (package)│
 └────────────┘  5. result      └──────┬───────┘  3. ok / insufficient   └─────────┬───────────┘
                                       │ 4. forward (only if paid)                 │ Render()
                                       ▼                                           ▼
                                ┌──────────────┐                           ┌────────────────┐
                                │ Demo Paid API│                           │ gnoweb dashboard│
                                └──────────────┘                           │ (SVG live)     │
                                                                           └────────────────┘
```

### Model pembayaran (sederhana & aman)
- **Prepaid balance**: user `Deposit()` GNOT → saldo internal per address.
- **Allowance per agent**: user `Authorize(agentAddr, maxPerCall, dailyCap)` → agent hanya bisa menarik dalam batas (cegah drain).
- **Charge**: `Charge(provider, units, callID)` dipanggil oleh agent/bridge; potong saldo, kredit ke saldo provider. `callID` unik → anti-replay.
- **Provider**: `RegisterProvider(name, pricePerUnit)`; `ClaimEarnings()` untuk tarik pendapatan.
- **Fee protocol kecil (opsional, mis. 1%)** untuk narasi sustainability.

## 6. Spesifikasi Smart Contract

### `p/<ns>/meter` (package reusable)
```go
type Account struct { Balance int64; Spent int64; Calls int64 }
type Allowance struct { Agent std.Address; MaxPerCall, DailyCap, SpentToday int64; Day int64 }
type Ledger struct { /* avl.Tree address -> *Account, seen callIDs, allowances */ }

func (l *Ledger) Deposit(addr std.Address, amt int64)
func (l *Ledger) Authorize(owner, agent std.Address, maxPerCall, dailyCap int64)
func (l *Ledger) Charge(owner, agent, provider std.Address, amt int64, callID string) error
func (l *Ledger) Withdraw(addr std.Address, amt int64) error
```
Invarian wajib (dites): total saldo + fee == total deposit − total withdraw; saldo tidak pernah negatif; callID tidak bisa dipakai dua kali.

### `r/<ns>/tollbooth` (realm)
- Fungsi publik crossing: `Deposit()` (payable), `Withdraw(amt)`, `Authorize(...)`, `Revoke(agent)`, `RegisterProvider(...)`, `Charge(...)`, `ClaimEarnings()`.
- `Render(path)`:
  - `""` → ringkasan global + leaderboard provider
  - `"u/<addr>"` → dashboard user: gauge saldo SVG, bar usage 7 hari, log 20 call terakhir
  - `"p/<name>"` → halaman provider: harga, total call, earnings
- Event/log ring buffer (batasi ukuran, hindari state membengkak).

> ⚠️ Sintaks persis (`cur realm`, `std.OriginSend`, dll.) berbeda antar versi gnolang. **Hari 1: cek versi testnet & contoh realm resmi di repo `gnolang/gno` (`examples/`) dan sesuaikan.**

## 7. MCP Bridge & Demo API
- **MCP server minimal** (TypeScript atau Go) dengan 2 tool: `get_market_summary` (demo berbayar) dan `check_balance`.
- Tiap tool call: (1) hitung biaya, (2) kirim tx `Charge` via `gnokey`/gnoclient, (3) jika sukses jalankan logika tool, (4) return hasil + sisa saldo.
- **Demo Paid API**: endpoint sederhana (ringkasan data/teks) — isi tidak penting, yang dijual adalah *alur bayar*.
- Cek ketersediaan `gnomcp` resmi (dipromosikan panitia); jika ada, integrasikan langsung. Jika tidak stabil, fallback ke bridge buatan sendiri tetapi tetap sebut kompatibel MCP.

## 8. Dashboard `gnoweb` (bagian "wow")
- SVG dihasilkan string di `Render()`: 
  - **Gauge saldo** (arc), **bar chart** usage harian, **ticker** call terbaru berwarna per provider.
- Tema gelap bergaya "tavern/toll" biar nyambung dengan nama hackathon.
- Tanpa JS/backend: murni on-chain → ini nilai jual utama ke juri.

## 9. Rencana Eksekusi (urutan kerja, tanpa kompromi scope; hard deadline 18 Des 08:00 WIB)

> Struktur repo: `p/meter`, `r/tollbooth`, `r/premiumprompts`, `bridge/` (MCP + 402 + paywall SDK), `video/` (Playwright + Remotion), `README.md`, `LICENSE`.
> Urutan: toolchain → `p/meter` + test → realm + Render SVG → bridge 402 + SDK → realm kedua → video otomatis → README & submit (target submit ≥ 1 hari sebelum deadline).

| Hari | Target | Output |
|---|---|---|
| **D1 (8–9 Des)** | Setup toolchain, wallet testnet + faucet, jalankan contoh realm, pilih namespace | "Hello realm" live di testnet |
| **D2** | `p/meter`: Ledger, Deposit/Withdraw/Charge + unit test | test hijau |
| **D3** | Allowance, callID anti-replay, provider + earnings, fee | test edge case hijau |
| **D4** | Realm `r/tollbooth` + deploy testnet | realm live, bisa dipanggil via gnokey |
| **D5** | `Render()` SVG: gauge, bar, log | dashboard tampil di gnoweb |
| **D6** | MCP bridge + demo paid API | agent end-to-end berhasil bayar |
| **D7** | Hardening (keamanan, gas, batas state), README, diagram | siap review |
| **D8** | Rekam video demo, polish, buffer bug | video < 2 menit |
| **D9 (17 Des)** | **Submit di DoraHacks** (jangan tunggu menit akhir!) | BUIDL submitted |

## 10. Checklist Submission (wajib, kalau kurang = gugur)
- [ ] Deploy **live di Gno.land testnet** + link realm
- [ ] Repo publik (GitHub) dengan kode Gno asli
- [ ] README: masalah, arsitektur, cara jalankan, link deploy, screenshot
- [ ] **Demo video** end-to-end (< 2 menit)
- [ ] Nama proyek tanpa awalan "Gno"
- [ ] Test `_test.gno` lulus (`gno test`)
- [ ] Lisensi (MIT/Apache) + penjelasan roadmap retention

## 11. Skrip Video Demo (≤ 2 menit)
1. **0:00–0:15** Masalah: "AI agent tidak bisa bayar API sendiri."
2. **0:15–0:35** Buka dashboard gnoweb kosong → `Deposit 5 GNOT` → saldo naik di gauge.
3. **0:35–0:50** `Authorize` agent dengan cap harian.
4. **0:50–1:25** Di IDE, perintahkan agent: "ringkas pasar" → tool dipanggil → tx Charge → hasil keluar. Tampilkan terminal + hasil.
5. **1:25–1:45** Refresh gnoweb: saldo turun, bar usage naik, log call muncul; provider melihat earnings.
6. **1:45–2:00** Tunjukkan `p/meter` bisa di-import project lain + roadmap mainnet.

## 12. Strategi Retention (hadiah sampai \$8k)
- Publikasikan `p/meter` + dokumentasi 5 menit "cara pakai di realm kamu".
- Buat 1–2 contoh integrasi (mis. realm kecil lain yang menjual akses konten) → memenuhi "dipakai project lain".
- Ajak provider/teman memakai agar 50 unique address @3 bln; update publik 2×/bulan (X/Telegram).

## 13. Risiko & Mitigasi
| Risiko | Mitigasi |
|---|---|
| Sintaks/versi Gno berubah | Ikuti `examples/` repo resmi, pin versi, tes lebih awal |
| `gnomcp` tidak cocok | Fallback bridge sendiri |
| Gas / state membengkak | Ring buffer log, batasi history |
| Drain dana agent | Allowance + cap harian + revoke |
| Waktu mepet | Scope MVP dikunci (lihat §14), SVG sederhana dulu |

## 14. Scope (dikunci: semua wajib, tidak ada tanding/pengurangan)
**Wajib:** Ledger, Deposit/Withdraw/Charge, allowance, provider+earnings, anti-replay, Render dashboard SVG penuh, MCP tool berbayar dengan alur 402, paywall SDK, realm kedua pemakai `p/meter`, guardrail demo, test lengkap, video otomatis Playwright+Remotion.
**Nice-to-have:** streaming payment per detik, multi-token GRC20, fee protocol, leaderboard provider, SVG animasi.

## 15. Pitch Singkat (untuk deskripsi BUIDL)
> **Tollbooth** adalah payment rail prabayar untuk AI agent di Gno.land. Satu package reusable (`p/meter`) + satu realm yang menagih per panggilan, lengkap dengan dashboard SVG yang dirender langsung on-chain. Developer memonetisasi API dalam hitungan menit; agent membayar otomatis dalam batas yang ditentukan pemiliknya. Tanpa kartu kredit, tanpa API key, tanpa backend.

---
*Catatan: info hackathon bersumber dari halaman DoraHacks dan hasil pencarian; verifikasi ulang aturan, bobot juri, dan sintaks Gno terbaru sebelum coding.*
