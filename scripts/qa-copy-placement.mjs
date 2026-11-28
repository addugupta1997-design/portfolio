import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, permissions: ["clipboard-write"] });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector('#contact button[aria-label="Copy email address"]', { timeout: 30000 });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(12000);
  const heightBefore = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.locator('#contact button[aria-label="Copy email address"]').click();
  await page.waitForTimeout(300);
  const m = await page.evaluate((heightBefore) => {
    const toast = document.querySelector('[role="status"]').getBoundingClientRect();
    const overlap = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    return {
      overlapsButtons: [...document.querySelectorAll("#contact a")].some((a) => overlap(toast, a.getBoundingClientRect())),
      overlapsBlackHole: overlap(toast, document.querySelector("#contact .contact-blackhole-canvas canvas")?.getBoundingClientRect()),
      toastRect: [Math.round(toast.left), Math.round(toast.top), Math.round(toast.width), Math.round(toast.height)],
      docHeightUnchanged: document.documentElement.scrollHeight === heightBefore,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  }, heightBefore);
  await page.screenshot({ path: `screenshots/contact-copy-${name}.png` });
  console.log(name, JSON.stringify(m));
  await context.close();
}
await browser.close();
