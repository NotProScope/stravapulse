// Record the animated phone videos (1920x1080, 30 fps H.264 MP4).
// Needs the app served at http://localhost:5179, plus puppeteer-core and ffmpeg-static installed.
// usage: node record.js <outDir> [video-name ...]
const puppeteer = require('puppeteer-core');
const ffmpeg = require('ffmpeg-static');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const ALL = ['full-tour', 'first-week', 'map-and-routes', 'tracks-and-meets', 'race-day', 'record', 'title-loop'];
const SCALE = +(process.env.SCALE || 2); // render at 2x, then downscale for crisp text

(async () => {
  const out = process.argv[2];
  const names = process.argv.slice(3).length ? process.argv.slice(3) : ALL;
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--hide-scrollbars', '--font-render-hinting=none', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
  });
  for (const name of names) {
    const ctx = await browser.createBrowserContext(); // fresh app state per video
    const page = await ctx.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: SCALE });
    await page.goto(`http://localhost:5179/tools/mockups/video.html?v=${name}&k=${Date.now()}`, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => window.__ready && window.__ready(), { timeout: 20000 });
    await new Promise(r => setTimeout(r, 2500)); // map tiles + first screen settle
    try { await page.waitForNetworkIdle({ idleTime: 500, timeout: 6000 }); } catch (e) { /* ok */ }

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `pulse-${name}-`));
    const frames = [];
    const cdp = await page.createCDPSession();
    cdp.on('Page.screencastFrame', async f => {
      frames.push({ t: f.metadata.timestamp, data: f.data });
      try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) { /* closing */ }
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920 * SCALE, maxHeight: 1080 * SCALE, everyNthFrame: 1 });
    const t0 = Date.now();
    await page.evaluate(() => window.__play());
    const dur = (Date.now() - t0) / 1000;
    await new Promise(r => setTimeout(r, 300));
    await cdp.send('Page.stopScreencast');

    // write frames and a concat list that keeps each frame on screen for its real duration
    let list = '';
    frames.forEach((f, i) => {
      const file = path.join(dir, `f${String(i).padStart(5, '0')}.jpg`);
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      const next = frames[i + 1] ? frames[i + 1].t : f.t + 0.5;
      list += `file '${file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`;
      if (!frames[i + 1]) list += `file '${file}'\n`;
    });
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    const mp4 = path.join(out, `${name}.mp4`);
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
      '-vf', 'fps=30,scale=1920:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
      '-movflags', '+faststart', mp4]);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(`${name}: ${dur.toFixed(1)}s, ${frames.length} frames (${(frames.length / dur).toFixed(1)} fps captured) -> ${mp4}`);
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
