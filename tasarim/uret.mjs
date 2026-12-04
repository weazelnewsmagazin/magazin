// tasarim/<sayı>/sayfalar.html içindeki her <section>'ı site/dergiler/<sayı>/1.jpg, 2.jpg ... olarak yazar.
//   node uret.mjs los-santostan-haberler
// tasarim/<sayı>/bilgi.json da aynen kopyalanır.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const ad = process.argv[2] || '';
const kaynak = path.join(BURASI, ad);
if (!/^[\w-]+$/.test(ad) || !fs.existsSync(path.join(kaynak, 'sayfalar.html'))) {
  console.error('Kullanım: node uret.mjs <sayı klasörü>');
  process.exit(1);
}
const hedef = path.join(BURASI, '../site/dergiler', ad);
fs.mkdirSync(hedef, { recursive: true });

const tarayici = await chromium.launch({ channel: 'chrome' });
const s = await tarayici.newPage({ viewport: { width: 620, height: 860 }, deviceScaleFactor: 2 });
s.on('requestfailed', r => console.warn('! yüklenemedi:', r.url()));
await s.goto(pathToFileURL(path.join(kaynak, 'sayfalar.html')).href, { waitUntil: 'networkidle' });
await s.evaluate(() => document.fonts.ready);
const tasan = await s.$$eval('section', l => l.flatMap((e, i) => {
  const u = e.getBoundingClientRect();
  return [...e.querySelectorAll('p,h1,h2,h3,li,dd,dt,blockquote,figcaption,h1 span,.logo')].filter(x => {
    const r = x.getBoundingClientRect();
    return r.bottom > u.bottom + 1 || r.right > 621 || x.scrollWidth > x.clientWidth + 2 && x.clientWidth;
  }).map(x => `sayfa ${i + 1}: ${x.textContent.trim().slice(0, 40)}`);
}));
if (tasan.length) console.warn('! Taşan yazı:\n  ' + tasan.join('\n  '));

for (const d of fs.readdirSync(hedef)) if (/^\d+\.jpg$/.test(d)) fs.rmSync(path.join(hedef, d));
const sayfalar = await s.$$('section');
for (let i = 0; i < sayfalar.length; i++) await sayfalar[i].screenshot({ path: path.join(hedef, `${i + 1}.jpg`), type: 'jpeg', quality: 90 });
// data-sudoku taşıyan tablo sitede çözülebilir olur; yeri sayfanın yüzdesi olarak yazılır
const bilgi = JSON.parse(fs.readFileSync(path.join(kaynak, 'bilgi.json'), 'utf8'));
bilgi.sudoku = await s.$$eval('section', l => l.flatMap((e, i) => [...e.querySelectorAll('[data-sudoku]')].map(x => {
  const u = e.getBoundingClientRect(), k = x.getBoundingClientRect(), y = (a, b) => +(a / b * 100).toFixed(3);
  return { sayfa: i + 1, soru: x.dataset.sudoku, yer: [y(k.left - u.left, u.width), y(k.top - u.top, u.height), y(k.width, u.width), y(k.height, u.height)] };
}))[0]);
// data-av="kelimelerin seçicisi" taşıyan harf tablosu sitede işaretlenebilir olur
bilgi.av = await s.$$eval('section', l => l.flatMap((e, i) => [...e.querySelectorAll('[data-av]')].map(x => {
  const u = e.getBoundingClientRect();
  const yer = k => [(k.left - u.left) / u.width, (k.top - u.top) / u.height, k.width / u.width, k.height / u.height].map(v => +(v * 100).toFixed(3));
  const yazi = o => { const r = document.createRange(); r.selectNodeContents(o); return r.getBoundingClientRect(); };
  return {
    sayfa: i + 1, harfler: [...x.children].map(h => h.textContent).join(''), yer: yer(x.getBoundingClientRect()),
    kelimeler: [...e.querySelectorAll(x.dataset.av)].map(o => ({ kelime: o.textContent, yer: yer(yazi(o)) })),
  };
}))[0]);
fs.writeFileSync(path.join(hedef, 'bilgi.json'), JSON.stringify(bilgi, null, 2) + '\n');
await tarayici.close();
console.log(`${sayfalar.length} sayfa yazıldı: site/dergiler/${ad}`);
