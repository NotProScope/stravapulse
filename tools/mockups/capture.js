// Capture clean app screens at iPhone resolution (390x844 @3x = 1170x2532).
// usage: node capture.js <outDir> [only-name]
const puppeteer = require('puppeteer-core');
const path = require('path');

const BASE = 'http://localhost:5179/index.html?time=18:20&shot=';
const SHOTS = {
  home: '0.0', personalize: '0.1', week: '1.0', weekadded: '1.1',
  map: '2.0', lens: '2.1', trail: '2.2', track: '3.0', board: '3.1',
  meet: '4.0', heat: '4.1', result: '5.0', next: '5.1', org: '6.0',
  record: 'x.0', groups: 'x.2',
};
const WAIT = { weekadded: 900, trail: 4200, map: 2600, record: 3500, lens: 1200 };

(async () => {
  const out = process.argv[2];
  const only = process.argv[3];
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--hide-scrollbars', '--font-render-hinting=none'],
  });
  for (const [name, shot] of Object.entries(SHOTS)) {
    if (only && only !== name) continue;
    const ctx = await browser.createBrowserContext(); // fresh storage for every shot
    const page = await ctx.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await page.goto(BASE + shot + '#home', { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction(() => document.documentElement.dataset.shotReady === '1', { timeout: 15000 });
    await new Promise(r => setTimeout(r, 1800 + (WAIT[name] || 0)));
    // let map tiles finish
    try { await page.waitForNetworkIdle({ idleTime: 600, timeout: 8000 }); } catch (e) { /* ok */ }
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log('captured', name);
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
