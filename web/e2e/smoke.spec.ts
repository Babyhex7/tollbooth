import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/app",
  "/app/wallet",
  "/app/agents",
  "/app/marketplace",
  "/app/marketplace/market-intel",
  "/app/providers",
  "/app/transactions",
  "/app/analytics",
  "/app/developer",
  "/app/settings",
];

test("all routes render cleanly without console or page errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  for (const route of ROUTES) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("body")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("key user flows + live RPC mode + desktop & mobile screenshots", async ({ page }) => {
  // Desktop screenshots
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Let your agents pay per call/i })).toBeVisible();
  await page.screenshot({ path: "screenshots/landing-desktop.png", fullPage: true });

  await page.goto("/app", { waitUntil: "networkidle" });
  await expect(page.getByText("14.85 GNOT").first()).toBeVisible();
  await page.screenshot({ path: "screenshots/overview-desktop.png" });

  // Deposit flow in Demo mode
  await page.goto("/app/wallet", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Deposit GNOT/i }).click();
  await page.getByLabel("Amount (GNOT)").fill("2");
  await page.getByRole("button", { name: /Review deposit/i }).click();
  await page.getByRole("button", { name: /Confirm transaction/i }).click();
  await expect(page.getByText("Deposit confirmed")).toBeVisible();
  await page.getByRole("button", { name: /Done/i }).click();

  // Authorize agent Zod validation + submission
  await page.goto("/app/agents", { waitUntil: "networkidle" });
  await page.screenshot({ path: "screenshots/agents-desktop.png" });
  await page.getByRole("button", { name: /Authorize agent/i }).first().click();
  await page.getByLabel("Agent name").fill("Smoke-Agent");
  await page.getByLabel(/Agent wallet address/i).fill("bad-addr");
  await page.getByRole("button", { name: /Review limits/i }).click();
  await expect(page.getByText(/Must be a valid Gno address/i)).toBeVisible();
  await page.getByLabel(/Agent wallet address/i).fill("g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5");
  await page.getByRole("button", { name: /Review limits/i }).click();
  await expect(page.getByText("Limits to sign")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: /Authorize agent/i }).click();

  // Marketplace search & filter
  await page.goto("/app/marketplace", { waitUntil: "networkidle" });
  await page.screenshot({ path: "screenshots/marketplace-desktop.png" });
  await page.getByPlaceholder(/Search APIs/i).fill("Translation");
  await expect(page.getByText("AI Translation").first()).toBeVisible();

  // Transaction detail modal
  await page.goto("/app/transactions", { waitUntil: "networkidle" });
  await page.locator("tbody tr").first().click();
  await expect(page.getByText("Transaction details")).toBeVisible();
  await page.getByRole("button", { name: /Close dialog/i }).click();

  // Live mode toggle -> real on-chain read against gnodev if running
  await page.goto("/app", { waitUntil: "networkidle" });
  await page.getByRole("group", { name: "Network mode" }).getByRole("button", { name: /Live/i }).click();
  await page.waitForTimeout(800);
  await expect(page.getByText(/Chain: dev|RPC Offline/i)).toBeVisible();

  // Mobile screenshots
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "screenshots/landing-mobile.png" });
  await page.goto("/app", { waitUntil: "networkidle" });
  await page.screenshot({ path: "screenshots/overview-mobile.png" });
});
