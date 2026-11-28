import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const EMAIL = "addugupta1997@gmail.com";
const errors = [];

async function setup(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
    ...options,
  });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector('#contact button[aria-label="Copy email address"]', { timeout: 30000 });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(12000);
  return { context, page };
}

const { context, page } = await setup();
const buttonsBefore = await page.evaluate(() =>
  [...document.querySelectorAll("#contact a")].map((a) => [a.textContent.trim(), a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]),
);
const heightBefore = await page.evaluate(() => document.documentElement.scrollHeight);
const copyButton = page.locator('#contact button[aria-label="Copy email address"]');
await copyButton.click();
await page.waitForTimeout(250);
const afterClick = await page.evaluate(async () => {
  const toast = document.querySelector('[role="status"]');
  const tr = toast?.getBoundingClientRect();
  const btnRects = [...document.querySelectorAll("#contact a")].map((a) => a.getBoundingClientRect());
  const hole = document.querySelector("#contact .contact-blackhole-canvas canvas")?.getBoundingClientRect();
  const overlap = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  return {
    toastText: toast?.textContent?.trim(),
    toastVisible: !!toast,
    toastOverlapsButton: btnRects.some((r) => overlap(tr, r)),
    toastOverlapsBlackHole: overlap(tr, hole),
    docHeight: document.documentElement.scrollHeight,
    text: document.querySelector('#contact button[aria-label="Copy email address"]')?.textContent?.trim(),
  };
});
const clipboard = await page.evaluate(() => navigator.clipboard.readText());
await page.waitForTimeout(2400);
const dismissed = await page.evaluate(() => !document.querySelector('[role="status"]'));
// click twice quickly to verify the timer resets
await copyButton.click();
await page.waitForTimeout(1000);
await copyButton.click();
await page.waitForTimeout(1800);
const stillThere = await page.evaluate(() => !!document.querySelector('[role="status"]'));
console.log("clipboard:", clipboard, "matches:", clipboard === EMAIL);
console.log("afterClick:", JSON.stringify({ ...afterClick, heightBefore, heightUnchanged: afterClick.docHeight === heightBefore }));
console.log("dismissedAfter2.4s:", dismissed, "stillVisibleAfterRapidReclick:", stillThere);
console.log("buttons:", JSON.stringify(buttonsBefore));
await page.locator("#contact").screenshot({ path: "screenshots/contact-copy-toast.png" });
await context.close();

// fallback path: clipboard API rejects
const fallback = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: [] });
await fallback.addInitScript(() => {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: () => Promise.reject(new Error("blocked")) },
  });
});
const fp = await fallback.newPage();
fp.on("pageerror", (e) => errors.push(`[fallback] ${e.message}`));
await fp.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
await fp.waitForSelector('#contact button[aria-label="Copy email address"]', { timeout: 30000 });
await fp.locator("#contact").scrollIntoViewIfNeeded();
await fp.waitForTimeout(7000);
await fp.locator('#contact button[aria-label="Copy email address"]').click();
await fp.waitForTimeout(300);
console.log("fallback toast:", JSON.stringify(await fp.evaluate(() => ({
  visible: !!document.querySelector('[role="status"]'),
  text: document.querySelector('[role="status"]')?.textContent?.trim(),
  overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
}))));
await fallback.close();

await browser.close();
console.log("console errors:", errors.length ? errors : "none");
