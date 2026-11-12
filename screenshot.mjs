import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3];

const dir = path.resolve("temporary_screenshots");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

let n = 1;
while (fs.existsSync(path.join(dir, `screenshot-${n}${label ? "" : ""}.png`)) || fs.readdirSync(dir).some(f => f.startsWith(`screenshot-${n}-`) || f === `screenshot-${n}.png`)) {
  n++;
}
const filename = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;

const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: "networkidle0" });
await page.screenshot({ path: path.join(dir, filename), fullPage: true });
await browser.close();
console.log(`Saved ${path.join("temporary_screenshots", filename)}`);
