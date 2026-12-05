# Progress — v2 step 3, the events system

## Session 1 — 2026-12-05 (Fable 5.2)
- Read the spec's STEP 3 RULINGS block, the v3 plan's ruling 4, PROJECT_STATUS, FUTURE_FEATURES, the prototype deck and engine.
- Harness initialised: features.json (16 features, all failing), init.ps1, this file.
- Baseline before any feature: `npm run gate:all` green at 83d49c2 (see below).
- F01–F03 passing: `game/src/events/masterDeck.js` (30 kinds, nothing cut), `evidence.js` (the Job 35 slot, all `unsupported`), `pack-2016.js` (ages, lanes, the Job 32 shock calendar). Proof: Gate E checks 1–3.
- F04 passing: bursty news climate, fitted by `fit-firerate.js` (4000 seasons). "medium" chosen: the real 2016 season is the median simulated season. Proof: Gate E check 6.
- F05–F09 passing: `game/src/events/events.js` + `turnLoop.js` wiring; `dropouts.forceExit`; `momentumBrake.award(…, floorOffName)`. Proof: Gate E checks 4, 5, 7–14.
- F10 passing: Gate E written (14 checks) and joined `gate:all` (six gates). Mutation-tested once: with the floor override stubbed out, check 13 fails as it should.
  - Gate D ledgers extended, not loosened: check 4 is now start + recorded news = end; check 7 counts an event-broken floor apart; the cash trail adds a donor's cash. Gate C's cash trail likewise.
  - One correction to my own new check 13 before it first passed: it demanded the floor be off in EVERY contest of the turn, but on Super Tuesday the lead changes hands mid-turn and the override rightly follows only the man it named. The check now asserts exactly that (off in every contest he enters as leader, never off for anyone else). The engine was not changed to pass it.
- F11 passing: `sweep-events.js`, 200 seeds, output saved in `harness/sweep-events-200.txt`. POLL_SCALE 0.5 chosen from the grid (in `config-play.js`).
- NEXT: F12 newsroom UI · F13 sound tiers 3–4 · F14 voices + Gate C · F15 browser · F16 docs/filing.
