const $ = id => document.getElementById(id);
const dugme = is => document.querySelectorAll(`[data-is=${is}]`);
// Adreste sayı yoksa (ör. yalnızca dergi.html) en yeni sayı açılır
const istenenId = new URLSearchParams(location.search).get('d');
const dergi = istenenId ? DERGILER.find(d => d.id === istenenId) : DERGILER[0];
if (dergi && !istenenId) history.replaceState(null, '', `?d=${encodeURIComponent(dergi.id)}${location.hash}`);
const azHareket = matchMedia('(prefers-reduced-motion:reduce)').matches;

let sayfaSayisi = 0, oran = .72, pdf = null;
let kitap = null, tekSayfa = false, genislik = 0, simdiki = 0;
let buyuk = false, kayX = 0, kayY = 0;
let sesAcik = true;
try { sesAcik = localStorage.getItem('sayfa-sesi') !== 'kapali'; } catch {}

// ---------- sayfaların yüklenmesi ----------
const icler = [];                 // her sayfanın içeriği; kitap yeniden kurulunca taşınır
const yuklenen = new Map();       // sayfa no -> yükleme sözü
function sayfaYukle(i) {
  if (!yuklenen.has(i)) {
    yuklenen.set(i, (async () => {
      const img = new Image();
      img.alt = `Sayfa ${i + 1}`;
      img.draggable = false;
      img.src = pdf ? await pdfSayfa(pdf, i + 1, 1500) : dergi.sayfalar[i];
      await img.decode();
      icler[i].replaceChildren(img);
      if (dergi.sudoku?.sayfa === i + 1) sudokuKur(icler[i], dergi);
      if (dergi.av?.sayfa === i + 1) avKur(icler[i], dergi);
    })().catch(e => {
      console.warn(e);
      yuklenen.delete(i);
      icler[i].textContent = `${i + 1}. sayfa yüklenemedi`;
    }));
  }
  return yuklenen.get(i);
}
// Önce açık sayfalar, sonra komşuları
async function cevreyiYukle() {
  for (const k of [0, 1, 2, 3, -1, -2, 4, 5]) {
    const i = simdiki + k;
    if (i < 0 || i >= sayfaSayisi) continue;
    const soz = sayfaYukle(i);
    if (pdf) await soz;
  }
}

// ---------- kitap ----------
function olcu() {
  const s = $('sahne'), w = s.clientWidth, h = s.clientHeight;
  const tek = w < 700 || w < h * .95;
  const bosX = w < 700 ? 28 : 150;
  const en = Math.floor(Math.min((w - bosX) / (tek ? 1 : 2), (h - 28) * oran));
  return { tek, en: Math.max(en, 120) };
}
function kur() {
  const o = olcu();
  if (kitap && o.en === genislik && o.tek === tekSayfa) return;
  if (kitap) {
    kitap.getRender().render = () => {};      // eski kitabın çizim döngüsünü sustur
    kitap.destroy();
  }
  genislik = o.en;
  tekSayfa = o.tek;
  const boy = Math.round(genislik / oran);
  const kok = $('kitap');
  kok.className = 'kitap ' + (tekSayfa ? 'tekli' : 'cift');
  kok.style.width = genislik * (tekSayfa ? 1 : 2) + 'px';
  kok.style.height = boy + 'px';
  const kutu = sinif => Object.assign(document.createElement('div'), { className: sinif });
  const blok = kutu('blok');
  kok.replaceChildren(kutu('kenar sol'), kutu('kenar sag'), blok);
  const sayfalar = icler.map((ic, i) => {
    const s = kutu('sayfa ' + (i % 2 ? 'solda' : 'sagda'));
    s.append(ic);
    blok.append(s);
    return s;
  });
  kitap = new St.PageFlip(blok, {
    width: genislik, height: boy, size: 'fixed', autoSize: false,
    showCover: true, usePortrait: tekSayfa, startPage: simdiki,
    flippingTime: azHareket ? 1 : 850, maxShadowOpacity: .5,
    mobileScrollSupport: false, swipeDistance: 24, showPageCorners: !azHareket,
  });
  kitap.loadFromHTML(sayfalar);
  kitap.on('flip', e => { simdiki = e.data; guncelle(); });
  kitap.on('changeState', e => {
    if (e.data === 'flipping') { sesCal(); $('kitap').style.transform = 'none'; }
    if (e.data === 'read') ortala();
  });
  simdiki = kitap.getCurrentPageIndex();
  guncelle();
}
// Dergi kapalıyken 'on' ya da 'arka', açıkken boş
// (kitaplık tek sayfalık dergiyi sol yana koyar, o yüzden arka sayılır)
const kapali = () => tekSayfa ? '' : simdiki === 0 && sayfaSayisi > 1 ? 'on' : (sayfaSayisi % 2 === 0 || sayfaSayisi === 1) && simdiki >= sayfaSayisi - 1 ? 'arka' : '';
// Kapalı dergi yarım genişliktedir; ekranın ortasına kaydırılır
function ortala() {
  const k = kapali();
  $('kitap').style.transform = k ? `translateX(${k === 'on' ? -25 : 25}%)` : 'none';
}
const sonda = () => simdiki + (tekSayfa || kapali() ? 1 : 2) >= sayfaSayisi;
function guncelle() {
  sudokuBirak();
  avBirak();
  // bulmaca çözülürken sayfanın köşesi fareyle kıpırdamasın
  const bulmaca = [dergi.sudoku, dergi.av].some(b => b && (b.sayfa - 1 === simdiki || b.sayfa - 2 === simdiki));
  kitap.getSettings().showPageCorners = !azHareket && !bulmaca;
  ortala();
  const k = kapali();
  const ikili = !tekSayfa && !k && simdiki + 1 < sayfaSayisi;
  const kalin = Math.min(9, 2 + sayfaSayisi / 8);
  document.querySelector('.kenar.sol').style.width = tekSayfa || k === 'on' ? 0 : Math.round(kalin * simdiki / sayfaSayisi) + 'px';
  document.querySelector('.kenar.sag').style.width = k === 'arka' ? 0 : Math.round(kalin * (1 - simdiki / sayfaSayisi)) + 'px';
  $('sayac').textContent = `${simdiki + 1}${ikili ? '-' + (simdiki + 2) : ''} / ${sayfaSayisi}`;
  dugme('geri').forEach(b => { b.disabled = simdiki === 0; });
  dugme('ileri').forEach(b => { b.disabled = sonda(); });
  for (const b of $('kucukler').children) {
    const no = +b.dataset.no;
    b.setAttribute('aria-current', no === simdiki || (ikili && no === simdiki + 1));
  }
  history.replaceState(null, '', location.pathname + location.search + (simdiki ? '#sayfa-' + (simdiki + 1) : ''));
  cevreyiYukle();
}
const hazir = () => kitap && ['read', 'fold_corner'].includes(kitap.getState());
const ileri = () => { if (hazir() && !sonda()) { yakin(false); kitap.flipNext('bottom'); } };
const geri = () => { if (hazir() && simdiki > 0) { yakin(false); kitap.flipPrev('bottom'); } };
async function git(i) {
  if (!hazir()) return;
  yakin(false);
  const hedef = tekSayfa || i === 0 || i % 2 ? i : i - 1;      // çift sayfanın sol yanı
  if (hedef === simdiki) return;
  await Promise.all([hedef, hedef + 1].filter(n => n < sayfaSayisi).map(sayfaYukle));
  kitap.flip(hedef, 'bottom');
}

// ---------- kâğıt sesi (dosya yok, tarayıcıda üretilir) ----------
let ses;
function sesCal() {
  if (!sesAcik || !navigator.userActivation?.hasBeenActive) return;
  try {
    ses ||= new AudioContext();
    ses.resume();
    const sure = .42, n = Math.floor(ses.sampleRate * sure), t = ses.currentTime;
    const tampon = ses.createBuffer(1, n, ses.sampleRate), v = tampon.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const p = i / n;
      v[i] = (Math.random() * 2 - 1) * (Math.sin(Math.PI * p) ** 2 * .7 + (p > .72 ? Math.exp(-(p - .72) * 40) * .6 : 0));
    }
    const k = ses.createBufferSource(), f = ses.createBiquadFilter(), g = ses.createGain();
    k.buffer = tampon;
    f.type = 'bandpass';
    f.Q.value = .7;
    f.frequency.setValueAtTime(1400, t);
    f.frequency.linearRampToValueAtTime(4200, t + sure);
    g.gain.value = .16;
    k.connect(f).connect(g).connect(ses.destination);
    k.start();
  } catch {}
}

// ---------- yakınlaştırma ----------
const OLCEK = 2;
function yakinCiz() {
  const s = $('sahne');
  const mx = Math.max(0, ($('kitap').clientWidth * OLCEK - s.clientWidth) / 2 + 30);
  const my = Math.max(0, ($('kitap').clientHeight * OLCEK - s.clientHeight) / 2 + 30);
  kayX = Math.max(-mx, Math.min(mx, kayX));
  kayY = Math.max(-my, Math.min(my, kayY));
  $('buyutec').style.transform = buyuk ? `translate(${kayX}px,${kayY}px) scale(${OLCEK})` : 'none';
}
function yakin(ac) {
  if (ac === buyuk) return;
  buyuk = ac;
  kayX = 0;
  kayY = ac ? 1e5 : 0;            // sayfanın üstünden başla
  $('surukle').hidden = !ac;
  $('sahne').classList.toggle('buyuk', ac);
  dugme('buyut')[0].setAttribute('aria-pressed', ac);
  yakinCiz();
}
let tutus = null;
const surukle = $('surukle');
surukle.addEventListener('pointerdown', e => {
  tutus = { x: e.clientX - kayX, y: e.clientY - kayY };
  surukle.setPointerCapture(e.pointerId);
  $('buyutec').classList.add('tut');
});
surukle.addEventListener('pointermove', e => {
  if (!tutus) return;
  kayX = e.clientX - tutus.x;
  kayY = e.clientY - tutus.y;
  yakinCiz();
});
const birak = () => { tutus = null; $('buyutec').classList.remove('tut'); };
surukle.addEventListener('pointerup', birak);
surukle.addEventListener('pointercancel', birak);
surukle.addEventListener('dblclick', () => yakin(false));
$('sahne').addEventListener('wheel', e => {
  if (!buyuk || e.target.closest('.kucukler')) return;
  e.preventDefault();
  kayX -= e.deltaX;
  kayY -= e.deltaY;
  yakinCiz();
}, { passive: false });

// ---------- küçük sayfalar ----------
async function kucukDoldur(kutu) {
  for (const b of [...kutu.children]) {
    const no = +b.dataset.no, img = new Image();
    img.alt = '';
    try { img.src = pdf ? await pdfSayfa(pdf, no + 1, 170) : dergi.sayfalar[no]; } catch { continue; }
    b.firstChild.append(img);
  }
}
function kucukAc(ac) {
  const kutu = $('kucukler');
  kutu.hidden = !ac;
  dugme('kucuk')[0].setAttribute('aria-pressed', ac);
  if (!ac) return;
  if (!kutu.children.length) {
    kutu.style.setProperty('--oran', oran);
    for (let i = 0; i < sayfaSayisi; i++) {
      const b = document.createElement('button');
      b.dataset.no = i;
      b.setAttribute('aria-label', `${i + 1}. sayfaya git`);
      b.append(document.createElement('span'), String(i + 1));
      b.onclick = () => { kucukAc(false); git(i); };
      kutu.append(b);
    }
    guncelle();
    kucukDoldur(kutu);
  }
  kutu.querySelector('[aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

// ---------- düğmeler, klavye ----------
let bilgiSayaci;
function bilgi(yazi) {
  $('bilgi').textContent = yazi;
  $('bilgi').hidden = false;
  clearTimeout(bilgiSayaci);
  bilgiSayaci = setTimeout(() => { $('bilgi').hidden = true; }, 2600);
}
const isler = {
  ileri, geri,
  kucuk: () => kucukAc($('kucukler').hidden),
  buyut: () => yakin(!buyuk),
  ses: () => {
    sesAcik = !sesAcik;
    dugme('ses')[0].setAttribute('aria-pressed', sesAcik);
    try { localStorage.setItem('sayfa-sesi', sesAcik ? 'acik' : 'kapali'); } catch {}
    bilgi(sesAcik ? 'Sayfa sesi açık' : 'Sayfa sesi kapalı');
  },
  baglanti: async () => {
    // Bu adres Discord gibi yerlerde kapağıyla görünür
    const adres = new URL(`oku/${encodeURIComponent(dergi.id)}.html${location.hash}`, location.href).href;
    try { await navigator.clipboard.writeText(adres); bilgi('Derginin bağlantısı kopyalandı'); }
    catch { bilgi('Kopyalanamadı. Adres çubuğundaki bağlantıyı kullan.'); }
  },
  tam: async () => {
    try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); }
    catch { bilgi('Tam ekran açılamadı'); }
  },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-is]');
  if (b && kitap) isler[b.dataset.is]();
});
document.addEventListener('fullscreenchange', () => dugme('tam')[0].setAttribute('aria-pressed', !!document.fullscreenElement));
if (!document.fullscreenEnabled) dugme('tam')[0].hidden = true;
dugme('ses')[0].setAttribute('aria-pressed', sesAcik);
addEventListener('keydown', e => {
  if (!kitap || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
  const is = {
    ArrowRight: ileri, PageDown: ileri, ArrowLeft: geri, PageUp: geri,
    Home: () => git(0), End: () => git(sayfaSayisi - 1),
    Escape: () => { avBirak(); yakin(false); kucukAc(false); },
  }[e.key];
  if (is) { e.preventDefault(); is(); }
});
let boyutSayaci;
new ResizeObserver(() => {
  clearTimeout(boyutSayaci);
  boyutSayaci = setTimeout(() => { if (kitap) { yakin(false); kur(); } }, 180);
}).observe($('sahne'));

// ---------- açılış ----------
const durumYaz = yazi => { $('durum').firstElementChild.textContent = yazi; };
async function basla() {
  if (!dergi) return durumYaz('Bu dergi rafta yok. Kaldırılmış ya da adresi değişmiş olabilir.');
  document.title = `${dergi.baslik} | Weazel News Magazin`;
  $('baslik').textContent = [dergi.baslik, altYazi(dergi)].filter(Boolean).join(', ');
  if (/^#[0-9a-f]{6}$/i.test(dergi.renk || '')) document.body.style.setProperty('--masa', dergi.renk);
  if (dergi.pdf && location.protocol === 'file:') return durumYaz('PDF dergiler dosyaya çift tıklayarak açılamaz. Siteyi Baslat.bat ile aç.');
  try {
    if (dergi.pdf) {
      pdf = await pdfAc(dergi.pdf, p => {
        if (p.total) durumYaz(`Dergi açılıyor… %${Math.min(100, Math.round(p.loaded / p.total * 100))}`);
      });
      sayfaSayisi = pdf.numPages;
      const v = (await pdf.getPage(1)).getViewport({ scale: 1 });
      oran = v.width / v.height;
    } else {
      sayfaSayisi = dergi.sayfalar.length;
      const ilk = new Image();
      ilk.src = dergi.sayfalar[0];
      await ilk.decode();
      oran = ilk.naturalWidth / ilk.naturalHeight;
    }
  } catch (e) {
    console.error(e);
    return durumYaz('Dergi açılamadı. Bağlantını kontrol edip sayfayı yenile.');
  }
  for (let i = 0; i < sayfaSayisi; i++) {
    const ic = document.createElement('div');
    ic.className = 'ic';
    ic.textContent = i + 1;
    icler.push(ic);
  }
  const istenen = +(/^#sayfa-(\d+)$/.exec(location.hash)?.[1] || 1) - 1;
  simdiki = Math.max(0, Math.min(sayfaSayisi - 1, istenen));
  await sayfaYukle(simdiki);
  $('durum').hidden = true;
  kur();
}
addEventListener('DOMContentLoaded', basla);
