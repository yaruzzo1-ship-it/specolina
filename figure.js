// Aiuti per la pagina e costellazioni. I testi entrano sempre come testo, mai come HTML.
const $ = (s) => document.querySelector(s);
const attacca = (e, attr, figli) => {
  for (const [k, v] of Object.entries(attr)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...figli.flat(2).filter((f) => f != null && f !== false));
  return e;
};
const el = (tag, attr = {}, ...figli) => attacca(document.createElement(tag), attr, figli);
const sv = (tag, attr = {}, ...figli) => attacca(document.createElementNS('http://www.w3.org/2000/svg', tag), attr, figli);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stellina = (piena) => sv('svg', { class: piena ? 's1' : 's0', 'aria-hidden': 'true' }, sv('use', { href: '#st' }));
const premuto = (si) => ({ 'aria-pressed': String(si) });

// ---------- Costellazioni ----------
const tratto = (p) => 'M' + p.map((q) => q.join(' ')).join('L');
// Distribuisce N stelle sul contorno: prima gli angoli, poi i lati più lunghi. Stesso N, stesse posizioni: la figura non cambia mai fra un'apertura e l'altra.
function posti(p, N) {
  const lati = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), L = lati.reduce((a, b) => a + b, 0), pezzi = lati.map(() => 1);
  for (let k = p.length; k < N; k++) { let i = 0; lati.forEach((l, j) => { if (l / pezzi[j] > lati[i] / pezzi[i]) i = j; }); pezzi[i]++; }
  const s = [0]; let fin = 0;
  lati.forEach((l, i) => { for (let k = 1; k <= pezzi[i]; k++) s.push(fin + l * k / pezzi[i]); fin += l; });
  const dist = N >= p.length ? s : Array.from({ length: N }, (_, i) => N === 1 ? 0 : L * i / (N - 1));
  return { L, stelle: dist.map((d) => { let i = 0, r = d; while (i < lati.length - 1 && r > lati[i]) r -= lati[i++]; const t = Math.min(1, r / lati[i]); return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t, d]; }) };
}
const ultimo = new Map(); // com'era ogni figura l'ultima volta: serve solo ad animare la differenza
function figura(tipo, { N: quante, a, aperta, piena }, px, chiave, titolo) { // quante 0: una stella per angolo, e l'ultima si accende solo finendo
  const f = forma(tipo, titolo), N = quante || f.p.length; if (!quante) a = Math.min(a, N - 1);
  piena ??= a >= N && !aperta;
  const { L, stelle } = posti(f.p, N), k = Math.sqrt(96 / px);
  const lung = (x) => { if (x <= 1) return 0; if (x >= N) return L; const i = Math.floor(x); return stelle[i - 1][2] + (stelle[i][2] - stelle[i - 1][2]) * (x - i); };
  const linea = sv('path', { d: tratto(f.p), 'stroke-width': 1.7 * k, 'stroke-dasharray': `${L} ${L}`, 'stroke-dashoffset': L - lung(a), visibility: lung(a) ? 'visible' : 'hidden' });
  const punti = stelle.map(([x, y], i) => sv('circle', { cx: x, cy: y, r: (i < Math.floor(a) ? (i === Math.floor(a) - 1 && !piena ? 4 : 2.6) : 1.6) * k * (N > 20 ? .85 : 1), class: i < Math.floor(a) ? 'on' : 'off' }));
  const fine = sv('path', { class: 'chiude', 'stroke-width': 1.7 * k, d: f.extra + (f.chiusa ? tratto([f.p.at(-1), f.p[0]]) : '') });
  const nodo = sv('svg', { class: 'fig' + (piena ? ' piena' : ''), viewBox: '0 0 100 100', width: px, height: px, style: `--c:var(--${tipo})`, 'aria-hidden': 'true' },
    sv('path', { class: 'ombra', d: tratto(f.p) + f.extra, 'stroke-width': 1.1 * k, 'stroke-dasharray': aperta ? '3 4' : null }), linea, fine, punti);
  if (chiave) {
    const era = ultimo.get(chiave); ultimo.set(chiave, { N, a, piena });
    if (era && !calmo && era.N === N && (era.a !== a || era.piena !== piena)) {
      const da = era.a, ms = Math.min(600, 260 + 30 * Math.abs(a - da));
      linea.animate([{ strokeDashoffset: L - lung(da), visibility: 'visible' }, { strokeDashoffset: L - lung(a), visibility: 'visible' }], { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' });
      const nuove = punti.slice(Math.floor(da), Math.floor(a));
      nuove.forEach((c, i) => c.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.9)', offset: .6 }, { transform: 'scale(1)' }], { duration: 320, delay: ms * .45 * (i + 1) / nuove.length, fill: 'backwards', easing: 'ease-out' }));
      if (piena && !era.piena) fine.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: ms * .6, fill: 'backwards' });
    }
  }
  return nodo;
}
// Le stagioni sotto la costellazione, una stella ciascuna: piena vista, cerchiata quella in corso, vuota già uscita, tratteggiata in arrivo. Le parole stanno accanto.
function filaStagioni(o, px = 96) {
  let l = stagioni(o).stelle; if (!l.length) return null;
  const ora = Math.max(l.indexOf('ora'), l.lastIndexOf('vista')), da = Math.max(0, Math.min(ora - 4, l.length - 9)); l = l.slice(da, da + 9); // più di nove non ci stanno: si vede il tratto attorno a dove si è
  const passo = Math.min(25, 86 / (l.length - 1)), R = Math.min(7.5, passo * .42), x = (i) => 50 + (i - (l.length - 1) / 2) * passo, stella = (i, r) => `M${x(i)} ${12 - r}l${r * .3} ${r * .7}l${r * .7} ${r * .3}l${-r * .7} ${r * .3}l${-r * .3} ${r * .7}l${-r * .3} ${-r * .7}l${-r * .7} ${-r * .3}l${r * .7} ${-r * .3}Z`;
  return sv('svg', { class: 'stagioni', viewBox: '0 0 100 24', width: px, height: px * .24, style: `--c:var(--${o.tipo})`, 'aria-hidden': 'true' },
    l.slice(1).map((k, i) => sv('path', { class: 'filo ' + k, d: `M${x(i) + R} 12H${x(i + 1) - (k === 'forse' ? 0 : R)}` })),
    l.flatMap((k, i) => (k === 'forse' ? [] : [k === 'ora' && sv('circle', { class: 'giro', cx: x(i), cy: 12, r: R * 1.3 }), k === 'arriva' && sv('circle', { class: 'orbita', cx: x(i), cy: 12, r: R * 1.05 }), sv('path', { class: k, d: stella(i, k === 'arriva' ? R * .7 : R) })].filter(Boolean))));
}
const SEGNO = { uscita: 'nuova', arriva: 'presto', forse: 'forse', ferma: 'ferma' };
const frasiStagioni = (o) => stagioni(o).frasi.map(({ t, k }) => el('span', { class: 'uscite ' + SEGNO[k] }, astro(), t));
// Icone piccole: le stesse figure ridisegnate con pochi tratti e quattro stelle, su una griglia da 24, così restano nette.
const PICCOLE = {
  film: ['M3 10.5h18V20H3zM3 10.5L2.2 7 19.4 3.2l.8 3.5zM8 5.7l2.3 3.1M13.3 4.6l2.3 3.1', [21, 10.5], [21, 20], [3, 20], [19.4, 3.2]],
  serie: ['M3 7.5h18v12H3zM8 2.6l4 4.9 4-4.9M8 22.3h8', [8, 2.6], [16, 2.6], [3, 19.5], [21, 19.5]],
  anime: ['M2 4.2Q12 7.4 22 4.2M4 10.5h16M7 5.6V21.5M17 5.6V21.5M12 6v4.5', [2, 4.2], [22, 4.2], [7, 21.5], [17, 21.5]],
  manga: ['M12.0 2.4L14.2 6.0L18.2 4.2L17.8 8.3L22.1 9.0L19.2 12.0L22.1 15.0L17.8 15.7L18.2 19.8L14.2 18.0L12.0 21.6L9.8 18.0L5.8 19.8L6.2 15.7L1.9 15.0L4.8 12.0L1.9 9.0L6.2 8.3L5.8 4.2L9.8 6.0zM12 7.8v4.7M12 15.7v.1', [12.0, 2.4], [22.1, 9.0], [12.0, 21.6], [1.9, 15.0]],
  libri: ['M12 6.4C9 4.5 6 4.2 2.5 4.7V19c3.5-.5 6.5-.3 9.5 1.7 3-2 6-2.2 9.5-1.7V4.7C18 4.2 15 4.5 12 6.4zM12 6.4v14.3', [2.5, 4.7], [21.5, 4.7], [2.5, 19], [21.5, 19]],
  giochi: ['M7.5 6.5h9c3 0 4.2 2 4.9 6.3.6 3.7-.2 5.3-1.7 5.3-1.6 0-2.6-1.8-4-4H8.3c-1.4 2.2-2.4 4-4 4-1.5 0-2.3-1.6-1.7-5.3C3.3 8.5 4.5 6.5 7.5 6.5zM8 8.7v3.4M6.3 10.4h3.4M15 11.5v.1M17.2 9.4v.1', [7.5, 6.5], [16.5, 6.5], [4.3, 18.1], [19.7, 18.1]],
};
const icona = (tipo, px = 26) => { const [d, ...stelle] = PICCOLE[tipo]; return sv('svg', { class: 'fig', viewBox: '0 0 24 24', width: px, height: px, style: `--c:var(--${tipo})`, 'aria-hidden': 'true' }, sv('path', { d, 'stroke-width': 1.75 }), stelle.map(([cx, cy]) => sv('circle', { cx, cy, r: 1.45, class: 'on' }))); };
const angoli = (tipo, titolo) => forma(tipo, titolo).p.length;
// La costellazione di un titolo in piccolo, per le liste. come: 'lista' (spenta, con la prima stella), 'corso' o 'finito'.
const mini = (tipo, titolo, come = 'lista') => { const f = forma(tipo, titolo); return sv('svg', { class: 'mini ' + come, viewBox: '-6 -6 112 112', style: `--c:var(--${tipo})`, 'aria-hidden': 'true' },
  sv('path', { d: tratto(f.p) + (f.chiusa ? 'Z' : '') + f.extra }), sv('path', { class: 'astri', d: f.p.map((q) => `M${q.join(' ')}h.1`).join('') }), sv('path', { class: 'prima', d: `M${f.p[0].join(' ')}h.1` })); };
// Un titolo già finito una volta e di nuovo in corso, con le stelline che ha.
const ANCORA = { film: 'Lo rivedo', serie: 'La rivedo', anime: 'Lo rivedo', manga: 'Lo rileggo', libri: 'Lo rileggo', giochi: 'Lo rigioco' };
const diNuovo = (o) => !!(o.v || o.gia) && el('span', { class: 'gia' }, ANCORA[o.tipo], !!o.v && stelle(o.v));
const stelle = (n) => el('span', { class: 'st', role: 'img', 'aria-label': quanteStelle(n) }, [1, 2, 3, 4, 5].map((i) => stellina(i <= n)));
// Ridisegna e rimette il fuoco dov'era, per chi usa la tastiera o la voce.
function conFuoco(fa) {
  const f = document.activeElement?.dataset?.f; fa();
  if (f && !document.activeElement?.dataset?.f) [...document.querySelectorAll('.schermo.attivo [data-f]')].find((b) => b.dataset.f === f)?.focus({ preventScroll: true });
}
// La scelta del tipo è la stessa in tutta l'app: sopra ciò che si guarda, sotto letture e giochi. `sotto(tipo)` è la riga piccola.
const TIPI = ['film', 'serie', 'anime', 'manga', 'libri', 'giochi'];
const scelta = (scelto, sotto, tocca) => TIPI.map((k) => el('button', { ...premuto(k === scelto), style: `--c:var(--${k})`, 'data-f': 'tipo ' + k, onclick: () => tocca(k) },
  nebulosa(k), icona(k, 24), k === 'giochi' ? 'Giochi' : NOME[k], el('span', {}, sotto(k))));
const contaTipo = (quali, k) => opere().filter((o) => o.tipo === k && quali(o)).length;
const finitiDi = (k) => { const n = contaTipo(fatta, k); return `${n} ${n === 1 ? (k === 'serie' ? 'finita' : 'finito') : k === 'serie' ? 'finite' : 'finiti'}`; };
const inListaDi = (k) => `${contaTipo(inLista, k)} in lista`;
