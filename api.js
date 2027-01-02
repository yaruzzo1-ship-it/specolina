// Collegamento con lo script Google, copia sul telefono e coda delle azioni.
const carica = (nome, se) => { try { return JSON.parse(localStorage.getItem('specolina-' + nome)) ?? se; } catch { return se; } };
const conserva = (nome, valore) => { try { localStorage.setItem('specolina-' + nome, JSON.stringify(valore)); } catch { mostraErrore('Il telefono non ha più spazio: le modifiche di adesso si perdono chiudendo l’app.', true); } };
const inDemo = new URLSearchParams(location.search).has('demo'); // dati inventati, in memoria: non toccano né Notion né la copia vera
const config = () => (inDemo ? { url: 'demo', chiave: 'x' } : carica('config', {}));

let stato = inDemo ? statoDemo() : carica('stato', { opere: [], mesi: {}, dubbi: [], giro: {} });
const coda = new Coda(inDemo ? [] : carica('coda', []));
const salvaCoda = () => { if (!inDemo) conserva('coda', coda); };
const salvaStato = () => { if (!inDemo) conserva('stato', stato); };
let storia = inDemo ? [] : carica('storia', []); // gli ultimi gesti, per «Annulla ultimo»: { testo, ids, prima, giorno }
const salvaStoria = () => { if (!inDemo) conserva('storia', storia); };
const righeNuove = {}; // id Notion dei titoli e delle note appena aggiunti, per chi ha ancora in mano l'id provvisorio

// Ciò che si vede: la copia di Notion più le azioni non ancora arrivate.
let viste = null;
const opere = () => (viste ??= applica(stato.opere, coda.tutte()));

let fisso = false; // un messaggio fisso resta finché non lo si chiude
function mostraErrore(testo, resta = false) {
  if (!testo && fisso) return;
  fisso = resta && !!testo;
  $('#errore span').textContent = testo;
  $('#errore').hidden = !testo;
}
function mostraCoda(ferma) {
  const n = coda.tutte().length;
  $('#coda').hidden = !ferma || !n;
  $('#coda').textContent = `${n} ${n === 1 ? 'cosa' : 'cose'} da inviare. Partono appena torna il collegamento.`;
}

async function api(azione, corpo = {}, uscendo = false) {
  if (inDemo) return rispostaDemo(azione, corpo);
  const { url, chiave } = config();
  const r = await fetch(url, { method: 'POST', body: JSON.stringify({ chiave, azione, ...corpo }), keepalive: uscendo, signal: AbortSignal.timeout(30000) }); // niente intestazioni: Apps Script non fa il preflight
  return r.json();
}
const spiega = (r) => (r.errore === 'chiave' ? 'Chiave errata: controlla le impostazioni.' : / non risponde/.test(r.errore) ? `${String(r.errore).slice(0, 160)}.` : `Lo script segnala un errore: ${String(r.errore).slice(0, 160)}.`);

function accoda(ops) {
  const giorno = giornoLocale(new Date());
  ops = ops.map((op) => ({ ...op, ...(op.riga && { riga: righeNuove[op.riga] || op.riga }), ...(op.nota && { nota: righeNuove[op.nota] || op.nota }), id: op.id || crypto.randomUUID(), giorno }));
  ops.forEach((op) => coda.aggiungi(op, Date.now()));
  viste = null; salvaCoda();
  setTimeout(sincronizza, ATTESA + 100);
  return ops.map((op) => op.id);
}
function segna(testo, ops) {
  const era = opere(), ids = accoda(ops);
  storia = [...storia, { testo, ids, prima: cambiate(era, opere()), giorno: giornoLocale(new Date()) }].slice(-10); salvaStoria();
}
// Ciò che non è ancora partito si toglie dalla coda; il resto lo rimette a posto lo script.
function annullaUltimo() {
  const g = storia.pop(); if (!g) return null;
  salvaStoria();
  const tolte = coda.togli(g.ids), quali = g.ids.filter((id) => !tolte.includes(id)).reverse();
  viste = null; salvaCoda();
  if (quali.length) accoda([{ azione: 'annulla', quali, prima: g.prima, titolo: g.testo }]);
  return g;
}

// Manda un gruppo di azioni. Restituisce true se qualcosa è partito, null se la coda deve aspettare.
async function invia(uscendo) {
  const ops = (uscendo ? coda.tutte() : coda.pronte(Date.now())).slice(0, 20);
  if (!ops.length) return false;
  coda.partono(ops); salvaCoda();
  const r = await api('scrivi', { operazioni: ops }, uscendo);
  if (!r.ok) { mostraErrore(spiega(r)); return null; }
  const nuove = r.righe || {}, salvate = ops.filter((op) => r.salvate.includes(op.id)), titoli = Object.fromEntries(opere().map((o) => [o.id, o.t]));
  Object.assign(righeNuove, nuove);
  const no = r.scartate.map((s) => s.id);
  storia = storia.map((g) => ({ ...g, ids: g.ids.filter((id) => !no.includes(id)), prima: rinomina(g.prima, nuove) })).filter((g) => g.ids.length); salvaStoria();
  // Finché non si rilegge Notion, le azioni salvate restano applicate alla copia: niente numeri che tornano indietro.
  stato.opere = applica(stato.opere, salvate).map((o) => ({ ...o, id: nuove[o.id] || o.id, note: (o.note || []).map((n) => ({ ...n, id: nuove[n.id] || n.id })) }));
  coda.inviate([...r.salvate, ...r.scartate.map((s) => s.id)], nuove);
  stato.dubbi = (stato.dubbi || []).filter((d) => !salvate.some((op) => op.azione === 'conferma' && op.riga === d.riga));
  viste = null; salvaCoda(); salvaStato(); disegnaUltimi();
  if (r.scartate.length) mostraErrore(r.scartate.map((s) => { const op = ops.find((x) => x.id === s.id); return `${op.azione === 'annulla' ? 'Non annullato' : 'Non salvato'}: «${op.titolo || titoli[op.riga] || 'titolo sconosciuto'}», ${s.errore}.`; }).join(' '), true);
  const rifiutato = ops.find((op) => op.azione === 'nuovo' && no.includes(op.id)); if (rifiutato) riscrivi(rifiutato);
  if (r.errore) { mostraErrore(spiega(r)); return null; }
  return r.salvate.length + r.scartate.length > 0 || null;
}

async function aggiorna() {
  const r = await api('stato');
  if (!r.ok) return mostraErrore(spiega(r));
  stato = { opere: r.opere, mesi: r.mesi, dubbi: r.dubbi, giro: r.giro, letto: Date.now() };
  viste = null; salvaStato(); mostraErrore('');
  ridisegna(true);
}

// Una cosa per volta: prima si svuota la coda, poi si rilegge. Così una lettura vecchia non copre un tocco appena salvato.
let lavora = false, rileggi = false;
async function sincronizza(leggi = false, uscendo = false) {
  rileggi ||= leggi === true;
  if (lavora || !config().url) return;
  lavora = true;
  let ferma = false;
  try {
    for (;;) {
      const fatto = await invia(uscendo);
      if (fatto) { rileggi = true; continue; }
      if (fatto === null) { ferma = true; break; }
      if (!rileggi || uscendo) break;
      rileggi = false;
      await aggiorna();
    }
  } catch { // senza rete, o lo script non risponde: la coda resta
    ferma = true;
    if (!coda.tutte().length) mostraErrore('Senza collegamento: vedi l’ultima copia.');
  } finally {
    lavora = false;
    mostraCoda(ferma);
  }
}
