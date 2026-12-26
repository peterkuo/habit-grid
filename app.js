'use strict';

(function () {
  const el = id => document.getElementById(id);
  const LANG_KEY = 'habit-grid.language';
  const DATA_KEY = 'habit-grid.data.v1';

  const COLORS = [
    { id: 'forest', hex: '#345747', ramp: ['#cfe0d5', '#9bc0aa', '#5d8f72', '#345747'] },
    { id: 'slate', hex: '#3b5d7a', ramp: ['#d2dfe9', '#9eb8cd', '#6589a6', '#3b5d7a'] },
    { id: 'teal', hex: '#2e6f6e', ramp: ['#cde3e2', '#95c2c0', '#589795', '#2e6f6e'] },
    { id: 'ochre', hex: '#9c772e', ramp: ['#eadfc7', '#d2bc88', '#b79753', '#9c772e'] },
    { id: 'terracotta', hex: '#a85a3a', ramp: ['#edd5cb', '#d8a591', '#c17d63', '#a85a3a'] },
    { id: 'plum', hex: '#6b4c6e', ramp: ['#e1d7e2', '#bfa8c2', '#937396', '#6b4c6e'] }
  ];
  const colorById = id => COLORS.find(c => c.id === id) || COLORS[0];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* Local timezone-safe date helpers */
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }
  function formatDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function parseDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
    if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) {
      return null;
    }
    return d;
  }
  function addDays(dateStr, delta) {
    const d = parseDate(dateStr);
    if (!d) return todayStr();
    d.setDate(d.getDate() + delta);
    return formatDate(d);
  }
  function todayStr() {
    return formatDate(new Date());
  }
  function mondayIndex(d) {
    const day = d.getDay();
    return day === 0 ? 6 : day - 1;
  }

  /* Deterministic pseudo-random helper for lively sample data */
  function seededNoise(seed) {
    let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeSampleData(today) {
    const specs = [
      { id: 'sample-walk', sampleKey: 'sample1', color: 'forest', goal: 7, rate: 0.78, tail: 12 },
      { id: 'sample-read', sampleKey: 'sample2', color: 'slate', goal: 6, rate: 0.68, tail: 5 },
      { id: 'sample-focus', sampleKey: 'sample3', color: 'ochre', goal: 5, rate: 0.62, tail: 3 },
      { id: 'sample-water', sampleKey: 'sample4', color: 'teal', goal: 7, rate: 0.84, tail: 16 },
      { id: 'sample-stretch', sampleKey: 'sample5', color: 'terracotta', goal: 5, rate: 0.56, tail: 0 }
    ];
    const habits = specs.map((s, idx) => ({
      id: s.id,
      name: '',
      note: '',
      sampleKey: s.sampleKey,
      color: s.color,
      goal: s.goal,
      createdAt: addDays(today, -150),
      order: idx
    }));
    const records = {};
    specs.forEach((s, hIdx) => {
      const days = {};
      for (let back = 148; back >= 0; back--) {
        const ds = addDays(today, -back);
        if (back === 0) {
          if (hIdx === 0 || hIdx === 3) days[ds] = 1;
          continue;
        }
        if (back <= s.tail) {
          days[ds] = 1;
          continue;
        }
        const wave = 0.08 * Math.sin((back + hIdx * 11) / 14);
        const r = seededNoise((back + 7) * (hIdx + 3) + 17);
        if (r < s.rate + wave) days[ds] = 1;
      }
      records[s.id] = days;
    });
    return { schema: 1, isSample: true, habits, records };
  }

  function sanitizeData(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!Array.isArray(raw.habits)) return null;
    const seen = new Set();
    const habits = [];
    for (let i = 0; i < raw.habits.length; i++) {
      const item = raw.habits[i];
      if (!item || typeof item !== 'object') continue;
      const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 64) : '';
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const sampleKey = typeof item.sampleKey === 'string' && /^sample[1-5]$/.test(item.sampleKey) ? item.sampleKey : '';
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 60) : '';
      if (!name && !sampleKey) continue;
      const note = typeof item.note === 'string' ? item.note.trim().slice(0, 80) : '';
      const color = COLORS.some(c => c.id === item.color) ? item.color : COLORS[i % COLORS.length].id;
      const goalNum = Number(item.goal);
      const goal = Number.isInteger(goalNum) && goalNum >= 1 && goalNum <= 7 ? goalNum : 7;
      const createdAt = typeof item.createdAt === 'string' && DATE_RE.test(item.createdAt) ? item.createdAt : todayStr();
      habits.push({ id, name, note, sampleKey, color, goal, createdAt, order: habits.length });
    }
    const records = {};
    const rawRec = raw.records && typeof raw.records === 'object' && !Array.isArray(raw.records) ? raw.records : {};
    for (const h of habits) {
      const map = {};
      const sourceMap = rawRec[h.id];
      if (sourceMap && typeof sourceMap === 'object' && !Array.isArray(sourceMap)) {
        for (const key of Object.keys(sourceMap)) {
          if (DATE_RE.test(key) && sourceMap[key]) map[key] = 1;
        }
      } else if (Array.isArray(sourceMap)) {
        for (const key of sourceMap) {
          if (typeof key === 'string' && DATE_RE.test(key)) map[key] = 1;
        }
      }
      records[h.id] = map;
    }
    return { schema: 1, isSample: Boolean(raw.isSample), habits, records };
  }

  function loadStoredData() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        const parsed = sanitizeData(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch { /* Recover safely with sample data if storage is unavailable or corrupted. */ }
    const fresh = makeSampleData(todayStr());
    persistData(fresh);
    return fresh;
  }

  function persistData(obj) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(obj));
    } catch { /* Non-fatal in private browsing or full quota. */ }
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* Language & Translations */
  const languageSelect = el('language');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }
  function tr(key, vars) {
    const lang = currentLang();
    const pack = messages[lang] || messages.en;
    let out = pack[key] ?? messages.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll('{' + k + '}', String(v));
      }
    }
    return out;
  }
  function habitDisplayName(h) {
    return h.name || (h.sampleKey ? tr(h.sampleKey + 'Name') : '');
  }
  function habitDisplayNote(h) {
    return h.note || (h.sampleKey ? tr(h.sampleKey + 'Note') : '');
  }

  /* Toast */
  const toast = el('toast');
  let toastTimer = 0;
  function showToast(message, durationMs = 1900) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = String(message ?? '');
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, durationMs);
  }

  /* State */
  let data = loadStoredData();
  let today = todayStr();
  let selectedDate = today;
  let viewYear = Number(today.slice(0, 4));
  let focusedHabitId = null;
  let editingHabitId = null;
  let selectedColorId = COLORS[0].id;
  let undoSnapshot = null;
  let pendingImport = null;
  let hasAutoScrolled = false;

  function pushUndo() {
    undoSnapshot = cloneData(data);
    el('undoBtn').disabled = false;
  }

  function applyUndo() {
    if (!undoSnapshot) return;
    data = undoSnapshot;
    undoSnapshot = null;
    el('undoBtn').disabled = true;
    if (focusedHabitId && !data.habits.some(h => h.id === focusedHabitId)) {
      focusedHabitId = null;
    }
    persistData(data);
    render();
    showToast(tr('toastUndone'));
  }

  /* Streak & Stats calculations */
  function currentStreakOf(habitId) {
    const map = data.records[habitId] || {};
    let cursor = today;
    if (!map[cursor]) cursor = addDays(today, -1);
    let streak = 0;
    while (map[cursor]) {
      streak++;
      cursor = addDays(cursor, -1);
      if (streak > 4000) break;
    }
    return streak;
  }

  function bestStreakOf(habitId) {
    const map = data.records[habitId] || {};
    const dates = Object.keys(map).filter(k => map[k] && k <= today).sort();
    let best = 0;
    let run = 0;
    let prev = '';
    for (const ds of dates) {
      if (prev && addDays(prev, 1) === ds) run++;
      else run = 1;
      if (run > best) best = run;
      prev = ds;
    }
    return best;
  }

  function totalCountOf(habitId) {
    const map = data.records[habitId] || {};
    let count = 0;
    for (const k of Object.keys(map)) {
      if (map[k] && k <= today) count++;
    }
    return count;
  }

  function formatDisplayDate(dateStr, lang) {
    const d = parseDate(dateStr);
    if (!d) return dateStr;
    try {
      return new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric', weekday: 'short' }).format(d);
    } catch {
      return dateStr;
    }
  }

  function formatShortMonth(year, monthIndex, lang) {
    try {
      return new Intl.DateTimeFormat(lang, { month: 'short' }).format(new Date(year, monthIndex, 1, 12));
    } catch {
      return String(monthIndex + 1);
    }
  }

  function levelForDate(dateStr, habitId) {
    if (habitId) {
      return data.records[habitId]?.[dateStr] ? 4 : 0;
    }
    const total = data.habits.length;
    if (total === 0) return 0;
    let done = 0;
    for (const h of data.habits) {
      if (data.records[h.id]?.[dateStr]) done++;
    }
    if (done === 0) return 0;
    const ratio = done / total;
    if (ratio >= 0.99) return 4;
    if (ratio >= 0.66) return 3;
    if (ratio >= 0.34) return 2;
    return 1;
  }

  function countDoneOnDate(dateStr) {
    let done = 0;
    for (const h of data.habits) {
      if (data.records[h.id]?.[dateStr]) done++;
    }
    return done;
  }

  /* Rendering */
  function createSvg(paths, size = 18, strokeWidth = 2) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const d of paths) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function renderSummary() {
    const total = data.habits.length;
    const doneSelected = countDoneOnDate(selectedDate);
    el('kpiToday').textContent = doneSelected + '/' + total;

    let bestActive = 0;
    for (const h of data.habits) {
      const s = currentStreakOf(h.id);
      if (s > bestActive) bestActive = s;
    }
    el('kpiStreak').textContent = bestActive + ' ' + tr('streakUnit');

    const yearPrefix = viewYear + '-';
    let yearTotal = 0;
    if (focusedHabitId && data.records[focusedHabitId]) {
      for (const k of Object.keys(data.records[focusedHabitId])) {
        if (k.startsWith(yearPrefix) && data.records[focusedHabitId][k] && k <= today) yearTotal++;
      }
    } else {
      for (const h of data.habits) {
        const rec = data.records[h.id] || {};
        for (const k of Object.keys(rec)) {
          if (k.startsWith(yearPrefix) && rec[k] && k <= today) yearTotal++;
        }
      }
    }
    el('kpiYear').textContent = String(yearTotal);

    const lang = currentLang();
    el('dateLabel').textContent = formatDisplayDate(selectedDate, lang);
    el('nextDayBtn').disabled = selectedDate >= today;
    el('jumpTodayBtn').hidden = selectedDate === today;
    el('undoBtn').disabled = !undoSnapshot;
  }

  function renderHeatmap() {
    const lang = currentLang();
    const focused = focusedHabitId ? data.habits.find(h => h.id === focusedHabitId) : null;
    if (!focused) focusedHabitId = null;

    const titleEl = el('heatmapTitle');
    const dotEl = el('heatmapDot');
    const showAllBtn = el('showAllBtn');
    const gridEl = el('heatmapGrid');
    const legendEl = document.querySelector('.legend');

    if (focused) {
      const c = colorById(focused.color);
      titleEl.textContent = habitDisplayName(focused);
      dotEl.hidden = false;
      dotEl.style.background = c.hex;
      showAllBtn.hidden = false;
      gridEl.style.setProperty('--hm-1', c.ramp[0]);
      gridEl.style.setProperty('--hm-2', c.ramp[1]);
      gridEl.style.setProperty('--hm-3', c.ramp[2]);
      gridEl.style.setProperty('--hm-4', c.ramp[3]);
      if (legendEl) {
        legendEl.style.setProperty('--hm-1', c.ramp[0]);
        legendEl.style.setProperty('--hm-2', c.ramp[1]);
        legendEl.style.setProperty('--hm-3', c.ramp[2]);
        legendEl.style.setProperty('--hm-4', c.ramp[3]);
      }
    } else {
      const c = COLORS[0];
      titleEl.textContent = tr('allHabits');
      dotEl.hidden = true;
      showAllBtn.hidden = true;
      gridEl.style.setProperty('--hm-1', c.ramp[0]);
      gridEl.style.setProperty('--hm-2', c.ramp[1]);
      gridEl.style.setProperty('--hm-3', c.ramp[2]);
      gridEl.style.setProperty('--hm-4', c.ramp[3]);
      if (legendEl) {
        legendEl.style.setProperty('--hm-1', c.ramp[0]);
        legendEl.style.setProperty('--hm-2', c.ramp[1]);
        legendEl.style.setProperty('--hm-3', c.ramp[2]);
        legendEl.style.setProperty('--hm-4', c.ramp[3]);
      }
    }

    el('yearLabel').textContent = String(viewYear);
    el('nextYearBtn').disabled = viewYear >= Number(today.slice(0, 4));
    el('wdMon').textContent = tr('wdMon');
    el('wdWed').textContent = tr('wdWed');
    el('wdFri').textContent = tr('wdFri');

    const start = new Date(viewYear, 0, 1, 12);
    const end = new Date(viewYear, 11, 31, 12);
    const leadPads = mondayIndex(start);
    const totalDays = Math.round((end - start) / 86400000) + 1;
    const weekCols = Math.ceil((leadPads + totalDays) / 7);

    const monthsEl = el('heatmapMonths');
    monthsEl.replaceChildren();
    const monthPlaced = new Set();
    for (let col = 0; col < weekCols; col++) {
      const cell = document.createElement('span');
      cell.className = 'month-mark';
      const firstDayOffset = col * 7 - leadPads;
      const sampleOffset = Math.max(0, Math.min(totalDays - 1, firstDayOffset + (firstDayOffset < 0 ? 6 : 0)));
      const d = new Date(viewYear, 0, 1 + sampleOffset, 12);
      const m = d.getMonth();
      if (!monthPlaced.has(m)) {
        const prevMonth = col > 0 ? new Date(viewYear, 0, 1 + Math.max(0, (col - 1) * 7 - leadPads), 12).getMonth() : -1;
        if (col === 0 || m !== prevMonth) {
          monthPlaced.add(m);
          cell.textContent = formatShortMonth(viewYear, m, lang);
        }
      }
      monthsEl.appendChild(cell);
    }

    gridEl.replaceChildren();
    const frag = document.createDocumentFragment();
    for (let i = 0; i < leadPads; i++) {
      const pad = document.createElement('span');
      pad.className = 'hm-cell pad';
      pad.setAttribute('aria-hidden', 'true');
      frag.appendChild(pad);
    }

    for (let dayOffset = 0; dayOffset < totalDays; dayOffset++) {
      const d = new Date(viewYear, 0, 1 + dayOffset, 12);
      const ds = formatDate(d);
      const isFuture = ds > today;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hm-cell';
      btn.setAttribute('data-smoke-skip', '1');
      if (isFuture) {
        btn.classList.add('future');
        btn.disabled = true;
        btn.tabIndex = -1;
        btn.setAttribute('aria-label', ds);
      } else {
        const lvl = levelForDate(ds, focusedHabitId);
        btn.dataset.level = String(lvl);
        btn.dataset.date = ds;
        if (ds === selectedDate) btn.classList.add('selected');
        if (ds === today) btn.classList.add('today');
        const label = focused
          ? tr(lvl > 0 ? 'detailOneDone' : 'detailOneMiss', { date: ds })
          : tr('detailAll', { date: ds, done: countDoneOnDate(ds), total: data.habits.length });
        btn.setAttribute('aria-label', label);
        btn.title = label;
        btn.onclick = () => {
          selectedDate = ds;
          render();
        };
      }
      frag.appendChild(btn);
    }

    const trailing = weekCols * 7 - (leadPads + totalDays);
    for (let i = 0; i < trailing; i++) {
      const pad = document.createElement('span');
      pad.className = 'hm-cell pad';
      pad.setAttribute('aria-hidden', 'true');
      frag.appendChild(pad);
    }
    gridEl.appendChild(frag);

    const detailText = focused
      ? tr(data.records[focused.id]?.[selectedDate] ? 'detailOneDone' : 'detailOneMiss', { date: selectedDate })
      : tr('detailAll', { date: selectedDate, done: countDoneOnDate(selectedDate), total: data.habits.length });
    el('heatmapDetail').textContent = detailText;

    if (!hasAutoScrolled) {
      hasAutoScrolled = true;
      const scroller = el('heatmapScroll');
      if (scroller && scroller.scrollWidth > scroller.clientWidth) {
        scroller.scrollLeft = scroller.scrollWidth;
      }
    }
  }

  function renderHabits() {
    const list = el('habitList');
    const empty = el('emptyState');
    const countEl = el('habitCount');
    const sampleBadge = el('sampleBadge');

    countEl.textContent = String(data.habits.length);
    sampleBadge.hidden = !data.isSample || data.habits.length === 0;
    list.replaceChildren();

    if (data.habits.length === 0) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    const stripEnd = today;
    const endDayObj = parseDate(stripEnd);
    const weeks = 12;
    const padToEnd = 6 - mondayIndex(endDayObj);
    const totalMiniSlots = weeks * 7;

    const frag = document.createDocumentFragment();
    for (const h of data.habits) {
      const color = colorById(h.color);
      const isDone = Boolean(data.records[h.id]?.[selectedDate]);
      const card = document.createElement('article');
      card.className = 'habit-card';
      if (focusedHabitId === h.id) card.classList.add('focused');
      card.style.setProperty('--habit-color', color.hex);

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'check-btn' + (isDone ? ' done' : '');
      checkBtn.setAttribute('aria-pressed', String(isDone));
      checkBtn.setAttribute('aria-label', tr('checkInLabel') + ': ' + habitDisplayName(h));
      checkBtn.appendChild(createSvg(['M20 6L9 17l-5-5'], 22, 2.6));
      checkBtn.onclick = () => toggleCheckIn(h.id, selectedDate);

      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'habit-main';
      mainBtn.setAttribute('aria-pressed', String(focusedHabitId === h.id));
      mainBtn.onclick = () => {
        focusedHabitId = focusedHabitId === h.id ? null : h.id;
        render();
      };

      const titleRow = document.createElement('div');
      titleRow.className = 'habit-title-row';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'habit-name';
      nameSpan.textContent = habitDisplayName(h);
      titleRow.appendChild(nameSpan);
      mainBtn.appendChild(titleRow);

      const noteText = habitDisplayNote(h);
      if (noteText) {
        const noteSpan = document.createElement('span');
        noteSpan.className = 'habit-note';
        noteSpan.textContent = noteText;
        mainBtn.appendChild(noteSpan);
      }

      const meta = document.createElement('div');
      meta.className = 'habit-meta';
      const st = currentStreakOf(h.id);
      const best = bestStreakOf(h.id);
      const tot = totalCountOf(h.id);
      const makeStat = (lbl, val) => {
        const s = document.createElement('span');
        s.append(document.createTextNode(lbl + ' '));
        const b = document.createElement('strong');
        b.textContent = val;
        s.appendChild(b);
        return s;
      };
      meta.append(
        makeStat(tr('streakLabel'), st + tr('streakUnit')),
        makeStat(tr('bestLabel'), best + tr('streakUnit')),
        makeStat(tr('totalLabel'), String(tot))
      );
      mainBtn.appendChild(meta);

      const side = document.createElement('div');
      side.className = 'habit-side';

      const strip = document.createElement('div');
      strip.className = 'mini-strip';
      strip.setAttribute('aria-hidden', 'true');
      const rec = data.records[h.id] || {};
      for (let i = 0; i < totalMiniSlots; i++) {
        const delta = i - (totalMiniSlots - 1 - padToEnd);
        const ds = addDays(stripEnd, delta);
        const dot = document.createElement('span');
        dot.className = 'mini-dot';
        if (ds > today) dot.classList.add('future');
        else if (rec[ds]) dot.classList.add('on');
        strip.appendChild(dot);
      }

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'edit-btn';
      editBtn.setAttribute('aria-label', tr('editLabel') + ': ' + habitDisplayName(h));
      editBtn.appendChild(createSvg(['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'], 17, 1.9));
      editBtn.onclick = () => openHabitDialog(h.id);

      side.append(strip, editBtn);
      card.append(checkBtn, mainBtn, side);
      frag.appendChild(card);
    }
    list.appendChild(frag);
  }

  function render() {
    renderSummary();
    renderHeatmap();
    renderHabits();
  }

  /* Interactions */
  function toggleCheckIn(habitId, dateStr) {
    if (dateStr > today) return;
    pushUndo();
    if (!data.records[habitId]) data.records[habitId] = {};
    const cur = Boolean(data.records[habitId][dateStr]);
    if (cur) delete data.records[habitId][dateStr];
    else data.records[habitId][dateStr] = 1;
    persistData(data);
    render();
    showToast(tr(cur ? 'toastUnchecked' : 'toastChecked'));
  }

  /* Color Picker */
  function renderColorPicker() {
    const box = el('colorPicker');
    box.replaceChildren();
    for (const c of COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selectedColorId === c.id));
      btn.setAttribute('aria-label', c.id);
      btn.style.setProperty('--swatch-color', c.hex);
      if (selectedColorId === c.id) {
        btn.appendChild(createSvg(['M20 6L9 17l-5-5'], 20, 2.8));
      }
      btn.onclick = () => {
        selectedColorId = c.id;
        renderColorPicker();
      };
      box.appendChild(btn);
    }
  }

  /* Habit Dialog */
  const habitDialog = el('habitDialog');
  function openHabitDialog(habitId) {
    editingHabitId = habitId || null;
    const h = editingHabitId ? data.habits.find(item => item.id === editingHabitId) : null;
    el('habitDialogTitle').textContent = tr(h ? 'editHabitTitle' : 'newHabitTitle');
    el('habitNameInput').value = h ? habitDisplayName(h) : '';
    el('habitNoteInput').value = h ? habitDisplayNote(h) : '';
    selectedColorId = h ? h.color : COLORS[data.habits.length % COLORS.length].id;
    el('habitGoalSelect').value = h ? String(h.goal) : '7';
    el('habitFormError').hidden = true;
    el('deleteSection').hidden = !h;
    el('confirmDeleteWrap').hidden = true;
    el('deleteHabitBtn').hidden = false;
    renderColorPicker();
    habitDialog.showModal();
    el('habitNameInput').focus();
  }

  function saveHabitForm(event) {
    event.preventDefault();
    const name = el('habitNameInput').value.trim();
    const note = el('habitNoteInput').value.trim();
    const goal = Number(el('habitGoalSelect').value) || 7;
    if (!name) {
      el('habitFormError').textContent = tr('nameRequired');
      el('habitFormError').hidden = false;
      el('habitNameInput').focus();
      return;
    }
    pushUndo();
    if (editingHabitId) {
      const target = data.habits.find(h => h.id === editingHabitId);
      if (target) {
        target.name = name.slice(0, 60);
        target.note = note.slice(0, 80);
        target.sampleKey = '';
        target.color = selectedColorId;
        target.goal = goal;
      }
    } else {
      const id = 'h-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      data.habits.push({
        id,
        name: name.slice(0, 60),
        note: note.slice(0, 80),
        sampleKey: '',
        color: selectedColorId,
        goal,
        createdAt: today,
        order: data.habits.length
      });
      data.records[id] = {};
      data.isSample = false;
    }
    persistData(data);
    habitDialog.close();
    render();
    showToast(tr('toastSaved'));
  }

  function confirmDeleteHabit() {
    if (!editingHabitId) return;
    pushUndo();
    data.habits = data.habits.filter(h => h.id !== editingHabitId);
    delete data.records[editingHabitId];
    if (focusedHabitId === editingHabitId) focusedHabitId = null;
    persistData(data);
    habitDialog.close();
    render();
    showToast(tr('toastDeleted'));
  }

  /* JSON Backup & Import */
  function exportBackup() {
    const payload = {
      app: 'habit-grid',
      schema: 1,
      exportedAt: new Date().toISOString(),
      habits: data.habits.map(h => ({
        id: h.id,
        name: habitDisplayName(h),
        note: habitDisplayNote(h),
        color: h.color,
        goal: h.goal,
        createdAt: h.createdAt,
        order: h.order
      })),
      records: data.records
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.download = 'habit-grid-backup-' + todayStr() + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(tr('toastExported'));
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const clean = sanitizeData(parsed);
        if (!clean) throw Error('Invalid schema');
        let recCount = 0;
        for (const h of clean.habits) recCount += Object.keys(clean.records[h.id] || {}).length;
        pendingImport = clean;
        el('importSummary').textContent = tr('importStats', { habits: clean.habits.length, records: recCount });
        el('importDialog').showModal();
      } catch {
        showToast(tr('toastImportError'), 2400);
      }
    };
    reader.onerror = () => showToast(tr('toastImportError'), 2400);
    reader.readAsText(file);
  }

  function applyImport(mode) {
    if (!pendingImport) return;
    pushUndo();
    if (mode === 'replace') {
      data = cloneData(pendingImport);
      data.isSample = false;
      focusedHabitId = null;
    } else {
      const byId = new Map(data.habits.map(h => [h.id, h]));
      for (const h of pendingImport.habits) {
        if (!byId.has(h.id)) {
          data.habits.push({ ...h, order: data.habits.length });
          byId.set(h.id, h);
        }
        if (!data.records[h.id]) data.records[h.id] = {};
        const incoming = pendingImport.records[h.id] || {};
        for (const d of Object.keys(incoming)) {
          if (incoming[d]) data.records[h.id][d] = 1;
        }
      }
      data.isSample = false;
    }
    pendingImport = null;
    el('importDialog').close();
    persistData(data);
    render();
    showToast(tr('toastImported'));
  }

  /* Translate all UI text */
  function translate() {
    const code = currentLang();
    const pack = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = pack.appTitle;
    el('appTitle').textContent = pack.appTitle;
    languageSelect.options[0].textContent = pack.auto;
    languageSelect.value = choice || 'auto';
    el('language').setAttribute('aria-label', pack.language);
    el('help').setAttribute('aria-label', pack.help);
    el('close').setAttribute('aria-label', pack.close);
    el('closeHabitDialog').setAttribute('aria-label', pack.close);
    el('closeImportDialog').setAttribute('aria-label', pack.close);
    el('closeDataDialog').setAttribute('aria-label', pack.close);
    el('prevDayBtn').setAttribute('aria-label', pack.prevDay);
    el('nextDayBtn').setAttribute('aria-label', pack.nextDay);
    el('prevYearBtn').setAttribute('aria-label', pack.prevYear);
    el('nextYearBtn').setAttribute('aria-label', pack.nextYear);
    el('undoBtn').setAttribute('aria-label', pack.undo);

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (pack[key] !== undefined) node.textContent = pack[key];
    }

    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'habit-grid', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  /* Wire controls */
  el('version').textContent = (typeof RELEASE === 'string' ? RELEASE : 'v001') + ' · Beta';
  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  el('help').onclick = () => el('helpDialog').showModal();
  el('pwaGuideBtn').onclick = () => {
    el('helpDialog').showModal();
    const target = el('helpDialog').querySelector('h3');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  el('prevDayBtn').onclick = () => {
    selectedDate = addDays(selectedDate, -1);
    viewYear = Number(selectedDate.slice(0, 4));
    render();
  };
  el('nextDayBtn').onclick = () => {
    if (selectedDate >= today) return;
    selectedDate = addDays(selectedDate, 1);
    viewYear = Number(selectedDate.slice(0, 4));
    render();
  };
  el('jumpTodayBtn').onclick = () => {
    today = todayStr();
    selectedDate = today;
    viewYear = Number(today.slice(0, 4));
    render();
  };
  el('prevYearBtn').onclick = () => {
    viewYear -= 1;
    render();
  };
  el('nextYearBtn').onclick = () => {
    if (viewYear >= Number(today.slice(0, 4))) return;
    viewYear += 1;
    render();
  };
  el('showAllBtn').onclick = () => {
    focusedHabitId = null;
    render();
  };
  el('undoBtn').onclick = applyUndo;
  el('addHabitBtn').onclick = () => openHabitDialog(null);
  el('emptyAddBtn').onclick = () => openHabitDialog(null);
  el('emptySampleBtn').onclick = () => {
    pushUndo();
    data = makeSampleData(todayStr());
    persistData(data);
    render();
    showToast(tr('toastSampleLoaded'));
  };

  el('habitForm').addEventListener('submit', saveHabitForm);
  el('closeHabitDialog').onclick = () => habitDialog.close();
  el('cancelHabitBtn').onclick = () => habitDialog.close();
  el('deleteHabitBtn').onclick = () => {
    el('deleteHabitBtn').hidden = true;
    el('confirmDeleteWrap').hidden = false;
  };
  el('cancelDeleteBtn').onclick = () => {
    el('confirmDeleteWrap').hidden = true;
    el('deleteHabitBtn').hidden = false;
  };
  el('confirmDeleteBtn').onclick = confirmDeleteHabit;

  el('exportJsonBtn').onclick = exportBackup;
  el('importJsonBtn').onclick = () => el('importJsonInput').click();
  el('importJsonInput').addEventListener('change', handleImportFile);
  el('closeImportDialog').onclick = () => { pendingImport = null; el('importDialog').close(); };
  el('cancelImportBtn').onclick = () => { pendingImport = null; el('importDialog').close(); };
  el('importMergeBtn').onclick = () => applyImport('merge');
  el('importReplaceBtn').onclick = () => applyImport('replace');

  el('manageDataBtn').onclick = () => el('dataDialog').showModal();
  el('closeDataDialog').onclick = () => el('dataDialog').close();
  el('cancelDataBtn').onclick = () => el('dataDialog').close();
  el('restoreSampleBtn').onclick = () => {
    pushUndo();
    data = makeSampleData(todayStr());
    focusedHabitId = null;
    persistData(data);
    el('dataDialog').close();
    render();
    showToast(tr('toastSampleLoaded'));
  };
  el('wipeAllBtn').onclick = () => {
    pushUndo();
    data = { schema: 1, isSample: false, habits: [], records: {} };
    focusedHabitId = null;
    persistData(data);
    el('dataDialog').close();
    render();
    showToast(tr('toastCleared'));
  };

  translate();
})();
