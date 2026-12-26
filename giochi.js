// Lo spazio dei giochi, dentro Continua: da giocare, in corso con le note, e finiti (che stanno in Elenco).
let tappa = 'corso', scrive = null, conNote = null, mostraDopo = false; // scrive: la nota che si sta scrivendo { gioco, nota, t, k, x }; conNote: gioco della lista con le note aperte
const COLORE_NOTA = ['--film', '--manga', '--serie', '--oro'], nomeNota = (k) => k.replace(/^[^\p{L}]+/u, '');
const astro = (stile) => sv('svg', { class: 'astro', viewBox: '-10 -10 20 20', style: stile, 'aria-hidden': 'true' }, sv('path', { d: QUATTRO }));
const quanteNote = (n) => `${n} ${n === 1 ? 'nota' : 'note'}`;
const giornoLungo = (d) => new Date(d + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });

function apriNota(o, n) {
  scrive = o && { gioco: o.id, nota: n?.id, url: n?.url, t: n?.t || '', k: n?.k || '', x: n?.x || '' };
  disegnaContinua(); if (o) $('.scrivi input')?.focus();
}
function moduloNota(o) {
  const s = scrive, tieni = (k) => (e) => { s[k] = e.target.value; };
  const salva = (e) => {
    e.preventDefault(); if (!s.t.trim()) return;
    scrive = null; fatto(`${o.t}: nota salvata`, [{ azione: 'nota', riga: o.id, ...(s.nota && { nota: s.nota }), titolo: s.t, tipo: s.k, testo: s.x.trim() }]);
  };
  return el('form', { class: 'scrivi', onsubmit: salva },
    el('label', {}, 'Titolo', el('input', { value: s.t, required: true, maxlength: 200, autocomplete: 'off', oninput: tieni('t') })),
    el('label', {}, 'Tipo', el('select', { onchange: tieni('k') }, el('option', { value: '' }, 'Nessuno'), TIPI_NOTA.map((k) => el('option', { value: k, selected: k === s.k }, nomeNota(k))))),
    el('label', {}, 'Cosa ricordare', el('textarea', { rows: 3, maxlength: 2000, oninput: tieni('x') }, s.x)),
    el('div', { class: 'fila' }, el('button', { type: 'button', onclick: () => apriNota() }, 'Lascia stare'), el('button', { class: 'primo' }, 'Salva nota')),
    s.url && el('a', { class: 'su-notion', href: s.url, target: '_blank', rel: 'noopener' }, 'Apri la pagina su Notion'));
}
// Le note sono stelle legate da un filo; l'ultima, vuota, è quella da aggiungere.
function noteDi(o) {
  const mia = (n) => scrive?.gioco === o.id && scrive.nota === n?.id;
  return el('ul', { class: 'note', 'aria-label': `Note di ${o.t}` },
    o.note.map((n) => el('li', {}, astro(`fill:var(${COLORE_NOTA[TIPI_NOTA.indexOf(n.k)] || '--testo'})`), mia(n) ? moduloNota(o) : el('button', { class: 'nota', 'data-f': 'nota ' + n.id, onclick: () => apriNota(o, n) }, el('b', {}, n.t), n.k && el('span', { class: 'dove' }, nomeNota(n.k)), n.x && el('span', { class: 'testo' }, n.x)))),
    el('li', { class: 'vuota' }, astro(), mia() ? moduloNota(o) : el('button', { class: 'nota', 'data-f': 'nuova ' + o.id, onclick: () => apriNota(o) }, 'Aggiungi una nota')));
}

function cartaGioco(o) {
  const torna = o.v || o.gia;
  return el('article', { class: 'voce gioco', style: '--c:var(--giochi)' },
    el('div', { class: 'riga' }, figura('giochi', accese(o), 96, o.id + ' ', o.t), el('div', { class: 'lato' }, el('h3', {}, o.t), el('span', { class: 'dove' }, [o.p, o.inizio && `dal ${giornoLungo(o.inizio)}`].filter(Boolean).join(', ') || 'In corso'), diNuovo(o))),
    noteDi(o),
    chiude === o.id ? finale(o) : scrive?.gioco !== o.id && el('div', { class: 'fila' }, // scrivendo una nota c'è un solo tasto verde
      el('button', { 'data-f': 'parte ' + o.id, onclick: () => fatto(`${o.t}: torna fra i ${torna ? 'finiti' : 'giochi da giocare'}`, [{ azione: 'parte', riga: o.id }]) }, torna ? 'Rimetti fra i finiti' : 'Rimetti in lista'),
      el('button', { class: 'primo', 'data-f': 'fai ' + o.id, 'aria-label': `${o.t}: finito`, onclick: () => apri(o, 'fine') }, 'Finito'), cestino(o, '')));
}

function rigaDaGiocare(o) {
  const su = conNote === o.id;
  return el('li', { class: 'opera', style: '--c:var(--giochi)' },
    el('button', { class: 'tocca', 'aria-expanded': String(su), 'data-f': 'note ' + o.id, onclick: () => { conNote = su ? null : o.id; disegnaContinua(); } }, mini('giochi', o.t),
      el('span', {}, el('b', {}, o.t), el('span', { class: 'dove' }, [o.p, o.pr && `priorità ${o.pr.toLowerCase()}`, o.note.length && quanteNote(o.note.length)].filter(Boolean).join(', ') || 'Da giocare'))),
    el('button', { class: 'piu', 'aria-label': `${o.t}: comincia`, onclick: () => { tappa = 'corso'; conNote = null; fatto(`${o.t}: ora è in corso`, [rimetti(o)]); } }, astro(), 'Comincia'),
    su && el('div', { class: 'dentro' }, noteDi(o), cestino(o)));
}

// Le tre tappe sono tre stelle in fila: accesa quella che si guarda.
function rotta() {
  const { breve, dopo } = daGiocare(opere()), vaiA = (t) => () => { tappa = t; conNote = null; disegnaContinua(); };
  const tasto = (nome, n, t, fa) => el('button', { ...(t && premuto(t === tappa)), 'data-f': 'tappa ' + nome, onclick: fa || vaiA(t) }, astro(), el('b', {}, nome), el('span', { class: 'dove' }, String(n)));
  return el('div', { class: 'rotta', role: 'group', 'aria-label': 'Tappe dei giochi', style: '--c:var(--giochi)' },
    tasto('Da giocare', breve.length + dopo.length, 'lista'), tasto('In corso', contaTipo((o) => o.s === 'c', 'giochi'), 'corso'),
    tasto('Finiti', contaTipo(fatta, 'giochi'), null, () => { filtro = 'giochi'; cerca = $('#cerca').value = ''; scelto = null; vai('opere'); }));
}
function spazioGiochi(inCorso) {
  if (tappa === 'corso') return [rotta(), ...(inCorso.length ? inCorso.map(cartaGioco) : [el('p', { class: 'niente' }, 'Nessun gioco in corso. Scegline uno in «Da giocare» e tocca «Comincia».')])];
  const { breve, dopo } = daGiocare(opere());
  return [rotta(), el('h2', {}, 'A breve'), breve.length ? el('ul', {}, breve.map(rigaDaGiocare)) : el('p', { class: 'dove' }, 'Nessun gioco a breve.'),
    dopo.length && el('details', { class: 'gruppo', open: mostraDopo, ontoggle: (e) => { mostraDopo = e.target.open; } }, el('summary', {}, astro(), el('b', {}, 'Li ho, ma non a breve'), el('span', { class: 'dove' }, `${dopo.length}`)), el('ul', {}, dopo.map(rigaDaGiocare)))].filter(Boolean);
}
