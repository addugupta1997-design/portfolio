import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.locator("#contact").scrollIntoViewIfNeeded();
await page.waitForTimeout(800);

const probe = await page.evaluate(() => {
  const link = [...document.querySelectorAll("#contact a")].find(
    (a) => a.textContent?.trim().toLowerCase() === "email aditya",
  );
  if (!link) return { found: false };
  const r = link.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const hit = document.elementFromPoint(cx, cy);
  return {
    found: true,
    href: link.getAttribute("href"),
    center: [Math.round(cx), Math.round(cy)],
    hitTag: hit?.tagName,
    hitText: hit?.textContent?.trim().slice(0, 40),
    hitIsLinkOrChild: hit === link || link.contains(hit),
    hitClass: hit?.className?.toString?.().slice(0, 120),
  };
});
console.log(JSON.stringify(probe, null, 2));
await browser.close();
