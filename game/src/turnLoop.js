/* ============================================================
   turnLoop.js — paces the FROZEN engine one turn (one date) at a time.

   resolveTurn replays exactly what runPrimary does per contest —
   awardDelegates(...) then processContestMomentum(...) — in calendar
   order, with no extra rng draws. The only addition is a bounded,
   transient polling bump on the player's candidate for states they
   campaigned in (reverted immediately after the contest). With no
   moves it is a literal no-op, so a no-move playthrough reproduces
   runPrimary digit-for-digit.

   End-condition policy (clinch / calendar-exhausted) lives in
   evaluateEnd, kept SEPARATE from resolution so the gate can resolve
   the full calendar exactly as runPrimary does.

   v2 step 0: contests draw from game.dice.contest (the v1 generator
   under its new name). game.profile says which cluster subsystems are
   live. The cluster hooks land here, step by step, each gated on its flag:
     step 1  profile.money          war chest: bought effort (LIVE below)
     step 2  profile.dropouts       exits + redistribution (before contests)
     step 2  profile.momentumBrake  leader floor + band (after momentum)
     step 3  profile.events         the event draw — game.dice.event(turnIndex)
     step 4  profile.opponentMoves  opponent allocation — game.dice.opponent(turnIndex)

   v2 step 1 (money): once per turn, BEFORE any contest, moneyLever.apply
   converts moves.spend into extra effort points and deducts cash. The
   bought points widen the pool the campaign lever draws from; nothing
   else changes. Under frozen-2016 the receipt is zero and cash never
   moves, so every pre-v2 gate and sweep is byte-identical.

   v2 step 2 (dropouts + momentum brake), both profile-gated:
     - dropouts.apply runs FIRST each turn (before money, before any
       contest): candidates past the non-viability streak suspend, their
       polling redistributes (endorsement share + weighted remainder), and
       the exits ride on result.exits. From then on the engine is handed
       the LIVE field (active candidates, same objects, same order) — a
       suspended campaign keeps its delegates and freezes its momentum.
     - momentumBrake.award wraps awardDelegates for BOTH the real contest
       and the counterfactual (the floor is a world rule, never a player
       move, so the gold line never credits it), and clampBand runs after
       every processContestMomentum.
     - dropouts.noteContest keeps the streaks from the REAL run only.
   Under frozen-2016: liveField === the whole field, award() is a straight
   awardDelegates call, no clamp, no exits — byte-identical to v1.

   v2 step 3 (events), profile-gated: events.apply runs right after the
   dropouts, from the per-turn event dice. Its effects are PERSISTENT on
   the live field and land before the legibility snapshot, so the real
   run and the counterfactual see the same news. result.event /
   result.eventFollowUps carry it; a forced exit joins result.exits; a
   TRUE black-swan scandal on the leader switches his floor off for the
   turn (both runs). Under frozen-2016: event null, nothing drawn.
   ============================================================ */

const { processContestMomentum } = require("../../model/engine.js");
const campaignLever = require("./levers/campaignLever.js");
const emphasisLever = require("./levers/emphasisLever.js");
const moneyLever = require("./levers/moneyLever.js");
const dropouts = require("./cluster/dropouts.js");
const brake = require("./cluster/momentumBrake.js");
const events = require("./events/events.js");
const RNG = require("./rng.js");

/* Legibility effect (Slice 2): authoritative − counterfactual, per candidate.
   Union of the two award lists by name; candidates present in one and not the
   other count as 0 there. Also names both winners so the UI can flag a flip. */
function computeEffect(realAwards, cfAwards) {
    const real = {};
    for (const a of realAwards) real[a.name] = a.delegates;
    const cf = {};
    for (const a of cfAwards) cf[a.name] = a.delegates;
    const names = Object.keys({ ...real, ...cf });
    const deltas = names.map(n => ({
        name: n,
        real: real[n] || 0,
        cf: cf[n] || 0,
        delta: (real[n] || 0) - (cf[n] || 0)
    }));
    const winnerOf = list => list.reduce((b, a) => (a.delegates > (b ? b.delegates : -1) ? a : b), null);
    const rw = winnerOf(realAwards);
    const cw = winnerOf(cfAwards);
    return {
        deltas: deltas,
        realWinner: rw ? rw.name : null,
        cfWinner: cw ? cw.name : null,
        flipped: !!(rw && cw && rw.name !== cw.name)
    };
}

function leaderOf(field) {
    return field.reduce((best, c) => (c.delegates > best.delegates ? c : best), field[0]);
}

// Resolve the current turn's contests through the frozen engine.
// moves = { effort: { [stateName]: points }, emphasis: axisIndex|null, spend: extraPoints } | null
function resolveTurn(game, moves) {
    const turn = game.turns[game.turnIndex];
    const player = game.field.find(c => c.id === game.playerId);
    const dice = game.dice.contest;   // the ONE contest stream (see gameState.newGame)

    // STEP 2 — campaign suspensions, decided on the record so far, BEFORE
    // anything else this turn. [] unless game.profile.dropouts.
    const exits = dropouts.apply(game);

    // STEP 3 — the news. One draw from game.dice.event(turnIndex), BEFORE the war
    // chest and every contest, so the legibility snapshot below already holds it
    // and the counterfactual sees the same world. Nothing unless game.profile.events.
    // A health withdrawal (card 30) joins today's exits.
    const news = events.apply(game);
    for (const x of news.exits) exits.push(x);
    const floorOff = events.floorOff(game);   // null, or the leader whose floor a TRUE black-swan scandal broke today

    // STEP 1 — war chest. Zero receipt unless game.profile.money. Cash is
    // deducted here, once, before any contest; the engine never reads cash.
    const receipt = moneyLever.apply(game, player, moves);
    const allocated = campaignLever.totalAllocated(moves);
    if (allocated > receipt.pool) {
        throw new Error(`resolveTurn: ${allocated} effort allocated but the pool this turn is ${receipt.pool} ` +
            `(base ${receipt.pool - receipt.bought} + bought ${receipt.bought})`);
    }

    // What the player actually DID this turn (additive; the readout needs it
    // to distinguish "no moves" from "moves that measured zero"). Effort
    // entries are kept only where points were actually spent.
    const effortSpent = {};
    if (moves && moves.effort) {
        for (const s of Object.keys(moves.effort)) {
            if (moves.effort[s] > 0) effortSpent[s] = moves.effort[s];
        }
    }
    const emphasisChosen = moves != null && moves.emphasis != null ? moves.emphasis : null;
    const result = {
        date: turn.date,
        profile: game.profile.name,
        contests: [],
        exits: exits,                    // step 2 — who suspended before today's voting, and where their voters went
        event: news.event,               // step 3 — the card that fired before today's voting (null on a quiet day)
        eventFollowUps: news.followUps,  // step 3 — scandals whose truth came out today
        playerMoves: {
            effort: effortSpent,
            emphasis: emphasisChosen,
            bought: receipt.bought,      // extra effort points bought this turn (0 under frozen-2016)
            spent: receipt.spent,        // cash it cost
            pool: receipt.pool,          // base + bought
            cashAfter: receipt.cashAfter,
            cashFromNews: news.event     // step 3 — cash an event handed the player today (a mega-donor), before any spending; else 0
                ? news.event.targets.filter(t => t.is_player).reduce((s, t) => s + (t.cash || 0), 0) : 0,
            any: Object.keys(effortSpent).length > 0 || emphasisChosen !== null
        }
    };

    // INVARIANT (resolution order): contests resolve in calendar2016 array-index
    // order. turn.contests preserves that order, and turns are consecutive slices
    // of the calendar, so iterating turns then turn.contests == iterating the raw
    // calendar. Date-grouping is DISPLAY ONLY and must never reorder resolution.
    // INVARIANT (dice): the SAME game.dice.contest instance (created once in
    // newGame) is passed to every awardDelegates call here — never re-seeded per
    // turn/contest, and never touched by the event/opponent streams.
    // The field the engine sees: every active candidate, same objects, same
    // order. Under frozen-2016 nobody is ever inactive, so this IS the field.
    const live = dropouts.liveField(game.field);

    for (const contest of turn.contests) {
        // LEGIBILITY COUNTERFACTUAL (Slice 2) — snapshot BEFORE any player
        // transient: the dice position (getState is a read; zero draws) and a
        // shallow clone of the pre-effort live field. Both are for the
        // counterfactual run only; the real game never touches them.
        const rngState = dice.getState();
        const preField = live.map(c => ({ ...c }));

        // Bounded transient polling bump for the player in this state only.
        const bump = campaignLever.bumpForState(moves, contest.state);
        if (bump !== 0 && player) player.polling += bump;

        // Bounded transient emphasis (Slice 2) — turn-wide messaging, applied
        // around every contest this turn. Swaps player.calib for an adjusted
        // copy; undo restores the original reference (shared calib never mutated).
        const undoEmphasis = emphasisLever.applyEmphasis(
            player, game.cycle, moves ? moves.emphasis : null);

        // The frozen engine, through the brake (a plain awardDelegates call
        // under frozen-2016; the leader floor under momentumBrake).
        const real = brake.award(contest.delegates, live, game.cycle, dice, game.profile, floorOff);
        const awards = real.awards;
        processContestMomentum(live, awards);
        brake.clampBand(live, game.profile);

        if (undoEmphasis) undoEmphasis();
        if (bump !== 0 && player) player.polling -= bump; // revert — engine state untouched beyond delegates/momentum

        // Counterfactual: the SAME frozen engine, a SEPARATE generator restored
        // to the same dice position (identical draws), the clean pre-effort
        // clone, and NO player transients ("player did nothing this contest").
        // Same brake, same leader floor — the world is held constant and only
        // the player's moves vary. Runs AFTER the transient revert so shared-
        // by-reference sub-objects (e.g. calib) are clean. Mutates only the
        // discarded clone.
        const cfRng = RNG.makeRng(0);
        cfRng.setState(rngState);
        const cfAwards = brake.award(contest.delegates, preField, game.cycle, cfRng, game.profile, floorOff).awards;

        // Streaks from the REAL run only (feeds next turn's dropout check).
        dropouts.noteContest(live, awards);

        result.contests.push({
            state: contest.state,
            delegates: contest.delegates,
            awards: awards,
            effect: computeEffect(awards, cfAwards),
            leaderFloor: real.floor,         // null, or { name, lift, tries, held } — a cause that was not the player
            floorOff: real.floorOff || null  // step 3 — the leader whose floor was off here (true black-swan scandal), or null
        });
    }

    game.history.push(result);
    game.turnIndex++;
    return result;
}

// End-condition policy (NOT part of resolution). Sets phase + nominee.
function evaluateEnd(game) {
    const leader = leaderOf(game.field);
    if (leader.delegates >= game.clinch) {
        game.phase = "concluded";
        game.nominee = leader;
    } else if (game.turnIndex >= game.turns.length) {
        game.phase = "concluded";
        game.nominee = leader;
    }
    return game.phase;
}

module.exports = { resolveTurn, evaluateEnd, leaderOf };
