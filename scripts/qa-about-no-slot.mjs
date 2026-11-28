import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("#about h2", { timeout: 30000 });
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const state = await page.evaluate(() => ({
    portraitSlotGone: !document.querySelector(".portrait-slot"),
    placeholderGone: !/image placeholder|portrait \/ 01/i.test(document.querySelector("#about")?.textContent ?? ""),
    pillars: document.querySelectorAll("#about .principle-card").length,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  await page.locator("#about").screenshot({ path: `screenshots/about-no-slot-${name}.png` });
  console.log(name, JSON.stringify(state));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
