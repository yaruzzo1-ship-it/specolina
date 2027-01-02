// ▶ Continua: le cose in corso, col bottone che dice cosa si sta per segnare.
let aperta = null, chiude = null, solo = null, posto = []; // solo: il tipo scelto in alto, null = tutto; aperta: id con la scheda aperta; chiude: id di cui si chiede voto e data; posto: ordine a schermo

const apri = (o, come) => {
  aperta = come === 'scheda' ? o.id : null; chiude = come === 'fine' ? o.id : null;
  if (chiude) { const { N, a } = accese(o); ultimo.set('fine ' + o.id, { N: N || angoli(o.tipo, o.t), a, piena: false }); }
  disegnaContinua();
};

// A che punto sono: il numero e la cometa, poi quanto manca. Senza un numero resta la frase.
const segno = ({ nome, n, di, quota, sotto }) => [
  n && el('span', { class: 'segno' }, `${nome} `, el('strong', {}, String(n)), di && ` di ${di}`),
  quota && el('span', { class: 'quota', 'aria-hidden': 'true' }, el('i', { style: `width:${quota * 100}%` })),
  sotto && el('span', { class: 'dove' }, sotto)];

function tastoFai(o) {
  const { testo, op, apre } = bottone(o), vuoto = !!apre && !(allaFine(o) || testo.startsWith('Sono'));
  return el('button', { class: 'fai' + (vuoto ? ' vuoto' : ''), 'data-f': 'fai ' + o.id, 'aria-label': `${o.t}: ${testo}`, onclick: () => (op ? fatto(`${o.t}: ${testo[0].toLowerCase()}${testo.slice(1)}`, [op]) : apri(o, apre)) }, testo);
}

// I campi del punto raggiunto: stagione, numero, unità, totale. `leggi()` restituisce { st, a, u, tot }.
function campiPunto(o) {
  const num = (v, min) => el('input', { type: 'number', inputmode: 'numeric', min, max: 99999, step: 1, value: v ?? '' }), unita = CONTA[o.tipo], conStagione = unita[0] === 'episodi';
  const st = conStagione && num(o.st, 1), a = num(o.n, 0), tot = num(o.tot, 1), nome = document.createTextNode('');
  const u = unita.length > 1 && el('select', { onchange: () => { nome.data = `Sono a ${PAROLE[u.value][0]}`; tot.value = u.value === o.u ? o.tot ?? '' : ''; } }, unita.map((x) => el('option', { selected: x === (o.u || unita[0]) }, x)));
  const trovati = conStagione && uscite(o).length > 0 && el('p', { class: 'trovati', role: 'status' });
  const attenzione = trovati && sv('svg', { class: 'attenzione', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'M12 3.8L21.2 20H2.8zM12 10v4.4' }), sv('circle', { class: 'p', cx: 12, cy: 17.2, r: 1.3 })); // il numero lo sa il catalogo: è scritto sotto
  const cerca = () => { const t = episodiTrovati(o, +st.value); trovati.hidden = !t; attenzione.toggleAttribute('hidden', !t); trovati.replaceChildren(astro(), t); };
  if (st) st.oninput = () => { tot.value = (+st.value || null) === o.st ? o.tot ?? '' : uscite(o)[st.value - 1] ?? ''; if (trovati) cerca(); };
  if (trovati) cerca();
  a.required = true; nome.data = `Sono a ${PAROLE[o.u || unita[0]][0]}`;
  const intero = (i) => (i.value === '' ? null : Math.max(0, Math.floor(+i.value)));
  return { nodi: [u && el('label', {}, 'Conto in', u), st && el('label', {}, 'Stagione', st), el('label', {}, nome, a), el('label', {}, 'Di quanti', attenzione, tot), trovati],
    leggi: () => ({ st: st ? intero(st) || null : null, a: intero(a) ?? 0, u: u ? u.value : unita[0], tot: intero(tot) || null }) };
}

function scheda(o) {
  const c = conPunto(o) && campiPunto(o), torna = o.v || o.gia;
  return el('form', { class: 'pannello', onsubmit: (e) => { e.preventDefault(); const p = c.leggi(); if (p.tot === o.tot && p.st === o.st && p.u === o.u) p.tot = null; aperta = null; fatto(`${o.t}: salvato`, [{ azione: 'punto', riga: o.id, avanti: false, ...p }]); } },
    c && el('div', { class: 'campi' }, c.nodi), c && el('button', { class: 'primo' }, 'Salva'),
    el('div', { class: 'fila' }, el('button', { type: 'button', onclick: () => apri(o, 'fine') }, 'Finito'),
      el('button', { type: 'button', onclick: () => { aperta = null; fatto(`${o.t}: ${torna ? 'torna fra i finiti' : 'messo da parte, tengo il segno'}`, [{ azione: 'parte', riga: o.id }]); } }, 'Metti da parte')));
}

// «oggi», «altra data» o «non ricordo»: riempie m.giorno e m.data. Con `scelto` ogni scelta vale subito, e «altra data» apre il calendario.
function sceltaData(m, scelto) {
  const quando = el('div', { class: 'fila', role: 'group', 'aria-label': 'Quando' });
  const data = el('input', { type: 'date', 'aria-label': 'Data', max: giornoLocale(new Date()), value: m.data || '', onchange: () => { m.data = data.value; scelto?.(); } });
  const agg = () => { [...quando.children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === m.giorno))); data.hidden = m.giorno !== 'altra data'; };
  quando.append(...['oggi', 'altra data', 'non ricordo'].map((g) => el('button', { type: 'button', onclick: () => {
    m.giorno = g; agg();
    if (scelto && g === 'altra data') try { data.showPicker(); } catch {} // se il telefono non lo permette resta il campo da toccare
    else scelto?.();
  } }, g)));
  agg();
  return [quando, data];
}

// Stelline e data. `m` è il modulo che si riempie: { voto, giorno, data }.
function votoEData(m) {
  const vota = el('div', { class: 'vota', role: 'group', 'aria-label': 'Voto' });
  const agg = () => [...vota.children].forEach((b, i) => { b.replaceChildren(stellina(i < m.voto)); b.setAttribute('aria-pressed', String(i + 1 === m.voto)); });
  vota.append(...[1, 2, 3, 4, 5].map((i) => el('button', { type: 'button', 'aria-label': quanteStelle(i), onclick: () => { m.voto = m.voto === i ? 0 : i; agg(); } })));
  agg();
  return [vota, ...sceltaData(m)];
}

// La scelta della console, o del formato: riempie m[k].
const scegliVoce = (m, k, voci, nessuna) => el('select', { onchange: (e) => { m[k] = e.target.value; } }, el('option', { value: '' }, nessuna), voci.map((x) => el('option', { value: x, selected: x === m[k] }, x.replace(/^[^\p{L}]+/u, ''))));

function finale(o) {
  const m = { voto: o.v, giorno: 'oggi', data: '', piattaforma: '' }, N = accese(o).N || angoli(o.tipo, o.t), sbaglio = el('p', { class: 'sbaglio', role: 'alert' });
  const salva = () => {
    try { const op = opFinito(o, m, giornoLocale(new Date())); chiude = null; fatto(`${o.t}: finito, ${quanteStelle(m.voto)}. È in Elenco`, [op], true); } catch (e) { sbaglio.textContent = e.message; }
  };
  return el('div', { class: 'pannello' }, figura(o.tipo, { N, a: N, piena: true }, 190, 'fine ' + o.id, o.t), el('p', { class: 'serif' }, 'Costellazione completa. Quante stelle?'), votoEData(m), senzaConsole(o) && el('label', { class: 'passo' }, el('b', {}, 'Su cosa l’hai giocato?'), scegliVoce(m, 'piattaforma', PIATTAFORME, 'Scegli')), sbaglio,
    el('div', { class: 'fila' }, el('button', { onclick: () => apri(o) }, 'Non ancora'), el('button', { class: 'primo', style: 'background:var(--c)', onclick: salva }, 'Salva')));
}

function disegnaContinua() { conFuoco(() => {
  const mie = ordina(opere().filter((o) => o.s === 'c'), posto); posto = mie.map((o) => o.id);
  const riga = (o) => o.tipo === 'giochi' ? cartaGioco(o) : el('article', { class: 'voce', style: `--c:var(--${o.tipo})` },
    el('div', { class: 'riga' }, el('div', { class: 'cielo' }, figura(o.tipo, accese(o), 96, `${o.id} ${o.st || ''}`, o.t), filaStagioni(o)), el('div', { class: 'lato' },
      el('button', { class: 'apri', 'data-f': 'apri ' + o.id, 'aria-expanded': String(aperta === o.id), onclick: () => apri(o, aperta === o.id ? '' : 'scheda') }, el('b', {}, o.t), segno(dove(o)), frasiStagioni(o), diNuovo(o)), el('div', { class: 'passi' }, tastoFai(o), cestino(o, '')))),
    aperta === o.id && scheda(o), chiude === o.id && finale(o));
  const mostra = (k) => { solo = k === solo ? null : k; tappa = 'corso'; disegnaContinua(); };
  $('#c-tipi').replaceChildren(...scelta(solo, (k) => `${mie.filter((o) => o.tipo === k).length} in corso`, mostra));
  const viste = mie.filter((o) => !solo || o.tipo === solo);
  $('#in-corso').replaceChildren(...(solo === 'giochi' ? spazioGiochi(viste) : [...['Guardo', 'Leggo', 'Gioco'].flatMap((g) => { const l = viste.filter((o) => GRUPPO[o.tipo] === g); return l.length ? [el('h2', {}, g), ...l.map(riga)] : []; }),
    ...(viste.length ? [] : [el('p', { class: 'niente' }, mie.length ? `Niente in corso in ${NOME[solo]}.` : config().url ? 'Niente in corso. Comincia qualcosa dalla lista, oppure segnalo in Nuovo.' : 'Per cominciare, collega Notion dalle impostazioni in alto a destra.')])]));
  const k = solo; $('#comincia').textContent = k === 'giochi' ? 'Aggiungi un gioco alla lista' : k ? `Scegli dalla lista: ${contaTipo(inLista, k)}` : 'Comincia qualcosa dalla lista'; $('#comincia').onclick = () => { vai('nuovo'); if (k) scegliTipo(k); };
}); }
