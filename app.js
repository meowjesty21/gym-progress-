/* Gym Progress — standalone static app.
   No backend, no account. All data in localStorage (key: gym-progress-v1).
   Starts empty: no logged sets, no personal data. */
(function () {
  'use strict';

  var STORAGE_KEY = 'gym-progress-v1';
  var TAGS = ['pain', 'form', 'tempo', 'grip', 'sleep/fatigue', 'sickness'];
  var DAYS = [
    { code: 'Mon', label: 'Monday — Push (chest, shoulders, triceps)' },
    { code: 'Tue', label: 'Tuesday — Pull (back, traps, biceps)' },
    { code: 'Wed', label: 'Wednesday — Light legs, abs & neck' },
    { code: 'Thu', label: 'Thursday — Upper (chest, back, shoulders)' },
    { code: 'Fri', label: 'Friday — Arms, forearms, traps & neck' },
    { code: 'Cardio', label: 'Cardio — Running (any day)' }
  ];
  // Day of week (0=Sun..6=Sat) -> plan day code. Sat/Sun = rest.
  var DOW_TO_CODE = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri' };

  function defaultMovements() {
    var m = function (id, day, name, sets, repMin, repMax, extra) {
      var o = { id: id, day: day, name: name, sets: sets, repMin: repMin, repMax: repMax,
        type: 'weight', unilateral: false, cable: true };
      if (extra) { for (var k in extra) { o[k] = extra[k]; } }
      return o;
    };
    return [
      // Monday — Push (8)
      m('mon-1', 'Mon', 'Incline Cable Chest Press', 3, 8, 12),
      m('mon-2', 'Mon', 'Mid-Level Cable Fly', 2, 12, 15),
      m('mon-3', 'Mon', 'Low-to-High Cable Fly', 2, 12, 15),
      m('mon-4', 'Mon', 'Single-Arm Cable Lateral Raise', 3, 12, 20, { unilateral: true }),
      m('mon-5', 'Mon', 'Cable Triceps Pushdown', 3, 10, 15),
      m('mon-6', 'Mon', 'Overhead Cable Triceps Extension', 2, 10, 15),
      m('mon-7', 'Mon', 'Rear Delt Cable Fly', 3, 8, 15),
      m('mon-8', 'Mon', 'Front Cable Raise', 3, 8, 15),
      // Tuesday — Pull (6)
      m('tue-1', 'Tue', 'Lat Pulldown', 3, 8, 12),
      m('tue-2', 'Tue', 'Seated Cable Row', 3, 8, 12),
      m('tue-3', 'Tue', 'Straight-Arm Cable Pulldown', 2, 12, 15),
      m('tue-4', 'Tue', 'Cable Face Pull', 2, 12, 20),
      m('tue-5', 'Tue', 'Cable Shrugs', 3, 10, 15),
      m('tue-6', 'Tue', 'Bayesian Cable Curl', 3, 10, 15),
      // Wednesday — Light legs, abs & neck (6)
      m('wed-1', 'Wed', 'Bodyweight Squat', 2, 15, 15, { type: 'bodyweight', cable: false }),
      m('wed-2', 'Wed', 'Standing Calf Raise', 2, 15, 15, { cable: false }),
      m('wed-3', 'Wed', 'Cable Crunch', 3, 12, 15),
      m('wed-4', 'Wed', 'Pallof Press', 2, 12, 12, { unilateral: true }),
      m('wed-5', 'Wed', 'Neck Flexion', 2, 15, 15, { cable: false }),
      m('wed-6', 'Wed', 'Neck Extension', 2, 15, 15, { cable: false }),
      // Thursday — Upper (7). Cable Rear Delt Fly 3x12-20 is a separate
      // movement from Rear Delt Cable Fly 3x8-15.
      m('thu-1', 'Thu', 'Incline Cable Chest Press', 2, 10, 12),
      m('thu-2', 'Thu', 'Close-Grip Lat Pulldown', 3, 10, 12),
      m('thu-3', 'Thu', 'Seated Cable Row', 2, 10, 12),
      m('thu-4', 'Thu', 'Cable Lateral Raise', 3, 12, 20),
      m('thu-5', 'Thu', 'Cable Rear Delt Fly', 3, 12, 20),
      m('thu-6', 'Thu', 'Rear Delt Cable Fly', 3, 8, 15),
      m('thu-7', 'Thu', 'Front Cable Raise', 3, 8, 15),
      // Friday — Arms, forearms, traps & neck (9)
      m('fri-1', 'Fri', 'Cable Hammer Curl', 3, 10, 15),
      m('fri-2', 'Fri', 'Bayesian Cable Curl', 2, 10, 15),
      m('fri-3', 'Fri', 'Sulek-Style Cable Curl', 2, 10, 12),
      m('fri-4', 'Fri', 'Cable Triceps Pushdown', 3, 10, 15),
      m('fri-5', 'Fri', 'Overhead Cable Triceps Extension', 2, 12, 15),
      m('fri-6', 'Fri', 'Cable Wrist Curl', 2, 15, 20),
      m('fri-7', 'Fri', 'Reverse Wrist Curl', 2, 15, 20),
      m('fri-8', 'Fri', 'Cable Shrugs', 2, 12, 15),
      m('fri-9', 'Fri', 'Neck Lateral Flexion', 1, 15, 15, { unilateral: true, cable: false }),
      // Cardio — Running is logged as duration + speed only.
      m('cardio-1', 'Cardio', 'Running', 1, 0, 0, { type: 'running', cable: false })
    ];
  }

  function defaultState() {
    return { settings: { restSeconds: 60 }, movements: defaultMovements(), sets: [] };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { return defaultState(); }
      var s = JSON.parse(raw);
      if (!s || !Array.isArray(s.movements) || !Array.isArray(s.sets)) { return defaultState(); }
      if (!s.settings || typeof s.settings.restSeconds !== 'number') { s.settings = { restSeconds: 60 }; }
      return s;
    } catch (e) { return defaultState(); }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }

  var state = load();
  var selectedMovementId = null;
  var selectedTags = [];
  var calYear = null, calMonth = null, calSelectedDate = null;
  var timerInterval = null, timerRemaining = 0;

  function fmtKg(n) { return Number(n).toFixed(2).replace(/\.?0+$/, ''); }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dayCodeFor(dateISO) {
    var d = new Date(dateISO + 'T12:00:00');
    return DOW_TO_CODE[d.getDay()] || null; // null = Sat/Sun rest
  }
  function movementById(id) {
    for (var i = 0; i < state.movements.length; i++) {
      if (state.movements[i].id === id) { return state.movements[i]; }
    }
    return null;
  }
  function setsFor(movementId, dateISO) {
    return state.sets.filter(function (s) {
      return s.movementId === movementId && (!dateISO || s.date === dateISO);
    });
  }
  function lastSet(movementId, side) {
    var list = state.sets.filter(function (s) {
      return s.movementId === movementId && (!side || side === 'both' || s.side === side);
    });
    return list.length ? list[list.length - 1] : null;
  }
  function repRangeText(mv) {
    if (mv.type === 'running') { return 'duration + speed'; }
    return mv.repMin === mv.repMax ? String(mv.repMin) : mv.repMin + '–' + mv.repMax;
  }

  /* ---------- Double progression ---------- */
  // Up: last set hit repMax at RPE <= 8 and no pain. Down: reps below repMin,
  // or pain. Otherwise hold. Smallest increase is 0.5 kg. Never up on pain.
  function suggestionFor(mv, side) {
    var last = lastSet(mv.id, side);
    if (!last) { return { kind: 'hold', text: 'No sets logged yet — start at a weight you can control for ' + repRangeText(mv) + ' reps.' }; }
    if (mv.type === 'running') {
      return { kind: 'hold', text: 'Last run: ' + last.durationMin + ' min at ' + last.speedKmh + ' km/h. Beat duration or speed when it feels easy.' };
    }
    if (last.tags && last.tags.indexOf('pain') !== -1) {
      return { kind: 'down', text: 'Down — last set was logged with pain. Do not go up. Drop 0.5 kg or hold, and check form.' };
    }
    if (last.reps < mv.repMin) {
      return { kind: 'down', text: 'Down — last set was ' + last.reps + ' reps, below the ' + mv.repMin + ' target. Drop 0.5 kg.' };
    }
    if (last.reps >= mv.repMax && last.rpe <= 8) {
      var next = fmtKg(Number(last.weightKg) + 0.5);
      return { kind: 'up', text: 'Up — last set hit ' + last.reps + ' reps at RPE ' + last.rpe + '. Next target: ' + next + ' kg for ' + repRangeText(mv) + ' reps.' };
    }
    return { kind: 'hold', text: 'Hold — last set was ' + last.weightKg + ' kg × ' + last.reps + ' reps at RPE ' + last.rpe + '. Same weight, aim for the top of the range.' };
  }

  /* ---------- Cable weight picker ---------- */
  function cableTotalKg() {
    var stack = Number($('stackPlates').value || 0);
    var a05 = Number($('addon05').value || 0);
    var a125 = Number($('addon125').value || 0);
    var a25 = Number($('addon25').value || 0);
    var addons = a05 + a125 + a25;
    var total = stack * 5 + a05 * 0.5 + a125 * 1.25 + a25 * 2.5;
    $('totalWeight').textContent = fmtKg(total);
    $('addonWarning').textContent = addons > 4 ? '⚠ Max 4 add-on plates combined — you have ' + addons + '.' : '';
    return total;
  }
  function weightKg() {
    var mv = movementById(selectedMovementId);
    if (!mv || mv.type === 'running') { return 0; }
    if (mv.type === 'bodyweight') { return Number($('directWeight').value || 0); }
    var cable = cableTotalKg();
    var direct = Number($('directWeight').value || 0);
    // Cable picker wins when a stack is set; otherwise use the direct weight.
    return cable > 0 ? cable : direct;
  }

  /* ---------- Log tab ---------- */
  function renderDaySelect() {
    var sel = $('daySelect');
    var current = sel.value || dayCodeFor(todayISO()) || 'Mon';
    sel.innerHTML = DAYS.map(function (d) {
      return '<option value="' + d.code + '"' + (d.code === current ? ' selected' : '') + '>' + esc(d.label) + '</option>';
    }).join('');
    return sel.value;
  }
  function renderMovements() {
    var code = $('daySelect').value;
    var list = state.movements.filter(function (mv) { return mv.day === code; });
    var counts = { Mon: 8, Tue: 6, Wed: 6, Thu: 7, Fri: 9 };
    $('daySummary').textContent = code === 'Cardio'
      ? 'Running — log duration and speed only.'
      : list.length + ' movements · ' + (counts[code] || '') + ' in the plan · Sat–Sun are rest days.';
    var dateISO = $('dateInput').value || todayISO();
    $('movementList').innerHTML = list.map(function (mv) {
      var done = setsFor(mv.id, dateISO).length;
      var label = mv.sets + ' × ' + repRangeText(mv) + (mv.unilateral ? ' / side' : '');
      return '<li><span><strong>' + esc(mv.name) + '</strong><br><span class="muted small">' + esc(label) +
        (done ? ' · ' + done + ' set' + (done > 1 ? 's' : '') + ' logged today' : '') +
        '</span></span><button type="button" data-movement="' + esc(mv.id) + '">Log</button></li>';
    }).join('') || '<li class="muted">No movements on this day yet — add one in the Movements tab.</li>';
    var btns = $('movementList').querySelectorAll('[data-movement]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () { selectMovement(this.getAttribute('data-movement')); });
    }
  }
  function renderTags() {
    $('tagRow').innerHTML = TAGS.map(function (t) {
      var cls = 'tag' + (selectedTags.indexOf(t) !== -1 ? ' selected' : '') + (t === 'pain' ? ' pain' : '');
      return '<button type="button" class="' + cls + '" data-tag="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('');
    var btns = $('tagRow').querySelectorAll('[data-tag]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var t = this.getAttribute('data-tag');
        var ix = selectedTags.indexOf(t);
        if (ix === -1) { selectedTags.push(t); } else { selectedTags.splice(ix, 1); }
        renderTags();
      });
    }
  }
  function renderSetHistory() {
    var mv = movementById(selectedMovementId);
    if (!mv) { return; }
    var dateISO = $('dateInput').value || todayISO();
    var list = setsFor(mv.id, dateISO);
    $('setHistory').innerHTML = list.length ? list.map(function (s) {
      var main = s.type === 'running'
        ? esc(s.durationMin) + ' min at ' + esc(s.speedKmh) + ' km/h'
        : esc(s.weightKg) + ' kg × ' + esc(s.reps) + ' reps · RPE ' + esc(s.rpe);
      var side = s.side && s.side !== 'both' ? ' · ' + esc(s.side) : '';
      var tags = s.tags && s.tags.length ? ' · ' + esc(s.tags.join(', ')) : '';
      var note = s.note ? ' — ' + esc(s.note) : '';
      return '<li>' + main + side + tags + note + '</li>';
    }).join('') : '<li class="muted">No sets logged for this movement today yet.</li>';
  }
  function selectMovement(id) {
    selectedMovementId = id;
    selectedTags = [];
    var mv = movementById(id);
    if (!mv) { return; }
    $('logCard').hidden = false;
    $('logTitle').textContent = 'Log a set — ' + mv.name;
    $('logTarget').textContent = mv.sets + ' × ' + repRangeText(mv) + (mv.unilateral ? ' per side' : '') + (mv.type === 'bodyweight' ? ' · bodyweight' : '');
    var side = $('sideSelect').value;
    var sug = suggestionFor(mv, mv.unilateral ? side : 'both');
    $('suggestion').innerHTML = 'Next target: <span class="pill ' + sug.kind + '">' + sug.kind.toUpperCase() + '</span> ' + esc(sug.text);
    $('weightSection').hidden = mv.type === 'running';
    $('runningSection').hidden = mv.type !== 'running';
    $('repsSection').hidden = mv.type === 'running';
    $('sideSelect').value = mv.unilateral ? 'left' : 'both';
    renderTags();
    renderSetHistory();
    $('logCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function saveSet() {
    var mv = movementById(selectedMovementId);
    if (!mv) { return; }
    var dateISO = $('dateInput').value || todayISO();
    var side = mv.unilateral ? $('sideSelect').value : 'both';
    if (mv.unilateral && side === 'both') { side = 'left'; $('sideSelect').value = 'left'; }
    var entry = { id: 's' + Date.now(), date: dateISO, movementId: mv.id, side: side,
      type: mv.type, tags: selectedTags.slice(), note: $('noteInput').value.trim() };
    if (mv.type === 'running') {
      entry.durationMin = Number($('runDuration').value || 0);
      entry.speedKmh = Number($('runSpeed').value || 0);
      entry.weightKg = 0; entry.reps = 0; entry.rpe = null;
      if (!entry.durationMin) { alert('Enter a duration for the run.'); return; }
    } else {
      entry.weightKg = weightKg();
      entry.reps = Number($('repsInput').value || 0);
      entry.rpe = Number($('rpeInput').value || 8);
      var addons = Number($('addon05').value || 0) + Number($('addon125').value || 0) + Number($('addon25').value || 0);
      if (addons > 4) { alert('Max 4 add-on plates combined.'); return; }
      if (!entry.reps) { alert('Enter reps for this set.'); return; }
    }
    state.sets.push(entry);
    save();
    selectedTags = [];
    $('noteInput').value = '';
    renderTags();
    renderSetHistory();
    renderMovements();
    var sug = suggestionFor(mv, side);
    $('suggestion').innerHTML = 'Next target: <span class="pill ' + sug.kind + '">' + sug.kind.toUpperCase() + '</span> ' + esc(sug.text);
    startTimer();
  }

  function sameAsLast() {
    var mv = movementById(selectedMovementId);
    if (!mv) { return; }
    var side = $('sideSelect').value;
    var last = lastSet(mv.id, mv.unilateral ? side : 'both');
    if (!last) { alert('No previous set for this movement yet.'); return; }
    if (mv.type === 'running') {
      $('runDuration').value = last.durationMin; $('runSpeed').value = last.speedKmh;
    } else {
      $('repsInput').value = last.reps; $('rpeInput').value = last.rpe;
      $('directWeight').value = last.weightKg;
      // Decompose back into the cable picker when it divides cleanly.
      var w = Number(last.weightKg);
      var stack = Math.floor(w / 5); var rem = +(w - stack * 5).toFixed(2);
      $('stackPlates').value = stack;
      $('addon05').value = 0; $('addon125').value = 0; $('addon25').value = 0;
      if (rem === 2.5) { $('addon25').value = 1; }
      else if (rem === 1.25) { $('addon125').value = 1; }
      else if (rem === 0.5) { $('addon05').value = 1; }
      cableTotalKg();
    }
    selectedTags = last.tags ? last.tags.slice() : [];
    $('noteInput').value = last.note || '';
    renderTags();
  }

  /* ---------- Rest timer ---------- */
  function fmtTimer(sec) {
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function startTimer() {
    stopTimer();
    timerRemaining = Number(state.settings.restSeconds) || 60;
    $('timerCard').hidden = false;
    $('timerDisplay').textContent = fmtTimer(timerRemaining);
    $('timerDisplay').classList.remove('done');
    timerInterval = setInterval(function () {
      timerRemaining -= 1;
      if (timerRemaining <= 0) {
        $('timerDisplay').textContent = '00:00';
        $('timerDisplay').classList.add('done');
        stopTimer();
        return;
      }
      $('timerDisplay').textContent = fmtTimer(timerRemaining);
    }, 1000);
  }
  function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }

  /* ---------- Calendar ---------- */
  function renderCalendar() {
    var now = new Date();
    if (calYear === null) { calYear = now.getFullYear(); calMonth = now.getMonth(); }
    if (!calSelectedDate) { calSelectedDate = todayISO(); }
    var first = new Date(calYear, calMonth, 1);
    var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    var monthName = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    $('calTitle').textContent = monthName;
    var html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) {
      return '<div class="dow">' + d + '</div>';
    }).join('');
    for (var i = 0; i < first.getDay(); i++) { html += '<button type="button" class="empty" disabled></button>'; }
    for (var day = 1; day <= daysInMonth; day++) {
      var iso = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      var hasLog = state.sets.some(function (s) { return s.date === iso; });
      var code = dayCodeFor(iso);
      var cls = (hasLog ? ' has-log' : '') + (iso === todayISO() ? ' today' : '') +
        (code ? ' planned' : '') + (iso === calSelectedDate ? ' selected' : '');
      html += '<button type="button" class="' + cls.trim() + '" data-date="' + iso + '">' + day + '</button>';
    }
    $('calGrid').innerHTML = html;
    var btns = $('calGrid').querySelectorAll('[data-date]');
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener('click', function () { calSelectedDate = this.getAttribute('data-date'); renderCalendar(); });
    }
    renderCalendarDay();
  }
  function renderCalendarDay() {
    var iso = calSelectedDate;
    var code = dayCodeFor(iso);
    var d = new Date(iso + 'T12:00:00');
    $('calDayTitle').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var todays = state.sets.filter(function (s) { return s.date === iso; });
    var html = '';
    if (todays.length) {
      html += '<h3>Logged</h3><ul class="set-history">' + todays.map(function (s) {
        var mv = movementById(s.movementId);
        var name = mv ? mv.name : s.movementId;
        var main = s.type === 'running'
          ? s.durationMin + ' min at ' + s.speedKmh + ' km/h'
          : s.weightKg + ' kg × ' + s.reps + ' reps · RPE ' + s.rpe;
        return '<li><strong>' + esc(name) + '</strong> — ' + esc(main) + '</li>';
      }).join('') + '</ul>';
    } else {
      html += '<p class="muted">Nothing logged on this day.</p>';
    }
    if (code) {
      var plan = state.movements.filter(function (mv) { return mv.day === code; });
      html += '<h3>Plan — ' + esc(code) + ' (next targets)</h3><ul class="set-history">' + plan.map(function (mv) {
        var sug = suggestionFor(mv, 'both');
        return '<li><strong>' + esc(mv.name) + '</strong> — ' + mv.sets + ' × ' + repRangeText(mv) +
          ' <span class="pill ' + sug.kind + '">' + sug.kind.toUpperCase() + '</span></li>';
      }).join('') + '</ul>';
    } else {
      html += '<p class="muted">Rest day (Saturday / Sunday).</p>';
    }
    $('calDayDetail').innerHTML = html;
  }

  /* ---------- Movements management ---------- */
  function renderManage() {
    var html = '';
    DAYS.forEach(function (d) {
      var list = state.movements.filter(function (mv) { return mv.day === d.code; });
      html += '<h3>' + esc(d.label) + ' (' + list.length + ')</h3><ul class="movement-list">' + list.map(function (mv) {
        return '<li><span><strong>' + esc(mv.name) + '</strong><br><span class="muted small">' + mv.sets + ' × ' + repRangeText(mv) +
          (mv.unilateral ? ' / side' : '') + (mv.type === 'running' ? ' · running' : '') + '</span></span>' +
          '<button type="button" data-remove="' + esc(mv.id) + '">Remove</button></li>';
      }).join('') + '</ul>';
    });
    $('movementManage').innerHTML = html;
    var btns = $('movementManage').querySelectorAll('[data-remove]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-remove');
        if (!confirm('Remove this movement? Its logged sets stay in history.')) { return; }
        state.movements = state.movements.filter(function (mv) { return mv.id !== id; });
        save(); renderManage(); renderMovements();
      });
    }
  }

  /* ---------- Tabs & wiring ---------- */
  function showTab(name) {
    var tabs = document.querySelectorAll('nav.tabs button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-tab') === name);
    }
    var sections = document.querySelectorAll('section.tab');
    for (var j = 0; j < sections.length; j++) {
      sections[j].classList.toggle('active', sections[j].id === 'tab-' + name);
    }
    if (name === 'calendar') { renderCalendar(); }
    if (name === 'movements') { renderManage(); }
  }

  function init() {
    $('dateInput').value = todayISO();
    $('restSeconds').value = state.settings.restSeconds;
    renderDaySelect();
    renderMovements();
    renderTags();
    renderCalendar();

    var tabBtns = document.querySelectorAll('nav.tabs button');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () { showTab(this.getAttribute('data-tab')); });
    }
    $('daySelect').addEventListener('change', function () { selectedMovementId = null; $('logCard').hidden = true; renderMovements(); });
    $('dateInput').addEventListener('change', function () { renderMovements(); renderSetHistory(); });
    ['stackPlates', 'addon05', 'addon125', 'addon25'].forEach(function (id) {
      $(id).addEventListener('input', cableTotalKg);
    });
    $('sideSelect').addEventListener('change', function () {
      var mv = movementById(selectedMovementId);
      if (mv) {
        var sug = suggestionFor(mv, $('sideSelect').value);
        $('suggestion').innerHTML = 'Next target: <span class="pill ' + sug.kind + '">' + sug.kind.toUpperCase() + '</span> ' + esc(sug.text);
      }
    });
    $('saveSetBtn').addEventListener('click', saveSet);
    $('sameAsLastBtn').addEventListener('click', sameAsLast);
    $('timerStartBtn').addEventListener('click', startTimer);
    $('timerStopBtn').addEventListener('click', stopTimer);
    $('timerResetBtn').addEventListener('click', function () {
      stopTimer();
      timerRemaining = Number(state.settings.restSeconds) || 60;
      $('timerDisplay').textContent = fmtTimer(timerRemaining);
      $('timerDisplay').classList.remove('done');
    });
    $('calPrevBtn').addEventListener('click', function () {
      calMonth -= 1; if (calMonth < 0) { calMonth = 11; calYear -= 1; } renderCalendar();
    });
    $('calNextBtn').addEventListener('click', function () {
      calMonth += 1; if (calMonth > 11) { calMonth = 0; calYear += 1; } renderCalendar();
    });
    $('addMovementBtn').addEventListener('click', function () {
      var name = $('newName').value.trim();
      if (!name) { alert('Give the movement a name.'); return; }
      var mv = { id: 'custom-' + Date.now(), day: $('newDay').value, name: name,
        sets: Number($('newSets').value || 3), repMin: Number($('newRepMin').value || 8),
        repMax: Number($('newRepMax').value || 15), type: $('newType').value,
        unilateral: $('newUnilateral').value === 'yes', cable: $('newType').value === 'weight' };
      state.movements.push(mv);
      save();
      $('newName').value = '';
      renderManage(); renderMovements();
    });
    $('clearDataBtn').addEventListener('click', function () {
      if (!confirm('Erase ALL logged sets? The movement list and settings stay.')) { return; }
      state.sets = [];
      save(); renderMovements(); renderCalendar(); renderSetHistory();
    });
    $('saveSettingsBtn').addEventListener('click', function () {
      var v = Number($('restSeconds').value || 60);
      state.settings.restSeconds = Math.min(600, Math.max(15, v));
      $('restSeconds').value = state.settings.restSeconds;
      save();
      alert('Settings saved. Rest timer is now ' + state.settings.restSeconds + ' seconds.');
    });
    cableTotalKg();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
