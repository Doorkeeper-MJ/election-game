/* ============================================================
   dropouts.js — exits and redistribution (v2 step 2, spec §2.2,
   as RULED by MJ 2026-11-01).

   Runs once per turn, at the top, BEFORE the war chest and before any
   contest, and only under a profile with dropouts: true. Under
   frozen-2016 it returns [] and touches nothing, so Gate A and every
   pre-v2 sweep are byte-identical.

   THE TRIGGER — any one fires:
     1. Sustained non-viability: more consecutive contests below the
        engine's 15% gate (i.e. absent from the awards list) than the
        candidate's allowance — DROPOUT_NONVIABLE_CONTESTS plus a cash-
        funded extra (money buys TIME, never voters; streakAllowance()).
        The streak is kept per candidate by noteContest(), called by
        turnLoop after every REAL contest.
     2. Funds exhausted: cash <= 0 on a candidate who started with money.
        Written here, DORMANT until step 4 — opponents do not spend cash
        yet, and the player is exempt (below), so nothing can trip it.
     3. NEVER the delegate leader, ever.
   And one step-2 decision, flagged for MJ: NEVER THE PLAYER. The game
   needs its player; a non-viable player keeps campaigning. Persistence
   (spec §2.2, ±2 contests by profile) arrives with step 4's profiles.

   REDISTRIBUTION — MJ's three-part rule, replacing the spec's single
   proximity rule:
     (a) ENDORSEMENT. The departing candidate endorses the nearest
         surviving rival on the issues (salience-weighted distance over
         the six axes; step 4's profiles may overrule WHO). ENDORSE_SHARE
         of his polling follows the endorsement. The player can be the
         endorsee — that is a real payoff for owning a lane.
     (b) THE REMAINDER splits across ALL survivors (endorsee included) by
         polling × proximity × momentum: proximity = exp(−d/PROX_SCALE)
         is the brake on a pure rich-get-richer split; momentum factor =
         1 + clamp(mo, ±MOMENTUM_CAP)/MOM_PULL rewards the hot campaign.
     (c) MONEY OUT. Voters do not follow a war chest; step 1 already
         converts cash into reach, so counting it here would be twice.
   CONSERVATION: every point that leaves lands somewhere — the flows sum
   to the departing polling exactly (the last survivor absorbs the
   rounding residue). Gate D check 4 asserts the field total is constant.

   The exiting candidate stays in game.field (same object, same index —
   the field is never reordered) with active:false, keeps the delegates
   he won, and his momentum freezes. The engine is handed the LIVE
   subset (turnLoop.liveField) from then on.
   ============================================================ */

const CFG = require("../config-play.js");

function enabled(game) {
    return !!(game && game.profile && game.profile.dropouts);
}

function isActive(c) { return c.active !== false; }

function liveField(field) { return field.filter(isActive); }

// Unique delegate leader among the live field, or null (ties and an
// all-zero field have no leader to protect).
function leaderOf(live) {
    let best = null, tie = false;
    for (const c of live) {
        if (!best || c.delegates > best.delegates) { best = c; tie = false; }
        else if (c.delegates === best.delegates) tie = true;
    }
    return best && best.delegates > 0 && !tie ? best : null;
}

// Salience-weighted mean absolute position gap between two candidates.
// 0 = identical platforms. Missing calib → neutral 0.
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
    return Math.exp(-issueDistance(a, b, cycle) / CFG.REDIST_PROX_SCALE);
}

function momentumFactor(c) {
    const cap = CFG.MOMENTUM_CAP;
    const mo = Math.max(-cap, Math.min(cap, c.momentum || 0));
    return 1 + mo / CFG.REDIST_MOM_PULL;
}

// Nearest surviving rival on the issues; ties go to field order (deterministic).
function pickEndorsee(leaver, survivors, cycle) {
    let best = null, bestD = Infinity;
    for (const s of survivors) {
        const d = issueDistance(leaver, s, cycle);
        if (d < bestD) { bestD = d; best = s; }
    }
    return best;
}

// Move the leaver's polling to the survivors per the three-part rule.
// Mutates survivors' polling and the leaver (polling → 0). Returns the
// exit record. Pure arithmetic; no dice.
function redistribute(leaver, survivors, cycle) {
    const total = leaver.polling;
    const endorsee = survivors.length ? pickEndorsee(leaver, survivors, cycle) : null;
    const flows = new Map();
    const add = (c, amt) => flows.set(c, (flows.get(c) || 0) + amt);

    let remainder = total;
    if (endorsee) {
        const share = total * CFG.ENDORSE_SHARE;
        add(endorsee, share);
        remainder -= share;
    }
    // (b) remainder by polling × proximity × momentum
    const weights = survivors.map(s => Math.max(0, s.polling) * proximity(leaver, s, cycle) * momentumFactor(s));
    let wsum = weights.reduce((a, b) => a + b, 0);
    if (wsum <= 0) { weights.fill(1); wsum = weights.length; }   // degenerate: all survivors at 0 polling → even
    for (let i = 0; i < survivors.length; i++) add(survivors[i], remainder * weights[i] / wsum);

    // apply, conserving exactly: the last survivor absorbs the float residue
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
        flows: list.map(([c]) => ({ name: c.name, id: c.id, amount: Math.round(flows.get(c) * 100) / 100 }))
            .sort((x, y) => y.amount - x.amount)
    };
}

// Called by turnLoop after every REAL contest (never the counterfactual):
// keeps the per-candidate non-viability streak. A candidate in the awards
// list cleared the gate this contest.
function noteContest(live, awards) {
    const viable = new Set(awards.map(a => a.name));
    for (const c of live) {
        if (viable.has(c.name)) c.nonViableStreak = 0;
        else c.nonViableStreak = (c.nonViableStreak || 0) + 1;
    }
}

// How many consecutive non-viable contests THIS candidate will sit through
// before quitting: the base plus a cash-funded allowance (money buys time;
// see config-play.js). Step 4's profiles add persistence-by-character here.
function streakAllowance(c) {
    const extra = Math.min(CFG.DROPOUT_PERSIST_MAX_EXTRA,
        Math.floor(Math.max(0, c.cash || 0) / CFG.DROPOUT_PERSIST_CASH_PER_CONTEST));
    return CFG.DROPOUT_NONVIABLE_CONTESTS + extra;
}

function reasonFor(c) {
    if ((c.nonViableStreak || 0) >= streakAllowance(c)) return "viability";
    if (c.funds > 0 && c.cash <= 0) return "funds";
    return null;
}

// The step: decide who leaves this turn, then redistribute each to the
// survivors (survivors exclude everyone leaving this same turn, so an
// exit endorsement can never point at another exit). Returns the list of
// exit records (empty when nothing happens or the profile is frozen).
function apply(game) {
    if (!enabled(game)) return [];
    const live = liveField(game.field);
    const leader = leaderOf(live);
    let leaving = live.filter(c =>
        c.id !== game.playerId &&
        (!leader || c !== leader) &&
        reasonFor(c) !== null);
    // never below the minimum field — keep the strongest polling if trimming
    const room = live.length - CFG.DROPOUT_MIN_FIELD;
    if (leaving.length > room) {
        leaving = leaving.slice().sort((a, b) => a.polling - b.polling).slice(0, Math.max(0, room));
    }
    if (leaving.length === 0) return [];

    const leavingSet = new Set(leaving);
    const survivors = live.filter(c => !leavingSet.has(c));
    const turn = game.turns[game.turnIndex];
    const exits = [];
    for (const c of leaving) {                       // field order — deterministic
        const reason = reasonFor(c);
        const r = redistribute(c, survivors, game.cycle);
        c.active = false;
        c.exit = { turnIndex: game.turnIndex, date: turn ? turn.date : null, reason: reason };
        exits.push({
            name: c.name, id: c.id, reason: reason,
            turnIndex: game.turnIndex, date: c.exit.date,
            delegatesKept: c.delegates,
            polling: Math.round(c.pollingAtExit * 100) / 100,
            endorsed: r.endorsed, endorsedId: r.endorsedId,
            flows: r.flows
        });
    }
    game.exits = (game.exits || []).concat(exits);
    return exits;
}

// A forced exit (step 3 — card 30, the health withdrawal). Same exit, same
// three-part redistribution, same record; the caller has already chosen who
// (never the player, never the leader) and checked the minimum field.
// Returns the exit record, or null when it cannot happen.
function forceExit(game, leaver, reason) {
    if (!enabled(game) || !leaver || leaver.active === false) return null;
    if (leaver.id === game.playerId) return null;                       // the player never exits — whatever the cause
    const live = liveField(game.field);
    if (live.length - 1 < CFG.DROPOUT_MIN_FIELD) return null;
    const survivors = live.filter(c => c !== leaver);
    const turn = game.turns[game.turnIndex];
    const r = redistribute(leaver, survivors, game.cycle);
    leaver.active = false;
    leaver.exit = { turnIndex: game.turnIndex, date: turn ? turn.date : null, reason: reason };
    const x = {
        name: leaver.name, id: leaver.id, reason: reason,
        turnIndex: game.turnIndex, date: leaver.exit.date,
        delegatesKept: leaver.delegates,
        polling: Math.round(leaver.pollingAtExit * 100) / 100,
        endorsed: r.endorsed, endorsedId: r.endorsedId,
        flows: r.flows
    };
    game.exits = (game.exits || []).concat([x]);
    return x;
}

module.exports = { enabled, apply, forceExit, noteContest, liveField, isActive, leaderOf, issueDistance, proximity, redistribute, pickEndorsee, streakAllowance };
