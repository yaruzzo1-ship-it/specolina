// ☰ Elenco: tutto ciò che è già finito, con ricerca, gruppi e «Da votare».
let filtro = 'tutto', raggruppo = 'Saghe', cerca = '', scelto = null, salti = 0; // scelto: id della riga aperta
const gruppiAperti = new Set();

const vota = (o, dove) => el('div', { class: 'vota', role: 'group', 'aria-label': `Voto a ${o.t}` }, [1, 2, 3, 4, 5].map((i) => el('button', { ...premuto(o.v === i), 'data-f': `${dove} ${i}`, 'aria-label': quanteStelle(i), onclick: () => fatto(`${o.t}: ${quanteStelle(i)}`, [{ azione: 'voto', riga: o.id, voto: i }]) }, stellina(i <= o.v))));

// La data è un pianeta sulla sua orbita: gennaio in alto, poi in senso orario. Senza data l'orbita è tratteggiata e vuota.
let quando = null; // id del titolo di cui si sta cambiando la data
function orbita(fine) {
  const a = (Number(fine.slice(5, 7)) - 1 + Number(fine.slice(8)) / 31) / 6 * Math.PI;
  return sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('circle', { cx: 12, cy: 12, r: 8.5, 'stroke-dasharray': fine ? null : '2.2 3.14' }), sv('circle', { class: 'p', cx: 12, cy: 12, r: 1.8 }), fine && sv('circle', { class: 'p', cx: 12 + 8.5 * Math.sin(a), cy: 12 - 8.5 * Math.cos(a), r: 3.4 }));
}
function dataVista(o) {
  const su = quando === o.id, oggi = giornoLocale(new Date()), m = { giorno: !o.fine ? 'non ricordo' : o.fine === oggi ? 'oggi' : 'altra data', data: o.fine }, sbaglio = el('p', { class: 'sbaglio', role: 'alert' });
  const salva = () => {
    try { const op = opData(o, m, oggi); quando = null; if (op.fine === o.fine) disegnaElenco(); else fatto(`${o.t}: ${op.fine ? giornoLungo(op.fine) : 'senza data'}`, [op]); } catch (e) { sbaglio.textContent = e.message; }
  };
  return [el('button', { class: 'quando', 'aria-expanded': String(su), 'data-f': 'quando ' + o.id, onclick: () => { quando = su ? null : o.id; disegnaElenco(); } }, orbita(o.fine), maiuscola(TESTO[o.tipo][1]), el('b', {}, o.fine ? giornoLungo(o.fine) : 'senza data')),
    su && el('div', { class: 'cambia-data' }, sceltaData(m, salva), sbaglio)];
}

function rigaOpera(o) {
  const su = scelto === o.id, corso = o.s === 'c';
  return el('li', { class: 'opera', style: `--c:var(--${o.tipo})` },
    el('button', { class: 'tocca', 'aria-expanded': String(su), 'data-f': 'riga ' + o.id, onclick: () => { scelto = su ? null : o.id; quando = null; disegnaElenco(); } }, mini(o.tipo, o.t, corso ? 'corso' : fatta(o) ? 'finito' : 'lista'), el('span', {}, el('b', {}, o.t), el('span', { class: 'dove' }, [sottoTitolo(o), corso && o.v && 'in corso'].filter(Boolean).join(', '))), o.v ? stelle(o.v) : el('span', { class: 'dove' }, corso ? 'in corso' : fatta(o) ? 'da votare' : 'in lista')),
    su && el('div', { class: 'dentro' }, fatta(o) && vota(o, 'voto ' + o.id), fatta(o) && dataVista(o), !!stagioni(o).frasi.length && el('div', { class: 'capitoli' }, filaStagioni(o, 120), el('div', {}, frasiStagioni(o))), novita([o]).length > 0 && tastoNuova(o),
      el('div', { class: 'passi' }, corso ? el('button', { onclick: () => vai('continua') }, 'Apri in Continua')
        : el('button', { class: 'primo', 'data-f': 'corso ' + o.id, onclick: () => { scelto = null; if (chiedeDove(o)) return chiediDove(o); fatto(`${o.t}: ora è in Continua`, [rimetti(o)]); } }, fatta(o) ? `${TESTO[o.tipo][0]}: metti in corso` : 'Metti in corso'), cestino(o))));
}
const tastoNuova = (o) => { const op = comincia(o); return el('button', { class: 'primo', 'data-f': 'nuova ' + o.id, onclick: () => { scelto = null; fatto(`${o.t}: stagione ${op.punto.st}, ora è in Continua`, [op]); } }, `Comincia stagione ${op.punto.st}`); };
// Le serie finite che hanno una stagione nuova stanno in cima: è la cosa che altrimenti non si scoprirebbe.
const nuoveStagioni = (l) => el('section', { class: 'blocco casa', style: '--c:var(--oro)' }, el('div', { class: 'testata' }, astro(), el('h2', {}, 'Sono uscite nuove stagioni'), el('span', { class: 'dove' }, quantiTitoli(l.length))),
  l.map((o) => el('div', { class: 'riga nuova-stagione', style: `--c:var(--${o.tipo})` }, el('div', { class: 'cielo' }, figura(o.tipo, { N: 24, a: 24 * visteDi(o) / uscite(o).length, piena: false }, 72, 'nuova ' + o.id, o.t), filaStagioni(o, 84)), el('div', { class: 'lato' }, el('b', {}, o.t), frasiStagioni(o), tastoNuova(o)))));
const righe = (l) => el('ul', {}, l.map(rigaOpera));

function gruppo({ nome, det, opere: l, altri }) { // le righe si creano solo aprendo il gruppo
  const id = `${filtro} ${raggruppo} ${nome}`, corpo = el('div', { class: 'corpo' }), riempi = () => corpo.replaceChildren(righe(l), ...(altri.length ? [el('p', { class: 'dove ancora' }, 'Ti mancano ancora'), righe(altri)] : []));
  if (gruppiAperti.has(id)) riempi();
  return el('details', { class: 'gruppo', open: gruppiAperti.has(id), ontoggle: (e) => { if (!e.target.open) gruppiAperti.delete(id); else if (!gruppiAperti.has(id)) { gruppiAperti.add(id); riempi(); } } },
    el('summary', { 'data-f': 'gruppo ' + id }, astro(), el('b', {}, nome), el('span', { class: 'dove' }, det)), corpo);
}

function daVotare(mie) {
  const o = prossimoDaVotare(mie, salti); if (!o) return null;
  const pari = mie.filter((x) => x.tipo === o.tipo && fatta(x)), v = pari.filter((x) => x.v).length, n = mie.filter((x) => fatta(x) && !x.v).length;
  return el('section', { class: 'votare', style: `--c:var(--${o.tipo})` }, el('div', { class: 'riga' }, figura(o.tipo, { N: 24, a: v ? Math.max(1.2, v / pari.length * 24) : 0 }, 84, 'votare ' + o.tipo), el('div', { class: 'lato' }, el('p', { class: 'dove' }, `${n} da votare`), el('h3', {}, o.t), el('p', { class: 'dove' }, sottoTitolo(o)))),
    vota(o, 'votare'), n > 1 && el('button', { class: 'salta', 'data-f': 'salta', onclick: () => { salti++; disegnaElenco(); } }, 'Salta'));
}

function apriInElenco(o) { filtro = o.tipo; cerca = $('#cerca').value = o.t; scelto = o.id; vai('opere'); }

function disegnaElenco() { conFuoco(() => {
  const tutte = opere(), mie = tutte.filter((o) => filtro === 'tutto' || o.tipo === filtro);
  const filtra = (k) => { filtro = k === filtro ? 'tutto' : k; salti = 0; scelto = null; if (!['Saghe', 'Voto', 'Genere'].includes(raggruppo)) raggruppo = quarta(filtro); disegnaElenco(); };
  $('#e-tipi').replaceChildren(...scelta(filtro, finitiDi, filtra));
  const testo = cerca.trim();
  $('#e-viste').hidden = !!testo;
  if (testo) {
    const { finiti, altri } = cercaOpere(tutte, testo, filtro);
    return $('#e-corpo').replaceChildren(...(finiti.length ? [el('h2', {}, `Già finiti: ${finiti.length}`), righe(finiti)] : []), ...(altri.length ? [el('h2', {}, `In lista o in corso: ${altri.length}`), righe(altri)] : []),
      ...(finiti.length || altri.length ? [] : [el('div', { class: 'niente' }, el('p', {}, `Nessun titolo con «${testo}»${filtro === 'tutto' ? '' : ` in ${NOME[filtro]}`}.`), el('button', { onclick: () => { vai('nuovo'); if (filtro !== 'tutto') scegliTipo(filtro, testo); } }, 'Aggiungilo in Nuovo'))]));
  }
  $('#e-viste').replaceChildren(...['Saghe', 'Voto', 'Genere', quarta(filtro)].map((x) => el('button', { ...premuto(x === raggruppo), 'data-f': 'vista ' + x, onclick: () => { raggruppo = x; disegnaElenco(); } }, x)));
  const g = raggruppa(tutte, raggruppo, filtro).map(gruppo), votare = daVotare(mie);
  const nuove = novita(mie);
  $('#e-corpo').replaceChildren(...(nuove.length ? [nuoveStagioni(nuove)] : []), ...(votare ? [votare] : []), ...(g.length ? g : [el('p', { class: 'niente' }, `Qui compaiono i titoli finiti. Per ora nessuno${filtro === 'tutto' ? '' : ` in ${NOME[filtro]}`}.`)]));
}); }
$('#cerca').oninput = () => { cerca = $('#cerca').value; scelto = null; disegnaElenco(); };
