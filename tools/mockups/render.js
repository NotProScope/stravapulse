// Render the 10 mockup images at 3840x2160 (16:9, 2x).
const puppeteer = require('puppeteer-core'); const path = require('path');
const OUT = process.argv[2], ONLY = process.argv[3];
const ONE = (img) => [[img, 1250, 98, 1, -3]];
const TWO = (back, front) => [[front, 1390, 110, 1, 4, 2], [back, 1010, 150, .9, -6, 1]];
const SHOTS = [
  ['01-hero', { layout: 'hero', eyebrow: 'Strava Pulse', title: 'Your running community, on one map.',
    sub: 'Meets, open tracks, club runs and workouts near you, sorted by the day and by your pace.',
    phones: [['map', 745, 430, 1, 0, 3], ['home', 300, 520, .92, -9, 2], ['meet', 1190, 520, .92, 9, 2]] }],
  ['02-tonight', { eyebrow: 'Daily card', title: 'Tonight, near you.',
    sub: 'Pulse opens with tonight’s runs, open tracks and the friends who are going.',
    chips: ['6 runs & meets', '4 at your pace', '6 tracks open'], phones: ONE('home') }],
  ['03-personalize', { eyebrow: 'Personalize', title: 'Two taps to make it yours.',
    sub: 'Ex-track, casual or just starting: one map, three starting points. Your pace comes from your recent runs.',
    chips: ['Ran track or XC', 'A few runs a week', 'Just starting'], phones: ONE('personalize') }],
  ['04-first-week', { eyebrow: 'Your first week', title: 'A week of runs, picked for your pace.',
    sub: 'A club run, a track workout and a meet, each with its pace group and who’s going. Add all three in one tap.',
    chips: ['Club run', 'Track workout', 'Meet'], phones: TWO('weekadded', 'week') }],
  ['05-map', { eyebrow: 'The map', title: 'Every street, lit by where runners go.',
    sub: 'Pick a day, set the pace you want, and see the meets, tracks and club runs that fit.',
    chips: ['Heatmap', '7-day strip', 'Pace lens'], phones: TWO('lens', 'map') }],
  ['06-routes', { eyebrow: 'Routes', title: 'Tap a route. See the real run.',
    sub: 'Popular routes draw in on the map, with how many athletes run them and when it’s quiet.',
    chips: ['Real routes', 'Ghost runner at your pace'], phones: ONE('trail') }],
  ['07-tracks', { eyebrow: 'Tracks', title: 'Know it’s open before you go.',
    sub: 'Open status confirmed from athletes’ GPS, lanes in use right now, and posted workouts you can join.',
    chips: ['Open now', 'Lanes in use', 'Workout board'], phones: ONE('track') }],
  ['08-meets', { eyebrow: 'Meets', title: 'Know your heat before you race.',
    sub: 'Strava predicts your time from your 5K, seeds you with runners your speed, and shows which friends are in.',
    chips: ['Predicted time', 'Seeded heats', 'Friends in the field'], phones: TWO('meet', 'heat') }],
  ['09-result', { eyebrow: 'After the race', title: 'An official result, on your activity.',
    sub: 'Follow the runners from your heat, and get seeded into the next meet in the series.',
    chips: ['Official time', 'You raced with', 'What’s next'], phones: ONE('result') }],
  ['10-organizers', { eyebrow: 'For organizers', title: 'See who found your meet.',
    sub: 'Registrations, first-time racers and balanced heats, plus featured listings to reach runners whose times fit.',
    chips: ['Found on Pulse', 'Heat balance', 'Featured listings'], phones: ONE('org') }],
];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
  for (const [name, cfg] of SHOTS) {
    if (ONLY && !name.startsWith(ONLY)) continue;
    await p.goto('file://' + path.join(__dirname, 'mockup.html') + '?k=' + name + '#' + encodeURIComponent(JSON.stringify(cfg)), { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.fonts.ready);
    await new Promise(r => setTimeout(r, 400));
    await p.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log('rendered', name);
  }
  await b.close();
})();
