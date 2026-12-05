const raflar = document.getElementById('raflar');
const ekle = (ana, etiket, sinif, yazi) => {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (yazi) e.textContent = yazi;
  ana.append(e);
  return e;
};
const okuAdresi = d => 'dergi.html?d=' + encodeURIComponent(d.id);

// Kapak resmi olmayan PDF'lerde ilk sayfa, dergi ekrana yaklaşınca çizilir
const gozcu = new IntersectionObserver(liste => {
  for (const g of liste) {
    if (!g.isIntersecting) continue;
    gozcu.unobserve(g.target);
    g.target.ciz();
  }
}, { rootMargin: '300px' });

DERGILER.forEach((d, i) => {
  const a = ekle(ekle(raflar, 'li', 'dergi'), 'a');
  a.href = okuAdresi(d);
  const kapak = ekle(a, 'div', 'kapak');
  const resim = src => {
    const img = document.createElement('img');
    img.alt = `${d.baslik} kapağı`;
    img.src = src;
    return img;
  };
  if (d.kapak) kapak.append(resim(d.kapak));
  else {
    const bos = ekle(kapak, 'div', 'bos', d.baslik);
    kapak.ciz = async () => {
      try {
        const pdf = await pdfAc(d.pdf);
        bos.replaceWith(resim(await pdfSayfa(pdf, 1, 700)));
        pdf.destroy();
      } catch (e) { console.warn('Kapak çizilemedi:', d.id, e); }
    };
    gozcu.observe(kapak);
  }
  if (i === 0) ekle(kapak, 'span', 'yeni', 'Yeni');
  const et = ekle(a, 'div', 'etiket');
  ekle(et, 'h2', '', d.baslik);
  if (altYazi(d)) ekle(et, 'p', '', altYazi(d));
});

if (DERGILER.length) {
  const son = document.getElementById('son');
  son.href = okuAdresi(DERGILER[0]);
  son.textContent = `Son sayıyı oku: ${DERGILER[0].baslik}`;
  son.hidden = false;
} else {
  raflar.hidden = true;
  document.getElementById('bos').hidden = false;
}
