// Cosa cambia in un'opera per ogni azione. Lo stesso file gira sul telefono e nello script Google (lì si chiama Effetti.gs):
// così quello che si vede subito nell'app è quello che finisce su Notion.

// Titolo da confrontare: senza maiuscole, accenti e punteggiatura. Le altre scritture (giapponese, cirillico) restano.
function normale(testo) {
  const t = String(testo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
  return t.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || t.trim();
}

// «Titolo italiano (Original title)» vale anche come «Titolo italiano» e come «Original title».
function varianti(titolo) {
  const dentro = /\(([^)]*)\)/.exec(titolo);
  return [titolo, titolo.replace(/\([^)]*\)/g, ' '), dentro ? dentro[1] : ''].map(normale).filter((t, i) => t && (i < 2 || !/^\d+$/.test(t)));
}
function stessoTitolo(x, y) {
  if (x.a && y.a && x.a !== y.a) return false;
  return varianti(y.t).includes(normale(x.t)) || varianti(x.t).includes(normale(y.t));
}

// La console come la usa l'app: nome corto, e da che parte sta fra i giochi finiti.
function consoleDi(p) { return { p: p === 'Steam (PC)' ? 'PC' : p.replace(/^Nintendo /, ''), lato: /Nintendo|Game Boy/.test(p) ? 'Nintendo' : /PC/.test(p) ? 'PC' : 'Altro' }; }

// Il titolo di un'azione «nuovo», prima di dargli lo stato scelto.
function operaNuova(op) {
  const { p, lato } = consoleDi(op.piattaforma || '');
  return { id: op.id, url: '', mod: '', tipo: op.tipo, fum: !!op.fum && op.tipo === 'manga', t: op.titolo.trim(), a: op.anno || null, r: '', g: [], v: 0, s: 'l', gia: false,
    u: null, n: null, tot: null, st: null, ongoing: false, stag: [], esce: null, fase: '', viste: null, p, lato: op.tipo === 'giochi' ? lato : '', pr: null, inizio: '', fine: '', note: [] };
}

// Gli episodi delle stagioni uscite. I dati salvati da una versione vecchia dell'app non li hanno.
function uscite(o) { return o.stag || []; }
// Quante stagioni di una serie finita sono già state viste. Se non si sa, tutte quelle uscite.
function visteDi(o) { return Math.max(o.st || 0, o.viste || 0) || uscite(o).length; }

// o: l'opera com'è adesso; op: l'azione; stagioni: episodi di ogni stagione secondo il catalogo, se si sanno.
// Restituisce i campi che cambiano e la riga del Diario (null = niente da scrivere).
function effetto(o, op, stagioni) {
  const campi = {}, niente = { campi, diario: null };
  const diStagione = (st) => (st && stagioni && stagioni[st - 1]) || null;
  const riga = (azione, da, a) => ({ campi, diario: { azione, da: da ?? null, a: a ?? null, st: campi.st ?? o.st, u: campi.u ?? o.u } });

  if (op.azione === 'voto') {
    if (op.voto === o.v) return niente;
    campi.v = op.voto;
    return riga('Votato');
  }

  if (op.azione === 'data') { // quando l'ha finito, '' = non ricordo; il Diario racconta i gesti e non cambia
    if (op.fine !== o.fine) campi.fine = op.fine;
    return niente;
  }

  if (op.azione === 'nota') { // op.nota: la nota da correggere; senza, se ne aggiunge una
    const n = { id: op.nota || op.id, url: '', t: op.titolo.trim(), k: op.tipo || '', x: op.testo || '' }, c = o.note || [], i = c.findIndex((x) => x.id === n.id);
    campi.note = i < 0 ? [n, ...c] : c.map((x, j) => (j === i ? { ...n, url: x.url } : x));
    return niente;
  }

  if (op.azione === 'corso') {
    if (o.s === 'c') return niente;
    const finita = o.s === 'f', p = op.punto;
    campi.s = 'c';
    if (finita) { campi.gia = true; if (visteDi(o)) campi.viste = visteDi(o); }
    if (!o.inizio) campi.inizio = op.giorno;
    if (p) {
      const uguale = (p.st ?? null) === o.st && (!o.u || p.u === o.u); // un totale scritto a mano senza unità resta
      Object.assign(campi, { n: p.a, u: p.u, st: p.st ?? null, tot: p.tot ?? diStagione(p.st) ?? (uguale ? o.tot : null) });
    }
    return riga(finita ? 'Rimesso in corso' : 'Iniziato', null, campi.n ?? o.n);
  }

  if (op.azione === 'stagione') {
    if (o.st !== null && op.st <= o.st) return niente; // già cominciata: un invio in ritardo non riporta indietro
    Object.assign(campi, { st: op.st, n: 0, tot: op.tot ?? diStagione(op.st) });
    return riga('Iniziato', null, 0);
  }

  if (op.azione === 'punto') {
    const u = op.u || o.u, st = op.st ?? o.st, altraStagione = o.st !== null && st !== o.st, altraUnita = !!o.u && u !== o.u;
    // Il bottone «Visto episodio 23» non fa mai tornare indietro, nemmeno se nel frattempo su Notion si è andati più avanti.
    if (op.avanti && (altraUnita || (o.st !== null && st < o.st) || (!altraStagione && o.n !== null && op.a <= o.n))) return niente;
    const tot = op.tot ?? (altraStagione || altraUnita ? diStagione(altraStagione ? st : null) : o.tot);
    if (op.a !== o.n) campi.n = op.a;
    if (u !== o.u) campi.u = u;
    if (st !== o.st) campi.st = st;
    if (tot !== o.tot) campi.tot = tot;
    if (op.a === o.n && !altraStagione && !altraUnita) return niente;
    return riga('Avanti', altraStagione || altraUnita ? null : o.n, op.a);
  }

  if (op.azione === 'finito') {
    const inCorso = o.s === 'c';
    campi.s = 'f';
    campi.gia = false;
    if (op.voto) campi.v = op.voto;
    if (op.fine) campi.fine = op.fine;
    if (op.piattaforma && o.tipo === 'giochi' && !o.p) Object.assign(campi, consoleDi(op.piattaforma));
    if (o.st || uscite(o).length) campi.viste = Math.max(o.viste || 0, o.st || uscite(o).length);
    if (o.tot !== null) campi.n = Math.max(o.n || 0, o.tot);
    // Un titolo mai iniziato e segnato finito può essere di anni fa: i suoi episodi non contano in questo mese.
    return riga('Finito', inCorso ? o.n : null, inCorso ? campi.n ?? o.n : null);
  }

  if (op.azione === 'parte') {
    if (o.s !== 'c') return niente;
    const finita = o.v > 0 || o.gia;
    campi.s = finita ? 'f' : 'l';
    if (finita) campi.gia = false;
    if (finita && o.viste && o.st && o.st !== o.viste) { // una stagione nuova, o una rivista, lasciata a metà: si torna all'ultima vista
      Object.assign(campi, { st: o.viste, tot: uscite(o)[o.viste - 1] || null }); if (campi.tot) campi.n = campi.tot;
    } else if (finita && o.tot !== null) campi.n = Math.max(o.n || 0, o.tot); // altrimenti Notion mostra arretrati su una riga finita
    return riga('Messo da parte', null, o.n);
  }
  return niente;
}

if (typeof module !== 'undefined') module.exports = { uscite, visteDi, normale, varianti, stessoTitolo, consoleDi, operaNuova, effetto };
