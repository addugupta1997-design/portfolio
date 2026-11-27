import { chromium } from "playwright";

const url = "http://127.0.0.1:5173/";
const errors = [];

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
for (const [name, width, height] of [
  ["about-desktop", 1440, 900],
  ["about-mobile", 390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.locator("#about").screenshot({ path: `screenshots/${name}.png` });
  const metrics = await page.evaluate(() => {
    const about = document.querySelector("#about");
    const grid = about.querySelector(".grid");
    const slot = about.querySelector(".portrait-slot");
    const rows = about.querySelectorAll("ol li");
    const cs = getComputedStyle(grid);
    return {
      gridCols: cs.gridTemplateColumns,
      slot: slot ? { w: Math.round(slot.getBoundingClientRect().width), h: Math.round(slot.getBoundingClientRect().height) } : null,
      rows: rows.length,
      docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  console.log(name, JSON.stringify(metrics));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
