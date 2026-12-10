const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = __dirname;
const THREE_SRC = path.join(ROOT, '..', 'threejs-src');
const OUT = path.join(ROOT, 'out');
const W = 720, H = 1280;

const server = http.createServer((req, res) => {
  let file, type = 'text/html';
  if (req.url.startsWith('/three/addons/')) {
    file = path.join(THREE_SRC, 'examples', 'jsm', req.url.slice(14));
    type = 'text/javascript';
  } else if (req.url.startsWith('/three/')) {
    file = path.join(THREE_SRC, 'build', req.url.slice(7));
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
  fs.mkdirSync(OUT, {recursive: true});
  await new Promise(r => server.listen(8903, r));
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox','--ignore-certificate-errors','--use-angle=swiftshader',
           '--enable-unsafe-swiftshader','--window-size=' + W + ',' + H,'--hide-scrollbars']
  });
  const page = await browser.newPage();
  await page.setViewport({width: W, height: H});
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto('http://127.0.0.1:8903/', {waitUntil:'networkidle0', timeout:60000});
  await page.waitForFunction('window.__ready === true', {timeout:30000});
  await page.evaluate(() => window.__setTime(0));
  await page.screenshot({path: path.join(OUT, 'frame.png')});
  await browser.close();
  server.close();
  console.log('DONE still');
})().catch(e => { console.error(e); process.exit(1); });
