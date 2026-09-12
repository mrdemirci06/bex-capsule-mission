// Tanitim gorselleri icin temiz sahne karesi: HUD, kumanda cubugu ve ipucu gizli.
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const DIST = path.resolve('dist');
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json' };
const srv = http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => !!window.__capsule, null, { timeout: 15000 });
await page.waitForTimeout(2600);
await page.addStyleTag({ content: '#hud,#stars,#dock,#hint,#menu,#toast{display:none!important}' });
await page.evaluate(() => window.__capsule.load(Number(new URLSearchParams(location.search).get('l') || 0)));
await page.evaluate(i => window.__capsule.load(i), Number(process.argv?.[3] ?? 0));
await page.waitForTimeout(1500);
await page.screenshot({ path: process.argv[2] });
console.log('->', process.argv[2]);
await browser.close(); srv.close();
