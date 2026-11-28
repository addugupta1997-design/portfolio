import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

for (const [name, width, height] of [["desktop", 1440, 900], ["tablet", 820, 1180], ["mobile", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("#about .portrait-img", { timeout: 30000 });
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
  await page.locator("#about .portrait-img").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    const s = document.querySelector("#about");
    const left = s.querySelector(".grid > div");
    const img = s.querySelector(".portrait-img");
    const ss = getComputedStyle(s);
    const is = getComputedStyle(img);
    const sr = s.getBoundingClientRect();
    const lr = left.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const contentRight = sr.right - parseFloat(getComputedStyle(s.firstElementChild).paddingRight);
    return {
      pad: [ss.paddingTop, ss.paddingBottom],
      padRight: getComputedStyle(s.firstElementChild).paddingRight,
      image: [Math.round(ir.width), Math.round(ir.height)],
      imageBottomGap: Math.round(sr.bottom - ir.bottom),
      insetFromContentRight: Math.round(contentRight - ir.right),
      gapFromLeftColumn: Math.round(ir.left - lr.right),
      sideBySide: ir.left > lr.right,
      mask: is.maskImage,
      filter: is.filter,
      borderWidth: is.borderTopWidth,
      pillars: s.querySelectorAll(".principle-card").length,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#about").screenshot({ path: `screenshots/about-shift-${name}.png` });
  console.log(name, JSON.stringify(m));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
