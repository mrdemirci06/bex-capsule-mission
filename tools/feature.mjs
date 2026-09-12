// Play Store "one cikan gorsel" (feature graphic) uretimi: tools/feature.html -> 1024x500 PNG
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const ROOT = path.resolve('.');
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f));
}).listen(0);
const port = srv.address().port;
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1024, height: 500 } });
page.on('pageerror', e => console.log('HATA:', e.message));
await page.goto(`http://localhost:${port}/tools/feature.html`);
await page.waitForTimeout(1200);   // yazi tipleri yuklensin
const out = 'docs/store/feature-graphic.png';
await page.screenshot({ path: out });
console.log('->', out);
await b.close(); srv.close();
