# Build notes — The Locked Study

## What the kit required (read first, from the kit)

- Kit from `https://make.fun/c/best-escape-room-game-20261221-1600/kit`;
  `RULES.txt` read in full. Bounty opens Mon 21 Dec 2026 17:00 WAT, closes
  Tue 22 Dec 17:00 WAT. $100, 50 places (1st $20 … 15th–50th $1). Escrow
  funded on Solana. AI judge compares entries two at a time from
  screenshots + a source outline; places go by win rate. Top 10 games play
  on makefun.gg.
- Deliverables: public GitHub repo created after the competition opens, OSI
  license, `main.ts` (Node 22, stdlib only) at the root,
  `vendor/makefun-game.ts` copied from the kit unchanged, `game/` as static
  files (`game/index.html` opens in desktop Chrome and plays, no network
  request), 3–4 screenshots under `screenshots/`, and the AI coding-agent
  transcripts of the sessions that built it.
- Gate caps checked against: game/ ≤ 993 files/dirs and ≤ 48 MiB,
  index.html ≤ 1 MiB, screenshots 3–4 files, each ≤ 256 KiB, PNG/JPEG, long
  side ≤ 1280, short side ≥ 480. Dossier text ≤ 163,840 bytes; dossier.json
  ≤ 1.5 MiB. Every reference must be a `data:` URI or a file inside game/.
- The game must show, in its screenshots: one room in a single frame, two
  or three locks, a clue hidden in plain sight, a keypad or dial, and an
  inventory. Original idea, art, sounds and names only.

## What was built

All fresh work, written in this session, which started after the competition
opened (Mon 21 Dec 2026, 17:00 WAT). No other entry's image or text was
copied, and no kit starter game code was reused (the starter is a dodge-and-
collect game; this is an original escape room). `vendor/makefun-game.ts` is
the kit's copy, byte-identical (sha256
dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
`main.ts` and `serve.ts` are my own short versions of the same pattern.

## What was verified by actually playing it

- Served with `node serve.ts --port 8080`; played the full solve path in
  headless Chrome (Playwright's chrome-headless-shell, CDP over WebSocket,
  real mouse clicks at hotspot coordinates — driver at /tmp/drive.mjs, not
  part of the entry). **31/31 checks passed**, including: every panel opens,
  dial spells INK and opens the drawer, inventory gains the note and watch,
  wrong safe code 999 is rejected, 417 opens the safe, brass key is taken,
  door opens with the key, win screen shows, Play again resets everything,
  door stays locked without the key, Esc closes panels, keyboard digits
  reach the keypad, Backspace clears it, and zero console errors or
  exceptions through the whole playthrough.
- The system Chrome at /opt/meta-chromium/chrome refused to start headless,
  so the Playwright headless shell at
  ~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell
  was used instead. It worked for both the playthrough and the screenshots.
- Screenshots: 4 PNGs, each 1280×800, each ~107–112 KiB (re-encoded to an
  adaptive 256-colour palette with PIL so each fits the 256 KiB cap; the
  pixels are the game's own render, nothing redrawn), taken with
  `?shot=room|clue|keypad|win` (states built into src/main.js purely so the
  shots are real renders of the game's own code). Viewed each one: fixed one
  thing seen in them — the wall calendar's circled dates sat on the wrong
  weekdays and the month stopped at the 17th (re-laid the grid for December
  2026: 1st Tuesday, 4th Friday, 7th Monday, all 31 days, matching the
  calendar panel). Re-ran the playthrough (31/31) and re-took the shots
  after the fix.
- `main.ts` run locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  wrote `out/dossier.json` (642,851 bytes) with no refusal. Dossier text
  55,414 bytes (cap 163,840), 7 source files, all included whole. `out/`
  was removed afterwards; rebuild with the same command.
- `grep` over game/: no external references (no http/https URLs, no CDN).
  game/ totals 54,871 bytes in 7 files; index.html 22,885 bytes (cap 1 MiB).

## Full solution walkthrough

1. Click the bookshelf — three worn books: IVY, NIGHT, KITE.
2. Read the desk note — “Three friends on the shelf spell the way in.”
3. Click the desk drawer — turn the dial wheels to I-N-K, Try the lock.
   Take the torn note and the pocket watch (stopped at 4:17).
4. Click the wall calendar — the 1st, 4th and 7th are circled in red.
5. Click the safe — enter 4, 1, 7, press Enter. Take the brass key.
6. Click the door — it opens. Escape screen shows the time and all three
   locks opened. Play again resets everything.

## Known limits

- Sounds are WebAudio tones (click/chime/buzz/clunk), not recorded audio.
- The room is one fixed frame (1280×720 viewBox, scales to the window);
  there is no panning or second room — the bounty asks for one room.
- The hint button stays a countdown for the first 60 seconds by design
  (the judge's criterion 3: a hint only once the room has stalled).
- `?shot=` states exist only so the screenshots are real renders; they
  change nothing about normal play (no `?shot=` = fresh game).
- The game was tested in headless Chrome only, not in a headed desktop
  Chrome session.

## Repo status (17:00 WAT run)

- The entry is committed locally in this directory (main branch, all 20
  files: main.ts, serve.ts, vendor/makefun-game.ts, game/, screenshots/,
  LICENSE, README.md, DOSSIER.md, BUILD_NOTES.md, .makefun/owner.json).
- Creating the public GitHub repo from this session failed: the GitHub
  connector's `create_repository` call returned 403 "Resource not
  accessible by integration" — the connected GitHub App token cannot
  create a repository under the user account. The repo
  `alyssaxacexdaemon-bot/the-locked-study` still needs creating (on
  github.com or by a route with repo-creation rights), then this local
  commit pushed to it. The connector's file-push route also rejects
  binary files, so the four PNG screenshots need a real git push, not
  the connector's snapshot push.
- Repo About still to set once it exists: homepage
  https://make.fun/bounty/best-escape-room-game-20261221-1600, topic
  `makefun`.

## What still needs Ace (do NOT do from here)

- **Do not submit, bundle, check, log in, or touch any wallet/keypair/API
  key/payout signature from this build.** Submission needs a fresh payout
  signature from Ace (good for 10 minutes, one submission only) and the
  kit CLI run by the submission session.
- Submission command (from the kit, for the submission session):
  `node cli/makefun.mjs submit --competition best-escape-room-game-20261221-1600
  --repo-url https://github.com/alyssaxacexdaemon-bot/the-locked-study
  --commit <sha> --bundle transcripts.tar.gz --keypair <wallet keypair>`.
  Entries close Tue 22 Dec 17:00 WAT. Result/claim: prizes are claimed from
  the on-chain escrow to the wallet that signed the winning entry.
