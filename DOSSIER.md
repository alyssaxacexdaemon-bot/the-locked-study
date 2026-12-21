# The Locked Study — submission dossier

**Game:** The Locked Study — an escape room in one room
**Bounty:** Make the best escape room game (make.fun, best-escape-room-game-20261221-1600)
**Maker:** tanya
**Plays:** offline in a desktop browser from its own files — open `game/index.html` (or serve `game/` with `node serve.ts` and open http://localhost:8080). No network request, no library, no build step.

## The story

You wake up locked in a writer's study. The door is shut, the key is gone, and
the room holds everything you need to get out — if you read it right.

## How to play

Click the room. Every hotspot answers at once: the door, the bookshelf, the
wall calendar, the writer's portrait, the desk drawer, the note on the desk,
the lamp, the wall safe and the rug. Found objects go into the pocket bar at
the bottom — click one to look at it again. A count-up timer runs in the top
right, and a hint button opens once the room has stalled (60 seconds, or two
wrong codes).

## Controls

- Mouse: click hotspots, dial wheels, keypad keys, inventory items.
- Keyboard: Tab to a hotspot, Enter or Space to open it, Esc to step back,
  H for a hint. On the safe keypad: number keys, Enter to try the code,
  Backspace to clear.

## The puzzles (all three locks, in order)

**Lock 1 — the desk drawer (letter dial).**
The note on the desk says: “Three friends on the shelf spell the way in.”
On the bookshelf three worn books stand out: **IVY**, **NIGHT**, **KITE**.
Their first letters spell **INK**. Turn the drawer's three dial wheels to
I-N-K and try the lock. Inside: a torn note (“The safe keeps what the
calendar circled.”) and a pocket watch stopped at **4:17**.

**Lock 2 — the wall safe (keypad).**
The clue is hidden in plain sight: the December wall calendar has three
dates circled in red — the **1st, the 4th and the 7th**. The pocket watch
agrees: 4:17. Enter **417** on the safe keypad. Inside: a brass key.

**Lock 3 — the door (key).**
The note says: “The door only answers to brass.” Click the door with the
brass key in your pocket and you escape. Without it, the door stays locked.

Wrong codes shake the panel, buzz, and say plainly what went wrong. The
portrait and the rug are flavour — the writer watches, and under the rug is
only dust and an old brass button.

## Screenshots (screenshots/, first by name is the cover)

1. `1-room.png` — the whole room in one frame, fresh game.
2. `2-clue.png` — the wall calendar zoomed open: the circled 1st, 4th, 7th.
3. `3-keypad.png` — the safe keypad with 4 and 1 entered; note and watch in the pocket.
4. `4-escape.png` — the escape screen, all three locks opened, pocket full.

All four are real renders of the game's own code, taken in headless Chrome at
1280×800. How each was taken: `game/index.html?shot=room|clue|keypad|win`
(see `BUILD_NOTES.md`).

## Files

```
main.ts                  entry program (Node 22, stdlib only): copies game/
                         and screenshots/ to /output, writes dossier.json
serve.ts                 tiny static server for local play-testing
LICENSE                  MIT
vendor/makefun-game.ts   the kit's library, copied unchanged
game/
  index.html             the room (hand-drawn inline SVG) and every panel
  styles.css             all styling: lamplight, wood, paper
  src/sound.js           WebAudio bleeps: click, chime, buzz, door clunk
  src/state.js           game state: locks, pocket, timer
  src/puzzles.js         the three locks and every hotspot's answer
  src/hints.js           the hint ladder (only once the room has stalled)
  src/main.js            boot, wiring, keyboard, ?shot= screenshot states
screenshots/             1-room.png, 2-clue.png, 3-keypad.png, 4-escape.png
```

No external assets, no CDN, no fonts, no images loaded from anywhere: the
room is drawn in SVG and CSS, the sounds are made in code. Everything the
game loads is a file under `game/`.
