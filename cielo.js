// ---------- Il cielo: una stella per ogni titolo finito o votato. Un tipo con almeno 20 stelle diventa una galassia ----------
const seme = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (n) => { const x = Math.sin(h % 9973 * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }; };
const spirale = (a, b, c) => { const r = 6 + 90 * b ** .9, t = Math.floor(a * 2) * Math.PI + 1.9 * Math.log(r / 6) + (c - .5) ** 3 * 9; return [100 + r * Math.cos(t), 100 + r * Math.sin(t)]; }; // due bracci, in un quadro 200 x 200
const dado = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // caso sempre uguale: la galassia non cambia a ogni apertura
const POSTI = ['left:42%;top:10px', 'left:4%;top:38%', 'left:74%;top:34%', 'left:-8%;top:4%', 'left:52%;top:52%', 'left:80%;top:2%'] /* nella volta, più larga dello schermo */, galassie = {};
function tela(w, h, disegna) { const c = el('canvas', { width: w, height: h }); disegna(c.getContext('2d')); return c; }
// ---------- Nebulose: lo sfondo dei sei tasti del tipo. Un anello di gas col centro più scuro, così la scritta si legge ----------
const GAS = { film: '#ff4f6d', serie: '#8f6bff', anime: '#9a5bff', manga: '#4f8dff', libri: '#35b98a', giochi: '#37a9e0' }, nebulose = {}; // il secondo colore di ognuna
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function rumore(caso) { // nuvole morbide, da 0 a 1
  const G = Float32Array.from({ length: 4096 }, caso), liscio = (t) => t * t * (3 - 2 * t);
  const uno = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = liscio(x - i), b = liscio(y - j), g = (p, q) => G[(q & 63) * 64 + (p & 63)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  return (x, y) => (uno(x, y) * 8 + uno(x * 2, y * 2) * 4 + uno(x * 4, y * 4) * 2 + uno(x * 8, y * 8)) / 15;
}
function gas(tipo) {
  const W = 132, H = 90, caso = dado(tipo.length * 131 + tipo.charCodeAt(0)), nube = rumore(caso), A = rgb(getComputedStyle(document.documentElement).getPropertyValue(`--${tipo}`).trim()), B = rgb(GAS[tipo]), gira = caso() * 6;
  const piccola = tela(W, H, (g) => {
    const d = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W * 2 - 1, v = y / H * 2 - 1, n = nube(u * 2.2 + 9, v * 1.7 + 9), m = nube(u * 3 + n * 3 + 30, v * 2.4 + n * 3 + 30), filo = 1 - Math.abs(2 * nube(u * 2.6 + m * 2 + 50, v * 2 + m * 2 + 50) - 1);
      const r = Math.hypot(u, v) + (n - .5) * .9, anello = Math.exp(-(((r - .66) / .24) ** 2)), bordo = Math.max(0, Math.min(1, (1 - Math.cbrt(Math.abs(u) ** 3 + Math.abs(v) ** 3)) * 4)), e = Math.min(1, Math.max(0, Math.hypot(u / .6, v / .92) * 2 - 1.6)), buio = .34 + .66 * e; // buio: il centro, dove sta la scritta
      const forza = Math.min(1, (anello * (.25 + m * .8 + filo ** 6 * .5) + .2 * m * (r < .66)) * bordo) * buio, k = Math.min(1, Math.max(0, .5 + Math.sin(Math.atan2(v, u) + gira) * .5 + (m - .5))), luce = filo ** 10 * anello * 60 * e, i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) d.data[i + c] = A[c] * k + B[c] * (1 - k) + luce;
      d.data[i + 3] = forza * 255;
    }
    g.putImageData(d, 0, 0);
  });
  return tela(W * 3, H * 3, (g) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(piccola, 0, 0, W * 3, H * 3); g.fillStyle = '#f1ede4';
    for (let i = 0; i < 16; i++) { const a = caso() * 6.3, r = .76 + caso() * .18; g.globalAlpha = .5 + caso() * .5; g.beginPath(); g.arc(W * 1.5 * (1 + r * Math.cos(a)), H * 1.5 * (1 + r * Math.sin(a)), 1 + caso() * 1.8, 0, 7); g.fill(); }
  });
}
const nebulosa = (tipo) => { const n = nebulose[tipo] ||= gas(tipo), c = tela(n.width, n.height, (g) => g.drawImage(n, 0, 0)); c.className = 'gas'; return c; };
// Il mezzo interstellare dietro «Ultimi inseriti»: polvere quasi grigia, con filamenti sottili. I bordi li sfuma lo stile.
function polvere() {
  const W = 120, H = 170, caso = dado(404), nube = rumore(caso), A = rgb('#7f8cc4'), B = rgb('#a98fa6');
  const piccola = tela(W, H, (g) => {
    const d = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / 42, v = y / 42, n = nube(u + 5, v + 5), m = nube(u * .8 + n * 2.6 + 20, v * 1.3 + n * 2.6 + 20), filo = (1 - Math.abs(2 * nube(u * .9 + m * 1.8 + 40, v * 1.5 + m * 1.8 + 40) - 1)) ** 9, i = (y * W + x) * 4;
      const k = Math.min(1, Math.max(0, (n - .3) * 2.2));
      for (let c = 0; c < 3; c++) d.data[i + c] = A[c] * k + B[c] * (1 - k) + filo * 45;
      d.data[i + 3] = 255 * Math.min(.62, Math.max(0, m - .3) * .75 + filo * .3);
    }
    g.putImageData(d, 0, 0);
  });
  const c = tela(W * 3, H * 3, (g) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(piccola, 0, 0, W * 3, H * 3); g.fillStyle = '#f1ede4';
    for (let i = 0; i < 46; i++) { g.globalAlpha = .2 + caso() * .5; g.beginPath(); g.arc(caso() * W * 3, caso() * H * 3, .5 + caso() * .9, 0, 7); g.fill(); }
  });
  c.className = 'polvere'; return c;
}
function nuovaGalassia(tipo) {
  const colore = getComputedStyle(document.documentElement).getPropertyValue(`--${tipo}`).trim(), stelle = sv('svg', { viewBox: '0 0 200 200' }), caso = dado(tipo.length * 77);
  const polvere = tela(600, 600, (g) => {
    g.scale(3, 3); const nucleo = g.createRadialGradient(100, 100, 0, 100, 100, 62);
    [[0, 'cc'], [.12, '66'], [.45, '1f'], [1, '00']].forEach(([p, a]) => nucleo.addColorStop(p, (p ? colore : '#fff3dc') + a)); g.fillStyle = nucleo; g.fillRect(0, 0, 200, 200);
    for (let i = 0; i < 2200; i++) { const [x, y] = spirale(caso(), caso(), caso()); g.globalAlpha = .12 + caso() * .4; g.fillStyle = i % 3 ? colore : '#f1ede4'; g.beginPath(); g.arc(x, y, .25 + caso() * .5, 0, 7); g.fill(); }
  });
  $('#volta').append(el('div', { class: 'galassia', style: POSTI[Object.keys(galassie).length] }, el('div', { class: 'gira' }, polvere, stelle)));
  return galassie[tipo] = stelle;
}
let firma = '';
function disegnaCielo(nuova) { // nuova: l'id di un titolo appena finito, che si accende
  const tutte = opere().filter((o) => fatta(o) || o.v), sparse = [], ora = tutte.map((o) => o.tipo + o.t).join('|'); let accesa;
  if (ora === firma && !nuova) return;
  firma = ora;
  const punto = (o, x, y, r) => { const c = sv('circle', { cx: x, cy: y, r, fill: `var(--${o.tipo})` }); if (o.id === nuova) accesa = [c, r]; return c; };
  Object.keys(NOME).sort((a, b) => tutte.filter((o) => o.tipo === b).length - tutte.filter((o) => o.tipo === a).length).forEach((tipo) => {
    const mie = tutte.filter((o) => o.tipo === tipo), casa = galassie[tipo] || (mie.length >= 20 && nuovaGalassia(tipo));
    if (!casa) return sparse.push(...mie);
    casa.closest('.galassia').style.setProperty('--lato', `${Math.round(210 + 11 * Math.sqrt(mie.length))}px`);
    casa.replaceChildren(...mie.map((o) => { const c = seme(o.tipo + o.t); return punto(o, ...spirale(c(1), c(2), c(3)), .7 + c(4) * .5); }));
  });
  $('#sparse').replaceChildren(...sparse.map((o) => { const c = seme(o.tipo + o.t); return punto(o, `${c(1) * 100}%`, `${c(2) * 100}%`, 1.2 + c(3) * .6); }));
  if (accesa && !calmo) { accesa[0].animate([{ r: '0px', opacity: 1 }, { r: '6px', opacity: 1, offset: .3 }, { r: `${accesa[1]}px`, opacity: 1 }], { duration: 1400, easing: 'ease-out' }); cadente(); }
  $('#quante').textContent = !tutte.length ? 'Il cielo è ancora vuoto: ogni titolo finito accende una stella.' : tutte.length === 1 ? 'Nel cielo c’è una stella, per il primo titolo finito.' : `Nel cielo ci sono ${tutte.length} stelle, una per ogni titolo finito o votato.`;
}
function cadente() { const giu = 60 + Math.random() * 200; $('#cadente').animate([{ opacity: 0, transform: `translate(${innerWidth * (.55 + Math.random() * .4)}px, ${giu}px) rotate(152deg) scaleX(.2)` }, { opacity: 1, offset: .25 }, { opacity: 0, transform: `translate(${innerWidth * .05}px, ${giu + innerWidth * .32}px) rotate(152deg) scaleX(1)` }], { duration: 1100, easing: 'ease-in' }); }
// Polvere di stelle bianca, solo per bellezza: tre veli che brillano a ritmi diversi.
[0, 1, 2].forEach((v) => { const caso = dado(v + 5); $('#volta').prepend(el('div', { class: 'velo', style: `animation-duration:${5 + v * 2}s;animation-delay:-${v * 2}s` }, sv('svg', {}, Array.from({ length: 72 }, () => sv('circle', { cx: `${caso() * 100}%`, cy: `${caso() * 100}%`, r: .5 + caso() * .8, fill: '#f1ede4' }))))); });
if (!calmo) setInterval(() => { if (!document.hidden) cadente(); }, 13000);

document.addEventListener('visibilitychange', () => document.body.classList.toggle('nascosta', document.hidden));
