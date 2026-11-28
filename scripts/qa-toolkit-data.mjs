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
  for (let i = 0; i < 40; i++) {
    await page.getByRole("tab", { name: /^Development \[07\]/ }).click();
    await page.waitForTimeout(150);
    if ((await page.evaluate(() => document.querySelectorAll(".toolkit-group").length)) === 1) {
      await page.getByRole("tab", { name: /^All \[16\]/ }).click();
      await page.waitForTimeout(250);
      break;
    }
  }
  return page;
}

const read = (page) =>
  page.evaluate(() => {
    const plates = [...document.querySelectorAll(".tool-plate")];
    const groupLabels = ["Development", "3D & creative coding", "Creative tools", "AI & workflows"];
    return {
      tabs: [...document.querySelectorAll('[role="tab"]')]
        .filter((t) => t.closest("#toolkit"))
        .map((t) => t.textContent.trim()),
      selected: [...document.querySelectorAll('[role="tab"]')]
        .filter((t) => t.closest("#toolkit") && t.getAttribute("aria-selected") === "true")
        .map((t) => t.textContent.trim()),
      headings: [...document.querySelectorAll(".toolkit-group h3")].map((h) => h.textContent.trim()),
      count: plates.length,
      names: plates.map((p) => p.querySelector("h4")?.textContent?.trim()),
      notes: plates.map((p) => p.querySelector(".tool-plate-note")?.textContent?.trim()),
      labelsInsidePlates: plates.filter((p) => groupLabels.some((l) => p.textContent.includes(l))).length,
      columns: getComputedStyle(document.querySelector(".toolkit-plates")).gridTemplateColumns.split(" ").length,
      docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

const desktop = await open("desktop");
console.log("ALL:", JSON.stringify(await read(desktop)));
for (const [label, expected] of [
  ["Development", 7],
  ["3D & creative coding", 4],
  ["Creative tools", 2],
  ["AI & workflows", 3],
]) {
  await desktop.getByRole("tab", { name: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\[`) }).click();
  await desktop.waitForTimeout(400);
  const state = await read(desktop);
  console.log(`FILTER ${label}:`, JSON.stringify({ count: state.count, headings: state.headings, names: state.names, ok: state.count === expected }));
}
await desktop.locator("#toolkit").screenshot({ path: "screenshots/toolkit-data-desktop.png" });
await desktop.close();

for (const [name, width] of [["m390", 390], ["m360", 360]]) {
  const page = await open(name, { viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
  const state = await read(page);
  console.log(name, JSON.stringify({ count: state.count, columns: state.columns, overflow: state.docOverflowX }));
  await page.locator("#toolkit").screenshot({ path: `screenshots/toolkit-data-${name}.png` });
  await page.close();
}

const reduced = await open("reduced", { reducedMotion: "reduce" });
const r = await read(reduced);
console.log("reduced:", JSON.stringify({ count: r.count, names: r.names.length, notes: r.notes.length }));
await reduced.close();

await browser.close();
console.log("console errors:", errors.length ? errors : "none");
