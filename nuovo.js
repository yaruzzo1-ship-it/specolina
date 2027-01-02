// ✚ Nuovo: segnare un titolo, metterlo in lista, o scegliere fra quelli che aspettano.
const FARE = { film: 'Da vedere', serie: 'Da vedere', anime: 'Da vedere', manga: 'Da leggere', libri: 'Da leggere', giochi: 'Da giocare' };
const vuoto = () => ({ titolo: '', codice: '', anno: null, stato: null, voto: 0, giorno: 'oggi', data: '', piattaforma: carica('piattaforma', ''), formato: '' });
const STELLA = 'M20 26l3.6 8.2 8.9.9-6.7 5.9 2 8.8-7.8-4.6-7.8 4.6 2-8.8-6.7-5.9 8.9-.9z';
let nuovo = { tipo: null, ...vuoto() }, fresche = new Set(), passate = new Set(); // fresche: appena messe in lista; passate: la loro cometa è già arrivata

// La ricerca nel catalogo online, una pagina per volta: le altre arrivano scorrendo.
const FONTI = { film: ['TMDB', 'https://www.themoviedb.org'], serie: ['TMDB', 'https://www.themoviedb.org'], anime: ['AniList', 'https://anilist.co'], manga: ['AniList', 'https://anilist.co'], libri: ['Google Books', 'https://books.google.com'], giochi: ['RAWG', 'https://rawg.io'] };
let web = {};
async function paginaWeb(testo, pagina) {
  const { tipo, fum } = nuovo;
  try { const r = await api('cerca', { tipo, fum, testo, pagina }); return { ok: r.ok, pagina, risultati: r.risultati || [], altri: !!r.altri, errore: r.ok ? '' : spiega(r) }; } catch { return { ok: false, pagina, errore: 'Lo script non risponde, o manca la rete.' }; }
}
const ricerca = new Ricerca((testo) => paginaWeb(testo, 1), arrivaWeb);
function cercaWeb(testo) { web = { testo: testo.trim(), stato: 'cerca', pagina: 0, altri: false, voci: [], aperto: false }; ricerca.scrivi(testo); }
function arrivaWeb(r) {
  if (!r.ok) { Object.assign(web, { stato: 'guasto', errore: r.errore }); return disegnaFondo(); }
  const nuove = unisci(web.voci, r.risultati);
  Object.assign(web, { stato: 'pronto', pagina: r.pagina, altri: r.altri }); web.voci.push(...nuove);
  mettiWeb(nuove); disegnaFondo();
}
async function altreWeb() {
  if (web.stato === 'cerca') return;
  web.stato = 'cerca'; disegnaFondo();
  const giro = ricerca.giro, r = await paginaWeb(web.testo, web.pagina + 1);
  if (giro === ricerca.giro) arrivaWeb(r); // nel frattempo si è scritto altro: non serve più
}
const inFondo = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) altreWeb(); }, { rootMargin: '0px 0px 500px' });

const mia = (t, a = null) => opere().find((o) => o.tipo === nuovo.tipo && o.fum === nuovo.fum && stessoTitolo(o, { t, a }));
// Il cursore va tolto dal campo: anche senza il fuoco resta lì, e una parola che la tastiera conferma in ritardo ci tornerebbe dentro.
const riparti = () => { nuovo = { tipo: nuovo.tipo, fum: nuovo.fum, ...vuoto() }; $('#titolo').blur(); $('#titolo').value = ''; getSelection().removeAllRanges(); cercaWeb(''); };
// Lo script ha rifiutato un titolo nuovo: torna nella ricerca, se intanto non si è scritto altro.
const riscrivi = (op) => { if (!$('#titolo').value) scegliTipo(op.tipo, op.titolo, op.fum); };
function scegliTipo(tipo, testo = '', fum = false) { // i fumetti stanno dentro Manga, con un tasto loro
  const cambia = tipo !== nuovo.tipo;
  nuovo = { tipo, fum, ...vuoto() };
  if (cambia) ultimo.set('nuovo', { N: angoli(tipo), a: 0, piena: false });
  $('#titolo').value = testo; cercaWeb(testo); disegnaNuovo();
}
// Un titolo già in corso o già finito si apre dov'è; gli altri aprono il modulo.
function usa(titolo, c = {}) {
  const o = mia(titolo, c.anno);
  if (o?.s === 'c') return vai('continua');
  if (o && fatta(o)) return apriInElenco(o);
  cercaWeb('');
  Object.assign(nuovo, { titolo: o ? o.t : titolo, codice: c.codice || '', anno: c.anno || null, ...(o && { piattaforma: '' }) }); $('#titolo').value = nuovo.titolo; disegnaNuovo(); scrollTo(0, 0);
}
// Da Elenco: lo stesso modulo, già su «In corso».
function chiediDove(o) { vai('nuovo'); scegliTipo(o.tipo, '', o.fum); usa(o.t, { anno: o.a }); nuovo.stato = 'corso'; disegnaNuovo(); }
function inListaSubito(titolo, c = {}) {
  const id = crypto.randomUUID(); fresche.add(titolo);
  const op = { ...opNuovo({ ...nuovo, titolo, codice: c.codice, anno: c.anno, piattaforma: '', stato: 'lista' }, ''), id };
  fatto(`${titolo}: aggiunto alla lista`, [op], false, riparti);
}

function salvaNuovo(punto, sbaglio) {
  const s = nuovo, o = mia(s.titolo, s.anno), oggi = giornoLocale(new Date());
  try {
    const op = o ? (s.stato === 'corso' ? { azione: 'corso', riga: o.id, ...(punto && { punto: punto.leggi() }) } : opFinito(o, s, oggi))
      : { ...opNuovo({ ...s, punto: punto && punto.leggi() }, oggi), id: crypto.randomUUID() };
    // Una riga che c'è già può avere un codice appena scelto dal catalogo: serve a completarla.
    const ops = o && s.codice ? [{ azione: 'conferma', riga: o.id, codice: s.codice }, op] : [op];
    if (!o && s.tipo === 'giochi' && !inDemo) conserva('piattaforma', s.piattaforma);
    const testo = `${s.titolo}: ${s.stato === 'finito' ? `finito, ${quanteStelle(s.voto)}` : s.stato === 'corso' ? 'ora è in Continua' : 'aggiunto alla lista'}`, finito = s.stato === 'finito';
    fatto(testo, ops, finito, riparti); disegnaNuovo(true);
  } catch (e) { sbaglio.textContent = e.message; }
}

function modulo() {
  const s = nuovo, o = mia(s.titolo, s.anno), passo = (nome, ...dentro) => el('div', { class: 'passo' }, el('b', {}, nome), ...dentro);
  const scelte = [!o && ['lista', FARE[s.tipo]], ['corso', 'In corso'], ['finito', 'Finito']].filter(Boolean), sbaglio = el('p', { class: 'sbaglio', role: 'alert' }), r = [];
  r.push(passo(o ? 'È nella tua lista. A che punto sei?' : 'Com’è messo?', el('div', { class: 'fila' }, scelte.map(([k, nome]) => el('button', { ...premuto(s.stato === k), 'data-f': 'stato ' + k, onclick: () => { s.stato = k; disegnaNuovo(); } }, nome)))));
  const chiede = s.stato === 'corso' && s.tipo in CONTA && !o?.n, punto = chiede && campiPunto(partenza(s.tipo, o));
  if (chiede) r.push(passo('A che punto sei?', el('div', { class: 'campi' }, punto.nodi)));
  const console_ = (nome) => el('label', { class: 'passo' }, el('b', {}, nome), scegliVoce(s, 'piattaforma', PIATTAFORME, 'Scegli'));
  if (s.tipo === 'giochi' && !o && (s.stato === 'corso' || s.stato === 'finito')) {
    r.push(console_('Su cosa giochi?'), el('details', {}, el('summary', {}, 'Altro'), el('label', { class: 'passo' }, el('b', {}, 'Formato'), scegliVoce(s, 'formato', FORMATI, 'Non lo segno'))));
  }
  if (o && senzaConsole(o) && s.stato === 'finito') r.push(console_('Su cosa l’hai giocato?'));
  if (s.stato === 'finito') r.push(passo('Quante stelle?', ...votoEData(s)));
  if (s.stato) r.push(sbaglio, el('button', { class: 'primo', id: 'salva', onclick: () => salvaNuovo(punto, sbaglio) }, 'Salva'));
  r.push(el('div', { class: 'passi' }, el('button', { class: 'altro', onclick: () => { riparti(); disegnaNuovo(); } }, 'Torna alla lista'), o && cestino(o)));
  $('#n-resto').append(...r);
}

// I titoli che il giro di ogni ora non sa riconoscere da solo: decide chi usa l'app.
let dubbiAperti = false;
function disegnaDubbi() {
  const attesa = new Set(coda.tutte().filter((op) => op.azione === 'conferma').map((op) => op.riga)), l = (stato.dubbi || []).filter((d) => !attesa.has(d.riga) && opere().some((o) => o.id === d.riga));
  const scegli = (d, codice, testo) => fatto(`${d.titolo}: ${testo}`, [{ azione: 'conferma', riga: d.riga, codice }]);
  $('#n-dubbi').replaceChildren(...(!l.length ? [] : [el('details', { class: 'gruppo dubbi', open: dubbiAperti, ontoggle: (e) => { dubbiAperti = e.target.open; } },
    el('summary', { 'data-f': 'dubbi' }, astro(), el('b', {}, 'Da confermare'), el('span', { class: 'dove' }, quantiTitoli(l.length))),
    el('p', { class: 'tenue' }, 'Per completarli devo sapere quale opera sono.'),
    l.map((d) => el('section', { style: `--c:var(--${d.tipo})` }, el('h3', {}, d.titolo),
      el('div', { class: 'quali' }, d.candidati.map((c) => el('button', { class: 'altro', 'data-f': `quale ${d.riga} ${c.codice}`, onclick: () => scegli(d, c.codice, `è ${c.titolo}${c.anno ? `, ${c.anno}` : ''}`) }, el('b', {}, c.titolo), el('span', { class: 'dove' }, [c.anno, c.autore].filter(Boolean).join(', ') || 'senza anno'))),
        el('button', { class: 'altro', 'data-f': `quale ${d.riga} no`, onclick: () => scegli(d, '', 'nessuno di quelli') }, 'Nessuno di questi')))))]));
}

function disegnaNuovo(salvato) { conFuoco(() => {
  const s = nuovo;
  disegnaDubbi();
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
const sottoTitolo = (o) => [o.a, autori(o).slice(0, 2).join(' e '), o.p, inLista(o) && uscite(o).length > 0 && (uscite(o).length === 1 ? '1 stagione' : `${uscite(o).length} stagioni`)].filter(Boolean).join(', ') || o.g.join(', ');

const tasto = (t, det, fa, piu, come, classe = '') => el('li', { class: 'opera ' + classe }, el('button', { class: 'tocca', 'data-f': `usa ${t} ${det}`, onclick: fa }, mini(nuovo.tipo, t, come), el('span', {}, el('b', {}, t), det && el('span', { class: 'dove' }, det))), piu && el('button', { class: 'piu', 'aria-label': `${t}: metti in lista`, onclick: piu }, astro(), 'Metti in lista'));
const blocco = (classe, segno, titolo, det, ...figli) => el('section', { class: 'blocco ' + classe }, el('div', { class: 'testata' }, segno, el('h2', {}, titolo), el('span', { class: 'dove' }, det)), ...figli);

const PRIMI = 5; // il resto sta nel menu a tendina
const quantiSono = (x) => x.tot && UNA[x.u] && `${x.tot} ${UNA[x.u][x.tot === 1 ? 0 : 1]}`;
const righeWeb = (voci) => voci.filter((x) => !mia(x.titolo, x.anno)).map((x) => tasto(x.titolo, [x.anno, x.autore, quantiSono(x)].filter(Boolean).join(', '), () => usa(x.titolo, x), () => inListaSubito(x.titolo, x)));
// I primi cinque in vista, gli altri nel menu a tendina.
function mettiWeb(voci) {
  const l = righeWeb(voci), primi = $('#w-voci'); if (!primi) return;
  primi.append(...l.splice(0, PRIMI - primi.childElementCount)); $('#w-resto').append(...l);
}
function disegnaFondo() {
  const f = $('#w-fondo'), menu = $('#w-altri'); if (!f) return;
  inFondo.disconnect();
  const altro = (testo) => el('button', { class: 'altro', 'data-f': 'altre web', onclick: altreWeb }, testo), trovati = $('#w-voci').childElementCount, resto = $('#w-resto').childElementCount;
  menu.hidden = !resto && !(web.pagina && web.altri);
  menu.querySelector('summary b').textContent = !resto ? 'Cerca ancora' : web.altri ? `Altri ${resto} e oltre` : resto === 1 ? 'Un altro' : `Altri ${resto}`;
  if (menu.hidden) menu.after(f); else menu.append(f); // a menu chiuso non si carica niente
  f.replaceChildren(...(web.stato === 'cerca' ? [el('p', { class: 'cerco' }, astro(), astro(), astro(), web.pagina ? 'Cerco altri titoli' : 'Cerco nel catalogo')]
    : web.stato === 'guasto' ? [el('p', { class: 'tenue' }, `${web.errore} Il titolo si può aggiungere lo stesso.`), altro('Riprova')]
      : web.altri ? [altro('Mostra altri')] : [el('p', { class: 'tenue' }, trovati ? 'Il catalogo finisce qui.' : web.voci.length ? 'Nel catalogo c’è solo ciò che hai già.' : 'Nel catalogo non c’è.')]));
  if (web.stato === 'pronto' && web.altri && web.aperto) inFondo.observe(f.firstChild);
}

// Mentre si scrive: prima ciò che c'è già su Notion, poi il catalogo online.
function risultati(q, lista, sugg, c, voce) {
  const { tipo, fum } = nuovo, mieLista = contengono(c, q, (x) => x.o.t), altre = contengono(opere().filter((o) => o.tipo === tipo && o.fum === fum && !inLista(o)), q, (o) => o.t), [fonte, indirizzo] = FONTI[tipo === 'manga' && fum ? 'libri' : tipo];
  const lunga = (l, fa) => [el('ul', {}, l.slice(0, PRIMI).map(fa)), l.length > PRIMI && el('details', { class: 'gruppo' }, el('summary', {}, el('b', {}, l.length === PRIMI + 1 ? 'Un altro' : `Altri ${l.length - PRIMI}`)), el('ul', {}, l.slice(PRIMI).map(fa)))];
  if (mieLista.length) lista.append(blocco('casa', astro(), 'Nella tua lista', quantiTitoli(mieLista.length), ...lunga(mieLista, voce)));
  if (altre.length) lista.append(blocco('casa', astro(), 'Ce l’hai già', quantiTitoli(altre.length), ...lunga(altre, (o) => tasto(o.t, o.s === 'c' ? 'in corso' : `già ${TESTO[tipo][1]}${o.v ? `, ${quanteStelle(o.v)}` : ''}`, () => (o.s === 'c' ? vai('continua') : apriInElenco(o)), null, o.s === 'c' ? 'corso' : 'finito'))));
  sugg.append(blocco('web', sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('use', { href: '#can' })), 'Dal catalogo', el('a', { href: indirizzo, target: '_blank', rel: 'noopener' }, fonte),
    !mia(q) && el('ul', {}, tasto(`Aggiungi «${q}»`, 'così come l’hai scritto', () => usa(q), () => inListaSubito(q), 'lista', 'giallo')),
    el('ul', { id: 'w-voci' }), el('details', { class: 'gruppo', id: 'w-altri', open: web.aperto, ontoggle: (e) => { if (web.aperto !== e.target.open) { web.aperto = e.target.open; disegnaFondo(); } } }, el('summary', { 'data-f': 'altri web' }, el('b', {})), el('ul', { id: 'w-resto' })), el('div', { id: 'w-fondo', role: 'status' })));
  mettiWeb(web.voci); disegnaFondo();
}

function suggerisci() {
  const q = $('#titolo').value.trim(), { tipo, fum } = nuovo, lista = $('#n-lista'), sugg = $('#n-sugg');
  const c = consigliDi(tipo, fum), voce = (x) => tasto(x.o.t, [x.perche.startsWith('Di ') ? x.o.a : sottoTitolo(x.o), x.perche].filter(Boolean).join('. '), () => usa(x.o.t, { anno: x.o.a }));
  sugg.replaceChildren(); lista.replaceChildren();
  if (q) return risultati(q, lista, sugg, c, voce);
  lista.append(el('h2', {}, `${FARE[tipo]}: ${c.length}`));
  if (!c.length) return lista.append(el('p', { class: 'tenue' }, 'La lista è vuota. Scrivi un titolo qui sopra e tocca «Metti in lista».'));
  const ora = c.filter((x) => fresche.has(x.o.t)), resto = c.filter((x) => !fresche.has(x.o.t)), tre = resto.length > 5 ? primiTre(resto) : [], dopo = resto.filter((x) => !tre.includes(x)), g = new Map();
  if (ora.length) {
    const righe = ora.map((x) => { const li = tasto(x.o.t, 'appena aggiunto', () => usa(x.o.t, { anno: x.o.a })); li.classList.add('fresca'); li.prepend(sv('svg', { class: 'cometa', viewBox: '0 24 40 28', 'aria-hidden': 'true' }, sv('path', { class: 'testa', d: STELLA }))); return li; });
    lista.append(el('ul', {}, righe)); ora.forEach((x, i) => { if (!passate.has(x.o.t)) { passa(righe[i]); setTimeout(() => passate.add(x.o.t), 900); } });
  }
  if (!tre.length) return lista.append(el('ul', {}, dopo.map(voce)));
  dopo.forEach((x) => { const k = tipo === 'giochi' ? (x.o.s === 'p' ? 'Li hai già' : 'A breve') : x.o.g[0] || 'Senza genere'; g.set(k, [...(g.get(k) || []), x]); });
  lista.append(el('p', { class: 'dove' }, 'Comincerei da questi'), el('ul', { class: 'tre' }, tre.map(voce)),
    ...[...g].sort((a, b) => (tipo === 'giochi' ? a[0].localeCompare(b[0]) : b[1].length - a[1].length)).map(([k, l]) => el('details', { class: 'gruppo' }, el('summary', {}, astro(), el('b', {}, k), el('span', { class: 'dove' }, quantiTitoli(l.length))), el('ul', {}, l.map(voce)))));
}
$('#titolo').oninput = () => { if (nuovo.titolo) { Object.assign(nuovo, { titolo: '', codice: '', anno: null, stato: null }); disegnaNuovo(); } cercaWeb($('#titolo').value); suggerisci(); };
