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
  await page.waitForSelector("#work a", { timeout: 30000 });
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const m = await page.evaluate(() => {
    const section = document.querySelector("#work");
    const cards = [...section.querySelectorAll("a[href*='/work/'], a[href='#work']")];
    const numbers = [...section.querySelectorAll("p")]
      .map((p) => p.textContent.trim())
      .filter((t) => /^N°/.test(t));
    const titles = [...section.querySelectorAll("h3")].map((h) => h.textContent.trim());
    const images = [...section.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    const links = [...section.querySelectorAll("a[href^='http']")].map((a) => a.getAttribute("href"));
    return {
      titles,
      numbers,
      images,
      links,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#work").screenshot({ path: `screenshots/work-order-${name}.png` });
  console.log(name, JSON.stringify(m));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
