// main.js — boots The Locked Study: wires the room's hotspots to the
// puzzles, runs the timer, and drives every panel. The game itself is
// the state in state.js, the locks in puzzles.js and the hints in hints.js;
// this file only moves between the screen and them.

import {
  freshState,
  resetDial,
  turnWheel,
  dialWord,
  formatTime,
  hintUnlocked,
  locksOpened,
} from './state.js';
import {
  clickSound,
  turnSound,
  chimeSound,
  buzzSound,
  clunkSound,
  pickupSound,
  winSound,
  setMuted,
  isMuted,
} from './sound.js';
import {
  SHELF_BOOKS,
  CIRCLED_DATES,
  tryDrawer,
  drawerContents,
  takeFromDrawer,
  trySafe,
  takeBrassKey,
  tryDoor,
  pocketLabel,
  inspectItem,
} from './puzzles.js';
import { hintButtonLabel, takeHint } from './hints.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

let state = freshState();
let timerId = null;

const PANELS = {
  bookshelf: '#panel-bookshelf',
  note: '#panel-note',
  drawer: '#panel-drawer',
  calendar: '#panel-calendar',
  safe: '#panel-safe',
  portrait: '#panel-portrait',
  rug: '#panel-rug',
  lamp: '#panel-lamp',
  door: '#panel-door',
  hint: '#panel-hint',
  inspect: '#panel-inspect',
  win: '#panel-win',
};

// ---- panels ----

function closePanels() {
  $$('.panel').forEach((p) => {
    p.hidden = true;
    p.classList.remove('shake');
  });
  state.panel = null;
}

function openPanel(name) {
  closePanels();
  const panel = $(PANELS[name]);
  if (!panel) return;
  panel.hidden = false;
  state.panel = name;
  state.seen.add(name);
  const first = panel.querySelector('button.primary, button.ghost, .close');
  if (first) first.focus();
}

function shakePanel(name) {
  const panel = $(PANELS[name]);
  if (!panel) return;
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
}

// ---- the timer and the hint button ----

function tickTimer() {
  state.elapsedSeconds = Math.floor((Date.now() - state.startedAt) / 1000);
  $('#timer').textContent = formatTime(state.elapsedSeconds);
  const btn = $('#hint-btn');
  btn.textContent = hintButtonLabel(state);
  btn.disabled = !hintUnlocked(state) && !state.escaped;
}

function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(tickTimer, 1000);
  tickTimer();
}

// ---- the pocket bar ----

function renderPocket() {
  const bar = $('#pocket');
  $$('.pocket-item').forEach((el) => el.remove());
  const empty = $('#pocket-empty');
  if (state.pocket.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  for (const id of state.pocket) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pocket-item';
    btn.dataset.item = id;
    btn.textContent = pocketLabel(id);
    btn.addEventListener('click', () => inspectPocketItem(id));
    bar.appendChild(btn);
  }
}

function inspectPocketItem(id) {
  $('#inspect-title').textContent = pocketLabel(id);
  $('#inspect-text').textContent = inspectItem(id);
  clickSound();
  openPanel('inspect');
}

// ---- the drawer ----

function renderDial() {
  for (let i = 0; i < 3; i++) {
    $(`#wheel-${i}`).textContent = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[state.dial[i]];
  }
}

function renderDrawer() {
  const open = state.drawerOpen;
  $('#drawer-lock').hidden = open;
  $('#drawer-inside').hidden = !open;
  if (!open) return;
  for (const item of drawerContents(state)) {
    const btn = item.id === 'torn-note' ? $('#take-note') : $('#take-watch');
    btn.disabled = item.taken;
    btn.textContent = item.taken
      ? item.label + ' — taken'
      : 'Take the ' + item.label.toLowerCase();
  }
  $('#drawer-note-text').hidden = !state.pocket.includes('torn-note');
  $('#drawer-watch-text').hidden = !state.pocket.includes('watch');
}

function openDrawerPanel() {
  renderDial();
  renderDrawer();
  $('#drawer-message').textContent = '';
  $('#drawer-message').classList.remove('good');
  openPanel('drawer');
}

// ---- the safe ----

function renderKeypad() {
  const shown = state.keypadEntry.padEnd(3, '_').split('').join(' ');
  $('#keypad-display').textContent = shown;
}

function renderSafe() {
  const open = state.safeOpen;
  $('#safe-lock').hidden = open;
  $('#safe-inside').hidden = !open;
  if (open) {
    const taken = state.pocket.includes('brass-key');
    $('#take-key').disabled = taken;
    $('#take-key').textContent = taken ? 'Brass key — taken' : 'Take the brass key';
    $('#safe-key-text').hidden = !taken;
  }
}

function openSafePanel() {
  renderKeypad();
  renderSafe();
  $('#safe-message').textContent = '';
  $('#safe-message').classList.remove('good');
  openPanel('safe');
}

// ---- the calendar ----

function renderCalendar() {
  const grid = $('#calendar-grid');
  grid.innerHTML = '';
  for (const d of ['S', 'M', 'T', 'W', 'T', 'F', 'S']) {
    const cell = document.createElement('div');
    cell.className = 'day-name';
    cell.textContent = d;
    grid.appendChild(cell);
  }
  // December 2026 starts on a Tuesday.
  const firstWeekday = new Date(2026, 11, 1).getDay();
  for (let i = 0; i < firstWeekday; i++) {
    grid.appendChild(document.createElement('div'));
  }
  for (let day = 1; day <= 31; day++) {
    const cell = document.createElement('div');
    cell.className = 'day' + (CIRCLED_DATES.includes(day) ? ' circled' : '');
    cell.textContent = String(day);
    grid.appendChild(cell);
  }
}

// ---- hotspots ----

function onHotspot(id) {
  clickSound();
  if (id === 'bookshelf') openPanel('bookshelf');
  else if (id === 'note') openPanel('note');
  else if (id === 'drawer') openDrawerPanel();
  else if (id === 'calendar') openPanel('calendar');
  else if (id === 'safe') openSafePanel();
  else if (id === 'portrait') openPanel('portrait');
  else if (id === 'rug') openPanel('rug');
  else if (id === 'lamp') openPanel('lamp');
  else if (id === 'door') {
    $('#door-text').textContent = state.pocket.includes('brass-key')
      ? 'The brass key is in your pocket. Turn it, and the door opens.'
      : 'Locked. The key is gone, and the door will not budge. Something brass might answer it.';
    openPanel('door');
  }
}

function bindHotspots() {
  $$('.hotspot').forEach((el) => {
    el.addEventListener('click', () => onHotspot(el.dataset.hotspot));
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        onHotspot(el.dataset.hotspot);
      }
    });
  });
  $$('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clickSound();
      closePanels();
    });
  });
}

// ---- the three locks, wired to their buttons ----

function bindDrawer() {
  $$('#dial .wheel').forEach((wheel) => {
    const index = Number(wheel.dataset.wheel);
    wheel.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        turnSound();
        turnWheel(state, index, Number(btn.dataset.turn));
        renderDial();
      });
    });
  });
  $('#try-drawer').addEventListener('click', () => {
    const result = tryDrawer(state);
    const msg = $('#drawer-message');
    msg.textContent = result.message;
    msg.classList.toggle('good', result.ok);
    if (result.ok) {
      chimeSound();
      renderDrawer();
    } else {
      buzzSound();
      shakePanel('drawer');
    }
  });
  $('#take-note').addEventListener('click', () => {
    if (takeFromDrawer(state, 'torn-note')) {
      pickupSound();
      renderPocket();
      renderDrawer();
    }
  });
  $('#take-watch').addEventListener('click', () => {
    if (takeFromDrawer(state, 'watch')) {
      pickupSound();
      renderPocket();
      renderDrawer();
    }
  });
}

function bindSafe() {
  $('#keypad').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-key]');
    if (!btn || state.safeOpen) return;
    pressKey(btn.dataset.key);
  });
  $('#take-key').addEventListener('click', () => {
    if (takeBrassKey(state)) {
      pickupSound();
      renderPocket();
      renderSafe();
    }
  });
}

function pressKey(key) {
  if (state.safeOpen) return;
  if (key === 'clear') {
    state.keypadEntry = '';
    clickSound();
  } else if (key === 'enter') {
    const result = trySafe(state);
    const msg = $('#safe-message');
    msg.textContent = result.message;
    msg.classList.toggle('good', result.ok);
    if (result.ok) {
      chimeSound();
      renderSafe();
    } else {
      buzzSound();
      shakePanel('safe');
    }
  } else if (/^[0-9]$/.test(key) && state.keypadEntry.length < 3) {
    state.keypadEntry += key;
    clickSound();
  }
  renderKeypad();
}

function bindDoor() {
  $('#try-door').addEventListener('click', () => {
    const result = tryDoor(state);
    if (result.ok) {
      clunkSound();
      winSound();
      showWin();
    } else {
      buzzSound();
      shakePanel('door');
      $('#door-text').textContent = result.message;
    }
  });
  $('#play-again').addEventListener('click', () => {
    clickSound();
    resetGame();
  });
}

function showWin() {
  const mins = Math.floor(state.elapsedSeconds / 60);
  const secs = state.elapsedSeconds % 60;
  const time = `${mins}:${String(secs).padStart(2, '0')}`;
  $('#win-summary').textContent =
    `Escaped in ${time} — locks opened ${locksOpened(state)} of 3, ` +
    `pocket: ${state.pocket.map(pocketLabel).join(', ') || 'empty'}.`;
  openPanel('win');
}

function resetGame() {
  const keepMuted = isMuted();
  state = freshState();
  resetDial(state);
  setMuted(keepMuted);
  closePanels();
  renderPocket();
  renderDial();
  renderDrawer();
  renderSafe();
  renderKeypad();
  state.startedAt = Date.now();
  tickTimer();
}

// ---- hint and sound ----

function bindTopBar() {
  $('#hint-btn').addEventListener('click', () => {
    if (!hintUnlocked(state)) return;
    clickSound();
    $('#hint-text').textContent = takeHint(state);
    openPanel('hint');
  });
  $('#sound-btn').addEventListener('click', () => {
    setMuted(!isMuted());
    $('#sound-btn').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
    if (!isMuted()) clickSound();
  });
}

// ---- keyboard ----

function bindKeyboard() {
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closePanels();
      return;
    }
    if (ev.key === 'h' || ev.key === 'H') {
      if (hintUnlocked(state) && state.panel !== 'hint') {
        $('#hint-text').textContent = takeHint(state);
        openPanel('hint');
      }
      return;
    }
    if (state.panel === 'safe' && !state.safeOpen) {
      if (/^[0-9]$/.test(ev.key)) pressKey(ev.key);
      else if (ev.key === 'Enter') pressKey('enter');
      else if (ev.key === 'Backspace') pressKey('clear');
    }
  });
}

// ---- screenshot states (?shot=) ----
// These exist only so the screenshots are real renders of the game's own
// code. They set the room up in a state a player could reach, then open
// the panel the shot needs. Normal play never passes ?shot=.

function applyShot(shot) {
  if (shot === 'clue') {
    openPanel('calendar');
  } else if (shot === 'keypad') {
    state.drawerOpen = true;
    state.pocket = ['torn-note', 'watch'];
    state.keypadEntry = '41';
    renderPocket();
    openSafePanel();
  } else if (shot === 'win') {
    state.drawerOpen = true;
    state.safeOpen = true;
    state.escaped = true;
    state.pocket = ['torn-note', 'watch', 'brass-key'];
    state.elapsedSeconds = 247;
    state.startedAt = Date.now() - 247 * 1000;
    renderPocket();
    showWin();
  }
  // 'room' (or anything else) leaves a fresh game on screen.
}

// ---- boot ----

function boot() {
  renderCalendar();
  renderPocket();
  renderDial();
  renderKeypad();
  bindHotspots();
  bindDrawer();
  bindSafe();
  bindDoor();
  bindTopBar();
  bindKeyboard();
  startTimer();
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) applyShot(shot);
  // A small hook for play-testing: the driver reads the state through it.
  window.__lockedStudy = {
    get state() {
      return {
        drawerOpen: state.drawerOpen,
        safeOpen: state.safeOpen,
        escaped: state.escaped,
        pocket: [...state.pocket],
        panel: state.panel,
        dial: dialWord(state),
        keypadEntry: state.keypadEntry,
        wrongCodes: state.wrongCodes,
        elapsedSeconds: state.elapsedSeconds,
      };
    },
  };
}

boot();
