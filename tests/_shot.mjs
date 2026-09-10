import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const DIST = path.resolve('dist');
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json' };
const srv = http.createServer((q,r)=>{ let p=decodeURIComponent(q.url.split('?')[0]); if(p==='/')p='/index.html';
  const f=path.join(DIST,p); if(!fs.existsSync(f)){r.statusCode=404;return r.end();}
  r.setHeader('Content-Type', MIME[path.extname(f)]||'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{width:390,height:844} });
const lvl = Number(process.argv[2] ?? 7);
await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(500);
await page.evaluate(l => window.__capsule.load(l), lvl); await page.waitForTimeout(600);
await page.screenshot({ path: `shot-a.png` });
await page.evaluate(() => window.__capsule.cut(0));
await page.waitForTimeout(Number(process.argv[3] ?? 420));
await page.screenshot({ path: `shot-b.png` });
await browser.close(); srv.close();
