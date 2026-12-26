// Dati inventati per provare l'app con ?demo (oppure ?demo=400 per una libreria grande).
let dentroDemo = null;
function statoDemo() {
  const opere = [], di = (tipo, t, v = {}) => opere.push({ id: crypto.randomUUID(), url: '', mod: `2026-11-${String(28 - opere.length % 28).padStart(2, '0')}`, tipo, fum: false, t, a: null, r: '', g: [], v: 0, s: 'f', gia: false, u: null, n: null, tot: null, st: null, ongoing: false, poi: null, p: '', lato: '', pr: null, inizio: '', fine: '', note: [], ...v });
  const oggi = giornoLocale(new Date()), mesi = dodiciMesi(oggi), giorno = (i) => `${mesi[i]}-01`, nota = (t, k, x) => ({ id: crypto.randomUUID(), url: '', t, k: TIPI_NOTA[k], x });
  di('anime', 'La bottega delle comete', { s: 'c', u: 'episodi', n: 22, tot: 24, st: 1, poi: 13, g: ['Avventura'] }); di('anime', 'Treno di carta', { s: 'c', u: 'episodi', n: 12, tot: 12, st: 1, poi: 12 });
  di('serie', 'Il condominio obliquo', { s: 'c' }); di('serie', 'Porto Nebbia', { s: 'c', u: 'episodi', n: 8, tot: 8, st: 2, v: 4, gia: true });
  di('manga', 'Spada e biscotti', { s: 'c', u: 'volumi', n: 21, tot: 24 }); di('manga', 'Isola infinita', { s: 'c', u: 'volumi', n: 110, tot: 110, ongoing: true }); di('manga', 'Capitan Tegola', { fum: true, s: 'c', u: 'volumi', n: 0, tot: 6 });
  di('libri', 'Breve storia del buio', { s: 'c', u: 'pagine', n: 50, tot: 218, r: 'Ida Corvi' }); di('film', 'Notte al faro', { s: 'c', a: 2019 }); di('giochi', 'Lumaria 3', { s: 'c', p: 'Switch', lato: 'Nintendo', inizio: giorno(10), note: [nota('Run solo con la lanterna', 0, 'Prima la torre a nord, poi il lago. Tenere tre chiavi per la porta blu.'), nota('Tutte le lucciole', 2, 'Ne mancano 4, tutte nella grotta.')] });
  di('giochi', 'La torre di sale', { s: 'c', p: 'Switch', lato: 'Nintendo', v: 4, note: [nota('Stavolta senza mappa', 0, '')] });
  di('giochi', 'Vento di latta', { s: 'c', p: 'PC', lato: 'PC', note: [nota('Vittorie di fila', 1, 'Record: 3')] }); di('giochi', 'Il faro capovolto', { s: 'c', p: 'DS', lato: 'Nintendo' });
  di('giochi', 'Kora: la tempesta', { s: 'l', p: 'PC', lato: 'PC', pr: 'Alta', note: [nota('Idea per la partita', 3, 'Partire dal villaggio di pietra.')] }); di('giochi', 'Orto stellare 2', { s: 'l', p: 'Switch', lato: 'Nintendo', pr: 'Bassa' });
  const generi = ['Drammatico', 'Commedia', 'Fantasy', 'Thriller', 'Azione'], registi = ['Ada Neri', 'Leo Riva', 'Ugo Bassi', 'Mina Serra'], cose = ['La casa', 'Il ponte', 'Due lune', 'Il cane', 'Vento', 'Ultimo treno', 'Sale', 'La volpe'], dove = ['sul lago', 'di vetro', 'a mezzanotte', 'del nord', 'senza porte'];
  const quanti = Math.min(2000, Number(new URLSearchParams(location.search).get('demo')) || 60);
  for (let i = 0; i < quanti; i++) di('film', `${cose[i % 8]} ${dove[(i * 3) % 5]}${i >= 40 ? ` ${Math.floor(i / 40) + 1}` : ''}`, { a: 1955 + (i * 7) % 70, r: registi[i % 4], g: [generi[i % 5], ...(i % 3 ? [] : [generi[(i + 2) % 5]])], v: i % 4 ? 1 + (i * 7) % 5 : 0, s: i % 3 === 2 ? 'l' : 'f', fine: i % 5 ? '' : giorno(i % 12) });
  const console_ = [['Switch', 'Nintendo'], ['Game Boy', 'Nintendo'], ['PC', 'PC'], ['DS', 'Nintendo'], ['PlayStation', 'Altro']], saga = ['Lumaria', 'Lumaria 2', 'Kora: le miniere', 'Kora: il deserto', 'Kora: la neve', 'Salto nel pozzo', 'Orto stellare', 'Pietra e pane'];
  for (let i = 0; i < 26; i++) { const [p, lato] = console_[i % 5 === 4 && i > 9 ? 0 : i % 5]; di('giochi', i < 8 ? saga[i] : `Pixel ${cose[i % 8].toLowerCase()} ${i}`, { p, lato, g: [['RPG', 'Platform', 'Puzzle'][i % 3]], v: 2 + (i * 5) % 4, s: i > 21 ? 'l' : i > 18 ? 'p' : 'f', pr: i === 23 ? 'Alta' : null, ...(i > 18 && { v: 0 }) }); }
  ['Capelli di <b>luna</b> & "sale" 🌙', 'Otto finestre', 'La neve parla', 'Binario morto', 'Pane e polvere', 'Gli ospiti'].forEach((t, i) => di('serie', t, { v: 5 - i % 3, g: ['Drammatico', generi[i % 2]], fine: giorno(i * 2) }));
  ['Fiume di inchiostro', 'Quaderno verde', 'Le ore storte'].forEach((t, i) => di('libri', t, { s: 'l', r: registi[i], g: ['Giallo'] }));
  const conta = (n) => Object.fromEntries(mesi.map((m, i) => [m, (i * n) % 17]));
  return dentroDemo = { opere, mesi: { serie: { episodi: conta(5) }, anime: { episodi: conta(7) }, manga: { volumi: conta(3) }, libri: { pagine: Object.fromEntries(mesi.map((m, i) => [m, (i * 70) % 300])) } }, dubbi: [], giro: {} };
}
async function rispostaDemo(azione, corpo) {
  await new Promise((ok) => setTimeout(ok, 150));
  if (azione === 'scrivi') { dentroDemo = { ...dentroDemo, opere: applica(dentroDemo.opere, corpo.operazioni) }; return { ok: true, salvate: corpo.operazioni.map((o) => o.id), scartate: [] }; }
  if (azione === 'cerca') return { ok: true, risultati: ['', ' 2', ': il ritorno'].map((x, i) => ({ codice: `demo:${i}`, titolo: corpo.testo + x, originale: '', altri: [], anno: 2001 + i * 9, autore: 'Ada Neri', generi: [], u: null, tot: null, ongoing: false, stagioni: [] })) };
  return JSON.parse(JSON.stringify({ ok: true, ...dentroDemo }));
}
