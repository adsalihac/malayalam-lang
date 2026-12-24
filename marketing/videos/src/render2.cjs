/*
 * Renders one cut to JPEG subframes: 60 frames a second, 4 subframes each, blended later for motion blur.
 *   node render.cjs <L|P> <framesDir> [workers] [fps] [sub]
 * Needs playwright-core and a Chromium; set PLAYWRIGHT_CORE and CHROME if they are not on the default paths.
 */
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const filmModule = require('./film2.js');
const { plan } = filmModule.plan ? filmModule : globalThis.Film; // film.js also runs as a plain browser script
const [fmt, dir, workersArg, fpsArg, subArg] = process.argv.slice(2);
const P = plan(fmt), FPS = +(fpsArg || 60), SUB = +(subArg || 4), WORKERS = +(workersArg || 3);
const total = Math.round(P.S.dur * FPS) * SUB;
const subT = (i) => Math.floor(i / SUB) / FPS + ((i % SUB) - (SUB - 1) / 2) / (FPS * SUB);
const name = (i) => path.join(dir, 's' + String(i).padStart(6, '0') + '.jpg');
fs.mkdirSync(dir, { recursive: true });
async function worker(k) {
  let browser, page;
  const open = async () => {
    if (browser) await browser.close().catch(() => {});
    browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
    page = await browser.newPage({ viewport: { width: P.W, height: P.H } });
    await page.goto('file://' + path.join(__dirname, 'index2.html') + '?f=' + fmt);
    await page.waitForFunction('window.READY', null, { timeout: 20000 });
  };
  await open();
  for (let i = k; i < total; i += WORKERS) {
    if (fs.existsSync(name(i))) continue;
    for (let tries = 0; ; tries++) {
      try { await page.evaluate((t) => window.seek(t), Math.max(0, subT(i))); await page.screenshot({ path: name(i), type: 'jpeg', quality: 96 }); break; }
      catch (e) { if (tries > 3) throw e; await open(); }
    }
    if (k === 0 && i % (WORKERS * 400) === 0) console.log(`${i}/${total}`);
  }
  await browser.close().catch(() => {});
}
Promise.all(Array.from({ length: WORKERS }, (_, k) => worker(k))).then(() => { console.log('done', total); process.exit(0); }).catch((e) => { console.error(e); process.exit(1); });
