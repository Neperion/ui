// The website (site/build.sh) in Chrome: every page loads without an error
// or a dead link and fits a phone's width, every demo in it runs, a changed
// demo is built and takes its place, a mistake is told with its line, and
// the look goes from the home page's panel to the page.
//
//   PLAYWRIGHT=.../playwright-core/index.mjs CHROME=/usr/bin/google-chrome node tests/page/site.mjs _site
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const root = path.resolve(process.argv[2] || '_site');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', svg: 'image/svg+xml', woff2: 'font/woff2', txt: 'text/plain' };
const server = http.createServer((ask, answer) => {
  const name = decodeURIComponent(new URL(ask.url, 'http://x').pathname), file = path.join(root, name.endsWith('/') ? `${name}index.html` : name);
  if (!file.startsWith(root) || !fs.existsSync(file)) { answer.writeHead(404).end(); return; }
  answer.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(answer);
}).listen(0);
await new Promise(r => server.once('listening', r));
const site = `http://localhost:${server.address().port}/`;

let failed = 0, checks = 0;
const check = (what, good, more = '') => { checks++; if (!good) { failed++; console.log(`FAILED: ${what} ${more}`); } };
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
async function open(name, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', e => check(`${name}: no error`, false, e.message));
  page.on('response', r => { if (r.status() >= 400) check(`${name}: finds its files`, false, r.url()); });
  await page.goto(site + name);
  return page;
}

const pages = fs.readdirSync(root, { recursive: true }).map(f => String(f).replaceAll('\\', '/')).filter(f => f.endsWith('.html'));
for (const name of pages) {
  const html = fs.readFileSync(path.join(root, name), 'utf8');
  for (const [, link] of html.matchAll(/ (?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(link)) continue;
    const [to, hash] = link.split('#'), file = to ? path.join(root, path.dirname(name), to) : path.join(root, name);
    check(`${name}: ${link} exists`, fs.existsSync(file));
    if (hash && fs.existsSync(file)) check(`${name}: ${link} is there`, fs.readFileSync(file, 'utf8').includes(`id="${hash}"`));
  }
  for (const width of [1280, 390]) {
    const page = await open(name, width);
    check(`${name}: fits ${width} pixels`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const boxes = page.locator('.app, .program');
    for (let i = 0; i < await boxes.count(); i++) {
      await boxes.nth(i).scrollIntoViewIfNeeded();
      const runs = await boxes.nth(i).locator('canvas').waitFor({ state: 'attached', timeout: 15000 }).then(() => true, () => false);
      check(`${name}: program ${i + 1} runs at ${width} pixels`, runs);
    }
    await page.close();
  }
}

{
  const page = await open('index.html', 1280), demo = page.locator('.demo').first();
  await demo.scrollIntoViewIfNeeded();
  await demo.locator('canvas').waitFor({ state: 'attached' });
  const type = (from, to) => demo.locator('textarea').evaluate((area, [from, to]) => {
    area.value = area.value.replace(from, to);
    area.dispatchEvent(new Event('input'));
  }, [from, to]);
  // a reader's name for the heading is in what the program tells screen readers
  await type('"Desk lamp"', '"Another lamp"');
  const built = await page.waitForFunction(() => document.querySelector('.demo .app').textContent.includes('Another lamp'), null, { timeout: 60000 }).then(() => true, () => false);
  check('a changed demo runs', built, await demo.locator('.said').textContent());
  await type('u.spacer()', 'u.spacr()');
  await demo.locator('.said.wrong').waitFor({ timeout: 30000 }).catch(() => {});
  check('a mistake is told with its line', (await demo.locator('.said').textContent()).startsWith('Line 9: error:'), await demo.locator('.said').textContent());
  await demo.locator('.back').click();
  const back = await page.waitForFunction(() => document.querySelector('.demo .app').textContent.includes('Desk lamp'), null, { timeout: 15000 }).then(() => true, () => false);
  check('the first program comes back', back);
}
{
  const page = await open('index.html', 1280);
  await page.locator('#panel canvas').waitFor({ state: 'attached' });
  await page.waitForTimeout(1000);
  check('programs leave the page where it is', await page.evaluate(() => scrollY) === 0);
  const panel = await page.locator('#panel').boundingBox(), paint = () => page.evaluate(() => document.documentElement.dataset.paint);
  const before = await paint();
  // the third paint is a third of the way across, near the panel's top
  for (let y = 5; y < 90 && await paint() === before; y += 10) { await page.mouse.click(panel.x + panel.width * 0.33, panel.y + y); await page.waitForTimeout(120); }
  check('the panel changes the page', await paint() !== before);
}

await browser.close();
server.close();
console.log(`${checks - failed} of ${checks} checks pass, ${pages.length} pages`);
process.exit(failed ? 1 : 0);
