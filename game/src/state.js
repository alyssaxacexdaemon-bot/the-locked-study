// state.js — the single source of truth for a run of The Locked Study.
// Everything the panels read and write lives here; nothing here touches
// the DOM except through the small helpers the other modules call.

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// The three locks, in the order the room asks for them.
export const LOCKS = Object.freeze({
  DRAWER_CODE: 'INK',
  SAFE_CODE: '417',
});

// How long the room must stall before a hint is offered, and how many
// wrong codes count as stalling on their own.
export const HINT_AFTER_SECONDS = 60;
export const HINT_AFTER_WRONG = 2;

export function freshState() {
  return {
    startedAt: Date.now(),
    elapsedSeconds: 0,
    drawerOpen: false,
    safeOpen: false,
    escaped: false,
    // Pocket items, in the order they were found.
    pocket: [],
    // Which panel is on top right now: null means the bare room.
    panel: null,
    // The drawer's three dial wheels, as indexes into LETTERS.
    // A fresh game starts on A-A-A; the player turns them to I-N-K.
    dial: [0, 0, 0],
    wrongCodes: 0,
    // The safe keypad's current entry, as a string of digits.
    keypadEntry: '',
    // Which hint rung the player is on (0 = none shown yet).
    hintRung: 0,
    // Panels the player has already opened, so the room can remember.
    seen: new Set(),
  };
}

export function resetDial(state) {
  state.dial = [0, 0, 0];
}

export function hasItem(state, id) {
  return state.pocket.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.pocket.push(id);
  return state.pocket;
}

export function dialWord(state) {
  return state.dial.map((i) => LETTERS[i]).join('');
}

export function turnWheel(state, wheel, step) {
  const n = LETTERS.length;
  state.dial[wheel] = (state.dial[wheel] + step + n) % n;
  return LETTERS[state.dial[wheel]];
}

export function wrongCode(state) {
  state.wrongCodes += 1;
  return state.wrongCodes;
}

export function hintUnlocked(state) {
  return (
    state.elapsedSeconds >= HINT_AFTER_SECONDS ||
    state.wrongCodes >= HINT_AFTER_WRONG
  );
}

export function locksOpened(state) {
  let n = 0;
  if (state.drawerOpen) n += 1;
  if (state.safeOpen) n += 1;
  if (state.escaped) n += 1;
  return n;
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
