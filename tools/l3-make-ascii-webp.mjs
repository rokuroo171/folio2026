// Converts the owner's ASCII hand SVG (kept intact) into a 2x raster webp on charcoal.
// Output: public/art/ascii-hand.webp at 1374x808 (2x of the 687x404 viewBox).
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = 1374;
const H = 808;
let svg = fs.readFileSync('public/art/ASCII Frame 1.svg', 'utf8');
svg = svg.replace(/<svg[^>]*>/, (tag) => tag.replace(/width="[^"]*"/, `width="${W}"`).replace(/height="[^"]*"/, `height="${H}"`));
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto('about:blank');
const dataUrl = await page.evaluate(
  ({ src, w, h }) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#0e0e0d';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/webp', 0.9));
      };
      img.onerror = () => reject(new Error('image load failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    }),
  { src: svg, w: W, h: H },
);
const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
fs.writeFileSync('public/art/ascii-hand.webp', buf);
console.log('wrote public/art/ascii-hand.webp', buf.length, 'bytes');
await browser.close();
