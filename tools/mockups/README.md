# iPhone mockup images

Makes the 16:9 marketing images (3840×2160) of the app inside an iPhone frame.

1. Serve the app on http://localhost:5179 (any static server).
2. `npm install puppeteer-core` in this folder (uses your installed Google Chrome).
3. `node capture.js ./raw` captures clean phone screens at 1170×2532 using the app's
   screenshot mode (`index.html?time=18:20&shot=<section>.<screen>`, or `x.<n>` for extras).
4. `node render.js <outDir>` composes the 10 mockups from `raw/` with `mockup.html`.
