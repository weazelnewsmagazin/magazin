// Dergi sayfasındaki sudokunun üstüne tıklanabilir kutular koyar. Yazılanlar bu tarayıcıda saklanır.
let sdk = null;      // { kutu, soru, cozum, deger, hucreler, secili, anahtar }

function sudokuKur(ic, dergi) {
  const { soru, yer } = dergi.sudoku;
  const kutu = document.createElement('div');
  kutu.className = 'sdk';
  ['left', 'top', 'width', 'height'].forEach((k, i) => { kutu.style[k] = yer[i] + '%'; });
  sdk = { kutu, soru, cozum: sudokuCoz([...soru]), deger: [...soru], hucreler: [], secili: -1, anahtar: `sudoku-${dergi.id}-${soru}` };
  try {
    const kayit = localStorage.getItem(sdk.anahtar) || '';
    if (/^\d{81}$/.test(kayit)) sdk.deger = [...soru].map((c, i) => c !== '0' ? c : kayit[i]);
  } catch {}
  for (let i = 0; i < 81; i++) {
    const h = document.createElement('button');
    h.onclick = () => sudokuSec(sdk.secili === i ? -1 : i);
    kutu.append(h);
    sdk.hucreler.push(h);
  }
  ic.append(kutu);
  sudokuCiz();
}
// İki kutu aynı satırda, sütunda ya da karede mi
function sudokuKomsu(a, b) {
  const ra = a / 9 | 0, rb = b / 9 | 0, ca = a % 9, cb = b % 9;
  return a !== b && (ra === rb || ca === cb || ((ra / 3 | 0) === (rb / 3 | 0) && (ca / 3 | 0) === (cb / 3 | 0)));
}
// Bulmacanın çözümü: her adımda en az seçeneği kalan kutu denenir
function sudokuCoz(d) {
  let kutu = -1, secenek;
  for (let i = 0; i < 81; i++) {
    if (d[i] !== '0') continue;
    const s = [...'123456789'].filter(r => !d.some((v, j) => v === r && sudokuKomsu(i, j)));
    if (kutu < 0 || s.length < secenek.length) { kutu = i; secenek = s; }
  }
  if (kutu < 0) return d;
  for (const r of secenek) {
    const c = sudokuCoz(d.map((v, i) => i === kutu ? r : v));
    if (c) return c;
  }
  return null;
}
function sudokuCiz() {
  const { soru, deger, cozum, secili } = sdk;
  const bitti = deger.every((v, i) => v === cozum[i]);
  const rakam = secili < 0 ? '0' : deger[secili];
  const yanlis = secili >= 0 && rakam !== '0' && rakam !== cozum[secili];
  sdk.kutu.classList.toggle('bitti', bitti);
  sdk.hucreler.forEach((h, i) => {
    const v = deger[i], hata = v !== '0' && v !== cozum[i], komsu = secili >= 0 && sudokuKomsu(secili, i);
    h.className = [
      i === secili && 'secili', hata && 'yanlis',
      rakam !== '0' && v === rakam && (yanlis && komsu ? 'cakisan' : 'ayni'), komsu && 'hiza',
    ].filter(Boolean).join(' ');
    if (soru[i] === '0') h.textContent = v === '0' ? '' : v;
    h.setAttribute('aria-label', `${(i / 9 | 0) + 1}. satır, ${i % 9 + 1}. sütun, ${v === '0' ? 'boş' : v}${hata ? ', yanlış' : ''}`);
  });
  // Dokuzu da yerine konmuş rakam tuşlarda söner
  for (const b of $('rakamlar').children) b.disabled = deger.filter((v, i) => v === b.dataset.r && v === cozum[i]).length === 9;
  return bitti;
}
function sudokuSec(i) {
  sdk.secili = i;
  $('rakamlar').hidden = i < 0 || sdk.soru[i] !== '0';
  sudokuCiz();
}
function sudokuBirak() {
  if (sdk && sdk.secili >= 0) sudokuSec(-1);
}
function sudokuYaz(rakam) {
  if (sdk.soru[sdk.secili] !== '0') return;
  sdk.deger[sdk.secili] = rakam;
  try { localStorage.setItem(sdk.anahtar, sdk.deger.join('')); } catch {}
  if (sudokuCiz()) {
    sudokuSec(-1);
    bilgi('Tebrikler, sudokuyu çözdün!');
  }
}

for (const r of '1234567890') {
  const b = document.createElement('button');
  if (r === '0') {
    b.setAttribute('aria-label', 'Sil');
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5m0-5-5 5"/></svg>';
  } else b.textContent = r;
  b.dataset.r = r;
  b.onclick = () => sudokuYaz(r);
  $('rakamlar').append(b);
}
// Okuyucunun ok tuşlarından önce çalışmalı, o yüzden yakalama aşamasında
addEventListener('keydown', e => {
  if (!sdk || sdk.secili < 0 || e.ctrlKey || e.altKey || e.metaKey) return;
  const adim = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 9, ArrowUp: -9 }[e.key];
  if (/^[1-9]$/.test(e.key)) sudokuYaz(e.key);
  else if (['Backspace', 'Delete', '0'].includes(e.key)) sudokuYaz('0');
  else if (e.key === 'Escape') sudokuBirak();
  else if (adim) {
    const i = (sdk.secili + adim + 81) % 81;
    sudokuSec(i);
    sdk.hucreler[i].focus({ preventScroll: true });
  } else return;
  e.preventDefault();
}, true);
