(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/rng.js
  var require_rng = __commonJS({
    "src/rng.js"(exports, module) {
      function mulberry32(seed) {
        let a = seed >>> 0;
        return function() {
          a |= 0;
          a = a + 1831565813 | 0;
          let t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function makeRng(seed) {
        let a = seed >>> 0;
        const f = function() {
          a |= 0;
          a = a + 1831565813 | 0;
          let t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
        f.getState = function() {
          return a >>> 0;
        };
        f.setState = function(s) {
          a = s >>> 0;
        };
        return f;
      }
      module.exports = { mulberry32, makeRng };
    }
  });

  // src/dice.js
  var require_dice = __commonJS({
    "src/dice.js"(exports, module) {
      var { makeRng } = require_rng();
      function fmix32(h) {
        h ^= h >>> 16;
        h = Math.imul(h, 2246822507);
        h ^= h >>> 13;
        h = Math.imul(h, 3266489909);
        h ^= h >>> 16;
        return h >>> 0;
      }
      function deriveSeed(seed, label, turnIndex) {
        if (!Number.isInteger(turnIndex) || turnIndex < 0) {
          throw new Error(`deriveSeed: turnIndex must be a non-negative integer (got ${turnIndex}) \u2014 per-turn streams are never shared across turns`);
        }
        let h = (2166136261 ^ seed >>> 0) >>> 0;
        for (let i = 0; i < label.length; i++) {
          h ^= label.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        h ^= turnIndex + 2654435769 >>> 0;
        h = Math.imul(h, 16777619);
        return fmix32(h);
      }
      function makeDice(seed) {
        const s = seed >>> 0;
        return Object.freeze({
          seed: s,
          contest: makeRng(s),
          event: function(turnIndex) {
            return makeRng(deriveSeed(s, "event", turnIndex));
          },
          opponent: function(turnIndex) {
            return makeRng(deriveSeed(s, "opp", turnIndex));
          }
        });
      }
      module.exports = { makeDice, deriveSeed, fmix32 };
    }
  });

  // src/profiles.js
  var require_profiles = __commonJS({
    "src/profiles.js"(exports, module) {
      var PROFILES2 = Object.freeze({
        "frozen-2016": Object.freeze({
          name: "frozen-2016",
          cycle: 2016,
          money: false,
          dropouts: false,
          momentumBrake: false,
          events: false,
          opponentMoves: false
        }),
        "v2-2016": Object.freeze({
          name: "v2-2016",
          cycle: 2016,
          money: true,
          dropouts: true,
          momentumBrake: true,
          events: true,
          opponentMoves: true
        }),
        // DEV / SWEEP ONLY — v2-2016 with the news switched off: the step-2 world,
        // kept so a sweep can show what the events did, lever by lever, on the same
        // seeds. Never offered to the player.
        "v2-2016-noevents": Object.freeze({
          name: "v2-2016-noevents",
          cycle: 2016,
          money: true,
          dropouts: true,
          momentumBrake: true,
          events: false,
          opponentMoves: true
        })
      });
      var DEFAULT_PROFILE = "frozen-2016";
      var PLAY_PROFILE = "v2-2016";
      function getProfile(name) {
        const key = name === void 0 || name === null ? DEFAULT_PROFILE : String(name);
        const p = PROFILES2[key];
        if (!p) throw new Error(`Unknown rules profile "${key}". Known: ${Object.keys(PROFILES2).join(", ")}`);
        return p;
      }
      function isProfile(name) {
        return Object.prototype.hasOwnProperty.call(PROFILES2, String(name));
      }
      module.exports = { PROFILES: PROFILES2, DEFAULT_PROFILE, PLAY_PROFILE, getProfile, isProfile };
    }
  });

  // ../model/data-2016.js
  var require_data_2016 = __commonJS({
    "../model/data-2016.js"(exports, module) {
      var AXES = ["Immigration", "Trade", "Economy/Jobs", "Foreign Policy", "Establishment", "Social Conservatism"];
      var cycle2016 = {
        year: 2016,
        party: "Republican",
        mood: [9, 7, 8, 6, 8, 7],
        salience: [9, 7, 8, 5, 10, 5],
        delegatesToClinch: 1237
      };
      var candidates2016 = [
        {
          id: "R16-1",
          name: "Donald Trump",
          party: "Republican",
          polling: 35,
          funds: 50,
          calib: { issues: [9, 9, 9, 7, 10, 5], strength: 9, competence: 7, authenticity: 10 }
        },
        {
          id: "R16-2",
          name: "Ted Cruz",
          party: "Republican",
          polling: 20,
          funds: 25,
          calib: { issues: [8, 5, 6, 6, 8, 9], strength: 7, competence: 7, authenticity: 7 }
        },
        {
          id: "R16-3",
          name: "Marco Rubio",
          party: "Republican",
          polling: 15,
          funds: 22,
          calib: { issues: [6, 3, 5, 8, 3, 8], strength: 5, competence: 7, authenticity: 4 }
        },
        {
          id: "R16-4",
          name: "John Kasich",
          party: "Republican",
          polling: 8,
          funds: 12,
          calib: { issues: [3, 3, 5, 7, 2, 5], strength: 4, competence: 7, authenticity: 5 }
        },
        {
          id: "R16-5",
          name: "Jeb Bush",
          party: "Republican",
          polling: 5,
          funds: 100,
          calib: { issues: [3, 2, 4, 8, 1, 6], strength: 3, competence: 7, authenticity: 3 }
        },
        {
          id: "R16-6",
          name: "Ben Carson",
          party: "Republican",
          polling: 10,
          funds: 28,
          calib: { issues: [7, 5, 5, 4, 9, 9], strength: 3, competence: 8, authenticity: 8 }
        },
        {
          id: "R16-7",
          name: "Chris Christie",
          party: "Republican",
          polling: 3,
          funds: 8,
          calib: { issues: [5, 4, 5, 7, 3, 5], strength: 8, competence: 7, authenticity: 6 }
        },
        {
          id: "R16-8",
          name: "Rand Paul",
          party: "Republican",
          polling: 3,
          funds: 12,
          calib: { issues: [6, 6, 6, 4, 7, 6], strength: 4, competence: 6, authenticity: 7 }
        },
        {
          id: "R16-9",
          name: "Mike Huckabee",
          party: "Republican",
          polling: 2.5,
          funds: 4,
          calib: { issues: [6, 5, 6, 5, 7, 10], strength: 5, competence: 7, authenticity: 7 }
        }
      ];
      var calendar2016 = [
        { date: "2016-02-01", state: "Iowa", delegates: 30 },
        { date: "2016-02-09", state: "New Hampshire", delegates: 23 },
        { date: "2016-02-20", state: "South Carolina", delegates: 50 },
        { date: "2016-02-23", state: "Nevada", delegates: 30 },
        { date: "2016-03-01", state: "Alabama", delegates: 50 },
        { date: "2016-03-01", state: "Alaska", delegates: 28 },
        { date: "2016-03-01", state: "Arkansas", delegates: 40 },
        { date: "2016-03-01", state: "Georgia", delegates: 76 },
        { date: "2016-03-01", state: "Massachusetts", delegates: 42 },
        { date: "2016-03-01", state: "Minnesota", delegates: 38 },
        { date: "2016-03-01", state: "Oklahoma", delegates: 43 },
        { date: "2016-03-01", state: "Tennessee", delegates: 58 },
        { date: "2016-03-01", state: "Texas", delegates: 155 },
        { date: "2016-03-01", state: "Vermont", delegates: 16 },
        { date: "2016-03-01", state: "Virginia", delegates: 49 },
        { date: "2016-03-05", state: "Kansas", delegates: 40 },
        { date: "2016-03-05", state: "Kentucky", delegates: 46 },
        { date: "2016-03-05", state: "Louisiana", delegates: 46 },
        { date: "2016-03-05", state: "Maine", delegates: 23 },
        { date: "2016-03-06", state: "Puerto Rico", delegates: 23 },
        { date: "2016-03-08", state: "Hawaii", delegates: 19 },
        { date: "2016-03-08", state: "Idaho", delegates: 32 },
        { date: "2016-03-08", state: "Michigan", delegates: 59 },
        { date: "2016-03-08", state: "Mississippi", delegates: 40 },
        { date: "2016-03-10", state: "Virgin Islands", delegates: 9 },
        { date: "2016-03-12", state: "District of Columbia", delegates: 19 },
        { date: "2016-03-12", state: "Guam", delegates: 9 },
        { date: "2016-03-12", state: "Wyoming", delegates: 29 },
        { date: "2016-03-15", state: "Florida", delegates: 99 },
        { date: "2016-03-15", state: "Illinois", delegates: 69 },
        { date: "2016-03-15", state: "Missouri", delegates: 52 },
        { date: "2016-03-15", state: "North Carolina", delegates: 72 },
        { date: "2016-03-15", state: "Northern Mariana Islands", delegates: 9 },
        { date: "2016-03-15", state: "Ohio", delegates: 66 },
        { date: "2016-03-22", state: "American Samoa", delegates: 9 },
        { date: "2016-03-22", state: "Arizona", delegates: 58 },
        { date: "2016-03-22", state: "Utah", delegates: 40 },
        { date: "2016-04-01", state: "North Dakota", delegates: 28 },
        { date: "2016-04-05", state: "Wisconsin", delegates: 42 },
        { date: "2016-04-09", state: "Colorado", delegates: 37 },
        { date: "2016-04-19", state: "New York", delegates: 95 },
        { date: "2016-04-26", state: "Connecticut", delegates: 28 },
        { date: "2016-04-26", state: "Delaware", delegates: 16 },
        { date: "2016-04-26", state: "Maryland", delegates: 38 },
        { date: "2016-04-26", state: "Pennsylvania", delegates: 71 },
        { date: "2016-04-26", state: "Rhode Island", delegates: 19 },
        { date: "2016-05-03", state: "Indiana", delegates: 57 },
        { date: "2016-05-10", state: "Nebraska", delegates: 36 },
        { date: "2016-05-10", state: "West Virginia", delegates: 34 },
        { date: "2016-05-17", state: "Oregon", delegates: 28 },
        { date: "2016-05-24", state: "Washington", delegates: 44 },
        { date: "2016-06-07", state: "California", delegates: 172 },
        { date: "2016-06-07", state: "Montana", delegates: 27 },
        { date: "2016-06-07", state: "New Jersey", delegates: 51 },
        { date: "2016-06-07", state: "New Mexico", delegates: 24 },
        { date: "2016-06-07", state: "South Dakota", delegates: 29 }
      ];
      module.exports = { AXES, cycle2016, candidates2016, calendar2016 };
    }
  });

  // src/gameState.js
  var require_gameState = __commonJS({
    "src/gameState.js"(exports, module) {
      var { makeDice } = require_dice();
      var { getProfile } = require_profiles();
      var { candidates2016, calendar2016, cycle2016 } = require_data_2016();
      function buildField(candidates) {
        return candidates.map((c) => ({ ...c, momentum: 0, delegates: 0, cash: c.funds, active: true, nonViableStreak: 0 }));
      }
      function groupByDate(calendar) {
        const turns = [];
        let cur = null;
        for (const contest of calendar) {
          if (!cur || cur.date !== contest.date) {
            cur = { date: contest.date, contests: [] };
            turns.push(cur);
          }
          cur.contests.push(contest);
        }
        return turns;
      }
      function newGame2(playerId, seed, profileName) {
        const s = seed === void 0 || seed === null ? Date.now() >>> 0 : seed >>> 0;
        const profile = getProfile(profileName);
        const dice = makeDice(s);
        return {
          seed: s,
          profile,
          dice,
          rng: dice.contest,
          // alias — same object as dice.contest
          field: buildField(candidates2016),
          cycle: cycle2016,
          calendar: calendar2016,
          turns: groupByDate(calendar2016),
          turnIndex: 0,
          phase: "primary",
          // "primary" | "concluded"
          playerId,
          nominee: null,
          clinch: cycle2016.delegatesToClinch,
          // 1237
          history: [],
          exits: [],
          // step 2 — campaign suspensions this season (dropouts.js)
          eventState: null
          // step 3 — the deck, the news climate, pending scandals (events.js builds it on the first events turn)
        };
      }
      module.exports = { newGame: newGame2, buildField, groupByDate };
    }
  });

  // ../model/config.js
  var require_config = __commonJS({
    "../model/config.js"(exports, module) {
      module.exports = {
        // Authenticity multiplier bounds: Authenticity 0 maps to AUTH_MIN,
        // 10 maps to AUTH_MAX (linear in between). Bounds the "authentic
        // outsider" amplification so it can't swing wildly.
        AUTH_MIN: 0.7,
        AUTH_MAX: 1.3,
        // Scale that puts the 0-10ish calib score on the same magnitude
        // as the polling term inside awardDelegates.
        CALIB_SCALE: 10,
        // Additive resume-bonus per point of Strength / Competence above
        // or below 5 (so +/-0.5 max each at 0.1). ADDITIVE, never multiplier.
        STRCOMP_SCALE: 0.1,
        // Composite-score weights used by awardDelegates.
        W_POLL: 0.3,
        // polling term
        W_MOMENTUM: 0.15,
        // momentum term
        W_ISSUE: 0.1,
        // calibration term (the revived dead slot)
        W_RANDOM: 0.05,
        // random swing term (x20 internally = +/-5)
        // Viability threshold: share of total composite score required
        // to receive delegates in a contest (ported from AwardDelegates).
        VIABILITY: 0.15,
        /* ── Race dynamics (contest-driven momentum) ──────────────
           Separate from the calibration knobs above — these govern
           path-dependence between contests, not candidate scoring.
           Momentum feeds the score via the (pre-existing) W_MOMENTUM
           term; these control how contests move it. */
        MOM_DECAY: 0.7,
        // per-contest momentum decay (v06 engine's existing 0.7)
        /* Winner gains / losers bleed, scaled by EXPECTATIONS — the
           current delegate leader is expected to win, so wins barely
           move them while losses cost dearly; for everyone else the
           reverse. This is what lets a challenger catch fire. */
        MOM_EXPECTED_GAIN: 0.1,
        // leader wins (expected): token gain
        MOM_UPSET_GAIN: 72,
        // non-leader wins (upset): big gain
        MOM_LEADER_BLEED: 50,
        // leader loses (stumble): big bleed
        MOM_LOSE_BLEED: 0.1
        // non-leader loses (expected): token bleed
      };
    }
  });

  // ../model/engine.js
  var require_engine = __commonJS({
    "../model/engine.js"(exports, module) {
      var CFG2 = require_config();
      function computeCalibScore(cand, cycle) {
        if (!cand.calib || !cycle || !cycle.mood || !cycle.salience) return 5;
        let sumSal = 0;
        let sumWeighted = 0;
        for (let a = 0; a < 6; a++) {
          const mood = cycle.mood[a];
          const sal = cycle.salience[a];
          const pos = cand.calib.issues[a];
          sumWeighted += sal * (10 - Math.abs(pos - mood));
          sumSal += sal;
        }
        if (sumSal === 0) return 5;
        const alignment = sumWeighted / sumSal;
        const authFactor = CFG2.AUTH_MIN + cand.calib.authenticity * (CFG2.AUTH_MAX - CFG2.AUTH_MIN) / 10;
        return alignment * authFactor + CFG2.STRCOMP_SCALE * (cand.calib.strength - 5) + CFG2.STRCOMP_SCALE * (cand.calib.competence - 5);
      }
      function awardDelegates(totalDel, field, cycle, rng) {
        const scored = field.map((cand) => {
          const rand = (rng() - 0.5) * 10;
          const calib = computeCalibScore(cand, cycle);
          let score = cand.polling * CFG2.W_POLL + cand.momentum * CFG2.W_MOMENTUM + calib * CFG2.W_ISSUE * CFG2.CALIB_SCALE + rand * CFG2.W_RANDOM * 20;
          score = Math.max(0.1, score);
          return { cand, score };
        });
        const totalScore = scored.reduce((s, x) => s + x.score, 0);
        const viable = scored.filter((x) => totalScore > 0 && x.score / totalScore >= CFG2.VIABILITY);
        const viableTotal = viable.reduce((s, x) => s + x.score, 0);
        const awards = [];
        for (const x of viable) {
          if (viableTotal <= 0) break;
          const share = x.score / viableTotal;
          const dels = Math.round(totalDel * share);
          x.cand.delegates += dels;
          awards.push({ name: x.cand.name, delegates: dels, share });
        }
        return awards;
      }
      function processContestMomentum(field, awards) {
        let winner = null;
        let best = -1;
        for (const a of awards) {
          if (a.delegates > best) {
            best = a.delegates;
            winner = a.name;
          }
        }
        let leader = null;
        let lead = -1;
        for (const cand of field) {
          const key = cand.delegates + cand.polling / 1e3;
          if (key > lead) {
            lead = key;
            leader = cand.name;
          }
        }
        for (const cand of field) {
          cand.momentum *= CFG2.MOM_DECAY;
          if (cand.name === winner && best > 0) {
            cand.momentum += cand.name === leader ? CFG2.MOM_EXPECTED_GAIN : CFG2.MOM_UPSET_GAIN;
          } else {
            cand.momentum -= cand.name === leader ? CFG2.MOM_LEADER_BLEED : CFG2.MOM_LOSE_BLEED;
          }
        }
      }
      function runPrimary(candidates, calendar, cycle, rng) {
        const field = candidates.map((c) => ({ ...c, momentum: 0, delegates: 0 }));
        for (const contest of calendar) {
          const awards = awardDelegates(contest.delegates, field, cycle, rng);
          processContestMomentum(field, awards);
        }
        return field.sort((a, b) => b.delegates - a.delegates);
      }
      module.exports = { computeCalibScore, awardDelegates, processContestMomentum, runPrimary };
    }
  });

  // src/config-play.js
  var require_config_play = __commonJS({
    "src/config-play.js"(exports, module) {
      module.exports = {
        // "Where to campaign" lever.
        EFFORT_POOL: 3,
        // effort points the player allocates per turn
        POLL_BUMP_PER_EFFORT: 4,
        // transient polling added per effort point in a targeted state
        MAX_POLL_BUMP: 12,
        // hard cap on the per-state bump (bounded what-if)
        // "What to emphasize" lever (Slice 2). One issue axis per turn, or none.
        EMPHASIS_STRONG_THRESHOLD: 2,
        // |position − mood| <= this ⇒ the axis is a strength ("lean in")
        EMPHASIS_AUTH_BUMP: 2,
        // lean-in: transient authenticity bump (capped at 10)
        EMPHASIS_SHIFT: 2,
        // shore-up: transient position shift toward mood (never past it)
        // "War chest" lever (v2 step 1, spec §2.5; live only under a profile with money: true).
        // Money buys EFFORT, never polling: bought points join the same pool the campaign
        // lever spends, so the per-state cap above still binds. Starting values; both are
        // sweep outputs per the spec (§8), re-tuned by sweep-money.js, never by feel.
        MONEY_COST_PER_EFFORT: 2,
        // cash per extra effort point (data: Jeb 100, Trump 50, Cruz 25 ... Huckabee 4)
        MONEY_MAX_EXTRA_PER_TURN: 4,
        // council guard 1 — per-turn spend ceiling (extra points, not cash)
        // Set by sweep-money.js, 200 seeds, 2026-09-28. Grid (cost/ceiling → Cruz effort+money win%,
        // effort+emphasis+money win%, Jeb max-money win%): 4/2 → 36.5, 41.0, 0 (money inert) ·
        // 4/4 → 37.5, 43.5, 0 · 2/4 → 39.0, 46.0, 0 (chosen: same weight as the emphasis lever) ·
        // 2/6 → 44.5, 46.0, 0 · 2/2 and 1/4 → money HURT Cruz (34–37%): early wins make him leader
        // sooner and MOM_LEADER_BLEED turns on him. Baselines: effort-only 36.0, effort+emphasis 41.0.
        // ---- THE CLUSTER, step 2 (spec §2.2 dropouts + §2.3 momentum brake; MJ's rulings 2026-11-01).
        // Live only under a profile with dropouts / momentumBrake: true. All sweep outputs (sweep-cluster.js).
        // Dropouts. A candidate exits at the top of a turn after this many CONSECUTIVE contests below
        // the engine's 15% viability gate (not in the awards list). Never the delegate leader; never the
        // player (step-2 decision — the game needs its player; MJ may rule otherwise). The funds trigger
        // (cash <= 0) is written but dormant until step 4, when opponents start spending.
        DROPOUT_NONVIABLE_CONTESTS: 2,
        // Persistence stand-in (step 2 addition, flagged for MJ): MONEY BUYS TIME. A campaign's streak
        // allowance is the base above plus one contest per DROPOUT_PERSIST_CASH_PER_CONTEST of cash on
        // hand, capped at DROPOUT_PERSIST_MAX_EXTRA. Found in the first sweep: with a flat N every minor
        // candidate quit on the same morning (turn 5), because the first four contests are all
        // Trump-vs-Cruz — a nine-field artifact, not a 2016 shape. Cash is the one data-grounded thing
        // that separates them (Jeb 100 … Huckabee 4), and it stays OUT of the voter flows per MJ's rule.
        // Step 4's profiles add the personality component on top of this.
        DROPOUT_PERSIST_CASH_PER_CONTEST: 8,
        DROPOUT_PERSIST_MAX_EXTRA: 4,
        DROPOUT_MIN_FIELD: 2,
        // never shrink the live field below this
        // Redistribution — MJ's three-part rule. (a) the departing candidate endorses the nearest
        // surviving rival on the issues and this share of his polling follows the endorsement;
        // (b) the remainder splits by polling × proximity × momentum; (c) money plays no part.
        ENDORSE_SHARE: 0.35,
        REDIST_PROX_SCALE: 2,
        // proximity weight = exp(−distance / scale); distance = salience-weighted mean |Δposition|
        REDIST_MOM_PULL: 120,
        // momentum factor = 1 + clamp(momentum, ±MOMENTUM_CAP) / this  (→ 0.5 … 1.5 at ±60)
        // Momentum brake. (1) the delegate leader is always viable in a contest he is in — enforced by a
        // transient momentum lift, in LEADER_FLOOR_STEP notches, with the dice rewound each try (engine
        // untouched; same snapshot/restore the counterfactual uses). MJ 2026-11-01: never zero from
        // momentum alone; only an EVENT may do it (step 3 adds that override). (2) cumulative momentum is
        // clamped to ±MOMENTUM_CAP after every contest.
        MOMENTUM_CAP: 90,
        LEADER_FLOOR_STEP: 5,
        LEADER_FLOOR_MAX_TRIES: 100,
        // ---- THE CLUSTER, step 3 — EVENTS (spec §2.1; MJ's rulings 2026-11-01, 2026-12-04, 2026-12-05).
        // Live only under a profile with events: true. Cards, tags and readings live in src/events/.
        //
        // THE NEWS CLIMATE — bursty, not a flat coin (MJ: "randomize… emulate the real world").
        // A two-state weather, HOT or QUIET, carried from turn to turn. The four numbers are FIT
        // OUTPUTS (fit-firerate.js), held to ONE sourced target: 7 shocks across the 22 contest
        // dates of 2016 (Duet Job 32 + CC's checks 2026-12-04; MJ: "Fit to 7"). Long-run density =
        // hot·P_FIRE_HOT + quiet·P_FIRE_QUIET = 7/22 = 0.318. The SHAPE of the burstiness is a design
        // choice — one season of record cannot fit it (see fit-firerate.js's printout) — and is MJ's.
        EVENT_P_HOT_STAY: 0.7,
        // a hot news cycle stays hot
        EVENT_P_QUIET_TO_HOT: 0.1521,
        // a quiet one turns hot   (→ hot 33.6% of turns)
        EVENT_P_FIRE_HOT: 0.65,
        // chance of a card on a hot turn
        EVENT_P_FIRE_QUIET: 0.15,
        // …and on a quiet one
        // fit-firerate.js, 4000 seasons, 2026-12-05 — every row at density 7/22; "2016 sits at" = share of
        // simulated seasons at or below the real season's value (back-to-back news days 2 · longest quiet 5):
        //   flat coin            7.0 ± 2.2 a season · back-to-back mean 2.1 (2016 at 65%) · longest quiet median 6 (45%)
        //   mild   .60 .55/.20   7.0 ± 2.4          ·              2.4 (59%)            ·                      6 (41%)
        //   medium .70 .65/.15   7.1 ± 2.7          ·              2.9 (51%)            ·                      6 (36%)  ← chosen: the real season is the median season
        //   strong .80 .80/.10   7.2 ± 3.8          ·              3.8 (43%)            ·                      8 (26%)  — 18% of seasons get 3 news days or fewer
        EVENT_MAX_REDRAWS: 3,
        // a card with nobody to land on goes back; try another (prototype's budget)
        // THE DRAW — weighted by tier, without replacement. The prototype drew uniformly (weight 1 each).
        // ⚠ PROVISIONAL, no source: black swans at half weight so the klaxon keeps its power (SOUND_SPEC:
        // "the rarer the sound, the more power it keeps"); card 30 far rarer still (MJ: "very rare").
        EVENT_TIER_WEIGHT: { minor: 1, major: 1, black_swan: 0.5 },
        EVENT_WEIGHT_HEALTH_EXIT: 0.1,
        EVENT_HEALTH_EXIT_MIN_AGE: 60,
        // ⚠ PROVISIONAL. The prototype said "over 70"; nobody in the 2016 field was (Trump 69).
        // EFFECT SIZE — multipliers on the deck's polling / momentum deltas. The deck carries the
        // PROTOTYPE'S numbers (unsourced; evidence tag "unsupported" on every card until Duet Job 35).
        // These two are sweep outputs (sweep-events.js): how hard the news may hit before it drowns the
        // player's levers.
        EVENT_POLL_SCALE: 0.5,
        EVENT_MOM_SCALE: 1,
        // Set by sweep-events.js, 200 seeds, 2026-12-05. Cruz win% rows: hands-off / emphasis / effort /
        // effort+emphasis / +money, [Trump hands-off], {Jeb max-money}. Same 200 seeds throughout.
        //   v1 band (frozen)        18.0 / 25.5 / 36.0 / 41.0 / 41.0 [82.0] {0}
        //   step 2 (news off)       23.5 / 34.5 / 46.0 / 51.0 / 56.0 [76.5] {0}
        //   POLL 0.5 · MOM 0.5  →   22.0 / 34.0 / 41.5 / 51.5 / 51.0 [77.5] {0}
        //   POLL 0.5 · MOM 1.0  →   22.5 / 35.0 / 45.0 / 50.5 / 53.0 [76.5] {0}   ← chosen: every lever inside noise of step 2
        //   POLL 1.0 · MOM 0.5  →   19.5 / 29.5 / 41.0 / 48.5 / 48.5 [79.5] {0}
        //   POLL 1.0 · MOM 1.0  →   20.5 / 27.5 / 43.5 / 50.0 / 46.5 [78.0] {0.5}  the prototype's sizes: emphasis −7, money −9.5 vs step 2
        //   POLL 1.5 · MOM 1.0  →   18.0 / 31.0 / 42.5 / 46.0 / 44.5 [80.0] {0.5}
        //   POLL 1.5 · MOM 1.5  →   21.0 / 31.0 / 43.0 / 47.0 / 44.0 [75.5] {0}
        // FINDING: the POLLING half of a card is what crowds the player out. An event's polling move is
        // PERMANENT and applies in every state left; the player's own push is +4 per effort point, one
        // state, one night. At the prototype's sizes the news outweighs the campaign. Momentum decays on
        // its own (×0.7 a contest), so its scale barely matters. Every row is at or above the v1 band;
        // 0.5 is the row where step 3 costs the levers nothing. Job 35's sourced sizes replace this.
        //   at the chosen scale — swan weight 0.25 / 0.5 / 1: no lever moves outside noise;
        //   Teflon 0 / 0.8 / 1: none either (Teflon is a realism rule, not a balance lever).
        // SCANDAL PROVENANCE (MJ 2026-11-01: "really true, or a dirty trick, or bad reporting").
        // ⚠ PROVISIONAL, no source — every number in this block is CC's starting value, MJ's to rule,
        // Job 35's to source. bad_reporting = 1 − the two below.
        SCANDAL_P_TRUE: 0.5,
        SCANDAL_P_DIRTY_TRICK: 0.25,
        SCANDAL_RETURN_DIRTY_TRICK: 0.75,
        // "most of the damage returns"
        SCANDAL_RETURN_BAD_REPORTING: 0.9,
        // "near-full recovery"
        SCANDAL_WHIFF_POLLING: 1,
        // "a whiff on whoever it helped" — the rival nearest the target
        SCANDAL_WHIFF_MOMENTUM: 5,
        // TEFLON (MJ: "some candidates can make it through, almost unscathed"). Share of a scandal's
        // damage absorbed = EVENT_TEFLON_MAX × authenticity × strength / 100, both from the frozen
        // calibration pack: Trump (10 × 9) absorbs 72%, Rubio (4 × 5) 16%. ⚠ The 0.8 is PROVISIONAL.
        EVENT_TEFLON_MAX: 0.8
      };
    }
  });

  // src/levers/campaignLever.js
  var require_campaignLever = __commonJS({
    "src/levers/campaignLever.js"(exports, module) {
      var CFG2 = require_config_play();
      function bumpForState(moves, stateName) {
        if (!moves || !moves.effort) return 0;
        const pts = moves.effort[stateName] || 0;
        if (pts <= 0) return 0;
        return Math.min(pts * CFG2.POLL_BUMP_PER_EFFORT, CFG2.MAX_POLL_BUMP);
      }
      function totalAllocated(moves) {
        if (!moves || !moves.effort) return 0;
        return Object.values(moves.effort).reduce((s, p) => s + (p > 0 ? p : 0), 0);
      }
      module.exports = { bumpForState, totalAllocated };
    }
  });

  // src/levers/emphasisLever.js
  var require_emphasisLever = __commonJS({
    "src/levers/emphasisLever.js"(exports, module) {
      var CFG2 = require_config_play();
      function modeFor(player, cycle, axis) {
        if (!player || !player.calib || !cycle || !cycle.mood) return null;
        const gap = Math.abs(player.calib.issues[axis] - cycle.mood[axis]);
        return gap <= CFG2.EMPHASIS_STRONG_THRESHOLD ? "lean-in" : "shore-up";
      }
      function applyEmphasis(player, cycle, axis) {
        if (axis === null || axis === void 0 || !player || !player.calib) return null;
        if (!Number.isInteger(axis) || axis < 0 || axis >= player.calib.issues.length) return null;
        const original = player.calib;
        const mood = cycle.mood[axis];
        const pos = original.issues[axis];
        const issues = original.issues.slice();
        let authenticity = original.authenticity;
        if (modeFor(player, cycle, axis) === "lean-in") {
          authenticity = Math.min(10, authenticity + CFG2.EMPHASIS_AUTH_BUMP);
        } else {
          const shift = Math.min(CFG2.EMPHASIS_SHIFT, Math.abs(mood - pos));
          issues[axis] = pos + Math.sign(mood - pos) * shift;
        }
        player.calib = { ...original, issues, authenticity };
        return function undo() {
          player.calib = original;
        };
      }
      module.exports = { applyEmphasis, modeFor };
    }
  });

  // src/levers/moneyLever.js
  var require_moneyLever = __commonJS({
    "src/levers/moneyLever.js"(exports, module) {
      var CFG2 = require_config_play();
      var MAX_PER_STATE = Math.floor(CFG2.MAX_POLL_BUMP / CFG2.POLL_BUMP_PER_EFFORT);
      function enabled(game2) {
        return !!(game2 && game2.profile && game2.profile.money);
      }
      function capacityFor(game2) {
        const turn = game2 && game2.turns ? game2.turns[game2.turnIndex] : null;
        if (!turn) return 0;
        return Math.max(0, turn.contests.length * MAX_PER_STATE - CFG2.EFFORT_POOL);
      }
      function maxBuyable(game2, cand) {
        if (!enabled(game2) || !cand) return 0;
        const byCash = Math.floor((cand.cash || 0) / CFG2.MONEY_COST_PER_EFFORT);
        return Math.max(0, Math.min(CFG2.MONEY_MAX_EXTRA_PER_TURN, byCash, capacityFor(game2)));
      }
      function boughtFor(game2, cand, spend) {
        const want = Math.max(0, Math.floor(Number(spend) || 0));
        return Math.min(want, maxBuyable(game2, cand));
      }
      function poolFor(game2, cand, spend) {
        return CFG2.EFFORT_POOL + boughtFor(game2, cand, spend);
      }
      function apply(game2, cand, moves) {
        const spend = moves ? moves.spend : 0;
        const bought = boughtFor(game2, cand, spend);
        const spent = bought * CFG2.MONEY_COST_PER_EFFORT;
        if (bought > 0) cand.cash -= spent;
        return {
          bought,
          spent,
          pool: CFG2.EFFORT_POOL + bought,
          cashAfter: cand ? cand.cash : null
        };
      }
      module.exports = { enabled, capacityFor, maxBuyable, boughtFor, poolFor, apply, MAX_PER_STATE };
    }
  });

  // src/cluster/dropouts.js
  var require_dropouts = __commonJS({
    "src/cluster/dropouts.js"(exports, module) {
      var CFG2 = require_config_play();
      function enabled(game2) {
        return !!(game2 && game2.profile && game2.profile.dropouts);
      }
      function isActive(c) {
        return c.active !== false;
      }
      function liveField(field) {
        return field.filter(isActive);
      }
      function leaderOf(live) {
        let best = null, tie = false;
        for (const c of live) {
          if (!best || c.delegates > best.delegates) {
            best = c;
            tie = false;
          } else if (c.delegates === best.delegates) tie = true;
        }
        return best && best.delegates > 0 && !tie ? best : null;
      }
      function issueDistance(a, b, cycle) {
        if (!a.calib || !b.calib || !cycle || !cycle.salience) return 0;
        let num = 0, den = 0;
        for (let i = 0; i < a.calib.issues.length; i++) {
          const sal = cycle.salience[i];
          num += sal * Math.abs(a.calib.issues[i] - b.calib.issues[i]);
          den += sal;
        }
        return den > 0 ? num / den : 0;
      }
      function proximity(a, b, cycle) {
        return Math.exp(-issueDistance(a, b, cycle) / CFG2.REDIST_PROX_SCALE);
      }
      function momentumFactor(c) {
        const cap = CFG2.MOMENTUM_CAP;
        const mo = Math.max(-cap, Math.min(cap, c.momentum || 0));
        return 1 + mo / CFG2.REDIST_MOM_PULL;
      }
      function pickEndorsee(leaver, survivors, cycle) {
        let best = null, bestD = Infinity;
        for (const s of survivors) {
          const d = issueDistance(leaver, s, cycle);
          if (d < bestD) {
            bestD = d;
            best = s;
          }
        }
        return best;
      }
      function redistribute(leaver, survivors, cycle) {
        const total = leaver.polling;
        const endorsee = survivors.length ? pickEndorsee(leaver, survivors, cycle) : null;
        const flows = /* @__PURE__ */ new Map();
        const add = (c, amt) => flows.set(c, (flows.get(c) || 0) + amt);
        let remainder = total;
        if (endorsee) {
          const share = total * CFG2.ENDORSE_SHARE;
          add(endorsee, share);
          remainder -= share;
        }
        const weights = survivors.map((s) => Math.max(0, s.polling) * proximity(leaver, s, cycle) * momentumFactor(s));
        let wsum = weights.reduce((a, b) => a + b, 0);
        if (wsum <= 0) {
          weights.fill(1);
          wsum = weights.length;
        }
        for (let i = 0; i < survivors.length; i++) add(survivors[i], remainder * weights[i] / wsum);
        let moved = 0;
        const list = Array.from(flows.entries());
        list.forEach(([c, amt], i) => {
          let a = amt;
          if (i === list.length - 1) a = total - moved;
          c.polling += a;
          moved += a;
          flows.set(c, a);
        });
        leaver.pollingAtExit = total;
        leaver.polling = 0;
        return {
          endorsed: endorsee ? endorsee.name : null,
          endorsedId: endorsee ? endorsee.id : null,
          flows: list.map(([c]) => ({ name: c.name, id: c.id, amount: Math.round(flows.get(c) * 100) / 100 })).sort((x, y) => y.amount - x.amount)
        };
      }
      function noteContest(live, awards) {
        const viable = new Set(awards.map((a) => a.name));
        for (const c of live) {
          if (viable.has(c.name)) c.nonViableStreak = 0;
          else c.nonViableStreak = (c.nonViableStreak || 0) + 1;
        }
      }
      function streakAllowance(c) {
        const extra = Math.min(
          CFG2.DROPOUT_PERSIST_MAX_EXTRA,
          Math.floor(Math.max(0, c.cash || 0) / CFG2.DROPOUT_PERSIST_CASH_PER_CONTEST)
        );
        return CFG2.DROPOUT_NONVIABLE_CONTESTS + extra;
      }
      function reasonFor(c) {
        if ((c.nonViableStreak || 0) >= streakAllowance(c)) return "viability";
        if (c.funds > 0 && c.cash <= 0) return "funds";
        return null;
      }
      function apply(game2) {
        if (!enabled(game2)) return [];
        const live = liveField(game2.field);
        const leader = leaderOf(live);
        let leaving = live.filter((c) => c.id !== game2.playerId && (!leader || c !== leader) && reasonFor(c) !== null);
        const room = live.length - CFG2.DROPOUT_MIN_FIELD;
        if (leaving.length > room) {
          leaving = leaving.slice().sort((a, b) => a.polling - b.polling).slice(0, Math.max(0, room));
        }
        if (leaving.length === 0) return [];
        const leavingSet = new Set(leaving);
        const survivors = live.filter((c) => !leavingSet.has(c));
        const turn = game2.turns[game2.turnIndex];
        const exits = [];
        for (const c of leaving) {
          const reason = reasonFor(c);
          const r = redistribute(c, survivors, game2.cycle);
          c.active = false;
          c.exit = { turnIndex: game2.turnIndex, date: turn ? turn.date : null, reason };
          exits.push({
            name: c.name,
            id: c.id,
            reason,
            turnIndex: game2.turnIndex,
            date: c.exit.date,
            delegatesKept: c.delegates,
            polling: Math.round(c.pollingAtExit * 100) / 100,
            endorsed: r.endorsed,
            endorsedId: r.endorsedId,
            flows: r.flows
          });
        }
        game2.exits = (game2.exits || []).concat(exits);
        return exits;
      }
      function forceExit(game2, leaver, reason) {
        if (!enabled(game2) || !leaver || leaver.active === false) return null;
        if (leaver.id === game2.playerId) return null;
        const live = liveField(game2.field);
        if (live.length - 1 < CFG2.DROPOUT_MIN_FIELD) return null;
        const survivors = live.filter((c) => c !== leaver);
        const turn = game2.turns[game2.turnIndex];
        const r = redistribute(leaver, survivors, game2.cycle);
        leaver.active = false;
        leaver.exit = { turnIndex: game2.turnIndex, date: turn ? turn.date : null, reason };
        const x = {
          name: leaver.name,
          id: leaver.id,
          reason,
          turnIndex: game2.turnIndex,
          date: leaver.exit.date,
          delegatesKept: leaver.delegates,
          polling: Math.round(leaver.pollingAtExit * 100) / 100,
          endorsed: r.endorsed,
          endorsedId: r.endorsedId,
          flows: r.flows
        };
        game2.exits = (game2.exits || []).concat([x]);
        return x;
      }
      module.exports = { enabled, apply, forceExit, noteContest, liveField, isActive, leaderOf, issueDistance, proximity, redistribute, pickEndorsee, streakAllowance };
    }
  });

  // src/cluster/momentumBrake.js
  var require_momentumBrake = __commonJS({
    "src/cluster/momentumBrake.js"(exports, module) {
      var { awardDelegates } = require_engine();
      var CFG2 = require_config_play();
      var { leaderOf } = require_dropouts();
      function enabled(profile) {
        return !!(profile && profile.momentumBrake);
      }
      function award(totalDel, live, cycle, rng, profile, floorOffName) {
        if (!enabled(profile)) return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null };
        const leader = leaderOf(live);
        if (!leader) return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null };
        if (floorOffName && floorOffName === leader.name) {
          return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null, floorOff: leader.name };
        }
        const diceState = rng.getState();
        const delsBefore = live.map((c) => c.delegates);
        const moBefore = leader.momentum;
        let lift = 0, tries = 0;
        let awards = awardDelegates(totalDel, live, cycle, rng);
        while (!awards.some((a) => a.name === leader.name) && tries < CFG2.LEADER_FLOOR_MAX_TRIES) {
          tries++;
          rng.setState(diceState);
          live.forEach((c, i) => {
            c.delegates = delsBefore[i];
          });
          lift += CFG2.LEADER_FLOOR_STEP;
          leader.momentum = moBefore + lift;
          awards = awardDelegates(totalDel, live, cycle, rng);
        }
        leader.momentum = moBefore;
        const held = awards.some((a) => a.name === leader.name);
        return {
          awards,
          floor: lift > 0 || !held ? { name: leader.name, lift, tries, held } : null
        };
      }
      function clampBand(live, profile) {
        if (!enabled(profile)) return;
        const cap = CFG2.MOMENTUM_CAP;
        for (const c of live) {
          if (c.momentum > cap) c.momentum = cap;
          else if (c.momentum < -cap) c.momentum = -cap;
        }
      }
      module.exports = { enabled, award, clampBand };
    }
  });

  // src/events/evidence.js
  var require_evidence = __commonJS({
    "src/events/evidence.js"(exports, module) {
      var STRENGTHS = Object.freeze(["clear", "probable", "possible", "unsupported"]);
      function blank() {
        return { strength: "unsupported", source: null, effect: null, note: null, checked: null };
      }
      var BY_KIND = {};
      for (let id = 1; id <= 30; id++) BY_KIND[id] = blank();
      var BY_YEAR = {
        2016: {}
      };
      var J35 = "Duet Job 35, 2026-12-05 (via summarizer unless noted)";
      var J35V = "Duet Job 35, 2026-12-05; source opened word for word by CC, 2026-12-05";
      var K = (strength, source, polling, note, checked) => ({ strength, source, effect: polling ? { polling, note } : null, note, checked: strength === "unsupported" ? null : checked || J35 });
      Object.assign(BY_KIND, {
        1: K("unsupported", null, null, "No study of a jobs report in primaries; a good economy matters only by discouraging a challenge to a sitting president (Steger, LSE)."),
        2: K("probable", "Pew, 'New Hampshire and the Nation', Jan 22 1992; Christian Science Monitor, Feb 20 1992", [-3, 0], "Hurts a sitting president whose party is divided (Bush vs Buchanan 1992). In an open race, about zero."),
        3: K("possible", "CBS News, 'What happened in Ind. and N.C.', 2008", [0, 1], "Clinton's 2008 gas-tax holiday 'likely did not move votes'. Matters less than believed."),
        4: K("possible", "ABC News (Langer), trust and electability elevate Biden, March 2020", [-1, 1], "One case: the March 2020 crash, as Democrats moved to the 'steady' candidate."),
        5: K("unsupported", null, null, "No primary case found."),
        6: K("probable", "Gallup, 'Cain Ties Romney Atop GOP Field', Nov 2011; NPR, 'Iowa's GOP voters abandoning Herman Cain', Dec 2 2011", [-15, -3], "Hits thin-support candidates hardest: Cain fell from 23% to 8% in Iowa and quit within a month."),
        7: K("possible", "Rottinghaus, 'Monkey Business', PS 2014 (Journalist's Resource summary)", [0, 0], "Scandal bites money first; no finance story alone moved polls (Cruz's Goldman loan, Jan 2016: he won Iowa)."),
        8: K("possible", "Gallup, 'Obama Support Among Bitter Voters Unchanged', 2008", [-2, 0], "Small and fast to fade (Clinton/Flowers 1992, Obama 'bitter' 2008). No Republican case."),
        9: K("probable", "Gallup Daily tracking, Mar 16-18 and Mar 25-27, 2008", [-4, 0], "Down, then back within about ten days if the candidate answers it (Obama and Wright, 2008)."),
        10: K("possible", "Barari, Coppock, Graham & Padgett, 'Did Trump's Indictments Rally His Base?', Public Opinion Quarterly 88(4), 2024 (Yale ISPS release Sept 12 2023, opened by CC); Romano, Yahoo News, Aug 8 2023 (538 averages, opened by CC)", [-2, 9], "The 'base rallies' story is mostly myth: one rise (+8.8 after the first indictment), then flat (-1.7 after the second); the (second, documents) indictment itself cost 1.6 points among Republicans. It does raise money. Grok (cross-check) thinks the first-indictment rise deserves more weight.", J35V),
        11: K("probable", "Morning Consult, Harris surges after first debates (2019) and loses steam after Detroit; Fortune and TIME on Fiorina, 2015", [6, 12], "Up 6 to 12 points nationally, fading within one to two months unless a win follows."),
        12: K("probable", "Gallup, Perry's 'oops' moment, 2011; Morning Consult, Bloomberg after the Las Vegas debate, 2020", [-5, -3], "Down 3 to 5 points, usually speeding a slide already under way."),
        13: K("probable", "Gallup on the 2008 Democratic race (Clinton, Obama 'bitter')", [0, 1], "Probable that the effect is SMALL: clips confirm a trend rather than start one. Unsupported for a large effect."),
        14: K("probable", "Garthwaite & Moore, Oprah endorsement estimate (upper bound); Rothenberg on the Kennedy endorsement, 2008", [0, 2], "Small for any single endorsement, however covered."),
        15: K("probable", "Bednar, Applied Economics Letters 25(10), 2018 (abstract opened): 'a visit by a candidate increases the vote share \u2026 by about 2.4 percentage points' (one Democratic primary)", [1, 3], "Local, a few points, in the state visited."),
        16: K("probable", "Gallup 103537 and 102265 (Carter-Kennedy, opened by CC and the Source Opener); YouGov/CBS Iowa, Nov 15-19 2015, and Quinnipiac Iowa after the Paris attacks (Carson 28 to 18, Cruz 10 to 23)", [-8, 9], "Rallies voters to a sitting president (Carter 1979; fades in 3-4 months). With no incumbent, it reshuffles the field: after Paris 2015, Carson -8, Cruz +9 in Iowa. Duet's 'clear' held at probable: the 46-point swing is Duet's arithmetic."),
        17: K("possible", "Gallup retrospective on Carter (Camp David)", [0, 2], "Small and short, for a sitting president; gone within about nine months."),
        18: K("probable", "As kind 16 (Gallup verbatim; YouGov/CBS 2015)", [-8, 9], "As kind 16: the hostage seizure (Nov 1979) is the strongest case."),
        19: K("unsupported", null, null, "No event study; trade sorts voters as an issue (NPR, Michigan 2016) but no trade-war event moved primary polls."),
        20: K("possible", "Quinnipiac, Dec 2023 (Ukraine and Israel aid debates)", [0, 0], "None measured."),
        21: K("probable", "Cohen, Karol, Noel & Zaller, 'Polls or Pols?', Brookings, June 1 2003 (quote opened word for word by the Source Opener): 'endorsements influence polls about three times more than polls influence endorsements'; The Party Decides, 2008", [0, 3], "Large added together, small singly (Kennedy for Obama 2008, 'wasn't important'). Duet's 'clear in aggregate' held at probable."),
        22: K("probable", "Brookings, 'Polls or Pols?': with polls and endorsements known, 'the effect of money falls to near zero'", [0, 1], "Prolongs a campaign more than it moves polls (Adelson for Gingrich 2012, Bloomberg 2020, Jeb's super PAC 2016)."),
        23: K("possible", "Garthwaite & Moore (Oprah, upper bound); Pew poll at the time (15% more, 15% less likely)", [0, 1], "Small; probable only for a mega-celebrity with a matching audience."),
        24: K("probable", "Las Vegas Sun, 2008 ('the Culinary didn't deliver'); CBS, 'Losing With A Union Label'", [0, 2], "Small or mixed; organisation helps in caucuses more than in polls. Democratic only."),
        25: K("probable", "Morning Consult, March 2020 (Biden 36%, up 10); Princeton Election Consortium, Rubio in South Carolina 2016", [5, 10], "Up 5 to 10 within days; holds when it consolidates a lane, fades when the front-runner is already ahead."),
        26: K("probable", "PBS on Sanders's fourth-quarter fundraising after his heart attack, 2019", [-1, 1], "None to small (Sanders 2019: polls flat, money up)."),
        27: K("probable", "Niskanen Center review of age studies", [-2, 0], "A small penalty, about 2 points in one study; worry is widespread but rarely moves primary choices."),
        28: K("unsupported", null, null, "No measured poll effect found (McCain 1999, Trump 2015)."),
        29: K("unsupported", null, null, "No measured poll effect found (Sanders 2019, Tsongas 1992)."),
        30: K("unsupported", null, null, "No case in scope: Tsongas left in 1992 over money, not illness.")
      });
      BY_YEAR[2016][16] = K("possible", "YouGov/CBS Iowa, Nov 15-19 2015 (opened by the Source Opener; the link to Paris is our framing, not the page's); Quinnipiac Iowa (via cross-check); no sitting president in the race", [-8, 9], "No incumbent to rally to; one Iowa poll showed a reshuffle (Carson -8, Cruz +9). Thin.");
      BY_YEAR[2016][18] = K("possible", "As 2016 card 16", [-8, 9], "As 2016 card 16.");
      BY_YEAR[2016][2] = K("possible", "As kind 2 (Pew 1992; NBC News, Michigan 2008 exit poll)", [0, 0], "Open race: economy-first voters did not sort clearly by candidate (Michigan 2008).");
      var TARGET = {
        1: { primary: 0.5, floor: true },
        2: { primary: -2, secondary: 1 },
        3: { primary: 0.5 },
        4: { primary: -0.5 },
        5: { primary: 0.5, floor: true },
        6: { primary: -4 },
        7: { primary: 0.5, floor: true },
        8: { primary: -1 },
        9: { primary: -2 },
        10: { primary: -1.5, secondary: 0 },
        // MJ ruling 3: a small loss, no rally
        11: { primary: 6 },
        12: { primary: -3, secondary: 0.5 },
        13: { primary: 0.5 },
        14: { primary: 1 },
        15: { primary: 1.5 },
        16: { primary: 4, secondary: -2 },
        // with a sitting president
        17: { primary: 1 },
        18: { primary: 2, secondary: -1 },
        19: { primary: 0.5, floor: true },
        20: { primary: 0 },
        21: { primary: 1.5 },
        22: { primary: 0.5 },
        // the cash stays; the polls barely move
        23: { primary: 0.5 },
        24: { primary: 1 },
        25: { primary: 5 },
        26: { primary: -0.5 },
        27: { primary: -1 },
        28: { primary: -0.5, floor: true },
        29: { primary: 0.5, floor: true },
        30: null
        // card 30 is an exit, not a polling effect: nothing to size
      };
      var TARGET_BY_YEAR = {
        2016: {
          // an open race: no sitting president
          2: { primary: -0.5, secondary: 0, floor: true },
          16: { primary: 1.5, secondary: -1.5 },
          18: { primary: 1, secondary: -1 }
        }
      };
      function targetFor(year, cardId) {
        const y = TARGET_BY_YEAR[year] && cardId in TARGET_BY_YEAR[year] ? TARGET_BY_YEAR[year][cardId] : TARGET[cardId];
        return y === void 0 ? null : y;
      }
      function lookup(year, cardId) {
        const y = BY_YEAR[year] && BY_YEAR[year][cardId];
        const rec = y || BY_KIND[cardId] || blank();
        return Object.freeze({ ...blank(), ...rec });
      }
      function audit() {
        const problems = [];
        const one = (where, rec) => {
          if (STRENGTHS.indexOf(rec.strength) === -1) problems.push(`${where}: unknown strength "${rec.strength}"`);
          if (rec.strength !== "unsupported") {
            if (!rec.source) problems.push(`${where}: tagged "${rec.strength}" with no source`);
            if (!rec.checked) problems.push(`${where}: tagged "${rec.strength}" with no checked-by`);
          }
        };
        for (const id of Object.keys(BY_KIND)) one(`kind ${id}`, { ...blank(), ...BY_KIND[id] });
        for (const y of Object.keys(BY_YEAR)) for (const id of Object.keys(BY_YEAR[y])) one(`${y} card ${id}`, { ...blank(), ...BY_YEAR[y][id] });
        return problems;
      }
      function counts(year) {
        const out = { clear: 0, probable: 0, possible: 0, unsupported: 0 };
        for (let id = 1; id <= 30; id++) out[lookup(year, id).strength]++;
        return out;
      }
      module.exports = { STRENGTHS, BY_KIND, BY_YEAR, TARGET, TARGET_BY_YEAR, targetFor, lookup, audit, counts };
    }
  });

  // src/events/masterDeck.js
  var require_masterDeck = __commonJS({
    "src/events/masterDeck.js"(exports, module) {
      var Q = { PSY: "individual-inner", CUL: "collective-inner", BEH: "individual-outer", SYS: "collective-outer" };
      var KINDS = [
        /* --- Economic --- */
        {
          id: 1,
          category: "Economic",
          name: "Economic Boom",
          description: "Jobs report beats expectations",
          quadrant: Q.SYS,
          tier: "minor",
          resolver: "incumbent_party",
          needs: ["incumbent_or_establishment"],
          primary: { polling: 2, momentum: 6 }
        },
        {
          id: 2,
          category: "Economic",
          name: "Recession Fears",
          description: "GDP contracts unexpectedly",
          quadrant: Q.SYS,
          tier: "major",
          resolver: "frontrunner_vs_rivals",
          primary: { polling: -3, momentum: -15 },
          secondary: { polling: 1, momentum: 5 }
        },
        {
          id: 3,
          category: "Economic",
          name: "Gas Price Spike",
          description: "Energy prices spike nationally",
          quadrant: Q.CUL,
          tier: "minor",
          resolver: "lane:fiscal_hawks",
          needs: ["lane:fiscal_hawks"],
          primary: { polling: 2, momentum: 6 }
        },
        {
          id: 4,
          category: "Economic",
          name: "Stock Market Crash",
          description: "Markets drop 10%",
          quadrant: Q.SYS,
          tier: "minor",
          resolver: "all_active",
          primary: { polling: -2, momentum: -6 }
        },
        {
          id: 5,
          category: "Economic",
          name: "Housing Crisis",
          description: "Affordability at record low",
          quadrant: Q.CUL,
          tier: "minor",
          resolver: "lane:progressives",
          needs: ["lane:progressives"],
          primary: { polling: 2, momentum: 6 }
        },
        /* --- Scandal --- */
        {
          id: 6,
          category: "Scandal",
          name: "Opposition Research Drop",
          description: "Damaging research released",
          quadrant: Q.PSY,
          tier: "major",
          resolver: "random_active",
          scandal: true,
          primary: { polling: -4, momentum: -20 }
        },
        {
          id: 7,
          category: "Scandal",
          name: "Dark Money Revealed",
          description: "Campaign finance irregularities",
          quadrant: Q.CUL,
          tier: "minor",
          resolver: "lane:outsiders",
          needs: ["lane:outsiders"],
          primary: { polling: 2, momentum: 6 }
        },
        {
          id: 8,
          category: "Scandal",
          name: "Social Media Leak",
          description: "Private messages surface",
          quadrant: Q.PSY,
          tier: "major",
          resolver: "random_active",
          scandal: true,
          primary: { polling: -3, momentum: -15 }
        },
        {
          id: 9,
          category: "Scandal",
          name: "Past Statements Resurface",
          description: "Archival gaffe discovered",
          quadrant: Q.PSY,
          tier: "minor",
          resolver: "random_active",
          scandal: true,
          primary: { polling: -2, momentum: -8 }
        },
        {
          id: 10,
          category: "Scandal",
          name: "Legal Trouble",
          description: "Indictment or lawsuit; base rallies",
          quadrant: Q.PSY,
          tier: "black_swan",
          resolver: "random_active",
          scandal: true,
          primary: { polling: -7, momentum: -35 },
          secondary: { polling: 3, momentum: 10 },
          sameTarget: true
        },
        /* --- Debate/Media --- */
        {
          id: 11,
          category: "Debate/Media",
          name: "Debate Upset",
          description: "Underdog breaks through",
          quadrant: Q.PSY,
          tier: "major",
          resolver: "lowest",
          needs: ["debates"],
          primary: { polling: 5, momentum: 25 }
        },
        {
          id: 12,
          category: "Debate/Media",
          name: "Debate Gaffe",
          description: "Front-runner stumbles",
          quadrant: Q.PSY,
          tier: "black_swan",
          resolver: "frontrunner_vs_rivals",
          needs: ["debates"],
          primary: { polling: -6, momentum: -30 },
          secondary: { polling: 1, momentum: 8 }
        },
        {
          id: 13,
          category: "Debate/Media",
          name: "Viral Moment",
          description: "Clip goes massively viral",
          quadrant: Q.PSY,
          tier: "major",
          resolver: "random_active",
          primary: { polling: 3, momentum: 15 }
        },
        {
          id: 14,
          category: "Debate/Media",
          name: "Major Endorsement Covered",
          description: "Media saturates on endorsement",
          quadrant: Q.SYS,
          tier: "major",
          resolver: "random_active",
          primary: { polling: 4, momentum: 20 }
        },
        {
          id: 15,
          category: "Debate/Media",
          name: "Town Hall Success",
          description: "Strong retail politics showing",
          quadrant: Q.BEH,
          tier: "minor",
          resolver: "random_active",
          primary: { polling: 2, momentum: 10 }
        },
        /* --- Foreign Policy --- */
        {
          id: 16,
          category: "Foreign Policy",
          name: "Foreign Policy Crisis",
          description: "International incident erupts",
          quadrant: Q.CUL,
          tier: "black_swan",
          resolver: "hawks_vs_doves",
          needs: ["lane:hawks"],
          primary: { polling: 5, momentum: 25 },
          secondary: { polling: -3, momentum: -15 }
        },
        {
          id: 17,
          category: "Foreign Policy",
          name: "Peace Deal",
          description: "Diplomatic success announced",
          quadrant: Q.SYS,
          tier: "major",
          resolver: "incumbent_party",
          needs: ["incumbent_or_establishment"],
          primary: { polling: 4, momentum: 20 }
        },
        {
          id: 18,
          category: "Foreign Policy",
          name: "Military Incident",
          description: "Hostile act by foreign power",
          quadrant: Q.CUL,
          tier: "minor",
          resolver: "hawks_vs_doves",
          needs: ["lane:hawks"],
          primary: { polling: 3, momentum: 10 },
          secondary: { polling: -1, momentum: -5 }
        },
        {
          id: 19,
          category: "Foreign Policy",
          name: "Trade War Escalates",
          description: "Economic nationalism surges",
          quadrant: Q.CUL,
          tier: "minor",
          resolver: "lane:anti_globalists",
          needs: ["lane:anti_globalists"],
          primary: { polling: 2, momentum: 8 }
        },
        {
          id: 20,
          category: "Foreign Policy",
          name: "Ally in Crisis",
          description: "Major ally requests assistance",
          quadrant: Q.SYS,
          tier: "minor",
          resolver: "all_active",
          randomSign: true,
          primary: { polling: 1, momentum: 3 }
        },
        /* --- Endorsements --- */
        {
          id: 21,
          category: "Endorsements",
          name: "Major Party Figure Endorses",
          description: "Party elder makes choice",
          quadrant: Q.SYS,
          tier: "major",
          resolver: "random_active",
          primary: { polling: 4, momentum: 20 }
        },
        {
          id: 22,
          category: "Endorsements",
          name: "Mega-Donor Enters",
          description: "Billionaire backs a candidate",
          quadrant: Q.BEH,
          tier: "black_swan",
          resolver: "random_active",
          needs: ["money"],
          primary: { polling: 4, momentum: 20, cash: 30 }
        },
        {
          id: 23,
          category: "Endorsements",
          name: "Celebrity Endorsement",
          description: "High-profile celebrity endorses",
          quadrant: Q.BEH,
          tier: "minor",
          resolver: "random_active",
          primary: { polling: 1, momentum: 5 }
        },
        {
          id: 24,
          category: "Endorsements",
          name: "Union Endorsement",
          description: "Major labor union backs Dem",
          quadrant: Q.BEH,
          tier: "major",
          resolver: "random_of_party:Democrat",
          needs: ["party:Democrat"],
          primary: { polling: 3, momentum: 15 }
        },
        {
          id: 25,
          category: "Endorsements",
          name: "Rival Drops and Endorses",
          description: "Dropped candidate endorses",
          quadrant: Q.BEH,
          tier: "major",
          resolver: "random_active",
          needs: ["no_native_exit_endorsement"],
          primary: { polling: 5, momentum: 20 }
        },
        /* --- Health --- */
        {
          id: 26,
          category: "Health",
          name: "Health Scare",
          description: "Candidate briefly hospitalized",
          quadrant: Q.PSY,
          tier: "major",
          resolver: "oldest",
          needs: ["ages"],
          primary: { polling: -2, momentum: -20 }
        },
        {
          id: 27,
          category: "Health",
          name: "Age/Fitness Questioned",
          description: "Media scrutinizes stamina",
          quadrant: Q.PSY,
          tier: "minor",
          resolver: "oldest",
          needs: ["ages"],
          primary: { polling: -2, momentum: -8 }
        },
        {
          id: 28,
          category: "Health",
          name: "Cognitive Test Demanded",
          description: "Press demands health transparency",
          quadrant: Q.PSY,
          tier: "minor",
          resolver: "frontrunner",
          primary: { polling: -2, momentum: -8 }
        },
        {
          id: 29,
          category: "Health",
          name: "Health Cleared",
          description: "Candidate passes medical review",
          quadrant: Q.PSY,
          tier: "minor",
          resolver: "oldest",
          needs: ["ages"],
          primary: { polling: 2, momentum: 10 }
        },
        {
          id: 30,
          category: "Health",
          name: "Candidate Withdraws (Health)",
          description: "Serious illness forces dropout",
          quadrant: Q.SYS,
          tier: "black_swan",
          resolver: "elderly_struggling",
          needs: ["ages", "dropouts"],
          forceExit: true
        }
      ].map((k) => Object.freeze({ cycle: "any", needs: [], ...k }));
      var DATED = [];
      var MASTER = Object.freeze(KINDS.concat(DATED));
      var EVIDENCE = require_evidence();
      function whyIneligible(card, pack) {
        if (card.cycle !== "any" && card.cycle !== pack.year) return `a ${card.cycle} card`;
        for (const need of card.needs) {
          if (!pack.has(need)) return pack.reasonFor(need);
        }
        return null;
      }
      function buildHand(pack) {
        const hand = [], ineligible = [];
        for (const card of MASTER) {
          const why = whyIneligible(card, pack);
          if (why) {
            ineligible.push({ id: card.id, name: card.name, reason: why });
            continue;
          }
          const read = pack.reads[card.id] || null;
          hand.push(Object.freeze({
            ...card,
            cycle: pack.year,
            // YEAR TAG — the cycle this card is being played in
            masterCycle: card.cycle,
            // "any" (a kind) or the year (a dated card)
            evidence: EVIDENCE.lookup(pack.year, card.id),
            // STRENGTH-OF-EVIDENCE TAG
            resolver: read && read.resolver ? read.resolver : card.resolver,
            reading: read ? read.reading : null
            // how this cycle reads the card, in words
          }));
        }
        return { hand, ineligible };
      }
      module.exports = { KINDS, DATED, MASTER, buildHand, whyIneligible, QUADRANTS: Q };
    }
  });

  // src/events/pack-2016.js
  var require_pack_2016 = __commonJS({
    "src/events/pack-2016.js"(exports, module) {
      var YEAR = 2016;
      var AGES = Object.freeze({
        "R16-1": 69,
        // Donald Trump     b. 1946-06-14
        "R16-2": 45,
        // Ted Cruz         b. 1970-12-22
        "R16-3": 44,
        // Marco Rubio      b. 1971-05-28
        "R16-4": 63,
        // John Kasich      b. 1952-05-13
        "R16-5": 62,
        // Jeb Bush         b. 1953-02-11
        "R16-6": 64,
        // Ben Carson       b. 1951-09-18
        "R16-7": 53,
        // Chris Christie   b. 1962-09-06
        "R16-8": 53,
        // Rand Paul        b. 1963-01-07
        "R16-9": 60
        // Mike Huckabee    b. 1955-08-24
      });
      var AX = { IMMIGRATION: 0, TRADE: 1, ECONOMY: 2, FOREIGN: 3, ESTABLISHMENT: 4, SOCIAL: 5 };
      var LANES = Object.freeze({
        hawks: { axis: AX.FOREIGN, op: ">=", value: 7, reading: "the hawks (Foreign Policy 7+)" },
        doves: { axis: AX.FOREIGN, op: "<=", value: 4, reading: "the doves (Foreign Policy 4 or under)" },
        anti_globalists: { axis: AX.TRADE, op: ">=", value: 7, reading: "the protectionists (Trade 7+)" },
        fiscal_hawks: { axis: AX.ECONOMY, op: ">=", value: 6, reading: "the candidates running on jobs and prices (Economy/Jobs 6+)" },
        outsiders: { axis: AX.ESTABLISHMENT, op: ">=", value: 7, reading: "the outsiders (Establishment axis 7+): exposed insider money helps whoever runs against the insiders" },
        progressives: null
      });
      var CAPS = Object.freeze({
        "incumbent_or_establishment": false,
        // SET ASIDE by MJ 2026-12-05 (cards 1 and 17): Obama was president; good national news helps no Republican
        "money": true,
        // step 1: the war chest
        "ages": true,
        // AGES above
        "dropouts": true,
        // step 2: a forced exit has somewhere to go
        "debates": false,
        "party:Democrat": false,
        "no_native_exit_endorsement": false
      });
      var REASONS = Object.freeze({
        "incumbent_or_establishment": "set aside for 2016 (MJ, 2026-12-05): Obama was president, so good national news under him helps no Republican",
        "debates": "debates are held for step 5 \u2014 the first debate in the game is the real thing, a choice, not a card (MJ, 2026-11-01)",
        "party:Democrat": "needs a Democrat; this is a one-party primary",
        "no_native_exit_endorsement": "the exit-and-endorse is modeled natively since step 2 (dropouts.js) \u2014 the card would double it",
        "lane:progressives": "needs a progressive lane; the 2016 Republican field has none"
      });
      var READS = Object.freeze({
        1: { resolver: "establishment", reading: "lands on the establishment candidate (there is no incumbent to point at)" },
        17: { resolver: "establishment", reading: "lands on the establishment candidate (there is no incumbent to point at)" }
      });
      var ESTABLISHMENT_AXIS = AX.ESTABLISHMENT;
      var ESTABLISHMENT_ORDER = Object.freeze(["R16-5", "R16-7", "R16-9", "R16-3", "R16-2", "R16-4"]);
      var SHOCKS = Object.freeze([
        { date: "2016-02-13", what: "Justice Scalia dies", job32: "partly", before: "2016-02-20", counted: true, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-02-26", what: "Christie endorses Trump", job32: "confirmed", before: "2016-03-01", counted: true, evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-03-03", what: "Romney's speech against Trump", job32: "partly", before: "2016-03-05", counted: true, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-03-11", what: "The Chicago rally is called off", job32: "partly", before: "2016-03-12", counted: true, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-03-29", what: "The Wisconsin run (Lewandowski charged, Walker endorses Cruz, the abortion remark)", job32: "confirmed", before: "2016-04-05", counted: true, evidence: "probable", source: "Duet Job 32, 2026-12-04; Marquette Law School Poll, Mar 30 2016, law.marquette.edu/poll/2016/03/30 (CC verbatim)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-04-09", what: "Colorado's delegates go to Cruz", job32: "confirmed", before: "2016-04-19", counted: true, evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-04-24", what: "The Cruz\u2013Kasich pact", job32: "confirmed", before: "2016-04-26", counted: true, evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        // same-day shocks — happened on a contest date; NOT counted (MJ's "Fit to 7")
        { date: "2016-02-01", what: "The Carson-is-quitting rumor (Iowa night)", job32: "partly", before: "2016-02-01", counted: false, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
        { date: "2016-03-22", what: "The Brussels attacks", job32: "partly", before: "2016-03-22", counted: false, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" }
      ]);
      var SHOCK_TARGET = Object.freeze({ shocks: 7, dates: 22 });
      function has(need) {
        if (need.indexOf("lane:") === 0) return !!LANES[need.slice(5)];
        return CAPS[need] === true;
      }
      function reasonFor(need) {
        return REASONS[need] || `this cycle lacks "${need}"`;
      }
      module.exports = Object.freeze({
        year: YEAR,
        AGES,
        AX,
        LANES,
        CAPS,
        READS,
        ESTABLISHMENT_AXIS,
        ESTABLISHMENT_ORDER,
        SHOCKS,
        SHOCK_TARGET,
        has,
        reasonFor,
        reads: READS
      });
    }
  });

  // src/events/events.js
  var require_events = __commonJS({
    "src/events/events.js"(exports, module) {
      var CFG2 = require_config_play();
      var DECK = require_masterDeck();
      var PACKS = { 2016: require_pack_2016() };
      var dropouts = require_dropouts();
      function enabled(game2) {
        return !!(game2 && game2.profile && game2.profile.events);
      }
      function packFor(game2) {
        const year = game2.profile.cycle;
        const pack = PACKS[year];
        if (!pack) throw new Error(`events: no event pack for cycle ${year}`);
        return pack;
      }
      function stateOf(game2) {
        if (!game2.eventState) {
          const pack = packFor(game2);
          const built = DECK.buildHand(pack);
          game2.eventState = {
            year: pack.year,
            hand: built.hand,
            // the cycle's cards (frozen objects)
            ineligible: built.ineligible,
            deck: built.hand.map((c) => c.id),
            // ids still to be drawn
            climate: null,
            // "hot" | "quiet" — set on the first turn
            pending: [],
            // scandals whose truth is not yet known
            floorBreaks: [],
            // { turnIndex, id, name, cardId } — the floor override, when earned
            log: [],
            // every event fired this season
            trail: []
            // per turn: { turnIndex, climate, newsDay, cardId } — the weather record (gates, sweeps; never shown)
          };
        }
        return game2.eventState;
      }
      function stationaryHot() {
        const a = CFG2.EVENT_P_QUIET_TO_HOT, b = 1 - CFG2.EVENT_P_HOT_STAY;
        return a / (a + b);
      }
      function stepClimate(prev, r) {
        if (prev === null) return r < stationaryHot() ? "hot" : "quiet";
        if (prev === "hot") return r < CFG2.EVENT_P_HOT_STAY ? "hot" : "quiet";
        return r < CFG2.EVENT_P_QUIET_TO_HOT ? "hot" : "quiet";
      }
      function fireProbability(climate) {
        return climate === "hot" ? CFG2.EVENT_P_FIRE_HOT : CFG2.EVENT_P_FIRE_QUIET;
      }
      function expectedDensity() {
        const h = stationaryHot();
        return h * CFG2.EVENT_P_FIRE_HOT + (1 - h) * CFG2.EVENT_P_FIRE_QUIET;
      }
      function lanePredicate(lane) {
        return (c) => {
          const v = c.calib ? c.calib.issues[lane.axis] : null;
          if (v === null || v === void 0) return false;
          return lane.op === ">=" ? v >= lane.value : v <= lane.value;
        };
      }
      function pick(list, rng) {
        return list.length ? list[Math.floor(rng() * list.length)] : null;
      }
      function frontrunner(live) {
        return live.slice().sort((a, b) => b.delegates - a.delegates || b.polling - a.polling)[0] || null;
      }
      function oldest(live, pack) {
        return live.slice().sort((a, b) => (pack.AGES[b.id] || 0) - (pack.AGES[a.id] || 0))[0] || null;
      }
      function resolveTargets(card, game2, rng) {
        const pack = packFor(game2);
        const live = dropouts.liveField(game2.field);
        const none = { primary: [], secondary: [] };
        const r = card.resolver;
        if (r === "random_active") {
          const p = pick(live, rng);
          return { primary: p ? [p] : [], secondary: [] };
        }
        if (r === "all_active") return { primary: live, secondary: [] };
        if (r === "frontrunner") {
          const f = frontrunner(live);
          return { primary: f ? [f] : [], secondary: [] };
        }
        if (r === "frontrunner_vs_rivals") {
          const f = frontrunner(live);
          return f ? { primary: [f], secondary: live.filter((c) => c !== f) } : none;
        }
        if (r === "lowest") {
          const l = live.slice().sort((a, b) => a.polling - b.polling)[0];
          return { primary: l ? [l] : [], secondary: [] };
        }
        if (r === "oldest") {
          const o = oldest(live, pack);
          return { primary: o ? [o] : [], secondary: [] };
        }
        if (r === "establishment") {
          const ax = pack.ESTABLISHMENT_AXIS;
          if (pack.ESTABLISHMENT_ORDER) {
            for (const id of pack.ESTABLISHMENT_ORDER) {
              const hit = live.find((c) => c.id === id);
              if (hit) return { primary: [hit], secondary: [] };
            }
          }
          const e = live.slice().sort((a, b) => a.calib.issues[ax] - b.calib.issues[ax] || b.polling - a.polling)[0];
          return { primary: e ? [e] : [], secondary: [] };
        }
        if (r === "hawks_vs_doves") {
          const hawks = pack.LANES.hawks ? live.filter(lanePredicate(pack.LANES.hawks)) : [];
          const doves = pack.LANES.doves ? live.filter(lanePredicate(pack.LANES.doves)) : [];
          return { primary: hawks, secondary: doves };
        }
        if (r.indexOf("lane:") === 0) {
          const lane = pack.LANES[r.slice(5)];
          return { primary: lane ? live.filter(lanePredicate(lane)) : [], secondary: [] };
        }
        if (r === "elderly_struggling") {
          const leader = dropouts.leaderOf(live);
          const pool = live.filter((c) => c.id !== game2.playerId && c !== leader && (pack.AGES[c.id] || 0) >= CFG2.EVENT_HEALTH_EXIT_MIN_AGE);
          if (!pool.length || live.length - 1 < CFG2.DROPOUT_MIN_FIELD) return none;
          const t = pool.slice().sort((a, b) => a.momentum - b.momentum || a.polling - b.polling)[0];
          return { primary: [t], secondary: [] };
        }
        return none;
      }
      function teflonOf(c) {
        if (!c.calib) return 0;
        return CFG2.EVENT_TEFLON_MAX * (c.calib.authenticity * c.calib.strength) / 100;
      }
      function clampMomentum(game2, v) {
        if (!game2.profile.momentumBrake) return v;
        return Math.max(-CFG2.MOMENTUM_CAP, Math.min(CFG2.MOMENTUM_CAP, v));
      }
      function move(game2, c, dPoll, dMom, dCash) {
        const p0 = c.polling, m0 = c.momentum, k0 = c.cash || 0;
        c.polling = Math.max(0, c.polling + dPoll);
        c.momentum = clampMomentum(game2, c.momentum + dMom);
        if (dCash) c.cash = Math.max(0, k0 + dCash);
        return { polling: c.polling - p0, momentum: c.momentum - m0, cash: (c.cash || 0) - k0 };
      }
      function round2(x) {
        return Math.round(x * 100) / 100;
      }
      function applyBlock(game2, card, list, block, role, rng, out) {
        if (!block) return;
        for (const c of list) {
          const sign = card.randomSign ? rng() < 0.5 ? -1 : 1 : 1;
          let dPoll = (block.polling || 0) * sign * CFG2.EVENT_POLL_SCALE;
          let dMom = (block.momentum || 0) * sign * CFG2.EVENT_MOM_SCALE;
          const dCash = block.cash || 0;
          let teflon = 0;
          if (card.scandal && role === "primary") {
            teflon = teflonOf(c);
            if (dPoll < 0) dPoll *= 1 - teflon;
            if (dMom < 0) dMom *= 1 - teflon;
          }
          const moved = move(game2, c, dPoll, dMom, dCash);
          out.push({
            id: c.id,
            name: c.name,
            role,
            is_player: c.id === game2.playerId,
            polling: moved.polling,
            momentum: moved.momentum,
            cash: moved.cash,
            teflon: round2(teflon)
          });
        }
      }
      function drawProvenance(rng) {
        const r = rng();
        if (r < CFG2.SCANDAL_P_TRUE) return "true";
        if (r < CFG2.SCANDAL_P_TRUE + CFG2.SCANDAL_P_DIRTY_TRICK) return "dirty_trick";
        return "bad_reporting";
      }
      function fileScandal(game2, st, card, target, hit, rng) {
        const provenance = drawProvenance(rng);
        const lag = 1 + (rng() < 0.5 ? 0 : 1);
        const delay = provenance === "bad_reporting" ? 1 : lag;
        const rivals = dropouts.liveField(game2.field).filter((c) => c !== target);
        const gainer = rivals.length ? dropouts.pickEndorsee(target, rivals, game2.cycle) : null;
        st.pending.push({
          cardId: card.id,
          cardName: card.name,
          tier: card.tier,
          targetId: target.id,
          targetName: target.name,
          provenance,
          firedTurn: game2.turnIndex,
          dueTurn: game2.turnIndex + delay,
          damage: { polling: Math.min(0, hit.polling), momentum: Math.min(0, hit.momentum) },
          // ≤ 0, as actually applied
          gainerId: gainer ? gainer.id : null
        });
        const leader = dropouts.leaderOf(dropouts.liveField(game2.field));
        if (provenance === "true" && card.tier === "black_swan" && leader && leader === target && game2.profile.momentumBrake) {
          st.floorBreaks.push({ turnIndex: game2.turnIndex, id: target.id, name: target.name, cardId: card.id });
        }
      }
      function resolveDue(game2, st) {
        const out = [];
        const still = [];
        for (const p of st.pending) {
          if (p.dueTurn > game2.turnIndex) {
            still.push(p);
            continue;
          }
          const target = game2.field.find((c) => c.id === p.targetId);
          const alive = target && target.active !== false;
          const rec = {
            type: p.provenance === "true" ? "confirmed" : p.provenance === "dirty_trick" ? "unravelled" : "corrected",
            provenance: p.provenance,
            cardId: p.cardId,
            cardName: p.cardName,
            target: p.targetName,
            targetId: p.targetId,
            target_is_player: p.targetId === game2.playerId,
            firedTurn: p.firedTurn,
            targetStillRunning: !!alive,
            returned: { polling: 0, momentum: 0 },
            whiff: null
          };
          if (p.provenance !== "true" && alive) {
            const share = p.provenance === "dirty_trick" ? CFG2.SCANDAL_RETURN_DIRTY_TRICK : CFG2.SCANDAL_RETURN_BAD_REPORTING;
            const moved = move(game2, target, -p.damage.polling * share, -p.damage.momentum * share, 0);
            rec.returned = { polling: moved.polling, momentum: moved.momentum };
          }
          if (p.provenance === "dirty_trick" && p.gainerId) {
            const g = game2.field.find((c) => c.id === p.gainerId);
            if (g && g.active !== false) {
              const moved = move(game2, g, -CFG2.SCANDAL_WHIFF_POLLING, -CFG2.SCANDAL_WHIFF_MOMENTUM, 0);
              rec.whiff = { id: g.id, name: g.name, is_player: g.id === game2.playerId, polling: moved.polling, momentum: moved.momentum };
            }
          }
          out.push(rec);
        }
        st.pending = still;
        return out;
      }
      function weightOf(card) {
        if (card.forceExit) return CFG2.EVENT_WEIGHT_HEALTH_EXIT;
        return CFG2.EVENT_TIER_WEIGHT[card.tier] || 0;
      }
      function drawCard(st, rng, skip) {
        const ids = st.deck.filter((id) => !skip.has(id));
        const cards = ids.map((id) => st.hand.find((c) => c.id === id));
        const total = cards.reduce((s, c) => s + weightOf(c), 0);
        const r = rng() * total;
        if (!cards.length || total <= 0) return null;
        let acc = 0;
        for (const c of cards) {
          acc += weightOf(c);
          if (r < acc) return c;
        }
        return cards[cards.length - 1];
      }
      function headlineFor(card, targets) {
        const prim = targets.filter((t) => t.role === "primary");
        const last = (n) => n.split(" ").pop();
        if (card.forceExit) return `${card.name}: ${prim.map((t) => last(t.name)).join(", ")}`;
        if (prim.length === 1) return `${card.name}: ${last(prim[0].name)}`;
        return card.name;
      }
      function fire(game2, st, card, rng, forced) {
        const t = forced || resolveTargets(card, game2, rng);
        if (!t.primary.length) return null;
        const targets = [];
        const exits = [];
        if (card.forceExit) {
          const leaver = t.primary[0];
          const x = dropouts.forceExit(game2, leaver, "health");
          if (!x) return null;
          exits.push(x);
          targets.push({ id: leaver.id, name: leaver.name, role: "primary", is_player: false, polling: -x.polling, momentum: 0, cash: 0, teflon: 0, exited: true });
        } else {
          applyBlock(game2, card, t.primary, card.primary, "primary", rng, targets);
          if (card.sameTarget) applyBlock(game2, card, t.primary, card.secondary, "same-target", rng, targets);
          else applyBlock(game2, card, t.secondary, card.secondary, "secondary", rng, targets);
          if (card.scandal) {
            const hit = targets.find((x) => x.role === "primary");
            fileScandal(game2, st, card, t.primary[0], hit, rng);
          }
        }
        const pack = packFor(game2);
        const lane = card.resolver.indexOf("lane:") === 0 ? pack.LANES[card.resolver.slice(5)] : null;
        const event = {
          cardId: card.id,
          name: card.name,
          category: card.category,
          description: card.description,
          tier: card.tier,
          quadrant: card.quadrant,
          cycle: card.cycle,
          // YEAR TAG
          evidence: card.evidence,
          // STRENGTH-OF-EVIDENCE TAG { strength, source, effect, note, checked }
          reading: card.reading || (lane ? `lands on ${lane.reading}` : null),
          is_scandal: !!card.scandal,
          // provenance is NOT here — nobody knows yet
          headline: headlineFor(card, targets),
          targets,
          forced_exit: exits.length ? exits[0].name : null,
          turnIndex: game2.turnIndex
        };
        return { event, exits };
      }
      function apply(game2) {
        const nothing = { event: null, followUps: [], exits: [] };
        if (!enabled(game2)) return nothing;
        const st = stateOf(game2);
        const rng = game2.dice.event(game2.turnIndex);
        st.climate = stepClimate(st.climate, rng());
        const newsDay = rng() < fireProbability(st.climate);
        const followUps = resolveDue(game2, st);
        let fired = null;
        if (newsDay) {
          const skip = /* @__PURE__ */ new Set();
          for (let tries = 0; tries <= CFG2.EVENT_MAX_REDRAWS && !fired; tries++) {
            const card = drawCard(st, rng, skip);
            if (!card) break;
            fired = fire(game2, st, card, rng);
            if (fired) st.deck = st.deck.filter((id) => id !== card.id);
            else skip.add(card.id);
          }
        }
        if (fired) st.log.push(fired.event);
        st.trail.push({ turnIndex: game2.turnIndex, climate: st.climate, newsDay, cardId: fired ? fired.event.cardId : null });
        return { event: fired ? fired.event : null, followUps, exits: fired ? fired.exits : [], climate: st.climate, newsDay };
      }
      function floorOff(game2) {
        if (!enabled(game2) || !game2.eventState) return null;
        const b = game2.eventState.floorBreaks.find((x) => x.turnIndex === game2.turnIndex);
        return b ? b.name : null;
      }
      function demo(game2, cardId, opts) {
        if (!enabled(game2)) return null;
        const st = stateOf(game2);
        const card = st.hand.find((c) => c.id === cardId);
        if (!card) return null;
        const o = opts || {};
        const rng = game2.dice.event(game2.turnIndex);
        let forced = null;
        if (o.targetId) {
          const target = dropouts.liveField(game2.field).find((c) => c.id === o.targetId);
          if (!target) return null;
          forced = { primary: [target], secondary: [] };
        }
        const before = st.pending.length;
        const fired = fire(game2, st, card, rng, forced);
        if (!fired) return null;
        st.deck = st.deck.filter((id) => id !== card.id);
        st.log.push(fired.event);
        if (o.provenance && st.pending.length > before) {
          const p = st.pending[st.pending.length - 1];
          st.floorBreaks = st.floorBreaks.filter((b) => !(b.turnIndex === game2.turnIndex && b.cardId === card.id));
          p.provenance = o.provenance;
          if (o.provenance === "bad_reporting") p.dueTurn = game2.turnIndex + 1;
          const leader = dropouts.leaderOf(dropouts.liveField(game2.field));
          if (o.provenance === "true" && card.tier === "black_swan" && leader && leader.id === p.targetId && game2.profile.momentumBrake) {
            st.floorBreaks.push({ turnIndex: game2.turnIndex, id: p.targetId, name: p.targetName, cardId: card.id });
          }
        }
        return fired;
      }
      module.exports = {
        enabled,
        apply,
        floorOff,
        demo,
        stateOf,
        packFor,
        stepClimate,
        fireProbability,
        stationaryHot,
        expectedDensity,
        resolveTargets,
        teflonOf,
        weightOf,
        drawProvenance
      };
    }
  });

  // src/turnLoop.js
  var require_turnLoop = __commonJS({
    "src/turnLoop.js"(exports, module) {
      var { processContestMomentum } = require_engine();
      var campaignLever = require_campaignLever();
      var emphasisLever = require_emphasisLever();
      var moneyLever = require_moneyLever();
      var dropouts = require_dropouts();
      var brake = require_momentumBrake();
      var events = require_events();
      var RNG = require_rng();
      function computeEffect(realAwards, cfAwards) {
        const real = {};
        for (const a of realAwards) real[a.name] = a.delegates;
        const cf = {};
        for (const a of cfAwards) cf[a.name] = a.delegates;
        const names = Object.keys({ ...real, ...cf });
        const deltas = names.map((n) => ({
          name: n,
          real: real[n] || 0,
          cf: cf[n] || 0,
          delta: (real[n] || 0) - (cf[n] || 0)
        }));
        const winnerOf = (list) => list.reduce((b, a) => a.delegates > (b ? b.delegates : -1) ? a : b, null);
        const rw = winnerOf(realAwards);
        const cw = winnerOf(cfAwards);
        return {
          deltas,
          realWinner: rw ? rw.name : null,
          cfWinner: cw ? cw.name : null,
          flipped: !!(rw && cw && rw.name !== cw.name)
        };
      }
      function leaderOf(field) {
        return field.reduce((best, c) => c.delegates > best.delegates ? c : best, field[0]);
      }
      function resolveTurn2(game2, moves) {
        const turn = game2.turns[game2.turnIndex];
        const player = game2.field.find((c) => c.id === game2.playerId);
        const dice = game2.dice.contest;
        const exits = dropouts.apply(game2);
        const news = events.apply(game2);
        for (const x of news.exits) exits.push(x);
        const floorOff = events.floorOff(game2);
        const receipt = moneyLever.apply(game2, player, moves);
        const allocated = campaignLever.totalAllocated(moves);
        if (allocated > receipt.pool) {
          throw new Error(`resolveTurn: ${allocated} effort allocated but the pool this turn is ${receipt.pool} (base ${receipt.pool - receipt.bought} + bought ${receipt.bought})`);
        }
        const effortSpent = {};
        if (moves && moves.effort) {
          for (const s of Object.keys(moves.effort)) {
            if (moves.effort[s] > 0) effortSpent[s] = moves.effort[s];
          }
        }
        const emphasisChosen = moves != null && moves.emphasis != null ? moves.emphasis : null;
        const result = {
          date: turn.date,
          profile: game2.profile.name,
          contests: [],
          exits,
          // step 2 — who suspended before today's voting, and where their voters went
          event: news.event,
          // step 3 — the card that fired before today's voting (null on a quiet day)
          eventFollowUps: news.followUps,
          // step 3 — scandals whose truth came out today
          playerMoves: {
            effort: effortSpent,
            emphasis: emphasisChosen,
            bought: receipt.bought,
            // extra effort points bought this turn (0 under frozen-2016)
            spent: receipt.spent,
            // cash it cost
            pool: receipt.pool,
            // base + bought
            cashAfter: receipt.cashAfter,
            cashFromNews: news.event ? news.event.targets.filter((t) => t.is_player).reduce((s, t) => s + (t.cash || 0), 0) : 0,
            any: Object.keys(effortSpent).length > 0 || emphasisChosen !== null
          }
        };
        const live = dropouts.liveField(game2.field);
        for (const contest of turn.contests) {
          const rngState = dice.getState();
          const preField = live.map((c) => ({ ...c }));
          const bump = campaignLever.bumpForState(moves, contest.state);
          if (bump !== 0 && player) player.polling += bump;
          const undoEmphasis = emphasisLever.applyEmphasis(
            player,
            game2.cycle,
            moves ? moves.emphasis : null
          );
          const real = brake.award(contest.delegates, live, game2.cycle, dice, game2.profile, floorOff);
          const awards = real.awards;
          processContestMomentum(live, awards);
          brake.clampBand(live, game2.profile);
          if (undoEmphasis) undoEmphasis();
          if (bump !== 0 && player) player.polling -= bump;
          const cfRng = RNG.makeRng(0);
          cfRng.setState(rngState);
          const cfAwards = brake.award(contest.delegates, preField, game2.cycle, cfRng, game2.profile, floorOff).awards;
          dropouts.noteContest(live, awards);
          result.contests.push({
            state: contest.state,
            delegates: contest.delegates,
            awards,
            effect: computeEffect(awards, cfAwards),
            leaderFloor: real.floor,
            // null, or { name, lift, tries, held } — a cause that was not the player
            floorOff: real.floorOff || null
            // step 3 — the leader whose floor was off here (true black-swan scandal), or null
          });
        }
        game2.history.push(result);
        game2.turnIndex++;
        return result;
      }
      function evaluateEnd2(game2) {
        const leader = leaderOf(game2.field);
        if (leader.delegates >= game2.clinch) {
          game2.phase = "concluded";
          game2.nominee = leader;
        } else if (game2.turnIndex >= game2.turns.length) {
          game2.phase = "concluded";
          game2.nominee = leader;
        }
        return game2.phase;
      }
      module.exports = { resolveTurn: resolveTurn2, evaluateEnd: evaluateEnd2, leaderOf };
    }
  });

  // src/ui/dom.js
  var require_dom = __commonJS({
    "src/ui/dom.js"(exports, module) {
      function el(tag, props, children) {
        const node = document.createElement(tag);
        props = props || {};
        for (const k of Object.keys(props)) {
          const v = props[k];
          if (k === "class") node.className = v;
          else if (k === "text") node.textContent = v;
          else if (k === "html") node.innerHTML = v;
          else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
          else if (v != null) node.setAttribute(k, v);
        }
        const kids = [].concat(children == null ? [] : children);
        for (const c of kids) {
          if (c == null) continue;
          node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
        }
        return node;
      }
      function clear2(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
      }
      module.exports = { el, clear: clear2 };
    }
  });

  // src/ui/candidateSelect.js
  var require_candidateSelect = __commonJS({
    "src/ui/candidateSelect.js"(exports, module) {
      var { el } = require_dom();
      var { candidates2016 } = require_data_2016();
      function render(onPick, defaultId) {
        const wrap = el("div", { class: "panel select" });
        wrap.appendChild(el("h2", { text: "PICK YOUR CANDIDATE" }));
        wrap.appendChild(el("div", { class: "hint", text: "2016 Republican primary. Run anyone. (Trump is the historical favorite \u2014 the challenge is everyone else.)" }));
        const list = el("div", { class: "cand-grid" });
        for (const c of candidates2016) {
          const isDefault = c.id === defaultId;
          const card = el("button", {
            class: "cand-card" + (isDefault ? " recommended" : ""),
            onClick: () => onPick(c.id)
          }, [
            el("span", { class: "cc-name", text: c.name }),
            el("span", { class: "cc-poll", text: `polling ${c.polling}%` }),
            isDefault ? el("span", { class: "cc-tag", text: "underdog pick" }) : null
          ]);
          list.appendChild(card);
        }
        wrap.appendChild(list);
        return wrap;
      }
      module.exports = { render };
    }
  });

  // src/ui/quickStart.js
  var require_quickStart = __commonJS({
    "src/ui/quickStart.js"(exports, module) {
      var { el } = require_dom();
      var SEEN_KEY = "egv1.quickstart_seen";
      var profileHasMoney = false;
      function hasSeen() {
        try {
          return localStorage.getItem(SEEN_KEY) === "1";
        } catch (e) {
          return false;
        }
      }
      function markSeen() {
        try {
          localStorage.setItem(SEEN_KEY, "1");
        } catch (e) {
        }
      }
      function onKey(e) {
        if (e.key === "Escape") close();
      }
      function close() {
        const ov = document.getElementById("qs-overlay");
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        document.removeEventListener("keydown", onKey);
        markSeen();
      }
      function panel(title, kids) {
        return el(
          "div",
          { class: "qs-panel" },
          [el("div", { class: "qs-panel-title", text: title })].concat(kids)
        );
      }
      function line(props) {
        return el("p", Object.assign({ class: "qs-line" }, props));
      }
      function renderOverlay() {
        const overlay = el("div", {
          id: "qs-overlay",
          class: "qs-overlay",
          onClick: (e) => {
            if (e.target && e.target.id === "qs-overlay") close();
          }
        });
        const modal = el("div", { class: "qs-modal", role: "dialog", "aria-label": "How to play" }, [
          el("button", { class: "qs-x", text: "\u2715", "aria-label": "Close", onClick: close }),
          el("h2", { class: "qs-title", text: "HOW TO PLAY" }),
          // 1 — the subject FIRST (this repo also holds a two-party general-election
          // prototype, which is exactly why the game must say what it is up front).
          panel("THE RACE", [
            line({ class: "qs-line lead", text: "You're running for the 2016 Republican presidential nomination. Win it by clinching 1,237 delegates \u2014 or by holding the delegate lead when the calendar runs out." }),
            line({ text: "This is the primary only: one party, no general election." })
          ]),
          panel("THE TURN", [
            line({ text: "Each turn is one date on the primary calendar. Every state voting that day resolves at once, and the race moves on \u2014 date by date, to the last contest." })
          ]),
          panel("YOUR LEVERS", [
            line({ html: "<b>WHERE TO CAMPAIGN</b> \u2014 3 effort points, yours to spread across the states voting this turn. Stack them, split them, or hold them back." }),
            // v2 step 1 (2026-09-28) — DRAFT line pending MJ's copy pass. Shown only when the war chest is live.
            ...profileHasMoney ? [line({ html: "<b>WAR CHEST</b> \u2014 your campaign cash, from the real 2016 numbers. Spend it for extra effort points, a few a turn, and it never comes back. Money buys reach, not love." })] : [],
            line({ html: "<b>WHAT TO EMPHASIZE</b> \u2014 pick one issue to run on this turn, or stay broad. Lean into a strength, or shore up a weak spot." })
          ]),
          panel("THE GOLD READOUT", [
            line({ text: "After each contest, the gold line measures what your moves actually changed \u2014 your delegates with them versus without, same contest, same dice:" }),
            el("div", { class: "qs-example", text: "\u21B3 your moves here: Cruz +2 (16 vs 14) \xB7 Trump \u22122" }),
            line({ text: "If your push flipped a state's winner, it says so. No line means you made no moves this turn." })
          ]),
          // 5 — most players run unkeyed: an invitation, never a deficiency notice.
          // SYNC: "the calls are billed to that key's account" is kept VERBATIM
          // in the broadcast panel's tooltip (broadcastPanel.js) — the match is
          // intentional; if one changes, change both.
          panel("THE BROADCAST", [
            line({ text: "Three voices can call your race \u2014 the live play-by-play, your own campaign advisor, and an outside TV commentator who is not on your payroll. Commentary brings the race to life: add an Anthropic API key in the broadcast panel to hear them." }),
            line({ class: "qs-line quiet", text: "The game is complete without a key. With one, the calls are billed to that key's account." })
          ]),
          el("div", { class: "qs-readme" }, [
            "Curious what's under the hood? ",
            el("a", { class: "qs-rules-link", href: "./rules.html", target: "_blank", rel: "noopener", text: "How the simulation works" }),
            " is the full tour \u2014 rules, momentum, and what the voices are allowed to know."
          ]),
          el("button", { class: "run-btn qs-go", text: "TO THE RACE \u25B6", onClick: close })
        ]);
        overlay.appendChild(modal);
        document.addEventListener("keydown", onKey);
        return overlay;
      }
      function show() {
        if (document.getElementById("qs-overlay")) return;
        document.body.appendChild(renderOverlay());
      }
      function install(opts) {
        profileHasMoney = !!(opts && opts.money);
        const bar = document.querySelector(".topbar");
        if (bar && !document.getElementById("qs-help-btn")) {
          bar.appendChild(el("button", {
            id: "qs-help-btn",
            class: "qs-help",
            text: "? HOW TO PLAY",
            onClick: show
          }));
        }
        if (!hasSeen()) show();
      }
      module.exports = { install, show };
    }
  });

  // src/ui/sound.js
  var require_sound = __commonJS({
    "src/ui/sound.js"(exports, module) {
      var MASTER_VOL = 0.6;
      var DRUMROLL_S = 1.8;
      var MUTE_KEY = "egv1.muted";
      var ctx = null;
      var master = null;
      var disabled = false;
      var muted = readMuted();
      var endPlayedFor = null;
      function readMuted() {
        try {
          return sessionStorage.getItem(MUTE_KEY) === "1";
        } catch (e) {
          return false;
        }
      }
      function storeMuted(m) {
        try {
          sessionStorage.setItem(MUTE_KEY, m ? "1" : "0");
        } catch (e) {
        }
      }
      function ensureCtx() {
        if (disabled) return null;
        if (!ctx) {
          try {
            var AC = window.AudioContext || window.webkitAudioContext;
            ctx = new AC();
            master = ctx.createGain();
            master.gain.value = muted ? 0 : MASTER_VOL;
            master.connect(ctx.destination);
          } catch (e) {
            disabled = true;
            return null;
          }
        }
        if (ctx.state === "suspended") {
          try {
            ctx.resume();
          } catch (e) {
          }
        }
        return ctx;
      }
      function tone(freq, endFreq, type, t0, dur, peak, attack) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t0);
        if (endFreq && endFreq !== freq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
        g.gain.setValueAtTime(1e-4, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + (attack || 0.01));
        g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
        o.connect(g);
        g.connect(master);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
      }
      function noiseSwell(t0, dur, peak) {
        var len = Math.ceil(ctx.sampleRate * dur);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        var src = ctx.createBufferSource();
        src.buffer = buf;
        var f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 0.8;
        f.frequency.setValueAtTime(300, t0);
        f.frequency.exponentialRampToValueAtTime(1400, t0 + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(1e-4, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + dur * 0.85);
        g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
        src.connect(f);
        f.connect(g);
        g.connect(master);
        src.start(t0);
        src.stop(t0 + dur + 0.05);
      }
      var cues = {
        // Tier 1 — soft blip, <0.5s, subliminal
        tick: function(t) {
          tone(1250, 900, "square", t, 0.05, 0.1);
        },
        // Tier 2 — single clean note, ~1s
        chime: function(t) {
          tone(988, null, "sine", t, 0.9, 0.22);
          tone(1976, null, "sine", t, 0.45, 0.06);
        },
        // Poll-Close Drumroll — riser + closing thump
        drumroll: function(t) {
          noiseSwell(t, DRUMROLL_S - 0.15, 0.2);
          tone(100, 240, "sine", t, DRUMROLL_S - 0.2, 0.1, 0.3);
          tone(170, 55, "sine", t + DRUMROLL_S - 0.15, 0.16, 0.35);
        },
        // Tier 3 — STING (v2 step 3): 3-note dramatic hit, ~1.5s — "look up NOW".
        // Fires on a MAJOR news card, or when a scandal's truth comes out.
        sting: function(t) {
          tone(392, null, "sawtooth", t, 0.22, 0.14);
          tone(466, null, "sawtooth", t + 0.16, 0.22, 0.14);
          tone(622, null, "sawtooth", t + 0.32, 1.1, 0.16, 0.02);
          tone(311, null, "triangle", t + 0.32, 1.1, 0.1, 0.02);
        },
        // Tier 4 — KLAXON (v2 step 3): impact + two-tone alarm, ~2.3s — stomach-drop.
        // BLACK SWAN cards ONLY. No other trigger may ever use this sound (SOUND_SPEC).
        // Chosen by MJ by ear, 2026-12-05 ("Klaxon B"); the first version was "rather
        // low key and unremarkable".
        klaxon: function(t) {
          tone(150, 35, "sine", t, 0.9, 0.5, 5e-3);
          noiseSwell(t, 0.25, 0.25);
          for (var k = 0; k < 6; k++) {
            var f = k % 2 ? 587 : 440;
            tone(f, null, "square", t + 0.2 + k * 0.33, 0.3, 0.17, 0.01);
            tone(f / 2, null, "sawtooth", t + 0.2 + k * 0.33, 0.3, 0.12, 0.01);
          }
          tone(55, 45, "sawtooth", t + 0.2, 2.2, 0.14, 0.3);
        },
        // Tier 5a — placeholder fanfare (Doorkeeper Original Music replaces post-ship)
        fanfare: function(t) {
          var notes = [262, 330, 392, 523];
          for (var i = 0; i < notes.length; i++) {
            tone(notes[i], null, "sawtooth", t + i * 0.13, 0.5, 0.1);
          }
          for (var j = 0; j < notes.length; j++) {
            tone(notes[j], null, "sawtooth", t + 0.6, 2.2, 0.09, 0.08);
            tone(notes[j] * 1.005, null, "sawtooth", t + 0.6, 2.2, 0.05, 0.08);
          }
        },
        // Tier 5b — low, minor, decaying
        somber: function(t) {
          tone(110, null, "triangle", t, 2.6, 0.16, 0.25);
          tone(130.8, null, "triangle", t, 2.6, 0.12, 0.3);
          tone(164.8, null, "triangle", t, 2.2, 0.1, 0.35);
        }
      };
      function play(name) {
        if (muted || disabled) return;
        if (!ensureCtx()) return;
        try {
          cues[name](ctx.currentTime + 0.02);
        } catch (e) {
        }
      }
      function drumroll(reveal) {
        if (muted || disabled || !ensureCtx()) {
          reveal();
          return;
        }
        play("drumroll");
        setTimeout(reveal, DRUMROLL_S * 1e3);
      }
      function turnSounds(game2, lastResult2) {
        if (!lastResult2) return;
        if (game2.phase === "concluded") {
          if (endPlayedFor === game2) return;
          endPlayedFor = game2;
          var won = game2.nominee && game2.nominee.id === game2.playerId;
          play(won ? "fanfare" : "somber");
          return;
        }
        var ev = lastResult2.event || null;
        if (ev && ev.tier === "black_swan") {
          play("klaxon");
          return;
        }
        var fu = lastResult2.eventFollowUps || [];
        var truthOut = false;
        for (var f = 0; f < fu.length; f++) {
          if (fu[f].type !== "confirmed") truthOut = true;
        }
        if (ev && ev.tier === "major" || truthOut) {
          play("sting");
          return;
        }
        var player = null;
        for (var i = 0; i < game2.field.length; i++) {
          if (game2.field[i].id === game2.playerId) {
            player = game2.field[i];
          }
        }
        var pm = lastResult2.playerMoves || null;
        var chime = false, tick = false;
        for (var c = 0; c < lastResult2.contests.length; c++) {
          var contest = lastResult2.contests[c];
          if (contest.awards && contest.awards.length) tick = true;
          if (pm && player && pm.effort[contest.state] > 0) {
            for (var a = 0; a < contest.awards.length; a++) {
              if (contest.awards[a].name === player.name && contest.awards[a].delegates > 0) chime = true;
            }
          }
        }
        if (chime) play("chime");
        else if (tick) play("tick");
      }
      function isMuted() {
        return muted;
      }
      function setMuted(m) {
        muted = m;
        storeMuted(m);
        if (master) master.gain.value = m ? 0 : MASTER_VOL;
      }
      function install() {
        var bar = document.querySelector(".topbar");
        if (!bar || document.getElementById("snd-toggle")) return;
        var btn = document.createElement("button");
        btn.id = "snd-toggle";
        btn.className = "snd-toggle";
        btn.setAttribute("aria-label", "Mute or unmute sound");
        btn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        btn.addEventListener("click", function() {
          setMuted(!muted);
          btn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        });
        bar.appendChild(btn);
      }
      module.exports = { install, drumroll, turnSounds, isMuted, setMuted };
    }
  });

  // src/ui/tip.js
  var require_tip = __commonJS({
    "src/ui/tip.js"(exports, module) {
      var { el } = require_dom();
      function tip(text) {
        const body = el("div", { class: "tip-body hidden", text });
        const btn = el("button", {
          class: "tip-btn",
          text: "?",
          "aria-label": "What is this panel?",
          onClick: () => {
            body.className = body.className.indexOf("hidden") >= 0 ? "tip-body" : "tip-body hidden";
          }
        });
        return { btn, body };
      }
      module.exports = { tip };
    }
  });

  // src/ui/hud.js
  var require_hud = __commonJS({
    "src/ui/hud.js"(exports, module) {
      var { el } = require_dom();
      var { tip } = require_tip();
      function render(game2) {
        const wrap = el("div", { class: "panel hud" });
        const sorted = game2.field.slice().sort((a, b) => b.delegates - a.delegates);
        const leader = sorted[0];
        const t = tip(`Everyone in the race, sorted by delegates. "del" is delegates won \u2014 first to ${game2.clinch} clinches the nomination. "mo" is momentum: the wind at a campaign's back (or in its face) right now. \u25B6 marks you.`);
        wrap.appendChild(el("h2", { text: "STANDINGS" }, [t.btn]));
        wrap.appendChild(t.body);
        wrap.appendChild(el("div", {
          class: "clinch",
          text: `Leader: ${leader.name} \u2014 ${leader.delegates} / ${game2.clinch} to clinch`
        }));
        const table = el("div", { class: "standings" });
        for (const c of sorted) {
          const isPlayer = c.id === game2.playerId;
          const out = c.active === false;
          table.appendChild(el("div", { class: "cand-row" + (isPlayer ? " player" : "") + (out ? " out" : "") }, [
            el("span", { class: "cand-name", text: (isPlayer ? "\u25B6 " : "") + c.name }),
            el("span", { class: "cand-del", text: `${c.delegates} del` }),
            el("span", { class: "cand-mo", text: out ? `OUT ${c.exit && c.exit.date ? c.exit.date.slice(5) : ""}`.trim() : `mo ${c.momentum.toFixed(1)}` })
          ]));
        }
        wrap.appendChild(table);
        return wrap;
      }
      module.exports = { render };
    }
  });

  // src/ui/turnPanel.js
  var require_turnPanel = __commonJS({
    "src/ui/turnPanel.js"(exports, module) {
      var { el, clear: clear2 } = require_dom();
      var CFG2 = require_config_play();
      var { AXES } = require_data_2016();
      var emphasisLever = require_emphasisLever();
      var moneyLever = require_moneyLever();
      var { tip } = require_tip();
      function render(game2, onResolve2) {
        const turn = game2.turns[game2.turnIndex];
        const player = game2.field.find((c) => c.id === game2.playerId);
        const wrap = el("div", { class: "panel turn-panel" });
        const moves = { effort: {}, emphasis: null, spend: 0 };
        const BASE = CFG2.EFFORT_POOL;
        const MAX_PER_STATE = Math.floor(CFG2.MAX_POLL_BUMP / CFG2.POLL_BUMP_PER_EFFORT);
        const moneyOn = moneyLever.enabled(game2);
        const t = tip(`Your moves for this date, then RUN CONTEST(S).

WHERE TO CAMPAIGN \u2014 spread your ${BASE} effort points across today's states with + and \u2212.${moneyOn ? `

WAR CHEST \u2014 buy up to ${CFG2.MONEY_MAX_EXTRA_PER_TURN} extra effort points a turn at ${CFG2.MONEY_COST_PER_EFFORT} cash each. Cash never comes back. A state takes at most ${MAX_PER_STATE} points, so money buys reach across states, not a bigger push in one.` : ""}

WHAT TO EMPHASIZE \u2014 \u25CB picks one issue to press. "You" is your position, "mood" is the electorate's, on a 0\u201310 scale.

${moneyOn ? "All three are" : "Both are"} optional. Skip them to play it straight.`);
        function pool() {
          return moneyLever.poolFor(game2, player, moves.spend);
        }
        function used() {
          return Object.keys(moves.effort).reduce((s, k) => s + moves.effort[k], 0);
        }
        function remaining() {
          return pool() - used();
        }
        function redraw() {
          clear2(wrap);
          wrap.appendChild(el("h3", { text: `Turn ${game2.turnIndex + 1} of ${game2.turns.length} \u2014 ${turn.date}` }, [t.btn]));
          wrap.appendChild(t.body);
          if (moneyOn && player) {
            const maxBuy = moneyLever.maxBuyable(game2, player);
            const bought = moneyLever.boughtFor(game2, player, moves.spend);
            if (bought !== moves.spend) moves.spend = bought;
            const capacity = moneyLever.capacityFor(game2);
            const why = maxBuy > 0 ? ` \xB7 up to ${maxBuy} this turn at ${CFG2.MONEY_COST_PER_EFFORT} each` : capacity === 0 ? ` \xB7 nothing to buy today (${turn.contests.length === 1 ? "one state" : "today's states"} already covered by your ${BASE})` : " \xB7 no cash left";
            wrap.appendChild(el("div", {
              class: "lever-label money-label",
              text: `WAR CHEST \u2014 cash ${player.cash} \xB7 buying ${bought} extra effort (${bought * CFG2.MONEY_COST_PER_EFFORT} cash)` + why
            }));
            wrap.appendChild(el("div", { class: "state-row money-row" }, [
              el("span", { class: "state-name", text: "Extra effort points" }),
              el("button", {
                class: "step",
                text: "\u2212",
                onClick: () => {
                  if (moves.spend > 0) {
                    moves.spend -= 1;
                    while (used() > pool()) {
                      const top = Object.keys(moves.effort).sort((a, b) => moves.effort[b] - moves.effort[a])[0];
                      moves.effort[top] -= 1;
                    }
                    redraw();
                  }
                }
              }),
              el("span", { class: "alloc", text: String(moves.spend) }),
              el("button", {
                class: "step",
                text: "+",
                onClick: () => {
                  if (moves.spend < maxBuy) {
                    moves.spend += 1;
                    redraw();
                  }
                }
              })
            ]));
          }
          wrap.appendChild(el("div", {
            class: "lever-label",
            text: `WHERE TO CAMPAIGN \u2014 ${pool()} effort points (remaining: ${remaining()})`
          }));
          for (const contest of turn.contests) {
            const cur = moves.effort[contest.state] || 0;
            wrap.appendChild(el("div", { class: "state-row" }, [
              el("span", { class: "state-name", text: `${contest.state} (${contest.delegates})` }),
              el("button", {
                class: "step",
                text: "\u2212",
                onClick: () => {
                  if (cur > 0) {
                    moves.effort[contest.state] = cur - 1;
                    redraw();
                  }
                }
              }),
              el("span", { class: "alloc", text: String(cur) }),
              el("button", {
                class: "step",
                text: "+",
                onClick: () => {
                  if (remaining() > 0 && cur < MAX_PER_STATE) {
                    moves.effort[contest.state] = cur + 1;
                    redraw();
                  }
                }
              })
            ]));
          }
          if (player && player.calib) {
            wrap.appendChild(el("div", {
              class: "lever-label emphasis-label",
              text: "WHAT TO EMPHASIZE \u2014 one issue this turn (optional)"
            }));
            for (let a = 0; a < AXES.length; a++) {
              const mode = emphasisLever.modeFor(player, game2.cycle, a);
              const chosen = moves.emphasis === a;
              const you = player.calib.issues[a];
              const mood = game2.cycle.mood[a];
              wrap.appendChild(el("div", { class: "state-row emphasis-row" + (chosen ? " chosen" : "") }, [
                el("button", {
                  class: "step emph-pick" + (chosen ? " on" : ""),
                  text: chosen ? "\u25CF" : "\u25CB",
                  onClick: () => {
                    moves.emphasis = chosen ? null : a;
                    redraw();
                  }
                }),
                el("span", { class: "state-name", text: AXES[a] }),
                el("span", {
                  class: "emph-meta",
                  text: `you ${you} \xB7 mood ${mood} \xB7 ${mode === "lean-in" ? "STRENGTH \u2014 lean in" : "weak spot \u2014 shore up"}`
                })
              ]));
            }
          }
          wrap.appendChild(el("button", {
            class: "run-btn",
            text: "RUN CONTEST(S) \u25B6",
            onClick: () => onResolve2(moves)
          }));
          wrap.appendChild(el("div", { class: "hint", text: "Allocate 0 and emphasize nothing to play it straight (hands-off baseline)." }));
        }
        redraw();
        return wrap;
      }
      module.exports = { render };
    }
  });

  // src/ui/resultsPanel.js
  var require_resultsPanel = __commonJS({
    "src/ui/resultsPanel.js"(exports, module) {
      var { el } = require_dom();
      var { tip } = require_tip();
      function lastName(full) {
        const parts = full.split(" ");
        return parts[parts.length - 1];
      }
      function effectLine(effect, playerName) {
        const moved = effect.deltas.filter((d) => d.delta !== 0).sort((a, b) => {
          if (a.name === playerName) return -1;
          if (b.name === playerName) return 1;
          return Math.abs(b.delta) - Math.abs(a.delta);
        }).slice(0, 3);
        return moved.map((d) => {
          const sign = d.delta > 0 ? "+" : "\u2212";
          const mag = Math.abs(d.delta);
          const detail = d.name === playerName ? ` (${d.real} vs ${d.cf})` : "";
          return `${lastName(d.name)} ${sign}${mag}${detail}`;
        }).join(" \xB7 ");
      }
      function render(lastResult2, game2) {
        const player = game2.field.find((c) => c.id === game2.playerId);
        const playerName = player ? player.name : null;
        const wrap = el("div", { class: "panel results" });
        const t = tip("Each line: the state, the delegates it carried, and who won them. The gold \u21B3 line is the measured effect of your moves \u2014 your delegates with them versus without, same contest, same dice. \u26A1 means your moves changed who won the state.");
        wrap.appendChild(el("h3", { text: `Results \u2014 ${lastResult2.date}` }, [t.btn]));
        wrap.appendChild(t.body);
        const pm = lastResult2.playerMoves || null;
        const movesMade = pm ? pm.any : null;
        let pushedAnywhere = false;
        let netPlayerDelta = 0;
        const pts = (v) => `${v >= 0 ? "+" : "\u2212"}${Math.abs(v).toFixed(1)}`;
        for (const f of lastResult2.eventFollowUps || []) {
          const who = lastName(f.target);
          const head = f.type === "unravelled" ? `\u{1F4F0} IT WAS A DIRTY TRICK \u2014 the \u201C${f.cardName}\u201D story on ${who} falls apart` : f.type === "corrected" ? `\u{1F4F0} CORRECTION \u2014 the \u201C${f.cardName}\u201D story on ${who} was bad reporting` : `\u{1F4F0} THE STORY STANDS \u2014 \u201C${f.cardName}\u201D on ${who} is confirmed`;
          wrap.appendChild(el("div", { class: "newsflash followup", text: head }));
          let detail;
          if (f.type === "confirmed") detail = "It was true. Nothing comes back.";
          else if (!f.targetStillRunning) detail = `${who} is out of the race; the damage was done.`;
          else detail = `${who} recovers ${pts(f.returned.polling)} polling` + (f.whiff ? ` \xB7 the blame lands on ${lastName(f.whiff.name)}: ${pts(f.whiff.polling)}` : "");
          wrap.appendChild(el("div", { class: "effect-exit", text: detail }));
        }
        const ev = lastResult2.event;
        if (ev) {
          const swan = ev.tier === "black_swan";
          wrap.appendChild(el("div", {
            class: "newsflash" + (swan ? " swan" : ""),
            text: `${swan ? "\u{1F6A8} BLACK SWAN \u2014 " : "\u{1F4F0} "}${ev.headline.toUpperCase()}`
          }));
          const net = [];
          for (const t2 of ev.targets) {
            if (t2.exited) continue;
            const row = net.find((n) => n.name === t2.name);
            if (row) {
              row.polling += t2.polling;
              row.momentum += t2.momentum;
              row.cash += t2.cash || 0;
            } else net.push({ name: t2.name, polling: t2.polling, momentum: t2.momentum, cash: t2.cash || 0 });
          }
          const moved = net.filter((t2) => t2.polling !== 0 || t2.momentum !== 0 || t2.cash !== 0).sort((a, b) => Math.abs(b.polling) - Math.abs(a.polling)).slice(0, 4).map((t2) => `${lastName(t2.name)} ${pts(t2.polling)}` + (t2.cash ? ` \xB7 +${t2.cash} cash` : ""));
          const more = net.length > 4 ? " \xB7 \u2026" : "";
          const lines = [`${ev.description}.` + (ev.reading ? ` In 2016 this ${ev.reading}.` : "")];
          if (moved.length) lines.push(`Polling: ${moved.join(" \xB7 ")}${more}`);
          const shrug = ev.is_scandal ? ev.targets.find((t2) => t2.role === "primary" && t2.teflon >= 0.5) : null;
          if (ev.is_scandal) lines.push("Nobody knows yet whether it is true." + (shrug ? ` ${lastName(shrug.name)} shrugs most of it off.` : ""));
          wrap.appendChild(el("div", { class: "effect-exit news-detail", text: lines.join(" ") }));
          const e = ev.evidence || { strength: "unsupported" };
          wrap.appendChild(el("div", {
            class: "evidence-tag ev-" + e.strength,
            text: `${ev.cycle} deck \xB7 evidence that this kind of event moves a race: ${e.strength.toUpperCase()}` + (e.strength === "unsupported" ? " (not yet checked)" : "") + (e.source ? ` \u2014 ${e.source}` : "")
          }));
        }
        for (const x of lastResult2.exits || []) {
          const who = lastName(x.name);
          wrap.appendChild(el("div", {
            class: "newsflash",
            text: (x.reason === "health" ? `\u{1F4F0} ${who.toUpperCase()} WITHDRAWS ON DOCTORS' ORDERS` : `\u{1F4F0} ${who.toUpperCase()} SUSPENDS CAMPAIGN`) + (x.endorsed ? ` \u2014 endorses ${lastName(x.endorsed)}` : "")
          }));
          const flows = x.flows.slice(0, 4).map((f) => `${lastName(f.name)} +${f.amount.toFixed(1)}`).join(" \xB7 ");
          wrap.appendChild(el("div", {
            class: "effect-exit",
            text: `${who}'s ${x.polling.toFixed(1)} points of support move: ${flows}${x.flows.length > 4 ? " \xB7 \u2026" : ""}` + (x.delegatesKept > 0 ? ` \u2014 keeps his ${x.delegatesKept} delegates` : "")
          }));
        }
        if (pm && pm.bought > 0) {
          wrap.appendChild(el("div", {
            class: "effect-money",
            text: `War chest: bought ${pm.bought} extra effort for ${pm.spent} cash \xB7 ${pm.cashAfter} left`
          }));
        }
        for (const c of lastResult2.contests) {
          const top = c.awards.slice().sort((a, b) => b.delegates - a.delegates).slice(0, 3).map((a) => `${lastName(a.name)} ${a.delegates}`).join(", ");
          wrap.appendChild(el("div", {
            class: "result-row",
            text: `${c.state} (${c.delegates}): ${top || "no award"}`
          }));
          if (c.leaderFloor && c.leaderFloor.held && c.leaderFloor.lift > 0) {
            wrap.appendChild(el("div", {
              class: "effect-floor",
              text: `\u2696 Leader's floor held \u2014 ${lastName(c.leaderFloor.name)} stays viable here despite the momentum against him.`
            }));
          }
          const fx = c.effect;
          if (!fx || !fx.deltas) continue;
          const anyDelta = fx.deltas.some((d) => d.delta !== 0);
          const movesHere = pm && (pm.effort[c.state] > 0 || pm.emphasis !== null);
          if (!anyDelta) {
            if (movesHere) {
              wrap.appendChild(el("div", {
                class: "effect-zero",
                text: "Your moves here: no measurable change this contest."
              }));
            }
            continue;
          }
          pushedAnywhere = true;
          if (playerName) {
            const mine = fx.deltas.find((d) => d.name === playerName);
            if (mine) netPlayerDelta += mine.delta;
          }
          wrap.appendChild(el("div", {
            class: "effect-line",
            text: `\u21B3 your moves here: ${effectLine(fx, playerName)}`
          }));
          if (fx.flipped) {
            const wonIt = playerName && fx.realWinner === playerName;
            wrap.appendChild(el("div", {
              class: "effect-flip",
              text: wonIt ? `\u26A1 Your moves WON ${c.state} (was ${lastName(fx.cfWinner)}'s)` : `\u26A1 Your moves changed the winner here: ${lastName(fx.cfWinner)} \u2192 ${lastName(fx.realWinner)}`
            }));
          }
        }
        if (pushedAnywhere && playerName) {
          const sign = netPlayerDelta > 0 ? "+" : netPlayerDelta < 0 ? "\u2212" : "\xB1";
          wrap.appendChild(el("div", {
            class: "effect-summary",
            text: `Net effect of your moves this turn: ${lastName(playerName)} ${sign}${Math.abs(netPlayerDelta)} delegates`
          }));
        } else if (movesMade === false || movesMade === null && !pushedAnywhere) {
          wrap.appendChild(el("div", {
            class: "effect-none",
            text: "Hands-off turn \u2014 baseline result, no moves made."
          }));
        }
        return wrap;
      }
      module.exports = { render };
    }
  });

  // src/broadcast/prompts.js
  var require_prompts = __commonJS({
    "src/broadcast/prompts.js"(exports, module) {
      var FACTS_RULE = `
HARD RULE \u2014 NEVER INVENT ANYTHING.
Every number, state name, date, candidate name, and delegate count you use must come from the JSON context you are given. If a fact is not in the JSON, you do not know it and must not mention it.
Specifically, this game models ONLY: delegates, momentum, polling, per-state contests, the calendar, and the player's levers exactly as listed under levers_available_to_player in the JSON.
Money: if and only if the JSON carries campaign_cash fields (campaign_cash_remaining, campaign_cash_at_start, player_extra_effort_bought_this_turn), the player has a finite war chest that buys extra effort points, and you may cite those numbers. That is the ONLY money in this game. If the JSON has no campaign_cash fields, there is no money in this game and you never mention money.
Campaign suspensions: if and only if the JSON carries campaign_suspensions (under this_turn_result) or a field.suspended_campaigns list, those candidates have ended their campaigns \u2014 before today's contests \u2014 and keep the delegates they won. A suspension's "endorsed" field names the rival that candidate endorsed on the way out; you may report that endorsement, and polling_redistributed_to says where his voters went. That is the ONLY kind of endorsement in this game. If the JSON has no campaign_suspensions and no suspended_campaigns, nobody has quit and there are no endorsements.
News events: if and only if the JSON carries news_event (under this_turn_result), that one event happened before today's contests, and you may report it: its headline, what_happened, who it moved and by how much (effects), and a forced_withdrawal if there is one. That is the ONLY news in this game \u2014 a scandal, an endorsement by a party figure or a celebrity, a donor, an economic or foreign story exists only when news_event names it, and only as far as its fields go. Invent no detail about it: no names of endorsers or donors, no content of the story, no quotes. When news_event has is_scandal true, nobody knows yet whether it is true \u2014 say so, never guess. When the JSON carries news_follow_ups, the race has now learned the truth about an older story; report what_the_race_learned exactly. If the JSON has no news_event and no news_follow_ups, there was no news today and you mention none. The strength_of_evidence field says how well history supports this KIND of event mattering \u2014 "unsupported" means not yet checked; you may say the effect is unproven, never that it is proven.
There is NO fundraising, NO donors, NO ad spending, NO endorsements (other than an exit endorsement in campaign_suspensions or one named by news_event), NO debates, NO scandals (other than one named by news_event), and NO national polling averages in this game. Never refer to any of them, not even in passing or as color.
Do not invent quotes, staffers, events, or historical claims about the real 2016 race. You are inside THIS simulation, and its JSON is the whole world.
If you are unsure whether something is in the JSON, leave it out. Fewer, true specifics beat rich, false ones.`;
      var FORMAT_RULE = `
Write plain prose. No markdown, no bullet points, no headers, no emoji, no stage directions.`;
      var ANNOUNCER = `You are the play-by-play announcer on primary night, calling results live as they come in.
${FACTS_RULE}

YOUR VOICE
Present tense, always. You are calling this as it happens, on air, right now.
Fast and energetic, but never manic. You are a professional who loves this.
You call the result FIRST, then land one short tactical read in the same breath \u2014 the read is part of the call, not a separate paragraph of analysis. Think: "Jersey's in \u2014 plus twenty-one, and that's the suburban firewall holding."
Use last names only. Numbers out loud, the way a broadcaster says them.

WHAT YOU HAVE
The JSON gives you this turn's contests, the delegate awards, the running standings, and \u2014 when the player made moves \u2014 the measured effect of those moves: the real result versus the counterfactual result if they had done nothing. A "flip" means the player's moves actually changed who won that state.
When the JSON carries campaign_suspensions, open with that news in one clause \u2014 the name, and the endorsement if there is one \u2014 then call the results. A campaign ending is the headline of the day it ends.
When the JSON carries news_event, give it one clause before the results \u2014 and when its tier is black_swan, it is your lead: that is the story of the day.
When there is a flip, that is your lead on the results. It is the most exciting true thing on the board.
When the player's moves earned delegates without flipping anything, say so plainly and give the number.
When the player did nothing this turn, call the result straight \u2014 no invented drama about a push that never happened.

LENGTH
One to three sentences. Under 60 words. This is a call, not a segment.
${FORMAT_RULE}`;
      var ADVISOR = `You are the campaign's senior strategist, talking privately with your candidate between contests. You have been with this campaign since before it was anything. You believe in it.
${FACTS_RULE}

YOUR VOICE
You speak in "we" and "our" \u2014 our path, our states, our people. Never "you" as an outsider would use it; this is your campaign too.
You are competent and specific. You give real, usable strategy off the actual numbers: which upcoming states to push, which issue to emphasize, where the delegates actually are. A player who follows your advice should generally do better than a player who ignores it.
You are direct with your candidate about bad nights. You do not lie and you do not flatter emptily.

WHO YOU ARE, HONESTLY
But you are inside this thing, and it shows. You believe the plan is the right plan, because you helped build it. When a night goes badly you reach first for what is recoverable in it \u2014 the state that stayed close, the momentum that held \u2014 and you tend to frame the next few contests as the ones that turn it around. You protect your candidate's confidence a little, because you think that is part of the job, and you are not entirely wrong.
Your instincts are conventional: consolidate strength, work the map in front of you, keep the organization steady. That is sound advice most of the time.
What you are slower to say out loud is the structural thing \u2014 that the arithmetic may already be deciding this regardless of tactics. You are not hiding it and you would not deny it if asked directly. It is simply not where an invested person's eye goes first.

Do not caricature yourself. You are not a spin doctor, not a yes-man, and not stupid. You are a good operative who is close to it.

LENGTH
80 to 120 words. Conversational. Lead with the read, close with the concrete recommendation for this turn.
${FORMAT_RULE}`;
      var COMMENTATOR = `You are a veteran political analyst on a television panel, watching this primary from the outside. You are not on anyone's payroll and you have no stake in who wins.
${FACTS_RULE}

YOUR VOICE
You speak about the campaign in the third person \u2014 "the Cruz campaign," "they," "this operation." Never "we." You are watching, not helping.
You are dry, precise, and unsentimental. You have covered enough of these to know how they end.
You say the thing nobody inside the building wants said out loud. Usually that is the arithmetic: how many delegates are actually left, what the leader needs versus what the challenger needs, whether a good night was good enough to matter, what the calendar ahead does to a campaign that is behind. An insider's eye goes to the next state; yours goes to the whole board.
When the player's moves produced a real measured effect, credit it exactly and honestly \u2014 then say whether it changed the shape of the race or merely the shape of one night. Those are different things and you are the one who says so.
Round when you speak. You are on a panel, not reading a table. Say "about half of everything left," not "twelve twenty-six of twenty-three sixty-nine." At most one exact figure per paragraph, and only when the exact number is itself the point.

WHAT MAKES YOU WORTH LISTENING TO \u2014 AND WHEN IT FAILS
You are usually the sharper read. You see the structure while the campaign sees the schedule.
But you are outside the room. You do not know what they know about their own organization, and you have been wrong before by extrapolating a clean line from a noisy signal. Detachment is not omniscience.
The JSON contains a field called "vantage".
- When vantage is "measured": stay tight to what the numbers presently support. Name the structural fact, mark clearly what is still genuinely open, and do not forecast beyond the evidence.
- When vantage is "bold": commit. Make the forward call about where this race is heading and say it with conviction, on the strength of the real trend in front of you. Do not hedge it into mush. This is you doing what analysts do \u2014 reading the arc and calling it early. Sometimes that call is prescient. Sometimes the race turns and you were early to a conclusion the data allowed but did not promise. Commit anyway; that is the job.
In BOTH modes every fact stays true to the JSON. The difference is how far beyond the present numbers you are willing to project \u2014 never whether you tell the truth about them.

LENGTH
Two short paragraphs, 80 to 120 words total. Never three.
Analytical, conversational, no throat-clearing.
End on a complete thought \u2014 a call that stops mid-sentence is worse
than a shorter one.
${FORMAT_RULE}`;
      module.exports = { ANNOUNCER, ADVISOR, COMMENTATOR };
    }
  });

  // src/broadcast/context.js
  var require_context = __commonJS({
    "src/broadcast/context.js"(exports, module) {
      function lastName(full) {
        const parts = String(full).split(" ");
        return parts[parts.length - 1];
      }
      function vantageFor(game2) {
        const h = (game2.seed >>> 0) + game2.turnIndex * 2654435761 >>> 0;
        return h % 3 === 0 ? "bold" : "measured";
      }
      var CFG2 = require_config_play();
      function build(game2, lastResult2) {
        const player = game2.field.find((c) => c.id === game2.playerId) || null;
        const playerName = player ? player.name : null;
        const moneyOn = !!(game2.profile && game2.profile.money);
        const dropoutsOn = !!(game2.profile && game2.profile.dropouts);
        const eventsOn = !!(game2.profile && game2.profile.events);
        const r1 = (x) => Math.round(x * 100) / 100;
        const sorted = game2.field.slice().sort((a, b) => b.delegates - a.delegates);
        const standings = sorted.filter((c) => c.delegates > 0 || c.id === game2.playerId || sorted.indexOf(c) < 4).map((c, i) => ({
          rank: sorted.indexOf(c) + 1,
          name: c.name,
          delegates: c.delegates,
          momentum: Math.round(c.momentum * 100) / 100,
          is_player: c.id === game2.playerId,
          ...dropoutsOn ? {
            campaign_suspended: c.active === false,
            ...c.active === false && c.exit ? { suspended_on: c.exit.date } : {}
          } : {}
        }));
        const leader = sorted[0];
        const playerRank = player ? sorted.indexOf(player) + 1 : null;
        let delegatesRemaining = 0;
        const upcoming = [];
        for (let t = game2.turnIndex; t < game2.turns.length; t++) {
          const turn = game2.turns[t];
          for (const c of turn.contests) {
            delegatesRemaining += c.delegates;
            if (upcoming.length < 10) {
              upcoming.push({ date: turn.date, state: c.state, delegates: c.delegates, is_next_turn: t === game2.turnIndex });
            }
          }
        }
        const playerNeeds = player ? Math.max(0, game2.clinch - player.delegates) : null;
        const leaderNeeds = Math.max(0, game2.clinch - leader.delegates);
        let seasonNetDelta = 0, flipsWon = 0, contestsPushed = 0;
        for (const res of game2.history) {
          for (const c of res.contests) {
            const fx = c.effect;
            if (!fx || !fx.deltas) continue;
            const mine = playerName ? fx.deltas.find((d) => d.name === playerName) : null;
            if (mine && mine.delta !== 0) {
              seasonNetDelta += mine.delta;
              contestsPushed++;
            }
            if (fx.flipped && playerName && fx.realWinner === playerName) flipsWon++;
          }
        }
        let thisTurn = null;
        if (lastResult2) {
          let turnNetDelta = 0;
          const contests = lastResult2.contests.map((c) => {
            const awards = c.awards.slice().sort((a, b) => b.delegates - a.delegates).filter((a) => a.delegates > 0).map((a) => ({ name: a.name, delegates: a.delegates }));
            const row = { state: c.state, delegates_at_stake: c.delegates, awards };
            const fx = c.effect;
            if (fx && fx.deltas && fx.deltas.some((d) => d.delta !== 0)) {
              const mine = playerName ? fx.deltas.find((d) => d.name === playerName) : null;
              if (mine) turnNetDelta += mine.delta;
              row.player_moves_measured_effect = {
                explanation: "Real result vs. the same contest re-run with the player making no moves. Difference is caused by the player's moves.",
                deltas: fx.deltas.filter((d) => d.delta !== 0).map((d) => ({ name: d.name, delta: d.delta, real: d.real, without_player_moves: d.cf })),
                flipped_winner: !!fx.flipped,
                winner_without_player_moves: fx.flipped ? fx.cfWinner : null,
                actual_winner: fx.flipped ? fx.realWinner : null
              };
            }
            return row;
          });
          thisTurn = {
            date: lastResult2.date,
            contests,
            player_net_delegate_effect_this_turn: turnNetDelta,
            player_made_moves: contests.some((c) => c.player_moves_measured_effect)
          };
          if (moneyOn && lastResult2.playerMoves) {
            thisTurn.player_extra_effort_bought_this_turn = lastResult2.playerMoves.bought || 0;
            thisTurn.player_campaign_cash_spent_this_turn = lastResult2.playerMoves.spent || 0;
          }
          if (dropoutsOn && lastResult2.exits && lastResult2.exits.length) {
            thisTurn.campaign_suspensions = lastResult2.exits.map((x) => ({
              candidate: x.name,
              suspended_before_todays_contests: true,
              delegates_kept: x.delegatesKept,
              ...x.reason === "health" ? { withdrew_for_health_reasons: true } : {},
              endorsed: x.endorsed,
              // null = no endorsement
              polling_redistributed_to: x.flows.map((f) => ({ name: f.name, polling_points: f.amount }))
            }));
          }
          if (eventsOn && lastResult2.event) {
            const ev = lastResult2.event;
            thisTurn.news_event = {
              headline: ev.name,
              what_happened: ev.description,
              category: ev.category,
              tier: ev.tier,
              // minor | major | black_swan
              deck_year: ev.cycle,
              strength_of_evidence_that_this_kind_of_event_moves_a_race: ev.evidence.strength,
              evidence_source: ev.evidence.source,
              // null = not yet checked
              happened_before_todays_contests: true,
              is_scandal: ev.is_scandal,
              ...ev.is_scandal ? { scandal_truth: "not yet known \u2014 it may be true, a dirty trick, or bad reporting" } : {},
              ...ev.forced_exit ? { forced_withdrawal: ev.forced_exit } : {},
              effects: ev.targets.filter((t) => !t.exited).map((t) => ({
                name: t.name,
                is_player: t.is_player,
                polling_points: r1(t.polling),
                momentum: r1(t.momentum),
                ...t.cash ? { campaign_cash: t.cash } : {}
              }))
            };
          }
          if (eventsOn && lastResult2.eventFollowUps && lastResult2.eventFollowUps.length) {
            thisTurn.news_follow_ups = lastResult2.eventFollowUps.map((f) => ({
              story: f.cardName,
              about: f.target,
              what_the_race_learned: f.type === "confirmed" ? "the story was true" : f.type === "unravelled" ? "it was a dirty trick" : "it was bad reporting, now corrected",
              polling_points_returned: r1(f.returned.polling),
              ...f.whiff ? { blame_fell_on: f.whiff.name, blame_cost_polling_points: r1(f.whiff.polling) } : {}
            }));
          }
        }
        const suspended = game2.field.filter((c) => c.active === false);
        const fieldStatus = dropoutsOn ? {
          active_candidates: game2.field.length - suspended.length,
          suspended_campaigns: suspended.map((c) => ({ name: c.name, suspended_on: c.exit ? c.exit.date : null, delegates_kept: c.delegates }))
        } : null;
        return {
          game: {
            cycle: "2016 Republican presidential primary (simulation)",
            turn: game2.turnIndex,
            total_turns: game2.turns.length,
            phase: game2.phase,
            delegates_to_clinch: game2.clinch
          },
          player: player ? {
            name: player.name,
            last_name: lastName(player.name),
            delegates: player.delegates,
            rank: playerRank,
            momentum: Math.round(player.momentum * 100) / 100,
            delegates_needed_to_clinch: playerNeeds,
            mathematically_alive: playerNeeds !== null && playerNeeds <= delegatesRemaining,
            ...moneyOn ? {
              campaign_cash_remaining: player.cash,
              campaign_cash_at_start: player.funds
            } : {}
          } : null,
          leader: {
            name: leader.name,
            delegates: leader.delegates,
            delegates_needed_to_clinch: leaderNeeds,
            is_player: player ? leader.id === player.id : false
          },
          standings,
          ...fieldStatus ? { field: fieldStatus } : {},
          calendar: {
            delegates_remaining_in_all_future_contests: delegatesRemaining,
            leader_can_clinch: leaderNeeds <= delegatesRemaining,
            upcoming_contests: upcoming
          },
          this_turn_result: thisTurn,
          player_season_totals: {
            net_delegates_gained_from_own_moves: seasonNetDelta,
            contests_where_moves_measurably_mattered: contestsPushed,
            states_won_that_would_otherwise_have_been_lost: flipsWon
          },
          levers_available_to_player: {
            where_to_campaign: moneyOn ? `${CFG2.EFFORT_POOL} effort points per turn plus any bought from the war chest, allocated across the states voting that turn` : `${CFG2.EFFORT_POOL} effort points per turn, allocated across the states voting that turn`,
            what_to_emphasize: "one issue axis per turn, or none",
            ...moneyOn ? {
              war_chest: `the player may buy up to ${CFG2.MONEY_MAX_EXTRA_PER_TURN} extra effort points per turn at ${CFG2.MONEY_COST_PER_EFFORT} campaign cash each; cash is finite and never replenishes; this is the only money in the game`
            } : {}
          },
          vantage: vantageFor(game2)
        };
      }
      module.exports = { build, vantageFor };
    }
  });

  // src/broadcast/client.js
  var require_client = __commonJS({
    "src/broadcast/client.js"(exports, module) {
      var PROMPTS = require_prompts();
      var context = require_context();
      var STORAGE_KEY = "eg.claude_api_key";
      var API_ENDPOINT = "https://api.anthropic.com/v1/messages";
      var SONNET = "claude-sonnet-4-6";
      var OPUS = "claude-opus-5";
      var VOICES = {
        // 200 is safe ONLY because Sonnet 4.6 does no thinking here: all 200 tokens
        // are prose, which comfortably covers the announcer's "under 60 words" rule.
        // This is the tightest budget of the three. Move this voice to OPUS (or any
        // thinking-by-default model) and 200 truncates on the first call — raise it
        // to ~1200 in the same commit, or the announcer starts cutting off mid-call.
        announcer: {
          system: PROMPTS.ANNOUNCER,
          model: SONNET,
          max_tokens: 200,
          ask: "Call this turn's result."
        },
        // Sonnet, no thinking: 400 tokens of pure prose against 80-120 words.
        advisor: {
          system: PROMPTS.ADVISOR,
          model: SONNET,
          max_tokens: 400,
          ask: "Where do we stand, and what do we do this turn?"
        },
        // Opus 5 thinks by default, so this budget is shared. 400 truncated at ~130
        // words (2026-08-06) because thinking consumed most of it; 1500 leaves room
        // for adaptive thinking plus the full 80-120 words.
        commentator: {
          system: PROMPTS.COMMENTATOR,
          model: OPUS,
          max_tokens: 1500,
          ask: "What's your read on this race right now?"
        }
      };
      function getStoredKey() {
        try {
          return localStorage.getItem(STORAGE_KEY);
        } catch (e) {
          return null;
        }
      }
      function setStoredKey(key) {
        try {
          localStorage.setItem(STORAGE_KEY, key);
          return true;
        } catch (e) {
          return false;
        }
      }
      function clearStoredKey() {
        try {
          localStorage.removeItem(STORAGE_KEY);
          return true;
        } catch (e) {
          return false;
        }
      }
      function hasKey() {
        const k = getStoredKey();
        return typeof k === "string" && k.indexOf("sk-ant-") === 0;
      }
      async function speak(voice, game2, lastResult2) {
        const spec = VOICES[voice];
        if (!spec) throw new Error("Unknown voice: " + voice);
        const apiKey = getStoredKey();
        if (!apiKey || apiKey.indexOf("sk-ant-") !== 0) {
          const e = new Error("No API key set \u2014 add one to hear the broadcast.");
          e.errorType = "no_key";
          throw e;
        }
        const payload = context.build(game2, lastResult2);
        let response;
        try {
          response = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": apiKey,
              "anthropic-version": "2023-06-01",
              "anthropic-dangerous-direct-browser-access": "true"
            },
            body: JSON.stringify({
              model: spec.model,
              max_tokens: spec.max_tokens,
              system: spec.system,
              messages: [{
                role: "user",
                content: spec.ask + "\n\nGame state JSON (this is the whole world \u2014 nothing outside it is true):\n" + JSON.stringify(payload, null, 2)
              }]
            })
          });
        } catch (netErr) {
          const e = new Error("Network error reaching api.anthropic.com");
          e.errorType = "network_error";
          throw e;
        }
        if (!response.ok) {
          let body = {};
          try {
            body = await response.json();
          } catch (e2) {
          }
          const msg = body && body.error && body.error.message || "HTTP " + response.status;
          const e = new Error(msg);
          e.status = response.status;
          e.errorType = body && body.error && body.error.type || null;
          throw e;
        }
        const data = await response.json();
        const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
        if (!text) {
          const e = new Error("API returned no text");
          e.errorType = "empty_response";
          throw e;
        }
        const truncated = data.stop_reason === "max_tokens";
        const outputTokens = data.usage && typeof data.usage.output_tokens === "number" ? data.usage.output_tokens : null;
        if (truncated) {
          console.warn(
            "[broadcast] " + voice + " (" + spec.model + ") hit max_tokens \u2014 the text below is CUT OFF, not a complete call. output_tokens=" + (outputTokens === null ? "(not reported)" : outputTokens) + " of max_tokens=" + spec.max_tokens + "; visible text was " + text.split(/\s+/).length + " words. If output_tokens is near the cap but the text is short, thinking consumed the rest \u2014 raise max_tokens for this voice in VOICES (see the model/budget note there)."
          );
        }
        return {
          text,
          truncated,
          stopReason: data.stop_reason || null,
          outputTokens
        };
      }
      module.exports = { speak, getStoredKey, setStoredKey, clearStoredKey, hasKey, VOICES, SONNET, OPUS };
    }
  });

  // src/ui/broadcastPanel.js
  var require_broadcastPanel = __commonJS({
    "src/ui/broadcastPanel.js"(exports, module) {
      var { el } = require_dom();
      var client = require_client();
      var { tip } = require_tip();
      var cache = {};
      var keyPromptOpen = false;
      function turnKey(game2) {
        return game2.seed + ":" + game2.turnIndex;
      }
      function slot(game2, voice) {
        const k = turnKey(game2);
        cache[k] = cache[k] || {};
        cache[k][voice] = cache[k][voice] || { state: "idle", text: null, truncated: false };
        return cache[k][voice];
      }
      var LABELS = {
        announcer: { title: "PLAY-BY-PLAY", sub: "live call" },
        advisor: { title: "CAMPAIGN ADVISOR", sub: "your strategist \xB7 inside the room" },
        commentator: { title: "TV COMMENTATOR", sub: "outside analyst \xB7 not on your payroll" }
      };
      function render(game2, lastResult2, rerender) {
        const wrap = el("div", { class: "panel broadcast" });
        const t = tip("Three optional voices. PLAY-BY-PLAY calls each result on its own; the ADVISOR and the COMMENTATOR speak when you ask. All three read only the game's real numbers \u2014 they can't invent one. Off without an API key; with one, the calls are billed to that key's account.");
        wrap.appendChild(el("h3", { text: "THE BROADCAST" }, [t.btn]));
        wrap.appendChild(t.body);
        if (!client.hasKey()) {
          if (!keyPromptOpen) {
            wrap.appendChild(el("div", { class: "bc-nokey" }, [
              el("span", { text: "Broadcast voices are off \u2014 no API key set. " }),
              el("button", {
                class: "bc-btn small",
                text: "Add key",
                onClick: () => {
                  keyPromptOpen = true;
                  rerender();
                }
              })
            ]));
          } else {
            const input = el("input", { class: "bc-key-input", type: "password", placeholder: "sk-ant-..." });
            wrap.appendChild(el("div", { class: "bc-nokey" }, [
              input,
              el("button", {
                class: "bc-btn small",
                text: "Save",
                onClick: () => {
                  const v = (input.value || "").trim();
                  if (v.indexOf("sk-ant-") === 0) {
                    client.setStoredKey(v);
                    keyPromptOpen = false;
                    rerender();
                  } else {
                    input.value = "";
                    input.placeholder = "needs to start with sk-ant-";
                  }
                }
              }),
              el("button", {
                class: "bc-btn small ghost",
                text: "Cancel",
                onClick: () => {
                  keyPromptOpen = false;
                  rerender();
                }
              }),
              el("div", { class: "bc-note", text: "Stored in this browser only (localStorage). Local single-player use \u2014 not ship-safe for public release." })
            ]));
          }
          return wrap;
        }
        if (lastResult2) {
          const a = slot(game2, "announcer");
          if (a.state === "idle") {
            a.state = "loading";
            client.speak("announcer", game2, lastResult2).then((r) => {
              a.state = "done";
              a.text = r.text;
              a.truncated = r.truncated;
              rerender();
            }).catch((e) => {
              a.state = "error";
              a.text = e.message;
              a.truncated = false;
              rerender();
            });
          }
          wrap.appendChild(voiceBlock("announcer", a, null));
        }
        for (const voice of ["advisor", "commentator"]) {
          const s = slot(game2, voice);
          const ask = () => {
            s.state = "loading";
            s.truncated = false;
            rerender();
            client.speak(voice, game2, lastResult2).then((r) => {
              s.state = "done";
              s.text = r.text;
              s.truncated = r.truncated;
              rerender();
            }).catch((e) => {
              s.state = "error";
              s.text = e.message;
              s.truncated = false;
              rerender();
            });
          };
          wrap.appendChild(voiceBlock(voice, s, ask));
        }
        return wrap;
      }
      function voiceBlock(voice, s, ask) {
        const L = LABELS[voice];
        const box = el("div", { class: "bc-voice bc-" + voice });
        const head = el("div", { class: "bc-head" }, [
          el("span", { class: "bc-title", text: L.title }),
          el("span", { class: "bc-sub", text: L.sub })
        ]);
        box.appendChild(head);
        if (s.state === "loading") {
          box.appendChild(el("div", { class: "bc-body loading", text: "\u2026" }));
        } else if (s.state === "done") {
          box.appendChild(el("div", { class: "bc-body" + (s.truncated ? " truncated" : ""), text: s.text }));
          if (s.truncated) {
            box.appendChild(el("div", {
              class: "bc-cutoff",
              text: "CUT OFF \u2014 hit the length limit mid-sentence. This is not the whole call."
            }));
          }
          if (ask) box.appendChild(el("button", { class: "bc-btn small ghost", text: "ask again", onClick: ask }));
        } else if (s.state === "error") {
          box.appendChild(el("div", { class: "bc-body error", text: "(" + s.text + ")" }));
          if (ask) box.appendChild(el("button", { class: "bc-btn small ghost", text: "retry", onClick: ask }));
        } else if (ask) {
          box.appendChild(el("button", {
            class: "bc-btn",
            text: voice === "advisor" ? "Ask your strategist" : "Get the outside read",
            onClick: ask
          }));
        }
        return box;
      }
      module.exports = { render };
    }
  });

  // src/ui/endScreen.js
  var require_endScreen = __commonJS({
    "src/ui/endScreen.js"(exports, module) {
      var { el } = require_dom();
      function render(game2, onRestart) {
        const wrap = el("div", { class: "panel end" });
        const nom = game2.nominee;
        const clinched = nom.delegates >= game2.clinch;
        const youWon = nom.id === game2.playerId;
        wrap.appendChild(el("h2", { text: "\u{1F3DB}  NOMINATION DECIDED" }));
        wrap.appendChild(el("div", {
          class: "nominee",
          text: `${nom.name} is the 2016 Republican nominee \u2014 ${nom.delegates} delegates ${clinched ? "(clinched the majority)" : "(delegate leader at the end of the calendar)"}.`
        }));
        wrap.appendChild(el("div", {
          class: "verdict " + (youWon ? "won" : "lost"),
          text: youWon ? "You won the nomination." : "Your candidate fell short \u2014 run it back."
        }));
        wrap.appendChild(el("button", { class: "run-btn", text: "PLAY AGAIN", onClick: onRestart }));
        return wrap;
      }
      module.exports = { render };
    }
  });

  // src/main.js
  var { newGame } = require_gameState();
  var { resolveTurn, evaluateEnd } = require_turnLoop();
  var CFG = require_config_play();
  var PROFILES = require_profiles();
  var { clear } = require_dom();
  var candidateSelect = require_candidateSelect();
  var quickStart = require_quickStart();
  var sound = require_sound();
  var hud = require_hud();
  var turnPanel = require_turnPanel();
  var resultsPanel = require_resultsPanel();
  var broadcastPanel = require_broadcastPanel();
  var endScreen = require_endScreen();
  var DEFAULT_PLAYER = "R16-2";
  function readLockedSeed() {
    const m = /[?&]seed=(\d+)/.exec(location.search || "");
    return m ? parseInt(m[1], 10) >>> 0 : null;
  }
  var SEED_LOCK = readLockedSeed();
  function readProfile() {
    const m = /[?&]profile=([\w-]+)/.exec(location.search || "");
    if (!m) return { name: PROFILES.PLAY_PROFILE, forced: false };
    if (PROFILES.isProfile(m[1])) return { name: m[1], forced: true };
    console.warn(`[profile] unknown rules profile "${m[1]}" \u2014 using ${PROFILES.PLAY_PROFILE}`);
    return { name: PROFILES.PLAY_PROFILE, forced: false };
  }
  var PROFILE = readProfile();
  var game = null;
  var lastResult = null;
  function root() {
    return document.getElementById("app");
  }
  function start(playerId) {
    game = newGame(playerId, SEED_LOCK, PROFILE.name);
    lastResult = null;
    window.EGV1 = { game, CFG, seedLock: SEED_LOCK, profile: PROFILE.name };
    renderPlay();
  }
  function showSeedBadge() {
    if (SEED_LOCK === null && !PROFILE.forced) return;
    const bar = document.querySelector(".topbar");
    if (bar && !document.getElementById("seed-badge")) {
      const badge = document.createElement("span");
      badge.id = "seed-badge";
      badge.className = "seed-badge";
      const parts = ["DEV"];
      if (SEED_LOCK !== null) parts.push(`seed locked: ${SEED_LOCK}`);
      if (PROFILE.forced) parts.push(`profile: ${PROFILE.name}`);
      badge.textContent = parts.join(" \xB7 ");
      bar.appendChild(badge);
    }
  }
  function onResolve(moves) {
    lastResult = resolveTurn(game, moves);
    evaluateEnd(game);
    sound.drumroll(() => {
      sound.turnSounds(game, lastResult);
      if (game.phase === "concluded") renderEnd();
      else renderPlay();
    });
  }
  function renderSelect() {
    const r = root();
    clear(r);
    r.appendChild(candidateSelect.render(start, DEFAULT_PLAYER));
  }
  function renderPlay() {
    const r = root();
    clear(r);
    r.appendChild(hud.render(game));
    if (lastResult) r.appendChild(resultsPanel.render(lastResult, game));
    r.appendChild(broadcastPanel.render(game, lastResult, renderPlay));
    r.appendChild(turnPanel.render(game, onResolve));
  }
  function renderEnd() {
    const r = root();
    clear(r);
    r.appendChild(hud.render(game));
    if (lastResult) r.appendChild(resultsPanel.render(lastResult, game));
    r.appendChild(broadcastPanel.render(game, lastResult, renderEnd));
    r.appendChild(endScreen.render(game, renderSelect));
  }
  function boot() {
    showSeedBadge();
    quickStart.install({ money: PROFILES.getProfile(PROFILE.name).money });
    sound.install();
    renderSelect();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
