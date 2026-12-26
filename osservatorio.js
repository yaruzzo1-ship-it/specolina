// L'osservatorio sulla collina: cupola e telescopio girano verso la sezione aperta, e il cielo gira con loro.
const VERSO = { nuovo: [-62, 46], continua: [-23, 52], opere: [23, 52], grafici: [62, 46], impostazioni: [40, 74] }; // gradi: a destra o a sinistra, e in alto
const CX = 230, BASE = 92, R = 37, SCHIACCIA = .2; // centro, base e raggio della cupola, nel quadro 460 x 150

// La collina è un piccolo pianeta di ghiaccio, dipinto a pastello una volta sola su una tela ferma.
// I tasti delle sezioni sono i suoi crateri: ALTO è la cima, uguale nel foglio di stile.
const ALTO = 114, RAGGIO = 390, CIELO = 82; // CIELO: quanto sale l'azzurro sgranato sopra il bordo
const altezza = (dx) => Math.max(0, Math.sqrt(Math.max(0, RAGGIO ** 2 - dx * dx)) - RAGGIO + ALTO);
function dipingiCollina() {
  const sotto = parseFloat(getComputedStyle($('.tasti')).bottom) - 6 || 0, w = innerWidth, h = ALTO + CIELO, scala = Math.min(2, devicePixelRatio || 1), caso = dado(21), tela = $('#collina'), g = tela.getContext('2d'), m = w / 2;
  const LARGO = 580, scegli = (l) => l[Math.floor(caso() * l.length)], pende = (dx) => dx / Math.sqrt(RAGGIO ** 2 - dx * dx);
  tela.width = w * scala; tela.height = (h + sotto) * scala; tela.style.height = `${h + sotto}px`; g.scale(scala, scala); g.lineCap = 'round';
  const tratto = (x, y, l, p, spesso, colore, alfa) => { g.globalAlpha = alfa; g.lineWidth = spesso; g.strokeStyle = colore; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * p); g.stroke(); };
  // il cielo attorno: un alone azzurro e tanti colpetti di pastello, più fitti vicino al bordo
  const alone = g.createRadialGradient(m, h - ALTO + RAGGIO, RAGGIO - 4, m, h - ALTO + RAGGIO, RAGGIO + CIELO); [[0, 'rgba(74,152,232,.75)'], [.3, 'rgba(48,112,204,.42)'], [1, 'rgba(48,112,204,0)']].forEach((c) => alone.addColorStop(...c)); g.fillStyle = alone; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { const dx = (caso() - .5) * LARGO, su = caso() ** 2 * CIELO; tratto(m + dx, h - altezza(dx) - su, 1 + caso() * 4, (caso() - .5) * 2.4, 1 + caso() * 2, scegli(['#2f7fd6', '#5aa9ee', '#1f5fb4', '#a9d6fb']), (.62 - su / 150) * caso()); }
  g.globalAlpha = 1; g.beginPath(); g.moveTo(0, h + sotto); for (let x = 0; x <= w; x += 2) g.lineTo(x, h - altezza(x - m) + (caso() - .5) * 2.4); g.lineTo(w, h + sotto); g.closePath();
  const fondo = g.createLinearGradient(0, h - ALTO, 0, h); [[0, '#f7f6f4'], [.4, '#e2e6ef'], [1, '#b3c0e0']].forEach((c) => fondo.addColorStop(...c)); g.fillStyle = fondo; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 34; i++) { // macchie larghe e morbide: ghiaccio chiaro e conche grigio azzurre
    const dx = (caso() - .5) * LARGO, x = m + dx, y = h - altezza(dx) * (1 - caso() * .95), r = 26 + caso() * 62, c = scegli(['255,255,255', '156,172,212', '184,188,208', '140,168,216']);
    g.save(); g.translate(x, y); g.rotate(Math.atan(pende(dx))); g.scale(1, .2 + caso() * .18); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, `rgba(${c},.55)`); f.addColorStop(.6, `rgba(${c},.28)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  for (let i = 0; i < 900; i++) { // pennellate larghe lungo la curva: luce da sinistra, ombra azzurra a destra e in basso
    const dx = (caso() - .5) * LARGO, giu = caso() ** 1.1, luce = 1 - giu * 1.1 - dx / 330 + (caso() - .5) * .7, l = 12 + caso() * 44;
    tratto(m + dx - l / 2, h - altezza(dx) * (1 - giu) - l / 2 * pende(dx), l, pende(dx) + (caso() - .5) * .08, 2 + caso() * 7, luce > .7 ? '#ffffff' : luce > .25 ? '#e6e8f0' : luce > -.2 ? '#b4c1e2' : '#93a7d8', .07 + caso() * .16);
  }
  for (let i = 0; i < 1500; i++) { const dx = (caso() - .5) * LARGO; tratto(m + dx, h - altezza(dx) * (1 - caso() ** 1.3), .5 + caso() * 2.5, caso() - .5, .7 + caso() * 1.3, scegli(['#ffffff', '#ffffff', '#8fa3d4']), .12 + caso() * .3); } // la grana della carta
  g.globalAlpha = 1; const ombra = g.createRadialGradient(m + 20, h - ALTO + 5, 3, m + 20, h - ALTO + 5, 46); ombra.addColorStop(0, 'rgba(45,58,120,.5)'); ombra.addColorStop(1, 'rgba(45,58,120,0)'); g.fillStyle = ombra; g.fillRect(0, 0, w, h);
  g.restore();
  for (let i = 0; i < 620; i++) { const dx = (caso() - .5) * LARGO, su = (caso() - .35) * 9; if (altezza(dx)) tratto(m + dx, h - altezza(dx) - su, 1 + caso() * 5, pende(dx) + (caso() - .5) * .8, .8 + caso() * 1.8, su > 1.5 ? '#dbe9fb' : '#f7f8fb', .25 + caso() * .5); } // il bordo si sbriciola nel cielo
  g.globalAlpha = 1;
}

// Lo stesso ghiaccio a pastello dietro un elemento: un pezzo di pianeta che galleggia. contorno(w, h, caso): i punti del bordo.
const scheggia = (w, h, caso) => Array.from({ length: 150 }, (_, i) => { const a = i / 150 * 2 * Math.PI, p = (v, e) => Math.sign(v) * Math.abs(v) ** e; return [w / 2 + (w / 2 + (caso() - .5) * 2.4) * p(Math.cos(a), Math.min(.42, Math.max(.3, 1.6 * h / w))), h / 2 + (h / 2 + (caso() - .5) * 2.4) * p(Math.sin(a), h > 80 ? .45 : .72)]; });
const orizzonte = (alto) => (w, h) => { const l = []; for (let x = -12; x <= w + 12; x += 3) l.push([x, h - alto + (x - w / 2) ** 2 / 820]); return [...l, [w + 12, h + 12], [-12, h + 12]]; };
function ghiaccio(su, contorno, fuori = 14) {
  const w = su.offsetWidth, h = su.offsetHeight, misura = `${w} ${h}`; if (!w || su.dataset.ghiaccio === misura) return;
  su.dataset.ghiaccio = misura; su.querySelector(':scope > .ghiaccio')?.remove();
  const scala = Math.min(2, devicePixelRatio || 1), caso = dado(w * 7 + h), bordo = contorno(w, h, caso), cima = Math.min(...bordo.map((p) => p[1])), scegli = (l) => l[Math.floor(caso() * l.length)];
  const c = tela((w + 2 * fuori) * scala, (h + 2 * fuori) * scala, (g) => {
    g.scale(scala, scala); g.translate(fuori, fuori); g.lineCap = 'round';
    const tratto = (x, y, l, p, spesso, colore, alfa) => { g.globalAlpha = alfa; g.lineWidth = spesso; g.strokeStyle = colore; g.beginPath(); g.moveTo(x - l / 2, y - l / 2 * p); g.lineTo(x + l / 2, y + l / 2 * p); g.stroke(); };
    const giro = bordo.reduce((s, p, i) => s + Math.hypot(p[0] - bordo.at(i - 1)[0], p[1] - bordo.at(i - 1)[1]), 0);
    for (let i = 0; i < giro * 1.3; i++) { const [x, y] = scegli(bordo), d = caso() ** 1.6 * fuori, a = caso() * 7; tratto(x + (caso() - .5) * 6 + Math.cos(a) * d, y + Math.sin(a) * d, 1 + caso() * 3, (caso() - .5) * 2.4, 1 + caso() * 1.8, scegli(['#2f7fd6', '#5aa9ee', '#1f5fb4', '#a9d6fb']), (.75 - d / fuori * .6) * caso()); }
    g.globalAlpha = 1; g.beginPath(); bordo.forEach((p) => g.lineTo(...p)); g.closePath();
    const fondo = g.createLinearGradient(0, cima, 0, h); [[0, '#f7f6f4'], [.45, '#e2e6ef'], [1, '#b9c5e3']].forEach((x) => fondo.addColorStop(...x)); g.fillStyle = fondo; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < w * (h - cima) / 45; i++) { const giu = caso(), luce = 1 - giu * 1.1 - (caso() - .3) * .7; tratto(caso() * w, cima + giu * (h - cima), 8 + caso() * 30, (caso() - .5) * .16, 1.5 + caso() * 5, luce > .7 ? '#ffffff' : luce > .25 ? '#e6e8f0' : luce > -.2 ? '#b4c1e2' : '#93a7d8', .07 + caso() * .16); }
    for (let i = 0; i < w * (h - cima) / 30; i++) tratto(caso() * w, cima + caso() * (h - cima), .5 + caso() * 2, caso() - .5, .7 + caso() * 1.2, scegli(['#ffffff', '#ffffff', '#8fa3d4']), .12 + caso() * .3);
    g.restore();
    for (let i = 0; i < giro * .7; i++) { const [x, y] = scegli(bordo); tratto(x + (caso() - .5) * 5, y + (caso() - .5) * 4, 1 + caso() * 4, (caso() - .5) * .8, .8 + caso() * 1.7, scegli(['#dbe9fb', '#f7f8fb']), .25 + caso() * .5); }
  });
  c.className = 'ghiaccio'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `left:${-fuori}px;top:${-fuori}px;width:${w + 2 * fuori}px;height:${h + 2 * fuori}px`; su.prepend(c);
}

// Uno spicchio della cupola: dal punto alla base, visto di fronte, fino alla cima.
const alPiede = (f) => [CX + R * Math.sin(f), BASE + R * SCHIACCIA * Math.cos(f)];
const meridiano = (f, daCima) => { const [x, y] = alPiede(f), dx = Math.sin(f) >= 0; const r = `A${Math.abs(R * Math.sin(f)).toFixed(2)} ${(y - BASE + R).toFixed(2)} 0 0 `; return daCima ? `${r}${dx ? 1 : 0} ${x.toFixed(2)} ${y.toFixed(2)}` : `M${x.toFixed(2)} ${y.toFixed(2)}${r}${dx ? 0 : 1} ${CX} ${BASE - R}`; };
const rad = Math.PI / 180;

const parti = {};
function costruisci() {
  const p = (nome, tag, attr) => (parti[nome] = sv(tag, attr));
  const sfuma = (id, tag, attr, ...tappe) => sv(tag, { id, ...attr }, tappe.map(([o, c, a = 1]) => sv('stop', { offset: o, 'stop-color': c, 'stop-opacity': a })));
  const cupola = `M${CX - R} ${BASE}A${R} ${R} 0 0 1 ${CX + R} ${BASE}A${R} ${R * SCHIACCIA} 0 0 1 ${CX - R} ${BASE}Z`, caso = dado(8);
  $('#osservatorio').append(
    sv('defs', {}, sfuma('o-luce', 'radialGradient', { cx: .3, cy: .25, r: .9 }, [0, '#ffd9cf', .75], [.35, '#f59a9a', .25], [.7, '#4a1c4c', .1], [1, '#2a1440', .7]),
      sfuma('o-muro', 'linearGradient', {}, [0, '#fff1dc'], [.45, '#e3cdbf'], [1, '#76688f']), sfuma('o-alone', 'radialGradient', {}, [0, '#ffd36b', .7], [1, '#ffd36b', 0]),
      sfuma('o-tubo', 'linearGradient', { x1: 0, y1: 0, x2: 0, y2: 1 }, [0, '#fff6e6'], [.5, '#e2cfc4'], [1, '#8d7ba0']),
      sfuma('o-fascio', 'linearGradient', { x1: 0, x2: 1, y1: 0, y2: 0 }, [0, '#cfe6ff', .26], [1, '#cfe6ff', 0]), sv('clipPath', { id: 'o-dentro' }, sv('path', { d: cupola }))),
    p('fascio', 'path', { d: 'M0 -5L175 -36V36L0 5Z', fill: 'url(#o-fascio)' }),
    // muro tondo, porta e finestre accese
    sv('path', { d: `M${CX - 33} ${BASE}V${BASE + 24}Q${CX} ${BASE + 34} ${CX + 33} ${BASE + 24}V${BASE}Z`, fill: 'url(#o-muro)' }),
    sv('path', { d: `M${CX - 7} ${BASE + 30}V${BASE + 18}a7 7 0 0 1 14 0V${BASE + 30}Z`, fill: '#6b3a56' }), sv('circle', { cx: CX + 4, cy: BASE + 22, r: 1.1, fill: '#ffd36b' }),
    ...[-21, 21].map((x) => [sv('circle', { cx: CX + x, cy: BASE + 16, r: 9, fill: 'url(#o-alone)' }), sv('circle', { cx: CX + x, cy: BASE + 16, r: 4.2, fill: '#ffd98a', stroke: '#8c5566', 'stroke-width': 1.4 })]).flat(),
    // cupola: colore, spicchi che girano, fessura, luce ferma
    sv('path', { d: cupola, fill: '#cf4f68' }), p('spicchi', 'path', { fill: 'none', stroke: '#8f2f52', 'stroke-width': 1.3, opacity: .7 }),
    p('fessura', 'path', { fill: '#1a1740', stroke: '#ffe3cf', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
    sv('g', { 'clip-path': 'url(#o-dentro)', fill: 'none', 'stroke-linecap': 'round' }, Array.from({ length: 46 }, () => { const x = CX - R + caso() * R * 2, y = BASE - R + caso() * R * 1.1, l = 5 + caso() * 9; return sv('path', { d: `M${x} ${y}q${l / 2} ${-2 + (x - CX) / 9} ${l} ${(x - CX) / 6}`, stroke: x < CX ? '#ffc2b8' : '#5c2350', 'stroke-width': 1 + caso() * 2.6, opacity: .1 + caso() * .16 }); })),
    sv('path', { d: cupola, fill: 'url(#o-luce)' }),
    sv('path', { d: `M${CX - R - 2} ${BASE - 1}A${R + 2} ${(R + 2) * SCHIACCIA} 0 0 0 ${CX + R + 2} ${BASE - 1}v4A${R + 2} ${(R + 2) * SCHIACCIA} 0 0 1 ${CX - R - 2} ${BASE + 3}Z`, fill: 'url(#o-muro)' }),
    p('tubo', 'g', {}),
    p('stella', 'g', {}));
  parti.tubo.append(p('canna', 'path', { fill: 'url(#o-tubo)' }), p('anelli', 'path', { fill: 'none', stroke: '#cf4f68', 'stroke-width': 2.4 }), p('bocca', 'ellipse', { fill: '#6a5b85' }), p('lente', 'ellipse', { fill: '#bfe3ff' }));
  // la stellina che vola accanto alla cupola
  const punte = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 4.4 : 8.6, a = i * Math.PI / 5; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('L');
  parti.stella.append(sv('g', { class: 'vola' }, sv('circle', { r: 21, fill: 'url(#o-alone)' }), sv('path', { d: `M${punte}Z`, fill: '#ffd36b', stroke: '#ffd36b', 'stroke-width': 3.4, 'stroke-linejoin': 'round' })));
}

let ora = null, giro = 0; // dove guarda adesso, e l'animazione in corso
function punta([az, alto]) {
  ora = [az, alto];
  const a = az * rad, e = alto * rad, x = Math.cos(e) * Math.sin(a), z = Math.cos(e) * Math.cos(a), y = -Math.sin(e) + z * SCHIACCIA, lungo = Math.hypot(x, y), gira = Math.atan2(y, x) / rad;
  parti.spicchi.setAttribute('d', Array.from({ length: 12 }, (_, i) => ((az + 15 + i * 30 + 540) % 360) - 180).filter((f) => Math.abs(f) < 88).map((f) => meridiano(f * rad)).join(''));
  parti.fessura.setAttribute('d', meridiano((az - 13) * rad) + meridiano((az + 13) * rad, true) + `Q${alPiede(a).map((v) => v.toFixed(2)).join(' ')} ${alPiede((az - 13) * rad).map((v) => v.toFixed(2)).join(' ')}`);
  const da = R * .62 * lungo, meta = R * 1.22 * lungo, a2 = R * 1.86 * lungo, stretto = Math.max(.12, z); // la bocca è tanto più tonda quanto più guarda verso di noi
  parti.tubo.setAttribute('transform', `translate(${CX} ${BASE - 4}) rotate(${gira})`);
  parti.canna.setAttribute('d', `M${da} -5L${meta} -5.6V-7.4L${a2} -8.4A${8.4 * stretto} 8.4 0 0 1 ${a2} 8.4L${meta} 7.4V5.6L${da} 5A${5 * stretto} 5 0 0 1 ${da} -5Z`);
  parti.anelli.setAttribute('d', [[meta, 7.4], [a2 - 3, 8.2]].map(([p, r]) => `M${p} ${-r}A${r * stretto} ${r} 0 0 1 ${p} ${r}`).join(''));
  for (const [n, r] of [['bocca', 8.4], ['lente', 6.6]]) { parti[n].setAttribute('cx', a2); parti[n].setAttribute('rx', r * stretto); parti[n].setAttribute('ry', r); }
  parti.fascio.setAttribute('transform', `translate(${CX + x * R * 1.86} ${BASE - 4 + y * R * 1.86}) rotate(${gira})`);
  parti.stella.setAttribute('transform', `translate(${CX - 62 * Math.tanh(az / 9)} ${BASE - 6 - 34 * (1 - Math.tanh(az / 9) ** 2)})`);
  $('#volta').style.transform = `translateX(${(-(az + 62) / 124 * 37.5).toFixed(3)}%)`; // guardando a destra, il cielo scorre a sinistra
}
function guarda(dove) {
  const a = VERSO[dove], da = ora; cancelAnimationFrame(giro);
  if (!da || calmo) return punta(a);
  const inizio = performance.now(), dura = 700 + 6 * Math.abs(a[0] - da[0]);
  const passo = (t) => { const k = Math.min(1, Math.max(0, (t - inizio) / dura)), s = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; punta(a.map((v, i) => da[i] + (v - da[i]) * s)); if (k < 1) giro = requestAnimationFrame(passo); };
  giro = requestAnimationFrame(passo);
}

// Stelle grandi a quattro punte, come nei libri illustrati: poche, e scorrono col cielo.
const QUATTRO = 'M0 -10Q.9 -.9 7 0Q.9 .9 0 10Q-.9 .9 -7 0Q-.9 -.9 0 -10Z', chiare = dado(33);
$('#volta').append(el('div', { class: 'velo punte' }, sv('svg', {}, Array.from({ length: 15 }, (_, i) => sv('svg', { x: `${(i + .2 + chiare() * .6) / 15 * 100}%`, y: `${6 + chiare() * 78}%`, overflow: 'visible', width: 1, height: 1 },
  sv('path', { d: QUATTRO, transform: `scale(${(.55 + chiare() * .75).toFixed(2)})`, fill: '#cfe8ff' }))))));

costruisci(); dipingiCollina();
let largo = innerWidth;
addEventListener('resize', () => { if (innerWidth !== largo) { largo = innerWidth; dipingiCollina(); } });
