// I numeri dei grafici, senza disegno. Gli stessi calcoli sono rifatti in Python per Notion, con gli stessi casi di prova.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./saghe.js'));

const COSE = { giochi: ['gioco', 'giochi'], film: ['film', 'film'], serie: ['serie', 'serie'], anime: ['anime', 'anime'], manga: ['manga', 'manga'], libri: ['libro', 'libri'] };
const UNA = { episodi: ['episodio', 'episodi'], volumi: ['volume', 'volumi'], capitoli: ['capitolo', 'capitoli'], pagine: ['pagina', 'pagine'] };
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MIN_VOTI = 5, MIN_GRUPPO = 3;

const somma = (l) => l.reduce((a, b) => a + b, 0);
const maiuscola = (t) => t[0].toUpperCase() + t.slice(1);
const elencati = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0]);
const erroreStandard = (l) => (l.length > 1 ? Math.sqrt(somma(l.map((o) => (o.v - media(l)) ** 2)) / (l.length - 1) / l.length) : 0);

// Voto medio per gruppo, dal più alto. `chiavi(o)`: i gruppi di un'opera.
function perVotoMedio(l, chiavi, minimo) {
  const m = new Map();
  l.forEach((o) => chiavi(o).forEach((k) => m.set(k, [...(m.get(k) || []), o])));
  return [...m].filter(([, x]) => x.length >= minimo).map(([nome, x]) => ({ nome, val: media(x), max: 5, quanti: x.length, err: erroreStandard(x), lato: x[0].lato })).sort((a, b) => b.val - a.val || b.quanti - a.quanti || a.nome.localeCompare(b.nome, 'it'));
}
// Chi sta in testa: a parità di voto, come si legge a schermo, si nominano tutti.
function inTesta(righe, uno, tanti) {
  const v = n1(righe[0].val), pari = righe.filter((r) => n1(r.val) === v).map((r) => r.nome);
  return pari.length > 3 ? `${pari.length} ${tanti[1]} a pari merito: ${v}` : `${elencati(pari)} ${pari.length > 1 ? tanti[0] : uno}: ${v}`;
}
const contaGeneri = (l) => { const n = {}; l.forEach((o) => o.g.forEach((g) => { n[g] = (n[g] || 0) + 1; })); return n; };

// I dodici mesi che finiscono con quello di `oggi`, come 'AAAA-MM'.
function dodiciMesi(oggi) {
  const [a, m] = oggi.split('-').map(Number);
  return Array.from({ length: 12 }, (_, i) => { const x = a * 12 + m - 12 + i; return `${Math.floor(x / 12)}-${String(x % 12 + 1).padStart(2, '0')}`; });
}
function perMese(nome, conti, cosa, sotto, oggi) {
  const mesi = dodiciMesi(oggi), n = mesi.map((m) => conti[m] || 0), max = Math.max(...n), pieni = n.filter((x) => x === max).length, medio = somma(n) / 12;
  const quanti = `${max} ${cosa[max === 1 ? 0 : 1]}`, nomeMese = (m) => MESI[Number(m.slice(5)) - 1];
  return { nome, forma: 'colonne', titolo: pieni > 1 ? `Al massimo ${quanti} in un mese` : `${maiuscola(nomeMese(mesi[n.indexOf(max)]))} è il mese più pieno: ${quanti}`,
    sotto: `${sotto}, negli ultimi dodici mesi. Tratteggio: la media, ${n1(medio)}.`, righe: mesi.map((m, i) => [nomeMese(m).slice(0, 3), n[i]]), media: medio };
}

function quadri(tipo, tutte, mesi, oggi) {
  const mie = tutte.filter((o) => o.tipo === tipo), finiti = mie.filter(fatta), votati = mie.filter((o) => o.v), lista = mie.filter(inLista), r = [], cosa = COSE[tipo], gioco = tipo === 'giochi';

  if (votati.length >= MIN_VOTI) {
    const gruppi = gioco ? ['Nintendo', 'PC', 'Altro'] : [null];
    const righe = [5, 4, 3, 2, 1].map((v) => gruppi.map((g) => votati.filter((o) => o.v === v && (!g || o.lato === g)).length)), alti = Math.round(somma(righe.slice(0, 2).flat()) / votati.length * 10);
    r.push({ nome: 'stelle', forma: 'stelle', titolo: alti === 10 ? 'Dai quasi sempre 4 o 5 stelle' : `${alti} ${cosa[1]} su 10 prendono 4 o 5 stelle`, sotto: `Ogni puntino è ${tipo === 'serie' ? 'una' : 'un'} ${cosa[0]}. A destra, quanti sono.`,
      righe, colori: gioco ? ['nintendo', 'pc', 'tenue'] : [tipo], legenda: gioco ? [['Nintendo', 'nintendo'], ['PC', 'pc'], ['Altro', 'tenue']] : null });
    const generi = perVotoMedio(votati, (o) => o.g, MIN_GRUPPO).map((x) => ({ ...x, k: tipo }));
    if (generi.length > 1) r.push({ nome: 'generi', forma: 'steli', titolo: inTesta(generi, 'è il genere che ami di più', ['sono i generi che ami di più', 'generi']), sotto: 'Voto medio, solo generi con almeno 3 voti. La barra è l’errore standard.', righe: generi, tacche: ['0', '1', '2', '3', '4', '5'] });
  }
  if (gioco && votati.length >= MIN_VOTI) {
    const c = perVotoMedio(votati.filter((o) => o.p && o.p !== 'Altro'), (o) => [o.p], 1).map((x) => ({ ...x, k: { Nintendo: 'nintendo', PC: 'pc' }[x.lato] || 'tenue', poco: x.quanti < MIN_GRUPPO }));
    const nin = c.filter((x) => x.lato === 'Nintendo'), resto = c.filter((x) => x.lato !== 'Nintendo'), gara = c.filter((x) => !x.poco);
    if (gara.length) r.push({ nome: 'console', forma: 'steli', titolo: inTesta(gara, 'è la console col voto più alto', ['sono le console col voto più alto', 'console']), sotto: 'Voto medio. La barra è l’errore standard. Più sbiadite le console con meno di 3 voti, fuori classifica.',
      righe: nin.length && resto.length ? [...nin, null, ...resto] : c, tacche: ['0', '1', '2', '3', '4', '5'], legenda: [['Nintendo', 'nintendo'], ['PC', 'pc']] });
  }
  if (tipo === 'film') {
    const dec = finiti.filter((o) => o.a).map((o) => (o.a < 1950 ? 1940 : Math.floor(o.a / 10) * 10));
    if (dec.length >= MIN_VOTI) {
      const primo = Math.min(...dec), righe = [], nomeDec = (d) => (d < 1950 ? 'prima' : d < 2000 ? `’${d - 1900}` : String(d));
      for (let d = primo; d <= Math.max(...dec); d += 10) righe.push([nomeDec(d), dec.filter((x) => x === d).length]);
      const top = righe.reduce((a, b) => (b[1] > a[1] ? b : a));
      r.push({ nome: 'decenni', forma: 'colonne', titolo: `Guardi soprattutto film ${top[0] === 'prima' ? 'di prima del 1950' : `degli anni ${top[0]}`}`, sotto: 'Film visti, per decennio di uscita.', righe });
    }
    const v = contaGeneri(finiti), d = contaGeneri(lista), righe = [...new Set([...Object.keys(v), ...Object.keys(d)])].map((nome) => ({ nome, visti: v[nome] || 0, lista: d[nome] || 0 })).filter((x) => x.visti + x.lista > 3).sort((a, b) => b.visti - a.visti || b.lista - a.lista);
    if (righe.length > 1) {
      const piu = righe[0].nome, dopo = righe.reduce((a, b) => (b.lista > a.lista ? b : a));
      r.push({ nome: 'rimandi', forma: 'doppie', titolo: !dopo.lista ? `Il genere che vedi di più è ${piu.toLowerCase()}` : dopo.nome === piu ? `${piu} è il genere che vedi e che rimandi di più` : `Vedi più ${piu.toLowerCase()}, rimandi più ${dopo.nome.toLowerCase()}`,
        sotto: 'Quanti film per genere. Un film può avere più generi.', righe, legenda: [['visti', 'film'], ['da vedere', 'grigio']] });
    }
  }
  const punti = mie.filter((o) => o.s === 'c' && o.u && o.n && o.tot).map((o) => ({ nome: o.t, val: Math.min(1, o.n / o.tot), max: 1, k: tipo, n: o.n, tot: o.tot, u: o.u })).sort((a, b) => b.val - a.val);
  if (punti.length) {
    const { nome, n, tot, u } = punti[0], manca = tot - n;
    r.push({ nome: 'punto', forma: 'steli', titolo: u === 'pagine' ? `${nome}: sei a pagina ${n}` : manca > 0 ? `${nome}: ${manca === 1 ? 'manca' : 'mancano'} ${manca} ${UNA[u][manca === 1 ? 0 : 1]}` : `${nome}: sei in pari`, sotto: 'A che punto sono le cose in corso.', righe: punti, tacche: ['0', '25%', '50%', '75%', '100%'] });
  }
  for (const u of ['episodi', 'volumi', 'capitoli', 'pagine']) {
    const conti = (mesi[tipo] || {})[u] || {};
    if (dodiciMesi(oggi).some((m) => conti[m])) r.push(perMese(u, conti, UNA[u], { episodi: 'Episodi visti', volumi: 'Volumi letti', capitoli: 'Capitoli letti', pagine: 'Pagine lette' }[u], oggi));
  }
  if (tipo !== 'libri' && finiti.length) { // per i libri contano le pagine
    const conti = {}, ultimi = dodiciMesi(oggi);
    finiti.forEach((o) => { const m = o.fine.slice(0, 7); if (ultimi.includes(m)) conti[m] = (conti[m] || 0) + 1; });
    if (somma(Object.values(conti)) >= 3) r.push(perMese('finiti', conti, cosa, tipo === 'serie' ? 'Finite mese per mese' : 'Finiti mese per mese', oggi));
    else r.push({ nome: 'finiti', forma: 'manca', titolo: `${tipo === 'serie' ? 'Finite' : 'Finiti'} per mese: ancora vuoto`, sotto: 'Si riempie con le date di fine, da quando usi l’app.', righe: [] });
  }
  const cinque = votati.filter((o) => o.v === 5).sort((a, b) => b.fine.localeCompare(a.fine) || a.t.localeCompare(b.t, 'it', { numeric: true }));
  if (votati.length >= MIN_VOTI && cinque.length) r.push({ nome: 'migliori', forma: 'elenco', titolo: cinque.length === 1 ? 'Una volta cinque stelle' : `${cinque.length} volte cinque stelle`, sotto: `${cinque.length > 10 ? 'I primi dieci, dal' : 'Dal'} più recente.`, righe: cinque.slice(0, 10).map((o) => o.t) });

  const daVotare = finiti.filter((o) => !o.v).length, mancano = MIN_VOTI - votati.length;
  if (!finiti.length && !votati.length) r.push({ nome: 'voti', forma: 'manca', titolo: `${tipo === 'serie' ? 'La prima serie finita' : `Il primo ${cosa[0]} finito`} apre i grafici`, sotto: 'Allora compaiono stelline, generi e mesi.', righe: [] });
  else if (daVotare || mancano > 0) r.push({ nome: 'voti', forma: 'manca', titolo: daVotare ? `${daVotare} da votare` : mancano === 1 ? 'Manca 1 voto' : `Mancano ${mancano} voti`,
    sotto: [daVotare && 'Un tocco a titolo, in Elenco.', mancano > 0 && 'Con 5 voti qui compaiono le stelline.'].filter(Boolean).join(' '), righe: [] });
  return r;
}

// La frase in cima alla sezione, a pezzi: `forte` va in grassetto.
function riassunto(tipo, tutte) {
  const mie = tutte.filter((o) => o.tipo === tipo), f = mie.filter(fatta).length, v = mie.filter((o) => o.v), c = mie.filter((o) => o.s === 'c').length, l = mie.filter(inLista).length, pezzi = [];
  const di = (testo, forte = false) => pezzi.push({ testo, forte });
  if (f) { di(`${f} ${COSE[tipo][f === 1 ? 0 : 1]}`, true); di(` già ${TESTO[tipo][f === 1 ? 1 : 2]}`); } else di(tipo === 'serie' ? 'Nessuna serie finita' : `Nessun ${COSE[tipo][0]} finito`);
  if (v.length >= MIN_VOTI) { di(', voto medio '); di(n1(media(v)), true); }
  const resto = [c && `${c} in corso`, l && `${l} in lista`].filter(Boolean).join(', ');
  di(resto ? `. ${resto}.` : '.');
  return pezzi;
}

if (typeof module !== 'undefined') module.exports = { quadri, riassunto, dodiciMesi };
