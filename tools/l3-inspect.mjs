// Renders the owner's source SVGs to PNG for composition checks.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'shots/l3';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
await page.goto('about:blank');
const items = [
  ['hand', 'Hand Frame 1.svg', 663, 330],
  ['ascii', 'ASCII Frame 1.svg', 687, 404],
];
for (const [name, file, w] of items) {
  const svg = fs.readFileSync(path.join('public/art', file), 'utf8');
  await page.setContent(`<body style="margin:0;background:#0e0e0d;display:grid;place-items:center;height:100vh">
    <div style="width:min(90vw,${Math.round(w * 1.4)}px)">${svg}</div></body>`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, `source-${name}.png`), fullPage: false });
  console.log(name, 'rendered');
}
await browser.close();
