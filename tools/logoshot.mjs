// Saydam zeminli BEX logosu (ara film / tanitim icin). Calistirma: node tools/logoshot.mjs
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const ROOT = path.resolve('.');
const MIME = { '.html':'text/html','.css':'text/css','.woff2':'font/woff2','.png':'image/png' };
const srv = http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end();}r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}).listen(0);
const port = srv.address().port;
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1200, height: 520 }, deviceScaleFactor: 2 });
await page.goto(`http://localhost:${port}/tools/logo.html`);
await page.waitForTimeout(1200);
await page.screenshot({ path: 'docs/anim-kit/logo-bex.png', omitBackground: true, clip: await page.evaluate(() => {
  const r = document.getElementById('lock').getBoundingClientRect();
  return { x: r.x - 30, y: r.y - 30, width: r.width + 60, height: r.height + 60 };
}) });
console.log('-> docs/anim-kit/logo-bex.png');
await b.close(); srv.close();
