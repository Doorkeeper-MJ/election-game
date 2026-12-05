# PROJECT STATUS — Election 2024 game

> **⚠️ TWO TRACKS — read first.** This doc began as the status for the **OLD "Election 2024" prototype** (`scripts/`). Everything in the historical sections below — "v1 COMPLETE — 2026-05-22," Step 15.7, the Done list, the Ship checklist — refers to **that prototype**, now **PARKED (visual reference only)**. The **active project** is the **v1 play layer** (`game/` + frozen `model/`, 2016 GOP) — see the "PLAY LAYER — v1 Slice 1" section. Where the old sections say "v1," they mean the *prototype's* v1, not the active one. The two known prototype issues (left-column party mixing, DeSantis-wins-too-often) are parked in `FUTURE_FEATURES.md` → "Old 2024 Prototype" and are **NOT active v1 work**. For where the active project actually stands, read the **SESSION HANDOFF** block immediately below.

**v1 COMPLETE — 2026-05-22.** All 14 core steps + 6 of 7 polish items shipped. 15.6 (VP pick) deferred to v1.1 → see `FUTURE_FEATURES.md`. Game is end-to-end playable and balance-tuned. Remaining work is shipping-mechanics only (browser smoke-test, README, distribution), not new features.

> **▶ DESIGN VISION — read before any play-layer build.** The play-layer vision lives in the vault note **`Election Game — Design Vision`** (`C:\Obsidian\MJ Life Hub\06 - Leisure\Election Game\Election Game — Design Vision.md` — path corrected 2026-07-25 after the July 23 vault cleanup moved it out of the vault root). **NOTE: `Election Game — v2 Vision` (same folder) is the GOVERNING vision note**; this Design Vision is the v1-scope record — read it for v1 pillars, but v2 Vision governs direction. It defines the four pillars — what-if engine, new-game setup page, real turns, and per-candidate AI Campaign Advisor — that sit *on top of* the validated engine. This `PROJECT_STATUS` covers the shipped engine/physics; the Design Vision covers the game/play layer that comes next. Do not start a play-layer feature without reading it.

---

# ▶ SESSION HANDOFF — 2026-12-05 (v2 step 3 built: the events system, built for v3)

**Fresh session: start here.** Steps 0–2 (below) and the v1 close-out (further below) are still true; this block is what changed since. **Committed, NOT pushed — MJ ratifies first, as with step 2.**

## v2 STEP 3 — THE NEWS — ✅ BUILT, ALL SIX GATES GREEN 2026-12-05

**Governing:** the vault spec's **STEP 3 RULINGS** block (MJ, 2026-11-01, five rulings) + **STEP-3 INPUTS VERIFIED** (Duet Job 32, 2026-12-04; MJ: "Fit to 7") + the v3 plan's **ruling 4** (2026-12-05: step 3 goes first, built for v3 — a year tag and a strength-of-evidence tag on every card from the start). Built on Fable 5.2 under the `/harness` skill (`harness/features.json`, `harness/progress.md`). **Steps 4–6 remain NOT approved.**

**What was built — all in the play layer, `model/` untouched, live only under `events: true`:**
- **`game/src/events/masterDeck.js` — THE MASTER DECK.** All 30 prototype kinds, ids unchanged, **nothing cut**. A kind is cycle-agnostic (year tag `"any"`); it says what it does and what it `needs` (an incumbent, a second party, a mechanic). `buildHand(pack)` is how a cycle SELECTS: each card lands in the hand (stamped with the cycle's **year tag** and its **evidence tag**) or in `ineligible` with a reason. `DATED` is the empty slot for dated historical cards ("2016 as it happened" — banked by MJ until verified event by event).
- **`game/src/events/evidence.js` — ▶ THE SLOT DUET JOB 35 FILLS.** `BY_KIND[1..30]`, every tag `unsupported` today; `BY_YEAR[year]` for per-cycle overrides. Vocabulary `clear / probable / possible / unsupported`. **A tag above `unsupported` without a `source` and a `checked` is refused by Gate E.** Record also holds `effect` (the sourced size) and `note`. Nothing else changes when Job 35 lands — except that the engine's effect sizes (below) should then be set from it.
- **`game/src/events/pack-2016.js` — what 2016 GOP brings.** Ages (Bush 62; `model/` has no age field and is not edited) · capabilities (2016 does **not** draw 5 — no progressive lane; 11, 12 — debates held for step 5; 24 — needs a Democrat; 25 — exit-and-endorse is native since step 2) · **lanes**: the prototype's one-number "ideology" cards re-read as a predicate on ONE existing issue axis (hawks = Foreign Policy 7+, doves ≤ 4, protectionists = Trade 7+, jobs-and-prices = Economy 6+, "moderates" → outsiders = Establishment axis 7+) · cards 1 and 17 → **the establishment candidate** = lowest on the pack's own Establishment axis (**deviation from spec §2.1a**, which proposed deriving it from strength/authenticity/name-rec — the datum already exists, so no derived field was invented) · the **Job 32 shock calendar** (7 counted + 2 same-day), which the fire rate is fitted to and which is NOT a deck.
- **`game/src/events/events.js` — the engine.** Runs at the top of a turn, after dropouts, before the war chest and every contest; every draw from `game.dice.event(turnIndex)`. (1) **News climate**: a two-state hot/quiet weather carried turn to turn — bursty; the first two draws of every turn are always climate then fire-roll, so WHEN news breaks is a pure function of the seed, whatever the player does. (2) Scandals that have come due resolve. (3) One card, weighted by tier, without replacement; a card with nobody to land on goes back. (4) Effects are **persistent** on the live field (polling, momentum, cash). **The player is hit at the same odds as everyone.**
- **Scandal provenance + Teflon (MJ's ruling).** A scandal (cards 6, 8, 9, 10) draws a hidden truth: `true` / `dirty_trick` / `bad_reporting`. The hit lands that night. 1–2 turns later the race learns it (`result.eventFollowUps`): true → nothing returns; dirty trick → 75% returns and the rival nearest the target takes a whiff; bad reporting → 90% returns next turn. **Nothing the newsroom or the voices read carries the truth before then.** Teflon: scandal damage × (1 − 0.8 × authenticity × strength / 100) — Trump absorbs 72%, Rubio 16%; a transform of the frozen calibration pack, no new rating.
- **Card 30** — black-swan, weight 0.1 (3% of seasons), never the player, never the delegate leader, aged 60+; exits through the new `dropouts.forceExit` (same three-part redistribution, reason `"health"`).
- **The leader-floor override (owed since step 2 — now paid).** `momentumBrake.award(…, floorOffName)`: a **TRUE, black-swan-tier scandal on the delegate leader** switches his floor off for that turn's contests, in the real run and the counterfactual alike. Nothing weaker does. If the lead changes hands mid-turn the new leader is floored as usual.
- **`turnLoop.js`** — `result.event`, `result.eventFollowUps`, `contests[].floorOff`, `playerMoves.cashFromNews` (a mega-donor can hand the player cash). **`profiles.js`** gained `v2-2016-noevents` (dev/sweep only — the step-2 world, for same-seed comparison).
- **UI** — `resultsPanel.js`: 📰 / 🚨 BLACK SWAN newsflash, what moved, "Nobody knows yet whether it is true", the follow-up lines, and **the year + evidence tag on every card** ("2016 deck · evidence … UNSUPPORTED (not yet checked)"). **All copy DRAFT** — joins MJ's one copy sitting. `sound.js`: **Tier 4 klaxon** (black-swan card ONLY — one call site) and **Tier 3 sting** (major card, or a scandal's truth coming out); one sound per batch, highest wins. **MJ has not heard them.**
- **Voices / Gate C** — `context.js` emits `news_event` / `news_follow_ups` only under an events profile, exactly what the panel shows; `prompts.js` FACTS_RULE gained the news rule (the ONLY news; an endorsement or scandal exists only when `news_event` names it; a scandal's truth is unknown until told) and the announcer leads with a black swan. **Debates stay forbidden outright** (Gate C now asserts `NO debates`). PART 4d: no news field under frozen; exact under v2; truth never early.

**Knobs (all in `config-play.js`, each labeled sourced / fit output / sweep output / ⚠ PROVISIONAL):**
- **Fire rate — fitted.** `fit-firerate.js`: every candidate climate held at density 7/22. Chosen "medium" (stay 0.70 · quiet→hot 0.1521 · fire 0.65 hot / 0.15 quiet): the real 2016 season is the median simulated season on back-to-back news days. **Honest limit: one season cannot fit the SHAPE** — 2016 at turn level is consistent with anything from a flat coin to strongly bursty. Density is sourced; shape is MJ's.
- **Effect size — swept.** `EVENT_POLL_SCALE 0.5`, `EVENT_MOM_SCALE 1.0`. **Finding: the polling half of a card is what crowds the player out** — it is permanent and applies in every state left, where the player's push is +4 per point, one state, one night. At the prototype's full sizes emphasis fell 7 points and money 9.5 against step 2.
- **⚠ PROVISIONAL, no source (CC's starting values, MJ's to rule, Job 35's to source):** provenance odds 50 / 25 / 25 · returns 75% / 90% · whiff −1 polling −5 momentum · Teflon max 0.8 · black-swan draw weight 0.5 · card-30 weight 0.1 and age floor 60.

**200-seed acceptance (`node sweep-events.js 200`; saved in `harness/sweep-events-200.txt`) — Cruz win %, same seeds:**

| | v1 band (frozen) | step 2 | **step 3** |
|---|---|---|---|
| hands-off | 18.0 | 23.5 | **22.5** |
| emphasis-only | 25.5 | 34.5 | **35.0** |
| effort-only | 36.0 | 46.0 | **45.0** |
| effort + emphasis | 41.0 | 51.0 | **50.5** |
| + money | 41.0 | 56.0 | **53.0** |
| Trump hands-off | 82.0 | 76.5 | **76.5** |
| Jeb, everything | 0 | 0 | **0** |

Every lever at or above the v1 band and inside noise (±3.5 at 200 seeds) of step 2. Instruments: 7.16 events/season (target 7.00) · a black swan in 48% of seasons · health withdrawal 3% · scandals 201 (true 75 / trick 53 / bad reporting 59) · mean scandal hit Rubio −1.76 vs Trump −0.53 (Teflon) · leader zeroed by momentum 0 of 11,200 · exits 5.08/season (unchanged).

**Gates — six now.** `npm run gate:all` = Gate A · makeRng · Legibility · Broadcast · Gate D · **Gate E (`verify-events.js`, `npm run gate:events`, 14 checks)**. Gate A unchanged: **Trump 1327 / Cruz 978 / Carson 150 / Rubio 16**; `frozen-2016` byte-identical; `model/` no diff. **Existing gates had their LEDGERS extended, not loosened:** Gate D check 4 is now *start + every recorded news move = end*; check 7 counts a floor broken by a true black-swan scandal apart (still 0 by momentum); both cash trails add a donor's cash. Gate E was mutation-tested once (override stubbed → check 13 fails).

**Browser-verified** over a local static server, seeds 20160000 and 20160006: full 22-turn season, 11 events, newsflash + evidence tag + a correction + a dirty-trick unravel rendered, zero console errors. **Not verified: the two new sounds by ear; a keyed run of the voices with news in the JSON.**

**MJ's open choices (each with CC's recommendation) are listed in the vault spec's STEP 3 BUILT block.** In short: burst shape · effect scale · the provisional scandal numbers · who takes the whiff when the "gainer" is the player · the 2016 readings of the lane cards · card 30's leader exemption and age floor · how Job 32's confirmed/partly map onto the evidence scale · the Tier-3 trigger.

**Owed forward:** Job 35 fills `evidence.js` (and then the effect sizes) · step 4: opponents spend cash, persistence-by-character, who-endorses-whom · step 5: debates (cards 11, 12 wake; Gate C's `NO debates` lifts in the same pass) · the dated 2016 deck (banked) · the one copy sitting (step 1 + step 2 + step 3 drafts).

**Next, on MJ's word only: ratify step 3 (then push), then step 4 — opponent profiles (§2.4).**

---

# ▶ SESSION HANDOFF — 2026-11-01 (v2 step 2 built: dropouts + redistribution + momentum brake)

**Fresh session: start here.** Steps 0 and 1 (below) and the v1 close-out (further below) are still true; this block is what changed since.

## v2 STEP 2 — THE FIELD COLLAPSES, THE LEADER IS NEVER ZEROED — ✅ BUILT, ALL FIVE GATES GREEN 2026-11-01

**Governing:** the vault spec §2.2–2.3 **as ruled by MJ 2026-11-01** (design questions 1 and 2 in the spec's ruling block), then *"Step 2, go."* **Steps 3–6 remain NOT approved.** Built on Fable 5.1.

**MJ's two rulings, and what they changed in the spec:**
1. **Redistribution is a THREE-PART rule, not the spec's single proximity rule.** (a) The departing candidate **endorses** his nearest surviving rival on the issues (salience-weighted distance over the six axes) and `ENDORSE_SHARE` of his polling follows the endorsement — the player can be the endorsee. (b) The **remainder** splits across all survivors by **polling × proximity × momentum** (proximity = exp(−d/`REDIST_PROX_SCALE`) is the brake on a rich-get-richer split). (c) **Money plays no part** — step 1 already converts cash into reach; counting it here would be twice. **MJ added: the newsroom and headline announce the exit endorsement.** Conservation is exact (the last survivor absorbs the float residue).
2. **The delegate leader is NEVER zeroed by momentum alone** — *"especially if that candidate has a lot of money and a strong campaign org."* **One exception, MJ's: an EVENT may do it** (scandal-class card) → owed by step 3; the floor is unconditional today (recorded in `FUTURE_FEATURES.md` seed #3).

**What was built — all in the cluster layer, `model/` untouched, profile-gated:**
- **`game/src/cluster/dropouts.js`** — runs at the TOP of each turn, before the war chest and before any contest. Trigger: more consecutive contests below the 15% gate (absent from the awards list) than the candidate's allowance; **never the delegate leader; never the player** (step-2 decision, flagged — the game needs its player); the **funds-exhausted trigger is written but dormant** until step 4's opponents spend cash. The exiting candidate stays in `game.field` at its index with `active:false`, keeps its delegates, freezes its momentum; the engine is handed the live subset (`liveField`). Exits ride on `result.exits` and `game.exits`.
- **Persistence stand-in — MONEY BUYS TIME (step-2 addition, flagged for MJ).** Allowance = `DROPOUT_NONVIABLE_CONTESTS` (2) + 1 per `DROPOUT_PERSIST_CASH_PER_CONTEST` (8) of cash, capped at +4. **Found in the first sweep:** with a flat N=4 every minor candidate quit on the same morning (turn 5, Super Tuesday) because the first four contests are all Trump-vs-Cruz — a nine-field artifact, not 2016's shape; and because Rubio/Kasich/Christie were all leaving together, everyone's "nearest rival" was Cruz. Cash is the one data-grounded thing that separates the minors (Jeb 100 … Huckabee 4), and it stays out of the voter flows per ruling 1(c). Result: Huckabee Feb 20 → Kasich/Christie/Paul Feb 23 → Rubio Mar 1 (34% of seasons) → Bush Mar 5 (74%), with the establishment lane consolidating on Rubio and the outsider lane on Carson — the 2016 story. Step 4's profiles add persistence-by-character on top.
- **`game/src/cluster/momentumBrake.js`** — (1) **leader viability floor**, implemented the way the player's levers work: a *transient input adjustment*. `award()` snapshots the dice and the live delegates, runs the frozen `awardDelegates`, and if the unique delegate leader (>0) is absent from the awards it rewinds both, lifts his momentum one `LEADER_FLOOR_STEP` notch and re-runs — the same dice draws every try — until he clears the gate; the lift is reverted before `processContestMomentum`. He scrapes in; he is never handed a bonus. **Applied identically in the legibility counterfactual** (turnLoop calls `award()` for both runs), so the gold line never credits the floor to the player — Gate D check 3's no-op invariant under `v2-2016` is the proof. The lift is reported on the contest result (`leaderFloor`) as a cause that was not the player. (2) **Momentum band** ±`MOMENTUM_CAP` after every contest.
- **`turnLoop.js`** — `dropouts.apply` first; `brake.award` for real and counterfactual; `brake.clampBand` after momentum; `dropouts.noteContest` keeps streaks from the real run only; `result.exits`, `result.contests[].leaderFloor`. Under `frozen-2016` every one of these is a no-op (Gate A, Legibility, Broadcast all unchanged and green).
- **`config-play.js`** — `DROPOUT_NONVIABLE_CONTESTS 2 · DROPOUT_PERSIST_CASH_PER_CONTEST 8 · DROPOUT_PERSIST_MAX_EXTRA 4 · DROPOUT_MIN_FIELD 2 · ENDORSE_SHARE 0.35 · REDIST_PROX_SCALE 2.0 · REDIST_MOM_PULL 120 · MOMENTUM_CAP 90 · LEADER_FLOOR_STEP 5 · LEADER_FLOOR_MAX_TRIES 100`. **All set by `sweep-cluster.js`, grid recorded in the file.** M_CAP was the agency lever: at 60 the band clipped the challenger's upside (Cruz effort-only fell 46→32%); at 90 every lever is at or above the v1 band; 120+ gains nothing and erodes the favorite.
- **200-seed acceptance (`node sweep-cluster.js 200`), frozen → v2:** Cruz hands-off 18 → 23.5 · effort-only 36 → 46 · effort+emphasis 41 → 51 · +money 56 · **Trump hands-off 82 → 76.5 (still the favorite)** · **Jeb max-money 0 → 0** · **leader zeroed 0 of 11,200 contests** · floor lifts 1,472, failed 0 · 5.08 exits/season. **The cluster made the player's levers stronger, not weaker** (spec §7's failure criterion).
- **UI** — `resultsPanel.js`: a `📰 X SUSPENDS CAMPAIGN — endorses Y` newsflash per exit with the top flows and delegates kept, and a muted `⚖ Leader's floor held` line where it fired (**both DRAFT copy, MJ's pass pending**); `hud.js`: suspended campaigns greyed with `OUT mm-dd`, delegates still shown. Quick Start deliberately unchanged — it states what the player controls, never what the game does (SLICE4 governing principle). `rules.html` + both READMEs gained "The field collapses" (DRAFT) and the voices' not-modeled list was corrected.
- **Voices / Gate C** — `context.js` emits `this_turn_result.campaign_suspensions[]` (candidate, endorsed, polling_redistributed_to, delegates_kept), `standings[].campaign_suspended`, and `field.suspended_campaigns` **only under a dropouts profile**; `prompts.js` FACTS_RULE gained the campaign_suspensions rule — the exit endorsement is the ONLY endorsement in the game — and the announcer opens with a suspension when there is one (MJ's instruction). Gate C PART 4 now requires the `campaign_suspensions` rule text; PART 4c asserts no suspension field leaks under `frozen-2016` and that under `v2-2016` the context carries every exit exactly.
- **Gate D (`verify-cluster.js`)** — STEP-0 INERTNESS retired as planned, replaced by STEP-2 LIVE; check 2 compares the two v2 seasons to each other (not to runPrimary); **check 4 is LIVE** (60 seeds × 2 profiles: conservation, frozen never exits, never the player / the leader, flows sum, endorsee in the race, minimum field); check 6d compares money vs no-money **within v2** (the profiles are different worlds now); **check 7 is new** — frozen at 20160201 must still reproduce the bug (13 of 56), v2 across 60 seeds × {hands-off, all-in} must show 0 leader-zero contests, 0 floor failures, 0 band breaches.
- **Re-baselined: nothing in frozen.** Gate A still Trump 1327 / Cruz 978 / Carson 150 / Rubio 16. The new `v2-2016` sweep baseline is the 200-seed line above.

**Owed forward, recorded where it lives:** step 3 — the event override on the leader floor (`FUTURE_FEATURES.md` #3) and Sound Tiers 3–4; step 4 — opponents spend cash (wakes the funds trigger), persistence-by-character, who-endorses-whom by profile. **MJ's rulings still wanted:** the player-never-exits decision; the cash-funded persistence addition; the three DRAFT copy surfaces.

**Next, on MJ's word only: step 3 (events, ported and adapted, §2.1) — design questions 3 (hard = better allocation, never more resources) is step 4's; question 4 (two national promises, locked) is step 5's. Step 3 has no gut question in the ruling block, but §2.1's fire rate and card cuts are his to confirm.**

---

# ▶ SESSION HANDOFF — 2026-09-28 (v2 step 1 built: the war chest)

**Fresh session: start here.** Step 0 (below) and the v1 close-out (further below) are still true; this block is what changed since.

## v2 STEP 1 — MONEY BUYS EFFORT — ✅ BUILT, ALL FIVE GATES GREEN 2026-09-28

**Governing:** the vault spec §2.5, plus MJ's ruling of 2026-09-28: *"Build step 1 as specced with the two guards."* The two guards came from a Mastermind Council run the same morning (Drucker, Adams, Naval, Hill; synthesis in the vault, `06 - Leisure/Election Game/2026-09-28 Council Run — The Money Rule (step 1).md`): **(1) a per-turn spend ceiling; (2) an acceptance test that a badly run Jeb Bush still loses.** The council's unanimous constraint — money buys effort as *capacity*, capped, and never touches polling — is met by construction, because bought points enter the same pool the campaign lever spends and the per-state cap still binds. **Steps 2–6 remain NOT approved.**

- **`game/src/levers/moneyLever.js`** — `cand.cash` (seeded from the frozen data's `funds` in `buildField`; the engine never reads it) is drawn down when the player buys extra effort points at `MONEY_COST_PER_EFFORT` each, up to `MONEY_MAX_EXTRA_PER_TURN` per turn (guard 1), **and only up to what today's ballot can absorb** (`contests × MAX_PER_STATE − EFFORT_POOL`; a one-state day sells nothing). That last rule was found in the first sweep: a naive max-spend burned Cruz's whole chest on three single-state days before Super Tuesday, for nothing. **Money buys reach across states, never a bigger hammer in one.** Profile-gated: under `frozen-2016` the receipt is zero and cash never moves.
- **`turnLoop.js`** — `moneyLever.apply` runs once per turn before any contest; throws if effort allocated exceeds the pool; `playerMoves` now carries `bought / spent / pool / cashAfter`.
- **`config-play.js`** — `MONEY_COST_PER_EFFORT: 2`, `MONEY_MAX_EXTRA_PER_TURN: 4`, **set by `sweep-money.js` (200 seeds), not by feel.** Grid recorded in the file. Chosen point: Cruz effort-only 36.0% → effort+money 39.0%; effort+emphasis 41.0% → +money 46.0%; **Jeb with all $100: 0.0%**; Trump with everything 90% (was 88.5%). Money weighs about what the emphasis lever weighs. **Finding worth keeping: at some settings money HURT Cruz (cost 2/ceiling 2: 41 → 34%)** — early bought wins make him delegate leader sooner and `MOM_LEADER_BLEED` turns against him. Peaking early is real in this engine.
- **UI** — `turnPanel.js` gains the WAR CHEST row (only when `game.profile.money`): cash, points bought, cost, and why nothing is buyable when so; effort `+` now stops at 3 per state (the cap was silent before). `resultsPanel.js` prints the receipt line when something was bought. `quickStart.js` gains a DRAFT WAR CHEST line (MJ copy pass pending), shown only when the lever is live (`install({ money })` from `main.js`). Tooltip beat is DRAFT too.
- **Voices** — `prompts.js` FACTS_RULE rewritten: money exists for the voices **only when the JSON carries `campaign_cash` fields**, which `context.js` emits only under a money profile (`campaign_cash_remaining`, `campaign_cash_at_start`, `player_extra_effort_bought_this_turn`, `player_campaign_cash_spent_this_turn`, and a `war_chest` lever description). Fundraising, donors, ads, endorsements, debates, scandals stay forbidden. **Gate C PART 4 updated accordingly** ("money" left the forbidden list; the `campaign_cash` rule is now required) and **PART 4b added**: no cash field leaks under `frozen-2016`; under `v2-2016` the context tracks the player's cash exactly every turn.
- **Gate D check 6 (`verify-cluster.js`)** — frozen ignores spend · ceiling and capacity hold, cash arithmetic exact · **Jeb max-money wins ≤ 5% of 60 seasons and Trump stays modal (measured 0.0%)** · money never weakens the player (effort+money within 3 pts of effort-only on the same 60 seeds; measured 25.0% → 36.7%).
- **Re-baselined: nothing.** `frozen-2016` is byte-identical (Gate A: Trump 1327 / Cruz 978 / Carson 150 / Rubio 16). The STEP-0 INERTNESS sub-check still passes because a no-move season buys nothing; it retires at step 2 as planned.

**Next, on MJ's word only: step 2 (dropouts + momentum brake, one pass, one sweep).** Step 2 reads `cash` for the funds-exhausted dropout trigger.

---

# ▶ SESSION HANDOFF — 2026-09-22 (v2 step 0 built)

**Fresh session: start here.** The 2026-08-08 block below is the v1 close-out and still true; this block is what changed since.

## v2 STEP 0 — rules profiles + split dice + Gate D — ✅ BUILT AND GREEN 2026-09-22

**Governing document:** the vault spec `06 - Leisure/Election Game/2026-09-22 04 SPEC — The Cluster (Events · Dropout · Momentum · Opponents).md`, §1 and §7 row 0. **MJ approved step 0 ONLY. Steps 1–6 are NOT approved and must not be started** — each comes back to MJ on its own, with something to look at. Step 1 (money rule, §2.5) is next when MJ says so.

**What step 0 is:** plumbing that changes **no game rule** and is self-proving — Gate A still returns Trump 1327 / Cruz 978 / Carson 150 / Rubio 16 at seed 20160201.

- **`game/src/profiles.js` — rules profiles.** `frozen-2016` (every cluster flag off — Gate A lives here forever) and `v2-2016` (every flag on — the real game). Flags: `money` / `dropouts` / `momentumBrake` / `events` / `opponentMoves`, one per build step. Both objects frozen; an unknown name throws. **`newGame(playerId, seed, profileName)` — profile omitted ⇒ `frozen-2016`**, so every pre-v2 gate, sweep and harness stayed pinned to Gate A's world with zero edits (verified: `prove-mechanism.js` Cruz +8 / Trump −8; `sweep-emphasis.js` 18 / 25.5 / 36 / 41 — identical to the recorded baselines). `main.js` creates the browser game under `v2-2016`; `?profile=frozen-2016` forces the frozen one and shows the DEV badge.
- **`game/src/dice.js` — split dice.** `game.dice.contest` is the v1 generator under its new name (seeded with the master seed **unchanged** — see the deviation note). `game.dice.event(t)` / `game.dice.opponent(t)` return a **fresh generator per turn** from `deriveSeed(seed, purpose, t)` (FNV-1a fold + murmur3 finalizer). They refuse a missing, negative or fractional turn index, so a per-turn stream can never be shared across turns by accident. **No consumer exists yet** — they are the sockets steps 3 and 4 plug into. `game.rng` is an alias of `game.dice.contest`.
- **`game/verify-cluster.js` — Gate D**, `npm run gate:cluster`, now the fifth member of `gate:all`. Checks 1–3 are live (profile isolation incl. the hard-coded Gate A numbers; stream independence — 126 side draws injected across a season move zero contest results; counterfactual honesty — per-turn streams replay identically and are distinct across turn/purpose/seed; Slice 2 no-op invariant holds under `v2-2016`). **Checks 4 and 5 print `PASS (vacuous)`** — the assertion is written and runs (polling-sum conservation; opponent effort ≤ `EFFORT_POOL`, ≤ 1 emphasis axis) but has nothing to bite on until steps 2 and 4. A vacuous pass is printed as such so it can never be mistaken for a live one. **One sub-check is time-limited: STEP-0 INERTNESS asserts `v2-2016` == `frozen-2016`. Retire it when step 2 lands** — from then on the two are expected to differ.
- **`turnLoop.js`** draws from `game.dice.contest`; the result object now carries `profile`. The header comment lists where each step's hook lands and which flag gates it. No flag is read at step 0.

**⚠️ One deliberate deviation from the spec table (§1.2b):** the table wrote the contest stream as `hash(seed, "contest")`. That would have moved every Gate A number. The spec's own governing sentences — "byte-identical to today", "Gate A never needs re-baselining" — win over the cell, so the contest stream is seeded with the **master seed unchanged** (identity derivation) and only the event/opponent streams are hashed. Recorded in `dice.js`; machine-checked (contest stream == `mulberry32(seed)` over 8,000 draws).

**Gate count is now five.** `npm run gate:all` = Gate A · makeRng · Legibility · Broadcast · **Gate D (cluster)**. All five green at this commit; `model/` has no diff.

---

# ▶ SESSION HANDOFF — 2026-08-08 (session close)

**Fresh session: start here.** Everything below this block is build history. This block is the live state.

## Closed today (2026-08-08)

- **Quick Start modal BUILT** — the highest-impact piece of Slice 4. New `game/src/ui/quickStart.js` (overlay, five panels: THE RACE / THE TURN / YOUR LEVERS / THE GOLD READOUT / THE BROADCAST), wired into `main.js` boot; `.qs-*` styles in `newsroom.css`. Auto-opens on first launch (`localStorage` flag `egv1.quickstart_seen`, set on dismiss), re-openable from a **? HOW TO PLAY** header button. Verified live in a browser: first-launch auto-open, dismiss, no-reopen after reload, header-button re-open, Escape close, game unbroken, zero console errors. **All copy is DRAFT** — structure locked, wording replaceable; final copy is a separate pass.
- **Slice 4 spec written** — `game/SLICE4_QUICKSTART.md`. Carries the **governing principle (set by MJ 2026-08-08): the modal covers what a player must know before turn one; the broadcast voices cover everything learned after; deeper system logic lives in the README, not the UI.** The modal states what the player controls, never what the game does in reply — momentum and system responses are deliberately excluded. Also records: gold-readout panel included (the `(16 vs 14)` counterfactual reading is not discoverable unaided), levers kept to one panel, and the pattern note that `candidateSelect.js` is an inline panel — the play layer had no existing overlay, so the overlay was built new in the shared visual language.
- **README "How the simulation works" section added** (`game/README.md`) — the destination of the modal's footer link. Anticipation-building, not spoiler: determinism, 2016 allocation rules, momentum (behavior gestured at, constants withheld), the measured counterfactual, voice constraints. Flagged DRAFT alongside the modal copy.
- **Democratic-primary v2 seed — already logged, verified, not duplicated.** `FUTURE_FEATURES.md` already carries the 2026-08-08 section with the "second rules engine, not a reskin" reasoning (proportional + 15% threshold + CD splits; superdelegates outside the contest loop).

## Closed 2026-08-07

- **SLICE 3 ACCEPTED** — MJ's keyed 22-turn playtest, played as Ted Cruz from `file://`. **Cruz won the nomination.** All three broadcast voices held character across the full run; the two-paragraph commentator constraint did not flatten the voice; **zero CUT OFF markers** (the commentator's `max_tokens: 1500` holds). Character review of `game/src/broadcast/prompts.js` is **closed — no further changes**. Details in the SLICE 3 ACCEPTED section below.
- **Root entry point repointed.** Root `index.html` used to load the parked 2024 prototype, so unzip-and-double-click started the *wrong game*. The prototype page is now **`prototype-2024.html`** (same directory, all 28 asset paths still resolve) and root `index.html` is a **launcher** that redirects to `game/index.html`, with a fallback link, a build-step hint, and a labeled link to the prototype. Deliberately a launcher, **not** a copy of the game page — one canonical HTML, no drift. Both READMEs rewritten to match. **VERIFIED LIVE 2026-08-07 (MJ):** double-clicked from the filesystem, the meta-refresh fired, and it landed on the 2016 GOP candidate picker. Confirmed in a real browser, not by path analysis.
- **Version control live.** `git init` → **3 commits** → pushed to the **private** repo `Doorkeeper-MJ/election-game` (`main`). Local and remote HEAD verified identical at `43de932`. **Repo visibility CONFIRMED on github.com 2026-08-07 (MJ):** Private badge beside the repo name, lock icon in the breadcrumb. Secret scan before the first commit: **clean** — no key, token, or credential anywhere, `.claude/settings.local.json` and `node_modules/` excluded, **`game/dist/app.js` committed on purpose** (the distribution promise needs the prebuilt bundle in the repo — `.gitignore` says so in a "do not clean this up" block).
- **Repo hygiene.** `.gitattributes` pins `* text=auto eol=lf` so checkouts are byte-identical across machines. `model_backup_2026-06-09.zip` deleted — git versions `model/` now; recoverable via `git show 5a7af37:model_backup_2026-06-09.zip`.

## What remains on v1 — three items

1. **Slice 4 — ✅ COMPLETE 2026-08-08.** Quick Start modal (copy FINAL), "?" tooltips (copy FINAL), rules page `game/rules.html`, and the visual-polish pass (stale "v1 Slice 1" labels stripped from title/header, favicon added, help button legibility bump, turn-heading hierarchy fix). See `game/SLICE4_QUICKSTART.md`. **Two items judged out of the pass's scope and logged, not built:** (a) the full prototype newsroom port — scoreboard lower-third, tile map — is a layout redesign; the minimal theme is now the deliberate v1 look; (b) the advisor/commentator "ask" buttons render on turn 1 before any result exists — whether a pre-result ask degrades gracefully is untested behavior, not CSS, and needs its own look.
2. **Sound — ✅ BUILT 2026-08-10.** Tiers 1/2/5 + Poll-Close Drumroll per `game/SOUND_SPEC.md`, all **WebAudio-synthesized** in `game/src/ui/sound.js` — no audio files, no fetch, works unkeyed and from `file://` by construction. Hooks in `main.js` only (the spec's original `turnLoop`/`evaluateEnd` hook points are gate-driven pure functions — audio there would break `gate:all`; spec updated). Drumroll holds the results REVEAL ~1.8s, engine resolves instantly; muted → no delay. Tier 2 = player wins delegates where they campaigned (uses the `playerMoves` field). No-stacking enforced by construction (one cue per batch, highest wins); Tier 5 once per game. Mute toggle in header, session-persisted, kills audio instantly. **No Tier 4 path exists — confirmed by absence**: no cue for Tiers 3/4 is defined anywhere, and the shipped bundle greps clean for it. Browser-verified: reveal-hold + instant muted reveal + full muted season to conclusion, zero console errors. **5a fanfare is the documented placeholder** — Doorkeeper Original Music sting swaps in at `cues.fanfare` post-ship. **SOUND APPROVED — MJ full listen 2026-08-10:** tick, chime, drumroll, and end cue all land; pacing holds across a season; no changes. Tag `v1.1.0` created at `3934724`; **release PUBLISHED 2026-08-10** (notes approved by MJ as written): `https://github.com/Doorkeeper-MJ/election-game/releases/tag/v1.1.0`. Pending: MJ's 10-second double-click of the v1.1.0 ZIP, and the item-4 cold test (see DoD item 4).
3. **Ship mechanics — investigated and largely closed 2026-08-08** (MJ final copy throughout). Done: the **three-state readout fix** (no moves / measured effect / moves-that-measured-zero each get their own honest line — `turnLoop.js` now records `playerMoves` on the result, additive only, gates untouched); **both READMEs restructured play-path-first** (ZIP → extract → double-click; npm demoted to "For developers"); **launcher hint** now leads with the real likeliest failure (unextracted ZIP) with the build note demoted to a developers line; **repo description** updated; **GitHub Release v1.0.0** cut for a stable link. ZIP artifact verified end-to-end earlier the same day (prebuilt dist ships, full turn plays from the extracted archive, zero console errors). **Pre-first-result ask verified clean** (stubbed-fetch live test: well-formed payload with `this_turn_result: null`, both voices render, no error path). **`file://` re-verification — ✅ CLOSED 2026-08-10, verified by MJ on the RELEASE ARTIFACT, not inferred:** downloaded the v1.0.0 release ZIP, extracted to `Downloads\election-game-1.0.0 (1)\election-game-1.0.0\` (path with spaces and parentheses — held), double-clicked root `index.html` from `file://`: launcher redirect fired, Quick Start modal opened, `rules.html` opened from the modal footer, **full race played to completion** (Trump, Cruz second, Carson third, Rubio fourth). Broadcast voices held character — **keyed path** (a key was stored in that browser), which also re-confirms the browser-direct API from a `file://` origin on the shipped artifact. **DoD item 2 is verified on the release artifact.**

**REPO IS PUBLIC — 2026-08-08.** `github.com/Doorkeeper-MJ/election-game`, flipped with MJ's explicit approval after identity scrub. History was **rewritten** the same day (all commit hashes changed, force-pushed): every commit re-authored to the GitHub noreply address, and the Remark email scrubbed from historical `PROJECT_STATUS.md` content. **Any pre-rewrite clone elsewhere is now invalid — re-clone, don't pull.**

## ▶ THE SINGLE NEXT ACTION

**Ship close-out — run the v1 Definition of Done as a checklist.** All build items are done. Remaining: (1) **MJ listens to the sound layer once** (synth quality + drumroll pacing are his call; a re-cut release would carry any tweaks); (2) walk DoD items 1–5 and declare, or fix what fails; (3) decide whether v1.0.0 stands as the ship tag or a v1.1.0 release is cut with sound included — **the v1.0.0 release ZIP predates the sound layer**, so shipping sound requires a new tag/release.

Separate small item, schedulable anytime: **MJ's copy pass** over the README "How the simulation works" / `rules.html` content — the only player-facing copy without a pass; modal and tooltip copy are FINAL.

- **After building:** `cd game && npm run build`, then `npm run gate:all` (all **six** must stay green — Gate D `gate:cluster` joined 2026-09-22, Gate E `gate:events` 2026-12-05), then commit — including the rebuilt `game/dist/app.js`. `?seed=NNNNNNNN` on the URL locks the seed for repeatable checks; `?profile=frozen-2016` pins a browser game to the Gate A world.

## Things a fresh session would otherwise rediscover the hard way

- **`max_tokens` is not a word budget — it depends on the MODEL.** `claude-opus-5` runs **adaptive thinking on by default** (a breaking change from Opus 4.8, where omitting the `thinking` field meant no thinking), and `max_tokens` caps **thinking + visible text together**. This is what truncated the commentator at ~130 words against a 400 ceiling on 2026-08-06 — and why three prompt-side fixes could not work: a model cannot see its own budget. **Changing any voice's model requires revisiting its `max_tokens` in the same edit.** The `VOICES` table in `game/src/broadcast/client.js` carries this rule; the announcer's 200 is safe *only* because Sonnet 4.6 does no thinking there. Gate C PART 5 now machine-checks that a clipped voice can never render as a finished call.
- **`file://` play is CONFIRMED** for the keyed build — verified in the Aug 7 playtest. The earlier worry that a `null` origin would be CORS-rejected, or that `localStorage` wouldn't hold the key across a double-click launch, did not materialize. Do not re-add a "serve the folder" instruction; the only prerequisite is that `npm run build` has run once.
- **`model/` is FROZEN.** Read by the play layer, never written. Play-layer tuning lives in `game/src/config-play.js`.
- **V2 SEEDS BANKED 2026-08-07** in `FUTURE_FEATURES.md` — momentum runaway (the delegate leader's raw score can go negative and be floored to 0.1, making him non-viable in a contest he leads by ~200 delegates; observed at seed 20160201, 2016-03-08, Cruz taking 150 of 150 across four states), no dropout logic (all nine candidates dilute the viability denominator all season), and AI candidates that respond to the player (cross-referenced to the July 27 AI-opponents seed, not duplicated). Also added: the **events system** as its own entry — it does not exist in v1, the prototype implementation is at `scripts/data/eventsDeck.js` + `scripts/engine/events.js`, and Sound Tiers 3/4 depend on it. **None of it is v1** — all of it invalidates Gate A baselines and the 200-seed sweep, which is exactly why it is banked rather than built.
- **Git conventions here:** branch is `main`, identity is set **repo-local** (`Michael A. Jones`, GitHub noreply email — switched off the Remark domain 2026-08-08 ahead of taking the repo public), remote is `origin` → `Doorkeeper-MJ/election-game`. Credentials are stored by Git Credential Manager, so pushes no longer prompt. **Rebuild and commit `game/dist/app.js` alongside any change under `game/src/` or `model/`** — a source change without the rebuilt bundle silently ships a stale game.

---

## PLAY LAYER — v1 Slice 1 (`game/`) — COMPLETE 2026-06-09

A fresh play layer now lives in **`game/`**, built ALONGSIDE a **FROZEN `model/`** (the validated 2016 GOP engine). The play layer *wraps* `model/`; it never modifies it. None of this project's old `scripts/` "Election 2024" engine logic is reused — `scripts/` is **visual reference only**.

**Slice 1 scope (done):** candidate select → **one calendar DATE per turn** → **"where to campaign"** lever (bounded effort → transient polling bump on the player's candidate only) → resolution through the frozen engine (`awardDelegates` + `processContestMomentum`) → clinch (1237) / calendar-end → nominee declared → Play Again. v1 ends at the primary (no general election).

**Acceptance Gate A — PASS** (`npm run gate`; re-runnable, exits non-zero on any drift):
- **Digit-for-digit:** no-move playthrough == `runPrimary` single run, seed 20160201 — **Trump 1327 / Cruz 978 / Carson 150 / Rubio 16**, rest 0.
- **Copy-identity:** play-layer `mulberry32` byte-identical to the canonical one (sourced live from frozen `model/sim2016.js`) across **8,000 draws (4 seeds × 2000)**.

**Three written invariants (machine- or comment-enforced):**
1. **Single rng instance** — one `mulberry32(seed)` created once per game in `gameState.newGame`, threaded to every `awardDelegates` call; never re-seeded per turn/contest. **⚠️ SUPERSEDED 2026-09-22 (v2 step 0, deliberate and flagged in the spec):** the game now carries **split dice** (`game/src/dice.js`). The **contest** stream keeps this invariant exactly — one generator, seeded with the master seed unchanged, never re-seeded — so Gate A's numbers are untouched. Two further streams, `dice.event(t)` and `dice.opponent(t)`, are **fresh per turn**, derived from `(seed, purpose, turnIndex)`, and never touch the contest stream. The stronger invariant: **every stream is a pure function of (seed, turn), so any run replays exactly and any turn replays in isolation.** Machine-checked in `verify-cluster.js` (Gate D). `game.rng` remains an alias of `game.dice.contest`.
2. **Copy-identity machine-check** — the gate extracts the canonical `mulberry32` from frozen `model/sim2016.js` source and asserts byte-identical output.
3. **Calendar-order resolution** — contests resolve in `calendar2016` array order; date-grouping is display-only and never reorders resolution.

**Bridge (decision #4 = bundler over hand-rolled shim):** esbuild bundles `src/main.js` + the frozen `model/` into `dist/app.js`. esbuild **reads `model/`, never writes it** (all six `model/*.js` still dated 2026-06-09). Build: `npm run build`. Trade-off accepted: loses pure double-click-to-play; gains a bridge that never tempts a "just tweak `model/` so it loads" edit.

**Engine stays frozen.** Play-layer tuning lives in `game/src/config-play.js` (bounded magnitudes), entirely separate from `model/config.js` (validated knobs). v1 is all-additive.

**Models:** this build authored on **Opus 4.8** (Fable 5 suspended by US directive since June 12). ~~The in-game Campaign Advisor (Slice 3) will call **claude-sonnet-4-6**~~ — **SUPERSEDED 2026-07-25, see the Slice 3 split-model note below.** Key via localStorage like the old autopsy feature, no streaming in v1.

**Banked — Gate addition B (not yet relevant):** browser-direct API key in localStorage is fine for a local single-player tool but **NOT ship-safe** for public/commercial release (would need a proxy). Lands as a README note when the advisor ships in Slice 3.

**Playtest 1 + lever validation (2026-06-15):** Slice 1 played in-browser; full game completes cleanly. The "where to campaign" lever was investigated mechanism-first (`game/prove-mechanism.js`, `game/sweep-lever.js` — play-layer tooling, engine frozen, `config-play.js` unchanged on disk):
- A single-seed playtest (seed 20160201: Cruz +5) read as "too weak," but a 200-seed sweep shows focused-all-in Cruz **wins 31%** at the current magnitude (maxBump 12) vs 17.5% hands-off — inside the target "earned upset" band (25–33%), Trump still favored. The single seed misled (the project's own "sweep, don't guess" lesson). Distribution is a smooth band, no cliff; win rate saturates ~70% and *declines* past maxBump ~40 (Cruz becomes leader → `MOM_LEADER_BLEED` works against him).
- Mechanism note: an inferred "bump knocks minors below 15% viability → feeds Trump" was **DISPROVEN** by instrumentation — only Trump & Cruz are viable in a typical contest anyway; the bump cleanly transfers **Cruz +8 / Trump −8** per targeted state. The lever helps Cruz; single-seed swings are momentum dynamics (working as designed).
- **Decision: NO config change** — the lever is correctly tuned. `config-play.js` stays at 4 / 12.

**REQUIREMENT (Slice 2/3) — LEGIBILITY:** a single game must SHOW the player their effort working. Surface the per-turn effect of effort (e.g. *"Your push in Texas: Cruz +8, Trump −8"*) so even a losing seed feels like the choices mattered. This is the real fix for the "feels weak" perception — not magnitude. Pairs with the contest-results panel (Slice 2) and the advisor (Slice 3).

**SLICE 2 — COMPLETE 2026-07-18 (pending MJ's felt playtest).** Full build in one session per the staged plan (`game/SLICE2_LEGIBILITY.md`): real-engine counterfactual per contest (no-op invariant + Gate A non-perturbation, machine-gated in `game/verify-legibility.js`), per-turn legibility readout ("↳ your moves here: Cruz +2 (16 vs 14) · Trump −2", flip banner, net summary), and the **emphasis lever** (`game/src/levers/emphasisLever.js` — one axis per turn; strength ⇒ lean-in authenticity bump, weakness ⇒ shore-up shift toward mood; transient, bounded, mutation-safe, knobs in `config-play.js` at 2/2/2). 200-seed balance sweep (`game/sweep-emphasis.js`): hands-off 18% · emphasis-only 25.5% · effort-only 36% · both 41% — emphasis meaningful but secondary, stacking sub-additive, Trump still favored; NO config change, magnitude judgment to MJ's playtest. Browser smoke on seed 20160272: Iowa flips Cruz 16–14 with full readout. Engine frozen throughout; all gates green (`verify-gate.js`, `verify-makerng.js`, `verify-legibility.js`).

**SLICE 2 ACCEPTED — 2026-07-18, MJ felt-playtest on seed 20160272:** full season played; verdict "my decisions clearly affected the results on most turns." Final-turn exhibit: New Jersey — Cruz +21 (21 vs 0) — a losing seed showing real agency to the last day. Emphasis knobs stand at 2/2/2.

**SLICE 3 BUILT — 2026-07-25** (prompts reviewed and **ACCEPTED 2026-08-07** — see SLICE 3 ACCEPTED below). Pillar 4 shipped as a **three-voice broadcast**, not a single advisor. All three read one shared factual context (`game/src/broadcast/context.js`) built from live state + the Slice 2 `result.contests[].effect` counterfactuals; no voice can cite a number that isn't in it.

**SPLIT MODELS (supersedes the single claude-sonnet-4-6 advisor note above):**
| Voice | Model | Cadence | Role |
|---|---|---|---|
| Play-by-play announcer | `claude-sonnet-4-6` | auto, every result | present-tense call + tactical read baked in |
| Campaign advisor (inside) | `claude-sonnet-4-6` | on demand | loyal staffer, "we/our path"; competent, conventional, carries the insider blind spot **by design** |
| TV commentator (outside) | `claude-opus-5` | on demand | detached analyst; names the structural truth; **usually sharper, not an oracle** |

**Reasoning for the split:** Opus 5 is reserved for the one voice whose value IS depth of insight — the outsider who has to see the whole board and say the unwelcome thing. Sonnet carries the per-turn announcer (fires 20+ times a season; speed and cost matter) and the advisor (deliberately conventional — the reliable inside read the outsider usually beats). Paying Opus rates for the voice that is *supposed* to be conventional would buy nothing. `claude-opus-5` verified against Anthropic's models docs 2026-07-25: pinned dateless snapshot, no date suffix.

**The balance mechanic (why the player's judgment matters):** the commentator gets a per-turn `vantage` field — `measured` (stay tight to what the numbers support) or `bold` (commit to a forward call the data allows but doesn't guarantee). It is a deterministic function of (seed, turn) — ~1 turn in 3 is bold — so a re-render can never re-roll it. Same facts in both modes; only the projection distance changes. That is how an honest outsider overreaches, and it makes "which voice do I trust this turn?" a real skill.

**Acceptance Gate C — BROADCAST: PASS** (`npm run gate:broadcast`; full suite `npm run gate:all`): context fidelity (delegates/standings/clinch/calendar-sum/season totals recomputed independently), effect passthrough (Slice 2 deltas/flips identical into context), vantage determinism, and **prompt guardrails** — a machine check that all three system prompts carry the no-fabrication rule and explicitly forbid the systems this game does not model (money, fundraising, ad spending, endorsements, debates, scandals). Nothing stops a voice inventing a budget except that check, so it is a gate, not a comment.

**SLICE 3 ACCEPTED — 2026-08-07, MJ keyed playtest.** Full **22-turn season played as Ted Cruz**, keyed, launched from `file://` — **Cruz won the nomination.** Every open acceptance question answered in play:
- **Character held across the full run.** All three voices stayed in character start to finish. The two-paragraph commentator constraint (added 2026-08-06) did **not** flatten the voice.
- **Prompt character review CLOSED.** `game/src/broadcast/prompts.js` reviewed in full — **no further changes**. The strings stand as written.
- **No truncation.** Zero CUT OFF markers across the season; the commentator's `max_tokens: 1500` holds.
- **The race read as a race.** It went back and forth rather than running away, and the momentum **leader-swap brake was observed working in play** — the runaway self-corrects once the challenger passes the leader and `MOM_LEADER_BLEED` starts working against him instead of for him. The un-braked half of that dynamic is banked to v2 (`FUTURE_FEATURES.md` → V2 SEEDS 2026-08-07); v1 balance stands.

**`file://` play CONFIRMED for the keyed build.** The browser-direct API path works from a `file://` origin. The earlier concern — that a `null` origin might be CORS-rejected, or that `localStorage` wouldn't persist the key across a double-click launch — did not materialize. v1 keeps double-click-to-play *after* `npm run build`.

**BROADCAST TRUNCATION — found and fixed 2026-08-06 (the reason 1500 is the number).** The commentator was cutting off mid-sentence at ~130 words against a 400-token ceiling. Root cause was **not** the prompt: `claude-opus-5` runs **adaptive thinking on by default** — a breaking change from Opus 4.8, where omitting the `thinking` field meant no thinking — and `max_tokens` caps **thinking plus visible text together**. Most of the 400 was spent before a word was written, which is why three successive prompt-side fixes could not work: a model cannot see its own budget. Fixes shipped: commentator `max_tokens` **400 → 1500**; a visible **CUT OFF** marker so a clipped voice can never render as a finished call; `usage.output_tokens` reported in the console warning so the next one diagnoses itself. **Gate C gained PART 5 — TRUNCATION SURFACING** (`npm run gate:broadcast`), which drives the real client + panel with `fetch` stubbed and asserts both directions (clipped ⇒ marked, complete ⇒ clean); verified to fail on a deliberate regression. The `VOICES` table now carries the standing rule: **`max_tokens` is not a word budget — it depends on the MODEL**, and changing a voice's model requires revisiting its ceiling in the same edit. The announcer's 200 is safe *only* because Sonnet 4.6 does no thinking there.

**NEXT — v1 ship list, Slices 1–3 CLOSED:**
1. **Slice 4** — menu/visual polish + tooltips. *(Quick Start modal ✅ 2026-08-08, copy DRAFT.)*
2. **Sound** — Tiers 1/2/5 + Poll-Close Drumroll per `game/SOUND_SPEC.md` (Tiers 3–4 parked to v2; ship checklist must confirm **no Tier 4 path exists**).
3. **Gate addition B — ✅ SATISFIED.** Already written during the Slice 3 build; it is `game/README.md` § API key. Restated at the root README too (2026-08-07), since that is the file a distributor reads first: a browser-direct key is fine for a local single-player tool, **not ship-safe** for public or commercial release (key is readable out of `localStorage`; calls unmetered and unauthenticated; a public build needs a server-side proxy). **Ship unkeyed.**
4. **Root entry point — ✅ REPOINTED 2026-08-07.** Root `index.html` used to load the parked 2024 prototype, so unzipping and double-clicking the obvious file started the *wrong game*. Now: the old prototype page is renamed **`prototype-2024.html`** (same directory, so its `scripts/` + `styles/` paths still resolve), and root `index.html` is a **launcher** that redirects to `game/index.html`, with a visible fallback link, a build-step hint for the blank-page case, and a labeled link to the parked prototype. Deliberately a launcher and **not** a copy of the game page — one canonical HTML, no drift. Root `README.md` rewritten to lead with the v1 game; the prototype is documented as reference-only.
5. **Ship mechanics** — browser smoke-test, distribution. (READMEs ✅ done 2026-08-07.)

**`file://` DISTRIBUTION PROMISE — INTACT and LIVE-VERIFIED 2026-08-07.** Definition-of-Done item 2 (unzip → double-click → play) holds after the Slice 1 bundler decision, with one added step: `npm run build` must have run once so `game/dist/app.js` exists. Both entry points open from `file://` with no server — the bundle is a plain IIFE, nothing uses ESM or fetches local assets, and every path is relative. **MJ double-clicked the root `index.html` and reached the candidate picker**, so this is confirmed end-to-end in a browser rather than inferred from path resolution. The keyed 22-turn Slice 3 playtest also ran entirely from `file://`, which separately confirms the browser-direct API path works from a `null` origin.

Session-start chore ✅ DONE 2026-07-25: esbuild installed locally (`node_modules/.bin/esbuild` 0.21.5); `npm run build` no longer needs npx.

**V2 SEEDS BANKED — 2026-07-27 (MJ playtest burst):** four ideas captured to `FUTURE_FEATURES.md` under the v1-ships-first rule — AI opponents (sequel territory: breaks determinism, hence breaks Gate A + the legibility counterfactual), spoken broadcast booth (cross-links the vault's Voice-as-Medium seed, which currently *excludes* this game — exclusion must be consciously lifted if ever built), era-appropriate anchor personas (**guardrail: original invented personas only, no real named broadcasters**), and convention/crowd ambient audio (cheapest of the four — pure audio files, no AI, no per-play cost; still held off v1 to hold scope). **None of it is v1.** v1 sound remains Tiers 1/2/5 + Poll-Close Drumroll.

**v1 ship features — banked specs (built near ship, after Slice 2):** Sound integration — see `game/SOUND_SPEC.md`. v1 scope = Tiers 1/2/5 + Poll-Close Drumroll; Tiers 3–4 (upset sting, Black-Swan klaxon) parked to v2 because v1 has no events/upset-call system. Original 5-tier doctrine preserved in that spec.

## Step 15.7 — Tuning Pass — COMPLETE

Shipped across two work sessions in 2026-05-22:

1. **Polling display clamp** — `Math.min(100, Math.max(0, p))` for display only; raw `rt.polling` unbounded internally. Six sites: `scripts/ui/hud.js:38`, `scripts/ui/candidateSelect.js:19`, `scripts/ui/actionsPanel.js:66`, `scripts/ui/endGameScreen.js:121`, `scripts/engine/autopsy.js:239`, `scripts/engine/autopsy.js:286`.
2. **Dropout instrumentation** — `EG.debug.dropouts = true` enables per-turn pressure trace with `[poll=X del=Y mo=Z]` component breakdown. In `scripts/engine/contests.js#checkDropouts`. Threshold untouched at 35.
3. **Biden inactive** — `scripts/data/candidates.js` D01 `initiallyActive: false`. DEM field becomes Harris / Phillips / Williamson. Eliminates the Harris-vs-Biden co-frontrunner deadlock that produced 10/10 brokered DEM conventions.
4. **LEADER rally weight 6 → 14** — `scripts/engine/aiPlayer.js:34`. Triggers Trump's Rally specialty (×1.5 effective 21, top of his row).
5. **Ground Game `contestMultDelta` 0.4 → 0.25** — `scripts/engine/actions.js`. Tames the base delegate-multiplier without removing the strategic dimension.
6. **Specialty does NOT compound on `contestMultDelta`** — `scripts/engine/actions.js#applyEffect`. Affinity still compounds. This is the key structural fix: previously DeSantis got `1 + (0.25 × 1.5 × 1.3) = ×1.49` per contest, an unintended specialty×affinity×base double-stack. Now: `1 + (0.25 × 1.3) = ×1.33`. Specialty still boosts the action's primary effects (polling, momentum).

### Verified end-state (Node `vm` harness, 10 seeded SIM RESTs against on-disk code)

```
seed | R nom        | Trump | DeSantis | Haley | margin
1    | Trump        | 953   | 800      | 175   |   +153
2    | Trump        | 962   | 819      | 171   |   +143
3    | Trump        | 998   | 791      | 191   |   +207
4    | Trump        | 953   | 809      | 165   |   +144
5    | Trump        | 1073  | 667      | 175   |   +406
6    | Trump        | 987   | 774      | 172   |   +213
7    | DeSantis     | 941   | 847      | 184   |    +94   ← upset, narrow
8    | Trump        | 1132  | 651      | 197   |   +481
9    | Trump        | 952   | 808      | 172   |   +144
10   | Trump        | 1001  | 757      | 163   |   +244
```

**Trump wins 9/10. Avg margin +223. Range +94 to +481.** Hits the user's spec of 80-90% Trump dominance with DeSantis as a credible-but-usually-unsuccessful challenger (seed 7: DeSantis ekes out a 94-delegate upset). Conventions resolved cleanly without brokered modal triggering in any of the 10 runs.

### Things that did NOT reproduce headlessly (left as open carry-over to next session if user wants to revisit)

- **The user's reported "all candidates 0 delegates at end of game" observation.** Headless Node sims show delegates persisting normally through conventions and general election. Likely either (a) a misread of browser state at the wrong moment, (b) PLAY AGAIN reset confusion, or (c) a browser-specific quirk. Not worth chasing unless it re-surfaces.
- **The user's reported "brokered conventions 9/10 both parties" observation.** Headless 0/10 brokered with current code. Same caveat.

## Lessons for future tuning passes (worth keeping)

- **Build a Node `vm` harness early.** It took 20 minutes to wire up and turned every tuning question from "what does the user think?" to "what does the data say?" Predicted outcomes from real numbers > guesses. Wire it up at the start of any tuning pass.
- **Sweep, don't guess.** When I tested 9 tuning options across 10 seeded sims, the right answer was immediately obvious. Single-point tests can mislead.
- **When the model says X is the issue, don't assume reverts are safe.** I recommended reverting the Ground Game 0.4→0.25 change alongside applying Option D, thinking the multiplier-stacking fix would be sufficient. It wasn't — the 0.25 nerf was doing real work too. Always re-verify after a revert proposal; never bundle a "revert" with a "new fix" in one decision.
- **Diagnose-then-tune, not tune-and-hope.** Two sessions in, the diagnostic harness immediately surfaced that DeSantis dominance was real but the brokered/zero-delegate observations were ghosts. The earlier rounds of blind constant-cranking accomplished nothing.

## Done (verified in browser)

1. Skeleton + newsroom theme
2. Data layer (16 candidates, 57 states/territories, 49 contests, 30 events)
3. Game-state model (`EG.state`)
4. US tile-grid map with state coloring
5. Candidate HUD (left panel)
6. Turn-loop scaffold + NEXT TURN button
7. Step 1 — earn campaign points
8. Step 2 — action picker (Rally / Ad Buy / Ground Game / Debate Prep)
9. Step 3 — run contests + **candidate eligibility model** + **momentum mechanic** (chips on HUD, mini-bar on player card, ±40 threshold news, composite-pressure dropout). Design in `MOMENTUM_PLAN.md`.
10. Step 10 — random events from the 30-card deck. Per-card structured mechanic (tier / resolver / deltas) in `data/eventsDeck.js`; engine in `engine/events.js`. 50% per-turn fire, draw-without-replacement, 5 black swans with race-shaping magnitudes, full momentum coupling.
11. Step 11 — convention + nominee declaration (`engine/convention.js`). Single-survivor and clinched-first-ballot paths verified end-to-end in a full-season playthrough (Trump 1803, Harris 3296 in the verified run). Game ended cleanly with ELECTION CONCLUDED.
12. Step 11.6 — **candidate-select modal**. `scripts/ui/candidateSelect.js` overlay at boot lists the 10 active primary-eligible candidates (6 REP + 4 DEM, filtered by `primaryEligible && initiallyActive`) grouped by party. Click → `EG.setPlayer()` → hide → unlock NEXT TURN. Removed the `humanPlayerId = 'R01'` default in `main.js`; button starts disabled. Console override (`EG.setPlayer('R01')` pre-boot) still skips the modal. ~140 lines CSS in `newsroom.css` matching newsroom theme.
13. Step 12 — **scoreboard refinement**. Broadcast-style lower-third strip between header and stage. `engine/scoreboard.js` writes `EG.state.scoreboardSnapshot` (phase-aware: primary, convention, general, concluded) after the per-turn `refreshPhase()` so it reflects the *upcoming* contest, not the one that just ran. `ui/scoreboard.js` reshapes content per phase: primary shows leader · clinch threshold · % bar per party; convention swaps to "★ NOMINEE" gold treatment once `state.nominees[party]` is set; general shows EVs / 270 with toss-up chip; concluded shows full-width called-race banner. Removed the stub `scoreboard` STEPS entry; clinch thresholds (1215 GOP / 1967 DEM) cached on first read from convention rows in the calendar.
14. Step 13 — **AI opponents** (`engine/aiPlayer.js`). Called at top of `engine.actions.run()`. Classifies each non-human active primary-eligible candidate into LEADER / CONTENDER / LONGSHOT / ENDANGERED (based on party-delegate lead + polling + dropout pressure + contests-run gate), then scores the 4 actions via a 4×4 matrix × specialty multiplier × ±10% jitter, stages the winner via `actions.stage()`. Console debug behind `EG.debug.ai = true`. `SCORE_MATRIX` exposed for live tuning. Side effect: Haley's drift question from Step 12 is now even more pronounced since Trump actively spends CP — see [[feedback-momentum-drift-by-design]] in memory.
15. Step 14 — **general election + end-game screen**. `engine/generalElection.js` runs per-state R-vs-D outcome (47/48 national anchors ± margin2020/2 swing, third-party ideology-proximity siphon, swing-state ±5 / safe-state ±2 noise, momentum × 0.1 boost). Writes `s.generalWinner`, sums EVs by re-iterating states (does NOT mutate `nominee.delegates` — that field stays primary count for HUD). Sets `EG.state.nominees.winner` if any nominee ≥ 270. `ui/endGameScreen.js` full-screen modal pops on phase=='concluded' with three tone variants (🏆 PRESIDENT / 🥈 RUNNER-UP / 🚪 PRIMARY-OUT). PLAY AGAIN wired through `EG.newGame()`.
16. **Step 15 polish pass — 5/7 items done.** All verified in-browser.
    - **15.1** — **Action × contest-type interaction** (audit finding #6). Per-state affinity ×1.3/×0.8 in `engine/actions.js`: Rally ↔ retail (pop<4M)/media (pop>12M), Ad Buy inverse, Ground Game ↔ Proportional/WTA, Debate Prep ↔ Caucus/Super-Tuesday. Stacks with specialty. AI score also multiplies affinity so opponents adapt. Action-panel UI shows affinity tag line under description.
    - **15.2** — **SIM ALL / Auto-Play.** Header buttons `▶▶ SIM PRIMARY` and `▶▶▶ SIM REST` loop `turnLoop.next()` with `EG.state.simAll = true`; `aiPlayer.run` then stages for the human too. Full game in <1 second. Try/finally guarantees flag cleanup; `MAX_TURNS=200` safety cap.
    - **15.3** — **Candidate-select polish.** Ideology bar (0-10 gradient blue→grey→red with diamond marker), specialty preview chips (BONUS/PENALTY — only shows wired actions), difficulty tier badge (FAVORITE/CONTENDER/LONGSHOT from `polling×0.5 + funds×0.1 + nameRec×0.1`).
    - **15.4** — **Brokered convention modal + forced playtest.** `engine/convention.js` accumulates ballot snapshots and writes `EG.state.brokeredPending` when multi-ballot. `ui/brokeredModal.js` animated ballot-by-ballot reveal (~0.6s per column). Suppressed during SIM ALL. `EG.debug.forceBrokered(party)` redistributes delegates 45/28/27 across all primary-eligible to guarantee IRV. Verified live: Haley nominated ballot 7.
    - **15.5** — **Election Autopsy (hybrid).** `engine/autopsy.js` template generator (3 paragraphs — primary recap, general recap, human outcome — parses newsLog for nominee reason). `engine/autopsyAI.js` browser-direct Claude API call (Sonnet 4.6, `max_tokens: 800`, `anthropic-dangerous-direct-browser-access: true` header, no caching/streaming). Key in `localStorage` (`eg.claude_api_key`), validated `sk-ant-...` prefix. End-game modal renders template by default with `✨ AI AUTOPSY` upgrade button; failure preserves template. Per-error-type messages (401, 429, network, format).
17. **Action-system audit pass (2026-05-21).** Guided playthrough as Haley surfaced 6 findings; fixed 4, partially addressed 1, deferred 1.
    - **#1 Turn 1 zero agency** — fixed. `state.js` seeds starting CP as `max(earnedFromFormula, 20)` for active candidates so every player can stage Rally (15) or Debate Prep (20) on Turn 1. Formula duplicated inline with sync-comment pointing at `engine/points.js`.
    - **#2 Action efficiency undifferentiated** — fixed. `engine/actions.js` redesigned around four investment dimensions: Rally `+2 poll, +5 momentum` (streak builder), Ad Buy `+4 poll` (pure polling), Ground Game `+2 poll, ×1.4 dels next contest` (del optimizer; was ×1.3), Debate Prep `+3 poll, +3 momentum` (balanced). Each action answers a different strategic question.
    - **#3 Candidate specialties unwired** — fixed. `actions.js` reads `bonusAction`/`penaltyAction` from candidate data and applies ×1.5/×0.5 multipliers to polling, momentum, and Ground Game's del-multiplier delta. `actionsPanel.js` shows green BONUS / red PENALTY badges with the multiplier appended to the description. `auditSpecialties()` runs once at boot via `main.js` and warns about specialty refs pointing to actions not in DEFS (12 such refs across Fundraise / Policy Announcement / Surrogate Deployment / Opposition Research / Air War — fill the gap when those actions get built). CSS `.action-btn-badge` variants in `styles/newsroom.css`.
    - **#4 WTA double-punishes runner-up** — fixed. `engine/contests.js#updateMomentumForContest` tiers `delegateSignal`: `+5` (got dels) / `−3` (no dels but overperformance ≥ +2, moral victory) / `−10` (flopped). `MOMENTUM_PLAN.md` §2 formula + decisions table updated with rows 5–6.
    - **#5 Early action economy thin** — partially addressed by #1's CP floor (Turn 1 now offers a real choice). Watchlist item — re-evaluate in a longer playthrough.
    - **#6 Actions don't interact with contest type** — deferred to Step 15 (Rally better in retail-politics states, Ad Buy in big media markets, Ground Game better in Proportional, etc.).

## Caveats inside the "Done" list

- **Brokered convention not playtested.** The multi-ballot IRV + ideologically-weighted redistribution path only executes when no candidate hits majority on ballot 1, which didn't happen in the verified run. Code paths exist and have console-driven test recipes in the Step 11 chat history; needs a wild primary season (or contrived state) to exercise in real play.
- **Full-season replay not re-verified post-audit.** The Trump 1803 / Harris 3296 result was captured before the action-system audit pass changed five formulas (starting CP, action effects, specialty multipliers, WTA delegate signal). Game still ends cleanly with ELECTION CONCLUDED, but absolute numbers will differ. Re-verify when convenient.

## 🏁 v1 DEFINITION OF DONE — OFFICIAL (set by MJ, 2026-07-27)

> **This supersedes the old prototype ship checklist**, which lived here and referred to the parked `scripts/` "Election 2024" build (`EG.debug.forceBrokered`, convention modal, AI autopsy — none of which exist in the active play layer). That dead checklist is preserved at the bottom of this file under *Archive*, for history only. **It is not the finish line and must not be worked.**

**THE FINISH LINE, IN ONE SENTENCE: _"A friend can play it, voices optional."_**

**v1 is SHIPPED when all five are true:**

1. **It plays start to finish, honestly.** Pick candidate → 22 turns → nominee → play again, with no dead ends. **All four gates green:** Gate A (digit-for-digit engine identity), makeRng (snapshot/restore fidelity), Legibility (zero-move = zero effect; counterfactual never perturbs the real game), Broadcast (context fidelity + prompt guardrails). `npm run gate:all`.
2. **A non-technical friend can open it and play.** A build he **launches without npm, without a build step, and without running a server** — plus a **plain-English README written for him**, not for a developer. *(Note: Slice 1 traded away double-click-to-play for the esbuild bridge. Restoring a just-open-it build is real work and belongs to this line item — it is the biggest unknown in the runway.)*
3. **The broadcast works, and the voices are clearly optional.** The game plays fine with no key. If he adds **his own** key, all three voices speak. The README **tells him plainly that it bills his account.**
4. **Slice 4 done to "clear," not "perfect."** Quick Start modal (goal / levers / turn structure / win condition) + static **"?"** tooltips per panel. **Static help only — no Tutorial Mode.** Good enough that a stranger isn't confused; not polished to a standard nobody asked for.
   > **STATUS: OPEN — pending one cold test. NOT declared on judgment (MJ ruling, 2026-08-10).** Everything is built and all copy is MJ-final, but no third party has ever opened the game. **Acceptance criterion, recorded so it doesn't drift:** a friend who has not heard about the game opens the release ZIP with no instructions from MJ beyond the link, and **reaches turn 2 without asking MJ anything.** That closes item 4. Anything they DO have to ask becomes the next help-surface fix.
5. **Sound built: Tiers 1/2/5 + Poll-Close Drumroll.** Placeholder fanfare is fine for v1; the original **Doorkeeper Original Music** cue is a post-ship replacement (per `game/SOUND_SPEC.md`).

**EXPLICITLY NOT IN v1** — all banked in `FUTURE_FEATURES.md`, none of it blocks the ship: AI opponents · spoken broadcast booth · era-appropriate anchor personas · convention/crowd atmosphere · public/proxy hosting.

> **"What is not finished is not."**

**Gate-B tiers, for clarity about what "shipped" does and does not mean:**
| Audience | Status | What it needs |
|---|---|---|
| **(a) MJ, personal use** | ✅ **READY NOW** | own machine, own key — exactly the case Gate B blesses |
| **(b) One non-tech friend** | 🎯 **THIS IS v1** | items 2 + 3 above; blockers are usability, not security |
| **(c) Public / commercial** | ❌ **NOT v1, structural** | a server-side proxy holding the key with per-user rate limiting — a backend, hosting, and cost exposure. A separate project, not a task. |

## Post-v1

See `FUTURE_FEATURES.md` for the full backlog: VP pick, sound integration, brokered-convention dealmaking, player documentation, historical-data mode, two-player hotseat.

---

## Archive — OLD 2024 PROTOTYPE ship checklist (dead, history only)

> Preserved from before 2026-07-27. This was the finish line for the **parked `scripts/` "Election 2024" prototype**, NOT the active v1 play layer. Superseded by the v1 Definition of Done above. Do not work these items.

1. **Real-browser playthrough.** Node `vm` harness != live browser. Open `index.html`, click through one full game end-to-end, confirm: candidate-select modal works, NEXT TURN advances cleanly, contests render delegate awards on the map, brokered modal fires correctly when triggered via `EG.debug.forceBrokered('Republican')` (never verified in real play under current balance), end-game modal renders, PLAY AGAIN resets cleanly.
2. **Cross-browser smoke check.** At minimum Chrome + one of Firefox/Edge.
3. **Write README.md** at project root. One screen. Note about optional Claude API key for AI autopsy.
4. **Distribution choice.** Zip + email/Dropbox? GitHub Pages? Send the folder?
