// Mockups of ways to show what's still open today. Writes mockup/m0.png (as now) to m4.png.
const fs = require('fs'), path = require('path');
const Dash = require('../site/dash.js');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
data.done = data.done || {};
const day = process.argv[2] || Dash.todayIn(data.timezone || 'America/Chicago');
(async () => {
  try { const r = await fetch('https://raw.githubusercontent.com/WwJPodcast/Marketing/main/status.json'); if (r.ok) Dash.setPipeline(await r.json(), day); } catch (e) {}
  const st = Dash.weekStats(data, day);
  const left = { habits: {}, items: [], dow: Dash.dow(day) };
  for (const t of Dash.tasksFor(data, day)) {
    if (Dash.taskDone(data, day, t)) continue;
    left.items.push(t.text);
    if (t.habit) { const o = left.habits[t.habit] = left.habits[t.habit] || {}; o[t.half === 'pm' ? 'pm' : 'am'] = true; }
  }
  console.log('Open today:', left.items);
  const modes = ['', 'outline', 'dot', 'name', 'list'];
  const puppeteer = require('puppeteer-core');
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 3 });
  for (let i = 0; i < modes.length; i++) {
    const opts = modes[i] ? { left: Object.assign({ mode: modes[i] }, left) } : {};
    const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">' +
      '<style>html,body{margin:0;width:393px;height:852px;background:#141414}#d{position:absolute;top:0;left:0}</style></head><body><div id="d">' + Dash.blocksHTML(st, opts) + '</div></body></html>';
    fs.writeFileSync('/tmp/m.html', html);
    await page.goto('file:///tmp/m.html', { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('#d > div');
    await el.screenshot({ path: path.join(__dirname, 'm' + i + '.png') });
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
