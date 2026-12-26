// Saghe riconosciute dai titoli e consigli su cosa cominciare. Calcolo sul telefono: niente AI e niente scritto su Notion.

const semplice = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const fatta = (o) => o.s === 'f' || o.gia; // gia: finito almeno una volta e poi rimesso in corso
const inLista = (o) => o.s === 'l' || o.s === 'p';
const media = (l) => l.reduce((s, o) => s + o.v, 0) / l.length;
const n1 = (x) => x.toFixed(1).replace('.', ',');
const autori = (o) => (o.r || '').replace(/\(.*?\)/g, '').split(/,| e |\//).map((x) => x.trim()).filter(Boolean);
const TESTO = { film: ['Rivedi', 'visto', 'visti'], serie: ['Rivedi', 'vista', 'viste'], anime: ['Rivedi', 'visto', 'visti'], manga: ['Rileggi', 'letto', 'letti'], libri: ['Rileggi', 'letto', 'letti'], giochi: ['Rigioca', 'giocato', 'giocati'] };

const COMUNI = new Set('il lo la i gli le un una the a an di del della dei degli de of e and super new versione nintendo avventure'.split(' '));

// Parole iniziali in comune fra almeno 3 opere dello stesso tipo, oppure fra 2 se cambia solo il numero o il sottotitolo.
function saghe(opere) {
  const parole = (t) => semplice(t).replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const vera = (p) => !COMUNI.has(p) && !/^\d+$/.test(p);
  const voci = opere.map((o) => ({ o, w: parole(o.t), base: parole(o.t.split(/:| [-–] /)[0].replace(/\s+(\d+|I{1,3}|IV|V|VI|terzo)$/, '').replace(/\(.*\)/, '')).join(' ') }));
  for (;;) {
    const conta = new Map(), segna = (k, v, dati) => { if (!conta.has(k)) conta.set(k, { ...dati, v: [] }); conta.get(k).v.push(v); };
    voci.filter((v) => !v.saga).forEach((v) => {
      for (let n = 1; n <= Math.min(5, v.w.length); n++) if (vera(v.w[n - 1])) segna(`${v.o.tipo} ${v.w.slice(0, n).join(' ')}`, v, { n, vere: v.w.slice(0, n).filter(vera).length });
      if (v.base) segna(`${v.o.tipo} =${v.base}`, v, { n: v.base.split(' ').length, base: true });
    });
    const top = [...conta.values()].filter((c) => c.v.length >= (c.base || c.vere > 1 ? 2 : 3)).sort((a, b) => b.v.length * b.n ** 1.5 - a.v.length * a.n ** 1.5)[0];
    if (!top) return new Map(voci.filter((v) => v.saga).map((v) => [v.o, v.saga]));
    const nome = [];
    for (const p of top.v[0].o.t.split(/\s+/)) { if (parole(nome.join(' ')).length >= top.n) break; nome.push(p); }
    const saga = nome.join(' ').replace(/[:,.]$/, '').replace(/['’]s$/, '') || top.v[0].o.t;
    top.v.forEach((v) => { v.saga = saga; });
  }
}

// La lista di un tipo, ordinata partendo da ciò che è già finito o votato, sempre col perché.
function consigli(opere, tipo) {
  const mie = opere.filter((o) => o.tipo === tipo), noti = mie.filter((o) => fatta(o) || o.v), S = saghe(mie), [, uno, tanti] = TESTO[tipo];
  const perche = (o) => {
    const p = [], saga = S.get(o), prima = saga ? noti.filter((x) => S.get(x) === saga) : [], voti = prima.filter((x) => x.v);
    if (o.pr) p.push([{ Alta: 9, Media: 6, Bassa: 1 }[o.pr], `Priorità ${o.pr.toLowerCase()}`]);
    if (prima.length && !(voti.length && media(voti) < 3)) p.push([4, `Saga ${saga}: già ${prima.length > 1 ? `${tanti} ${prima.length}` : `${uno} uno`}`]);
    autori(o).forEach((a) => { const x = noti.find((y) => autori(y).includes(a) && (!y.v || y.v >= 3)); if (x) p.push([3, `Di ${a}, come ${x.t.split(/ [-–] | \(/)[0]}`]); });
    o.g.forEach((g) => {
      const x = noti.filter((y) => y.g.includes(g)), v = x.filter((y) => y.v);
      if (v.length >= 3) p.push([media(v) / 2.5, `${g}: in media dai ${n1(media(v))}`]); else if (x.length >= 3) p.push([x.length / noti.length, `${g}: ne hai ${tanti} ${x.length}`]);
    });
    return p.sort((a, b) => b[0] - a[0]);
  };
  return mie.filter(inLista).map((o) => { const p = perche(o); return { o, punti: p.reduce((s, x) => s + x[0], 0) + (o.s === 'l' ? .5 : 0), perche: p[0]?.[1] || '' }; }).sort((a, b) => b.punti - a.punti);
}

// I primi tre, senza ripetere lo stesso motivo (la priorità sì: l'ha scritta Yari).
const primiTre = (c) => c.reduce((s, x) => (s.length < 3 && (x.o.pr || !s.some((y) => y.perche === x.perche)) ? [...s, x] : s), []);

if (typeof module !== 'undefined') module.exports = { semplice, fatta, inLista, media, n1, autori, TESTO, saghe, consigli, primiTre };
