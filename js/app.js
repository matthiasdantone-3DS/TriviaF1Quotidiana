/* Trivia F1 Quotidiana — interfaccia e interazioni. */
(function () {
  'use strict';

  var G = window.Game;
  var RULES = window.RULES;
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(id) { return document.getElementById(id); }

  var el = {
    dateText: $('dateText'),
    gameView: $('gameView'),
    resultView: $('resultView'),
    progressText: $('progressText'),
    scoreText: $('scoreText'),
    progressTrack: $('progressTrack'),
    ruleIcon: $('ruleIcon'),
    ruleName: $('ruleName'),
    catChip: $('catChip'),
    questionText: $('questionText'),
    ruleHint: $('ruleHint'),
    options: $('options'),
    feedback: $('feedback'),
    feedbackPts: $('feedbackPts'),
    feedbackTitle: $('feedbackTitle'),
    feedbackText: $('feedbackText'),
    confirmBtn: $('confirmBtn'),
    nextBtn: $('nextBtn'),
    resultTitle: $('resultTitle'),
    scoreRing: $('scoreRing'),
    resultScore: $('resultScore'),
    resultMax: $('resultMax'),
    resultSub: $('resultSub'),
    resultList: $('resultList'),
    shareBtn: $('shareBtn'),
    rulesList: $('rulesList'),
    toast: $('toast')
  };

  var dateKey = '';
  var questions = [];
  var state = null;
  var selected = null;
  var toastTimer = null;

  /* ---------- Avvio ---------- */

  function init() {
    dateKey = G.todayKey();
    questions = G.buildDailyQuestions(dateKey);
    state = restoreState() || newState();

    el.dateText.textContent = G.formatDateIt(dateKey);
    renderRulesList();
    bindEvents();
    render();

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && G.todayKey() !== dateKey) window.location.reload();
    });
  }

  function newState() {
    return {
      date: dateKey,
      questionIds: questions.map(function (q) { return q.id; }),
      answers: [],
      current: 0,
      done: false
    };
  }

  /** Recupera la partita di oggi dal localStorage e ne verifica la coerenza. */
  function restoreState() {
    var saved = G.loadGame(dateKey);
    if (!saved) return null;
    if (saved.questionIds.length !== questions.length) return null;
    for (var i = 0; i < questions.length; i++) {
      if (saved.questionIds[i] !== questions[i].id) return null;
    }
    if (saved.current < 0 || saved.current >= questions.length) return null;
    if (saved.answers.length > questions.length) return null;
    if (saved.answers.length !== saved.current && saved.answers.length !== saved.current + 1) return null;

    var cleanAnswers = [];
    for (i = 0; i < saved.answers.length; i++) {
      var a = saved.answers[i];
      if (!a || typeof a.choice !== 'number' || !isFinite(a.choice)) return null;
      if (a.choice < 0 || a.choice >= questions[i].options.length || Math.floor(a.choice) !== a.choice) return null;
      // I punti si ricalcolano sempre: il salvataggio non può gonfiarli.
      var res = G.scoreAnswer(dateKey, questions[i], a.choice);
      cleanAnswers.push({ choice: a.choice, points: res.points });
    }

    return {
      date: dateKey,
      questionIds: questions.map(function (q) { return q.id; }),
      answers: cleanAnswers,
      current: saved.current,
      done: saved.done === true && cleanAnswers.length === questions.length
    };
  }

  function persist() {
    var ok = G.saveGame(dateKey, state);
    if (!ok && !persist.warned) {
      persist.warned = true;
      showToast('Il salvataggio su questo dispositivo non è disponibile.');
    }
  }

  /* ---------- Regole nella sezione "Come si gioca" ---------- */

  function renderRulesList() {
    el.rulesList.innerHTML = '';
    window.RULE_ORDER.forEach(function (key, i) {
      var r = RULES[key];
      var li = document.createElement('li');
      var head = document.createElement('strong');
      head.textContent = (i + 1) + '. ' + r.name;
      var p = document.createElement('span');
      p.textContent = r.how;
      li.appendChild(head);
      li.appendChild(p);
      el.rulesList.appendChild(li);
    });
  }

  /* ---------- Rendering ---------- */

  function totalPoints() {
    return state.answers.reduce(function (s, a) { return s + a.points; }, 0);
  }

  function render() {
    if (state.done && state.answers.length === questions.length) {
      renderResult();
      return;
    }
    el.resultView.hidden = true;
    el.gameView.hidden = false;
    renderQuestion();
  }

  function updateProgress() {
    var total = questions.length;
    var answeredCount = state.answers.length;
    el.progressText.textContent = 'Domanda ' + (state.current + 1) + ' di ' + total;
    el.scoreText.textContent = 'Punti ' + totalPoints();
    el.progressTrack.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var seg = document.createElement('span');
      seg.className = 'seg';
      if (i < answeredCount) seg.classList.add('is-done');
      if (i === state.current && answeredCount === state.current) seg.classList.add('is-now');
      if (i === state.current && answeredCount > state.current) seg.classList.add('is-current');
      el.progressTrack.appendChild(seg);
    }
    el.progressTrack.setAttribute('aria-label', 'Domanda ' + (state.current + 1) + ' di ' + total);
  }

  function renderQuestion() {
    var q = questions[state.current];
    var answered = state.answers.length > state.current;
    var rule = RULES[q.rule];
    selected = null;

    updateProgress();

    el.ruleIcon.textContent = rule.icon;
    el.ruleName.textContent = rule.name;
    el.catChip.textContent = q.category;
    el.questionText.textContent = q.question;
    el.ruleHint.textContent = rule.hint;

    el.options.innerHTML = '';
    q.options.forEach(function (opt, i) {
      el.options.appendChild(buildOption(q, opt, i));
    });

    if (answered) {
      var a = state.answers[state.current];
      var res = G.scoreAnswer(dateKey, q, a.choice);
      applyAnswered(q, res, a.choice);
      el.confirmBtn.hidden = true;
      el.confirmBtn.disabled = true;
      el.nextBtn.hidden = false;
      el.nextBtn.textContent = state.current === questions.length - 1 ? 'Vedi risultato' : 'Prossima domanda';
    } else {
      el.feedback.hidden = true;
      el.confirmBtn.hidden = false;
      el.confirmBtn.disabled = true;
      el.nextBtn.hidden = true;
    }
  }

  function buildOption(q, opt, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.dataset.index = String(i);

    var key = document.createElement('span');
    key.className = 'option-key';
    key.setAttribute('aria-hidden', 'true');
    key.textContent = LETTERS[i] || String(i + 1);

    var body = document.createElement('span');
    body.className = 'option-body';

    var text = document.createElement('span');
    text.className = 'option-text';
    text.textContent = String(opt);
    body.appendChild(text);

    btn.appendChild(key);
    btn.appendChild(body);
    btn.addEventListener('click', function () { selectOption(i); });
    return btn;
  }

  function selectOption(i) {
    if (state.answers.length > state.current) return;
    selected = i;
    var buttons = el.options.querySelectorAll('.option');
    Array.prototype.forEach.call(buttons, function (btn, idx) {
      var on = idx === i;
      btn.classList.toggle('is-selected', on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    el.confirmBtn.disabled = false;
  }

  function applyAnswered(q, res, choice) {
    var isFactRule = q.rule === 'esatta' || q.rule === 'vero';
    var buttons = el.options.querySelectorAll('.option');
    Array.prototype.forEach.call(buttons, function (btn, i) {
      btn.disabled = true;
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-checked', i === choice ? 'true' : 'false');
      if (i === choice) btn.classList.add('is-choice');
      if (i === res.bestIndex) btn.classList.add('is-best');
      if (isFactRule && i === choice && i !== res.bestIndex) btn.classList.add('is-wrong');

      var body = btn.querySelector('.option-body');
      if (res.notes[i]) {
        var note = document.createElement('span');
        note.className = 'option-note';
        note.textContent = res.notes[i];
        body.appendChild(note);
      }
      if (i === res.bestIndex) {
        var tag = document.createElement('span');
        tag.className = 'option-tag';
        tag.textContent = res.bestLabel;
        btn.appendChild(tag);
      }
    });

    var tier = res.points === 3 ? 'pts-3' : res.points === 2 ? 'pts-2' : res.points === 1 ? 'pts-1' : 'pts-0';
    el.feedback.className = 'feedback ' + tier;
    el.feedback.hidden = false;
    el.feedbackPts.textContent = res.points === 0 ? '+0 punti' : '+' + res.points + (res.points === 1 ? ' punto' : ' punti');
    el.feedbackTitle.textContent = res.points === 3 ? 'Perfetto!' : res.points === 2 ? 'Ottimo!' : res.points === 1 ? 'Quasi!' : 'Niente punti';
    el.feedbackText.textContent = res.explanation;
  }

  /* ---------- Conferma e avanzamento ---------- */

  function onConfirm() {
    if (selected === null) return;
    if (state.answers.length > state.current) return;
    var q = questions[state.current];
    var res = G.scoreAnswer(dateKey, q, selected);
    state.answers[state.current] = { choice: selected, points: res.points };
    persist();
    selected = null;

    // Ridisegna la stessa domanda in modalità "risposta data".
    renderQuestion();

    if (el.feedback.scrollIntoView) {
      el.feedback.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  function onNext() {
    if (state.current < questions.length - 1) {
      state.current += 1;
      selected = null;
      persist();
      render();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      focusQuestion();
    } else {
      state.done = true;
      persist();
      render();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      focusResult();
    }
  }

  function focusQuestion() {
    try { el.questionText.focus({ preventScroll: true }); } catch (e) { /* niente */ }
  }

  function focusResult() {
    try { el.resultTitle.focus({ preventScroll: true }); } catch (e) { /* niente */ }
  }

  /* ---------- Riepilogo ---------- */

  function titleFor(total, max) {
    if (total === max) return 'Giro perfetto!';
    if (total >= 18) return 'Sul tetto del mondo';
    if (total >= 14) return 'Gran podio';
    if (total >= 10) return 'A punti';
    if (total >= 6) return 'Gara in salita';
    return 'Weekend da dimenticare';
  }

  function renderResult() {
    el.gameView.hidden = true;
    el.resultView.hidden = false;

    var max = questions.length * G.MAX_POINTS;
    var total = totalPoints();
    var pct = Math.round(total / max * 100);

    el.scoreRing.style.setProperty('--pct', String(pct));
    el.resultScore.textContent = String(total);
    el.resultMax.textContent = '/' + max;
    el.resultTitle.textContent = titleFor(total, max);
    el.resultSub.textContent = total === max
      ? 'Sette risposte su sette da tre punti: nemmeno il muretto Ferrari poteva fare di meglio.'
      : 'Hai totalizzato ' + total + ' punti su ' + max + ' in ' + questions.length + ' domande. Domani nuove domande, stesse regole.';

    el.resultList.innerHTML = '';
    questions.forEach(function (q, i) {
      var a = state.answers[i];
      var li = document.createElement('li');
      li.className = 'result-item pts-' + a.points;

      var dot = document.createElement('span');
      dot.className = 'result-dot';
      dot.setAttribute('aria-hidden', 'true');

      var info = document.createElement('span');
      info.className = 'result-info';
      var name = document.createElement('strong');
      name.textContent = (i + 1) + ' · ' + RULES[q.rule].name;
      var cat = document.createElement('span');
      cat.className = 'result-cat';
      cat.textContent = q.category;
      info.appendChild(name);
      info.appendChild(cat);

      var pts = document.createElement('span');
      pts.className = 'result-pts';
      pts.textContent = a.points + '/3';

      li.appendChild(dot);
      li.appendChild(info);
      li.appendChild(pts);
      el.resultList.appendChild(li);
    });
  }

  /* ---------- Condivisione ---------- */

  function shareTextValue() {
    return G.buildShareText(dateKey, state.answers, questions);
  }

  function onShare() {
    var text = shareTextValue();
    if (typeof navigator.share === 'function') {
      var data = { title: 'Trivia F1 Quotidiana', text: text };
      try {
        navigator.share(data).then(function () {
          showToast('Risultato condiviso.');
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copyText(text);
        });
      } catch (err) {
        copyText(text);
      }
    } else {
      copyText(text);
    }
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Risultato copiato negli appunti. Incollalo dove vuoi.');
      }).catch(function () {
        legacyCopy(text);
      });
    } else {
      legacyCopy(text);
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) {
      showToast('Risultato copiato negli appunti. Incollalo dove vuoi.');
    } else {
      showToast('Copia automatica non riuscita: copia il testo dalla finestra.');
      window.prompt('Copia il risultato:', text);
    }
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('is-visible');
    }, 2800);
  }

  /* ---------- Eventi ---------- */

  function bindEvents() {
    el.confirmBtn.addEventListener('click', onConfirm);
    el.nextBtn.addEventListener('click', onNext);
    el.shareBtn.addEventListener('click', onShare);

    el.options.addEventListener('keydown', function (ev) {
      if (state.answers.length > state.current) return;
      var keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!(ev.key in keys)) return;
      var buttons = Array.prototype.slice.call(el.options.querySelectorAll('.option'));
      if (!buttons.length) return;
      var currentIdx = buttons.indexOf(document.activeElement);
      if (currentIdx < 0) return;
      ev.preventDefault();
      var next = (currentIdx + keys[ev.key] + buttons.length) % buttons.length;
      buttons[next].focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
