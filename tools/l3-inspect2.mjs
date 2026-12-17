// Larger renders for fingertip geometry.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'shots/l3';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
await page.goto('about:blank');
const items = [
  ['hand2', 'Hand Frame 1.svg', 1100],
  ['ascii2', 'ASCII Frame 1.svg', 1300],
];
for (const [name, file, w] of items) {
  const svg = fs.readFileSync(path.join('public/art', file), 'utf8');
  await page.setContent(`<body style="margin:0;background:#0e0e0d;display:grid;place-items:center;height:100vh">
    <div style="width:${w}px;position:relative" class="w">${svg}</div>
    <style>svg{width:100%;height:auto;display:block}</style></body>`);
  await page.waitForTimeout(800);
  const box = await page.locator('.w').boundingBox();
  console.log(name, JSON.stringify(box));
  await page.screenshot({ path: path.join(out, `source-${name}.png`), fullPage: false });
}
await browser.close();
