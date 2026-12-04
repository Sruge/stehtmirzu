// node render.js reel.html out.mp4 [fps]         -> Video
// node render.js reel.html - 0 t1 t2 ...          -> Einzelbilder frame_<t>.png zur Kontrolle
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const [file, out, fpsArg, ...times] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve(file));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  if (out === '-') {
    for (const t of times) { await p.evaluate(t => render(+t), t); await p.screenshot({ path: `frame_${t}.png` }); }
    return b.close();
  }
  const fps = +fpsArg || 30, dur = await p.evaluate(() => window.DURATION), n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => render(t), i / fps);
    const buf = await p.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('frames', n);
  await b.close();
})();
