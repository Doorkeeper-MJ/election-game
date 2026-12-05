/* ============================================================
   sweep-events.js — balance + realism sweep for v2 step 3 (events).
   Play-layer tooling, same pattern as sweep-cluster.js; engine frozen;
   config-play.js on disk is never touched — knobs are overridden for
   the run only:

     POLL_SCALE=1 MOM_SCALE=1 SWAN_W=0.5 TEFLON=0.8 node sweep-events.js [seeds]

   Rows (N seeds each), three worlds on the SAME seeds:
     frozen-2016        the v1 band (Gate A's world)
     v2-2016-noevents   step 2 as shipped (dropouts + brake + money)
     v2-2016            the real game, news on
   Strategies: Cruz hands-off · effort · effort+emphasis · +money ·
   Trump hands-off (the favorite must stay the favorite) · Jeb with
   everything (must still lose).

   Acceptance (spec §7): player agency at or above the v1 band —
   hands-off 18 · effort 36 · both 41. "A cluster that makes the
   player's levers feel weaker is a failed cluster."

   Then the step-3 instruments under v2-2016 hands-off.
   ============================================================ */

const { newGame } = require("./src/gameState.js");
const { resolveTurn } = require("./src/turnLoop.js");
const { cycle2016 } = require("../model/data-2016.js");
const CFG = require("./src/config-play.js");
const moneyLever = require("./src/levers/moneyLever.js");

const SEEDS = parseInt(process.argv[2], 10) || 200;
const BASE = 20160000;
const QUIET = !!process.env.QUIET;
const ov = (env, set) => { if (process.env[env] !== undefined) set(parseFloat(process.env[env])); };
ov("POLL_SCALE", v => { CFG.EVENT_POLL_SCALE = v; });
ov("MOM_SCALE", v => { CFG.EVENT_MOM_SCALE = v; });
ov("SWAN_W", v => { CFG.EVENT_TIER_WEIGHT = { ...CFG.EVENT_TIER_WEIGHT, black_swan: v }; });
ov("TEFLON", v => { CFG.EVENT_TEFLON_MAX = v; });
ov("HOT_STAY", v => { CFG.EVENT_P_HOT_STAY = v; });
ov("FIRE_HOT", v => { CFG.EVENT_P_FIRE_HOT = v; });
ov("FIRE_QUIET", v => { CFG.EVENT_P_FIRE_QUIET = v; });
ov("TO_HOT", v => { CFG.EVENT_P_QUIET_TO_HOT = v; });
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

function season(playerId, seed, profile, opts) {
    const g = newGame(playerId, seed, profile);
    const results = [];
    while (g.turnIndex < g.turns.length) {
        const turn = g.turns[g.turnIndex];
        const p = g.field.find(c => c.id === g.playerId);
        let moves = null;
        if (opts.effort || opts.emphasis || opts.money) {
            const spend = opts.money ? CFG.MONEY_MAX_EXTRA_PER_TURN : 0;
            const pool = moneyLever.poolFor(g, p, spend);
            moves = { effort: opts.effort ? spread(turn, pool) : {}, emphasis: opts.emphasis ? weakestAxis(p) : null, spend };
        }
        results.push(resolveTurn(g, moves));
    }
    const sorted = g.field.slice().sort((a, b) => b.delegates - a.delegates);
    const me = g.field.find(c => c.id === playerId);
    return { won: sorted[0].id === playerId, dels: me.delegates, winner: sorted[0].name, game: g, results };
}

const rows = [
    ["Cruz  hands-off           ", "R16-2", {}],
    ["Cruz  emphasis-only       ", "R16-2", { emphasis: true }],
    ["Cruz  effort-only         ", "R16-2", { effort: true }],
    ["Cruz  effort+emphasis     ", "R16-2", { effort: true, emphasis: true }],
    ["Cruz  effort+emphasis+$   ", "R16-2", { effort: true, emphasis: true, money: true }],
    ["Trump hands-off           ", "R16-1", {}],
    ["Jeb   effort+emphasis+MAX$", "R16-5", { effort: true, emphasis: true, money: true }]
];

console.log(`sweep-events — ${SEEDS} seeds · POLL_SCALE ${CFG.EVENT_POLL_SCALE} · MOM_SCALE ${CFG.EVENT_MOM_SCALE} · swan weight ${CFG.EVENT_TIER_WEIGHT.black_swan} · Teflon max ${CFG.EVENT_TEFLON_MAX} · climate stay ${CFG.EVENT_P_HOT_STAY} / →hot ${CFG.EVENT_P_QUIET_TO_HOT} / fire ${CFG.EVENT_P_FIRE_HOT}|${CFG.EVENT_P_FIRE_QUIET}`);
console.log(`${"row".padEnd(28)} ${"frozen (v1)".padStart(12)} ${"step 2".padStart(9)} ${"step 3".padStart(9)} ${"step 3 avg dels".padStart(16)}   step 3 modal winner`);
for (const [label, pid, opts] of rows) {
    let fw = 0, nw = 0, vw = 0, vd = 0; const winners = {};
    for (let i = 0; i < SEEDS; i++) {
        if (season(pid, BASE + i, "frozen-2016", opts).won) fw++;
        if (season(pid, BASE + i, "v2-2016-noevents", opts).won) nw++;
        const v = season(pid, BASE + i, "v2-2016", opts);
        if (v.won) vw++; vd += v.dels; winners[v.winner] = (winners[v.winner] || 0) + 1;
    }
    const modal = Object.entries(winners).sort((a, b) => b[1] - a[1])[0];
    const p = n => (100 * n / SEEDS).toFixed(1).padStart(8) + "%";
    console.log(`${label} ${p(fw).padStart(12)} ${p(nw)} ${p(vw)} ${(vd / SEEDS).toFixed(0).padStart(16)}   ${modal[0]} (${modal[1]})`);
}

// ---- step-3 instruments, v2-2016 hands-off (Cruz as player) ----
console.log("");
let nEvents = 0, zeroSeasons = 0, playerHits = 0, targetHits = 0, healthExits = 0, floorBreakTurns = 0, zeroByEvent = 0, zeroByMomentum = 0, contests = 0;
let exitsTotal = 0, swanSeasons = 0;
const perSeason = [], tier = { minor: 0, major: 0, black_swan: 0 }, card = {}, prov = { confirmed: 0, unravelled: 0, corrected: 0 }, hitBy = {};
let scandals = 0, scandalDmg = {}, lastSeq = null;
for (let i = 0; i < SEEDS; i++) {
    const s = season("R16-2", BASE + i, "v2-2016", {});
    let n = 0, swan = false;
    const held = {}; for (const c of s.game.field) held[c.name] = 0;
    for (const r of s.results) {
        if (r.event) {
            n++; tier[r.event.tier]++; card[r.event.name] = (card[r.event.name] || 0) + 1;
            if (r.event.tier === "black_swan") swan = true;
            if (r.event.forced_exit) healthExits++;
            for (const t of r.event.targets.filter(t => t.role === "primary")) {
                if (r.event.targets.filter(x => x.role === "primary").length === 1) {
                    targetHits++; if (t.is_player) playerHits++;
                    const k = t.name.split(" ").pop(); hitBy[k] = (hitBy[k] || 0) + 1;
                }
                if (r.event.is_scandal) {
                    scandals++;
                    const k = t.name.split(" ").pop();
                    (scandalDmg[k] = scandalDmg[k] || []).push(t.polling);
                }
            }
        }
        for (const f of r.eventFollowUps) prov[f.type]++;
        for (const c of r.contests) {
            contests++;
            let best = null, tie = false;
            for (const nm of Object.keys(held)) {
                if (best === null || held[nm] > held[best]) { best = nm; tie = false; }
                else if (held[nm] === held[best]) tie = true;
            }
            if (best && held[best] > 0 && !tie && !c.awards.some(a => a.name === best)) {
                if (c.floorOff === best) zeroByEvent++; else zeroByMomentum++;
            }
            for (const a of c.awards) held[a.name] += a.delegates;
        }
    }
    floorBreakTurns += s.game.eventState.floorBreaks.length;
    exitsTotal += s.game.exits.length;
    perSeason.push(n); nEvents += n; if (n === 0) zeroSeasons++; if (swan) swanSeasons++;
}
const sd = Math.sqrt(perSeason.reduce((a, x) => a + Math.pow(x - nEvents / SEEDS, 2), 0) / SEEDS);
console.log(`v2-2016 hands-off, ${SEEDS} seasons: ${(nEvents / SEEDS).toFixed(2)} events/season (sd ${sd.toFixed(2)}; target 7.00 of 22 dates; ${zeroSeasons} seasons with none; min ${Math.min(...perSeason)} max ${Math.max(...perSeason)})`);
console.log(`  by tier: minor ${tier.minor} · major ${tier.major} · black swan ${tier.black_swan}  →  a black swan in ${(100 * swanSeasons / SEEDS).toFixed(0)}% of seasons · health withdrawals ${healthExits} (${(100 * healthExits / SEEDS).toFixed(1)}% of seasons)`);
console.log(`  single-target cards: ${targetHits} · on the player (Cruz) ${playerHits} (${(100 * playerHits / targetHits).toFixed(1)}%)`);
console.log(`  scandals fired ${scandals} · resolved: true ${prov.confirmed} · dirty trick ${prov.unravelled} · bad reporting ${prov.corrected}`);
console.log(`  leader's floor switched off by a true black-swan scandal: ${floorBreakTurns} turns · leader zeroed in ${zeroByEvent} of those contests · leader zeroed by momentum alone: ${zeroByMomentum} of ${contests} (must be 0)`);
console.log(`  exits/season ${(exitsTotal / SEEDS).toFixed(2)} (step 2: 5.08)`);
if (QUIET) process.exit(0);
const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
console.log("  TEFLON — mean polling hit from a scandal, by who took it:");
console.log("    " + Object.entries(scandalDmg).sort((a, b) => avg(a[1]) - avg(b[1])).map(([k, v]) => `${k} ${avg(v).toFixed(2)} (n ${v.length})`).join(" · "));
console.log("  cards drawn (times in " + SEEDS + " seasons):");
console.log("    " + Object.entries(card).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · "));

// ---- one season's news, for reading ----
console.log("");
const t = season("R16-2", BASE, "v2-2016", {});
console.log(`the news, seed ${BASE}, v2-2016 hands-off:`);
for (const r of t.results) {
    for (const f of r.eventFollowUps) console.log(`  ${r.date}    ↳ ${f.type.toUpperCase()}: "${f.cardName}" on ${f.target} — polling ${f.returned.polling >= 0 ? "+" : ""}${f.returned.polling.toFixed(1)} back${f.whiff ? `; whiff on ${f.whiff.name}` : ""}`);
    if (r.event) console.log(`  ${r.date}  [${r.event.tier.padEnd(10)}] ${r.event.headline}  (${r.event.cycle} · evidence: ${r.event.evidence.strength})  ` +
        r.event.targets.slice(0, 3).map(x => `${x.name.split(" ").pop()} ${x.polling >= 0 ? "+" : ""}${x.polling.toFixed(1)}`).join(", "));
}
const final = t.game.field.slice().sort((a, b) => b.delegates - a.delegates).filter(c => c.delegates > 0);
console.log("  final: " + final.map(c => `${c.name.split(" ").pop()} ${c.delegates}`).join(" / "));
