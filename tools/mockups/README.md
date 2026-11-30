# iPhone mockup images

Makes the 16:9 marketing images (3840×2160) of the app inside an iPhone frame.

1. Serve the app on http://localhost:5179 (any static server).
2. `npm install puppeteer-core` in this folder (uses your installed Google Chrome).
3. `node capture.js ./raw` captures clean phone screens at 1170×2532 using the app's
   screenshot mode (`index.html?time=18:20&shot=<section>.<screen>`, or `x.<n>` for extras).
4. `node render.js <outDir>` composes the 10 mockups from `raw/` with `mockup.html`.

## Animated videos

`video.html` puts the live app (screenshot mode) inside the same iPhone frame and plays a script:
taps with a ripple, smooth scrolls and chapter captions. `record.js` records it with Chrome's
screencast and encodes 1920×1080, 30 fps H.264 MP4s with ffmpeg.

```
npm install puppeteer-core ffmpeg-static
node record.js <outDir>                  # all six
node record.js <outDir> first-week       # or just one
```

Videos: `full-tour`, `first-week`, `map-and-routes`, `tracks-and-meets`, `race-day`, `record`.
Edit the `SEG` and `VIDEOS` tables in `video.html` to change what each one shows.

## Transparent phone PNGs (for pasting into slides)

`node render-png.js <outDir>` renders `phone.html` with a transparent background at 3x:
16 single phones (`single-phones/`) and 6 two- or three-phone groups (`phone-groups/`), from the
screens in `raw/` (run `capture.js` first).

## Title-slide loop

`node record.js <outDir> title-loop` records a ~49 s video with the title and team fixed on the
left while the phone moves through the app. It resets and returns to the home screen at the
end, so the last frame matches the first and it loops without a jump.
