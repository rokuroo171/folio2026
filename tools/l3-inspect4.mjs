// ASCII hand rendered bone-on-charcoal at large size to read its anatomy.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'shots/l3';
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 840 }, deviceScaleFactor: 1.5 });
await page.goto('about:blank');
let svgA = fs.readFileSync('public/art/ASCII Frame 1.svg', 'utf8');
await page.setContent(`<body style="margin:0;background:#0e0e0d;display:grid;place-items:center;height:100vh">
  <div style="width:1350px" id="a">${svgA}</div>
  <style>#a svg{width:100%;height:auto;display:block;overflow:visible}</style></body>`);
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/ascii-big.png`, fullPage: false });
await browser.close();
