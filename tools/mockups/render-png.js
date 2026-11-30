// Transparent-background iPhone PNGs for pasting into slides (rendered at 3x).
const puppeteer = require('puppeteer-core'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2];
const ONE = img => ({ w: 570, h: 1034, phones: [[img, 70, 40]] });
const SINGLES = [
  ['01-home', 'home'], ['02-personalize', 'personalize'], ['03-first-week', 'week'], ['04-week-added', 'weekadded'],
  ['05-map', 'map'], ['06-pace-lens', 'lens'], ['07-route', 'trail'], ['08-track', 'track'], ['09-workout-board', 'board'],
  ['10-meet', 'meet'], ['11-heat-sheet', 'heat'], ['12-result', 'result'], ['13-whats-next', 'next'], ['14-organizer', 'org'],
  ['15-record', 'record'], ['16-groups', 'groups'],
];
const PAIR = (back, front) => ({ w: 960, h: 1080, phones: [[back, 70, 120, .9, -6, 1], [front, 420, 60, 1, 5, 2]] });
const GROUPS = [
  ['three-phones-home-map-meet', { w: 1320, h: 1080, phones: [['home', 60, 130, .9, -8, 1], ['map', 445, 50, 1, 0, 3], ['meet', 830, 130, .9, 8, 1]] }],
  ['two-phones-first-week', PAIR('week', 'weekadded')],
  ['two-phones-map-and-lens', PAIR('lens', 'map')],
  ['two-phones-meet-and-heat', PAIR('meet', 'heat')],
  ['two-phones-track-and-board', PAIR('track', 'board')],
  ['two-phones-result-and-next', PAIR('result', 'next')],
];
(async () => {
  fs.mkdirSync(path.join(OUT, 'single-phones'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'phone-groups'), { recursive: true });
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  const jobs = [...SINGLES.map(([n, img]) => ['single-phones', n, ONE(img)]), ...GROUPS.map(([n, c]) => ['phone-groups', n, c])];
  for (const [dir, name, cfg] of jobs) {
    await p.setViewport({ width: cfg.w, height: cfg.h, deviceScaleFactor: 3 });
    await p.goto('file://' + path.join(__dirname, 'phone.html') + '?k=' + name + '#' + encodeURIComponent(JSON.stringify(cfg)), { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 250));
    await p.screenshot({ path: path.join(OUT, dir, name + '.png'), omitBackground: true });
    console.log(dir + '/' + name);
  }
  await b.close();
})();
