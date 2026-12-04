// Dergi sayfasındaki sudokunun üstüne tıklanabilir kutular koyar. Yazılanlar bu tarayıcıda saklanır.
let sdk = null;      // { kutu, soru, deger, hucreler, secili, anahtar }

function sudokuKur(ic, dergi) {
  const { soru, yer } = dergi.sudoku;
  const kutu = document.createElement('div');
  kutu.className = 'sdk';
  ['left', 'top', 'width', 'height'].forEach((k, i) => { kutu.style[k] = yer[i] + '%'; });
  sdk = { kutu, soru, deger: [...soru], hucreler: [], secili: -1, anahtar: `sudoku-${dergi.id}-${soru}` };
  try {
    const kayit = localStorage.getItem(sdk.anahtar) || '';
    if (/^\d{81}$/.test(kayit)) sdk.deger = [...soru].map((c, i) => c !== '0' ? c : kayit[i]);
  } catch {}
  for (let i = 0; i < 81; i++) {
    const bos = soru[i] === '0';
    const h = document.createElement(bos ? 'button' : 'span');
    if (bos) h.onclick = () => sudokuSec(sdk.secili === i ? -1 : i);
    kutu.append(h);
    sdk.hucreler.push(h);
  }
  ic.append(kutu);
  sudokuCiz();
}
// Aynı satırda, sütunda ya da karede tekrar eden rakamlar
function sudokuCakisan() {
  const d = sdk.deger, kotu = new Set();
  for (let a = 0; a < 81; a++) for (let b = a + 1; b < 81; b++) {
    if (d[a] === '0' || d[a] !== d[b]) continue;
    const ra = a / 9 | 0, rb = b / 9 | 0, ca = a % 9, cb = b % 9;
    if (ra === rb || ca === cb || ((ra / 3 | 0) === (rb / 3 | 0) && (ca / 3 | 0) === (cb / 3 | 0))) kotu.add(a).add(b);
  }
  return kotu;
}
function sudokuCiz() {
  const kotu = sudokuCakisan();
  const bitti = !kotu.size && !sdk.deger.includes('0');
  sdk.kutu.classList.toggle('bitti', bitti);
  sdk.hucreler.forEach((h, i) => {
    if (sdk.soru[i] !== '0') return;
    const v = sdk.deger[i];
    h.textContent = v === '0' ? '' : v;
    h.className = kotu.has(i) ? 'yanlis' : i === sdk.secili ? 'secili' : '';
    h.setAttribute('aria-label', `${(i / 9 | 0) + 1}. satır, ${i % 9 + 1}. sütun, ${v === '0' ? 'boş' : v}`);
  });
  return bitti;
}
function sudokuSec(i) {
  sdk.secili = i;
  $('rakamlar').hidden = i < 0;
  sudokuCiz();
}
function sudokuBirak() {
  if (sdk && sdk.secili >= 0) sudokuSec(-1);
}
function sudokuYaz(rakam) {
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
    let i = sdk.secili;
    do { i = (i + adim + 81) % 81; } while (sdk.soru[i] !== '0');
    sudokuSec(i);
    sdk.hucreler[i].focus({ preventScroll: true });
  } else return;
  e.preventDefault();
}, true);
