import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.locator("#contact").scrollIntoViewIfNeeded();
await page.waitForSelector("#contact .contact-blackhole-canvas canvas", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1000);

const metrics = await page.evaluate(() => {
  const section = document.querySelector("#contact");
  const note = [...section.querySelectorAll("p")].at(-1);
  const footer = document.querySelector("footer");
  const sr = section.getBoundingClientRect();
  const nr = note.getBoundingClientRect();
  const fr = footer.getBoundingClientRect();
  return {
    sectionH: Math.round(sr.height),
    noteToFooterGap: Math.round(fr.top - nr.bottom),
    sectionBottomToFooter: Math.round(fr.top - sr.bottom),
  };
});
console.log(JSON.stringify(metrics));

// sample frames to catch comets
for (let i = 0; i < 3; i++) {
  await page.screenshot({ path: `screenshots/contact-comet-${i}.png` });
  await page.waitForTimeout(2600);
}
console.log("console errors:", errors.length ? errors : "none");
await browser.close();
