/* Exports the video covers from cover.html.  node cover.cjs <outDir>   (PLAYWRIGHT_CORE and CHROME as for render2.cjs) */
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const out = process.argv[2] || path.join(__dirname, '..', 'covers');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
  for (const [f, w, h, name] of [['L', 1920, 1080, 'cover-long-1920x1080.png'], ['P', 1080, 1920, 'cover-short-1080x1920.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + path.join(__dirname, 'cover.html') + '?f=' + f);
    await p.waitForFunction('window.READY === true');
    await p.screenshot({ path: path.join(out, name) });
    await p.close();
  }
  await b.close();
})();
