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
    const right = left.nextElementSibling;
    const img = s.querySelector(".portrait-img");
    const style = getComputedStyle(s);
    const is = getComputedStyle(img);
    const sr = s.getBoundingClientRect();
    const lr = left.getBoundingClientRect();
    const rr = right.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    return {
      aboutPad: [style.paddingTop, style.paddingBottom],
      workPad: [getComputedStyle(document.querySelector("#work")).paddingTop, getComputedStyle(document.querySelector("#work")).paddingBottom],
      image: [Math.round(ir.width), Math.round(ir.height)],
      leftHeight: Math.round(lr.height),
      rightHeight: Math.round(rr.height),
      imageBottomGap: Math.round(sr.bottom - ir.bottom),
      overlapLeft: Math.round(lr.right - ir.left),
      mask: is.maskImage,
      filter: is.filter,
      objectPosition: is.objectPosition,
      borderWidth: is.borderTopWidth,
      pillars: s.querySelectorAll(".principle-card").length,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#about").screenshot({ path: `screenshots/about-locked-${name}.png` });
  console.log(name, JSON.stringify(m));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
