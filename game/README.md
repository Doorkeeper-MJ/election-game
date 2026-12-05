# The Primary — 2016 GOP (v1 play layer)

> **Two tracks:** this folder (`game/`) is the **active v1 play layer**, wrapping the **frozen** validated engine in `../model/`. The parked older "Election 2024" prototype is `../prototype-2024.html` + `../scripts/` + `../styles/` — **visual reference only**. The root `README.md` documents this game, not the prototype. See `../PROJECT_STATUS.md`.

Play the 2016 Republican primary as any candidate in the field, making two real decisions per turn against a historically calibrated engine.

**Scope: the 2016 Republican primary only** — not a general election, not a two-party simulator, not the Democratic side. It runs to the nomination and stops. A Democratic primary is banked to v2 in `../FUTURE_FEATURES.md`.

## Play it

1. Download the ZIP (green **Code** button → **Download ZIP**)
2. **Extract the ZIP — don't open it from inside the archive**
3. Double-click `index.html`

No install, no build, no server. It runs in your browser.

First launch opens a **Quick Start** overlay covering what you control; re-open it any time from **? HOW TO PLAY** in the header.

## Each turn

1. **Where to campaign** — allocate 3 effort points across the states voting that turn.
2. **What to emphasize** — lean into one issue axis, or none.
3. **War chest** *(v2, step 1)* — your candidate's real 2016 campaign funds, as a finite pot. Spend it for a few extra effort points a turn; it never comes back, and it only buys what that day's ballot can absorb (a state takes at most 3 points), so money buys reach across states, never a bigger push in one. Bought points join lever 1's pool; money never touches polling directly.
4. **Run the contest(s)** — and read the gold readout: the *measured* effect of your moves, from a real-engine counterfactual (the same contest re-run with you doing nothing).

Clinch 1,237 delegates or lead when the calendar runs out.

**The news** *(v2, step 3 — DRAFT copy)*. Before a day's voting, news may break: a jobs report, a foreign crisis, an endorsement, a scandal. It comes in bursts — a hot news cycle tends to stay hot — and over a season it averages about seven news days in twenty-two, the density of the real 2016 race. News is something that happened to the race, so its effect stays; it can land on you as easily as on anyone. A scandal may be true, a dirty trick, or bad reporting, and nobody knows which on the night it breaks: the truth comes out a turn or two later, and a false story gives most of its damage back. Some candidates shrug a scandal off — the more authentic and the stronger, the less it sticks. Every news card shows its year and how strong the evidence is that this kind of event really moves a race: *clear*, *probable*, *possible*, or *unsupported* (not yet checked). Today every card says *unsupported*; the tags are filled in as each one is sourced.

**The field collapses** *(v2, step 2)*. A rival who stays below the viability line for long enough suspends his campaign before the day's voting — a richer campaign holds out longer — and the newsroom announces whom he endorsed. His voters move: a share follows the endorsement (to his nearest surviving rival on the issues — which can be you), the rest spreads across the survivors by standing, closeness and momentum. The suspended campaign keeps the delegates it won. You never drop out; the delegate leader never does either.

## The broadcast (optional AI feature)

Three voices call the race. They are **off by default** — the game is fully playable without them.

| Voice | Model | When | What it is |
|---|---|---|---|
| **Play-by-play** | `claude-sonnet-4-6` | automatically, every result | the live call, present tense |
| **Campaign advisor** | `claude-sonnet-4-6` | on demand | your strategist, inside the room — invested and conventional |
| **TV commentator** | `claude-opus-5` | on demand | an outside analyst on no one's payroll — usually the sharper read |

The advisor and the commentator see **exactly the same facts** and disagree only in vantage and emphasis. Neither one lies to you. Part of playing well is learning which one to trust on a given turn — the outsider is usually sharper, but he is outside the room, and roughly one turn in three he commits to a forward call the data allows but does not guarantee.

No voice can invent anything: all three read one shared context object built from live game state and the counterfactual effect data, and `npm run gate:broadcast` machine-checks that their prompts forbid fabricating the systems this game doesn't model (fundraising, donors, ads, debates, scandals — and endorsements beyond the one a suspended campaign makes on its way out; money only as the war chest the JSON carries).

### API key

To turn the broadcast on, click **Add key** in the broadcast panel and paste an Anthropic API key (`sk-ant-...`). It is stored in this browser's `localStorage` and sent only to `api.anthropic.com`.

> ⚠️ **Not ship-safe for public release (Gate B).** A browser-direct API key is fine for a local, single-player tool used by the person who owns the key. It is **not** acceptable for a public or commercial build: anyone with the page can read the key out of localStorage, and calls are unmetered and unauthenticated. Shipping this publicly requires a server-side proxy that holds the key and rate-limits per user. Do not distribute a keyed build.

<!-- Kept in sync with game/rules.html, the player-facing rendered version the
     in-game modal links to (two audiences, two documents — decided by MJ
     2026-08-08). If you edit one, edit both. Modal copy is FINAL (MJ pass
     2026-08-08); this section has not had its own pass yet — see
     SLICE4_QUICKSTART.md "Copy status". -->
## How the simulation works

*For readers who want to understand the system before playing. Nothing here is needed to play — the in-game Quick Start covers what you control, and the broadcast voices narrate the rest as it happens. This is the deeper tour.* *(Players get this same content rendered in-browser at [`rules.html`](rules.html) — the Quick Start links there.)*

**The race is a simulation, not a script.** Every game runs on a seeded random-number generator: a fresh seed each game, so no two races repeat — but the same seed always produces exactly the same race. That determinism is not a limitation, it's the foundation: it is what lets the game *prove* your effect (below) instead of asserting it.

**Delegates are won under the 2016 rules.** Each state awards its delegates in real calendar order under its real allocation style — winner-take-all, proportional, or hybrid — with a viability threshold that cuts off also-rans. The threshold matters more than it looks: in a crowded field, most candidates spend most of the season below it. Watching who clears it, where, is half the race.

**Momentum is real, and it compounds.** Wins feed momentum; upsets pay far more than expected wins; and front-runners bleed it just by being front-runners. The engine's momentum dynamics are the reason a race can swing hard and then swing back — and the reason the leaderboard on a given Tuesday is not the whole story. How exactly it behaves is best discovered by playing; watch what the commentator notices when a challenger starts closing on the leader.

**Your effect is measured, not estimated.** Every turn, after the real contests resolve, the game silently re-runs the same contests through the same engine with your moves removed — same seed, same dice — and diffs the two. The gold readout is that diff. Two properties are machine-gated: doing nothing measures exactly zero, and the measurement never disturbs the live game.

**The field collapses** *(v2)*. Campaigns that stay below the viability line suspend before a day's voting — a richer campaign holds out longer — endorse their nearest surviving rival on the issues, and their voters move: a share follows the endorsement, the rest spreads by standing, closeness and momentum, every point conserved. The delegate leader is never shut out of a state he is contesting by momentum alone; only an event can do that — a true, black-swan scandal on the leader himself (v2 step 3).

**The news** *(v2)*. Before a day's voting, news may break: a jobs report, a foreign crisis, an endorsement, a scandal. It comes in bursts — a hot news cycle tends to stay hot — and over a season it averages about seven news days in twenty-two, the density of the real 2016 race. News is something that happened to the race, so its effect stays; it can land on you as easily as on anyone. A scandal may be true, a dirty trick, or bad reporting, and nobody knows which on the night it breaks: the truth comes out a turn or two later, and a false story gives most of its damage back. Some candidates shrug a scandal off — the more authentic and the stronger, the less it sticks. Every news card shows its year and how strong the evidence is that this kind of event really moves a race: *clear*, *probable*, *possible*, or *unsupported* (not yet checked). Today every card says *unsupported*; the tags are filled in as each one is sourced.

**The voices are constrained.** All three broadcast voices read a single shared fact sheet built from live game state plus those measured effects. They cannot cite a number the game didn't produce — no path exists for one to reach them — and their prompts are machine-checked to forbid inventing the things this game doesn't model: fundraising, donors, ads, debates, scandals; money only as the war chest the fact sheet carries; endorsements only as a suspended campaign's exit endorsement. The advisor is written to be the loyal inside read; the commentator is usually sharper but not an oracle — each turn he is deterministically set to a *measured* or *bold* stance, and learning when to trust him is part of the game.

**What's deterministic:** given a seed, everything — contest results, momentum, the commentator's stance — except the AI voices' wording, which is generated fresh each time from those fixed facts.

## For developers

The repo ships the prebuilt bundle (`dist/app.js`), so playing needs no tooling. To rebuild after changing `src/` or `../model/`:

```bash
npm install          # first time only
npm run build        # bundles src/ + frozen model/ into dist/app.js
```

The bundle is a plain IIFE and every asset path is relative, so the page runs straight from a `file://` origin — no server (confirmed in a full keyed playtest, 2026-08-07). Double-clicking `../index.html` at the repo root lands here too.

Append `?seed=NNNNNNNN` to the URL to lock the seed for repeatable playtests — a dev badge appears when you do.

Append `?profile=frozen-2016` to pin a game to the **frozen** rules profile (every v2 cluster subsystem off — the Gate A world). The browser game otherwise runs under `v2-2016`. Profiles live in `src/profiles.js`; since step 2 the two profiles play differently (war chest, dropouts, momentum brake live under `v2-2016`).

## Gates

```bash
npm run gate            # Gate A — digit-for-digit engine identity
npm run gate:broadcast  # Gate C — broadcast context fidelity + prompt guardrails
npm run gate:cluster    # Gate D — rules profiles + split dice (v2 step 0) + war chest guards (step 1) + dropouts & momentum brake (step 2)
npm run gate:all        # all six gates
```

- **Gate A** — a no-move playthrough must equal `runPrimary` exactly at the same seed, and the play-layer RNG must be byte-identical to the frozen canonical one.
- **makeRng** — snapshot/restore fidelity for the legibility counterfactual.
- **Legibility** — a zero-move season must show exactly zero measured effect, the counterfactual must never perturb the real game, and both levers must be visible in the readout.
- **Broadcast** — context numbers must trace to live state, Slice 2 effect data must pass through unaltered, the commentator's `vantage` must be deterministic, and all three prompts must carry the no-fabrication rule.
- **D — cluster** *(v2)* — a `frozen-2016` game must reproduce Gate A's numbers with the cluster code present; draws on the event/opponent dice must move zero contest results; per-turn streams must be pure functions of (seed, turn) so the counterfactual sees the identical event; no-opponent-resource-cheat is asserted and prints `PASS (vacuous)` until step 4.
  Step 1 adds the money checks: `frozen-2016` ignores the spend entirely; the per-turn ceiling and the ballot-capacity rule hold and the cash arithmetic is exact; **a Jeb Bush spending all of his $100 still loses** (at most 5% of seasons; Trump stays the modal winner); and money never weakens the player's existing levers (effort+money win rate within 3 points of effort-only, same seeds, same profile).
  Step 2 makes the dropout check live and adds the brake: field polling is conserved every season under both profiles; `frozen-2016` never records an exit; no exit is ever the player or the delegate leader; each exit's flows sum to its polling; every endorsee was still in the race; the live field never falls below the minimum. The momentum brake: `frozen-2016` at seed 20160201 must *still* reproduce the leader-zero bug (13 of 56 contests — proves frozen is untouched and the count has teeth), and under `v2-2016` across 60 seeds × two strategies the leader is in the awards of every contest, every floor lift holds, and momentum never leaves the band. The Slice 2 no-op invariant under `v2-2016` is what proves the floor is applied identically in the counterfactual.

**The engine is frozen.** `../model/` is read, never written. Play-layer tuning lives in `src/config-play.js`; the validated engine knobs in `../model/config.js` are not touched.
