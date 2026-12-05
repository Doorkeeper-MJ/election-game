/* ============================================================
   momentumBrake.js — the two brake rules (v2 step 2, spec §2.3, as
   RULED by MJ 2026-11-01: "never zero" from momentum alone).

   THE BUG (FUTURE_FEATURES.md, Aug 7 seed #3): MOM_UPSET_GAIN 72 and
   MOM_LEADER_BLEED 50 against a steady state of −0.33 let the leader's
   composite score go negative, get floored to 0.1, miss the 15% gate,
   and hand the challenger every delegate in a state he leads the race
   by ~200 — Cruz 150 of 150 across four states on 2016-03-08, seed
   20160201. The two constants live in frozen model/config.js and are
   NOT retuned (one-line change, wide blast radius). Both rules below
   live in the cluster layer and run only under momentumBrake: true.

   RULE 1 — LEADER VIABILITY FLOOR. The delegate leader is always viable
   in a contest he is in. Enforced the way the player's levers work: as
   a TRANSIENT INPUT ADJUSTMENT, engine untouched. award() snapshots the
   dice and the live field's delegates, runs the frozen awardDelegates,
   and if the leader is absent from the awards it rewinds both, lifts
   his momentum one LEADER_FLOOR_STEP notch (transient), and re-runs —
   the SAME dice draws every try — until he clears the gate. The lift
   is reverted before processContestMomentum, so his real momentum
   keeps its own dynamics (and the band below bounds them). He scrapes
   in; he is never handed a bonus. The lift is reported on the result so
   the readout can name it as a cause that was not the player.
   Applied identically in the legibility counterfactual (turnLoop calls
   award() for both runs), so the shadow run sees the same world and
   the gold line never credits the floor to the player's moves.
   MJ's exception — an EVENT may still zero the leader — landed with
   step 3: award() takes the name of the candidate whose floor is OFF
   this turn (events.floorOff: a TRUE, black-swan-tier scandal on the
   delegate leader, and nothing else). Passed identically to the
   counterfactual.

   RULE 2 — MOMENTUM BAND. After every contest (momentum compounds
   within a turn) cumulative momentum is clamped to ±MOMENTUM_CAP for
   every live candidate. Upsets stay dramatic; the runaway stops.
   ============================================================ */

const { awardDelegates } = require("../../../model/engine.js");
const CFG = require("../config-play.js");
const { leaderOf } = require("./dropouts.js");

function enabled(profile) {
    return !!(profile && profile.momentumBrake);
}

// One contest through the frozen engine, with the leader floor when the
// profile says so. `live` is the field the engine sees (real or clone);
// `rng` is the stream to draw from (real contest dice, or the
// counterfactual's restored copy). Returns { awards, floor } where floor
// is null or { name, lift, tries }.
function award(totalDel, live, cycle, rng, profile, floorOffName) {
    if (!enabled(profile)) return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null };

    const leader = leaderOf(live);
    if (!leader) return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null };
    // STEP 3 — MJ's one exception: a TRUE black-swan scandal on the leader this turn
    // (events.floorOff) switches his floor off. He may still clear the gate on his own.
    if (floorOffName && floorOffName === leader.name) {
        return { awards: awardDelegates(totalDel, live, cycle, rng), floor: null, floorOff: leader.name };
    }

    const diceState = rng.getState();
    const delsBefore = live.map(c => c.delegates);
    const moBefore = leader.momentum;
    let lift = 0, tries = 0;
    let awards = awardDelegates(totalDel, live, cycle, rng);
    while (!awards.some(a => a.name === leader.name) && tries < CFG.LEADER_FLOOR_MAX_TRIES) {
        tries++;
        // rewind: same dice, same delegates, one more notch of transient momentum
        rng.setState(diceState);
        live.forEach((c, i) => { c.delegates = delsBefore[i]; });
        lift += CFG.LEADER_FLOOR_STEP;
        leader.momentum = moBefore + lift;
        awards = awardDelegates(totalDel, live, cycle, rng);
    }
    leader.momentum = moBefore;                      // transient — the real momentum is untouched
    const held = awards.some(a => a.name === leader.name);
    return {
        awards: awards,
        floor: lift > 0 || !held ? { name: leader.name, lift: lift, tries: tries, held: held } : null
    };
}

// Rule 2. Call after processContestMomentum, every contest.
function clampBand(live, profile) {
    if (!enabled(profile)) return;
    const cap = CFG.MOMENTUM_CAP;
    for (const c of live) {
        if (c.momentum > cap) c.momentum = cap;
        else if (c.momentum < -cap) c.momentum = -cap;
    }
}

module.exports = { enabled, award, clampBand };
