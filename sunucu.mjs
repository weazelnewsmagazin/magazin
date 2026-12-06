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
      aciklama: bilgi.aciklama,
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
  onizlemeYaz(liste);
  return liste;
}

// Discord, WhatsApp gibi yerlerde link atılınca kapak ve başlık görünsün diye her sayfaya önizleme etiketleri yazılır.
// Bu uygulamalar sayfadaki kodu çalıştırmaz, o yüzden her sayı için oku/<sayı>.html diye ayrı bir sayfa da üretilir.
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const kacir = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function siteAdresi() {
  if (process.env.SITE_ADRESI) return process.env.SITE_ADRESI.replace(/\/?$/, '/');
  try {
    const u = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: KOK, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const m = /github\.com[:/]([^/]+)\/(.+?)(\.git)?$/.exec(u);
    if (m) return m[2].toLowerCase() === `${m[1]}.github.io`.toLowerCase() ? `https://${m[1].toLowerCase()}.github.io/` : `https://${m[1].toLowerCase()}.github.io/${m[2]}/`;
  } catch {}
  return '';
}
// JPEG/PNG resmin boyutu; önizlemede resim baştan doğru boyutla gelsin
function boyut(yol) {
  try {
    const b = fs.readFileSync(yol);
    if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    for (let i = 2; i < b.length;) {
      const m = b[i + 1], u = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + u;
    }
  } catch {}
  return [];
}
function etiketler({ baslik, aciklama, resim, adres, olcu = [] }) {
  return [
    ['og:type', 'website'], ['og:site_name', 'Weazel News Magazin'], ['og:title', baslik], ['og:description', aciklama],
    ['og:url', adres], ['og:image', resim], ['og:image:width', resim && olcu[0]], ['og:image:height', resim && olcu[1]], ['og:image:alt', resim && `${baslik} kapağı`], ['og:locale', 'tr_TR'], ['twitter:card', resim ? 'summary_large_image' : 'summary'],
  ].filter(e => e[1]).map(([k, v]) => `<meta ${k.startsWith('og') ? 'property' : 'name'}="${k}" content="${kacir(v)}">`)
    .concat(`<meta name="description" content="${kacir(aciklama)}">`, '<meta name="theme-color" content="#c9102b">').join('\n');
}
function dosyaYaz(yol, icerik) {
  if (!fs.existsSync(yol) || fs.readFileSync(yol, 'utf8') !== icerik) fs.writeFileSync(yol, icerik);
}
function etiketKoy(dosya, etiket) {
  const yol = path.join(KOK, dosya), eski = fs.readFileSync(yol, 'utf8');
  const blok = `<!-- önizleme: sunucu.mjs yazar -->\n${etiket}\n<!-- /önizleme -->`;
  dosyaYaz(yol, /<!-- önizleme[\s\S]*?<!-- \/önizleme -->/.test(eski) ? eski.replace(/<!-- önizleme[\s\S]*?<!-- \/önizleme -->/, () => blok) : eski.replace('<link rel="icon"', `${blok}\n<link rel="icon"`));
}
function onizlemeYaz(liste) {
  const site = siteAdresi();
  const tarih = t => { const m = /^(\d{4})-(\d{2})/.exec(t || ''); return m ? `${AYLAR[+m[2] - 1]} ${m[1]}` : t || ''; };
  const bilgiler = d => {
    const alt = [d.sayi && `Sayı ${d.sayi}`, tarih(d.tarih)].filter(Boolean).join(', ');
    return {
      baslik: d.baslik,
      aciklama: d.aciklama || `Weazel News Magazin${alt ? `, ${alt}` : ''}. Sayfalarını çevirerek oku.`,
      resim: site && d.kapak ? site + d.kapak : '',
      olcu: d.kapak ? boyut(path.join(KOK, decodeURIComponent(d.kapak.split('?')[0]))) : [],
    };
  };
  const OKU = path.join(KOK, 'oku');
  fs.mkdirSync(OKU, { recursive: true });
  const kalan = new Set(fs.readdirSync(OKU));
  for (const d of liste) {
    const ad = `${d.id}.html`, b = bilgiler(d), hedef = `../dergi.html?d=${encodeURIComponent(d.id)}`;
    kalan.delete(ad);
    dosyaYaz(path.join(OKU, ad), `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${kacir(b.baslik)} | Weazel News Magazin</title>
${etiketler({ ...b, adres: site && `${site}oku/${encodeURIComponent(d.id)}.html` })}
<link rel="icon" href="../simge.svg">
<script>location.replace(${JSON.stringify(hedef).replace(/</g, '\u003c')} + location.hash)</script>
</head>
<body style="background:#1c0306;color:#fff;font:18px system-ui;text-align:center;padding:40px">
<a href="${kacir(hedef)}" style="color:#fff">${kacir(b.baslik)} dergisini aç</a>
</body>
</html>
`);
  }
  for (const d of kalan) if (d.endsWith('.html')) fs.rmSync(path.join(OKU, d));
  // Vitrin ve okuyucu, linkinde sayı adı olsa da en yeni sayıyı gösterir; o adres de çalışsın diye
  const yeni = liste[0] && bilgiler(liste[0]);
  // Site dosyaları ve dergi listesi değişince adresleri de değişir; tarayıcı eskisini önbellekten göstermez
  for (const sayfa of ['index.html', 'dergi.html']) {
    const yol = path.join(KOK, sayfa);
    dosyaYaz(yol, fs.readFileSync(yol, 'utf8').replace(/(<(?:script|link)\b[^>]*?(?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"/g, (t, bas, d) => {
      try { return `${bas}${d}?v=${createHash('md5').update(fs.readFileSync(path.join(KOK, d))).digest('hex').slice(0, 8)}"`; } catch { return t; }
    }));
  }
  etiketKoy('index.html', etiketler({ baslik: 'Weazel News Magazin', aciklama: 'Weazel News Magazin\'in bütün sayıları. Kapağa tıkla, sayfalarını çevirerek oku.', resim: yeni?.resim, olcu: yeni?.olcu, adres: site }));
  etiketKoy('dergi.html', etiketler({ ...(yeni || { baslik: 'Weazel News Magazin', aciklama: 'Weazel News Magazin' }), adres: '' }));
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
