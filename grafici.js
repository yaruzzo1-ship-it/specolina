// ★ Grafici: disegna i quadri di statistiche.js. Titolo che dice il risultato, spiegazione, legenda, dato esatto a destra.
let sezione = 'giochi';
const colore = (k) => `--k:var(--${k})`;
const cento = (x) => `${Math.round(x * 1000) / 10}%`;
const cornice = (q, ...dentro) => el('section', { class: 'grafico' }, el('h3', {}, q.titolo), el('p', { class: 'tenue' }, q.sotto), q.legenda && el('p', { class: 'leg' }, q.legenda.map(([n, c]) => el('span', {}, el('i', { style: `background:var(--${c})` }), n))), ...dentro);

// Stelo e punto, il dato in grigio; err = errore standard.
function rigaStelo(r) {
  if (!r) return el('div', { class: 'stacco' });
  const det = r.max === 1 ? [el('b', {}, cento(Math.round(r.val * 100) / 100)), ` ${r.n} di ${r.tot}`] : [el('b', {}, n1(r.val)), ` ${r.quanti} ${r.quanti === 1 ? 'voto' : 'voti'}`], da = Math.max(0, r.val - r.err), a = Math.min(r.max, r.val + r.err);
  return el('div', { class: r.poco ? 'poco' : r.err ? 'conerr' : '' }, el('span', { class: 'nome' }, r.nome), el('span', { class: 'pista', style: colore(r.k) },
    el('i', { class: 'stelo', style: `width:${cento(r.val / r.max)}` }), el('i', { class: 'punto', style: `left:${cento(r.val / r.max)}` }), r.err > 0 && el('i', { class: 'err', style: `left:${cento(da / r.max)};width:${cento((a - da) / r.max)}` })), el('span', { class: 'det' }, det));
}
const steli = (l, tacche) => el('div', { class: 'steli' }, el('div', { class: 'griglia', 'aria-hidden': 'true' }, tacche.map((t, i) => { const x = `left:${cento(i / (tacche.length - 1))}`; return [el('i', { style: x }), el('span', { style: x }, t)]; })), l.map(rigaStelo));

const DISEGNI = {
  manca: (q) => cornice(q),
  stelle: (q) => cornice(q, q.righe.map((g, i) => el('div', { class: 'conta' }, stelle(5 - i), el('span', { class: 'punti', 'aria-hidden': 'true' }, g.flatMap((n, j) => Array.from({ length: n }, () => el('i', { style: colore(q.colori[j]) })))), el('span', {}, String(somma(g)))))),
  steli: (q) => cornice(q, steli(q.righe.slice(0, 9), q.tacche), q.righe.length > 9 && el('details', {}, el('summary', {}, `Altri ${q.righe.length - 9}`), steli(q.righe.slice(9), q.tacche))),
  colonne: (q, k) => {
    const max = Math.max(...q.righe.map((r) => r[1])), alto = (n) => `${n / max * 84}%`;
    return cornice(q, el('div', { class: 'col', style: colore(k) }, q.media && el('span', { class: 'media', style: `bottom:${alto(q.media)}` }), q.righe.map(([, n]) => el('div', {}, n ? String(n) : '', el('i', { style: `height:${alto(n)}` })))), el('div', { class: 'piedi' }, q.righe.map(([t]) => el('span', {}, t))));
  },
  doppie: (q, k) => {
    const max = Math.max(...q.righe.flatMap((r) => [r.visti, r.lista]));
    return cornice(q, el('div', { class: 'steli doppie' }, q.righe.map((r) => el('div', {}, el('span', { class: 'nome' }, r.nome), el('span', { class: 'pista', style: colore(k) }, el('i', { class: 'largo', style: `width:${cento(r.lista / max)}` }), el('i', { class: 'stretto', style: `width:${cento(r.visti / max)}` })), el('span', { class: 'det' }, el('b', {}, String(r.visti)), ' visti', el('br'), `${r.lista} da vedere`)))));
  },
  elenco: (q) => cornice(q, el('ul', { class: 'cinque' }, q.righe.map((t) => el('li', {}, t, stelle(5))))),
};

function disegnaGrafici(entra) { conFuoco(() => {
  $('#sezioni').replaceChildren(...scelta(sezione, finitiDi, (k) => { sezione = k; disegnaGrafici(true); }));
  const N = angoli(sezione);
  if (entra) ultimo.set('sezione', { N, a: 0, piena: false });
  $('#quadro').replaceChildren(el('div', { class: 'capo' }, figura(sezione, { N, a: N }, 88, 'sezione'), el('p', {}, riassunto(sezione, opere()).map((p) => (p.forte ? el('b', {}, p.testo) : p.testo)))),
    ...quadri(sezione, opere(), stato.mesi, giornoLocale(new Date())).map((q) => DISEGNI[q.forma](q, sezione)),
    ...(sezione === 'giochi' ? [el('p', { class: 'fonte' }, 'Generi dal catalogo ', el('a', { href: 'https://rawg.io', target: '_blank', rel: 'noopener' }, 'RAWG'), '.')] : []));
}); }
