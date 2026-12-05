/* ============================================================
   fit-firerate.js — fits the NEWS CLIMATE to the 2016 record
   (v2 step 3). Play-layer tooling; touches nothing on disk.

   THE TARGET (sourced): 7 race-shaping shocks across the 22 contest
   dates of the 2016 Republican primary — Duet Job 32 + CC's checks,
   2026-12-04; MJ: "Fit to 7". The record is src/events/pack-2016.js
   SHOCKS; this script reads it, it does not restate it.

   THE MODEL: a two-state weather (hot / quiet) carried turn to turn,
   drawn from the per-turn event dice — events.stepClimate, the same
   code the game runs. Four numbers: P(hot stays hot), P(quiet turns
   hot), P(card | hot), P(card | quiet).

   WHAT IS FITTED AND WHAT IS NOT — stated plainly:
     - DENSITY is fitted: every row below is constrained so the long-run
       share of news days is exactly 7/22.
     - SHAPE (how bursty) cannot be fitted from one season. The printout
       shows where the real 2016 season falls inside each candidate's
       spread (adjacent news days, longest quiet stretch): 2016 at the
       turn level is consistent with everything from a flat coin to a
       strongly bursty climate. MJ ruled "bursty"; how bursty is his.

   Usage: node fit-firerate.js [seasons]   (default 4000)
   ============================================================ */

const CFG = require("./src/config-play.js");
const events = require("./src/events/events.js");
const pack = require("./src/events/pack-2016.js");
const { makeDice } = require("./src/dice.js");
const { calendar2016 } = require("../model/data-2016.js");

const N = parseInt(process.argv[2], 10) || 4000;
const dates = [...new Set(calendar2016.map(c => c.date))];
const T = dates.length;
const TARGET = pack.SHOCK_TARGET.shocks / pack.SHOCK_TARGET.dates;

function stats(seq) {
    let n = 0, adj = 0, run = 0, longest = 0;
    for (let i = 0; i < seq.length; i++) {
        if (seq[i]) { n++; if (i > 0 && seq[i - 1]) adj++; run = 0; }
        else { run++; if (run > longest) longest = run; }
    }
    return { n, adj, longest };
}

// ---- the real season ----
const real = dates.map(d => pack.SHOCKS.some(s => s.counted && s.before === d));
const rs = stats(real);
console.log(`REAL 2016 (Job 32, counted shocks): ${rs.n} news days of ${T} · on turns ${real.map((x, i) => x ? i + 1 : null).filter(Boolean).join(", ")}`);
console.log(`  back-to-back news days ${rs.adj} · longest quiet stretch ${rs.longest} turns · density ${(rs.n / T).toFixed(3)} (target ${TARGET.toFixed(3)})`);
if (rs.n !== pack.SHOCK_TARGET.shocks || T !== pack.SHOCK_TARGET.dates) {
    console.log("  ⚠ the shock calendar does not reproduce the ruled 7-of-22 — check pack-2016.js"); process.exit(1);
}
console.log("");

// ---- candidate climates, every one at density 7/22 ----
// Given stay, fireHot, fireQuiet: hot share h solves h·fH + (1−h)·fQ = TARGET; then q→h = (1−stay)·h/(1−h).
function climate(stay, fH, fQ) {
    const h = (TARGET - fQ) / (fH - fQ);
    return { stay, fH, fQ, toHot: fH === fQ ? 0.5 : (1 - stay) * h / (1 - h) };
}
const rows = [
    ["flat coin (no weather)      ", climate(0.5, TARGET, TARGET)],
    ["mild   stay .60  .55 / .20  ", climate(0.60, 0.55, 0.20)],
    ["medium stay .70  .65 / .15  ", climate(0.70, 0.65, 0.15)],
    ["strong stay .80  .80 / .10  ", climate(0.80, 0.80, 0.10)]
];
const pct = (arr, v) => (100 * arr.filter(x => x <= v).length / arr.length).toFixed(0);
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
console.log(`${N} simulated seasons each. "2016 sits at" = share of simulated seasons at or below the real value.`);
console.log(`${"climate".padEnd(29)} news/season   sd   ≤3 days  ≥11 days  back-to-back (2016 sits at)  longest quiet (2016 sits at)`);
const saved = { a: CFG.EVENT_P_HOT_STAY, b: CFG.EVENT_P_QUIET_TO_HOT, c: CFG.EVENT_P_FIRE_HOT, d: CFG.EVENT_P_FIRE_QUIET };
for (const [label, c] of rows) {
    CFG.EVENT_P_HOT_STAY = c.stay; CFG.EVENT_P_QUIET_TO_HOT = c.toHot; CFG.EVENT_P_FIRE_HOT = c.fH; CFG.EVENT_P_FIRE_QUIET = c.fQ;
    const ns = [], adjs = [], longs = [];
    for (let i = 0; i < N; i++) {
        const dice = makeDice(20160000 + i);
        let cl = null; const seq = [];
        for (let t = 0; t < T; t++) {
            const rng = dice.event(t);
            cl = events.stepClimate(cl, rng());
            seq.push(rng() < events.fireProbability(cl));
        }
        const s = stats(seq); ns.push(s.n); adjs.push(s.adj); longs.push(s.longest);
    }
    const m = mean(ns), sd = Math.sqrt(mean(ns.map(x => (x - m) * (x - m))));
    console.log(`${label} ${m.toFixed(2).padStart(8)}  ${sd.toFixed(2).padStart(5)}  ${(100 * ns.filter(x => x <= 3).length / N).toFixed(0).padStart(6)}%  ${(100 * ns.filter(x => x >= 11).length / N).toFixed(0).padStart(7)}%` +
        `   mean ${mean(adjs).toFixed(2)}  (${pct(adjs, rs.adj).padStart(3)}%)            median ${med(longs)}  (${pct(longs, rs.longest).padStart(3)}%)` +
        `     → stay ${c.stay.toFixed(2)} · quiet→hot ${c.toHot.toFixed(4)} · fire ${c.fH.toFixed(3)} / ${c.fQ.toFixed(3)}`);
}
CFG.EVENT_P_HOT_STAY = saved.a; CFG.EVENT_P_QUIET_TO_HOT = saved.b; CFG.EVENT_P_FIRE_HOT = saved.c; CFG.EVENT_P_FIRE_QUIET = saved.d;
console.log("");
console.log(`ON DISK (config-play.js): stay ${CFG.EVENT_P_HOT_STAY} · quiet→hot ${CFG.EVENT_P_QUIET_TO_HOT} · fire ${CFG.EVENT_P_FIRE_HOT} / ${CFG.EVENT_P_FIRE_QUIET} → long-run density ${events.expectedDensity().toFixed(4)} (target ${TARGET.toFixed(4)}) = ${(events.expectedDensity() * T).toFixed(2)} news days a season`);
