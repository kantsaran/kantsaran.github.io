// The church calendar, worked out from the date: the Sunday or feast, the tone of the day and the hymns proper to it.
// CALENDAR.day('2027-01-03') → { names, mode, occasion, propers, ask }
//   names     what the day is called, most important first; empty for a weekday with nothing in this calendar
//   mode      1–8, the tone of the day (a feast's own hymn may be in another)
//   occasion  the kind of day, or null
//   propers   { type of hymn: [ids in data.js] }, the first the usual choice. An empty list means none is sung;
//             a missing type means that no source names it
//   ask       true when the sources don't settle the day's hymns
(function (root) {
  'use strict';
  const DAY = 86400000;
  // Days are UTC midnights throughout, so no time zone or clock change can shift one.
  const at = (y, m, d) => Date.UTC(y, m - 1, d);
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? at(+m[1], +m[2], +m[3]) : null; };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const dow = t => new Date(t).getUTCDay();
  function easter(y) {                                       // Gregorian
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
    return at(y, Math.floor(q / 31), q % 31 + 1);
  }
  const nearestSunday = t => { const w = dow(t); return t + (w <= 3 ? -w : 7 - w) * DAY; };
  // Easter is mode 1 and the mode moves on one a day, starting again at mode 8 on Poon Paregentan.
  function modeOf(t) {
    const y = new Date(t).getUTCFullYear();
    let E = easter(y);
    if (t < E - 49 * DAY) E = easter(y - 1);
    return ((Math.round((t - E) / DAY) % 8) + 8) % 8 + 1;
  }
  const NTH = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh'];
  const RESURRECTION = ['meghedi-harootyan-1', 'meghedi-harootyan-2', 'meghedi-harootyan-3', 'meghedi-harootyan-yegeghetsvo', 'meghedi-aysor-unt-zorus'];
  const CROSS = ['meghedi-veratsman-surpo-khachi', 'meghedi-dagh-khachi-1', 'meghedi-dagh-khachi-2', 'meghedi-dagh-khachi-3', 'meghedi-dagh-khachi-4'];
  const AVEDYATS = ['meghedi-avedyats-1', 'meghedi-avedyats-2'], MARY = ['meghedi-dagh-avedyats', 'meghedi-dagh-asdvadzadzna'];
  const PAREKH = ['parekhosootyamp', 'tapori-gyooragei', 'parekhosootyamp-v2'];
  const BY_MODE = { 1: ['harootyan-mode8'], 8: ['harootyan-mode8'], 4: ['harootyan-mode4'], 6: ['harootyan-mode6a', 'harootyan-mode6b'], 7: ['harootyan-mode7a', 'harootyan-mode7b'] };
  const sundayTapori = m => PAREKH.concat((BY_MODE[m] || []).map(x => 'tapori-' + x));
  // A feast's set: the part of each id after its group's prefix, 'none' where nothing is sung, null where unknown.
  function set(zham, jash, alel, hag, megh, tap) {
    const p = {}, put = (group, prefix, v) => { if (v == null) return; p[group] = v === 'none' ? [] : [].concat(v).map(x => x.startsWith(prefix) || PAREKH.includes(x) ? x : prefix + x); };
    put('zhamamood', 'zhamamood-', zham); put('jashoo', 'jashoo-', jash); put('alelooya', 'alelooya-', alel);
    put('hagiody', 'hagiody-', hag); put('meghedi', 'meghedi-', megh); put('censing', 'tapori-', tap);
    return p;
  }
  const LENT = ['Poon Paregentan', 'Sunday of the Expulsion', 'Sunday of the Prodigal Son', 'Sunday of the Steward', 'Sunday of the Judge', 'Sunday of the Advent'];

  function day(s) {
    const t = parse(s); if (t == null) return null;
    const D = new Date(t), y = D.getUTCFullYear(), md = (D.getUTCMonth() + 1) * 100 + D.getUTCDate(), sunday = dow(t) === 0;
    const E = easter(y), o = Math.round((t - E) / DAY), m = modeOf(t);
    const A = nearestSunday(at(y, 8, 15)), X = nearestSunday(at(y, 9, 14)), H = nearestSunday(at(y, 11, 18));
    const since = u => Math.round((t - u) / DAY);
    const names = []; let propers = null, occasion = null, ask = false;
    const feast = (name, occ, p) => { names.push(name); occasion = occ; propers = p; };
    const eastertide = tap => set('zadgi-yev-hinants', ['zadgi-yev-hinants', 'zadgi'], 'zadgi-yev-hinants', 'ov-eh-vorbes-der', RESURRECTION, tap);

    // Feasts with hymns of their own.
    if (md === 105) feast('Eve of the Nativity and Theophany', 'theophany', set('dznuntyan-jrakalooytsi', ['dznuntyan-jrakalooyts-vol1', 'dznuntyan-jrakalooyts'], 'dznuntyan-jrakalooytsi', 'pazmootyoonk', 'none', 'none'));
    else if (md === 106) feast('Nativity and Theophany of our Lord', 'theophany', set('dznuntyan', ['dznuntyan-vol1', 'dznuntyan'], 'dznuntyan', 'pazmootyoonk', AVEDYATS, 'dznuntyan'));
    else if (md >= 107 && md <= 113) {
      const name = NTH[md - 105] + ' Day of the Nativity' + (md === 113 ? ', the Naming of our Lord' : '');
      if (sunday) feast(name, 'theophany', set(['dznuntyan-jrakalooytsi', 'dznuntyan'], ['dznuntyan-vol1', 'dznuntyan'], 'dznuntyan', 'pazmootyoonk', AVEDYATS, ['dznuntyan'].concat(PAREKH)));
      else names.push(name);
      if (sunday) ask = true;
    } else if (md === 214 && (o < -49 || sunday)) {
      feast('Presentation of the Lord to the Temple', 'coming', set('dyarnuntarachi', 'dzaghgazarti', 'dyarnuntarachin', 'pazmootyoonk', 'dyarnuntarachi', PAREKH));
      if (o >= -49) { names.push(o === -49 ? LENT[0] : NTH[(o + 56) / 7] + ' Sunday of Great Lent, ' + LENT[(o + 49) / 7]); propers.meghedi = ['meghedi-dyarnuntarachi'].concat(RESURRECTION); propers.censing = PAREKH.concat('tapori-harootyan-mode8'); ask = true; }
    } else if (md === 214) { names.push('Presentation of the Lord to the Temple'); ask = true; }
    else if (o === -54) feast('Holy Ghevontyan Priests', 'cross', set('vartanants', null, null, ['vasun-hishadagi', 'surpootyoon'], null, PAREKH));
    else if (o === -52) feast('St. Vartan and his Companions (Vartanants)', 'cross', set('vartanants', 'vartanants', 'vartanants', 'vasun-hishadagi', 'mardirosats', 'vartanants'));
    else if (sunday && o >= -49 && o <= -14) {
      const n = (o + 56) / 7;
      feast(n === 1 ? LENT[0] : LENT[n - 1], 'lent', set('medzi-bahots-yev-khachi', 'medzi-bahots-' + n, 'medzi-bahots', ['hreshdagayin', 'vasun-hishadagi'], 'none', 'none'));
      names.push(NTH[n] + ' Sunday of Great Lent');
    } else if (o === -8) { feast('Remembrance of Lazarus', 'lent', set(null, 'hishadag-ghazaroo', null, null, null, null)); ask = true; }
    else if (o === -7) feast('Palm Sunday', 'coming', set('dzaghgazarti', 'dzaghgazarti', 'dzaghgazarti', 'hreshdagayin', 'dzaghgazarti', 'dzaghgazarti'));
    else if (o === -3) { feast('Great Thursday', 'lent', set(null, 'avak-hinkshapti', null, 'vor-i-vera-nusdis', 'none', 'none')); ask = true; }
    else if (o === -1) feast('Eve of Easter', 'sunday', Object.assign(eastertide('none'), { alelooya: ['alelooya-harootyan', 'alelooya-zadgi-yev-hinants'], meghedi: [] }));
    else if (o === 0) feast('Easter Sunday', 'easter', eastertide('soorp-zadgi'));
    else if (sunday && o > 0 && o <= 35) {
      feast(['New Sunday', 'Sunday of the World Church (Green Sunday)', 'Red Sunday', 'Apparition of the Holy Cross', 'Sixth Sunday of Eastertide'][o / 7 - 1], 'sunday', eastertide(sundayTapori(m)));
      if (o < 35) names.push(NTH[o / 7 + 1] + ' Sunday of Eastertide');
    } else if (o === 39) feast('Ascension of our Lord', 'ascension', set('hampartsman', 'hampartsman', 'hampartsman', 'ov-eh-vorbes-der', 'hampartsman', 'hampartsman'));
    else if (o === 42) feast('Second Palm Sunday', 'ascension', set('hampartsman', 'yergrort-dzaghgazarti', 'hampartsman', 'ov-eh-vorbes-der', 'aysor-unt-zorus', PAREKH));
    else if (o === 49) feast('Pentecost', 'pentecost', set('hokekalusdyan', 'hokekalusdyan', 'hokekalusdyan', 'hreshdagayin', 'hampartsman', 'hokekalusdyan'));
    else if (o === 63) feast('Holy Echmiadzin', 'cross', set('yegeghetsvo', 'echmiadzin', 'yegeghetsvo', 'hreshdagayin', RESURRECTION, 'echmiadzin'));
    else if (o === 98) feast('Transfiguration of our Lord (Vartavar)', 'transfiguration', set('vartavari', 'vartavari', 'vartavari', 'pazmootyoonk', ['vartavari-1', 'vartavari-2'], 'vartavari'));
    else if (t === A) feast('Assumption of the Mother of God', 'assumption', set('dznuntyan-jrakalooytsi', 'verapokhman', 'verapokhman', 'pazmootyoonk', MARY, 'verapokhman'));
    else if (since(A) === 7) feast('Second Sunday after the Assumption', 'assumption', set('dznuntyan', 'verapokhman-yergrort-avoorn', 'verapokhman', 'pazmootyoonk', MARY, ['verapokhman', 'gtsort-verapokhman']));
    else if (t === X) feast('Exaltation of the Holy Cross', 'cross', set('medzi-bahots-yev-khachi', 'khachveratsi', 'khachi', 'ov-eh-vorbes-der', CROSS, 'veratsman'));
    else if (since(X) === 14) feast('Holy Cross of Varak', 'cross', set('medzi-bahots-yev-khachi', 'varaka-khachi', 'khachi', 'ov-eh-vorbes-der', CROSS.concat(RESURRECTION), ['varaka'].concat(PAREKH)));
    else if (since(X) === 42) feast('Discovery of the Holy Cross', 'cross', set('medzi-bahots-yev-khachi', 'kyood-khachi', 'khachi', 'ov-eh-vorbes-der', RESURRECTION.concat(CROSS), 'kyood-khachi'));
    else if (since(X) === 27 || o === 81) {
      feast('Holy Translators' + (o === 81 ? ', Sts. Sahag and Mesrob' : ''), 'cross', set(null, 'tarkmanchats', 'hayrabedats-yev-tarkmanchats', 'amenagal-yes-der', null, 'tarkmanchats'));
      ask = true;
    } else if (md === 407 && !sunday && (o < -7 || o > 0)) {
      feast('Annunciation to the Mother of God', 'sunday', set(null, 'avedman', null, 'pazmootyoonk', AVEDYATS.concat(MARY[0]), null));
      ask = true;
    } else if (md === 1121 && sunday) {
      feast('Presentation of the Mother of God', 'sunday', set('dznuntyan', null, 'harootyan', 'pazmootyoonk', AVEDYATS.concat(MARY), 'verapokhman'));
      ask = true;
    } else if (sunday) {
      occasion = 'sunday';
      propers = set('harootyan', 'harootyan-mode' + m, 'harootyan', 'hreshdagayin', RESURRECTION, sundayTapori(m));
    }

    // The numbered Sundays, the eves of fasts, and feasts that only add their name.
    if (sunday) {
      const advent = [H, nearestSunday(at(y - 1, 11, 18))].map(h => since(h) / 7).find(k => k > 0 && k < 8);
      if (md > 113 && o < -49 && md !== 214) names.push(NTH[Math.floor((t - at(y, 1, 7)) / DAY / 7)] + ' Sunday after the Nativity');
      if (o === -70 && md > 113) names.push('Paregentan of the Fast of the Catechumens');
      if (o > 49 && o < 91 && o !== 63) names.push(NTH[o / 7 - 7] + ' Sunday after Pentecost');
      if (o === 56) names.push('Remembrance of the Prophet Elijah');
      if (o === 84) names.push('Discovery of the Jewel Box of the Mother of God');
      if (o === 91) names.push('Paregentan of the Fast of the Transfiguration');
      if (o > 98 && t < A) { names.push(NTH[(o - 98) / 7 + 1] + ' Sunday after the Transfiguration'); if (since(A) === -7) names.push('Paregentan of the Fast of the Assumption'); }
      if (since(A) > 7 && t < X) { names.push(NTH[since(A) / 7 + 1] + ' Sunday after the Assumption'); if (since(A) === 14) names.push('Discovery of the Belt of the Mother of God'); if (since(X) === -7) names.push('Paregentan of the Fast of the Exaltation'); }
      const k = since(X) / 7;
      if (k > 0 && t <= H && k !== 2 && k !== 6) names.push(NTH[k + 1] + ' Sunday of the Holy Cross');
      if (k === 1) names.push('Paregentan of the Fast of Varak');
      if (t === H) names.push('Paregentan of the Fast of Advent');
      if (advent && (md > 1100 || md < 105)) names.push(NTH[advent] + ' Sunday of Advent');
    }
    const only = { 407: 'Annunciation to the Mother of God', 908: 'Nativity of the Mother of God', 1121: 'Presentation of the Mother of God', 1209: 'Conception of the Mother of God' }[md];
    if (only && !names.includes(only)) {
      names.push(only);
      if (!(md === 407 && sunday && o > 0)) ask = true;
    }
    return { names, mode: m, occasion, propers, ask };
  }
  const shift = (s, n) => iso(parse(s) + n * DAY);
  root.CALENDAR = { day, shift };
})(window);
