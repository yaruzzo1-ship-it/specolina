// ✚ Nuovo: segnare un titolo, metterlo in lista, o scegliere fra quelli che aspettano.
const FARE = { film: 'Da vedere', serie: 'Da vedere', anime: 'Da vedere', manga: 'Da leggere', libri: 'Da leggere', giochi: 'Da giocare' };
const vuoto = () => ({ titolo: '', codice: '', anno: null, stato: null, voto: 0, giorno: 'oggi', data: '', piattaforma: carica('piattaforma', ''), formato: '' });
let nuovo = { tipo: null, ...vuoto() }, catalogo = [], cercato = '', fresche = new Set(); // fresche: appena messe in lista

const ricerca = new Ricerca(
  async (testo) => { const { tipo, fum } = nuovo; try { const r = await api('cerca', { tipo, fum, testo }); return { testo, tipo, fum, risultati: r.ok ? r.risultati : [] }; } catch { return { testo, tipo, fum, risultati: [] }; } },
  (r) => { if (r.tipo !== nuovo.tipo || r.fum !== nuovo.fum || nuovo.titolo) return; catalogo = r.risultati; cercato = r.testo; suggerisci(); });

const mia = (t, a = null) => opere().find((o) => o.tipo === nuovo.tipo && o.fum === nuovo.fum && stessoTitolo(o, { t, a }));
const riparti = () => { nuovo = { tipo: nuovo.tipo, fum: nuovo.fum, ...vuoto() }; $('#titolo').value = ''; catalogo = []; cercato = ''; ricerca.scrivi(''); };
function scegliTipo(tipo, testo = '', fum = false) { // i fumetti stanno dentro Manga, con un tasto loro
  const cambia = tipo !== nuovo.tipo;
  nuovo = { tipo, fum, ...vuoto() }; catalogo = []; cercato = '';
  if (cambia) ultimo.set('nuovo', { N: angoli(tipo), a: 0, piena: false });
  $('#titolo').value = testo; disegnaNuovo(); ricerca.scrivi(testo);
}
// Un titolo già in corso o già finito si apre dov'è; gli altri aprono il modulo.
function usa(titolo, c = {}) {
  const o = mia(titolo, c.anno);
  if (o?.s === 'c') return vai('continua');
  if (o && fatta(o)) return apriInElenco(o);
  ricerca.scrivi('');
  Object.assign(nuovo, { titolo: o ? o.t : titolo, codice: c.codice || '', anno: c.anno || null }); $('#titolo').value = nuovo.titolo; disegnaNuovo(); scrollTo(0, 0);
}
function inListaSubito(titolo, c = {}) {
  const id = crypto.randomUUID(); fresche.add(titolo);
  const op = { ...opNuovo({ ...nuovo, titolo, codice: c.codice, anno: c.anno, piattaforma: '', stato: 'lista' }, ''), id };
  riparti(); fatto(`${titolo}: aggiunto alla lista`, [op]);
}

function salvaNuovo(punto, sbaglio) {
  const s = nuovo, o = mia(s.titolo, s.anno), oggi = giornoLocale(new Date());
  try {
    const op = o ? (s.stato === 'corso' ? { azione: 'corso', riga: o.id, ...(punto && { punto: punto.leggi() }) } : { azione: 'finito', riga: o.id, voto: s.voto, fine: dataFine(s, oggi) })
      : { ...opNuovo({ ...s, punto: punto && punto.leggi() }, oggi), id: crypto.randomUUID() };
    // Una riga che c'è già può avere un codice appena scelto dal catalogo: serve a completarla.
    const ops = o && s.codice ? [{ azione: 'conferma', riga: o.id, codice: s.codice }, op] : [op];
    if (!o && s.tipo === 'giochi' && !inDemo) conserva('piattaforma', s.piattaforma);
    const testo = `${s.titolo}: ${s.stato === 'finito' ? `finito, ${quanteStelle(s.voto)}` : s.stato === 'corso' ? 'ora è in Continua' : 'aggiunto alla lista'}`, finito = s.stato === 'finito';
    riparti(); fatto(testo, ops, finito); disegnaNuovo(true);
  } catch (e) { sbaglio.textContent = e.message; }
}

function modulo() {
  const s = nuovo, o = mia(s.titolo, s.anno), passo = (nome, ...dentro) => el('div', { class: 'passo' }, el('b', {}, nome), ...dentro);
  const scelte = [!o && ['lista', FARE[s.tipo]], ['corso', 'In corso'], ['finito', 'Finito']].filter(Boolean), sbaglio = el('p', { class: 'sbaglio', role: 'alert' }), r = [];
  r.push(passo(o ? 'È nella tua lista. A che punto sei?' : 'Com’è messo?', el('div', { class: 'fila' }, scelte.map(([k, nome]) => el('button', { ...premuto(s.stato === k), 'data-f': 'stato ' + k, onclick: () => { s.stato = k; disegnaNuovo(); } }, nome)))));
  const chiede = s.stato === 'corso' && s.tipo in CONTA && !o?.n, punto = chiede && campiPunto({ tipo: s.tipo, u: CONTA[s.tipo][0], n: 0, st: 1, tot: null });
  if (chiede) r.push(passo('A che punto sei?', el('div', { class: 'campi' }, punto.nodi)));
  if (s.tipo === 'giochi' && !o && (s.stato === 'corso' || s.stato === 'finito')) {
    const scegli = (k, voci, nessuna) => el('select', { onchange: (e) => { s[k] = e.target.value; } }, el('option', { value: '' }, nessuna), voci.map((x) => el('option', { value: x, selected: x === s[k] }, x.replace(/^[^\p{L}]+/u, ''))));
    r.push(el('label', { class: 'passo' }, el('b', {}, 'Su cosa giochi?'), scegli('piattaforma', PIATTAFORME, 'Scegli')), el('details', {}, el('summary', {}, 'Altro'), el('label', { class: 'passo' }, el('b', {}, 'Formato'), scegli('formato', FORMATI, 'Non lo segno'))));
  }
  if (s.stato === 'finito') r.push(passo('Quante stelle?', ...votoEData(s)));
  if (s.stato) r.push(sbaglio, el('button', { class: 'primo', id: 'salva', onclick: () => salvaNuovo(punto, sbaglio) }, 'Salva'));
  r.push(el('div', { class: 'passi' }, el('button', { class: 'altro', onclick: () => { riparti(); disegnaNuovo(); } }, 'Torna alla lista'), o && cestino(o)));
  $('#n-resto').append(...r);
}

function disegnaNuovo(salvato) { conFuoco(() => {
  const s = nuovo;
  $('#nuovo').style.cssText = s.tipo ? `--c:var(--${s.tipo})` : '';
  $('#n-tipi').replaceChildren(...scelta(s.tipo, inListaDi, (k) => scegliTipo(k)));
  $('#n-fum').hidden = s.tipo !== 'manga';
  $('#n-fum').replaceChildren(...[['Manga', false], ['Fumetti', true]].map(([nome, f]) => el('button', { ...premuto(!!s.fum === f), 'data-f': 'fum ' + nome, onclick: () => scegliTipo('manga', s.titolo ? '' : $('#titolo').value, f) }, `${nome}: ${contaTipo((o) => inLista(o) && o.fum === f, 'manga')}`)));
  $('#n-testa').hidden = !s.tipo; $('#n-invito').hidden = !!s.tipo; ['#n-fig', '#n-sugg', '#n-resto', '#n-lista'].forEach((x) => $(x).replaceChildren());
  if (!s.tipo) return;
  const N = angoli(s.tipo, s.titolo);
  $('#n-fig').append(figura(s.tipo, { N, a: salvato ? N : Math.ceil(N * (1 + !!s.titolo + !!s.stato) / 3), piena: !!salvato }, 96, 'nuovo', s.titolo));
  if (salvato) return $('#n-resto').append(el('p', { class: 'passo tenue' }, 'Salvato. I dati che mancano si completano da soli.'), el('button', { class: 'altro', onclick: () => disegnaNuovo() }, 'Segna un altro titolo'));
  if (s.titolo) modulo(); else suggerisci();
}); }

let memoria = {}; // i consigli si rifanno solo se cambia qualcosa, non a ogni lettera
function consigliDi(tipo, fum) { const l = opere(); if (memoria.l !== l || memoria.tipo !== tipo) memoria = { l, tipo, c: consigli(l, tipo) }; return memoria.c.filter((x) => x.o.fum === fum); }
const sottoTitolo = (o) => [o.a, autori(o).slice(0, 2).join(' e '), o.p].filter(Boolean).join(', ') || o.g.join(', ');

function suggerisci() {
  const q = $('#titolo').value.trim(), sq = semplice(q), { tipo, fum } = nuovo, ha = (t) => semplice(t).includes(sq), lista = $('#n-lista'), sugg = $('#n-sugg');
  const tasto = (t, det, fa, piu, come) => el('li', { class: 'opera' }, el('button', { class: 'tocca', 'data-f': `usa ${t} ${det}`, onclick: fa }, mini(tipo, t, come), el('span', {}, el('b', {}, t), det && el('span', { class: 'dove' }, det))), piu && el('button', { class: 'piu', 'aria-label': `${t}: metti in lista`, onclick: piu }, astro(), 'Metti in lista'));
  const c = consigliDi(tipo, fum), voce = (x) => tasto(x.o.t, [x.perche.startsWith('Di ') ? x.o.a : sottoTitolo(x.o), x.perche].filter(Boolean).join('. '), () => usa(x.o.t, { anno: x.o.a }));
  sugg.replaceChildren(); lista.replaceChildren();
  const fonte = tipo === 'giochi' && el('p', { class: 'fonte' }, 'Catalogo: ', el('a', { href: 'https://rawg.io', target: '_blank', rel: 'noopener' }, 'RAWG'));
  if (sq) {
    const nuove = catalogo.filter((x) => !mia(x.titolo, x.anno)).slice(0, 6), mieLista = c.filter((x) => ha(x.o.t)), altre = opere().filter((o) => o.tipo === tipo && o.fum === fum && !inLista(o) && ha(o.t)).slice(0, 5);
    sugg.append(el('ul', {}, nuove.map((x) => tasto(x.titolo, [x.anno, x.autore].filter(Boolean).join(', '), () => usa(x.titolo, x), () => inListaSubito(x.titolo, x))),
      !mia(q) && tasto(`«${q}»`, cercato === q && !catalogo.length ? 'nessun suggerimento, si salva così' : 'usa il titolo com’è scritto', () => usa(q), () => inListaSubito(q))));
    if (nuove.length && fonte) sugg.append(fonte);
    if (mieLista.length) lista.append(el('h2', {}, 'Nella tua lista'), el('ul', {}, mieLista.map(voce)));
    if (altre.length) lista.append(el('h2', {}, 'Ce l’hai già'), el('ul', {}, altre.map((o) => tasto(o.t, o.s === 'c' ? 'in corso' : `già ${TESTO[tipo][1]}${o.v ? `, ${quanteStelle(o.v)}` : ''}`, () => (o.s === 'c' ? vai('continua') : apriInElenco(o)), null, o.s === 'c' ? 'corso' : 'finito'))));
    return;
  }
  lista.append(el('h2', {}, `${FARE[tipo]}: ${c.length}`));
  if (!c.length) return lista.append(el('p', { class: 'tenue' }, 'La lista è vuota. Scrivi un titolo qui sopra e tocca «Metti in lista».'));
  const ora = c.filter((x) => fresche.has(x.o.t)), resto = c.filter((x) => !fresche.has(x.o.t)), tre = resto.length > 5 ? primiTre(resto) : [], dopo = resto.filter((x) => !tre.includes(x)), g = new Map();
  if (ora.length) lista.append(el('ul', {}, ora.map((x) => tasto(x.o.t, 'appena aggiunto', () => usa(x.o.t, { anno: x.o.a })))));
  if (!tre.length) return lista.append(el('ul', {}, dopo.map(voce)));
  dopo.forEach((x) => { const k = tipo === 'giochi' ? (x.o.s === 'p' ? 'Li hai già' : 'A breve') : x.o.g[0] || 'Senza genere'; g.set(k, [...(g.get(k) || []), x]); });
  lista.append(el('p', { class: 'dove' }, 'Comincerei da questi'), el('ul', { class: 'tre' }, tre.map(voce)),
    ...[...g].sort((a, b) => (tipo === 'giochi' ? a[0].localeCompare(b[0]) : b[1].length - a[1].length)).map(([k, l]) => el('details', { class: 'gruppo' }, el('summary', {}, astro(), el('b', {}, k), el('span', { class: 'dove' }, quantiTitoli(l.length))), el('ul', {}, l.map(voce)))));
}
$('#titolo').oninput = () => { if (nuovo.titolo) { Object.assign(nuovo, { titolo: '', codice: '', anno: null, stato: null }); disegnaNuovo(); } else suggerisci(); ricerca.scrivi($('#titolo').value); };
