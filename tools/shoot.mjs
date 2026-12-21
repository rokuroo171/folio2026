// Screenshot harness for slice gates. Usage:
// node tools/shoot.mjs --base http://127.0.0.1:5199 --out shots/name --paths "/,/work/glean" [--wait 3000] [--full 1] [--reduced 0] [--scroll 0,900] [--widths 390,1440]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']);
    return acc;
  }, []),
);

const base = (args.base || 'http://127.0.0.1:5199').replace(/\/$/, '');
const out = args.out || 'shots/run';
const paths = (args.paths || '/').split(',').map((p) => p.trim()).filter(Boolean);
const wait = Number(args.wait || 3500);
const full = args.full !== '0';
const reduced = args.reduced === '1';
const scrolls = args.scroll ? args.scroll.split(',').map(Number).filter(Number.isFinite) : [];
const widths = (args.widths || '390,1440').split(',').map(Number);
// Browser pick order: SHOOT_BROWSER, installed Chrome, installed Edge; Chrome path kept last so the launch error stays honest.
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const edgePath = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const chrome = process.env.SHOOT_BROWSER?.trim()
  || (fs.existsSync(chromePath) ? chromePath : '')
  || (fs.existsSync(edgePath) ? edgePath : '')
  || chromePath;

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const report = [];

for (const width of widths) {
  const height = width <= 500 ? 844 : 900;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: width <= 500,
    isMobile: width <= 500,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  for (const p of paths) {
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    const url = base + p;
    let status = 0;
    try {
      const res = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      status = res ? res.status() : 0;
    } catch (e) {
      errors.push(`goto: ${e.message}`);
    }
    await page.waitForTimeout(wait);
    const [pathname, query] = p.split('?');
    const slug = (pathname.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home') + (query ? '-' + query.replace(/[^a-z0-9]+/gi, '-') : '');
    const info = await page.evaluate(() => ({
      title: document.title,
      docH: document.documentElement.scrollHeight,
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`).slice(0, 12),
    })).catch(() => ({}));
    if (scrolls.length === 0) {
      await page.screenshot({ path: path.join(out, `${width}-${slug}.png`), fullPage: full });
    } else {
      for (const s of scrolls) {
        await page.evaluate((y) => window.scrollTo(0, y), s);
        await page.waitForTimeout(900);
        await page.screenshot({ path: path.join(out, `${width}-${slug}-y${s}.png`), fullPage: false });
      }
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    report.push({ width, path: p, status, ...info, errors: [...new Set(errors)].slice(0, 12) });
    await page.close();
  }
  await context.close();
}
await browser.close();
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
for (const r of report) {
  console.log(`${r.width} ${r.path} status=${r.status} doc=${r.docW}x${r.docH} overflowX=${r.overflowX} fonts=${JSON.stringify(r.fonts)} errors=${JSON.stringify(r.errors)}`);
}
