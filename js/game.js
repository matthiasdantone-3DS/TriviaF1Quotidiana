/* Trivia F1 Quotidiana — logica del gioco (senza DOM).
 * Tutto è deterministico: stessa data = stesse domande, stessi punteggi,
 * stesso "pubblico" simulato. Nessun server, nessuna chiave.
 */
(function (global) {
  'use strict';

  var TIMEZONE = 'Europe/Rome';
  var CROWD_SIZE = 1000;
  var MAX_POINTS = 3;
  var STORAGE_PREFIX = 'triviaf1:v1:';

  /* ---------- PRNG deterministico ---------- */

  function hashString(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Data ---------- */

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /** Chiave del giorno (YYYY-MM-DD) nel fuso orario italiano: cambia a mezzanotte. */
  function todayKey(now) {
    var d = now && typeof now.getTime === 'function' ? now : new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(d);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      if (map.year && map.month && map.day) {
        return map.year + '-' + map.month + '-' + map.day;
      }
    } catch (e) { /* fallback sotto */ }
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /** "2026-12-24" -> "24 dicembre 2026" */
  function formatDateIt(dateKey) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey));
    if (!m) return String(dateKey);
    try {
      var dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
      return new Intl.DateTimeFormat('it-IT', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
      }).format(dt);
    } catch (e) {
      return String(dateKey);
    }
  }

  /* ---------- Estrazione quotidiana ---------- */

  /**
   * Sceglie una domanda per ciascuna delle 7 regole, in ordine fisso.
   * La scelta dipende solo dalla data: stessa data = stesse domande.
   */
  function buildDailyQuestions(dateKey, questions, ruleOrder) {
    var list = questions || global.QUESTIONS;
    var order = ruleOrder || global.RULE_ORDER;
    var out = [];
    for (var s = 0; s < order.length; s++) {
      var rule = order[s];
      var pool = list.filter(function (q) { return q.rule === rule; });
      if (!pool.length) throw new Error('Nessuna domanda per la regola: ' + rule);
      var rng = mulberry32(hashString('draw|' + dateKey + '|' + rule));
      var idx = Math.floor(rng() * pool.length) % pool.length;
      out.push(pool[idx]);
    }
    return out;
  }

  /* ---------- Pubblico simulato per "più rara" / "più comune" ---------- */

  /** Conta quanti dei 1.000 giocatori simulati scelgono ogni opzione. */
  function crowdCounts(dateKey, q) {
    var n = q.options.length;
    var rng = mulberry32(hashString('crowd|' + dateKey + '|' + q.id));
    var raw = q.weights.map(function (w) { return w * (0.82 + 0.36 * rng()); });
    var sum = raw.reduce(function (a, b) { return a + b; }, 0);
    var counts = raw.map(function (v) { return Math.max(1, Math.round(v / sum * CROWD_SIZE)); });

    var i, j, k, diff;
    diff = CROWD_SIZE - counts.reduce(function (a, b) { return a + b; }, 0);
    var guard = 0;
    while (diff !== 0 && guard++ < 200) {
      i = 0;
      for (k = 1; k < n; k++) if (counts[k] > counts[i]) i = k;
      var step = diff > 0 ? 1 : -1;
      if (counts[i] + step < 1) break;
      counts[i] += step;
      diff -= step;
    }

    // Evita pareggi: sposta un voto da un'opzione non coinvolta.
    for (var pass = 0; pass < n * 2; pass++) {
      for (i = 0; i < n; i++) {
        for (j = i + 1; j < n; j++) {
          if (counts[i] === counts[j]) {
            var donor = -1;
            for (k = 0; k < n; k++) {
              if (k !== i && k !== j && (donor < 0 || counts[k] > counts[donor])) donor = k;
            }
            if (donor >= 0 && counts[donor] > 2) {
              counts[donor] -= 1;
              counts[j] += 1;
            }
          }
        }
      }
    }
    return counts;
  }

  /** Percentuali intere che sommano esattamente 100 (metodo dei resti maggiori). */
  function percentages(counts) {
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    var base = counts.map(function (c) { return Math.floor(c * 100 / total); });
    var used = base.reduce(function (a, b) { return a + b; }, 0);
    var rem = 100 - used;
    var order = counts.map(function (c, i) {
      return { i: i, frac: c * 100 / total - Math.floor(c * 100 / total) };
    }).sort(function (a, b) { return (b.frac - a.frac) || (a.i - b.i); });
    for (var k = 0; k < rem; k++) base[order[k % order.length].i] += 1;
    return base;
  }

  /* ---------- Punteggio e spiegazione ---------- */

  function argmax(arr) {
    var best = 0;
    for (var i = 1; i < arr.length; i++) if (arr[i] > arr[best]) best = i;
    return best;
  }

  function crowdRankLabel(rule, rank, n) {
    var primary = rule === 'rara' ? 'rara' : 'comune';
    var opposite = rule === 'rara' ? 'comune' : 'rara';
    if (rank === 0) return 'la più ' + primary;
    if (rank === n - 1) return 'la più ' + opposite;
    var ord = ['seconda', 'terza', 'quarta', 'quinta'][rank - 1] || (rank + 'ª');
    return 'la ' + ord + ' più ' + primary;
  }

  function distanceRankLabel(rank, n) {
    if (rank === 0) return 'il più vicino';
    if (rank === n - 1) return 'il più lontano';
    var ord = ['secondo', 'terzo', 'quarto', 'quinto'][rank - 1] || (rank + 'º');
    return 'il ' + ord + ' più vicino';
  }

  function targetText(q) {
    return String(q.target) + (q.unit ? ' ' + q.unit : '');
  }

  /**
   * Calcola il risultato di una risposta.
   * Ritorna { choice, points, max, bestIndex, bestLabel, explanation, notes[] }.
   */
  function scoreAnswer(dateKey, q, choice) {
    var n = q.options.length;
    var notes = q.options.map(function () { return null; });
    var bestIndex = 0;
    var bestLabel = '';
    var points = 0;
    var explanation = '';
    var result = {
      choice: choice, points: 0, max: MAX_POINTS, bestIndex: 0,
      bestLabel: '', explanation: '', notes: notes
    };
    var i, order, rank, best;

    if (q.rule === 'rara' || q.rule === 'comune') {
      var counts = crowdCounts(dateKey, q);
      var pcts = percentages(counts);
      var ascending = q.options.map(function (_, idx) { return idx; })
        .sort(function (a, b) { return (counts[a] - counts[b]) || (a - b); });
      order = q.rule === 'rara' ? ascending : ascending.slice().reverse();
      rank = order.indexOf(choice);
      points = Math.max(0, MAX_POINTS - rank);
      bestIndex = order[0];
      bestLabel = q.rule === 'rara' ? 'La più rara' : 'La più comune';
      notes = q.options.map(function (_, idx) {
        return pcts[idx] + '% · ' + counts[idx] + ' giocatori';
      });
      explanation = 'Tra i 1.000 giocatori di oggi, «' + q.options[bestIndex] + '» è ' +
        crowdRankLabel(q.rule, 0, n) + ' (' + pcts[bestIndex] + '%). La tua scelta «' +
        q.options[choice] + '» è ' + crowdRankLabel(q.rule, rank, n) + ' (' + pcts[choice] + '%). ' + q.fact;
    } else if (q.rule === 'recente') {
      bestIndex = argmax(q.years);
      points = choice === bestIndex ? MAX_POINTS : 0;
      bestLabel = 'La più recente';
      notes = q.years.map(function (y) { return String(y); });
      explanation = 'La più recente è «' + q.options[bestIndex] + '» (' + q.years[bestIndex] + ').';
      if (choice !== bestIndex) {
        explanation += ' Hai scelto «' + q.options[choice] + '» (' + q.years[choice] + ').';
      }
      explanation += ' ' + q.fact;
    } else if (q.rule === 'vicino') {
      var dist = q.options.map(function (v) { return Math.abs(v - q.target); });
      order = q.options.map(function (_, idx) { return idx; })
        .sort(function (a, b) { return (dist[a] - dist[b]) || (a - b); });
      rank = order.indexOf(choice);
      points = Math.max(0, MAX_POINTS - rank);
      bestIndex = order[0];
      bestLabel = 'Il più vicino';
      notes = dist.map(function (d) { return d === 0 ? 'Distanza 0' : 'Distanza ' + d; });
      explanation = 'Il numero giusto era ' + targetText(q) + '. «' + q.options[bestIndex] +
        '» è ' + distanceRankLabel(0, n) + ' (distanza ' + dist[bestIndex] + ').';
      if (choice !== bestIndex) {
        explanation += ' La tua scelta «' + q.options[choice] + '» è ' +
          distanceRankLabel(rank, n) + ' (distanza ' + dist[choice] + ').';
      }
      explanation += ' ' + q.fact;
    } else if (q.rule === 'esatta') {
      bestIndex = q.correct;
      points = choice === bestIndex ? MAX_POINTS : 0;
      bestLabel = 'La risposta esatta';
      explanation = 'La risposta esatta è «' + q.options[bestIndex] + '». ' + q.fact;
    } else if (q.rule === 'vero') {
      bestIndex = q.correct;
      points = choice === bestIndex ? MAX_POINTS : 0;
      bestLabel = 'La risposta esatta';
      explanation = 'L’affermazione è ' + (q.options[bestIndex] === 'Vero' ? 'vera' : 'falsa') + '. ' + q.fact;
    } else if (q.rule === 'lunga') {
      var lens = q.options.map(function (o) { return o.length; });
      bestIndex = argmax(lens);
      points = choice === bestIndex ? MAX_POINTS : 0;
      bestLabel = 'La più lunga';
      notes = lens.map(function (l) { return l + ' caratteri'; });
      explanation = 'La risposta più lunga è «' + q.options[bestIndex] + '» (' + lens[bestIndex] +
        ' caratteri). ' + q.fact;
      best = bestIndex;
    } else {
      throw new Error('Regola sconosciuta: ' + q.rule);
    }

    result.points = points;
    result.bestIndex = bestIndex;
    result.bestLabel = bestLabel;
    result.explanation = explanation;
    result.notes = notes;
    return result;
  }

  /* ---------- Testo da condividere (senza spoiler) ---------- */

  function markFor(points) {
    if (points >= 3) return '🟩';
    if (points === 2) return '🟨';
    if (points === 1) return '🟧';
    return '⬛';
  }

  function buildShareText(dateKey, answers, questions) {
    var total = answers.reduce(function (s, a) { return s + a.points; }, 0);
    var max = answers.length * MAX_POINTS;
    var rules = global.RULES;
    var lines = [];
    lines.push('🏎️ Trivia F1 Quotidiana · ' + formatDateIt(dateKey));
    lines.push(answers.map(function (a) { return markFor(a.points); }).join('') + ' ' + total + '/' + max);
    lines.push('');
    answers.forEach(function (a, i) {
      var ruleName = rules[questions[i].rule] ? rules[questions[i].rule].name : questions[i].rule;
      lines.push((i + 1) + '. ' + ruleName + ': ' + a.points + '/3');
    });
    if (global.SITE_URL) {
      lines.push('');
      lines.push('Gioca anche tu: ' + global.SITE_URL);
    }
    return lines.join('\n');
  }

  /* ---------- Salvataggio locale ---------- */

  function storageKey(dateKey) {
    return STORAGE_PREFIX + dateKey;
  }

  function saveGame(dateKey, state) {
    try {
      global.localStorage.setItem(storageKey(dateKey), JSON.stringify(state));
      // Tieni solo la partita di oggi.
      for (var i = global.localStorage.length - 1; i >= 0; i--) {
        var k = global.localStorage.key(i);
        if (k && k.indexOf(STORAGE_PREFIX) === 0 && k !== storageKey(dateKey)) {
          global.localStorage.removeItem(k);
        }
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadGame(dateKey) {
    try {
      var raw = global.localStorage.getItem(storageKey(dateKey));
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.date !== dateKey) return null;
      if (!Array.isArray(s.questionIds) || !Array.isArray(s.answers)) return null;
      if (typeof s.current !== 'number') return null;
      return s;
    } catch (e) {
      return null;
    }
  }

  function clearSavedGame(dateKey) {
    try {
      global.localStorage.removeItem(storageKey(dateKey));
    } catch (e) { /* niente */ }
  }

  global.Game = {
    TIMEZONE: TIMEZONE,
    CROWD_SIZE: CROWD_SIZE,
    MAX_POINTS: MAX_POINTS,
    STORAGE_PREFIX: STORAGE_PREFIX,
    hashString: hashString,
    mulberry32: mulberry32,
    todayKey: todayKey,
    formatDateIt: formatDateIt,
    buildDailyQuestions: buildDailyQuestions,
    crowdCounts: crowdCounts,
    percentages: percentages,
    scoreAnswer: scoreAnswer,
    buildShareText: buildShareText,
    saveGame: saveGame,
    loadGame: loadGame,
    clearSavedGame: clearSavedGame
  };
})(typeof window !== 'undefined' ? window : globalThis);
