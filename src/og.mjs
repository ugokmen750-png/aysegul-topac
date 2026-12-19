// Link önizleme kartını üretir: src/og.html → static/img/og.jpg (1200×630).
// Önce `npm run build` çalışmış olmalı (kart, public/ altındaki stil ve yazı tiplerini kullanır).
// Gerekenler: Microsoft Edge (başsız ekran görüntüsü) ve Python + Pillow (PNG → JPG).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const png = path.join(tmp, 'og.png');
const jpg = path.join(SRC, '..', 'static', 'img', 'og.jpg');

execFileSync(EDGE, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1200,630', `--user-data-dir=${path.join(tmp, 'profil')}`, '--virtual-time-budget=6000',
  `--screenshot=${png}`, pathToFileURL(path.join(SRC, 'og.html')).href,
], { stdio: 'ignore' });
// Edge komut satırına dosya yazılmadan dönebiliyor: görüntü oluşana kadar (en çok 20 sn) beklenir.
for (let i = 0; i < 100 && !(fs.existsSync(png) && fs.statSync(png).size > 0); i++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
execFileSync('python', ['-I', '-c',
  "import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert('RGB');assert im.size==(1200,630),im.size;im.save(sys.argv[2],quality=88,optimize=True,progressive=True)",
  png, jpg]);
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* tarayıcı profili hâlâ kilitliyse geçici klasör kalır */ }
console.log(`og.jpg yazıldı (${Math.round(fs.statSync(jpg).size / 1024)} KB)`);
