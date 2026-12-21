// hints.js — the hint ladder. A hint only opens once the room has
// stalled (60 seconds, or two wrong codes); before that the button says
// how long is left. Each rung follows the player's progress, so a hint
// never spoils a lock the player has already opened.

import { hintUnlocked } from './state.js';

export const HINTS = [
  {
    id: 'shelf',
    when: (s) => !s.drawerOpen,
    text: 'The note on the desk says three friends on the shelf spell the way in. Look at the bookshelf — three worn books stand out. Their first letters are the drawer\'s code.',
  },
  {
    id: 'dial',
    when: (s) => !s.drawerOpen,
    text: 'IVY, NIGHT, KITE. Take the first letter of each: I, N, K. Turn the drawer\'s three wheels to I-N-K and try the lock.',
  },
  {
    id: 'drawer',
    when: (s) => s.drawerOpen && !s.safeOpen,
    text: 'Inside the drawer: a torn note and a pocket watch stopped at 4:17. The note says the safe keeps what the calendar circled. Look at the December calendar on the wall.',
  },
  {
    id: 'calendar',
    when: (s) => s.drawerOpen && !s.safeOpen,
    text: 'Three dates on the December calendar are circled in red: the 1st, the 4th and the 7th. The watch agrees — 4:17. The safe wants three digits: 4, 1, 7.',
  },
  {
    id: 'door',
    when: (s) => s.safeOpen && !s.escaped,
    text: 'The safe held a brass key, and the torn note said the door only answers to brass. Click the door with the key in your pocket.',
  },
  {
    id: 'done',
    when: (s) => s.escaped,
    text: 'You are out. There is nothing left to hint at — enjoy the fresh air.',
  },
];

// The next hint for this state, or null when nothing applies.
export function nextHint(state) {
  const rung = HINTS.find((h) => h.when(state));
  return rung ?? null;
}

// What the hint button should say right now.
export function hintButtonLabel(state) {
  if (state.escaped) return 'Escaped';
  if (!hintUnlocked(state)) {
    const left = Math.max(0, 60 - state.elapsedSeconds);
    const mins = Math.floor(left / 60);
    const secs = left % 60;
    return `Hint in ${mins}:${String(secs).padStart(2, '0')}`;
  }
  return 'Hint';
}

// The text the hint panel shows when the player asks for one.
export function takeHint(state) {
  const hint = nextHint(state);
  if (!hint) return 'Look around the room. Something here answers.';
  state.hintRung += 1;
  return hint.text;
}
