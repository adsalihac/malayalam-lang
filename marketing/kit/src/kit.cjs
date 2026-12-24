/* Exports every graphic in kit-spec.js to ../<channel>/<name>.png.
 *   node kit.cjs [filter]      (PLAYWRIGHT_CORE and CHROME as for the videos' render scripts) */
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const spec = require('./kit-spec.js'); const items = (spec.items || globalThis.KIT.items).filter((x) => !process.argv[2] || x.id.includes(process.argv[2]));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
  for (const it of items) {
    const out = path.join(__dirname, '..', it.id + '.png'); fs.mkdirSync(path.dirname(out), { recursive: true });
    const p = await b.newPage({ viewport: { width: it.w, height: it.h } });
    p.on('pageerror', (e) => console.log('ERR', it.id, e.message));
    await p.goto('file://' + path.join(__dirname, 'kit.html') + '?id=' + encodeURIComponent(it.id));
    await p.waitForFunction('window.READY === true', null, { timeout: 20000 });
    await p.screenshot({ path: out }); await p.close();
  }
  await b.close(); console.log('exported', items.length);
})();
