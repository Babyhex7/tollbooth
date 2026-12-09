import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const RAW_DIR = path.join(ROOT, ".tmp-raw-clips");
const OUT_DIR = path.join(ROOT, "public", "clips");

const VERCEL_URL = "https://tollbooth-three.vercel.app";
const GNOWEB_TOLLBOOTH =
  "https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/tollbooth";
const GNOWEB_PROMPTS =
  "https://onyx.testnets.gno.land/r/g1ydke2t90zn40l99x9uyyc83my5wh2vwvw5f4rx/premiumprompts";

const CURSOR_SCRIPT = `
(() => {
  const init = () => {
    if (document.getElementById("__tb_cursor")) return;
    const dot = document.createElement("div");
    dot.id = "__tb_cursor";
    Object.assign(dot.style, {
      position: "fixed",
      left: "-40px",
      top: "-40px",
      width: "18px",
      height: "18px",
      borderRadius: "9999px",
      border: "2px solid #0B5D4B",
      background: "rgba(22, 160, 133, 0.22)",
      pointerEvents: "none",
      zIndex: "2147483647",
      transform: "translate(-50%, -50%)",
      transition: "width 120ms ease, height 120ms ease, background 120ms ease",
    });
    document.body.appendChild(dot);
    window.addEventListener("mousemove", (e) => {
      dot.style.left = e.clientX + "px";
      dot.style.top = e.clientY + "px";
    }, { passive: true });
    window.addEventListener("mousedown", () => {
      dot.style.width = "26px";
      dot.style.height = "26px";
      dot.style.background = "rgba(22, 160, 133, 0.42)";
    }, { passive: true });
    window.addEventListener("mouseup", () => {
      dot.style.width = "18px";
      dot.style.height = "18px";
      dot.style.background = "rgba(22, 160, 133, 0.22)";
    }, { passive: true });
  };
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
`;

async function smoothClick(page: Page, selector: string, pauseAfterMs = 1200) {
  const loc = page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 15_000 });
  const box = await loc.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 22 });
    await page.waitForTimeout(180);
    await page.mouse.down();
    await page.waitForTimeout(90);
    await page.mouse.up();
  } else {
    await loc.click();
  }
  await page.waitForTimeout(pauseAfterMs);
}

async function smoothScroll(page: Page, targetY: number, steps = 28, stepDelay = 32) {
  const startY = await page.evaluate(() => window.scrollY);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const y = Math.round(startY + (targetY - startY) * ease);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(stepDelay);
  }
}

function toMp4(inputWebm: string, outputMp4: string) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      inputWebm,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-r",
      "30",
      "-vf",
      "scale=1920:1080:flags=lanczos",
      "-an",
      "-movflags",
      "+faststart",
      outputMp4,
    ],
    { stdio: "inherit" },
  );
}

async function recordClip(name: string, fn: (page: Page) => Promise<void>) {
  console.log(`\n==> Recording ${name}...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    recordVideo: { dir: RAW_DIR, size: { width: 1920, height: 1080 } },
  });
  await context.addInitScript(CURSOR_SCRIPT);
  const page = await context.newPage();

  try {
    await fn(page);
  } finally {
    const video = page.video();
    await page.close();
    await context.close();
    await browser.close();
    if (!video) throw new Error(`No video recorded for ${name}`);
    const webmPath = await video.path();
    const outPath = path.join(OUT_DIR, name);
    toMp4(webmPath, outPath);
    console.log(`==> Saved ${outPath}`);
  }
}

async function main() {
  rmSync(RAW_DIR, { recursive: true, force: true });
  mkdirSync(RAW_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  // Clip 1: Landing Hero HTTP 402 Simulator -> Dashboard Live (onyx-1) -> Marketplace -> Providers (~26s)
  await recordClip("clip-01-landing-live.mp4", async (page) => {
    await page.goto(VERCEL_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1600);
    await smoothScroll(page, 260, 24, 28);
    await page.waitForTimeout(900);

    const tabs = page.locator('[role="tab"]');
    const count = await tabs.count();
    for (let i = 1; i < count; i++) {
      const box = await tabs.nth(i).boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
        await page.waitForTimeout(120);
        await tabs.nth(i).click();
        await page.waitForTimeout(2100);
      }
    }

    await smoothScroll(page, 0, 16, 22);
    await page.waitForTimeout(500);
    await smoothClick(page, 'a[href="/app"]', 2200);

    // Switch network mode to Live (onyx-1)
    await smoothClick(page, 'button:has-text("Live")', 2600);

    // Visit Marketplace (Read from chain)
    await smoothClick(page, 'a[href="/app/marketplace"]', 3400);

    // Visit Providers (live on-chain providers)
    await smoothClick(page, 'a[href="/app/providers"]', 3200);
  });

  // Clip 2: On-Chain Guardrails — Agents (MaxPerCall / DailyCap) -> Transactions -> Rejected (~23s)
  await recordClip("clip-02-guardrails.mp4", async (page) => {
    await page.goto(`${VERCEL_URL}/app/agents`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2600);
    await smoothScroll(page, 220, 24, 30);
    await page.waitForTimeout(2400);
    await smoothScroll(page, 0, 18, 25);
    await page.waitForTimeout(1000);

    await smoothClick(page, 'a[href="/app/transactions"]', 2400);
    await smoothClick(page, 'button:has-text("Rejected")', 2800);

    // Click first visible transaction row or button to inspect rejection reason
    const rowBtn = page.locator("tbody tr, ul li button, table tbody tr").first();
    if (await rowBtn.isVisible().catch(() => false)) {
      const box = await rowBtn.boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width * 0.35, box.y + box.height / 2, { steps: 20 });
        await page.waitForTimeout(200);
        await rowBtn.click();
        await page.waitForTimeout(3800);
      }
    } else {
      await page.waitForTimeout(3500);
    }
    await page.waitForTimeout(2000);
  });

  // Clip 3: Live gnoweb SVG Telemetry on Onyx Testnet (~25s)
  await recordClip("clip-03-gnoweb-onyx.mp4", async (page) => {
    await page.goto(GNOWEB_TOLLBOOTH, { waitUntil: "networkidle" });
    await page.waitForTimeout(6500);
    await smoothScroll(page, 240, 32, 34);
    await page.waitForTimeout(4500);
    await smoothScroll(page, 540, 32, 34);
    await page.waitForTimeout(5500);
    await smoothScroll(page, 0, 26, 30);
    await page.waitForTimeout(3500);
  });

  // Clip 4: Second Live Realm (r/premiumprompts) + Source Import of p/meter (~22s)
  await recordClip("clip-04-premiumprompts.mp4", async (page) => {
    await page.goto(GNOWEB_PROMPTS, { waitUntil: "networkidle" });
    await page.waitForTimeout(5500);
    await page.goto(`${GNOWEB_PROMPTS}$source`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3500);
    // Open premiumprompts.gno if listed
    const link = page.locator('a:has-text("premiumprompts.gno")').first();
    if (await link.isVisible().catch(() => false)) {
      await smoothClick(page, 'a:has-text("premiumprompts.gno")', 5500);
    } else {
      await smoothScroll(page, 220, 24, 30);
      await page.waitForTimeout(5000);
    }
    await page.waitForTimeout(3000);
  });

  rmSync(RAW_DIR, { recursive: true, force: true });
  console.log("\nAll 4 live clips captured and normalized to 1920x1080 @ 30fps H.264.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
