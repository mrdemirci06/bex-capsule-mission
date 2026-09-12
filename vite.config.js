import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

// public/sw.js olduğu gibi kopyalanır; kopyalandıktan sonra önbellek adına derleme
// damgası basıyoruz. Böylece her derleme yeni bir önbellek adı alır ve eskisi silinir —
// "yeni sürüm çıkarınca sw.js'te v2 yaz" gibi elle bir adım kalmaz (unutuluyordu).
const stampServiceWorker = () => ({
  name: 'sw-build-stamp',
  writeBundle(options) {
    const f = path.join(options.dir || 'dist', 'sw.js');
    if (!fs.existsSync(f)) return;
    const stamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('__BUILD__', stamp));
  },
});

// base './' → dist klasörü herhangi bir alt yoldan, dosya sisteminden veya Capacitor içinden çalışır
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2019' },
  plugins: [stampServiceWorker()],
});
