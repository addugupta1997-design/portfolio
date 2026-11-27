import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

for (const [name, width, height] of [
  ["contact-desktop", 1440, 900],
  ["contact-mobile", 390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  // cold loads need time for the lazy black-hole chunk
  await page.waitForSelector("#contact .contact-blackhole-canvas canvas", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const before = await page.evaluate(() => {
    const section = document.querySelector("#contact");
    const rect = section.getBoundingClientRect();
    const space = section.querySelector(".contact-space-canvas");
    return {
      id: section.id,
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
      blackHoleCanvas: !!section.querySelector(".contact-blackhole-canvas canvas"),
      fallback: !!section.querySelector(".contact-blackhole-canvas") === false,
      spaceSize: space ? [Math.round(space.getBoundingClientRect().width), Math.round(space.getBoundingClientRect().height)] : null,
      pxBefore: section.style.getPropertyValue("--px"),
    };
  });
  await page.mouse.move(width * 0.7, height * 0.4);
  await page.waitForTimeout(500);
  const px = await page.evaluate(() => document.querySelector("#contact").style.getPropertyValue("--px"));
  await page.locator("#contact").screenshot({ path: `screenshots/${name}.png` });
  console.log(name, JSON.stringify({ ...before, pxAfterMove: px }));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
