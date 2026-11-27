import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const metrics = await page.evaluate(() => {
  const cap = document.querySelectorAll("#home .mt-5")[0];
  const r = cap.getBoundingClientRect();
  const kids = [...cap.children].map((e) => {
    const b = e.getBoundingClientRect();
    return { x: Math.round(b.x), right: Math.round(b.right), y: Math.round(b.y), bottom: Math.round(b.bottom) };
  });
  const visual = document.querySelector(".metal-form-canvas").parentElement.getBoundingClientRect();
  return {
    capCenter: Math.round((r.x + r.right) / 2),
    groupCenter: Math.round((kids[0].x + kids[kids.length - 1].right) / 2),
    visualCenter: Math.round((visual.x + visual.right) / 2),
    singleLine:
      Math.max(...kids.map((k) => k.bottom)) - Math.min(...kids.map((k) => k.y)) <= 46,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});
console.log(JSON.stringify(metrics), "errors:", errors.length ? errors : "none");
// center the hero visual column in the viewport, then plain viewport screenshot
await page.evaluate(() => {
  const cap = document.querySelectorAll("#home .mt-5")[0];
  const col = cap.parentElement;
  const r = col.getBoundingClientRect();
  window.scrollBy(0, r.top - (innerHeight - r.height) / 2);
});
await page.waitForTimeout(500);
await page.screenshot({ path: "screenshots/hero-caption-desktop.png" });
await browser.close();
