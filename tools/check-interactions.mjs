import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, index, list) => {
    if (arg.startsWith('--')) pairs.push([arg.slice(2), list[index + 1]?.startsWith('--') ? '1' : list[index + 1] ?? '1']);
    return pairs;
  }, []),
);
const base = (args.base ?? 'http://127.0.0.1:5173').replace(/\/$/, '');
const widths = (args.widths ?? '390,1440').split(',').map(Number);
const executablePath = [
  process.env.SHOOT_BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((path) => path && existsSync(path));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function boxOf(locator) {
  const box = await locator.boundingBox();
  assert(box && box.width > 0 && box.height > 0, 'Element has no visible bounds');
  return box;
}

function point(box, x, y) {
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}

async function move(page, p) {
  await page.mouse.move(p.x, p.y);
}

async function sampleCanvas(page, x, y) {
  return page.locator('.not-found__canvas').evaluate((canvas, { x, y }) => {
    const ctx = canvas.getContext('2d');
    const px = Math.max(0, Math.min(canvas.width - 9, Math.round(x * canvas.width) - 4));
    const py = Math.max(0, Math.min(canvas.height - 9, Math.round(y * canvas.height) - 4));
    return Array.from(ctx.getImageData(px, py, 9, 9).data);
  }, { x, y });
}

function difference(a, b) {
  return a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0) / a.length;
}

async function checkRubbing(page) {
  await page.goto(base + '/missing-interaction-test', { waitUntil: 'load' });
  const sheet = page.locator('.not-found__sheet');
  await sheet.waitFor();
  await page.waitForTimeout(2100);
  await sheet.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const box = await boxOf(sheet);
  await move(page, { x: 0, y: 0 });
  await page.waitForTimeout(180);
  const before = await sampleCanvas(page, 0.38, 0.63);
  const mirrorBefore = await sampleCanvas(page, 0.38, 0.37);
  await move(page, point(box, 0.34, 0.63));
  await page.mouse.down();
  await page.mouse.move(point(box, 0.42, 0.63).x, point(box, 0.42, 0.63).y, { steps: 12 });
  await page.mouse.up();
  await move(page, { x: 0, y: 0 });
  await page.waitForTimeout(250);
  const changed = difference(before, await sampleCanvas(page, 0.38, 0.63));
  const mirrored = difference(mirrorBefore, await sampleCanvas(page, 0.38, 0.37));
  assert(changed > 3 && changed > mirrored + 2,
    `Charcoal did not rub at the pointer: target change ${changed.toFixed(2)}, mirrored ${mirrored.toFixed(2)}`);

  const size = Math.max(22, Math.min(40, Math.min(box.width, box.height) * 0.062));
  const centre = point(box, 0.15, 0.17);
  await move(page, { x: centre.x - size, y: centre.y - size });
  await page.mouse.down();
  for (let row = 0; row <= 8; row++) {
    const y = centre.y - size + row * size / 4;
    await page.mouse.move(centre.x + (row % 2 ? -size : size), y, { steps: 4 });
    await page.mouse.move(centre.x + (row % 2 ? size : -size), y, { steps: 8 });
  }
  await page.mouse.up();
  const stylus = page.getByRole('button', { name: 'pixel stylus' });
  await stylus.waitFor({ timeout: 5000 });
  await stylus.click();
  assert(await stylus.getAttribute('aria-pressed') === 'true', 'Stylus selection did not activate');
  assert(await page.getByRole('button', { name: 'charcoal stick' }).getAttribute('aria-pressed') === 'false',
    'Charcoal remained active after selecting the stylus');
  return `target ${changed.toFixed(2)}, mirror ${mirrored.toFixed(2)}, stylus unlocked`;
}

async function imageDifference(page, a, b, rects) {
  return page.evaluate(async ({ a, b, rects }) => {
    async function pixels(src) {
      const image = new Image();
      image.src = 'data:image/png;base64,' + src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    const first = await pixels(a);
    const second = await pixels(b);
    return rects.map(([x, y, w, h]) => {
      let sum = 0;
      let count = 0;
      for (let py = Math.floor(y * first.height); py < (y + h) * first.height; py++) {
        for (let px = Math.floor(x * first.width); px < (x + w) * first.width; px++) {
          const i = (py * first.width + px) * 4;
          for (let c = 0; c < 3; c++) sum += Math.abs(first.data[i + c] - second.data[i + c]);
          count += 3;
        }
      }
      return sum / count;
    });
  }, { a: a.toString('base64'), b: b.toString('base64'), rects });
}

async function checkHero(page) {
  await page.goto(base + '/', { waitUntil: 'load' });
  const hero = page.locator('.hero');
  await hero.waitFor();
  await page.waitForTimeout(5500);
  const box = await boxOf(hero);
  await move(page, { x: 0, y: 0 });
  await page.waitForTimeout(1600);
  const before = await hero.screenshot();
  await move(page, point(box, 0.22, 0.24));
  await page.waitForTimeout(80);
  const after = await hero.screenshot();
  const spread = Math.min(0.13, 0.13 * box.height / box.width);
  const [target, mirror] = await imageDifference(page, before, after, [
    [0.22 - spread / 2, 0.19, spread, 0.1],
    [0.22 - spread / 2, 0.71, spread, 0.1],
  ]);
  assert(target > 0.15 && target > mirror * 1.15,
    `Hero dust did not respond primarily at pointer: target ${target.toFixed(2)}, mirror ${mirror.toFixed(2)}`);
  const curl = page.getByRole('button', { name: 'open the page corner' });
  await curl.focus();
  await page.keyboard.press('Enter');
  const close = page.getByRole('button', { name: 'close the page corner' });
  await close.waitFor();
  assert(await close.getAttribute('aria-pressed') === 'true', 'Curl did not latch open');
  await page.keyboard.press('Enter');
  await curl.waitFor();
  return `dust target ${target.toFixed(2)}, mirror ${mirror.toFixed(2)}, keyboard curl toggled`;
}

async function checkReduced(page) {
  await page.goto(base + '/?reduced=1', { waitUntil: 'load' });
  assert(await page.locator('.hero__curl').count() === 0, 'Reduced hero exposed an animated curl control');
  assert(await page.locator('.hero__scene--live').count() === 0, 'Reduced hero started WebGL');
  const ember = page.getByRole('button', { name: 'touch the ember to open the studio' });
  await ember.scrollIntoViewIfNeeded();
  await ember.focus();
  await page.keyboard.press('Enter');
  await page.locator('.closing--studio .studio').waitFor();
  assert(await page.locator('.cut').count() === 0, 'Reduced closing played the cutscene');
  const study = page.getByRole('button', { name: 'view charcoal study' });
  await study.click();
  await page.getByRole('dialog', { name: 'charcoal study' }).waitFor();
  await page.keyboard.press('Escape');
  assert(!(await page.getByRole('dialog', { name: 'charcoal study' }).isVisible()), 'Study dialog did not close on Escape');
  await page.goto(base + '/missing-interaction-test?reduced=1', { waitUntil: 'load' });
  await page.locator('.not-found__finale').waitFor();
  assert(await page.locator('.not-found__tray').count() === 0, 'Reduced 404 exposed rubbing tools');
  return 'reduced hero, studio opening, dialog and 404 finale checked';
}

const browser = await chromium.launch({ executablePath, headless: true });
let failures = 0;
try {
  for (const width of widths) {
    for (const [name, run] of [['404 direction', checkRubbing], ['hero direction and curl', checkHero], ['reduced flow', checkReduced]]) {
      const context = await browser.newContext({
        viewport: { width, height: width <= 500 ? 844 : 900 },
        deviceScaleFactor: 1,
        hasTouch: width <= 500,
        isMobile: width <= 500,
      });
      const page = await context.newPage();
      try {
        const detail = await run(page);
        console.log(`PASS ${width} ${name}: ${detail}`);
      } catch (error) {
        failures++;
        console.error(`FAIL ${width} ${name}: ${error.message}`);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
if (failures) process.exitCode = 1;
