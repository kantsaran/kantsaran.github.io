// Finds an Armenian hymn in sixteen books. calendar.js works out the day, data.js holds the index.
{
  const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  // each book's colour in the table, a shade of its leather, and the lettering that reads best on it
  const LOOK = { 'choirbook-vol1': ['#2f5f8f', '#fff'], 'choirbook-vol2': ['#7fa8c6', '#13202c'], 'smc-online': ['#ebdfc3', '#26426c'], 'smac-vol1': ['#2d6650', '#fff'], 'smac-vol2': ['#86b195', '#10231a'], 'khorenian-1999': ['#2c7079', '#fff'], 'yekmalian-1896': ['#a2651a', '#fff'], 'yekmalian-1919': ['#d59c42', '#2a1808'], 'yekmalian-2017': ['#e8c57c', '#2a1808'], 'apcar-1920': ['#9b412c', '#fff'], 'etchmiadzin-1874': ['#64406c', '#fff'], 'zhamakirk-chants-2017': ['#b196bb', '#21122a'], 'chilingirian-1924': ['#cdbad3', '#21122a'], 'gomidas-vol7': ['#54382f', '#fff'], 'gomidas-vol8': ['#896553', '#fff'], 'gomidas-mixed': ['#cbab97', '#2a1710'] };
  const SLOTS = [['meghedi', 'Meghedi, before the liturgy'], ['censing', 'Processional (Tapor)'], ['zhamamood', 'Introit (Zhamamood)'], ['jashoo', 'Midday hymn (Jashoo)'], ['alelooya', 'Before the Gospel (Alelooya)'], ['hagiody', 'Hagiody (Srpasatsootyoon)']];
  const ALSO = [['The Divine Liturgy of the Armenian Church, pew book', 'Words of the Badarak in Armenian and English; sold by the St. Vartan Bookstore.', 'https://www.stvartanbookstore.com/Divine-Liturgy-of-the-Armenian-Church-br-Western-ArmenianEnglish_p_25.html'],
  ['A Treasury of Armenian Chants, Şahan Arzruni', 'St. Vartan Press, 1994, ISBN 978-0934728263.', 'https://www.sahanarzruni.com/'],
  ['Les chants liturgiques de l’église arménienne, Pietro Bianchini', 'Venice, 1877. Free scan.', 'https://imslp.org/wiki/Les_chants_liturgiques_de_l%27eglise_arm%C3%A9nienne_(Bianchini,_Pietro)'],
  ['Songs of the Badarak in Armenian notation', 'Etchmiadzin, 1878. Free scan at the Bonn university library.', 'https://digitale-sammlungen.ulb.uni-bonn.de/content/titleinfo/2612402'],
  ['Sharagan recordings and texts', 'Listen to the hymns by tone and feast.', 'https://www.arak29.org/sharakan']];
  const KEEP = 'hymn-finder';      // what this browser remembers: the books ticked
  let mine = new Set();
  try { mine = new Set(JSON.parse(localStorage.getItem(KEEP)).mine) } catch { }
  let D, W = [], at = 0, cnt = new Map(), open = -1, view = 'hymns', date, shown = 80, flt = { f: '', k: '', v: '', a: '', mine: false }, fits = () => true;

  /* Search. Western, Eastern and scholars' spellings differ in b/p, g/k, d/t, ts/dz and in vowels; the skeleton of a
     word is its consonants with those pairs made one, so Khorhoort, Khorhurd and Խորհուրդ are all K~RRD. */
  const ARM = { 'բ': 'B', 'պ': 'B', 'փ': 'B', 'գ': 'G', 'կ': 'G', 'ք': 'G', 'դ': 'D', 'տ': 'D', 'թ': 'D', 'ձ': 'C', 'ծ': 'C', 'ց': 'C', 'ճ': 'J', 'ջ': 'J', 'չ': 'J', 'շ': 'S~', 'ս': 'S', 'զ': 'Z', 'ժ': 'Z~', 'խ': 'K~', 'ղ': 'G~', 'լ': 'L', 'մ': 'M', 'ն': 'N', 'ր': 'R', 'ռ': 'R', 'վ': 'V', 'ֆ': 'F' };
  const LAT = { 1: 'K~', 2: 'G~', 3: 'S~', 4: 'Z~', 5: 'C', 6: 'J', b: 'B', p: 'B', g: 'G', k: 'G', q: 'G', c: 'G', d: 'D', t: 'D', j: 'J', s: 'S', z: 'Z', l: 'L', m: 'M', n: 'N', r: 'R', v: 'V', w: 'V', f: 'F', x: 'K~' };
  const isArm = s => /[\u0531-\u0587]/.test(s);
  const clean = s => s.toLowerCase().replace(/և/g, 'եւ').replace(/[՛՜՝՞՟’'‘ʻ`-]/g, '').replace(/š/g, 'sh').replace(/ž/g, 'zh').replace(/č/g, 'ch').replace(/ł/g, 'gh').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function bones(s) {
    s = clean(s);
    if (isArm(s)) return s.replace(/(?<![ա-ֆ])ո(?![ւվ])/g, 'վ').replace(/ու(?=[աեէըիոօ])/g, 'վ').replace(/ու|իւ/g, '').replace(/ւ/g, 'վ').split(/[^ա-ֆ]+/).map(w => [...w].map(c => ARM[c] || '').join('')).filter(Boolean);
    return s.split(/[^a-z]+/).map(w => [...w.replace(/kh/g, 1).replace(/gh/g, 2).replace(/sh/g, 3).replace(/zh|jh/g, 4).replace(/tch|ch|dj/g, 6).replace(/ts|dz|tz/g, 5).replace(/th/g, 't').replace(/ph/g, 'p')].map(c => LAT[c] || '').join('')).filter(Boolean)
  }
  const plain = s => clean(s).replace(/ee/g, 'i').replace(/oo|ou/g, 'u').replace(/[^a-zա-ֆ]+/g, ' ').trim();
  const near1 = (b, j) => { let i = 0; while (i < b.length && b[i] === j[i]) i++; const x = b.slice(i + 1), y = b.slice(i); return j.startsWith(x, i + 1) || j.startsWith(x, i) || j.startsWith(y, i + 1) };
  function search(q) {
    const b = bones(q).join(''), p = plain(q), en = p.split(' ').filter(x => x.length > 2), out = [];
    for (const w of W) {
      let s = 0;
      if (p.length > 1 && (w.pl.startsWith(p) || w.ph.startsWith(p))) s = 100;
      else if (p.length > 2 && (' ' + w.pl).includes(' ' + p) || p.length > 2 && (' ' + w.ph).includes(' ' + p)) s = 70;
      if (s < 90 && b.length > 2) w.bone.forEach((_, i) => { const t = w.bone.slice(i).join(''); if (t.startsWith(b)) s = Math.max(s, i ? 50 : 85 - Math.min(20, Math.abs(w.pl.length - p.length) / 4)) });
      if (s < 60 && !isArm(q) && en.length && en.every(x => w.ew.some(y => y.startsWith(x)))) s = 60 + (w.pe.startsWith(p) ? 8 : 0);
      if (s) out.push([s + Math.min(6, w.e.length / 4), w])
    }
    if (!out.length && b.length > 3) for (const w of W) { const j = w.bone.join(''); if (near1(b, j)) out.push([w.e.length, w]) }
    return out.sort((a, b) => b[0] - a[0]).map(x => x[1])
  }

  /* one hymn: its names, then a cell under each book on the shelf */
  const books = w => new Set(w.e.map(e => e.b));
  function cells(w) {
    return D.books.map((b, i) => {
      const all = w.e.filter(e => e.b === i); if (!all.length) return `<i style="grid-column:${2 * i + 2}"></i>`;
      const good = all.filter(e => fits(e, w)), e = (good.length ? good : all)[0];
      return `<i class="${good.length ? 'h' : 'f'}${(good.length || all.length) > 1 ? ' m' : ''}" style="grid-column:${2 * i + 2};${b.css}" title="${esc(b.short)}">${e.p || '↗'}</i>`
    }).join('')
  }
  const row = w => {
    const k = cnt.get(w.i) || 0, on = open === w.i && at === k; cnt.set(w.i, k + 1);
    return `<div class="row${on ? ' on' : ''}" data-w="${w.i}"><button class="name" aria-expanded="${on}"><b>${esc(cap(w.tr))}</b><span class="hy" lang="hy">${esc(w.hy)}</span><span>${esc(w.en)}</span></button><div class="cells" aria-hidden="true">${cells(w)}</div></div>${on ? more(w) : ''}`
  };
  const PLAY = '../yekmalian-patarag/#';      // Yekmalian 1896, each piece at its own address; its page links back here with #piece/…
  const getIt = { free: 'Free online', ask: 'Ask the diocese or its bookstore', library: 'In libraries' };
  /* The free scan of a printed page: its address and its page in the file. Where the address is the file itself it opens there; not every browser obeys, so the number is shown too. */
  function scan(b, p) {
    const s = p && b.scan?.filter(x => x[0] <= p).pop(); if (!s) return [b.link];
    const [, url, by, add] = s, leaf = by ? Math.floor(p / by) + add : 0;
    return [(url || b.link) + (url.endsWith('.pdf') && leaf ? '#page=' + leaf : ''), leaf]
  }
  function says(e) { return [e.o || e.part, e.t && !/tone|mode/.test(e.o) ? 'tone ' + e.t : '', e.v ? D.voices[e.v - 1].toLowerCase() : '', e.a ? D.arrangers[e.a - 1] : ''].filter(Boolean).join(' · ') }
  /* Which books print the same music (catalog/versions.csv). e.m is [group, relation, half steps, the entry it is
     measured from, openings only, remark]; a group is one melody; its oldest book comes first, and the others are measured from it. */
  const STEP = ['', 'a half step', 'a whole step', 'a minor third', 'a major third', 'a fourth', 'a tritone'], key = n => n ? `${STEP[Math.abs(n)]} ${n < 0 ? 'lower' : 'higher'}` : '', but = (...x) => (x = x.filter(Boolean)).length ? ', but ' + x.join(' and ') : '';
  const spot = e => D.books[e.b].short + (e.p ? ', p. ' + e.p : '');
  function music(e, w) {
    if (!e.m) return '';
    const [, r, n, to, , note] = e.m, sure = note[0] !== '?', x = w.e[to];
    if (to < 0 && r === 1) return `Same music as in ${note}${but(key(n))}`;
    /* name the book it was compared with, and the page where that book has the melody more than once */
    const as = x && ' as ' + (x.b === e.b ? `on p. ${x.p} of this book` : 'in ' + (w.e.some(y => y !== x && y.b === x.b && y.m?.[0] === x.m[0]) ? spot(x) : D.books[x.b].short));
    const s = r === 1 ? 'same music' + as + but(key(n)) : r === 2 ? (sure ? 'same melody' : 'probably the same melody') + as + but(key(n), sure && note || /one/i.test(D.voices[e.v - 1]) ? '' : 'set differently') : r === 3 ? `${note === '??' ? 'may resemble' : 'resembles'} ${spot(x)}` : r === 5 ? 'not settled' : r === 6 ? 'nothing to compare it with yet' : '';
    return cap([s, sure ? note : ''].filter(Boolean).join('; '))
  }
  /* the entries of one hymn, sorted into its melodies: [heading, small print, entries] */
  function melodies(w, es) {
    const G = new Map(), once = [], away = [], rest = [];
    for (const e of es) { const r = e.m ? e.m[1] : 7; if (r > 4) rest.push(e); else if (!e.m[0]) away.push(e); else { if (!G.has(e.m[0])) G.set(e.m[0], []); G.get(e.m[0]).push(e) } }
    if (es.length - rest.length < 2 && !away.length) return null;
    const out = [];
    for (const g of G.values()) {
      if (g.length < 2) { once.push(...g); continue }
      const lead = g.find(e => ![1, 2].includes(e.m[1])) || g[0], n = new Set(g.map(e => e.b)).size;
      out.push(['', n > 1 ? n + ' books' : '', [lead, ...g.filter(e => e !== lead)]])
    }
    out.forEach((x, i) => x[0] = out.length > 1 ? 'Melody ' + (i + 1) : once.length ? 'One melody' : 'All one melody');
    if (once.length) out.push([out.length ? 'Other melodies' : 'Different melodies', out.length ? 'each found only once' : 'no two of these are the same', once]);
    if (away.length) out.push(['Same music under another title', '', away]);
    if (rest.length) out.push(['Not compared', '', rest]);
    return out
  }
  function more(w) {
    const es = [...w.e].sort((a, b) => fits(b, w) - fits(a, w) || mine.has(D.books[b.b].key) - mine.has(D.books[a.b].key)), sets = melodies(w, es);
    const line = e => {
      const b = D.books[e.b], [url, leaf] = e.path ? ['https://armenianchurchmusic.org' + e.path] : b.get === 'free' ? scan(b, e.p) : [];
      let what = esc(says(e)) + (e.hy && !/\.\.|…/.test(e.hy) ? ` <em lang="hy">${esc(e.hy)}</em>` : '');
      return `<li><i style="${b.css}"></i><span><button class="t" data-book="${b.key}">${esc(b.short)}</button>${mine.has(b.key) ? ' <em>yours</em>' : ''}</span><span>${e.p ? 'p. ' + e.p : 'online'}</span>${sets ? `<span class="as">${esc(music(e, w))}</span>` : ''}<span>${what}</span><span>${e.y ? `<a href="${PLAY + e.y}">Read and play</a>` : ''}${url ? `<a href="${esc(url)}">${e.path ? 'Score' : 'Free scan'}</a>${leaf ? `<small>PDF page ${leaf}</small>` : ''}` : ''}</span></li>`
    };
    return `<div class="more${sets ? ' sets' : ''}">${sets ? sets.map(([h, s, g]) => `<h4>${h}${s ? `<small>${esc(s)}</small>` : ''}</h4><ul>${g.map(line).join('')}</ul>`).join('') : `<ul>${es.map(line).join('')}</ul>`}
   ${sets && es.some(e => e.m && e.m[1] < 5 && e.m[4]) ? '<p class="note">Some of these were compared by their opening phrases only, so later measures may differ.</p>' : ''}
   ${w.cut ? '<p>Only these first words are given there, so the lines may be different hymns that begin alike.</p>' : ''}
   ${w.inside.length ? `<p>Also sung within: ${w.inside.map(([i, j]) => { const x = W[i], e = x.e[j]; return `<button class="t" data-go="${i}">${esc(cap(x.tr))}</button> (${esc(D.books[e.b].short)}${e.p ? ', p. ' + e.p : ''})` }).join('; ')}</p>` : ''}
   <p><button class="t" data-fix="${w.i}">Copy a note to report a mistake here</button></p></div>`
  }
  const list = (ws, head) => ws.length ? `${head ? `<h3>${head}</h3>` : ''}${ws.map(row).join('')}` : '';

  /* the three views */
  const small = () => matchMedia('(max-width:900px)').matches;
  const local = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) };
  function dayParts() {
    const c = CALENDAR.day(date), named = new Set(c.names.flatMap(n => D.days[n] || [])), on = i => W.some(w => w.e.some(e => e.f.includes(i))), own = new Set([...named].map(i => on(i) || D.feasts[i][5] < 0 ? i : D.feasts[i][5])), wider = [...own].some(i => !named.has(i)), sun = D.feasts.findIndex(f => f[0] === 'sunday'), plainSunday = !own.size && /occasion|sunday/.test(c.occasion || '');
    const slots = SLOTS.map(([g, name]) => { const v = c.propers?.[g]; return { g, name, none: v && !v.length, ws: [...new Set((v || []).map(id => D.propers[id]).filter(Boolean).map(([i]) => i))].map(i => W[i]) } });
    const has = e => own.size ? e.f.some(f => own.has(f)) : plainSunday && e.f.includes(sun) && e.t === String(c.mode);
    const seen = new Set(slots.flatMap(s => s.ws)), rest = W.filter(w => !seen.has(w) && w.e.some(has));
    return { c, own, slots, has, rest, plainSunday, wider }
  }
  function viewDay() {
    const { c, slots, has, rest, plainSunday, own, wider } = dayParts(), kind = { censing: 'tapor' };
    let h = `<h2>${esc(nice(date))}</h2><p>${esc(c.names.join(' · ') || (plainSunday ? 'A Sunday of the Resurrection' : 'No feast of its own in this calendar'))} · tone ${c.mode}</p>
   <div class="bar"><button id="back">Earlier</button><input type="date" id="date" value="${date}" aria-label="Date"><button id="fwd">Later</button><button id="copy">Copy this day’s music list</button></div>`;
    if (c.ask) h += `<p class="note">The sources don’t settle this day’s hymns. Check them with your priest.</p>`;
    if (c.propers) for (const s of slots) {
      const k = D.kinds.findIndex(x => x[0] === (kind[s.g] || s.g)); fits = e => e.k === k;
      h += s.ws.length ? list(s.ws, esc(s.name) + (s.ws.length > 1 ? '<small>choose one</small>' : '')) : `<h3>${esc(s.name)}</h3><p class="note">${s.none ? 'None is sung on this day.' : 'No source names one.'}</p>`
    }
    const by = D.kinds.map((k, i) => [k, rest.filter(w => w.e.find(has).k === i)]).filter(x => x[1].length);
    fits = has;
    if (by.length) h += `<h2 style="margin-top:44px">${c.propers ? 'More for this day' : 'For this day'}</h2><p class="note">${plainSunday ? `Hymns of the Resurrection in tone ${c.mode}, from the daily offices and other books.` : wider ? `No book names this feast by itself. These are for any feast of its kind: ${[...own].map(i => esc(D.feasts[i][2])).join(', ')}.` : 'From the daily offices and other books.'}</p>` + by.map(([k, ws]) => list(ws, esc(k[1]) + `<small>${esc(k[2])}</small>`)).join('');
    else if (!c.propers) h += '<p class="note">Try the nearest Sunday, or choose a feast under All hymns.</p>';
    return h
  }
  const opt = (id, name, items) => `<select id="${id}" aria-label="${name}"><option value="">${name}</option>${items}</select>`, o = (v, n, s) => `<option value="${esc(v)}"${String(s) === String(v) ? ' selected' : ''}>${esc(n)}</option>`;
  function viewHymns() {
    const q = $('q').value.trim(), wide = flt.f === '' ? null : +flt.f, groups = [...new Set(D.feasts.map(f => f[1]))];
    const near = wide === null ? null : new Set([wide, ...D.feasts.map((f, i) => f[5] === wide ? i : -1)]);
    fits = e => (!near || e.f.some(f => near.has(f))) && (flt.k === '' || e.k === +flt.k) && (flt.v === '' || e.v === +flt.v) && (flt.a === '' || e.a === +flt.a) && (!flt.mine || mine.has(D.books[e.b].key));
    let ws = (q ? search(q) : W).filter(w => w.e.some(fits)), on = Object.values(flt).some(x => x !== '' && x !== false);
    let h = `<details class="fil"${on || !small() ? ' open' : ''}><summary>Filter by type, voices, arranger or day</summary><div class="bar">${opt('f-k', 'Any type', D.kinds.map((k, i) => o(i, k[1], flt.k)).join(''))}${opt('f-v', 'Any voices', D.voices.map((v, i) => o(i + 1, v, flt.v)).join(''))}${opt('f-a', 'Any arranger', D.arrangers.map((v, i) => o(i + 1, v, flt.a)).join(''))}${opt('f-f', 'Any day', groups.map(g => `<optgroup label="${esc(g)}">${D.feasts.map((f, i) => f[1] === g ? o(i, f[2], flt.f) : '').join('')}</optgroup>`).join(''))}${mine.size ? `<label class="c"><input type="checkbox" id="f-m"${flt.mine ? ' checked' : ''}> In my books</label>` : ''}${on ? '<button id="clear">Clear</button>' : ''}</div></details>
   <p class="note" role="status">${ws.length.toLocaleString('en-US')} ${ws.length === 1 ? 'hymn' : 'hymns'}${q ? ` for “${esc(q)}”` : ''}${ws.length ? '' : '. Try fewer letters, or only the first word.'}</p>`;
    if (near && !q) { let n = 0; h += D.kinds.map((k, i) => { const g = ws.filter(w => w.e.find(fits).k === i), part = g.slice(0, Math.max(0, shown - n)); n += g.length; return list(part, esc(k[1]) + `<small>${esc(k[2])}</small>`) }).join('') }
    else h += list(ws.slice(0, shown));
    return h + (ws.length > shown ? '<p><button id="next">Show more</button></p>' : '')
  }
  function viewBook(key) {
    const n = D.books.findIndex(b => b.key === key), b = D.books[n]; fits = e => e.b === n;
    const L = W.flatMap(w => w.e.filter(fits).map(e => [e, w])).sort((x, y) => (x[0].p - y[0].p) || (x[0].n - y[0].n));
    let part = null, h = `<h2>${esc(b.title)}</h2>${about(b)}<div class="bar">${tick(b)}</div>`;
    h += `<p class="note">${b.n} pieces in the book’s own order. The other columns show where else each one is.</p>`;
    for (const [e, w] of L.slice(0, shown)) {
      if (e.part && e.part !== part) h += `<h3>${esc(part = e.part)}</h3>`;
      fits = x => x === e; h += row(w)
    }
    return h + (L.length > shown ? '<p><button id="next">Show more</button></p>' : '')
  }
  const tick = b => `<label class="c"><input type="checkbox" data-mine="${b.key}"${mine.has(b.key) ? ' checked' : ''}> I have this book</label>`;
  const about = b => `<p>${esc(b.by)}, ${esc(b.year)} · ${esc(b.music)}</p><p><span class="tag">${getIt[b.get]}.</span> ${esc(b.note)} <a href="${esc(b.link)}">${esc(b.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>${b.key === 'yekmalian-1896' ? ` All of its music is also <a href="${PLAY.slice(0, -1)}">here to read, play and print</a>.` : ''}</p><p class="note">${esc(b.rights)}.</p>`;
  function viewBooks() {
    return `<div class="books">${D.books.map(b => `<article style="${b.css}"><i class="back"></i><div><h3><button class="t" data-book="${b.key}">${esc(b.title)}</button></h3>${about(b)}${tick(b)}</div></article>`).join('')}</div>
   <h3>Also worth knowing</h3><p class="note">Not indexed here.</p><ul class="also">${ALSO.map(([t, n, l]) => `<li><a href="${l}">${t}</a>. ${n}</li>`).join('')}</ul>`
  }

  /* drawing */
  function raise(w) {
    const on = w ? books(w) : null;
    [...$('spines').children].forEach((x, i) => x.classList.toggle('up', !!on && on.has(i)));
  }
  function shelf() { $('spines').innerHTML = D.books.map((b, i) => `<button class="sp${mine.has(b.key) ? ' mine' : ''}" data-book="${b.key}" style="grid-column:${2 * i + 2};--i:${i}" title="${esc(b.title)}, ${esc(b.year)}" aria-label="${esc(b.title)}, ${esc(b.year)}: its contents"><i></i></button>`).join('') }
  function draw() {
    cnt.clear();
    $('main').innerHTML = view === 'day' ? viewDay() : view === 'books' ? viewBooks() : view.startsWith('book-') ? viewBook(view.slice(5)) : viewHymns();
    document.querySelectorAll('nav a').forEach(a => { const h = a.hash.slice(1), on = h === view || h === 'books' && view.startsWith('book-'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') });
    raise(open >= 0 ? W[open] : null)
  }
  function show(w) { flt = { f: '', k: '', v: '', a: '', mine: false }; $('q').value = w.hy.replace(' …', ''); view = 'hymns'; open = w.i; at = 0; history.replaceState(null, '', '#hymns'); draw(); top() }
  function route() { const h = location.hash.slice(1), w = h.startsWith('piece/') && W.find(w => w.e.some(e => e.y === h.slice(6))); if (w) { shown = 80; show(w); return } const v = ['day', 'hymns', 'books'].includes(h) || h.startsWith('book-') && D.books.some(b => 'book-' + b.key === h) ? h : 'hymns'; if (v !== view) { open = -1; shown = v.startsWith('book-') ? 300 : 80 } view = v; draw() }
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h }, top = () => { const y = $('shelf').offsetHeight - stay(); if (scrollY > y) scrollTo(0, y) }, stay = () => Math.round($('spines').offsetHeight * (matchMedia('(max-width:640px)').matches ? .464 : .39)) + 1;
  async function copy(b, t) { try { await navigator.clipboard.writeText(t); b.textContent = 'Copied' } catch { b.insertAdjacentHTML('afterend', `<textarea readonly rows="8" style="width:100%">${esc(t)}</textarea>`) } }
  function dayList() {
    const { c, slots } = dayParts(), kind = { censing: 'tapor' }, L = [nice(date), c.names.join(', '), 'Tone ' + c.mode, ''].filter((x, i) => x || i === 3);
    for (const s of slots) {
      if (!s.ws.length) { L.push(s.name + ': ' + (s.none ? 'none' : 'not known')); continue }
      L.push(s.name + ':'); const k = D.kinds.findIndex(x => x[0] === (kind[s.g] || s.g));
      for (const w of s.ws) { let es = w.e.filter(e => e.k === k); const m = es.filter(e => mine.has(D.books[e.b].key)); if (m.length) es = m; L.push('  ' + cap(w.tr) + ' (' + w.hy + ') ' + [...new Set(es.map(e => D.books[e.b].short + (e.p ? ' p. ' + e.p : ' online')))].join('; ')) }
    }
    return L.join('\n')
  }

  document.addEventListener('click', ev => {
    const t = ev.target, b = t.closest('button,a,input,select,label');
    const bk = t.closest('[data-book]'); if (bk) { go('book-' + bk.dataset.book); top(); return }
    if (t.dataset.go !== undefined) { show(W[t.dataset.go]); return }
    if (t.dataset.fix !== undefined) { const w = W[t.dataset.fix]; copy(t, `Hymn finder correction\n${w.hy} (${cap(w.tr)})\n${w.e.map(e => '- ' + D.books[e.b].short + (e.p ? ', p. ' + e.p : '') + ': ' + says(e)).join('\n')}\nWhat should change: `); return }
    if (b?.id === 'next') { shown += 200; draw(); return }
    if (b?.id === 'clear') { flt = { f: '', k: '', v: '', a: '', mine: false }; draw(); return }
    if (b?.id === 'copy') { copy(b, dayList()); return }
    if (b?.id === 'back' || b?.id === 'fwd') { const s = b.id === 'back' ? -1 : 1; let d = date; for (let i = 0; i < 8; i++) { d = CALENDAR.shift(d, s); const c = CALENDAR.day(d); if (c.propers || c.names.length) break } date = d; open = -1; draw(); $(b.id).focus(); return }
    const r = t.closest('.row'); if (r && !t.closest('a')) {
      const i = +r.dataset.w, rows = [...document.querySelectorAll('.row')], n = rows.indexOf(r), y = r.getBoundingClientRect().top; { const k = rows.slice(0, n).filter(x => x.dataset.w === r.dataset.w).length; open = open === i && at === k ? -1 : i; at = k } draw();
      const now = document.querySelectorAll('.row')[n]; if (now) { scrollBy(0, now.getBoundingClientRect().top - y); now.querySelector('.name').focus({ preventScroll: true }) }
    }
  });
  document.addEventListener('change', ev => {
    const t = ev.target, m = { 'f-f': 'f', 'f-k': 'k', 'f-v': 'v', 'f-a': 'a' }[t.id];
    if (m) { flt[m] = t.value; shown = 80; open = -1; draw(); $(t.id)?.focus() }
    if (t.id === 'f-m') { flt.mine = t.checked; draw(); $('f-m')?.focus() }
    if (t.id === 'date' && t.value) { date = t.value; open = -1; draw() }
    if (t.dataset.mine) { t.checked ? mine.add(t.dataset.mine) : mine.delete(t.dataset.mine); if (!mine.size) flt.mine = false; try { localStorage.setItem(KEEP, JSON.stringify({ mine: [...mine] })) } catch { } shelf() }
  });
  document.addEventListener('pointerover', ev => { if (ev.pointerType === 'mouse' && D) { const r = ev.target.closest('.row'); raise(r ? W[r.dataset.w] : open >= 0 ? W[open] : null) } });
  $('q').addEventListener('input', () => { shown = 80; open = -1; if (view !== 'hymns') { view = 'hymns'; history.replaceState(null, '', '#hymns') } draw() });
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter') { $('q').blur(); top() } });

  D = window.DATA;
  if (!D) $('main').innerHTML = '<p class="note">The index could not be loaded. Reload the page to try again.</p>';
  else {
    D.books.forEach((b, i) => { const [c, t] = LOOK[b.key]; b.css = `--c:${c};--t:${t};--i:${i};` });
    W = D.works.map(([hy, tr, en, es, cut, inside = []], i) => ({ i, hy, tr, en, cut, inside, pl: plain(tr), ph: plain(hy), pe: plain(en), ew: plain(en).split(' '), bone: bones(hy), e: es.map(([b, p, k, f, o = '', part = '', t = '', v = 0, a = 0, hy = '', path = '', n = 0, m = 0, y = '']) => ({ b, p, k, f: f || [], o, part, t, v, a, hy, path, n, m, y })) }));
    const now = new Date(); now.setDate(now.getDate() + (7 - now.getDay()) % 7); date = local(now);
    new ResizeObserver(() => { $('shelf').style.top = stay() - $('shelf').offsetHeight + 'px' }).observe($('shelf'));
    shelf(); view = ''; addEventListener('hashchange', route); route();
  }
}
