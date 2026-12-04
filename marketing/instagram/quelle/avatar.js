const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve('avatar.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  for (const id of ['v1', 'v2']) await (await p.$('#' + id)).screenshot({ path: `profilbild_${id}.png` });
  await b.close();
})();
