// puzzles.js — the three locks and what every hotspot in the room says.
// The room's story lives here; main.js only wires it to the screen.

import {
  LOCKS,
  dialWord,
  hasItem,
  takeItem,
  wrongCode,
} from './state.js';

// The bookshelf: three worn books among the plain ones. Their first
// letters spell the drawer's code.
export const SHELF_BOOKS = Object.freeze([
  { title: 'IVY', worn: true },
  { title: 'NIGHT', worn: true },
  { title: 'KITE', worn: true },
]);

export const DESK_NOTE_TEXT =
  '“Three friends on the shelf spell the way in.”';

export const TORN_NOTE_TEXT =
  '“The safe keeps what the calendar circled. The door only answers to brass.”';

// The December calendar: the 1st, the 4th and the 7th are circled in red.
export const CIRCLED_DATES = Object.freeze([1, 4, 7]);

export const WATCH_TIME = '4:17';

export const PORTRAIT_TEXT =
  'The writer stares out of the frame, pen in hand, as if he is still waiting for the last line. He offers no help.';

export const RUG_TEXT =
  'You lift the corner of the rug. Dust, and one old brass button. Nothing that opens a door.';

export const LAMP_TEXT =
  'The lamp hums and throws a warm pool of light over the desk. It does not flicker, and it hides nothing.';

// Try the drawer's letter dial. Returns { ok, message }.
export function tryDrawer(state) {
  const word = dialWord(state);
  if (word === LOCKS.DRAWER_CODE) {
    state.drawerOpen = true;
    return {
      ok: true,
      message: 'The dial clicks. The drawer slides open.',
    };
  }
  wrongCode(state);
  return {
    ok: false,
    message: `“${word}” is not the word. The dial sticks — the shelf knows the way in.`,
  };
}

// What the open drawer holds, and taking it.
export function drawerContents(state) {
  return [
    {
      id: 'torn-note',
      label: 'Torn note',
      text: TORN_NOTE_TEXT,
      taken: hasItem(state, 'torn-note'),
    },
    {
      id: 'watch',
      label: 'Pocket watch',
      text: `A pocket watch, stopped at ${WATCH_TIME}. Its hands never move.`,
      taken: hasItem(state, 'watch'),
    },
  ];
}

export function takeFromDrawer(state, id) {
  if (id !== 'torn-note' && id !== 'watch') return false;
  if (hasItem(state, id)) return false;
  takeItem(state, id);
  return true;
}

// Try the safe's keypad. Returns { ok, message }.
export function trySafe(state) {
  if (state.keypadEntry.length !== 3) {
    return {
      ok: false,
      message: 'The safe wants three digits.',
    };
  }
  if (state.keypadEntry === LOCKS.SAFE_CODE) {
    state.safeOpen = true;
    state.keypadEntry = '';
    return {
      ok: true,
      message: 'Three soft clicks. The safe door swings open.',
    };
  }
  const tried = state.keypadEntry;
  state.keypadEntry = '';
  wrongCode(state);
  return {
    ok: false,
    message: `“${tried}” is not the code. The safe buzzes — the calendar circled it.`,
  };
}

export function takeBrassKey(state) {
  if (!state.safeOpen) return false;
  if (hasItem(state, 'brass-key')) return false;
  takeItem(state, 'brass-key');
  return true;
}

// Try the door. It only answers to brass.
export function tryDoor(state) {
  if (!hasItem(state, 'brass-key')) {
    return {
      ok: false,
      message: 'Locked. The key is gone, and the door will not budge. Something brass might answer it.',
    };
  }
  state.escaped = true;
  return {
    ok: true,
    message: 'The brass key turns. The door opens — you are out.',
  };
}

// The pocket bar's labels, in the order items were found.
export const POCKET_LABELS = Object.freeze({
  'torn-note': 'Torn note',
  watch: 'Pocket watch',
  'brass-key': 'Brass key',
});

export function pocketLabel(id) {
  return POCKET_LABELS[id] ?? id;
}

// What a pocket item shows when the player clicks it again.
export function inspectItem(id) {
  if (id === 'torn-note') return TORN_NOTE_TEXT;
  if (id === 'watch')
    return `A pocket watch, stopped at ${WATCH_TIME}. The hands point at 4 and 17.`;
  if (id === 'brass-key')
    return 'A heavy brass key, warm from the safe. The door only answers to brass.';
  return '';
}
