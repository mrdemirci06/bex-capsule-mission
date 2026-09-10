import { defineConfig } from 'vite';
// base './' → dist klasörü herhangi bir alt yoldan, dosya sisteminden veya Capacitor içinden çalışır
export default defineConfig({ base: './', build: { outDir: 'dist', target: 'es2019' } });
