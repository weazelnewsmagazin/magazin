const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const palm = (x, y, h, k, c, lean = 0) => {
  let g = `<path d="M${x - 5 * k} ${y}Q${x + lean * .2} ${y - h * .5} ${x + lean - 2 * k} ${y - h}L${x + lean + 2.500 * k} ${y - h}Q${x + lean * .2 + 9 * k} ${y - h * .5} ${x + 6 * k} ${y}Z" fill="${c}"/>`;
  const tx = x + lean, ty = y - h;
  for (const [a, l] of [[-172, 78], [-150, 88], [-122, 74], [-92, 62], [-60, 76], [-32, 88], [-8, 80], [14, 62], [166, 60]]) {
    const r = a * Math.PI / 180, L = l * k, ex = tx + Math.cos(r) * L, ey = ty + Math.sin(r) * L * .7 + L * .38;
    const mx = tx + Math.cos(r) * L * .55, my = ty + Math.sin(r) * L * .75 - 6 * k;
    g += `<path d="M${tx} ${ty}Q${mx} ${my - 9 * k} ${ex} ${ey}Q${mx} ${my + 13 * k} ${tx} ${ty + 5 * k}Z" fill="${c}"/>`;
    for (let t = .35; t < 1; t += .13) {
      const bx = (1 - t) ** 2 * tx + 2 * (1 - t) * t * mx + t * t * ex, by = (1 - t) ** 2 * ty + 2 * (1 - t) * t * my + t * t * ey;
      g += `<path d="M${bx - 4 * k} ${by - 2 * k}l${4 * k} ${22 * k * (1.1 - t * .6)}l${4.500 * k} ${-20 * k * (1.1 - t * .6)}z" fill="${c}"/>`;
    }
  }
  return g;
};

export const gece = () => {
  const r = rng(77);
  let bg = `<defs><linearGradient id="g1" x2="0" y2="1"><stop offset="0" stop-color="#2b0b5c"/><stop offset=".35" stop-color="#8f1d7c"/><stop offset=".62" stop-color="#ff4f6d"/><stop offset=".78" stop-color="#ffb04f"/></linearGradient><linearGradient id="g2" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ff7a4d"/></linearGradient><clipPath id="gk"><circle cx="310" cy="430" r="190"/></clipPath></defs><rect width="620" height="860" fill="url(#g1)"/>`;
  for (let i = 0; i < 60; i++) bg += `<circle cx="${r() * 620}" cy="${r() * 260}" r="${.6 + r() * 1.300}" fill="#ffe3f1"/>`;
  bg += `<circle cx="310" cy="430" r="190" fill="url(#g2)"/>`;
  bg += `<path d="M0 560C90 500 150 520 220 480C300 440 370 470 430 450C510 425 560 470 620 455V860H0Z" fill="#a3285f"/>`;
  const harf = 'VINEWOOD';
  for (let i = 0; i < 8; i++) bg += `<text text-anchor="middle" x="${306 + i * 28}" y="${500 - Math.sin(i / 7 * 3) * 12 + (i % 2) * 2}" font-family="Archivo" font-weight="800" font-size="30" fill="#fff6e6">${harf[i]}</text>`;
  bg += `<path d="M0 620C120 560 210 590 330 545C450 510 520 560 620 540V860H0Z" fill="#6b1a5c"/>`;
  const kat = (y0, renk, isik, min, max, w0) => {
    let x = -10, s = '';
    while (x < 620) {
      const w = w0 + r() * w0 * .7, h = min + r() * (max - min), y = y0 - h;
      s += `<path d="M${x} 860V${y}h${w}V860z" fill="${renk}"/>`;
      if (r() > .6) s += `<path d="M${x + w / 2 - 1.500} ${y}v-${22 + r() * 22}h3v50z" fill="${renk}"/>`;
      if (r() > .65) s += `<path d="M${x + w * .2} ${y + 1}v-13h${w * .6}v13z" fill="${renk}"/>`;
      for (let wy = y + 10; wy < 850; wy += 13) for (let wx = x + 6; wx < x + w - 8; wx += 11) if (r() > .62) s += `<rect x="${wx}" y="${wy}" width="5" height="7" fill="${r() > .25 ? isik : '#ff6f9d'}"/>`;
      x += w + (r() > .7 ? 6 : 0);
    }
    return s;
  };
  bg += kat(720, '#471152', '#ff9c6b', 30, 160, 38) + kat(800, '#230a3d', '#ffd37a', 20, 150, 50);
  const fg = palm(92, 880, 640, 1.500, '#12041f', 46) + palm(566, 880, 470, 1.200, '#12041f', -22);
  return { bg, fg };
};

const semsiye = (x, y, R, a, b, n = 12) => {
  let s = `<circle cx="${x + R * .28}" cy="${y + R * .34}" r="${R}" fill="#b98748" opacity=".55"/>`;
  for (let i = 0; i < n; i++) {
    const p = i * 2 * Math.PI / n, q = (i + 1) * 2 * Math.PI / n;
    s += `<path d="M${x} ${y}L${x + R * Math.cos(p)} ${y + R * Math.sin(p)}Q${x + R * .97 * Math.cos((p + q) / 2)} ${y + R * .97 * Math.sin((p + q) / 2)} ${x + R * Math.cos(q)} ${y + R * Math.sin(q)}Z" fill="${i % 2 ? a : b}"/>`;
  }
  return s + `<path d="M${x} ${y}L${x + R} ${y}A${R} ${R} 0 0 1 ${x - R} ${y}Z" fill="#000" opacity=".1" transform="rotate(-40 ${x} ${y})"/><circle cx="${x}" cy="${y}" r="${R * .07}" fill="#fff"/>`;
};
const havlu = (x, y, a, c, d) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="4" y="5" width="50" height="104" fill="#b98748" opacity=".5"/><rect width="50" height="104" fill="${c}"/><path d="M0 14h50v9H0zM0 81h50v9H0z" fill="${d}"/></g>`;
export const sahil = () => {
  const r = rng(41);
  const kiyi = d => `M0 ${520 + d}C80 ${470 + d} 130 ${560 + d} 230 ${520 + d}S380 ${420 + d} 470 ${450 + d}S580 ${400 + d} 620 ${380 + d}`;
  let bg = `<defs><linearGradient id="s1" x2=".25" y2="1"><stop offset="0" stop-color="#00639a"/><stop offset=".34" stop-color="#00a3b8"/><stop offset=".62" stop-color="#6fdcc9"/></linearGradient></defs><rect width="620" height="860" fill="url(#s1)"/>`;
  for (let i = 0; i < 120; i++) { const x = r() * 620, y = r() * 440, w = 10 + r() * 34; bg += `<path d="M${x} ${y}q${w / 4} -5 ${w / 2} 0t${w / 2} 0" fill="none" stroke="#d6fff5" stroke-width="1.600" opacity="${.2 + r() * .4}"/>`; }
  for (const [d, o] of [[-74, .35], [-40, .55]]) bg += `<path d="${kiyi(d)}" fill="none" stroke="#fff" stroke-width="9" opacity="${o}" stroke-linecap="round"/>`;
  bg += `<path d="${kiyi(-12)}V860H0Z" fill="#fff"/><path d="${kiyi(6)}V860H0Z" fill="#d9ab69"/><path d="${kiyi(34)}V860H0Z" fill="#f6d492"/>`;
  for (let i = 0; i < 260; i++) { const x = r() * 620, y = 580 + r() * 280; bg += `<circle cx="${x}" cy="${y}" r="${.8 + r()}" fill="#cf9c58"/>`; }
  const fg = `
  <g transform="translate(462 290) rotate(18)"><ellipse cx="16" cy="30" rx="84" ry="80" fill="#00506f" opacity=".35"/><circle r="66" fill="none" stroke="#ff3e6c" stroke-width="34"/><circle r="66" fill="none" stroke="#fff" stroke-width="34" stroke-dasharray="52 52"/><circle r="80" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-dasharray="120 400"/>
   <path d="M-16 24C-20 60-18 96-14 126L-2 126L2 62L8 124L20 122C24 90 22 54 18 24Z" fill="#a9653c"/><path d="M-20 -28Q0 -38 22 -28L20 34Q0 46 -19 34Z" fill="#ffd60a"/><path d="M-20 -24C-52 -30 -66 -8 -78 6L-70 15C-54 4 -42 -8 -19 -8ZM22 -24C50 -34 68 -14 80 -2L73 8C56 -4 42 -10 20 -8Z" fill="#a9653c"/><circle cy="-52" r="23" fill="#2a1410"/><path d="M-18 -60C-40 -84 -8 -104 4 -92C30 -100 38 -70 18 -56Z" fill="#2a1410"/><path d="M-14 -46Q0 -30 15 -46L13 -52H-12Z" fill="#a9653c"/><path d="M-15 -52h13v8h-11zM2 -52h13l-2 8H2z" fill="#111"/></g>` +
  havlu(90, 640, -14, '#ff3e6c', '#ffd0dc') + havlu(250, 660, 8, '#ffffff', '#0086a8') + havlu(470, 560, -8, '#ffd60a', '#ff7a2e') +
  semsiye(96, 660, 66, '#ff3e6c', '#fff') + semsiye(330, 640, 58, '#0086a8', '#fff') + semsiye(552, 560, 60, '#ff7a2e', '#ffe9b0') + semsiye(206, 822, 74, '#ffc400', '#fff') + semsiye(480, 770, 80, '#e0103a', '#fff') +
  `<g transform="translate(372 742) rotate(24)"><ellipse cx="5" cy="5" rx="15" ry="66" fill="#b98748" opacity=".5"/><ellipse rx="15" ry="66" fill="#00b39a"/><path d="M-2 -64h4V64h-4z" fill="#fff"/></g>`;
  return { bg, fg };
};

const teker = (x, y, R) => {
  let s = `<circle cx="${x}" cy="${y}" r="${R}" fill="#141414"/><circle cx="${x}" cy="${y}" r="${R * .74}" fill="#3a3a3a"/><circle cx="${x}" cy="${y}" r="${R * .7}" fill="#1f1f1f"/>`;
  for (let i = 0; i < 10; i++) s += `<path d="M${x - 2.500} ${y}L${x - 5} ${y - R * .69}h10L${x + 2.500} ${y}z" fill="#e8e8e8" transform="rotate(${i * 36} ${x} ${y})"/>`;
  return s + `<circle cx="${x}" cy="${y}" r="${R * .7}" fill="none" stroke="#e8e8e8" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${R * .16}" fill="#c9102b"/>`;
};
export const araba = (c = '#1238c9', k = '#0a2391') => `
  <ellipse cx="310" cy="162" rx="318" ry="13" fill="#000" opacity=".32"/>
  <path d="M8 118C6 92 14 76 44 70C90 60 130 58 168 52C206 22 240 8 306 6C372 4 410 18 452 48C512 52 566 60 594 76C610 86 614 104 612 126C610 140 600 146 586 146H36C18 146 10 136 8 118Z" fill="${c}"/>
  <path d="M8 118C6 108 8 98 14 90H606C612 100 613 112 612 126C610 140 600 146 586 146H36C18 146 10 136 8 118Z" fill="${k}"/>
  <path d="M188 54C220 28 250 19 298 18V56Z" fill="#10202c"/><path d="M308 18C362 16 396 28 428 52L308 56Z" fill="#10202c"/><path d="M206 54L246 25L262 22L226 55Z" fill="#8fd0ea"/><path d="M330 56L352 20L366 21L350 55Z" fill="#8fd0ea"/>
  <path d="M188 56C180 88 180 112 188 138M302 18V56C306 84 306 112 302 140M428 54C444 80 440 112 424 138" fill="none" stroke="#061444" stroke-width="2"/>
  <rect x="274" y="72" width="22" height="5" rx="2" fill="#061444"/><path d="M552 78C574 78 594 84 602 96L566 94Z" fill="#fff6c9"/><path d="M10 88L40 80V92L11 98Z" fill="#ff2d2d"/>
  <path d="M6 66L10 34H74L70 44L34 46L46 68Z" fill="${k}"/><path d="M0 30H82V40H0Z" fill="#111"/>
  <path d="M60 64C240 56 400 60 600 84V90C400 68 240 66 40 76Z" fill="#fff"/><path d="M180 140H440V150H180Z" fill="#111"/>
  <circle cx="232" cy="106" r="25" fill="#fff"/><text x="232" y="118" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="34" fill="#111">7</text>
  <path d="M74 146C70 88 178 88 174 146ZM452 146C448 88 556 88 552 146Z" fill="#05102f"/>${teker(124, 124, 43)}${teker(502, 124, 43)}`;
export const garaj = () => {
  let bg = `<rect width="620" height="860" fill="#ffc400"/><path d="M0 470L620 250V430L0 650Z" fill="#ff5a1f"/><path d="M0 560L620 340V388L0 608Z" fill="#fff"/><path d="M0 670H620V860H0Z" fill="#23232b"/><path d="M0 670H620V682H0Z" fill="#e9e4da"/>`;
  for (let i = 0; i < 5; i++) bg += `<path d="M${-20 + i * 150} 758h86l-18 14h-86z" fill="#ffc400"/>`;
  const r = rng(9); let d = '';
  for (let i = 0; i < 16; i++) { const R = 14 + r() * 34; d += `<circle cx="${-6 + i * 5.500 + r() * 18}" cy="${712 - r() * (74 - i * 4)}" r="${R * (1 - i / 22)}" fill="${i % 3 ? '#fff3cf' : '#fff'}"/>`; }
  return { bg, fg: `<g transform="translate(22 520) rotate(-3 310 80) scale(.96 1.250)">${araba()}</g>${d}` };
};

export const col = () => {
  const r = rng(5);
  const mesa = (x, y, w, h, c, g) => `<path d="M${x - 30} ${y}L${x + 8} ${y - h * .45}L${x + 14} ${y - h}L${x + w * .4} ${y - h - 6}L${x + w - 16} ${y - h + 4}L${x + w - 8} ${y - h * .42}L${x + w + 34} ${y}Z" fill="${c}"/><path d="M${x + w * .58} ${y}L${x + w * .64} ${y - h - 2}L${x + w - 16} ${y - h + 4}L${x + w - 8} ${y - h * .42}L${x + w + 34} ${y}Z" fill="${g}"/><path d="M${x + 12} ${y - h * .8}L${x + w * .6} ${y - h * .84}V${y - h * .72}L${x + 11} ${y - h * .69}Z" fill="${g}" opacity=".6"/>`;
  let bg = `<defs><linearGradient id="c1" x2="0" y2="1"><stop offset="0" stop-color="#12a5a0"/><stop offset=".6" stop-color="#ffe6b5"/></linearGradient></defs><rect width="620" height="860" fill="url(#c1)"/><circle cx="196" cy="372" r="74" fill="#fffbe6"/>`;
  bg += mesa(30, 540, 150, 110, '#e99a78', '#d27f66') + mesa(400, 540, 190, 160, '#e07a55', '#b9523f') + mesa(240, 550, 90, 70, '#e99a78', '#d27f66');
  bg += `<path d="M0 530Q300 512 620 532V860H0Z" fill="#e8622f"/><path d="M0 600Q200 566 420 612T620 600V860H0Z" fill="#c9431f"/><path d="M298 528L322 528L560 860H60Z" fill="#33242b"/><path d="M297 528L299 528L84 860H56ZM321 528L323 528L564 860H536Z" fill="#fff3dc"/>`;
  for (let i = 0, y = 536; y < 860; i++) { const h = 5 + (y - 528) * .17, w = 1 + (y - 528) * .035; bg += `<path d="M${310 - w / 2} ${y}h${w}l${w * .15} ${h}h${-w * 1.300}z" fill="#ffc400"/>`; y += h * 2.100; }
  for (let i = 0; i < 40; i++) { const x = r() * 620, y = 620 + r() * 230; if (x < 250 - (y - 528) * .75 || x > 370 + (y - 528) * .75) bg += `<path d="M${x} ${y}l-7 -13l7 8l1 -15l4 15l8 -8l-6 13z" fill="#7c2a1c"/>`; }
  const kaktus = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="22" cy="0" rx="50" ry="6" fill="#7c2a1c"/><path d="M-15 0V-170a15 15 0 0 1 30 0V0zM-15 -62H-34a22 22 0 0 1 -22 -22V-118a10 10 0 0 1 20 0V-88a6 6 0 0 0 6 6H-15zM15 -84H30a6 6 0 0 0 6 -6V-136a10 10 0 0 1 20 0V-86a22 22 0 0 1 -22 22H15z" fill="#0f6b52"/><path d="M4 0V-182a15 15 0 0 1 11 12V0zM46 -144a10 10 0 0 1 10 8V-86a22 22 0 0 1 -14 20z" fill="#0a4a3d"/><path d="M-6 -8V-165M-46 -90V-116" stroke="#5fb58c" stroke-width="2.500" stroke-linecap="round"/></g>`;
  const fg = kaktus(74, 800, 1.550) + kaktus(566, 690, .8) + `<g transform="translate(398 236) rotate(-12) scale(1.250)"><path d="M-120 6C-70 -14 60 -18 92 -4C104 2 104 14 92 18C40 28 -50 22 -120 10Z" fill="#fff"/><path d="M-120 6L-138 -30H-118L-88 0Z" fill="#c9102b"/><path d="M-120 9C-50 22 40 28 92 18C98 16 101 12 101 8C40 14 -50 14 -120 8Z" fill="#c9102b"/><path d="M34 -13C42 -28 66 -28 78 -8Z" fill="#173844"/><path d="M-14 -30H62C70 -30 70 -22 62 -22H-14C-22 -22 -22 -30 -14 -30Z" fill="#c9102b"/><path d="M-4 -24L4 -8M46 -24L38 -8M18 22L10 38M56 22L62 38" stroke="#173844" stroke-width="3"/><circle cx="10" cy="40" r="7" fill="#1c1c1c"/><circle cx="63" cy="40" r="7" fill="#1c1c1c"/><ellipse cx="104" cy="7" rx="3" ry="34" fill="#173844" opacity=".65"/></g>`;
  return { bg, fg };
};

// Söyleşi portresi: sade, geometrik büst
export const portre = p => `<rect width="620" height="620" fill="${p.zemin}"/><circle cx="310" cy="300" r="236" fill="${p.daire}"/>
 ${p.uzun ? `<path d="M176 260C160 120 250 70 316 72C400 74 460 140 446 270C442 350 470 420 486 500H138C158 420 182 350 176 260Z" fill="${p.sac}"/>` : ''}
 <path d="M60 620C70 500 160 462 256 446H364C460 462 550 500 560 620Z" fill="${p.giysi}"/><path d="M256 446L310 530L364 446L392 452L318 620H302L228 452Z" fill="${p.yaka}"/>
 <path d="M262 370H358V450Q310 506 262 450Z" fill="${p.golge}"/><path d="M206 240C204 130 416 130 414 240C416 330 380 412 310 414C240 412 204 330 206 240Z" fill="${p.ten}"/><path d="M310 160C400 160 416 200 414 240C416 330 380 412 310 414C350 380 372 300 350 220Z" fill="${p.golge}" opacity=".55"/>
 ${p.uzun ? `<path d="M196 270C186 140 260 96 330 104C410 112 436 180 424 270C410 220 380 190 330 176C290 200 220 200 196 270Z" fill="${p.sac}"/>` : `<path d="M198 236C176 120 260 76 336 88C426 92 440 170 422 236C410 190 388 180 350 180C290 184 240 170 198 236Z" fill="${p.sac}"/>`}
 ${p.gozluk ? `<path d="M214 236H300V262C298 292 226 296 218 262ZM320 236H406L402 262C396 294 324 292 320 262Z" fill="#111"/><path d="M300 242h20" stroke="#111" stroke-width="7"/><path d="M228 244h24l-16 30zM334 244h24l-16 30z" fill="#fff" opacity=".35"/>` : `<path d="M232 250q24 -16 48 0M340 250q24 -16 48 0" fill="none" stroke="#1b0f0c" stroke-width="8" stroke-linecap="round"/><circle cx="257" cy="262" r="8" fill="#1b0f0c"/><circle cx="364" cy="262" r="8" fill="#1b0f0c"/><path d="M226 222q28 -18 56 -4M338 218q28 -14 56 4" fill="none" stroke="${p.sac}" stroke-width="9" stroke-linecap="round"/>`}
 <path d="M312 262L300 318H322" fill="none" stroke="${p.golge}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M270 350Q312 378 352 346Q340 388 308 388Q282 386 270 350Z" fill="${p.dudak}"/><path d="M278 354Q312 372 344 350Q338 364 312 366Q290 366 278 354Z" fill="#fff"/>
 ${p.kupe ? `<circle cx="204" cy="318" r="13" fill="none" stroke="#ffd60a" stroke-width="6"/><circle cx="416" cy="318" r="13" fill="none" stroke="#ffd60a" stroke-width="6"/>` : ''}
 ${p.sakal ? `<path d="M210 290C214 370 250 428 310 430C372 428 408 366 412 290C396 330 372 336 350 334Q312 322 274 336C250 338 226 330 210 290Z" fill="${p.sac}"/><path d="M276 354Q312 376 348 352Q338 378 310 378Q286 376 276 354Z" fill="#fff"/>` : ''}`;

export const bardak = `<g transform="translate(310 300)"><ellipse cx="20" cy="216" rx="130" ry="16" fill="#000" opacity=".25"/><path d="M-94 -150H94L66 210H-66Z" fill="#fff"/><path d="M30 -150H94L66 210H22Z" fill="#dcd6cf"/><path d="M-87 -60H87L75 90H-75Z" fill="#c9102b"/><path d="M28 -60H87L75 90H25Z" fill="#8d0a1d"/><path d="M-104 -176H104V-146H-104ZM-90 -200H90L98 -176H-98Z" fill="#2a1410"/><path d="M-30 45L-48 -22H-26L-16 18L-2 -22H14L22 18L36 -22H56L34 45H12L4 8L-8 45Z" fill="#fff"/><path d="M-40 -226Q-64 -256 -40 -284T-40 -336M4 -226Q-20 -256 4 -284T4 -336M48 -226Q24 -256 48 -284T48 -336" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/></g>`;
export const kaset = `<g transform="translate(310 250) rotate(-9)"><rect x="-216" y="-128" width="440" height="284" rx="16" fill="#000" opacity=".28"/><rect x="-226" y="-142" width="440" height="284" rx="16" fill="#ffd60a"/><path d="M-200 -118H188V56H-200Z" fill="#fff7e2"/><path d="M-200 -24H188V-4H-200ZM-200 6H188V26H-200Z" fill="#ff3e6c"/><path d="M-200 -2H188V4H-200Z" fill="#12a5a0"/><text x="-182" y="-62" font-family="Archivo" font-weight="900" font-style="italic" font-size="42" fill="#2b0b5c">GECE YARISI</text><rect x="-124" y="-36" width="236" height="78" rx="38" fill="#1c1c24"/><circle cx="-84" cy="3" r="27" fill="#fff"/><circle cx="72" cy="3" r="27" fill="#fff"/><circle cx="-84" cy="3" r="19" fill="none" stroke="#1c1c24" stroke-width="12" stroke-dasharray="7 13"/><circle cx="72" cy="3" r="19" fill="none" stroke="#1c1c24" stroke-width="12" stroke-dasharray="7 13"/><path d="M-150 142L-128 82H116L138 142Z" fill="#d9ae00"/><circle cx="-84" cy="116" r="9" fill="#1c1c24"/><circle cx="72" cy="116" r="9" fill="#1c1c24"/></g>`;
