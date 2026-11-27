import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

for (const [name, width, height] of [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const result = await page.evaluate(() => {
    const section = document.querySelector("#contact");
    const labels = ["email aditya", "github", "linkedin"];
    const buttons = [...section.querySelectorAll("a")].filter((a) =>
      labels.includes(a.textContent?.trim().toLowerCase() ?? ""),
    );
    const details = buttons.map((a) => {
      const r = a.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      return {
        label: a.textContent.trim(),
        href: a.getAttribute("href"),
        target: a.getAttribute("target"),
        rel: a.getAttribute("rel"),
        hittable: hit === a || a.contains(hit),
        hitTag: hit?.tagName,
        box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      };
    });
    const hasCopy = [...section.querySelectorAll("button, a")].some((el) =>
      /copy email/i.test(el.textContent ?? ""),
    );
    const row = buttons[0]?.parentElement;
    const rowRect = row?.getBoundingClientRect();
    return {
      buttons: details,
      hasCopyEmail: hasCopy,
      rowOverflowsDoc: rowRect ? rowRect.right > document.documentElement.clientWidth : null,
      docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  await page.locator("#contact").screenshot({ path: `screenshots/contact-buttons-${name}.png` });
  console.log(name, JSON.stringify(result));
  await page.close();
}
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
