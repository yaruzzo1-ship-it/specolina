// Avvio, navigazione, «Annulla» e impostazioni.
const VERSIONE = 'v5';
const DISEGNA = { nuovo: () => disegnaNuovo(), continua: disegnaContinua, opere: disegnaElenco, grafici: disegnaGrafici, impostazioni: disegnaImpostazioni };
let schermo = 'continua';

function vai(s) {
  schermo = s;
  document.querySelectorAll('nav button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.s === s)));
  document.querySelectorAll('.schermo').forEach((x) => x.classList.toggle('attivo', x.id === s));
  if (s === 'continua') { posto = []; aperta = chiude = solo = conNote = null; tappa = 'corso'; } // rientrando si vede tutto, e le righe toccate da poco salgono in cima
  guarda(s); DISEGNA[s](); scrollTo(0, 0);
}

// dallaRete: dati appena arrivati. Non si tocca ciò che Yari sta scrivendo.
function ridisegna(dallaRete) {
  disegnaCielo();
  if (dallaRete && ((schermo === 'continua' && (aperta || chiude || $('.scrivi'))) || (schermo === 'nuovo' && (nuovo.titolo || $('#n-resto').childElementCount)) || schermo === 'impostazioni')) return;
  DISEGNA[schermo]();
}

// Un gesto: si vede subito, per 5 secondi si può annullare, poi parte. stella: accende il titolo nel cielo.
let tempo, mostrato = null; // mostrato: il gesto che l'avviso propone di annullare
function avvisa(testo, annullabile, durata = ATTESA) {
  mostrato = annullabile ? storia.at(-1).ids[0] : null;
  $('#detto span').textContent = testo; $('#detto button').hidden = !annullabile; $('#detto').hidden = false; $('#ultimo').hidden = true; ghiaccio($('#detto'), scheggia);
  clearTimeout(tempo); tempo = setTimeout(zitto, durata);
}
function zitto() { clearTimeout(tempo); $('#detto').hidden = true; mostraUltimo(); }
function mostraUltimo() { $('#ultimo').hidden = !storia.length || !$('#detto').hidden; ghiaccio($('#ultimo'), scheggia); }
function fatto(testo, ops, stella) {
  segna(testo, ops); avvisa(testo, true);
  const op = ops.at(-1), id = op.riga || op.id;
  disegnaCielo(stella && (opere().find((o) => o.id === id) || opere().find((o) => o.t === op.titolo))?.id);
  DISEGNA[schermo]();
}
$('#detto button').onclick = () => { if (!mostrato || !storia.at(-1)?.ids.includes(mostrato)) return zitto(); const g = annullaUltimo(); aperta = chiude = scelto = null; if (schermo === 'nuovo') riparti(); ridisegna(); avvisa(`Annullato. ${g.testo}`); };
// «Annulla ultimo» resta anche dopo i 5 secondi: prima dice che cosa sta per annullare.
$('#ultimo').onclick = () => { if (!storia.length) return zitto(); avvisa(storia.at(-1).testo, true, 12000); $('#detto button').focus(); };

// Il cestino: un buco nero che chiede conferma e poi inghiotte il titolo.
const cestino = (o, testo = 'Butta via') => el('button', { type: 'button', class: 'cestino', 'data-f': 'cestino ' + o.id, 'aria-label': `${o.t}: togli per sempre`, onclick: () => chiediButta(o) }, sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('use', { href: '#bin' })), testo);
function chiediButta(o) {
  const n = o.tipo === 'giochi' ? o.note.length : 0, b = $('#buco');
  $('#b-titolo').textContent = `Butti via «${o.t}»?`;
  $('#b-testo').textContent = `Sparisce da Specolina e va nel cestino di Notion.${n ? ` ${n === 1 ? 'La sua nota resta' : `Le sue ${n} note restano`} su Notion.` : ''} Se ci ripensi, tocca «Annulla ultimo».`;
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
}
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
