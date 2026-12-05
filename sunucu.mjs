// Dergileri tarar, listeyi yazar ve siteyi bilgisayarında açar.
//   node sunucu.mjs          -> siteyi http://localhost:4173 adresinde çalıştırır
//   node sunucu.mjs --liste  -> yalnızca dergiler/liste.js dosyasını yeniler
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const KOK = path.dirname(fileURLToPath(import.meta.url));
const DERGILER = path.join(KOK, 'dergiler');
const PORT = Number(process.env.PORT) || 4173;
const RESIM = /\.(jpe?g|png|webp|avif|gif)$/i;
const dogal = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' }).compare;
const adres = (...p) => ['dergiler', ...p].map(encodeURIComponent).join('/');
// Resim değişince adresi de değişir, tarayıcı eskisini göstermez
const resim = (...p) => `${adres(...p)}?v=${createHash('md5').update(fs.readFileSync(path.join(DERGILER, ...p))).digest('hex').slice(0, 8)}`;
const duzelt = ad => ad.replace(/[-_\s]+/g, ' ').trim().replace(/(^|\s)(\S)/g, (_, b, h) => b + h.toLocaleUpperCase('tr'));

// Tarihi yazılmamış dergi: GitHub'a eklendiği ay, henüz eklenmediyse dosyanın ayı
const tarihler = new Map();
function eklenme(yol) {
  if (!tarihler.has(yol)) {
    let t = '';
    try {
      t = execFileSync('git', ['log', '--diff-filter=A', '--format=%as', '--', yol], { cwd: DERGILER, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split(/\s+/).pop();
    } catch {}
    tarihler.set(yol, (t || fs.statSync(yol).mtime.toISOString()).slice(0, 7));
  }
  return tarihler.get(yol);
}

function listeYaz() {
  const liste = [];
  for (const g of fs.readdirSync(DERGILER, { withFileTypes: true })) {
    const yol = path.join(DERGILER, g.name);
    if (g.isFile() && /\.pdf$/i.test(g.name)) {
      const ad = g.name.slice(0, -4);
      liste.push({ id: ad, baslik: duzelt(ad), tarih: eklenme(yol), pdf: adres(g.name) });
      continue;
    }
    if (!g.isDirectory()) continue;
    const dosyalar = fs.readdirSync(yol).sort(dogal);
    let bilgi = {};
    if (dosyalar.includes('bilgi.json')) {
      try { bilgi = JSON.parse(fs.readFileSync(path.join(yol, 'bilgi.json'), 'utf8').replace(/^﻿/, '')); }
      catch (e) { console.warn(`! ${g.name}/bilgi.json okunamadı, yok sayıldı: ${e.message}`); }
    }
    const kapak = dosyalar.find(d => /^kapak\./i.test(d) && RESIM.test(d));
    const sayfalar = dosyalar.filter(d => RESIM.test(d) && d !== kapak);
    const pdf = dosyalar.find(d => /\.pdf$/i.test(d));
    if (!pdf && !sayfalar.length) {
      console.warn(`! ${g.name} klasöründe PDF ya da sayfa resmi yok, atlandı`);
      continue;
    }
    liste.push({
      id: g.name,
      baslik: String(bilgi.baslik || duzelt(g.name)),
      sayi: bilgi.sayi,
      tarih: String(bilgi.tarih || eklenme(yol)),
      renk: bilgi.renk,
      sudoku: bilgi.sudoku,
      av: bilgi.av,
      kapak: kapak ? resim(g.name, kapak) : pdf ? undefined : resim(g.name, sayfalar[0]),
      ...(pdf ? { pdf: adres(g.name, pdf) } : { sayfalar: sayfalar.map(s => resim(g.name, s)) }),
    });
  }
  // En yeni dergi başta
  liste.sort((a, b) => dogal(b.tarih, a.tarih) || (Number(b.sayi) || 0) - (Number(a.sayi) || 0) || dogal(a.baslik, b.baslik));
  const icerik = '// Bu dosyayı elle değiştirme, sunucu.mjs üretir.\nwindow.DERGILER_LISTESI = ' + JSON.stringify(liste, null, 1) + ';\n';
  const hedef = path.join(DERGILER, 'liste.js');
  if (!fs.existsSync(hedef) || fs.readFileSync(hedef, 'utf8') !== icerik) fs.writeFileSync(hedef, icerik);
  return liste;
}

const ilk = listeYaz();
console.log(`Rafta ${ilk.length} dergi var:`);
for (const d of ilk) console.log(`  - ${d.baslik}`);

if (!process.argv.includes('--liste')) {
  const TUR = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.pdf': 'application/pdf',
  };
  http.createServer((istek, yanit) => {
    let yol;
    try { yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname); }
    catch { yanit.writeHead(400).end(); return; }
    if (yol.endsWith('/')) yol += 'index.html';
    // Yeni eklenen dergi, sayfayı yenileyince görünsün
    if (yol === '/dergiler/liste.js') { try { listeYaz(); } catch (e) { console.warn(e.message); } }
    const dosya = path.join(KOK, yol);
    let st;
    try { st = dosya.startsWith(KOK + path.sep) && fs.statSync(dosya); } catch {}
    if (!st || !st.isFile()) {
      yanit.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
      return;
    }
    const bas = { 'Content-Type': TUR[path.extname(dosya).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
    const a = /^bytes=(\d+)-(\d*)$/.exec(istek.headers.range || '');
    if (a && +a[1] < st.size) {
      const b = +a[1], s = Math.min(a[2] ? +a[2] : st.size - 1, st.size - 1);
      yanit.writeHead(206, { ...bas, 'Content-Range': `bytes ${b}-${s}/${st.size}`, 'Content-Length': Math.max(0, s - b + 1) });
      fs.createReadStream(dosya, { start: b, end: s }).pipe(yanit);
    } else {
      yanit.writeHead(200, { ...bas, 'Content-Length': st.size });
      fs.createReadStream(dosya).pipe(yanit);
    }
  }).on('error', e => {
    console.error(e.code === 'EADDRINUSE' ? `Site zaten açık olabilir: http://localhost:${PORT}` : e.message);
    process.exitCode = 1;
  }).listen(PORT, '127.0.0.1', () => console.log(`\nSite açık: http://localhost:${PORT}\nKapatmak için bu pencereyi kapat.`));
}
