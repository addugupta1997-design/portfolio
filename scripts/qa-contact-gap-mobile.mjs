import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.locator("#contact").scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);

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
    docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});
console.log(JSON.stringify(metrics));
await page.locator("#contact").screenshot({ path: "screenshots/contact-mobile-gap.png" });
console.log("console errors:", errors.length ? errors : "none");
await browser.close();
