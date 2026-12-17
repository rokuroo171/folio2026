// Zoomed crops of the fingertips.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'shots/l3';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2 });
await page.goto('about:blank');
const svgA = fs.readFileSync('public/art/ASCII Frame 1.svg', 'utf8');
const svgH = fs.readFileSync('public/art/Hand Frame 1.svg', 'utf8');
await page.setContent(`<body style="margin:0;background:#0e0e0d;position:relative">
  <div style="position:absolute;left:100px;top:67.765625px;width:1300px" id="a">${svgA}</div>
  <style>#a svg{width:100%;height:auto;display:block}</style></body>`);
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, 'zoom-ascii-right.png'), clip: { x: 950, y: 60, width: 550, height: 460 } });
await page.setContent(`<body style="margin:0;background:#0e0e0d;position:relative">
  <div style="position:absolute;left:200px;top:176.25px;width:1100px" id="h">${svgH}</div>
  <style>#h svg{width:100%;height:auto;display:block}</style></body>`);
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, 'zoom-hand-right.png'), clip: { x: 950, y: 330, width: 400, height: 300 } });
await browser.close();
