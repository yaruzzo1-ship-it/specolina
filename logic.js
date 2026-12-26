// Le regole dell'app, senza schermo e senza rete: si provano con node --test.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./effetti.js'), require('./saghe.js'));

// Le stesse liste dello script: Notion crea da sé le opzioni sconosciute, quindi non se ne inventano.
const PIATTAFORME = ['Steam (PC)', 'Nintendo Switch', 'Nintendo Switch 2', 'Nintendo Wii', 'Nintendo Wii U', 'Nintendo GameCube', 'Nintendo DS', 'Nintendo 3DS', 'Game Boy', 'PlayStation', 'Xbox', 'Mobile', 'Altro'];
const FORMATI = ['☁️ Digitale', '💿 Fisico', '🎟️ Abbonamento', '🤝 Prestato'];
const TIPI_NOTA = ['🗡️ Run o build', '🏆 Sfida o streak', '🎯 Da fare', '💡 Degno di nota']; // di «Note di gioco»
const NOME = { film: 'Film', serie: 'Serie', anime: 'Anime', manga: 'Manga', libri: 'Libri', giochi: 'Videogiochi' };
const CONTA = { serie: ['episodi'], anime: ['episodi'], manga: ['volumi', 'capitoli'], libri: ['pagine', 'capitoli'] };
const PAROLE = { episodi: ['episodio', 'Visto'], volumi: ['volume', 'Letto'], capitoli: ['capitolo', 'Letto'], pagine: ['pagina', 'Letto'] };
const GRUPPO = { film: 'Guardo', serie: 'Guardo', anime: 'Guardo', manga: 'Leggo', libri: 'Leggo', giochi: 'Gioco' };

const giornoLocale = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const quanteStelle = (n) => (n ? `${n} ${n === 1 ? 'stella' : 'stelle'}` : 'senza voto');
const quantiTitoli = (n) => `${n} ${n === 1 ? 'titolo' : 'titoli'}`;
const perTitolo = (a, b) => a.t.localeCompare(b.t, 'it', { numeric: true });
const perVoto = (a, b) => b.v - a.v || perTitolo(a, b);

// Le azioni non ancora arrivate su Notion, applicate alla copia sul telefono.
function applica(opere, ops) {
  const r = [...opere], nomi = {};
  const cambia = (i, op) => {
    const { campi } = effetto(r[i], op);
    // «9»: appena messa in corso, sta in cima finché Notion non dice l'ora vera.
    r[i] = { ...r[i], ...campi, ...('st' in campi ? { poi: null } : {}), ...(campi.s === 'c' ? { mod: '9' } : {}) };
  };
  for (const op of ops) {
    if (op.azione === 'nuovo') {
      const o = operaNuova(op);
      let i = r.findIndex((x) => x.tipo === o.tipo && x.fum === o.fum && stessoTitolo(x, o));
      if (i < 0) { r.unshift(o); i = 0; }
      nomi[op.id] = r[i].id;
      cambia(i, { ...op, azione: op.stato });
    } else if (op.azione === 'annulla') {
      for (const p of op.prima || []) { // o: il titolo com'era; null: non c'era
        const id = nomi[p.id] || p.id, i = r.findIndex((x) => x.id === id);
        if (i >= 0) r.splice(i, 1, ...(p.o ? [p.o] : [])); else if (p.o) r.unshift(p.o);
      }
    } else {
      const id = nomi[op.riga] || op.riga, i = r.findIndex((x) => x.id === id);
      if (i >= 0 && op.azione === 'cestino') r.splice(i, 1);
      else if (i >= 0) cambia(i, op);
    }
  }
  return r;
}

// I titoli cambiati da un gesto, com'erano prima: servono ad annullarlo.
function cambiate(prima, dopo) {
  const era = new Map(prima.map((o) => [o.id, o])), ora = new Map(dopo.map((o) => [o.id, o]));
  return [...new Set([...era.keys(), ...ora.keys()])].filter((id) => era.get(id) !== ora.get(id) && JSON.stringify(era.get(id)) !== JSON.stringify(ora.get(id))).map((id) => ({ id, o: era.get(id) || null }));
}
// Gli id provvisori diventano quelli di Notion anche in ciò che si ricorda per annullare.
function rinomina(prima, righe) {
  const vero = (id) => righe[id] || id;
  return prima.map(({ id, o }) => ({ id: vero(id), o: o && { ...o, id: vero(o.id), note: (o.note || []).map((n) => ({ ...n, id: vero(n.id) })) } }));
}

// Un film o un gioco non ha un punto; il resto sì, anche se su Notion manca ancora.
const conPunto = (o) => o.tipo in CONTA;
const allaFine = (o) => !!o.tot && o.n >= o.tot && !o.ongoing;

// Il punto raggiunto: { nome, n, di, quota, sotto } se c'è un numero da mostrare in grande, altrimenti solo la frase `sotto`.
function dove(o) {
  if (!conPunto(o)) return { sotto: o.tipo === 'giochi' ? 'In corso' : 'Iniziato' };
  if (o.n === null || !o.u) return { sotto: 'Su Notion non c’è a che punto sei' };
  const grande = (t) => t && t[0].toUpperCase() + t.slice(1), st = o.st ? `stagione ${o.st}` : '', manca = o.tot - o.n, oltre = !!o.tot && manca < 0;
  if (!o.n) return { sotto: grande([st, 'da cominciare', o.tot && `${o.tot} ${o.u}`].filter(Boolean).join(', ')) };
  const resto = !o.tot ? '' : allaFine(o) ? (o.poi ? 'finita' : 'sei alla fine') : o.u === 'pagine' ? `sei al ${Math.round(o.n / o.tot * 100)}%`
    : oltre ? `più dei ${o.tot} segnati su Notion` : !manca ? 'per ora è l’ultimo' : manca === 1 ? 'manca l’ultimo' : `ne mancano ${manca}`;
  return { nome: grande(PAROLE[o.u][0]), n: o.n, di: oltre ? null : o.tot || null, quota: o.tot ? Math.min(1, o.n / o.tot) : null, sotto: grande([st, resto].filter(Boolean).join(resto === 'finita' ? ' ' : ', ')) };
}

// Il bottone di Continua: dice cosa si sta per segnare. `op` si invia subito; `apre` mostra la scheda o la chiusura.
function bottone(o) {
  if (!conPunto(o)) return { testo: 'Finito', op: null, apre: 'fine' };
  if (o.n === null || !o.u) return { testo: 'A che punto sei?', op: null, apre: 'scheda' };
  if (allaFine(o)) return o.poi ? { testo: `Comincia stagione ${o.st + 1}`, op: { azione: 'stagione', riga: o.id, st: o.st + 1, tot: o.poi }, apre: null } : { testo: 'Finito', op: null, apre: 'fine' };
  if (o.u === 'pagine') return { testo: 'Sono a pagina…', op: null, apre: 'scheda' };
  const [nome, verbo] = PAROLE[o.u];
  return { testo: `${verbo} ${nome} ${o.n + 1}`, op: { azione: 'punto', riga: o.id, a: o.n + 1, avanti: true, st: o.st, u: o.u }, apre: null };
}

// Quante stelle ha la figura (N, 0 = una per angolo) e quante sono accese (a, anche a metà fra due).
function accese(o) {
  if (o.tipo === 'giochi') return { N: 0, a: Math.min(9, 1 + o.note.length) }; // ogni nota accende una stella; la decima arriva con Finito
  if (!conPunto(o)) return { N: 0, a: 1 };
  if (o.n === null || !o.u) return { N: 12, a: 0, aperta: true };
  if (!o.tot) return { N: 12, a: o.n ? (o.n - 1) % 12 + 1 : 0, aperta: true };
  return o.tot <= 30 ? { N: o.tot, a: Math.min(o.n, o.tot) } : { N: 24, a: Math.min(1, o.n / o.tot) * 24 };
}

// Prima le righe modificate da poco. `posto`: gli id già a schermo, che non si spostano; le nuove vanno in cima.
function ordina(l, posto) {
  const p = (o) => posto.indexOf(o.id);
  return [...l].sort((a, b) => p(a) - p(b) || b.mod.localeCompare(a.mod));
}

function prossimoDaVotare(opere, salti) { const l = opere.filter((o) => fatta(o) && !o.v); return l[salti % l.length] || null; }

// I giochi che aspettano: quelli a breve per priorità, come su Notion, e a parte i posseduti.
const PRIORITA = ['Alta', 'Media', 'Bassa', null];
function daGiocare(opere) {
  const l = (s) => opere.filter((o) => o.tipo === 'giochi' && o.s === s).sort((a, b) => PRIORITA.indexOf(a.pr) - PRIORITA.indexOf(b.pr) || perTitolo(a, b));
  return { breve: l('l'), dopo: l('p') };
}

// Il modulo di Nuovo diventa un'azione. Se manca qualcosa, l'errore è già scritto per chi legge.
function opNuovo(m, oggi) {
  const gioco = m.tipo === 'giochi', op = { azione: 'nuovo', tipo: m.tipo, fum: !!m.fum, titolo: [...m.titolo.trim()].slice(0, 200).join('').slice(0, 200), anno: m.anno || null, codice: m.codice || '', stato: m.stato };
  if (!op.titolo) throw new Error('Scrivi il titolo.');
  if (gioco && !m.piattaforma && m.stato !== 'lista') throw new Error('Scegli la piattaforma.');
  if (gioco) Object.assign(op, { piattaforma: m.piattaforma || '', formato: m.formato || '' });
  if (m.stato === 'corso' && m.punto) op.punto = m.punto;
  if (m.stato === 'finito') Object.assign(op, { voto: m.voto || 0, fine: dataFine(m, oggi) });
  return op;
}
function dataFine({ giorno, data }, oggi) {
  if (giorno === 'oggi') return oggi;
  if (giorno !== 'altra data') return '';
  if (!data) throw new Error('Scegli la data, oppure tocca «non ricordo».');
  if (data > oggi) throw new Error('Quella data è nel futuro.');
  return data;
}

// Ricerca mentre si scrive: parte dopo una pausa, e una risposta lenta non copre quella nuova.
class Ricerca {
  constructor(chiedi, mostra, pausa = 400) { Object.assign(this, { chiedi, mostra, pausa, giro: 0 }); }
  scrivi(testo) {
    const mio = ++this.giro;
    clearTimeout(this.tempo);
    if (testo.trim().length < 2) return;
    this.tempo = setTimeout(async () => { const r = await this.chiedi(testo.trim()); if (mio === this.giro) this.mostra(r); }, this.pausa);
  }
}

const delTipo = (opere, filtro) => opere.filter((o) => filtro === 'tutto' || o.tipo === filtro);

function cercaOpere(opere, testo, filtro) {
  const parole = semplice(testo).split(/\s+/).filter(Boolean), inizio = parole.join(' ');
  const tutto = (o) => semplice([o.t, o.r, o.a, o.p, NOME[o.tipo], ...o.g].filter(Boolean).join(' '));
  const peso = (o) => { const t = semplice(o.t); return t.startsWith(inizio) ? 0 : parole.every((p) => t.includes(p)) ? 1 : 2; };
  const trovate = delTipo(opere, filtro).filter((o) => { const t = tutto(o); return parole.every((p) => t.includes(p)); }).sort((a, b) => peso(a) - peso(b) || perVoto(a, b));
  return { finiti: trovate.filter(fatta), altri: trovate.filter((o) => !fatta(o)) };
}

const quarta = (filtro) => ({ tutto: 'Tipo', giochi: 'Console', film: 'Anno' })[filtro] || 'Autore';
const quantiVoto = (l) => { const v = l.filter((o) => o.v); return quantiTitoli(l.length) + (v.length ? `, media ${n1(media(v))}` : ''); };

// I gruppi di Elenco: [{ nome, det, opere, altri }]. `altri`: i titoli della stessa saga non ancora finiti.
function raggruppa(opere, vista, filtro) {
  const mie = delTipo(opere, filtro), finiti = mie.filter(fatta), m = new Map(), metti = (k, o) => { if (!m.has(k)) m.set(k, []); m.get(k).push(o); };
  if (vista === 'Saghe') {
    const S = saghe(mie);
    mie.forEach((o) => { if (S.has(o)) metti(`${o.tipo} ${S.get(o)}`, o); });
    const quante = (l) => l.filter(fatta).length, ok = [...m.values()].filter((l) => quante(l) > 1).sort((a, b) => quante(b) - quante(a) || perTitolo(a[0], b[0]));
    const dentro = new Set(ok.flat()), soli = finiti.filter((o) => !dentro.has(o)).sort(perVoto);
    const gruppi = ok.map((l) => {
      const fatti = l.filter(fatta).sort(perVoto), altri = l.filter((o) => !fatta(o));
      return { nome: S.get(l[0]), det: quantiVoto(fatti) + (altri.length ? `, ${altri.length} da finire` : ''), opere: fatti, altri };
    });
    return soli.length ? [...gruppi, { nome: ok.length ? 'Fuori dalle saghe' : 'Tutti', det: quantiVoto(soli), opere: soli, altri: [] }] : gruppi;
  }
  const chiavi = {
    Voto: (o) => [o.v], Tipo: (o) => [NOME[o.tipo]], Console: (o) => [o.p || 'Senza console'], Anno: (o) => [o.a ? Math.floor(o.a / 10) * 10 : 0],
    Genere: (o) => (o.g.length ? o.g : ['Senza genere']), Autore: (o) => (o.r ? autori(o) : ['Senza autore']),
  }[vista];
  finiti.forEach((o) => chiavi(o).forEach((k) => metti(k, o)));
  const nome = { Voto: (k) => (k ? quanteStelle(k) : 'Da votare'), Anno: (k) => (k ? `Anni ${k < 2000 && k >= 1900 ? `’${String(k).slice(2)}` : k}` : 'Senza anno') }[vista] || String;
  const numeri = vista === 'Voto' || vista === 'Anno';
  return [...m].sort(numeri ? (a, b) => b[0] - a[0] : (a, b) => b[1].length - a[1].length)
    .map(([k, l]) => ({ nome: nome(k), det: vista === 'Voto' ? quantiTitoli(l.length) : quantiVoto(l), opere: l.sort(perVoto), altri: [] }));
}

// Le azioni in attesa: per 5 secondi si possono annullare, poi partono, sempre in ordine.
const ATTESA = 5000;
class Coda {
  constructor(voci = []) { this.voci = voci; }
  aggiungi(op, ora) { this.voci.push({ op, ora }); }
  // Un'ora nel futuro vuol dire orologio spostato: non si aspetta.
  pronte(ora) { const i = this.voci.findIndex((v) => ora - v.ora < ATTESA && ora >= v.ora); return (i < 0 ? this.voci : this.voci.slice(0, i)).map((v) => v.op); }
  // Un'azione partita può essere già su Notion anche se la risposta non è arrivata: da lì in poi si annulla, non si toglie.
  partono(ops) { this.voci.forEach((v) => { if (ops.includes(v.op)) v.partita = true; }); }
  togli(ids) { const via = this.voci.filter((v) => ids.includes(v.op.id) && !v.partita).map((v) => v.op.id); this.voci = this.voci.filter((v) => !via.includes(v.op.id)); return via; }
  tutte() { return this.voci.map((v) => v.op); }
  // righe: id Notion dei titoli appena creati, per i tocchi che li aspettavano.
  inviate(ids, righe = {}) { this.voci = this.voci.filter((v) => !ids.includes(v.op.id)); this.voci.forEach((v) => { for (const k of ['riga', 'nota']) if (righe[v.op[k]]) v.op[k] = righe[v.op[k]]; if (v.op.prima) v.op.prima = rinomina(v.op.prima, righe); }); }
  toJSON() { return this.voci; }
}

if (typeof module !== 'undefined') module.exports = { PIATTAFORME, FORMATI, TIPI_NOTA, daGiocare, NOME, CONTA, PAROLE, GRUPPO, giornoLocale, applica, cambiate, rinomina, conPunto, allaFine, dove, bottone, cercaOpere, quarta, raggruppa, accese, ordina, prossimoDaVotare, opNuovo, dataFine, Ricerca, ATTESA, Coda };
