import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

async function cometCount(sectionId, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(() => {
    window.__gradients = 0;
    const original = CanvasRenderingContext2D.prototype.createLinearGradient;
    CanvasRenderingContext2D.prototype.createLinearGradient = function (...args) {
      if (this.canvas.classList.contains("contact-space-canvas")) window.__gradients += 1;
      return original.apply(this, args);
    };
  });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`[${sectionId}] ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => errors.push(`[${sectionId}] ${e.message.slice(0, 200)}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector(`#${sectionId} .contact-space-canvas`, { timeout: 45000 });
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
  await page.locator(`#${sectionId}`).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window.__gradients = 0));
  await page.waitForTimeout(8000);
  const count = await page.evaluate(() => window.__gradients);
  await context.close();
  return count;
}

for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message.slice(0, 200)}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector("#home .contact-space-canvas", { timeout: 45000 });
  await page.waitForTimeout(4000);
  const hitResults = {};
  for (const [key, selector] of [
    ["cta", '#home a[href="#work"]'],
    ["connect", '#home a[href="#contact"]'],
    ["toggle", '#home button[aria-label*="Switch to"]'],
  ]) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    hitResults[key] = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      const r = el.getBoundingClientRect();
      const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return target === el || el.contains(target);
    }, selector);
  }
  const state = await page.evaluate(() => {
    const section = document.querySelector("#home");
    const canvas = section.querySelector(".contact-space-canvas");
    const glow = section.querySelector(".contact-glow");
    const cs = getComputedStyle(canvas);
    const hit = (selector) => {
      const el = section.querySelector(selector);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return target === el || el.contains(target);
    };
    return {
      canvas: !!canvas,
      glow: !!glow,
      canvasPointerEvents: cs.pointerEvents,
      canvasZ: cs.zIndex,
      glowPointerEvents: glow ? getComputedStyle(glow).pointerEvents : null,
      sectionOverflow: cs.overflow,
      ctaHittable: null,
      connectHittable: null,
      toggleHittable: null,
      heading: section.querySelector("h1")?.textContent?.trim(),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  await page.locator("#home").screenshot({ path: `screenshots/hero-space-${name}.png` });
  console.log(name, JSON.stringify({ ...state, ...hitResults }));
  await page.close();
}

const heroComets = await cometCount("home", 1440, 900);
const contactComets = await cometCount("contact", 1440, 900);
console.log("comets in 8s — hero:", heroComets, "contact:", contactComets);
await browser.close();
console.log("console errors:", errors.length ? errors : "none");
