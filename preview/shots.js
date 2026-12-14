const puppeteer = require('puppeteer-core');
const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.setViewport({ width: 393, height: 852, deviceScaleFactor: 1 });
  const js = fs.readFileSync('site/rewards.js', 'utf8');
  const waits = [2000,1750,3500,1300,2200,1200,1700,1800,1600,1500,2600,3500,2000,2000,2000,2000,2000,2000];
  for (let n = 0; n < waits.length; n++) {
    await p.setContent('<html><body style="margin:0;background:#F4F3EF;font-family:sans-serif"><div style="padding:30px"><h1>2027 dashboard</h1><p>Sample page behind the reward.</p></div></body></html>');
    await p.addScriptTag({ content: js });
    await p.evaluate((n) => Rewards.play(n), n);
    await new Promise((r) => setTimeout(r, waits[n]));
    await p.screenshot({ path: 'preview/r' + String(n + 1).padStart(2, '0') + '.png' });
  }
  await b.close();
})();
// rerun
