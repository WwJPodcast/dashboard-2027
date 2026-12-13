// Draws the Lock Screen picture (1179 x 2556) from data.json.
// Usage: node render/lock.js [YYYY-MM-DD]   (defaults to today in the data's time zone)
const fs = require('fs');
const path = require('path');
const Dash = require('../site/dash.js');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
data.done = data.done || {};
const day = process.argv[2] || Dash.todayIn(data.timezone || 'America/Chicago');
const STATUS_URL = 'https://raw.githubusercontent.com/WwJPodcast/Marketing/main/status.json';

(async () => {
// WWJ pipeline items count in the Today row on their due day, as on the page.
try {
  const r = await fetch(STATUS_URL + '?t=' + Date.now());
  if (r.ok) { const S = await r.json(); Dash.setPipeline(S, Dash.todayIn(data.timezone || 'America/Chicago')); console.log('Pipeline items: ' + (S.needs_you || []).length); }
  else console.log('status.json not read (' + r.status + ')');
} catch (e) { console.log('status.json not read: ' + e.message); }
const st = Dash.weekStats(data, day);

// The dashboard sits under the clock (303 pt from the top, clear of the large clock) and above the flashlight and camera buttons.
const html = '<!DOCTYPE html><html><head><meta charset="utf-8">' +
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">' +
  '<style>html,body{margin:0;width:393px;height:852px;background:#141414;overflow:hidden}#d{position:absolute;top:303px;left:0}</style>' +
  '</head><body><div id="d">' + Dash.blocksHTML(st) + '</div></body></html>';
const out = path.join(root, 'build');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'lock.html'), html);
console.log('Today ' + st.today.done + '/' + st.today.total + '. Week ' + st.week + ': ' + st.habits.map((h) => h.key + ' ' + h.done + '/' + h.goal).join(', '));

  let puppeteer;
  try { puppeteer = require('puppeteer-core'); } catch (e) { console.log('puppeteer-core not installed; wrote build/lock.html only'); return; }
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 3 });
  await page.goto('file://' + path.join(out, 'lock.html'), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'lock.png'), type: 'png' });
  await browser.close();
  console.log('Wrote lock.png');
})().catch((e) => { console.error(e); process.exit(1); });
