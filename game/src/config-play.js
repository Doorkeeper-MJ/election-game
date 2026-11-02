/* ============================================================
   config-play.js — PLAY-LAYER knobs ONLY.

   These govern how player CHOICES translate into the inputs the
   frozen engine already reads (the player's own polling/momentum).
   They are deliberately SEPARATE from model/config.js, which holds
   the validated engine knobs and is frozen. NOTHING here may ever
   be moved into model/config.js, and nothing there is duplicated
   here. Magnitudes are intentionally BOUNDED: v1 is a what-if
   AROUND the validated baseline, not an override of it.
   ============================================================ */

module.exports = {
    // "Where to campaign" lever.
    EFFORT_POOL: 3,            // effort points the player allocates per turn
    POLL_BUMP_PER_EFFORT: 4,   // transient polling added per effort point in a targeted state
    MAX_POLL_BUMP: 12,         // hard cap on the per-state bump (bounded what-if)

    // "What to emphasize" lever (Slice 2). One issue axis per turn, or none.
    EMPHASIS_STRONG_THRESHOLD: 2, // |position − mood| <= this ⇒ the axis is a strength ("lean in")
    EMPHASIS_AUTH_BUMP: 2,        // lean-in: transient authenticity bump (capped at 10)
    EMPHASIS_SHIFT: 2,            // shore-up: transient position shift toward mood (never past it)

    // "War chest" lever (v2 step 1, spec §2.5; live only under a profile with money: true).
    // Money buys EFFORT, never polling: bought points join the same pool the campaign
    // lever spends, so the per-state cap above still binds. Starting values; both are
    // sweep outputs per the spec (§8), re-tuned by sweep-money.js, never by feel.
    MONEY_COST_PER_EFFORT: 2,     // cash per extra effort point (data: Jeb 100, Trump 50, Cruz 25 ... Huckabee 4)
    MONEY_MAX_EXTRA_PER_TURN: 4,  // council guard 1 — per-turn spend ceiling (extra points, not cash)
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
    DROPOUT_MIN_FIELD: 2,          // never shrink the live field below this

    // Redistribution — MJ's three-part rule. (a) the departing candidate endorses the nearest
    // surviving rival on the issues and this share of his polling follows the endorsement;
    // (b) the remainder splits by polling × proximity × momentum; (c) money plays no part.
    ENDORSE_SHARE: 0.35,
    REDIST_PROX_SCALE: 2.0,        // proximity weight = exp(−distance / scale); distance = salience-weighted mean |Δposition|
    REDIST_MOM_PULL: 120,          // momentum factor = 1 + clamp(momentum, ±MOMENTUM_CAP) / this  (→ 0.5 … 1.5 at ±60)

    // Momentum brake. (1) the delegate leader is always viable in a contest he is in — enforced by a
    // transient momentum lift, in LEADER_FLOOR_STEP notches, with the dice rewound each try (engine
    // untouched; same snapshot/restore the counterfactual uses). MJ 2026-11-01: never zero from
    // momentum alone; only an EVENT may do it (step 3 adds that override). (2) cumulative momentum is
    // clamped to ±MOMENTUM_CAP after every contest.
    MOMENTUM_CAP: 90,
    LEADER_FLOOR_STEP: 5,
    LEADER_FLOOR_MAX_TRIES: 100
    // Set by sweep-cluster.js 2026-11-01 (100-seed grid, 200-seed acceptance). Cruz win% rows are
    // hands-off / effort / effort+emphasis / +money, Trump hands-off in brackets; frozen baselines
    // on the same 200 seeds: 18 / 36 / 41 / 41 [82].
    //   M_CAP  60 → 16 / 32 / 47 / 47 [84]  — the band clipped the challenger's upside (effort-only fell 14 pts)
    //   M_CAP  90 → 21 / 48 / 51 / 54 [79]  ← chosen: every lever at or above the v1 band, favorite still favored
    //   M_CAP 120 → 20 / 48 / 55 / 52 [80]     no further gain; 200 → 25 / 47 / 51 / 59 [74] erodes Trump
    //   at M_CAP 90: PROX 1 → [71] (too polarized toward the non-Trump pole) · PROX 4 → [81] (≈ PROX 2) ·
    //   ENDORSE 0.2 → [76] · ENDORSE 0.5 → [76]; PROX 2 / ENDORSE 0.35 is the mid-grid point.
    //   200-seed acceptance at the chosen knobs: 23.5 / 46 / 51 / 56 [76.5] · Jeb max-money 0 ·
    //   leader zeroed 0 of 11,200 contests · 5.08 exits/season · field collapses Feb 20 → Mar 5.
    // Persistence: with a FLAT N (4) every minor quit on turn 5 together (the cliff); DROP_N 2 + cash
    // allowance staggers it Huckabee (t3) → Kasich/Christie/Paul (t4) → Rubio (t5) → Bush (t6).
};
