// Dergi sayfalarını üretir:  node uret.mjs sayi-5-ornek   (yalnızca adı verilen sayılar yeniden yazılır)
// Kontrol görüntüleri tasarim/onizleme klasörüne düşer.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import * as S from './sahneler.mjs';
import { fileURLToPath } from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
fs.mkdirSync('onizleme', { recursive: true });
const HEDEF = path.resolve('../site/dergiler');

const sayilar = [
 { id: 'sayi-4-vinewood-geceleri', pdf: true, baslik: 'Vinewood Geceleri', sayi: 4, tarih: '2026-12', ay: 'Aralık 2026', masa: '#2b0b5c', ana: '#8f1d7c', acik: '#fff0f3', vurgu: '#ffb04f', logo: '#fff', yazi: '#fff', font: 'Bodoni Moda', fw: 800, sahne: S.gece(), bant: 455, kapakYer: 'orta',
   spot: ['Şehir ışıkları sönmeden önce görülecek yedi yer', 'Gece yarısı radyosu', 'Çatı katı modası geri döndü'],
   not: 'Bu şehir gündüz çalışır, gece yaşar. Aralık sayımızda güneş battıktan sonra başlayan Los Santos\'u dolaştık: son seansını dolduran sinemalar, sabaha kadar yayında kalan bir radyo, kapısında isim listesi olmayan çatı katları.',
   kisa: [['Eski sinema yeniden açılıyor', 'Vinewood Bulvarı\'nın on yıldır kapalı duran salonu bu ay ilk gösterimini yapıyor. Koltuklar yenilendi, perde aynı.'], ['Taksilere gece tarifesi ayarı', 'Şoförler gece yarısından sonra sabit ücrete geçiyor. Havaalanı dönüşleri artık sürpriz olmayacak.'], ['Tepede yıldız gözlemi', 'Gözlemevi ayın ilk cumartesi gecesi kapılarını herkese açıyor. Battaniyeni kendin getir.'], ['Neon ustaları aranıyor', 'Bulvardaki tabelaların yarısı tamir bekliyor. Şehirde bu işi bilen yalnızca üç kişi kaldı.']],
   dosya: 'Işıklar sönmeden', giris: 'Güneş tepelerin arkasına indiğinde şehrin ikinci vardiyası başlıyor. Bir geceyi baştan sona onlarla geçirdik.',
   metin: ['Saat 21.00. Bulvarda ilk neon yanıyor. Tabelanın altındaki büfeci, gündüz müşterisini gece müşterisinden ayakkabısından tanıdığını söylüyor. Gündüz gelenler acele eder, gece gelenler sohbet eder.', 'Saat 23.30. Çatı katı barında şehir ayaklarının altında. Kimse telefonuna bakmıyor, çünkü manzara daha iyi. Garson her masaya aynı soruyu soruyor: Bu gece için mi geldiniz, dünden mi kaldınız?', 'Saat 02.00. Radyo kulesinin kırmızı ışığı yanıp sönüyor. Stüdyodaki tek kişi, şehrin yarısına iyi geceler, diğer yarısına günaydın diyor.', 'Saat 05.40. Fırının kepengi açılıyor. Gecenin son müşterisiyle sabahın ilk müşterisi aynı sırada bekliyor. Los Santos bir kez daha vardiya değiştiriyor.'],
   alinti: 'Gündüz gelenler acele eder, gece gelenler sohbet eder.',
   kisi: 'Mira Solano', rol: 'Gece yarısı radyosunun sesi', p: { zemin: '#2b0b5c', daire: '#ff4f6d', sac: '#160621', ten: '#c98157', golge: '#9c5a3b', giysi: '#12a5a0', yaka: '#fff', dudak: '#b3123f', uzun: 1, kupe: 1 },
   soru: [['Neden gece yayını?', 'Gündüz herkes konuşuyor. Gece insanlar dinliyor.'], ['En unutulmaz telefon?', 'Bir şoför her gece aynı şarkıyı istedi. Bir ay sonra nikâhında çaldık.'], ['Stüdyoda vazgeçemediğin şey?', 'Kahve, ikinci kahve ve camdan görünen kule ışığı.']],
   ilan: { cizim: S.kaset, zemin: '#ff4f6d', yazi: '#fff', b: 'Gece Yarısı FM', a: 'Her gece 00.00 ile 06.00 arası. Şehir uyurken biz çalıyoruz.' } },
 { id: 'sayi-3-colun-ortasinda', baslik: 'Çölün Ortasında', sayi: 3, tarih: '2026-11', ay: 'Kasım 2026', masa: '#0c4a48', ana: '#b93a18', acik: '#fff4e0', vurgu: '#12a5a0', logo: '#fff', yazi: '#fff', font: 'Alfa Slab One', fw: 400, sahne: S.col(), bant: 440, kapakYer: 'orta',
   spot: ['Blaine County\'yi tek depoyla geçmek', 'Pervaneli pilotla 2000 metrede', 'Yol üstü lokantaları'],
   not: 'Şehirden kuzeye doğru bir saat sürün, radyo cızırdamaya başlasın. Kasım sayımız orada başlıyor. Haritada boş görünen yerin aslında ne kadar dolu olduğunu görmek için bir hafta boyunca asfaltı takip ettik.',
   kisa: [['Pist yeniden asfaltlandı', 'Sandy Shores\'daki eski pist hafif uçaklara tekrar açıldı. Hafta sonu trafiği şimdiden ikiye katlandı.'], ['Benzinlikte açık hava sineması', 'Sahibi duvarı beyaza boyadı, gerisi kendiliğinden geldi. Cuma geceleri yer bulmak zor.'], ['Alamo kıyısında temizlik', 'Yüz yirmi gönüllü bir günde dört kamyon çöp topladı. Bir sonraki buluşma ay sonunda.'], ['Kaktüs turtası yarışması', 'Geçen yılın birincisi bu yıl jüride. Tarifini hâlâ kimseye vermiyor.']],
   dosya: 'Tek depoyla kuzey', giris: 'Dolu bir depo, kâğıt harita ve çalışmayan bir klima. Blaine County\'yi geçmek için gerekenler bu kadar.',
   metin: ['İlk elli kilometrede şehir dikiz aynasında küçülüyor. Sonra tabelalar seyrekleşiyor, gökyüzü büyüyor. Yol burada bir yere varmak için değil, gitmek için var.', 'Öğle sıcağında bir lokantada duruyoruz. Menüde altı yemek var, mutfakta ikisi. Garson hangisini seçeceğimizi sormadan ikisini de getiriyor.', 'Akşama doğru kayalar turuncudan mora dönüyor. Yol kenarında durup motoru kapatıyoruz. Duyulan tek şey soğuyan kaputun tıkırtısı.', 'Gösterge kırmızıya girdiğinde ilk ışıklar görünüyor. Pompacı depoya bakıp gülüyor: Herkes tam buraya kadar geliyor.'],
   alinti: 'Yol burada bir yere varmak için değil, gitmek için var.',
   kisi: 'Dale Hutchins', rol: 'Çölün posta pilotu', p: { zemin: '#12a5a0', daire: '#ffd08a', sac: '#5c3420', ten: '#e2a27a', golge: '#b9744f', giysi: '#7c2a1c', yaka: '#fff3dc', dudak: '#a33b2c', gozluk: 1, sakal: 1 },
   soru: [['Kaç yıldır uçuyorsun?', 'Uçak benden yaşlı. İkimiz de saymayı bıraktık.'], ['En garip kargo?', 'Canlı bir keçi. İniş takımından daha sakindi.'], ['Çöl yukarıdan nasıl?', 'Aşağıdan boş görünür. Yukarıdan her yolun birine gittiğini görürsün.']],
   ilan: { cizim: S.bardak, zemin: '#ffc46b', yazi: '#4d1a0c', b: 'Son Durak Kahvesi', a: 'Bir sonraki kahveci 140 kilometre ileride. Şansını zorlama.' } },
 { id: 'sayi-2-gaz-pedali', baslik: 'Gaz Pedalı', sayi: 2, tarih: '2026-10', ay: 'Ekim 2026', masa: '#23232b', ana: '#1238c9', acik: '#fff9e3', vurgu: '#ff5a1f', logo: '#16161c', yazi: '#16161c', font: 'Anton', fw: 400, sahne: S.garaj(), bant: 515, kapakYer: 'ust',
   spot: ['Şehrin en hızlı yedi numarası', 'Garaj kapısı açıldı', 'Bu egzoz sesi yasal mı?'],
   not: 'Ekim sayımız biraz yağ kokuyor. Los Santos\'un garajlarına girdik, kaputların altına baktık ve aynı cevabı defalarca duyduk: Aslında bitmişti, ama bir şey daha ekledim.',
   kisa: [['Liman yarışlarına resmî izin', 'Belediye ayda bir gece rıhtımı kapatıyor. Kask zorunlu, seyirci ücretsiz.'], ['Yedek parça fiyatları düştü', 'Yeni gelen konteynerlerle jant fiyatları bir ayda beşte bir geriledi.'], ['Kadın sürücüler kulübü', 'Altı kişiyle başladılar, şimdi kırk kişiler. İlk buluşmaları otopark dolduğu için sokağa taştı.'], ['Kayıp: mavi kaput', 'Otoyolda uçan kaputun sahibi aranıyor. Bulan kişi geri vermeye pek istekli değil.']],
   dosya: 'Yedi numara', giris: 'Üç yıl, iki motor, bir ev ipoteği. Şehrin en çok konuşulan mavisi nasıl ortaya çıktı?',
   metin: ['Araba hurdalıktan çekildiğinde içinde kuş yuvası vardı. Kuşlar taşınana kadar beklediler. Projenin ilk gecikmesi buydu, sonuncusu değil.', 'Birinci motor ilk testte sustu. İkincisi komşuları uyandırdı. Ekip o gece hem bir motor hem de bir dilekçe kazandı.', 'Mavi rengi seçmek dört ay sürdü. Deneme paneli hâlâ duvarda asılı, üzerinde on bir ayrı mavi var. Ekip dışında kimse farkı göremiyor.', 'Yedi numara ilk yarışında üçüncü oldu. Takım birincilikten daha çok sevindi, çünkü araba bitişe kadar tek parça kaldı.'],
   alinti: 'Aslında bitmişti, ama bir şey daha ekledim.',
   kisi: 'Rico Vance', rol: 'Yedi numaranın ustası', p: { zemin: '#ffc400', daire: '#ff5a1f', sac: '#17130f', ten: '#8a5336', golge: '#633822', giysi: '#1238c9', yaka: '#fff', dudak: '#6b2320', sakal: 1 },
   soru: [['İlk araban neydi?', 'Kapısı açılmayan bir kamyonet. Camdan binerdim.'], ['Hız mı, ses mi?', 'Ses. Hızı kimse görmez, sesi üç sokak öteden duyarlar.'], ['Sıradaki proje?', 'Eşime söz verdim, yok. Yani arka garajda.']],
   ilan: { cizim: `<g transform="translate(40 190) scale(.87 1.100)">${S.araba('#c9102b', '#8d0a1d')}</g>`, zemin: '#ffe9a3', yazi: '#16161c', b: 'Rıhtım Oto Boya', a: 'On bir ayrı mavimiz var. Kırmızı ise tek: doğru olan.' } },
 { id: 'sayi-1-vespucci-yazi', baslik: 'Vespucci Yazı', sayi: 1, tarih: '2026-09', ay: 'Eylül 2026', masa: '#00415f', ana: '#00708f', acik: '#effbf7', vurgu: '#ff3e6c', logo: '#fff', yazi: '#fff', font: 'Titan One', fw: 400, sahne: S.sahil(), bant: 480, kapakYer: 'ust',
   spot: ['Yaz bitmedi, biz bitirmedik', 'Dalga, kum ve dedikodu', 'Cankurtaran kulesinden notlar'],
   not: 'İlk sayımıza hoş geldiniz. Dergiye nereden başlasak diye düşünürken kendimizi plajda bulduk. Eylül\'de deniz en sıcak, kalabalık en az. Vespucci\'nin gerçek sahipleri de şimdi ortaya çıkıyor.',
   kisa: [['Sahil yolu araçsız pazar', 'Pazar sabahları iskeleye kadar yalnızca paten, bisiklet ve köpekler. Martılar her zamanki gibi kuralsız.'], ['Kum heykelde yeni rekor', 'Dört metrelik kale iki gün ayakta kaldı. Yıkan dalga kameralara yakalandı.'], ['İskelede gece balığı', 'Ruhsat artık yerinde, beş dakikada alınıyor. Yem satan büfe de geç saate kadar açık.'], ['Kayıp eşya dolabı taştı', 'Cankurtaranlar kırk iki güneş gözlüğü ve tek bir takma diş için sahiplerini bekliyor.']],
   dosya: 'Eylül bizim', giris: 'Turistler gitti, şemsiyeler kaldı. Vespucci\'nin en güzel ayını plajın yerlileriyle geçirdik.',
   metin: ['Sabah yedide kumda yalnızca iki iz var: temizlik aracının ve bir sörfçünün. İkisi de birbirine selam veriyor, çünkü ikisi de en iyi saatin bu olduğunu biliyor.', 'Öğlen şemsiyeler açılıyor. Aynı aileler, aynı yerler. Kırmızı beyaz şemsiyenin altındaki teyze yirmi yıldır üç adım sola bile kaymamış.', 'Öğleden sonra rüzgâr dönüyor. Deniz simitleri sahile geliyor, sahipleri peşinden. Cankurtaran düdüğünü çalıyor, kimse üstüne alınmıyor.', 'Gün batarken herkes denize dönük oturuyor. Alkışlayan biri mutlaka çıkıyor. Yerliler alkışlamıyor, ama onlar da gitmiyor.'],
   alinti: 'Yerliler alkışlamıyor, ama onlar da gitmiyor.',
   kisi: 'Tess Moreau', rol: 'Üç numaralı kulenin cankurtaranı', p: { zemin: '#00a3b8', daire: '#ffd60a', sac: '#c7742b', ten: '#e8a77c', golge: '#c07c55', giysi: '#e0103a', yaka: '#fff', dudak: '#b8323f', uzun: 1, gozluk: 1 },
   soru: [['En çok neye düdük çalıyorsun?', 'Martı besleyenlere. Denizden daha tehlikeli.'], ['Kulede ne okuyorsun?', 'Dalgaları. Dergiyi molada.'], ['Yaz ne zaman biter?', 'Kulenin merdivenini topladığımızda. Daha toplamadık.']],
   ilan: { cizim: S.bardak, zemin: '#ffd60a', yazi: '#00415f', b: 'Vespucci Kahvesi', a: 'Buzlusu da var, ama sen sıcağını dene. Gün doğumundan itibaren açık.' } },
];

const svg = (ic, vb = '0 0 620 860', ek = '') => `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" ${ek}>${ic}</svg>`;
const sayfalar = d => {
  const tam = d.sahne.bg + d.sahne.fg;
  const alt = (n, sol) => `<footer class="${sol ? 'sol' : 'sag'}"><b>${n}</b><span>Weazel News Magazin, ${d.ay}</span></footer>`;
  const ic = [[3, 'Şehirden kısa kısa'], [4, d.dosya], [6, d.kisi], [7, d.ilan.b]];
  return [
   `<section class="kapak ${d.kapakYer}">${svg(d.sahne.bg)}<div class="logo">WEAZEL</div>${svg(d.sahne.fg)}${d.kapakYer==='orta'?'<div class="perde"></div>':''}<div class="ustbilgi"><span>News Magazin</span><span>Sayı ${d.sayi}, ${d.ay}</span></div><div class="manset"><h1>${d.baslik}</h1><p>${d.spot[0]}</p></div><div class="spot"><p>${d.spot[1]}</p><p>${d.spot[2]}</p></div></section>`,
   `<section class="icindekiler"><h2>Bu sayıda</h2><ol>${ic.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ol><div class="not"><h3>Editörden</h3><p>${d.not}</p><p>İyi okumalar,<br>Weazel News Magazin ekibi</p></div>${alt(2, 1)}</section>`,
   `<section class="kisa"><h2>Şehirden kısa kısa</h2>${d.kisa.map(([b, m]) => `<article><h3>${b}</h3><p>${m}</p></article>`).join('')}${alt(3)}</section>`,
   `<section class="dosya">${svg(tam, `0 ${d.bant} 310 260`, 'class="res"')}<h1>${d.dosya}</h1><p class="giris">${d.giris}</p>${alt(4, 1)}</section>`,
   `<section class="dosya">${svg(tam, `310 ${d.bant} 310 260`, 'class="res"')}<div class="sutun">${d.metin.map(m => `<p>${m}</p>`).join('')}</div>${alt(5)}</section>`,
   `<section class="soylesi">${svg(S.portre(d.p), '0 0 620 560')}<h2>${d.kisi}</h2><p class="rol">${d.rol}</p><dl>${d.soru.map(([s, c]) => `<dt>${s}</dt><dd>${c}</dd>`).join('')}</dl>${alt(6, 1)}</section>`,
   `<section class="ilan" style="background:${d.ilan.zemin};color:${d.ilan.yazi}"><small>İlan</small>${svg(d.ilan.cizim, '0 -60 620 600')}<h2>${d.ilan.b}</h2><p>${d.ilan.a}</p></section>`,
   `<section class="arka"><blockquote>${d.alinti}</blockquote><div class="altlik"><div class="logo">WEAZEL</div><p>News Magazin, Sayı ${d.sayi}<br>${d.ay}</p><div class="barkod">${[3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 1, 2, 4, 1, 2].map((w, i) => `<i style="width:${w * 2}px;background:${i % 2 ? '#fff' : '#111'}"></i>`).join('')}</div></div></section>`,
  ];
};
const html = d => `<!doctype html><html lang="tr"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Anton&family=Titan+One&family=Bodoni+Moda:opsz,wght@6..96,800&family=Archivo:ital,wdth,wght@0,100..125,400..900;1,100..125,400..900&display=block"><style>
@page{size:620px 860px;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{width:620px;font:17px/1.52 Archivo;color:#1b1518;-webkit-print-color-adjust:exact}
section{position:relative;width:620px;height:860px;overflow:hidden;break-after:page;background:#fff;padding:52px 50px}section:last-child{break-after:auto}
h1,h2,blockquote{font-family:"${d.font}";font-weight:${d.fw};line-height:1.04;letter-spacing:-.01em}
.logo{font:italic 900 112px/1 Archivo;font-stretch:125%;letter-spacing:-.05em}
footer{position:absolute;bottom:24px;left:50px;right:50px;display:flex;gap:14px;font-size:13px;align-items:baseline}footer b{font-size:19px;color:${d.ana}}footer.sag{flex-direction:row-reverse}
.kapak{color:${d.yazi}}.kapak>svg{position:absolute;inset:0;width:620px;height:860px}.kapak .logo{position:absolute;left:0;right:0;top:30px;text-align:center;color:${d.logo}}
.perde{position:absolute;left:0;right:0;bottom:0;height:380px;background:linear-gradient(transparent,${d.id.includes('gece')?'#12041f':'#3d1714'} 78%);opacity:.86}.ustbilgi{position:absolute;top:16px;left:30px;right:30px;display:flex;justify-content:space-between;font-weight:700;font-size:15px}
.manset{position:absolute;left:34px;right:34px}.manset p{font-size:21px;font-weight:700;line-height:1.2;margin-top:10px;max-width:330px}
.orta .manset{bottom:112px;text-align:center}.orta .manset p{margin-inline:auto}.orta h1{font-size:72px}
.ust .manset{top:172px}.ust .manset h1{font-size:${d.font === 'Anton' ? 112 : 54}px;max-width:${d.font === 'Anton' ? 600 : 300}px}.ust .manset p{max-width:230px}
.spot{position:absolute;left:34px;right:34px;bottom:26px;display:flex;justify-content:space-between;gap:40px;font-weight:700;font-size:17px;line-height:1.2}.spot p{max-width:210px}.spot p:last-child{text-align:right}
${d.id.includes('gece') ? '.manset,.spot{text-shadow:0 0 14px #12041f,0 0 5px #12041f}' : ''}${d.id.includes('colun') ? '.manset,.spot{text-shadow:0 0 12px #33242b,0 0 5px #33242b}' : ''}
${d.id.includes('gaz') ? '.spot{color:#fff}' : ''}${d.id.includes('vespucci') ? '.spot{left:0;right:0;bottom:0;background:#e0103a;padding:14px 34px}' : ''}
.icindekiler{background:${d.acik}}.icindekiler h2{font-size:62px;color:${d.ana}}ol{list-style:none;margin:34px 0 40px}li{display:flex;align-items:baseline;gap:24px;padding:12px 0;border-top:2px solid ${d.ana};font-size:24px;font-weight:700}li b{width:40px;font-size:34px;color:${d.ana}}
.not{width:410px;margin-left:64px}.not p{margin-top:12px}h3{font-size:22px;line-height:1.2;font-weight:800}
.kisa h2{font-size:50px;margin-bottom:26px;color:${d.ana}}article{padding:18px 0 22px;border-top:2px solid #1b1518}article p{margin-top:7px;font-size:19px}.kisa h3{font-size:25px}
.dosya .res{position:absolute;left:0;top:0;width:620px;height:520px}.dosya{padding-top:552px}.dosya h1{font-size:70px;color:${d.ana}}.giris{font-size:20px;font-weight:600;line-height:1.3;margin-top:16px}
.sutun{position:absolute;left:50px;right:50px;top:546px;height:262px;columns:2;column-gap:26px;font-size:15px;line-height:1.4}.sutun p+p{text-indent:1.200em}
.soylesi{background:${d.acik};padding:0}.soylesi>svg{width:620px;height:430px;display:block}.soylesi h2{font-size:52px;margin:22px 50px 0;color:${d.ana}}.rol{margin:4px 50px 12px;font-size:19px;font-weight:600}dl{margin:0 50px}dl{font-size:18.5px}dt{font-weight:800;margin-top:14px}dd{line-height:1.4}
.ilan{text-align:center}.ilan small{position:absolute;top:22px;right:28px;font-size:13px}.ilan svg{width:520px;height:500px}.ilan h2{font-size:58px;margin-top:24px}.ilan p{font-size:21px;font-weight:600;line-height:1.35;margin:16px auto 0;max-width:420px}
.arka{background:${d.ana};color:#fff;padding:90px 60px}.arka blockquote{font-size:68px;line-height:1.1}.altlik{position:absolute;left:60px;right:60px;bottom:54px}.altlik .logo{font-size:64px;margin-left:-4px}.altlik p{font-weight:600}.barkod{position:absolute;right:0;bottom:0;height:78px;background:#fff;padding:9px 12px;display:flex}.barkod i{height:60px}
</style><body>${sayfalar(d).join('')}</body></html>`;

const secili = sayilar.filter(d => process.argv.slice(2).includes(d.id));
if (!secili.length) { for (const d of sayilar) console.log(d.id); process.exit(1); }
const tarayici = await chromium.launch({ channel: 'chrome' });
const s = await tarayici.newPage({ viewport: { width: 620, height: 860 }, deviceScaleFactor: 2 });
for (const d of secili) {
  const k = path.join(HEDEF, d.id);
  fs.rmSync(k, { recursive: true, force: true });
  fs.mkdirSync(k, { recursive: true });
  fs.writeFileSync('onizleme/sayfa.html', html(d));
  await s.goto('file:///' + path.resolve('onizleme/sayfa.html').replaceAll('\\', '/'), { waitUntil: 'networkidle' });
  await s.evaluate(() => document.fonts.ready);
  // taşan metin denetimi
  const tasan = await s.$$eval('section', l => l.flatMap((e, i) => {
    const f = e.querySelector('footer'), sinir = f ? f.offsetTop : 860, u = e.getBoundingClientRect();
    return [...e.querySelectorAll('p,h1,h2,h3,dd,.logo,li')].filter(x => { const r = x.getBoundingClientRect(); return !f?.contains(x) && (r.bottom - u.top > sinir || r.right > 621 || x.scrollWidth > x.clientWidth + 2); }).map(x => `s${i + 1}: ${x.textContent.slice(0, 30)}`);
  }));
  if (tasan.length) console.log(d.id, tasan);
  const bol = await s.$$('section');
  for (let i = 0; i < bol.length; i++) if (!d.pdf || i === 0) await bol[i].screenshot({ path: path.join(k, d.pdf ? 'kapak.jpg' : `${i + 1}.jpg`), type: 'jpeg', quality: 86 });
  if (d.pdf) await s.evaluate(async b => { const k = document.querySelector('.kapak'); const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; i.style.cssText = 'position:absolute;inset:0;width:620px;height:860px'; await i.decode(); k.replaceChildren(i); }, fs.readFileSync(path.join(k, 'kapak.jpg')).toString('base64'));
  if (d.pdf) await s.pdf({ path: path.join(k, 'dergi.pdf'), width: '620px', height: '860px', printBackground: true, preferCSSPageSize: true });
  await s.setViewportSize({ width: 620, height: 6880 });
  await s.screenshot({ path: `onizleme/tum-${d.sayi}.png`, scale: 'css', clip: { x: 0, y: 0, width: 620, height: 6880 } });
  await s.setViewportSize({ width: 620, height: 860 });
  fs.writeFileSync(path.join(k, 'bilgi.json'), JSON.stringify({ baslik: d.baslik, sayi: d.sayi, tarih: d.tarih, renk: d.masa }, null, 2) + '\n');
}
// Denetim için tek tabloda göster
for (const n of secili.map(d => d.sayi)) {
  const b = fs.readFileSync(`onizleme/tum-${n}.png`).toString('base64');
  await s.setViewportSize({ width: 1680, height: 1170 });
  await s.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,420px);gap:4px">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<div style="width:418px;height:580px;background:url(data:image/png;base64,${b}) 0 ${-i * 580}px/418px"></div>`).join('')}`);
  await s.waitForTimeout(400);
  await s.screenshot({ path: `onizleme/tablo-${n}.png`, scale: 'css' });
}
await tarayici.close();
