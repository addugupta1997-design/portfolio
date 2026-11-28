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
  await page.waitForTimeout(6000);
  // Wait until React handlers are live (the router resets scroll during hydration).
  for (let i = 0; i < 40; i++) {
    await page.getByRole("tab", { name: /^Development \[03\]/ }).click();
    await page.waitForTimeout(150);
    const groups = await page.evaluate(() => document.querySelectorAll(".toolkit-group").length);
    if (groups === 1) {
      await page.getByRole("tab", { name: /^All \[08\]/ }).click();
      await page.waitForTimeout(250);
      break;
    }
  }
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
  return page;
}

const read = (page) =>
  page.evaluate(() => {
    const deck = document.querySelector(".toolkit-deck");
    const plate = document.querySelector(".tool-plate");
    const grid = document.querySelector(".toolkit-plates");
    const style = getComputedStyle(plate);
    const after = getComputedStyle(plate, "::after");
    const groupLabels = ["Development", "Creative tools", "AI & workflows"];
    const plates = [...document.querySelectorAll(".tool-plate")];
    return {
      headings: [...document.querySelectorAll(".toolkit-group h3")].map((h) => h.textContent.trim()),
      labelsInsidePlates: plates.filter((p) => groupLabels.some((l) => p.textContent.includes(l))).length,
      plateText: plates.map((p) => p.textContent.trim()),
      perspective: getComputedStyle(document.querySelector(".toolkit-perspective")).perspective,
      transform: style.transform,
      shadow: style.boxShadow,
      padding: style.padding,
      minHeight: Math.round(plate.getBoundingClientRect().height),
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      deckSwept: deck.classList.contains("is-swept"),
      afterAnimation: after.animationName,
      afterIterations: after.animationIterationCount,
      docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

// Desktop: entry streak, then hover streak
const desktop = await open("desktop");
await desktop.locator("#toolkit").scrollIntoViewIfNeeded();
let entry = null;
for (let i = 0; i < 20 && entry === null; i++) {
  const state = await read(desktop);
  if (state.deckSwept || state.afterAnimation === "tool-specular") entry = state;
  else await desktop.waitForTimeout(80);
}
if (entry === null) entry = await read(desktop);
await desktop.waitForTimeout(1600);
const settled = await read(desktop);
const center = await desktop.locator(".tool-plate").first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
});
await desktop.mouse.move(center[0], center[1]);
await desktop.waitForTimeout(300);
const hover = await read(desktop);
await desktop.getByRole("tab", { name: /^Creative tools \[02\]/ }).click();
await desktop.waitForTimeout(500);
const filtered = await read(desktop);
await desktop.locator("#toolkit").screenshot({ path: "screenshots/toolkit-final-desktop.png" });
console.log("desktop:", JSON.stringify({ entry, settled, hover, filtered }));
await desktop.close();

for (const [name, width] of [["m390", 390], ["m360", 360]]) {
  const page = await open(name, { viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
  await page.locator("#toolkit").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const m = await read(page);
  await page.locator("#toolkit").screenshot({ path: `screenshots/toolkit-final-${name}.png` });
  console.log(name, JSON.stringify(m));
  await page.close();
}

const reduced = await open("reduced", { reducedMotion: "reduce" });
await reduced.locator("#toolkit").scrollIntoViewIfNeeded();
await reduced.waitForTimeout(1500);
const r = await read(reduced);
await reduced.getByRole("tab", { name: /^AI & workflows \[03\]/ }).click();
await reduced.waitForTimeout(500);
console.log("reduced:", JSON.stringify({ r, filtered: await read(reduced) }));
await reduced.locator("#toolkit").screenshot({ path: "screenshots/toolkit-final-reduced.png" });
await reduced.close();

await browser.close();
console.log("console errors:", errors.length ? errors : "none");
