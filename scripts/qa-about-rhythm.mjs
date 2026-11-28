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
  await page.waitForSelector("#about .portrait-img", { timeout: 30000 });
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
  await page.evaluate(() => document.querySelector("#about").scrollIntoView({ block: "start" }));
  await page.waitForTimeout(700);
  const top = await page.evaluate(() => {
    const s = document.querySelector("#about");
    return {
      aboutPadTop: getComputedStyle(s.firstElementChild).paddingTop,
      workPadTop: getComputedStyle(document.querySelector("#work")).paddingTop,
      toolkitPadTop: getComputedStyle(document.querySelector("#toolkit")).paddingTop,
    };
  });
  await page.locator("#about .portrait-img").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const rest = await page.evaluate(() => {
    const s = document.querySelector("#about");
    const left = s.querySelector(".grid > div");
    const img = s.querySelector(".portrait-img");
    const pillars = s.querySelector("ol");
    const sr = s.getBoundingClientRect();
    const lr = left.getBoundingClientRect();
    const pr = pillars.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const eyebrow = s.querySelector("p").getBoundingClientRect();
    const style = getComputedStyle(img);
    return {
      leftPadBottom: getComputedStyle(left).paddingBottom,
      contentHeight: Math.round(pr.bottom - eyebrow.top),
      imageHeight: Math.round(ir.height),
      imageBottomGap: Math.round(sr.bottom - ir.bottom),
      pillarToSectionBottom: Math.round(sr.bottom - pr.bottom),
      mask: style.maskImage,
      filter: style.filter,
      borderWidth: style.borderTopWidth,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#about").screenshot({ path: `screenshots/about-rhythm-${name}.png` });
  console.log(name, JSON.stringify({ ...top, ...rest }));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
