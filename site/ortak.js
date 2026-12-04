// Vitrin ve okuyucunun ortak kullandığı yardımcılar
const DERGILER = window.DERGILER_LISTESI || [];

const tarihYaz = t => {
  const m = /^(\d{4})-(\d{2})/.exec(t || '');
  return m ? new Date(+m[1], +m[2] - 1, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) : (t || '');
};
const altYazi = d => [d.sayi && `Sayı ${d.sayi}`, tarihYaz(d.tarih)].filter(Boolean).join(', ');

// PDF desteği yalnızca gerektiğinde yüklenir
const tamAdres = a => new URL(a, document.baseURI).href;
let pdfjs;
async function pdfAc(adres, ilerleme) {
  if (!pdfjs) {
    pdfjs = await import(tamAdres('kutuphane/pdf.min.mjs'));
    pdfjs.GlobalWorkerOptions.workerSrc = tamAdres('kutuphane/pdf.worker.min.mjs');
  }
  const is = pdfjs.getDocument({
    url: tamAdres(adres),
    cMapUrl: tamAdres('kutuphane/cmaps/'), cMapPacked: true,
    standardFontDataUrl: tamAdres('kutuphane/standard_fonts/'),
  });
  if (ilerleme) is.onProgress = ilerleme;
  return is.promise;
}
// PDF sayfasını verilen genişlikte resme çevirir
async function pdfSayfa(pdf, no, genislik) {
  const s = await pdf.getPage(no);
  const vp = s.getViewport({ scale: genislik / s.getViewport({ scale: 1 }).width });
  const c = document.createElement('canvas');
  c.width = Math.round(vp.width);
  c.height = Math.round(vp.height);
  await s.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9));
  c.width = c.height = 0;
  return URL.createObjectURL(blob);
}
