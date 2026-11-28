import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath:
    "C:\\Users\\dell\\AppData\\Local\\ms-playwright\\chromium-1243\\chrome-win64\\chrome.exe",
});
const errors = [];

async function open(name, options = {}) {
  const page = await browser.newPage({ viewport: options.viewport ?? { width: 1440, height: 900 }, ...options });
  page.on("console", (m) => m.type() === "error" && errors.push(`[${name}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector(".tool-plate", { timeout: 30000 });
  await page.locator("#toolkit").scrollIntoViewIfNeeded();
  await page.waitForTimeout(6000);
  return page;
}

const read = (page) =>
  page.evaluate(() => {
    const plates = [...document.querySelectorAll(".tool-plate")];
    const deck = document.querySelector(".toolkit-deck");
    const first = plates[0];
    const note = first?.querySelector(".tool-plate-note");
    const sweep = document.querySelector(".toolkit-entry-sweep");
    const grid = document.querySelector(".toolkit-plates");
    return {
      groups: [...document.querySelectorAll(".toolkit-group h3")].map((h) => h.textContent.trim()),
      names: plates.map((p) => p.querySelector("h4")?.textContent?.trim()),
      notes: plates.map((p) => p.querySelector(".tool-plate-note")?.textContent?.trim()),
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      plateTransform: getComputedStyle(first).transform,
      plateAnimation: getComputedStyle(first).animationName,
      noteColor: getComputedStyle(note).color,
      deckX: deck.style.getPropertyValue("--deck-x"),
      deckY: deck.style.getPropertyValue("--deck-y"),
      deckTransform: getComputedStyle(deck).transform,
      sweepActive: sweep.classList.contains("is-active"),
      sweepIterations: getComputedStyle(sweep).animationIterationCount,
      minHeight: Math.round(first.getBoundingClientRect().height),
      docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

// Desktop
const desktop = await open("desktop");
const d0 = await read(desktop);
const box = await desktop.locator("#toolkit").boundingBox();
await desktop.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
await desktop.waitForTimeout(600);
const d1 = await read(desktop);
await desktop.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
await desktop.locator("#toolkit").scrollIntoViewIfNeeded();
await desktop.waitForTimeout(300);
const center = await desktop.locator(".tool-plate").first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
});
await desktop.mouse.move(center[0], center[1]);
await desktop.waitForTimeout(300);
const d2 = await read(desktop);
await desktop.getByRole("tab", { name: /^Creative tools \[02\]/ }).click();
await desktop.waitForTimeout(500);
const d3 = await read(desktop);
await desktop.locator("#toolkit").screenshot({ path: "screenshots/toolkit-plates-desktop.png" });
console.log("desktop:", JSON.stringify({ d0, d1, d2, d3 }));
await desktop.close();

// Mobile widths
for (const [name, width] of [["m390", 390], ["m360", 360]]) {
  const page = await open(name, {
    viewport: { width, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const m = await read(page);
  await page.locator("#toolkit").screenshot({ path: `screenshots/toolkit-plates-${name}.png` });
  console.log(name, JSON.stringify(m));
  await page.close();
}

// Reduced motion
const reduced = await open("reduced", { reducedMotion: "reduce" });
const r0 = await read(reduced);
await reduced.getByRole("tab", { name: /^AI & workflows \[03\]/ }).click();
await reduced.waitForTimeout(400);
const r1 = await read(reduced);
console.log("reduced:", JSON.stringify({ r0, r1 }));
await reduced.locator("#toolkit").screenshot({ path: "screenshots/toolkit-plates-reduced.png" });
await reduced.close();

await browser.close();
console.log("console errors:", errors.length ? errors : "none");
