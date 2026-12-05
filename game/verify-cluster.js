/* ============================================================
   verify-cluster.js — GATE D: the cluster's own acceptance gate
   (v2 step 0 — spec "04 SPEC — The Cluster" §1.3).

   Five assertions. Each prints PASS / FAIL, or PASS (vacuous) where the
   subsystem it guards has not been built yet — the assertion is written
   and running, it just has nothing to bite on until its step lands.
   A vacuous pass is printed as such so it can never be mistaken for a
   live one. Any FAIL exits 1.

   1  PROFILE ISOLATION — a frozen-2016 game (and a game with NO profile
      argument, which must default to frozen-2016) reproduces Gate A's
      numbers digit-for-digit with the cluster code present. At the
      default seed the expected numbers are hard-coded (Trump 1327 /
      Cruz 978 / Carson 150 / Rubio 16) so a drift in runPrimary itself
      would also be caught.
      + STEP-2 LIVE (replaces the step-0 INERTNESS sub-check, retired
      2026-11-01 as planned) — a v2-2016 no-move season DIFFERS from
      frozen-2016 and records at least one campaign suspension.

   2  STREAM INDEPENDENCE — drawing any number of times from the event
      and opponent streams before a turn moves ZERO contest results in
      that turn or any later one; the contest stream is byte-identical
      to mulberry32(seed).

   3  COUNTERFACTUAL HONESTY — dice.event(t) and dice.opponent(t) are
      pure functions of (seed, t): two calls yield identical sequences
      (so a shadow run fires the identical event), different turns /
      purposes / seeds yield different sequences, and a non-integer turn
      is refused. Plus the Slice 2 no-op invariant still holds under
      v2-2016 (zero-move season -> zero deltas).

   4  DROPOUT CONSERVATION (LIVE at step 2) — total field polling is
      conserved across the season (+/-0.01) under both profiles (since
      step 3: start + every polling move the news recorded = end); frozen
      records zero exits; and every exit obeys the rules: never the
      player, never the delegate leader, flows sum to the departing
      polling, the endorsee was still in the race, the live field never
      falls below DROPOUT_MIN_FIELD.

   5  NO OPPONENT RESOURCE CHEAT — every opponent move on a turn result
      spends <= EFFORT_POOL effort and <= 1 emphasis axis, the same pools
      the player has. VACUOUS until step 4: no result carries opponent
      moves today.

   6  MONEY (step 1) — the war-chest guards; see the section.

   7  MOMENTUM BRAKE (step 2) — frozen-2016 at seed 20160201 still
      reproduces the recorded bug (the delegate leader zeroed in a state
      he leads the race in — proves frozen is untouched and the count has
      teeth); under v2-2016 the leader is in the awards of EVERY contest
      across many seeds, no floor lift ever fails, and |momentum| never
      exceeds MOMENTUM_CAP. (Since step 3 a contest whose floor a TRUE
      black-swan scandal switched off is counted apart — MJ's exception;
      Gate E owns that path.) The Slice 2 no-op invariant in check 3 is what
      proves the floor is applied identically in the counterfactual.

   Usage:  node verify-cluster.js [seed]   (default 20160201)
   Exit 0 = PASS, 1 = FAIL.
   ============================================================ */

const { runPrimary } = require("../model/engine.js");
const { candidates2016, calendar2016, cycle2016 } = require("../model/data-2016.js");
const { mulberry32 } = require("./src/rng.js");
const { makeDice, deriveSeed } = require("./src/dice.js");
const PROFILES = require("./src/profiles.js");
const { newGame } = require("./src/gameState.js");
const { resolveTurn } = require("./src/turnLoop.js");
const CFG = require("./src/config-play.js");

const SEED = parseInt(process.argv[2], 10) || 20160201;
const DEFAULT_SEED = 20160201;
let pass = true;
const fails = [];
function check(cond, label) { if (!cond) { pass = false; fails.push(label); } return cond; }
function verdict(ok, msgPass, msgFail) { console.log(ok ? `  PASS — ${msgPass}` : `  FAIL — ${msgFail || msgPass}`); }

function finalTable(field) {
    return field.map(c => ({ name: c.name, delegates: c.delegates }))
        .sort((x, y) => x.name.localeCompare(y.name));
}
function sameTable(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i].name !== b[i].name || a[i].delegates !== b[i].delegates) return false;
    }
    return true;
}
function playNoMoves(profileName) {
    const g = newGame("R16-2", SEED, profileName);
    while (g.turnIndex < g.turns.length) resolveTurn(g, null);
    return g;
}
function fmt(tbl) {
    return tbl.filter(r => r.delegates > 0).map(r => `${r.name.split(" ").pop()} ${r.delegates}`).join(" / ");
}

// ================= 1. PROFILE ISOLATION =================
console.log(`1) PROFILE ISOLATION — frozen-2016 reproduces Gate A with the cluster code present (seed ${SEED}):`);
const ref = finalTable(runPrimary(candidates2016, calendar2016, cycle2016, mulberry32(SEED)));

const gDefault = playNoMoves(undefined);
const defaultIsFrozen = gDefault.profile.name === "frozen-2016" && PROFILES.DEFAULT_PROFILE === "frozen-2016";
check(defaultIsFrozen, "newGame() without a profile did not default to frozen-2016");
console.log(`  newGame() with no profile -> "${gDefault.profile.name}"`);
verdict(defaultIsFrozen, "the default profile is frozen-2016 (pre-v2 callers stay pinned to Gate A's world).",
    "default profile is not frozen-2016");

const gFrozen = playNoMoves("frozen-2016");
const frozenTbl = finalTable(gFrozen.field);
const frozenOk = sameTable(ref, frozenTbl) && sameTable(ref, finalTable(gDefault.field));
check(frozenOk, "frozen-2016 no-move season diverged from runPrimary");
console.log(`  runPrimary:   ${fmt(ref)}`);
console.log(`  frozen-2016:  ${fmt(frozenTbl)}`);
verdict(frozenOk, "digit-for-digit identical (explicit frozen-2016 AND default).", "diverged from runPrimary");

if (SEED === DEFAULT_SEED) {
    const expected = { "Donald Trump": 1327, "Ted Cruz": 978, "Ben Carson": 150, "Marco Rubio": 16 };
    let hardOk = true;
    for (const r of frozenTbl) {
        const want = expected[r.name] || 0;
        if (r.delegates !== want) hardOk = false;
    }
    check(hardOk, "frozen-2016 at seed 20160201 does not match the recorded Gate A numbers");
    verdict(hardOk, "matches the recorded Gate A baseline: Trump 1327 / Cruz 978 / Carson 150 / Rubio 16, rest 0.",
        "does not match Trump 1327 / Cruz 978 / Carson 150 / Rubio 16");
}

// STEP-2 LIVE — the step-0 INERTNESS sub-check retired here 2026-11-01, as planned.
const gV2 = playNoMoves("v2-2016");
const v2Tbl = finalTable(gV2.field);
const liveOk = !sameTable(ref, v2Tbl) && gV2.profile.name === "v2-2016" && gV2.exits.length > 0;
check(liveOk, "v2-2016 no-move season is identical to frozen-2016 or recorded no exits — step 2 is not live");
console.log(`  v2-2016:      ${fmt(v2Tbl)}   (${gV2.exits.length} campaign suspensions)`);
verdict(liveOk, "STEP-2 LIVE — v2-2016 differs from frozen-2016 and the field collapsed; frozen-2016 above is untouched.",
    "v2-2016 did not diverge / no exits");

// Flags declared as the spec table says.
const fz = PROFILES.getProfile("frozen-2016"), v2 = PROFILES.getProfile("v2-2016");
const flagNames = ["money", "dropouts", "momentumBrake", "events", "opponentMoves"];
const flagsOk = flagNames.every(f => fz[f] === false && v2[f] === true)
    && Object.isFrozen(fz) && Object.isFrozen(v2);
check(flagsOk, "profile flag table is not frozen-all-off / v2-all-on, or profiles are mutable");
verdict(flagsOk, `flags ${flagNames.join("/")}: frozen-2016 all off, v2-2016 all on; both objects frozen.`,
    "flag table wrong or mutable");
let unknownRefused = false;
try { PROFILES.getProfile("v3-1976"); } catch (e) { unknownRefused = true; }
check(unknownRefused, "unknown profile name was not refused");
verdict(unknownRefused, "an unknown profile name throws (a typo can never silently change the rules).",
    "unknown profile accepted");
console.log("");

// ================= 2. STREAM INDEPENDENCE =================
console.log(`2) STREAM INDEPENDENCE — event/opponent draws move zero contest dice (seed ${SEED}):`);
const A = newGame("R16-2", SEED, "v2-2016");
const B = newGame("R16-2", SEED, "v2-2016");
let contestsCompared = 0, contestMismatch = 0, sideDraws = 0;
while (A.turnIndex < A.turns.length) {
    const t = B.turnIndex;
    // Game B burns a varying number of event + opponent draws before the turn —
    // the exact thing steps 3 and 4 will do. Game A burns none.
    const k = (t % 5) + 1;
    const ev = B.dice.event(t), op = B.dice.opponent(t);
    for (let i = 0; i < k; i++) { ev(); op(); sideDraws += 2; }
    const ra = resolveTurn(A, null), rb = resolveTurn(B, null);
    for (let i = 0; i < ra.contests.length; i++) {
        contestsCompared++;
        if (JSON.stringify(ra.contests[i].awards) !== JSON.stringify(rb.contests[i].awards)) contestMismatch++;
    }
}
const indepOk = contestMismatch === 0 && sameTable(finalTable(A.field), finalTable(B.field));
check(indepOk, "side-stream draws moved a contest result");
console.log(`  ${sideDraws} event/opponent draws injected across ${A.turns.length} turns · ${contestsCompared} contests compared · mismatches: ${contestMismatch}`);
verdict(indepOk, "every contest identical with and without side draws; both v2-2016 seasons end on the same table.",
    "a side-stream draw changed a contest");

// contest stream == mulberry32(seed), byte-for-byte
const DRAWS = 2000;
let identOk = true;
for (const s of [SEED, 1, 123456789, 4294967295]) {
    const d = makeDice(s).contest, m = mulberry32(s);
    for (let i = 0; i < DRAWS; i++) if (d() !== m()) { identOk = false; break; }
    if (!identOk) break;
}
check(identOk, "dice.contest is not byte-identical to mulberry32(seed)");
verdict(identOk, `dice.contest byte-identical to mulberry32(seed) over ${4 * DRAWS} draws (4 seeds) — the master seed still means what it always meant.`,
    "dice.contest drifted from mulberry32(seed)");
// alias intact
const gAlias = newGame("R16-2", SEED);
check(gAlias.rng === gAlias.dice.contest, "game.rng is not the same object as game.dice.contest");
verdict(gAlias.rng === gAlias.dice.contest, "game.rng is an alias of game.dice.contest (same object) — nothing that read it breaks.",
    "game.rng alias broken");
console.log("");

// ================= 3. COUNTERFACTUAL HONESTY =================
console.log(`3) COUNTERFACTUAL HONESTY — per-turn streams are pure functions of (seed, turn):`);
const SEQ = 1000;
function seq(gen, n) { const out = []; for (let i = 0; i < n; i++) out.push(gen()); return out; }
function sameSeq(a, b) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }

let replayOk = true, distinctOk = true, turnsChecked = 0;
const dice1 = makeDice(SEED), dice2 = makeDice(SEED), diceOther = makeDice((SEED + 1) >>> 0);
for (let t = 0; t < 22; t++) {
    turnsChecked++;
    const e1 = seq(dice1.event(t), SEQ), e2 = seq(dice2.event(t), SEQ);
    const o1 = seq(dice1.opponent(t), SEQ), o2 = seq(dice2.opponent(t), SEQ);
    if (!sameSeq(e1, e2) || !sameSeq(o1, o2)) replayOk = false;                 // same (seed,t) -> same stream
    if (sameSeq(e1, o1)) distinctOk = false;                                     // event != opponent at same t
    if (sameSeq(e1, seq(dice1.event(t + 1), SEQ))) distinctOk = false;           // t != t+1
    if (sameSeq(e1, seq(diceOther.event(t), SEQ))) distinctOk = false;           // seed != seed+1
    if (sameSeq(e1, seq(mulberry32(SEED), SEQ))) distinctOk = false;             // side stream != contest stream
}
check(replayOk, "event/opponent stream not reproducible from (seed, turn)");
check(distinctOk, "event/opponent streams collide across turn, purpose, or seed");
console.log(`  ${turnsChecked} turns x ${SEQ} draws, two independent dice objects at the same seed`);
verdict(replayOk, "identical sequences on replay — a shadow run fires the identical event.", "replay mismatch");
verdict(distinctOk, "distinct across turn / purpose / seed, and distinct from the contest stream.", "stream collision");

// deriveSeed determinism + refusal of a shared (turnless) stream
const dOk = deriveSeed(SEED, "event", 3) === deriveSeed(SEED, "event", 3)
    && deriveSeed(SEED, "event", 3) !== deriveSeed(SEED, "event", 4)
    && deriveSeed(SEED, "event", 3) !== deriveSeed(SEED, "opp", 3);
let refused = 0;
for (const bad of [undefined, null, -1, 1.5, "3"]) { try { makeDice(SEED).event(bad); } catch (e) { refused++; } }
check(dOk, "deriveSeed not deterministic/distinct");
check(refused === 5, "dice.event accepted a non-integer or missing turn index");
verdict(dOk && refused === 5, "deriveSeed deterministic; event()/opponent() refuse a missing, negative or fractional turn (5/5 refused) — a stream can never be shared across turns by accident.",
    `deriveSeed ok=${dOk}, refusals=${refused}/5`);

// Slice 2 no-op invariant under v2-2016
const gNoop = newGame("R16-2", SEED, "v2-2016");
let badDeltas = 0, flips = 0, nContests = 0;
while (gNoop.turnIndex < gNoop.turns.length) {
    const r = resolveTurn(gNoop, null);
    for (const c of r.contests) { nContests++; for (const d of c.effect.deltas) if (d.delta !== 0) badDeltas++; if (c.effect.flipped) flips++; }
}
const noopOk = badDeltas === 0 && flips === 0;
check(noopOk, "zero-move season under v2-2016 produced a nonzero counterfactual delta");
verdict(noopOk, `Slice 2 no-op invariant holds under v2-2016: ${nContests} contests, 0 deltas, 0 flips.`, `deltas=${badDeltas} flips=${flips}`);
console.log("");

// ================= 4. DROPOUT CONSERVATION (LIVE at step 2) =================
console.log(`4) DROPOUT CONSERVATION — field polling conserved (+/-0.01); every exit obeys the rules:`);
const DROP_SEEDS = 60;
let consOk = true, frozenExits = 0, v2Exits = 0, ruleBreaks = [];
for (let i = 0; i < DROP_SEEDS; i++) {
    for (const prof of ["frozen-2016", "v2-2016"]) {
        const g = newGame("R16-2", 20160300 + i, prof);
        const before = g.field.reduce((s, c) => s + c.polling, 0);
        let minLive = g.field.length;
        // STEP 3 — the ledger gains one line. An event moves polling on purpose (a
        // scandal costs points; a correction returns them). Every such move is
        // recorded on the result, so conservation is now: start + everything the
        // news did = end. A forced exit (card 30) redistributes and nets to zero.
        let newsMoved = 0;
        while (g.turnIndex < g.turns.length) {
            const r = resolveTurn(g, null);
            if (r.event) for (const t of r.event.targets) if (!t.exited) newsMoved += t.polling;
            for (const f of (r.eventFollowUps || [])) newsMoved += f.returned.polling + (f.whiff ? f.whiff.polling : 0);
            minLive = Math.min(minLive, g.field.filter(c => c.active !== false).length);
        }
        if (prof === "frozen-2016" && newsMoved !== 0) ruleBreaks.push(`frozen-2016 seed ${g.seed}: an event moved polling`);
        const after = g.field.reduce((s, c) => s + c.polling, 0) - newsMoved;
        if (Math.abs(before - after) > 0.01) { consOk = false; ruleBreaks.push(`${prof} seed ${g.seed}: polling ${before.toFixed(3)} → ${after.toFixed(3)}`); }
        if (prof === "frozen-2016") { frozenExits += g.exits.length; continue; }
        v2Exits += g.exits.length;
        if (minLive < CFG.DROPOUT_MIN_FIELD) ruleBreaks.push(`seed ${g.seed}: live field fell to ${minLive}`);
        // delegates each candidate held at the top of each turn, from the awards trail
        const held = {}; for (const c of g.field) held[c.name] = 0;
        const heldAtTurn = [];
        for (const r of g.history) {
            heldAtTurn.push({ ...held });
            for (const c of r.contests) for (const a of c.awards) held[a.name] += a.delegates;
        }
        for (const x of g.exits) {
            if (x.id === g.playerId) ruleBreaks.push(`seed ${g.seed}: the PLAYER exited`);
            const snap = heldAtTurn[x.turnIndex];
            const top = Math.max(...Object.values(snap));
            const leaders = Object.keys(snap).filter(n => snap[n] === top);
            if (top > 0 && leaders.length === 1 && leaders[0] === x.name) ruleBreaks.push(`seed ${g.seed}: the delegate LEADER ${x.name} exited on turn ${x.turnIndex + 1}`);
            const flowSum = x.flows.reduce((s, f) => s + f.amount, 0);
            if (Math.abs(flowSum - x.polling) > 0.05) ruleBreaks.push(`seed ${g.seed}: ${x.name}'s flows sum ${flowSum.toFixed(2)} ≠ polling ${x.polling}`);
            if (x.endorsed) {
                const gone = g.exits.some(y => y.name === x.endorsed && y.turnIndex <= x.turnIndex);
                if (gone) ruleBreaks.push(`seed ${g.seed}: ${x.name} endorsed ${x.endorsed}, who was already out`);
            }
            if (x.polling <= 0) ruleBreaks.push(`seed ${g.seed}: ${x.name} exited with no polling to move`);
        }
    }
}
check(consOk, "field polling not conserved");
check(frozenExits === 0, `frozen-2016 recorded ${frozenExits} exits`);
check(v2Exits > 0, "v2-2016 recorded no exits across the sweep");
check(ruleBreaks.length === 0, "a dropout rule was broken: " + ruleBreaks.slice(0, 3).join(" | "));
console.log(`  ${DROP_SEEDS} seeds × 2 profiles · frozen exits ${frozenExits} · v2 exits ${v2Exits} (${(v2Exits / DROP_SEEDS).toFixed(2)}/season) · rule breaks ${ruleBreaks.length}`);
verdict(consOk && frozenExits === 0 && v2Exits > 0 && ruleBreaks.length === 0,
    "polling conserved every season; frozen never exits; no exit was the player or the leader; flows sum exactly; endorsees were in the race; field never below the minimum.",
    ruleBreaks[0] || "conservation / exit rules failed");
console.log("");

// ================= 5. NO OPPONENT RESOURCE CHEAT =================
console.log(`5) NO OPPONENT RESOURCE CHEAT — opponents draw from the player's pools (EFFORT_POOL ${CFG.EFFORT_POOL}, one emphasis axis):`);
const gOpp = newGame("R16-2", SEED, "v2-2016");
let oppMoves = 0, cheats = 0;
while (gOpp.turnIndex < gOpp.turns.length) {
    const r = resolveTurn(gOpp, null);
    const om = r.opponentMoves || {};            // step 4 will populate { [candidateId]: { effort:{state:pts}, emphasis } }
    for (const id of Object.keys(om)) {
        oppMoves++;
        const mv = om[id] || {};
        const spent = Object.values(mv.effort || {}).reduce((s, v) => s + v, 0);
        const axes = mv.emphasis == null ? 0 : (Array.isArray(mv.emphasis) ? mv.emphasis.length : 1);
        if (spent > CFG.EFFORT_POOL || axes > 1) cheats++;
    }
}
check(cheats === 0, "an opponent spent more than the player's pools");
if (oppMoves === 0) console.log("  PASS (vacuous) — no result carries opponent moves yet. LIVE AT STEP 4.");
else verdict(cheats === 0, `${oppMoves} opponent moves, 0 over the pool.`, `${cheats} opponent moves exceeded the player's pools`);
console.log("");

// ================= 6. MONEY (v2 step 1) =================
// Council guards (2026-09-28 run): (1) per-turn ceiling holds; (2) "a badly run
// Jeb still loses". Plus the structural promises of the lever: frozen-2016
// ignores spend entirely; cash is exact; the lever sells only what today's
// ballot can absorb; and money never weakens the player's existing levers.
console.log(`6) MONEY — war chest buys effort as capacity, capped, never polling (step 1):`);
const moneyLever = require("./src/levers/moneyLever.js");
function spreadEffort(turn, pool) {
    const effort = {}; let left = pool;
    for (const c of turn.contests.slice().sort((a, b) => b.delegates - a.delegates)) {
        if (left <= 0) break;
        const pts = Math.min(moneyLever.MAX_PER_STATE, left); effort[c.state] = pts; left -= pts;
    }
    return effort;
}
function moneySeason(playerId, seed, profileName, buy) {
    const g = newGame(playerId, seed, profileName);
    let spent = 0, bought = 0, overCeiling = 0, overCapacity = 0;
    while (g.turnIndex < g.turns.length) {
        const turn = g.turns[g.turnIndex];
        const p = g.field.find(c => c.id === g.playerId);
        const spend = buy ? 99 : 0;                                  // ask for far more than allowed
        const pool = moneyLever.poolFor(g, p, spend);
        const before = p.cash;
        const r = resolveTurn(g, { effort: spreadEffort(turn, pool), emphasis: null, spend: spend });
        const pm = r.playerMoves;
        spent += pm.spent; bought += pm.bought;
        if (pm.bought > CFG.MONEY_MAX_EXTRA_PER_TURN) overCeiling++;
        if (pm.bought > Math.max(0, turn.contests.length * moneyLever.MAX_PER_STATE - CFG.EFFORT_POOL)) overCapacity++;
        if (p.cash !== before + (pm.cashFromNews || 0) - pm.spent) throw new Error("cash trail broke");   // step 3: a mega-donor card may ADD cash
    }
    const sorted = g.field.slice().sort((a, b) => b.delegates - a.delegates);
    const me = g.field.find(c => c.id === playerId);
    return { won: sorted[0].id === playerId, winner: sorted[0].name, cash: me.cash, funds: me.funds, spent, bought, overCeiling, overCapacity, table: finalTable(g.field) };
}

// 6a — frozen-2016 ignores spend: asking to buy changes nothing and costs nothing.
const fz1 = moneySeason("R16-2", SEED, "frozen-2016", true);
const fz0 = moneySeason("R16-2", SEED, "frozen-2016", false);
const frozenIgnores = fz1.bought === 0 && fz1.spent === 0 && fz1.cash === fz1.funds && sameTable(fz1.table, fz0.table);
check(frozenIgnores, "frozen-2016 did not ignore moves.spend");
verdict(frozenIgnores, "frozen-2016 ignores moves.spend: 0 bought, 0 spent, cash untouched, season identical.", "frozen-2016 reacted to spend");

// 6b — v2-2016: ceiling and capacity hold, cash exact.
const v2c = moneySeason("R16-2", SEED, "v2-2016", true);
const guardsOk = v2c.overCeiling === 0 && v2c.overCapacity === 0 && v2c.cash === v2c.funds - v2c.spent && v2c.spent === v2c.bought * CFG.MONEY_COST_PER_EFFORT;
check(guardsOk, "money guards failed (ceiling / capacity / cash arithmetic)");
verdict(guardsOk, `ceiling ${CFG.MONEY_MAX_EXTRA_PER_TURN}/turn never exceeded; never sold more than today's states can take; Cruz cash ${v2c.funds} → ${v2c.cash} after buying ${v2c.bought} points for ${v2c.spent}.`,
    `overCeiling=${v2c.overCeiling} overCapacity=${v2c.overCapacity} cash=${v2c.cash}`);

// 6c — "Jeb still loses": max-money, max-effort Jeb across seeds must not become a winner.
const JEB_SEEDS = 60, JEB_MAX_WIN_PCT = 5;
let jebWins = 0; const jebWinners = {};
for (let i = 0; i < JEB_SEEDS; i++) {
    const r = moneySeason("R16-5", 20160000 + i, "v2-2016", true);
    if (r.won) jebWins++;
    jebWinners[r.winner] = (jebWinners[r.winner] || 0) + 1;
}
const jebPct = 100 * jebWins / JEB_SEEDS;
const jebModal = Object.entries(jebWinners).sort((a, b) => b[1] - a[1])[0][0];
const jebOk = jebPct <= JEB_MAX_WIN_PCT && jebModal === "Donald Trump";
check(jebOk, `Jeb with maximum money won ${jebPct.toFixed(1)}% (limit ${JEB_MAX_WIN_PCT}%) or displaced the favorite`);
verdict(jebOk, `council guard 2 — Jeb Bush (funds 100) spending everything wins ${jebPct.toFixed(1)}% of ${JEB_SEEDS} seasons; modal winner still ${jebModal}. Money buys reach, not the nomination.`,
    `Jeb won ${jebPct.toFixed(1)}%, modal ${jebModal}`);

// 6d — money never weakens the player: Cruz effort+money >= Cruz effort-only, SAME profile
// (v2-2016 both — since step 2 the two profiles are different worlds, so the money
// comparison must hold the world constant and vary only the lever).
const AG_SEEDS = 60, TOLERANCE_PTS = 3;
let baseWins = 0, moneyWins = 0;
for (let i = 0; i < AG_SEEDS; i++) {
    if (moneySeason("R16-2", 20160100 + i, "v2-2016", false).won) baseWins++;
    if (moneySeason("R16-2", 20160100 + i, "v2-2016", true).won) moneyWins++;
}
const basePct = 100 * baseWins / AG_SEEDS, moneyPct = 100 * moneyWins / AG_SEEDS;
const agencyOk = moneyPct >= basePct - TOLERANCE_PTS;
check(agencyOk, `money weakened the player: ${moneyPct.toFixed(1)}% vs ${basePct.toFixed(1)}% baseline`);
verdict(agencyOk, `Cruz effort-only ${basePct.toFixed(1)}% → effort+money ${moneyPct.toFixed(1)}% over ${AG_SEEDS} seeds, both v2-2016 (must not fall more than ${TOLERANCE_PTS} pts).`,
    `money made the lever weaker`);
console.log("");

// ================= 7. MOMENTUM BRAKE (v2 step 2) =================
console.log(`7) MOMENTUM BRAKE — the leader is never zeroed by momentum (MJ 2026-11-01); band ±${CFG.MOMENTUM_CAP}:`);
// Leader-zero contests: before each contest the unique delegate leader (>0) must appear in
// its awards. Reconstructed from the awards trail (delegates going in = start-of-turn + awards so far).
function leaderZeros(g, moveFn) {
    let zeros = 0, total = 0, floorFails = 0, lifts = 0, momOver = 0, byEvent = 0;
    while (g.turnIndex < g.turns.length) {
        const before = {}; for (const c of g.field) before[c.name] = c.delegates;
        const r = resolveTurn(g, moveFn ? moveFn(g) : null);
        for (const c of r.contests) {
            let best = null, tie = false;
            for (const n of Object.keys(before)) {
                if (best === null || before[n] > before[best]) { best = n; tie = false; }
                else if (before[n] === before[best]) tie = true;
            }
            total++;
            // STEP 3 — MJ's one exception: a contest where a TRUE black-swan scandal
            // switched the leader's floor off (c.floorOff, recorded by the brake) is
            // counted apart. Anything else that zeroes the leader is still the bug.
            if (best && before[best] > 0 && !tie && !c.awards.some(a => a.name === best)) {
                if (c.floorOff && c.floorOff === best) byEvent++; else zeros++;
            }
            if (c.leaderFloor) { if (c.leaderFloor.held) lifts++; else floorFails++; }
            for (const a of c.awards) before[a.name] += a.delegates;
        }
        if (g.profile.momentumBrake) for (const c of g.field) if (Math.abs(c.momentum) > CFG.MOMENTUM_CAP + 1e-9) momOver++;
    }
    return { zeros, total, floorFails, lifts, momOver, byEvent };
}
// 7a — frozen reproduces the recorded bug (Cruz 150/150 on 2016-03-08 at seed 20160201).
const bug = leaderZeros(newGame("R16-2", DEFAULT_SEED, "frozen-2016"), null);
check(bug.zeros > 0, "frozen-2016 no longer reproduces the leader-zero bug — frozen has been touched or the count is broken");
verdict(bug.zeros > 0, `frozen-2016, seed ${DEFAULT_SEED}: leader zeroed in ${bug.zeros} of ${bug.total} contests — the recorded bug still reproduces, so frozen is untouched and this count has teeth.`,
    "frozen did not reproduce the bug");
// 7b — v2 never: hands-off AND an aggressive challenger (the strategy that triggers the runaway).
const BRAKE_SEEDS = 60;
let z = 0, tot = 0, ff = 0, lf = 0, mo = 0, ev = 0;
const aggressive = g => { const t = g.turns[g.turnIndex]; return { effort: spreadEffort(t, CFG.EFFORT_POOL), emphasis: 4, spend: 0 }; };
for (let i = 0; i < BRAKE_SEEDS; i++) {
    for (const mv of [null, aggressive]) {
        const r = leaderZeros(newGame("R16-2", 20160200 + i, "v2-2016"), mv);
        z += r.zeros; tot += r.total; ff += r.floorFails; lf += r.lifts; mo += r.momOver; ev += r.byEvent;
    }
}
const brakeOk = z === 0 && ff === 0 && mo === 0;
check(brakeOk, `brake failed: leader-zero ${z}, floor fails ${ff}, momentum over cap ${mo}`);
console.log(`  v2-2016, ${BRAKE_SEEDS} seeds × {hands-off, all-in Cruz}: ${tot} contests · leader zeroed by momentum ${z} · by a true black-swan scandal (MJ's exception; Gate E proves the path) ${ev} · floor lifts ${lf} (failed ${ff}) · momentum over ±${CFG.MOMENTUM_CAP}: ${mo}`);
verdict(brakeOk, "the delegate leader took delegates in every contest he was in; every floor lift held; momentum stayed inside the band. (Check 3's no-op invariant proves the floor is applied identically in the counterfactual.)",
    "leader zeroed / floor failed / band breached");
console.log("");

if (!pass) { console.log("Failures:"); for (const f of fails) console.log("  - " + f); console.log(""); }
console.log(pass ? "GATE D (CLUSTER): PASS" : "GATE D (CLUSTER): FAIL");
process.exit(pass ? 0 : 1);
