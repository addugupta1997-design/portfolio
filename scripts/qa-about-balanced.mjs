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
  await page.evaluate(() => document.querySelector("#about").scrollIntoView({ block: "start" }));
  await page.waitForTimeout(700);
  const top = await page.evaluate(() => {
    const section = document.querySelector("#about");
    const nav = document.querySelector("header");
    return {
      navBottom: Math.round(nav.getBoundingClientRect().bottom),
      eyebrowTop: Math.round(section.querySelector("p").getBoundingClientRect().top),
    };
  });
  await page.locator("#about .portrait-img").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const bottom = await page.evaluate(() => {
    const section = document.querySelector("#about");
    const img = section.querySelector(".portrait-img");
    const left = section.querySelector(".grid > div");
    const style = getComputedStyle(img);
    const ir = img.getBoundingClientRect();
    const lr = left.getBoundingClientRect();
    const sr = section.getBoundingClientRect();
    return {
      leftHeight: Math.round(lr.height),
      imageHeight: Math.round(ir.height),
      imageWidth: Math.round(ir.width),
      heightDelta: Math.round(ir.height - lr.height),
      imageBottomGap: Math.round(sr.bottom - ir.bottom),
      mask: style.maskImage,
      filter: style.filter,
      objectPosition: style.objectPosition,
      borderWidth: style.borderTopWidth,
      pillars: section.querySelectorAll(".principle-card").length,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#about").screenshot({ path: `screenshots/about-balanced-${name}.png` });
  console.log(name, JSON.stringify({ ...top, navToEyebrow: top.eyebrowTop - top.navBottom, ...bottom }));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
