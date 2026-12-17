// Renders public/og-image.png: 1200x630, charcoal ground, bone rakka. wordmark.
// Uses the self-hosted Bricolage woff2 so the mark matches the site.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fontPath = path.join(root, 'public', 'fonts', 'bricolage-grotesque-latin-wght.woff2');
const fontB64 = fs.readFileSync(fontPath).toString('base64');
const outPath = path.join(root, 'public', 'og-image.png');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "Bricolage Grotesque Variable";
    font-weight: 200 800;
    src: url(data:font/woff2;base64,${fontB64}) format("woff2");
  }
  html, body { margin: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #0e0e0d;
    display: flex;
    align-items: center;
  }
  .mark {
    padding: 0 88px;
    font-family: "Bricolage Grotesque Variable", sans-serif;
    font-size: 218px;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1;
    color: #f1eee7;
  }
</style>
</head>
<body><div class="mark">rakka.</div></body>
</html>`;

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath, type: 'png' });
  const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`make-og: public/og-image.png (${kb} KB)`);
} finally {
  await browser.close();
}
