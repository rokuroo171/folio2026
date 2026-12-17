import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage();
await p.goto('http://127.0.0.1:5199/art/hands-dove.webp').catch(() => {});
const r = await p.evaluate(() => new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res('err'); i.src = '/art/hands-dove.webp'; }));
console.log('dove', r);
await b.close();
