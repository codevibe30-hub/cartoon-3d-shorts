const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = __dirname;
const THREE_BUILD = path.join(ROOT, '..', 'threejs-src', 'build');
const FRAMES = path.join(ROOT, 'frames');
const FPS = 30, DUR = 12, TOTAL = FPS * DUR;
const W = 720, H = 1280;

const server = http.createServer((req, res) => {
  let file, type = 'text/html';
  if (req.url.startsWith('/three/')) {
    file = path.join(THREE_BUILD, req.url.slice(7));
    type = 'text/javascript';
  } else {
    file = path.join(ROOT, 'index.html');
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, {'Content-Type': type});
    res.end(data);
  });
});

(async () => {
  fs.mkdirSync(FRAMES, {recursive: true});
  await new Promise(r => server.listen(8902, r));
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox','--ignore-certificate-errors','--use-angle=swiftshader',
           '--enable-unsafe-swiftshader','--window-size=' + W + ',' + H,'--hide-scrollbars']
  });
  const page = await browser.newPage();
  await page.setViewport({width: W, height: H});
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto('http://127.0.0.1:8902/', {waitUntil:'networkidle0', timeout:60000});
  await page.waitForFunction('window.__ready === true', {timeout:30000});
  for (let f = 0; f < TOTAL; f++) {
    await page.evaluate(t => window.__setTime(t), f / FPS);
    await page.screenshot({path: path.join(FRAMES, 'frame-' + String(f).padStart(4,'0') + '.png')});
    if (f % 60 === 0) console.log('frame', f, '/', TOTAL);
  }
  await browser.close();
  server.close();
  console.log('DONE', TOTAL, 'frames');
})().catch(e => { console.error(e); process.exit(1); });
