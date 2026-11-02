/* ============================================================
   sweep-cluster.js — balance + realism sweep for v2 step 2
   (dropouts + redistribution + momentum brake). Play-layer tooling,
   same pattern as sweep-money.js; engine frozen; config-play.js on
   disk is never touched — knobs are overridden for the run only:

     DROP_N=4 M_CAP=60 ENDORSE=0.35 PROX=2.0 MOM_PULL=120 node sweep-cluster.js [seeds]

   Rows (N seeds each; frozen rows are the v1 baselines, v2 rows the
   same strategy in the real game):
     Cruz  hands-off · effort-only · effort+emphasis · +money
     Trump hands-off (the favorite must stay the favorite)
     Jeb   effort+emphasis+max money (must still lose)

   Then the step-2 instruments under v2-2016 hands-off:
     exits per season, exit calendar per candidate, endorsement pairs,
     LEADER-ZERO contests (the bug — must be 0 under v2, >0 under frozen
     at seed 20160201), floor lifts, max |momentum|.
   Finally the exit timeline for the first seed, against real 2016.

   Acceptance (spec §7): player agency at or above the v1 band —
   hands-off 18 · effort 36 · both 41 — Trump modal hands-off, Jeb 0.
   ============================================================ */

const { newGame } = require("./src/gameState.js");
const { resolveTurn } = require("./src/turnLoop.js");
const { cycle2016 } = require("../model/data-2016.js");
const CFG = require("./src/config-play.js");
const moneyLever = require("./src/levers/moneyLever.js");

const SEEDS = parseInt(process.argv[2], 10) || 200;
const BASE = 20160000;
const ov = (env, key, parse) => { if (process.env[env] !== undefined) CFG[key] = parse(process.env[env]); };
ov("DROP_N", "DROPOUT_NONVIABLE_CONTESTS", v => parseInt(v, 10));
ov("PERSIST_CASH", "DROPOUT_PERSIST_CASH_PER_CONTEST", parseFloat);
ov("PERSIST_MAX", "DROPOUT_PERSIST_MAX_EXTRA", v => parseInt(v, 10));
const QUIET = !!process.env.QUIET;   // grid mode: rows + the one-line instruments only
ov("M_CAP", "MOMENTUM_CAP", parseFloat);
ov("ENDORSE", "ENDORSE_SHARE", parseFloat);
ov("PROX", "REDIST_PROX_SCALE", parseFloat);
ov("MOM_PULL", "REDIST_MOM_PULL", parseFloat);
const MAX_PER_STATE = Math.floor(CFG.MAX_POLL_BUMP / CFG.POLL_BUMP_PER_EFFORT);

function weakestAxis(p) {
    let axis = 0, worst = -1;
    for (let a = 0; a < p.calib.issues.length; a++) {
        const gap = Math.abs(p.calib.issues[a] - cycle2016.mood[a]);
        if (gap > worst) { worst = gap; axis = a; }
    }
    return axis;
}
function spread(turn, pool) {
    const effort = {}; let left = pool;
    for (const c of turn.contests.slice().sort((a, b) => b.delegates - a.delegates)) {
        if (left <= 0) break;
        const pts = Math.min(MAX_PER_STATE, left); effort[c.state] = pts; left -= pts;
    }
    return effort;
}

// One season. Returns the outcome plus the step-2 instruments.
function season(playerId, seed, profile, opts) {
    const g = newGame(playerId, seed, profile);
    const inst = { leaderZero: 0, floorLifts: 0, floorFails: 0, maxMo: 0, exits: [] };
    while (g.turnIndex < g.turns.length) {
        const turn = g.turns[g.turnIndex];
        const p = g.field.find(c => c.id === g.playerId);
        let moves = null;
        if (opts.effort || opts.emphasis || opts.money) {
            const spend = opts.money ? CFG.MONEY_MAX_EXTRA_PER_TURN : 0;
            const pool = moneyLever.poolFor(g, p, spend);
            moves = { effort: opts.effort ? spread(turn, pool) : {}, emphasis: opts.emphasis ? weakestAxis(p) : null, spend };
        }
        // leader BEFORE this turn's contests, for the leader-zero count
        const r = resolveTurn(g, moves);
        for (const x of r.exits) inst.exits.push(x);
        // leader-zero: per contest, was the delegate leader (unique, >0, going in) absent from the awards?
        // Reconstruct "going in" from the awards trail: leader before contest = leader after previous.
        for (const c of r.contests) {
            if (c.leaderFloor) { if (c.leaderFloor.held) inst.floorLifts++; else inst.floorFails++; }
        }
        for (const c of g.field) inst.maxMo = Math.max(inst.maxMo, Math.abs(c.momentum));
    }
    const sorted = g.field.slice().sort((a, b) => b.delegates - a.delegates);
    const me = g.field.find(c => c.id === playerId);
    return { won: sorted[0].id === playerId, dels: me.delegates, winner: sorted[0].name, inst, game: g };
}

// Leader-zero contests counted directly: replay a hands-off season and, before each
// contest, note the unique delegate leader; after, check he is in the awards.
function leaderZeroCount(seed, profile) {
    const g = newGame("R16-2", seed, profile);
    let zeros = 0, total = 0;
    while (g.turnIndex < g.turns.length) {
        // resolveTurn resolves ALL contests of the turn; to see the leader per contest we
        // use the awards trail: delegates before contest k = start-of-turn delegates + awards 0..k-1.
        const before = {}; for (const c of g.field) before[c.name] = c.delegates;
        const r = resolveTurn(g, null);
        for (const c of r.contests) {
            let best = null, tie = false;
            for (const n of Object.keys(before)) {
                if (best === null || before[n] > before[best]) { best = n; tie = false; }
                else if (before[n] === before[best]) tie = true;
            }
            total++;
            if (best && before[best] > 0 && !tie && !c.awards.some(a => a.name === best)) zeros++;
            for (const a of c.awards) before[a.name] += a.delegates;
        }
    }
    return { zeros, total };
}

const rows = [
    ["Cruz  hands-off           ", "R16-2", {}],
    ["Cruz  effort-only         ", "R16-2", { effort: true }],
    ["Cruz  effort+emphasis     ", "R16-2", { effort: true, emphasis: true }],
    ["Cruz  effort+emphasis+$   ", "R16-2", { effort: true, emphasis: true, money: true }],
    ["Trump hands-off           ", "R16-1", {}],
    ["Jeb   effort+emphasis+MAX$", "R16-5", { effort: true, emphasis: true, money: true }]
];

console.log(`sweep-cluster — ${SEEDS} seeds · DROP_N ${CFG.DROPOUT_NONVIABLE_CONTESTS} (+1 per ${CFG.DROPOUT_PERSIST_CASH_PER_CONTEST} cash, max +${CFG.DROPOUT_PERSIST_MAX_EXTRA}) · M_CAP ${CFG.MOMENTUM_CAP} · ENDORSE ${CFG.ENDORSE_SHARE} · PROX ${CFG.REDIST_PROX_SCALE} · MOM_PULL ${CFG.REDIST_MOM_PULL}`);
console.log(`${"row".padEnd(28)} ${"frozen win%".padStart(12)} ${"v2 win%".padStart(9)} ${"v2 avg dels".padStart(12)}   v2 modal winner`);
for (const [label, pid, opts] of rows) {
    let fw = 0, vw = 0, vd = 0; const winners = {};
    for (let i = 0; i < SEEDS; i++) {
        if (season(pid, BASE + i, "frozen-2016", opts).won) fw++;
        const v = season(pid, BASE + i, "v2-2016", opts);
        if (v.won) vw++; vd += v.dels; winners[v.winner] = (winners[v.winner] || 0) + 1;
    }
    const modal = Object.entries(winners).sort((a, b) => b[1] - a[1])[0];
    console.log(`${label} ${(100 * fw / SEEDS).toFixed(1).padStart(11)}% ${(100 * vw / SEEDS).toFixed(1).padStart(8)}% ${(vd / SEEDS).toFixed(0).padStart(12)}   ${modal[0]} (${modal[1]})`);
}

// ---- step-2 instruments, v2-2016 hands-off (Cruz as player; the player never exits) ----
console.log("");
let exitsTotal = 0, lifts = 0, fails = 0, maxMo = 0, lz = 0, lzTotal = 0;
const exitTurn = {}, endorse = {};
for (let i = 0; i < SEEDS; i++) {
    const s = season("R16-2", BASE + i, "v2-2016", {});
    exitsTotal += s.inst.exits.length; lifts += s.inst.floorLifts; fails += s.inst.floorFails; maxMo = Math.max(maxMo, s.inst.maxMo);
    for (const x of s.inst.exits) {
        const k = x.name.split(" ").pop();
        (exitTurn[k] = exitTurn[k] || []).push(x.turnIndex + 1);
        const pair = `${k} → ${x.endorsed ? x.endorsed.split(" ").pop() : "—"}`;
        endorse[pair] = (endorse[pair] || 0) + 1;
    }
    const z = leaderZeroCount(BASE + i, "v2-2016"); lz += z.zeros; lzTotal += z.total;
}
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(`v2-2016 hands-off, ${SEEDS} seasons: ${(exitsTotal / SEEDS).toFixed(2)} exits/season · leader-zero contests ${lz} of ${lzTotal} · floor lifts ${lifts} (failed ${fails}) · max |momentum| ${maxMo.toFixed(1)}`);
if (QUIET) process.exit(0);
console.log("  exit turn (median / min–max / how often):");
for (const [k, v] of Object.entries(exitTurn).sort((a, b) => med(a[1]) - med(b[1]))) {
    console.log(`    ${k.padEnd(9)} turn ${String(med(v)).padStart(2)}  (${Math.min(...v)}–${Math.max(...v)})  ${(100 * v.length / SEEDS).toFixed(0).padStart(3)}% of seasons`);
}
console.log("  endorsements (pair: count):");
console.log("    " + Object.entries(endorse).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · "));
const fz = leaderZeroCount(20160201, "frozen-2016");
console.log(`frozen-2016 at seed 20160201 (the recorded bug): leader-zero contests ${fz.zeros} of ${fz.total}  (must stay > 0 — proves frozen is untouched and the count has teeth)`);

// ---- the timeline for the first seed, against real 2016 ----
console.log("");
const t = season("R16-2", BASE, "v2-2016", {});
console.log(`exit timeline, seed ${BASE}, v2-2016 hands-off (real 2016: Huckabee/Paul Feb 1–3 · Christie Feb 10 · Bush Feb 20 · Carson Mar 4 · Rubio Mar 15 · Cruz/Kasich May 3–4):`);
for (const x of t.inst.exits) {
    console.log(`  ${x.date}  turn ${String(x.turnIndex + 1).padStart(2)}  ${x.name.padEnd(15)} ${x.reason.padEnd(9)} polling ${x.polling.toFixed(1).padStart(5)} → endorses ${x.endorsed || "nobody"}; ` +
        x.flows.slice(0, 3).map(f => `${f.name.split(" ").pop()} +${f.amount.toFixed(1)}`).join(", "));
}
const final = t.game.field.slice().sort((a, b) => b.delegates - a.delegates).filter(c => c.delegates > 0);
console.log("  final: " + final.map(c => `${c.name.split(" ").pop()} ${c.delegates}`).join(" / "));
