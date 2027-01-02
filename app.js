// Avvio, navigazione, «Annulla» e impostazioni.
const VERSIONE = 'v12';
const DISEGNA = { nuovo: () => disegnaNuovo(), continua: disegnaContinua, opere: disegnaElenco, grafici: disegnaGrafici, impostazioni: disegnaImpostazioni };
let schermo = 'continua';

function vai(s) {
  schermo = s;
  document.querySelectorAll('nav button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.s === s)));
  document.querySelectorAll('.schermo').forEach((x) => x.classList.toggle('attivo', x.id === s));
  if (s === 'continua') { posto = []; aperta = chiude = solo = conNote = null; tappa = 'corso'; } // rientrando si vede tutto, e le righe toccate da poco salgono in cima
  guarda(s); DISEGNA[s](); disegnaUltimi(); scrollTo(0, 0);
}

// dallaRete: dati appena arrivati. Non si tocca ciò che si sta scrivendo.
function ridisegna(dallaRete) {
  disegnaCielo(); disegnaUltimi();
  if (dallaRete && ((schermo === 'continua' && (aperta || chiude || $('.scrivi'))) || (schermo === 'nuovo' && (nuovo.titolo || $('#n-resto').childElementCount)) || (schermo === 'opere' && $('.cambia-data')) || schermo === 'impostazioni')) return;
  DISEGNA[schermo]();
}

// Un gesto: si vede subito, per 5 secondi si può annullare, poi parte. stella: accende il titolo nel cielo.
let tempo, mostrato = null; // mostrato: il gesto che l'avviso propone di annullare
function avvisa(testo, annullabile) {
  mostrato = annullabile ? storia.at(-1).ids[0] : null;
  $('#detto span').textContent = testo; $('#detto button').hidden = !annullabile; $('#detto').hidden = false; passa($('#detto'));
  clearTimeout(tempo); tempo = setTimeout(zitto, ATTESA);
}
// Una cometa attraversa il riquadro da destra e si lascia dietro la scritta, che rimane. Il riquadro ha dentro la cometa (svg) e poi il resto.
function passa(c) {
  if (calmo) return;
  const come = { duration: 900, easing: 'cubic-bezier(.25,.7,.3,1)' };
  c.firstElementChild.animate([{ transform: `translateX(${c.offsetWidth}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none' }], come);
  c.lastElementChild.animate([{ clipPath: 'inset(-4px -4px -4px 100%)' }, { clipPath: 'inset(-4px)' }], come);
}
function zitto() { clearTimeout(tempo); $('#detto').hidden = true; }
// In fondo a Nuovo, Continua ed Elenco: gli ultimi dieci gesti, e «Annulla ultimo» per tornare indietro anche dopo i 5 secondi.
function disegnaUltimi() { conFuoco(() => {
  const u = $('#ultimi'), dove = $('#' + schermo); u.hidden = !storia.length || !['nuovo', 'continua', 'opere'].includes(schermo);
  if (u.hidden) return;
  if (u.parentElement !== dove) dove.append(u);
  if (!u.querySelector('.polvere')) u.prepend(polvere());
  u.querySelector('ul').replaceChildren(...ultimiInseriti(storia, coda.tutte().map((op) => op.id), giornoLocale(new Date())).map((x, i) => {
    const o = opere().find((y) => y.id === x.riga), dentro = [el('span', {}, el('b', {}, x.titolo), el('span', { class: 'dove' }, x.cosa + (x.attesa ? ' · in attesa' : ''))), el('span', { class: 'dove' }, x.quando)];
    return el('li', { class: x.attesa ? 'attesa' : '', style: o ? `--c:var(--${o.tipo})` : '' }, astro(), o ? el('button', { class: 'tocca', 'data-f': `ultimo ${i}`, onclick: () => vaiA(o) }, ...dentro) : el('div', { class: 'tocca' }, ...dentro)); // buttato via: non c'è più niente da aprire
  }));
}); }
function vaiA(o) {
  if (o.s === 'c') { vai('continua'); apri(o, 'scheda'); [...document.querySelectorAll('#in-corso [data-f]')].find((b) => b.dataset.f.includes(o.id))?.scrollIntoView({ block: 'center' }); }
  else if (fatta(o)) apriInElenco(o);
  else { vai('nuovo'); scegliTipo(o.tipo, '', o.fum); usa(o.t, { anno: o.a }); }
}
function fatto(testo, ops, stella, salvato) { // salvato: cosa fare appena l'azione è in coda, prima di ridisegnare
  segna(testo, ops); salvato?.(); avvisa(testo, true);
  const op = ops.at(-1), id = op.riga || op.id;
  disegnaCielo(stella && (opere().find((o) => o.id === id) || opere().find((o) => o.t === op.titolo))?.id);
  DISEGNA[schermo](); disegnaUltimi();
}
function tornaIndietro() { const g = annullaUltimo(); aperta = chiude = scelto = null; if (schermo === 'nuovo') riparti(); ridisegna(); avvisa(`Annullato. ${g.testo}`); }
$('#detto button').onclick = () => (mostrato && storia.at(-1)?.ids.includes(mostrato) ? tornaIndietro() : zitto());
// Dopo i 5 secondi si chiede conferma, dicendo che cosa si annulla. Mentre si legge la domanda l'ultimo gesto può cambiare: si annulla solo quello mostrato.
$('#indietro').onclick = () => {
  const [x] = ultimiInseriti(storia, [], giornoLocale(new Date())), quale = storia.at(-1).ids[0];
  $('#t-titolo').textContent = `Annulli «${x.titolo}»?`; $('#t-testo').textContent = `${x.cosa}${x.quando && `, ${x.quando}`}. Torna com’era prima, anche su Notion.`;
  $('#t-si').onclick = () => { $('#torna').close(); if (storia.at(-1)?.ids.includes(quale)) tornaIndietro(); };
  $('#torna').showModal();
};
$('#t-no').onclick = () => $('#torna').close();

// Il cestino: un buco nero che chiede conferma e poi inghiotte il titolo.
const cestino = (o, testo = 'Butta via') => el('button', { type: 'button', class: 'cestino', 'data-f': 'cestino ' + o.id, 'aria-label': `${o.t}: togli per sempre`, onclick: () => chiediButta(o) }, sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('use', { href: '#bin' })), testo);
function chiediButta(o) {
  const n = o.tipo === 'giochi' ? o.note.length : 0, b = $('#buco');
  $('#b-titolo').textContent = `Butti via «${o.t}»?`;
  $('#b-testo').textContent = `Sparisce da Specolina e va nel cestino di Notion.${n ? ` ${n === 1 ? 'La sua nota resta' : `Le sue ${n} note restano`} su Notion.` : ''} Se ci ripensi, tocca «Annulla ultimo» in fondo alla pagina.`;
  const s = mini(o.tipo, o.t, fatta(o) ? 'finito' : 'corso'); $('#b-figura').replaceChildren(s);
  $('#b-si').onclick = async () => {
    if ($('#b-si').disabled) return;
    $('#b-si').disabled = true;
    if (!calmo) s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(52px) rotate(500deg) scale(.02)', opacity: .4 }], { duration: 650, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
    if (!calmo) await new Promise((ok) => setTimeout(ok, 650)); // a tempo: con la pagina in secondo piano l'animazione non finisce mai
    $('#b-si').disabled = false;
    if (!b.open) return; // «Tienilo» toccato mentre cadeva
    b.close();
    aperta = chiude = scelto = conNote = null; if (scrive?.gioco === o.id) scrive = null; if (schermo === 'nuovo') riparti();
    fatto(`${o.t}: buttato via`, [{ azione: 'cestino', riga: o.id }]);
  };
  b.showModal(); ghiaccio(b, orizzonte(104), 0);
}
$('#b-no').onclick = () => $('#buco').close();
$('#errore button').onclick = () => { fisso = false; mostraErrore(''); };

function disegnaImpostazioni() {
  const { url = '', chiave = '' } = config(), g = stato.giro || {}, quando = (x) => (x ? new Date(x).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'mai');
  if (!inDemo) { $('#i-url').value = url; $('#i-chiave').value = chiave; }
  $('#i-modulo').hidden = inDemo; $('#i-demo').replaceChildren(el('a', { href: inDemo ? './' : '?demo' }, inDemo ? 'Esci dalla prova con dati inventati' : 'Prova l’app con dati inventati'));
  $('#i-dati').replaceChildren(...[['Titoli', String(opere().length)], ['Ultima lettura di Notion', quando(stato.letto)], ['Da inviare', String(coda.tutte().length)], ['Completamento automatico', g.attivo ? `attivo, ultimo giro ${quando(g.ultimo)}` : 'spento'], ['Versione', VERSIONE]].flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
  conFuoco(disegnaGiro);
}
// Il completamento si prova prima di accenderlo: si vede riga per riga cosa scriverebbe.
let provate = null, poi = 0, quante = 0, avviso = '', attende = false;
function disegnaGiro() {
  const acceso = stato.giro?.attivo, riga = (x) => el('li', { style: `--c:var(--${x.tipo})` }, el('b', {}, x.titolo),
    el('span', { class: 'dove' }, x.errore ? `Non riesco a cercarlo: ${x.errore}.` : x.trovato ? `È ${x.trovato}.` : x.dubbi.length ? `Te lo chiederei: ${x.dubbi.map((d) => `${d.titolo}${d.anno ? ` (${d.anno})` : ''}`).join(', ')}.` : 'Non trovato.'),
    x.campi.map(([k, v]) => el('span', { class: 'campo' }, `${k}: `, el('b', {}, v))));
  $('#i-giro').replaceChildren(...(!config().url ? [] : [el('h2', {}, 'Completamento automatico'),
    el('p', { class: 'tenue' }, acceso ? 'Ogni ora riempie su Notion i campi vuoti: anno, autore o regista, genere ed episodi. Ciò che è già scritto non lo tocca.' : 'Una volta attivo, ogni ora riempie su Notion i campi vuoti: anno, autore o regista, genere ed episodi. Ciò che è già scritto non lo tocca. Prima guarda cosa scriverebbe: la prova non cambia niente.'),
    provate && el('ul', { class: 'provate' }, provate.map(riga)),
    el('p', { class: 'tenue', role: 'status' }, avviso || (provate && !provate.length ? 'Non c’è niente da completare.' : provate ? `${provate.length} di ${quante}.` : '')),
    el('div', { class: 'passi' }, poi !== null && el('button', { class: 'altro', 'data-f': 'prova', disabled: attende, onclick: provaIlGiro }, provate ? 'Mostra altri' : 'Prova il completamento'),
      !acceso && provate && el('button', { class: 'primo', 'data-f': 'attiva', disabled: attende, onclick: accendi }, 'Attiva'))].filter(Boolean)));
}
async function chiediGiro(testo, azione, corpo, bene) {
  if (attende) return;
  attende = true; avviso = testo; disegnaGiro();
  try {
    const r = await api(azione, corpo);
    if (r.ok) { avviso = ''; bene(r); } else avviso = /azione sconosciuta/.test(r.errore) ? 'Lo script su Google è quello vecchio: incolla quello nuovo e pubblica una nuova versione.' : spiega(r);
  } catch { avviso = 'Lo script non ha risposto. Riprova.'; }
  attende = false; disegnaImpostazioni();
}
const provaIlGiro = () => chiediGiro('Cerco nei cataloghi, ci vuole mezzo minuto…', 'prova', { da: poi || 0 }, (r) => { provate = [...(provate || []), ...r.righe]; poi = r.poi; quante = r.totale; });
const accendi = () => chiediGiro('Attivo…', 'attiva', {}, () => { stato.giro = { ...stato.giro, attivo: true }; salvaStato(); });
$('#i-modulo').onsubmit = async (e) => {
  e.preventDefault();
  const url = $('#i-url').value.trim(), chiave = $('#i-chiave').value.trim(), esito = $('#i-esito');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) { esito.textContent = 'L’indirizzo deve cominciare con https://script.google.com/macros/s/ e finire con /exec.'; return; }
  conserva('config', { url, chiave }); esito.textContent = 'Provo il collegamento…'; const prima = stato.letto;
  await sincronizza(true);
  esito.textContent = stato.letto !== prima ? `Collegata: ${opere().length} titoli letti da Notion.` : 'Non funziona: controlla indirizzo e chiave, poi riprova.';
  disegnaImpostazioni();
};
$('#apri-impostazioni').onclick = () => vai('impostazioni');
document.querySelectorAll('nav button').forEach((b) => { b.onclick = () => vai(b.dataset.s); });

// Uscendo parte tutto subito, quindi non si annulla più; rientrando si rilegge Notion.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (coda.tutte().length) sincronizza(false, true); } else sincronizza(true);
});
addEventListener('online', () => sincronizza(true));
if ('serviceWorker' in navigator && !inDemo) navigator.serviceWorker.register('sw.js').catch(() => {}); // senza, l'app funziona lo stesso ma non offline

zitto(); disegnaCielo(); vai(config().url ? 'continua' : 'impostazioni'); sincronizza(true);
