// Dergi sayfasındaki kelime avını işaretlenebilir yapar.
// Harflerin üstünden sürüklenir ya da önce ilk, sonra son harfe dokunulur. Bulunanlar bu tarayıcıda saklanır.
let av = null;       // { harfler, n, hucreler, kelimeler, cizgiler, bulunan: Map(kelime -> hücreler), bas, anahtar }

function avKur(ic, dergi) {
  const { harfler, yer, kelimeler } = dergi.av;
  const kutu = (sinif, y) => {
    const e = document.createElement('div');
    e.className = sinif;
    ['left', 'top', 'width', 'height'].forEach((k, i) => { e.style[k] = y[i] + '%'; });
    ic.append(e);
    return e;
  };
  const n = Math.sqrt(harfler.length);
  const tablo = kutu('avt', yer);
  tablo.style.setProperty('--n', n);
  av = { harfler, n, kelimeler: kelimeler.map(k => k.kelime), hucreler: [], bulunan: new Map(), bas: -1, anahtar: `av-${dergi.id}-${harfler}` };
  av.cizgiler = kelimeler.map(k => kutu('avk', k.yer));
  for (let i = 0; i < harfler.length; i++) {
    const b = document.createElement('button');
    b.dataset.i = i;
    b.setAttribute('aria-label', `${harfler[i]}, ${(i / n | 0) + 1}. satır, ${i % n + 1}. sütun`);
    tablo.append(b);
    av.hucreler.push(b);
  }
  try {
    for (const yol of JSON.parse(localStorage.getItem(av.anahtar) || '[]')) {
      const k = avKelime(yol);
      if (k) av.bulunan.set(k, yol);
    }
  } catch {}

  let basili = false, ilk = -1, bekleyen = -1;
  const altindaki = e => {
    const h = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.avt button');
    return h ? +h.dataset.i : -1;
  };
  tablo.addEventListener('pointerdown', e => {
    const i = altindaki(e);
    if (i < 0 || e.button) return;
    basili = true; ilk = i; bekleyen = av.bas;
    tablo.setPointerCapture(e.pointerId);
    if (bekleyen < 0) av.bas = i;
    avCiz(avYol(av.bas, i));
  });
  tablo.addEventListener('pointermove', e => {
    if (!basili) return;
    const i = altindaki(e);
    if (i < 0) return;
    if (i !== ilk) { av.bas = ilk; bekleyen = -1; }      // sürükleme, bekleyen ilk harfin yerine geçer
    avCiz(avYol(av.bas, i));
  });
  tablo.addEventListener('pointerup', e => {
    if (!basili) return;
    basili = false;
    const i = altindaki(e);
    if (i === ilk && bekleyen < 0 && av.bas === i) return avCiz([i]);      // ilk dokunuş: son harfi bekle
    avDene(av.bas, i);
  });
  tablo.addEventListener('pointercancel', () => { basili = false; avBirak(); });
  // Klavyeyle Enter ya da boşluk
  tablo.addEventListener('click', e => {
    if (e.detail || !e.target.dataset.i) return;
    const i = +e.target.dataset.i;
    if (av.bas < 0) { av.bas = i; avCiz([i]); } else avDene(av.bas, i);
  });
  avCiz();
}
// İki harf arasındaki düz çizgi; yatay, dikey ya da çapraz değilse yalnızca ilk harf
function avYol(a, b) {
  const { n } = av;
  if (a < 0 || b < 0) return a < 0 ? [] : [a];
  const dy = (b / n | 0) - (a / n | 0), dx = b % n - a % n, u = Math.max(Math.abs(dy), Math.abs(dx));
  if (dy && dx && Math.abs(dy) !== Math.abs(dx)) return [a];
  return Array.from({ length: u + 1 }, (_, i) => a + (Math.sign(dy) * n + Math.sign(dx)) * i);
}
function avKelime(yol) {
  const s = yol.map(i => av.harfler[i]);
  const duz = s.join(''), ters = s.reverse().join('');
  return av.kelimeler.find(k => k === duz || k === ters);
}
function avDene(a, b) {
  const yol = avYol(a, b), k = avKelime(yol);
  av.bas = -1;
  if (k && !av.bulunan.has(k)) {
    av.bulunan.set(k, yol);
    try { localStorage.setItem(av.anahtar, JSON.stringify([...av.bulunan.values()])); } catch {}
    bilgi(av.bulunan.size === av.kelimeler.length ? 'Tebrikler, bütün kelimeleri buldun!' : `${k} bulundu, ${av.kelimeler.length - av.bulunan.size} kelime kaldı`);
  }
  avCiz();
}
function avCiz(secim = []) {
  const bulunan = new Set([...av.bulunan.values()].flat());
  av.hucreler.forEach((h, i) => { h.className = secim.includes(i) ? 'secili' : bulunan.has(i) ? 'bulundu' : ''; });
  av.cizgiler.forEach((c, i) => c.classList.toggle('bulundu', av.bulunan.has(av.kelimeler[i])));
}
function avBirak() {
  if (!av) return;
  av.bas = -1;
  avCiz();
}
