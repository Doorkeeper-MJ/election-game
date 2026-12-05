/* ============================================================
   verify-events.js — GATE E: the events system's own acceptance gate
   (v2 step 3 — spec §2.1 as ruled by MJ 2026-11-01 / 2026-12-04, and
   v3 ruling 4 of 2026-12-05: a year tag and a strength-of-evidence tag
   on every card).

    1  THE MASTER DECK — all 30 prototype kinds are present, nothing
       cut, tiers and effect sizes unchanged from the parked prototype
       deck (read live from scripts/data/eventsDeck.js); every card
       carries a year tag and an evidence tag from the four-word scale;
       a tag above "unsupported" without a source is REFUSED.
    2  THE 2016 HAND — every master card is either in the hand or
       listed ineligible with a reason; 2016 does not draw 5, 11, 12,
       24, 25; cards 1 and 17 read "the establishment candidate".
    3  THE 2016 PACK — ages as ruled (Bush 62); the shock calendar
       reproduces "7 of 22"; model/ carries no age and has no diff.
    4  FROZEN — under frozen-2016 no event fires, nothing is drawn,
       and Gate A's numbers stand.
    5  THE DICE — the event step moves zero contest dice; a season
       replays exactly; the PATTERN of news days is a pure function of
       the seed, identical whatever the player does.
    6  THE FIRE RATE — fitted to 7 news days in 22 (±0.5 across many
       seeds) and BURSTY: news is likelier the turn after news.
    7  THE LEDGER — every polling point and every unit of cash the news
       moved is on the result: start + news = end. Momentum never
       leaves the band.
    8  THE DRAW — no card fires twice in a season; no ineligible card
       ever fires; debates stay locked.
    9  THE PLAYER IS NOT EXEMPT — single-target random cards land on
       the player at the same odds as on everyone else.
   10  PROVENANCE — a scandal's truth is on nothing the newsroom sees
       until the race learns it; every scandal resolves in 1–2 turns;
       a dirty trick returns its share and whiffs on the rival who
       gained; bad reporting is corrected; a true story sticks.
   11  TEFLON — the same card costs Trump less than Rubio, by exactly
       the authenticity × strength transform.
   12  CARD 30 — rare; never the player; never the delegate leader;
       old enough; the exit conserves polling.
   13  THE LEADER'S FLOOR — MJ's one exception. A TRUE black-swan
       scandal on the delegate leader switches the floor off for that
       turn and CAN shut him out; a dirty trick, bad reporting, or a
       smaller true scandal cannot; no leader is ever zeroed otherwise.
   14  COUNTERFACTUAL HONESTY — with news firing, a no-move season
       still measures zero effect in every contest.

   Usage:  node verify-events.js      Exit 0 = PASS, 1 = FAIL.
   ============================================================ */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execSync } = require("child_process");
const { candidates2016, calendar2016 } = require("../model/data-2016.js");
const { newGame } = require("./src/gameState.js");
const { resolveTurn } = require("./src/turnLoop.js");
const CFG = require("./src/config-play.js");
const DECK = require("./src/events/masterDeck.js");
const EVIDENCE = require("./src/events/evidence.js");
const PACK = require("./src/events/pack-2016.js");
const events = require("./src/events/events.js");
const dropouts = require("./src/cluster/dropouts.js");

let pass = true;
const fails = [];
function check(cond, label) { if (!cond) { pass = false; fails.push(label); } return !!cond; }
function verdict(ok, msgPass, msgFail) { console.log(ok ? `  PASS — ${msgPass}` : `  FAIL — ${msgFail || msgPass}`); }
const last = n => n.split(" ").pop();
const MAX_PER_STATE = Math.floor(CFG.MAX_POLL_BUMP / CFG.POLL_BUMP_PER_EFFORT);
function allIn(g) {
    const turn = g.turns[g.turnIndex];
    const effort = {}; let left = CFG.EFFORT_POOL;
    for (const c of turn.contests.slice().sort((a, b) => b.delegates - a.delegates)) {
        if (left <= 0) break;
        const pts = Math.min(MAX_PER_STATE, left); effort[c.state] = pts; left -= pts;
    }
    return { effort, emphasis: 4, spend: 0 };
}
function play(playerId, seed, profile, moveFn) {
    const g = newGame(playerId, seed, profile);
    const results = [];
    while (g.turnIndex < g.turns.length) results.push(resolveTurn(g, moveFn ? moveFn(g) : null));
    return { g, results };
}

// ================= 1. THE MASTER DECK =================
console.log("1) THE MASTER DECK — 30 kinds, nothing cut, every card tagged:");
const sandbox = {};
sandbox.window = sandbox;                       // the prototype file writes window.EG and then reads the bare global EG
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "scripts", "data", "eventsDeck.js"), "utf8"), sandbox);
const proto = sandbox.window.EG.data.events;
let portOk = proto.length === 30 && DECK.KINDS.length === 30;
const portDiffs = [];
for (const p of proto) {
    const k = DECK.KINDS.find(x => x.id === p.id);
    if (!k) { portOk = false; portDiffs.push(`kind ${p.id} missing`); continue; }
    const m = p.mechanic;
    const same = (blk, pb) => (!blk && !pb) || (blk && pb && (blk.polling || 0) === (pb.pollingDelta || 0) && (blk.momentum || 0) === (pb.momentumDelta || 0) && (blk.cash || 0) === (pb.cpDelta || 0));
    if (k.name !== p.name || k.category !== p.category || k.tier !== m.tier || !same(k.primary, m.primary) || !same(k.secondary, m.secondary) || !!k.forceExit !== !!m.forceDropout) {
        portOk = false; portDiffs.push(`kind ${p.id} "${p.name}" differs from the prototype`);
    }
}
const ids = DECK.MASTER.map(c => c.id);
check(portOk && new Set(ids).size === ids.length, "master deck does not match the prototype's 30 kinds: " + portDiffs.slice(0, 3).join("; "));
verdict(portOk, `all 30 prototype kinds present with the prototype's names, tiers and effect sizes (read live from scripts/data/eventsDeck.js); ${proto.filter(p => p.mechanic.tier === "black_swan").length} black swans; ids unique.`, portDiffs[0]);

const yearTagOk = DECK.MASTER.every(c => c.cycle === "any" || Number.isInteger(c.cycle));
const built = DECK.buildHand(PACK);
const handTagOk = built.hand.every(c => c.cycle === 2016 && EVIDENCE.STRENGTHS.indexOf(c.evidence.strength) !== -1 && "source" in c.evidence);
const audit = EVIDENCE.audit();
check(yearTagOk && handTagOk && audit.length === 0, "a card is missing its year tag or evidence tag: " + audit.slice(0, 2).join("; "));
const cnt = EVIDENCE.counts(2016);
console.log(`  evidence tags, 2016: clear ${cnt.clear} · probable ${cnt.probable} · possible ${cnt.possible} · unsupported ${cnt.unsupported}`);
verdict(yearTagOk && handTagOk && audit.length === 0, "every master card carries a year tag; every card in the 2016 hand is stamped cycle 2016 and carries an evidence tag from clear / probable / possible / unsupported.", audit[0] || "tag missing");
// the audit has teeth: an unsourced upgrade is refused
const keep = EVIDENCE.BY_KIND[6];
EVIDENCE.BY_KIND[6] = { strength: "clear" };
const refused1 = EVIDENCE.audit().length > 0;
EVIDENCE.BY_KIND[6] = { strength: "certain", source: "x", checked: "y" };
const refused2 = EVIDENCE.audit().length > 0;
EVIDENCE.BY_KIND[6] = { strength: "probable", source: "A. Author, Title, 2020", checked: "test, 2026-12-05" };
const accepted = EVIDENCE.audit().length === 0 && EVIDENCE.lookup(2016, 6).strength === "probable";
EVIDENCE.BY_KIND[6] = keep;
check(refused1 && refused2 && accepted && EVIDENCE.audit().length === 0, "evidence audit does not refuse an unsourced or unknown tag, or refuses a sourced one");
verdict(refused1 && refused2 && accepted, "the audit refuses \"clear\" with no source and a word off the scale, and accepts a sourced \"probable\" — a tag can only be raised with a citation.", "evidence audit has no teeth");
console.log("");

// ================= 2. THE 2016 HAND =================
console.log("2) THE 2016 HAND — the cycle selects from the master; nothing is cut:");
const inel = built.ineligible.map(x => x.id).sort((a, b) => a - b);
const wantInel = [1, 5, 11, 12, 17, 24, 25];   // 1 and 17 set aside for 2016 by MJ, 2026-12-05
const partition = built.hand.length + built.ineligible.length === DECK.MASTER.length
    && built.hand.every(c => inel.indexOf(c.id) === -1);
const inelOk = JSON.stringify(inel) === JSON.stringify(wantInel) && built.ineligible.every(x => x.reason && x.reason.length > 10);
check(partition && inelOk, `2016 hand wrong: ineligible ${inel.join(",")} (want ${wantInel.join(",")})`);
for (const x of built.ineligible) console.log(`  not drawn in 2016 — ${String(x.id).padStart(2)} ${x.name}: ${x.reason}`);
verdict(partition && inelOk, `${built.hand.length} cards in the 2016 hand + ${built.ineligible.length} ineligible = ${DECK.MASTER.length}; every ineligible card says why.`, "partition / reasons wrong");
const c1 = Object.assign({}, DECK.MASTER.find(c => c.id === 1), { resolver: "establishment" }), c17 = c1;   // set aside in 2016; the reading is still tested for when a card uses it
const gEst = newGame("R16-2", 1, "v2-2016");
const estTarget = events.resolveTargets(c1, gEst, () => 0.5).primary[0];
const lowestAxis = gEst.field.slice().sort((a, b) => a.calib.issues[4] - b.calib.issues[4])[0];
const gEst2 = newGame("R16-2", 1, "v2-2016");
const bush = gEst2.field.find(c => c.id === "R16-5"); if (bush) bush.active = false;
const est2 = events.resolveTargets(c1, Object.assign(gEst2, {}), () => 0.5).primary[0];
const orderOk = !!est2 && est2.id === "R16-7";           // MJ 2026-12-05: after Bush, Christie (not Kasich)
const estOk = c1.resolver === "establishment" && c17.resolver === "establishment" && estTarget === lowestAxis && orderOk;
console.log(`  establishment order (MJ): day one ${estTarget.name}; with Bush out, ${est2 ? est2.name : "nobody"}`);
check(estOk, "cards 1 / 17 do not land on the establishment candidate");
verdict(estOk, `the establishment reading (cards 1 and 17 are set aside in 2016) finds — on day one that is ${estTarget.name} (lowest on the pack's own Establishment axis).`, "establishment reading wrong");
console.log("");

// ================= 3. THE 2016 PACK =================
console.log("3) THE 2016 PACK — ages, the shock calendar, model/ untouched:");
const RULED_AGES = { "Donald Trump": 69, "Ben Carson": 64, "John Kasich": 63, "Jeb Bush": 62, "Mike Huckabee": 60, "Chris Christie": 53, "Rand Paul": 53, "Ted Cruz": 45, "Marco Rubio": 44 };
const agesOk = candidates2016.every(c => PACK.AGES[c.id] === RULED_AGES[c.name]) && Object.keys(PACK.AGES).length === 9;
const noAgeInModel = candidates2016.every(c => c.age === undefined);
check(agesOk && noAgeInModel, "ages do not match the ruled table, or an age leaked into model/");
verdict(agesOk && noAgeInModel, "nine ages match the 2026-12-04 verified table (Bush 62); the frozen model pack carries no age field.", "ages wrong");
const dates = [...new Set(calendar2016.map(c => c.date))];
const counted = PACK.SHOCKS.filter(s => s.counted);
const shockDates = new Set(counted.map(s => s.before));
const shocksOk = dates.length === 22 && counted.length === 7 && shockDates.size === 7 && counted.every(s => dates.indexOf(s.before) !== -1 && s.date < s.before)
    && PACK.SHOCKS.filter(s => !s.counted).every(s => s.date === s.before)
    && PACK.SHOCK_TARGET.shocks === 7 && PACK.SHOCK_TARGET.dates === 22;
check(shocksOk, "the shock calendar does not reproduce 7 of 22");
verdict(shocksOk, `the Job 32 shock calendar puts ${counted.length} shocks before ${shockDates.size} distinct contest dates of ${dates.length} (same-day shocks listed, not counted) — MJ's "Fit to 7".`, "shock calendar wrong");
let modelClean = null;
try { execSync("git diff --quiet HEAD -- model", { cwd: path.join(__dirname, ".."), stdio: "ignore" }); modelClean = true; } catch (e) { modelClean = e.status === 1 ? false : null; }
check(modelClean !== false, "model/ has uncommitted changes — the engine is frozen");
console.log(modelClean === null ? "  SKIP — git not available; model/ diff not checked here (Gate A is the proof)." : (modelClean ? "  PASS — model/ has no diff against HEAD." : "  FAIL — model/ has been edited."));
console.log("");

// ================= 4. FROZEN =================
console.log("4) FROZEN — frozen-2016 never sees an event:");
const fr = play("R16-2", 20160201, "frozen-2016", null);
const frozenQuiet = fr.results.every(r => r.event === null && r.eventFollowUps.length === 0) && fr.g.eventState === null;
const tbl = {}; for (const c of fr.g.field) if (c.delegates > 0) tbl[c.name] = c.delegates;
const gateA = tbl["Donald Trump"] === 1327 && tbl["Ted Cruz"] === 978 && tbl["Ben Carson"] === 150 && tbl["Marco Rubio"] === 16 && Object.keys(tbl).length === 4;
const demoFrozen = events.demo(newGame("R16-2", 1, "frozen-2016"), 6, {});
check(frozenQuiet && gateA && demoFrozen === null, "frozen-2016 fired an event or drifted from Gate A");
verdict(frozenQuiet && gateA && demoFrozen === null, "22 turns, no event, no deck built, a forced card refused, and the season is Gate A's: Trump 1327 / Cruz 978 / Carson 150 / Rubio 16.", "frozen-2016 touched");
console.log("");

// ================= 5. THE DICE =================
console.log("5) THE DICE — the news moves no contest dice, replays exactly, and its timing ignores the player:");
let diceMoved = 0, diceTurns = 0;
for (let i = 0; i < 20; i++) {
    const g = newGame("R16-2", 20160400 + i, "v2-2016");
    for (let t = 0; t < g.turns.length; t++) {
        const s0 = JSON.stringify(g.dice.contest.getState());
        events.apply(g);
        if (JSON.stringify(g.dice.contest.getState()) !== s0) diceMoved++;
        g.turnIndex++; diceTurns++;
    }
}
check(diceMoved === 0, "the event step consumed contest dice");
verdict(diceMoved === 0, `${diceTurns} event steps across 20 seeds: the contest stream's state never moved.`, `${diceMoved} event steps moved the contest dice`);
let replayOk = true, patternOk = true, anyNews = 0;
for (let i = 0; i < 30; i++) {
    const a = play("R16-2", 20160500 + i, "v2-2016", null), b = play("R16-2", 20160500 + i, "v2-2016", null);
    if (JSON.stringify(a.results) !== JSON.stringify(b.results)) replayOk = false;
    const c = play("R16-2", 20160500 + i, "v2-2016", allIn);
    const d = play("R16-1", 20160500 + i, "v2-2016", null);
    const pat = x => x.g.eventState.trail.map(t => t.climate[0] + (t.newsDay ? "1" : "0")).join("");
    if (pat(a) !== pat(c) || pat(a) !== pat(d)) patternOk = false;
    anyNews += a.results.filter(r => r.event).length;
}
check(replayOk && patternOk && anyNews > 0, "events are not a pure function of the seed");
verdict(replayOk, "30 seasons replayed: every result identical, event for event.", "a season did not replay");
verdict(patternOk, "the weather and the news days are identical for a hands-off Cruz, an all-in Cruz and a hands-off Trump on the same seed — the player cannot move WHEN news breaks.", "the player's moves changed the news calendar");
console.log("");

// ================= the big sample (checks 6–10, 12–14) =================
const N = 600;
const sample = [];
for (let i = 0; i < N; i++) sample.push(play("R16-2", 20170000 + i, "v2-2016", null));

// ================= 6. THE FIRE RATE =================
console.log(`6) THE FIRE RATE — fitted to 7 news days in 22, and bursty (${N} seasons):`);
let evTotal = 0;
const afterNews = [0, 0], afterQuiet = [0, 0];
const perSeason = [];
for (const s of sample) {
    const tr = s.g.eventState.trail;
    const n = s.results.filter(r => r.event).length; evTotal += n; perSeason.push(n);
    for (let t = 1; t < tr.length; t++) {
        const bucket = tr[t - 1].newsDay ? afterNews : afterQuiet;
        bucket[1]++; if (tr[t].newsDay) bucket[0]++;
    }
}
const meanEv = evTotal / N;
const density = events.expectedDensity();
const pAfterNews = afterNews[0] / afterNews[1], pAfterQuiet = afterQuiet[0] / afterQuiet[1];
const rateOk = Math.abs(meanEv - 7) <= 0.5 && Math.abs(density - 7 / 22) < 0.005;
const burstOk = pAfterNews > pAfterQuiet + 0.05;
check(rateOk, `fire rate off: ${meanEv.toFixed(2)} events/season, density ${density.toFixed(4)}`);
check(burstOk, "the news is not bursty");
console.log(`  ${meanEv.toFixed(2)} events/season (min ${Math.min(...perSeason)}, max ${Math.max(...perSeason)}) · configured long-run density ${density.toFixed(4)} vs 7/22 = ${(7 / 22).toFixed(4)}`);
verdict(rateOk, "the season averages 7 news days in 22, the density MJ ruled.", "not fitted to 7");
verdict(burstOk, `news the turn after news ${(100 * pAfterNews).toFixed(0)}% of the time; after a quiet turn ${(100 * pAfterQuiet).toFixed(0)}% — it comes in bursts, not on a flat coin.`, "flat");
console.log("");

// ================= 7. THE LEDGER =================
console.log("7) THE LEDGER — every point and every unit of cash the news moved is on the result:");
const ledgerBreaks = [];
let bandBreaks = 0;
for (let i = 0; i < 120; i++) {
    const g = newGame("R16-2", 20170000 + i, "v2-2016");
    const p0 = {}, k0 = {};
    for (const c of g.field) { p0[c.id] = c.polling; k0[c.id] = c.cash; }
    let newsPoll = 0; const newsCash = {};
    while (g.turnIndex < g.turns.length) {
        const r = resolveTurn(g, null);
        if (r.event) for (const t of r.event.targets) { if (!t.exited) newsPoll += t.polling; newsCash[t.id] = (newsCash[t.id] || 0) + (t.cash || 0); }
        for (const f of r.eventFollowUps) newsPoll += f.returned.polling + (f.whiff ? f.whiff.polling : 0);
        for (const c of g.field) if (Math.abs(c.momentum) > CFG.MOMENTUM_CAP + 1e-9) bandBreaks++;
    }
    const start = Object.values(p0).reduce((s, x) => s + x, 0), end = g.field.reduce((s, c) => s + c.polling, 0);
    if (Math.abs(start + newsPoll - end) > 0.01) ledgerBreaks.push(`seed ${g.seed}: polling ${start} + news ${newsPoll.toFixed(3)} ≠ ${end.toFixed(3)}`);
    for (const c of g.field) if (Math.abs(k0[c.id] + (newsCash[c.id] || 0) - c.cash) > 1e-9) ledgerBreaks.push(`seed ${g.seed}: ${c.name} cash off the books`);
    if (g.field.some(c => c.polling < 0)) ledgerBreaks.push(`seed ${g.seed}: negative polling`);
}
check(ledgerBreaks.length === 0 && bandBreaks === 0, "event ledger broken: " + ledgerBreaks.slice(0, 2).join(" | "));
verdict(ledgerBreaks.length === 0 && bandBreaks === 0, `120 hands-off seasons: start + recorded news = end for polling (±0.01) and for every candidate's cash; no polling below zero; momentum inside ±${CFG.MOMENTUM_CAP} after every turn.`, ledgerBreaks[0] || `${bandBreaks} momentum band breaches`);
console.log("");

// ================= 8. THE DRAW =================
console.log("8) THE DRAW — without replacement, from the 2016 hand only:");
let repeats = 0, illegal = 0; const seen = {}; const tierN = { minor: 0, major: 0, black_swan: 0 };
for (const s of sample) {
    const got = new Set();
    for (const r of s.results) if (r.event) {
        if (got.has(r.event.cardId)) repeats++; got.add(r.event.cardId);
        if (wantInel.indexOf(r.event.cardId) !== -1) illegal++;
        seen[r.event.cardId] = (seen[r.event.cardId] || 0) + 1; tierN[r.event.tier]++;
        if (r.event.cycle !== 2016 || !r.event.evidence || EVIDENCE.STRENGTHS.indexOf(r.event.evidence.strength) === -1) illegal++;
    }
}
const neverSeen = built.hand.filter(c => !seen[c.id]).map(c => c.id);
check(repeats === 0 && illegal === 0 && neverSeen.length === 0, `draw broken: repeats ${repeats}, illegal ${illegal}, never drawn ${neverSeen.join(",")}`);
console.log(`  ${evTotal} cards fired: minor ${tierN.minor} · major ${tierN.major} · black swan ${tierN.black_swan} · debate cards (11, 12) fired: ${(seen[11] || 0) + (seen[12] || 0)}`);
verdict(repeats === 0 && illegal === 0 && neverSeen.length === 0, "no card twice in a season; no ineligible card ever; every fired card carries cycle 2016 and an evidence tag; all 25 hand cards were drawn somewhere; debates stay locked.", "draw rules broken");
console.log("");

// ================= 9. THE PLAYER IS NOT EXEMPT =================
console.log("9) THE PLAYER IS NOT EXEMPT — same odds as everyone (MJ, 2026-11-01):");
const randomIds = new Set(built.hand.filter(c => c.resolver === "random_active").map(c => c.id));
let onPlayer = 0, expected = 0, randomFired = 0, badOnPlayer = 0;
for (const s of sample) {
    for (const r of s.results) if (r.event && randomIds.has(r.event.cardId)) {
        const t = r.event.turnIndex;
        const live = 9 - s.g.exits.filter(x => x.turnIndex <= t).length;
        const prim = r.event.targets.find(x => x.role === "primary");
        randomFired++; expected += 1 / live;
        if (prim.is_player) { onPlayer++; if (prim.polling < 0) badOnPlayer++; }
    }
}
const exemptOk = randomFired > 500 && Math.abs(onPlayer - expected) / expected < 0.15 && badOnPlayer > 0;
check(exemptOk, `player odds off: hit ${onPlayer}, expected ${expected.toFixed(1)}`);
verdict(exemptOk, `${randomFired} random single-target cards: the player took ${onPlayer}, the even-odds expectation is ${expected.toFixed(1)}; ${badOnPlayer} of them were bad news.`, "player is shielded or singled out");
console.log("");

// ================= 10. PROVENANCE =================
console.log("10) PROVENANCE — true, dirty trick, or bad reporting; hidden until the race learns it:");
let leaks = 0, scandalsFired = 0, lateOrEarly = 0, unresolvedAtEnd = 0;
const resolved = { confirmed: 0, unravelled: 0, corrected: 0 };
for (const s of sample) {
    for (const r of s.results) {
        if (r.event) {
            const text = JSON.stringify(r.event).toLowerCase();
            if (text.indexOf("provenance") !== -1 || text.indexOf("dirty") !== -1 || text.indexOf("bad_reporting") !== -1) leaks++;
            if (r.event.is_scandal) scandalsFired++;
        }
    }
    s.results.forEach((r, t) => {
        for (const f of r.eventFollowUps) {
            resolved[f.type]++;
            const lag = t - f.firedTurn;
            if (lag < 1 || lag > 2 || (f.type === "corrected" && lag !== 1)) lateOrEarly++;
        }
    });
    unresolvedAtEnd += s.g.eventState.pending.length;
}
const totalRes = resolved.confirmed + resolved.unravelled + resolved.corrected;
const shareTrue = resolved.confirmed / totalRes, shareTrick = resolved.unravelled / totalRes;
const provOk = leaks === 0 && lateOrEarly === 0 && totalRes + unresolvedAtEnd === scandalsFired
    && Math.abs(shareTrue - CFG.SCANDAL_P_TRUE) < 0.06 && Math.abs(shareTrick - CFG.SCANDAL_P_DIRTY_TRICK) < 0.06;
check(provOk, `provenance broken: leaks ${leaks}, mistimed ${lateOrEarly}, fired ${scandalsFired} vs resolved ${totalRes}+${unresolvedAtEnd}, true ${shareTrue.toFixed(2)}, trick ${shareTrick.toFixed(2)}`);
console.log(`  ${scandalsFired} scandals: true ${resolved.confirmed} (${(100 * shareTrue).toFixed(0)}%) · dirty trick ${resolved.unravelled} (${(100 * shareTrick).toFixed(0)}%) · bad reporting ${resolved.corrected} · still unknown at season's end ${unresolvedAtEnd}`);
verdict(provOk, "the event the newsroom sees never carries the truth; every scandal resolves 1–2 turns later (a correction always next turn); the mix matches the configured odds.", "provenance rules broken");

// The arithmetic, on a card fired by hand: "Opposition Research Drop" on Rubio, with each truth.
// The follow-up is resolved in isolation (deck emptied so nothing else can fire that turn).
function scandalCase(provenance) {
    const g = newGame("R16-2", 99, "v2-2016");
    const target = g.field.find(c => c.id === "R16-3");
    const before = { p: target.polling, m: target.momentum };
    const fired = events.demo(g, 6, { targetId: "R16-3", provenance: provenance });
    const hit = fired.event.targets[0];
    const pend = g.eventState.pending[0];
    const gainer = g.field.find(c => c.id === pend.gainerId);
    const gBefore = { p: gainer.polling, m: gainer.momentum };
    pend.dueTurn = 0;
    g.eventState.deck = [];
    const fu = events.apply(g).followUps[0];
    return { hit, fu, target, before, gainer, gBefore };
}
let arithOk = true; const arithNotes = [];
try {
    const T = scandalCase("true");
    if (!(T.fu.type === "confirmed" && T.fu.returned.polling === 0 && T.fu.whiff === null && Math.abs(T.target.polling - (T.before.p + T.hit.polling)) < 1e-9)) arithOk = false;
    arithNotes.push(`true story on Rubio: hit ${T.hit.polling.toFixed(2)}, nothing back`);
    const D = scandalCase("dirty_trick");
    const wantBack = -D.hit.polling * CFG.SCANDAL_RETURN_DIRTY_TRICK;
    if (!(D.fu.type === "unravelled" && Math.abs(D.fu.returned.polling - wantBack) < 1e-9 && D.fu.whiff && D.fu.whiff.id === D.gainer.id
        && Math.abs(D.gainer.polling - (D.gBefore.p - CFG.SCANDAL_WHIFF_POLLING)) < 1e-9)) arithOk = false;
    arithNotes.push(`dirty trick: ${D.fu.returned.polling.toFixed(2)} back (${100 * CFG.SCANDAL_RETURN_DIRTY_TRICK}%), whiff on ${last(D.gainer.name)} ${D.fu.whiff.polling.toFixed(1)}`);
    const B = scandalCase("bad_reporting");
    const wantBackB = -B.hit.polling * CFG.SCANDAL_RETURN_BAD_REPORTING;
    if (!(B.fu.type === "corrected" && Math.abs(B.fu.returned.polling - wantBackB) < 1e-9 && B.fu.whiff === null)) arithOk = false;
    arithNotes.push(`bad reporting: ${B.fu.returned.polling.toFixed(2)} back (${100 * CFG.SCANDAL_RETURN_BAD_REPORTING}%), no whiff`);
} catch (e) { arithOk = false; arithNotes.push("threw: " + e.message); }
check(arithOk, "provenance arithmetic wrong: " + arithNotes.join(" | "));
console.log("  " + arithNotes.join(" · "));
verdict(arithOk, "a true story returns nothing; a dirty trick returns its share and whiffs on the rival nearest the target; bad reporting returns near all of it and blames nobody.", "follow-up arithmetic wrong");
console.log("");

// ================= 11. TEFLON =================
console.log("11) TEFLON — damage absorbed = authenticity × strength, from the frozen pack (MJ: \"almost unscathed\"):");
function hitOn(id) {
    const g = newGame("R16-2", 7, "v2-2016");
    return events.demo(g, 6, { targetId: id, provenance: "true" }).event.targets[0];
}
const hT = hitOn("R16-1"), hR = hitOn("R16-3");
const trump = candidates2016.find(c => c.id === "R16-1"), rubio = candidates2016.find(c => c.id === "R16-3");
const wantT = CFG.EVENT_TEFLON_MAX * trump.calib.authenticity * trump.calib.strength / 100;
const wantR = CFG.EVENT_TEFLON_MAX * rubio.calib.authenticity * rubio.calib.strength / 100;
const base = -4 * CFG.EVENT_POLL_SCALE;
const teflonOk = Math.abs(hT.polling - base * (1 - wantT)) < 1e-9 && Math.abs(hR.polling - base * (1 - wantR)) < 1e-9 && Math.abs(hT.polling) < Math.abs(hR.polling);
// a GAIN is never shaved, and a non-scandal hit is never absorbed
const gain = events.demo(newGame("R16-2", 7, "v2-2016"), 13, { targetId: "R16-1" }).event.targets[0];
const cog = events.demo(newGame("R16-2", 7, "v2-2016"), 28, {}).event.targets[0];
const teflonScope = Math.abs(gain.polling - 3 * CFG.EVENT_POLL_SCALE) < 1e-9 && gain.teflon === 0 && cog.teflon === 0 && Math.abs(cog.polling - (-2 * CFG.EVENT_POLL_SCALE)) < 1e-9;
check(teflonOk && teflonScope, "Teflon transform wrong");
console.log(`  "Opposition Research Drop" (${base.toFixed(1)} polling before Teflon): Trump (auth ${trump.calib.authenticity} × str ${trump.calib.strength}) absorbs ${(100 * wantT).toFixed(0)}% → ${hT.polling.toFixed(2)} · Rubio (${rubio.calib.authenticity} × ${rubio.calib.strength}) absorbs ${(100 * wantR).toFixed(0)}% → ${hR.polling.toFixed(2)}`);
verdict(teflonOk && teflonScope, "exactly the transform of the existing calibration numbers — no invented rating; it shaves scandal damage only (never a gain, never a non-scandal card).", "Teflon wrong");
console.log("");

// ================= 12. CARD 30 =================
console.log("12) CARD 30 — the health withdrawal: rare, never the player, never the leader:");
let health = 0;
const healthBreaks = [];
const c30 = built.hand.find(c => c.id === 30);
function auditHealth(s) {
    for (const r of s.results) if (r.event && r.event.cardId === 30) {
        health++;
        const x = r.exits.find(e => e.reason === "health");
        if (!x) { healthBreaks.push("no exit record"); continue; }
        if (x.id === s.g.playerId) healthBreaks.push("the PLAYER was withdrawn");
        if ((PACK.AGES[x.id] || 0) < CFG.EVENT_HEALTH_EXIT_MIN_AGE) healthBreaks.push(`${x.name} is under ${CFG.EVENT_HEALTH_EXIT_MIN_AGE}`);
        if (Math.abs(x.flows.reduce((a, f) => a + f.amount, 0) - x.polling) > 0.05) healthBreaks.push("flows do not sum");
        const cand = s.g.field.find(c => c.id === x.id);
        if (cand.active !== false || cand.polling !== 0) healthBreaks.push("candidate still live");
    }
}
for (const s of sample) auditHealth(s);
// played AS the oldest candidates, so the card's natural targets include the player
let asOld = 0;
for (const pid of ["R16-6", "R16-4", "R16-5", "R16-9"]) {
    for (let i = 0; i < 150; i++) {
        const s = play(pid, 20180000 + i, "v2-2016", null);
        auditHealth(s); asOld++;
        if (s.g.exits.some(x => x.id === pid)) healthBreaks.push(`player ${pid} exited`);
    }
}
// the resolver, directly, from every seat and at many moments: never the player, never the leader
let resolverBreaks = 0, resolverCalls = 0;
for (const cand of candidates2016) {
    const g = newGame(cand.id, 20160201, "v2-2016");
    while (g.turnIndex < 8) {
        const t = events.resolveTargets(c30, g, () => 0.5).primary[0];
        resolverCalls++;
        const leader = dropouts.leaderOf(dropouts.liveField(g.field));
        if (t && (t.id === g.playerId || t === leader || t.active === false)) resolverBreaks++;
        resolveTurn(g, null);
    }
}
const healthShare = sample.filter(s => s.results.some(r => r.event && r.event.cardId === 30)).length / N;
const healthOk = healthBreaks.length === 0 && resolverBreaks === 0 && health > 0 && healthShare <= 0.08;
check(healthOk, `card 30 broken: ${healthBreaks.slice(0, 2).join("; ")} · resolver breaks ${resolverBreaks} · share ${healthShare}`);
console.log(`  ${health} health withdrawals in ${N + asOld} seasons (${(100 * healthShare).toFixed(1)}% of the ${N}-season sample; ceiling 8%) · resolver probed ${resolverCalls} times from all nine seats`);
verdict(healthOk, "very rare; never the player (even playing the oldest candidates); never the delegate leader; aged 60 or over; the exit runs step 2's redistribution and conserves.", healthBreaks[0] || "card 30 rules broken");
console.log("");

// ================= 13. THE LEADER'S FLOOR =================
console.log("13) THE LEADER'S FLOOR — only a TRUE black-swan scandal on the leader may break it (MJ, 2026-11-01):");
// (a) in play: across the sample, every leader-zero contest sits under an override record
let zeroByMomentum = 0, zeroByEvent = 0, breaks = 0, badBreaks = 0;
for (const s of sample) {
    const held = {}; for (const c of s.g.field) held[c.name] = 0;
    for (const r of s.results) for (const c of r.contests) {
        let best = null, tie = false;
        for (const n of Object.keys(held)) { if (best === null || held[n] > held[best]) { best = n; tie = false; } else if (held[n] === held[best]) tie = true; }
        if (best && held[best] > 0 && !tie && !c.awards.some(a => a.name === best)) { if (c.floorOff === best) zeroByEvent++; else zeroByMomentum++; }
        for (const a of c.awards) held[a.name] += a.delegates;
    }
    for (const b of s.g.eventState.floorBreaks) {
        breaks++;
        const ev = s.g.eventState.log.find(e => e.turnIndex === b.turnIndex && e.cardId === b.cardId);
        if (!ev || ev.tier !== "black_swan" || !ev.is_scandal || ev.targets[0].id !== b.id) badBreaks++;
    }
}
check(zeroByMomentum === 0 && badBreaks === 0, `leader zeroed by momentum ${zeroByMomentum}; bad override records ${badBreaks}`);
verdict(zeroByMomentum === 0 && badBreaks === 0, `${N} natural seasons: the floor was switched off on ${breaks} turns, every one by a black-swan scandal on the leader himself; leader shut out under an override ${zeroByEvent} times; shut out by momentum alone: 0.`, "floor rule broken in play");
// (b) the override can BITE, and nothing weaker can. Find mornings on which step 2's floor is
// holding the leader up (a recorded lift), rewind to that morning, and break the news by hand.
function morningOf(seed, turnIndex) {
    const g = newGame("R16-2", seed, "v2-2016");
    while (g.turnIndex < turnIndex) resolveTurn(g, allIn(g));
    return g;
}
const leaderIn = g => dropouts.leaderOf(dropouts.liveField(g.field));
const zeroed = (r, name) => r.contests.some(c => !c.awards.some(a => a.name === name));
let cases = 0, bitten = 0, offAll = 0, heldTrick = 0, heldSmall = 0, heldBad = 0, cfHonest = true;
for (let i = 0; i < 120 && cases < 12; i++) {
    const seed = 20160200 + i;
    const probe = newGame("R16-2", seed, "v2-2016");
    let found = -1;
    while (probe.turnIndex < probe.turns.length) {
        const r = resolveTurn(probe, allIn(probe));
        if (r.contests.some(c => c.leaderFloor && c.leaderFloor.held && c.leaderFloor.lift > 0)) { found = probe.turnIndex - 1; break; }
    }
    if (found < 0) continue;
    // baseline, hands-off that morning: is the floor what keeps him in?
    const g0 = morningOf(seed, found); const L0 = leaderIn(g0); if (!L0) continue;
    const r0 = resolveTurn(g0, null);
    // a clean case: the floor lifted THE MORNING'S LEADER himself, and he was never shut out
    if (zeroed(r0, L0.name) || !r0.contests.some(c => c.leaderFloor && c.leaderFloor.lift > 0 && c.leaderFloor.name === L0.name)) continue;
    cases++;
    // TRUE black swan (Legal Trouble) on the leader → floor off
    const g1 = morningOf(seed, found); const L1 = leaderIn(g1);
    events.demo(g1, 10, { targetId: L1.id, provenance: "true" });
    const r1 = resolveTurn(g1, null);
    // The override names ONE man for ONE turn. On a multi-state day the lead can change hands
    // mid-turn (Super Tuesday); from then on he is no longer the leader, and step 2's floor
    // protects the NEW leader as usual. So: in every contest he entered as the unique delegate
    // leader his floor must be off and unlifted — and he must be shut out of at least one.
    const heldNow = {}; for (const c of g1.field) heldNow[c.name] = c.delegates;
    for (const c of r1.contests) for (const a of c.awards) heldNow[a.name] -= a.delegates;      // back to this morning
    let offWhileLeader = true;
    for (const c of r1.contests) {
        const top = Math.max(...Object.values(heldNow));
        const tops = Object.keys(heldNow).filter(n => heldNow[n] === top);
        const leadsGoingIn = top > 0 && tops.length === 1 && tops[0] === L1.name;
        if (leadsGoingIn && !(c.floorOff === L1.name && c.leaderFloor === null)) offWhileLeader = false;
        if (!leadsGoingIn && c.floorOff) offWhileLeader = false;                                 // never off for anyone else
        for (const a of c.awards) heldNow[a.name] += a.delegates;
    }
    if (offWhileLeader) offAll++;                       // THE MECHANISM: the floor is off for the leader, every time
    if (offWhileLeader && zeroed(r1, L1.name)) bitten++; // THE OUTCOME: he is shut out of a state. Not every time:
    // with the floor off he can still clear viability on his own vote share. Until 2026-12-05 this demanded
    // 12/12; that passed only because of which seeds were picked. Setting cards 1 and 17 aside for 2016
    // changed the draws, and 2 of 12 leaders won delegates with no floor. MJ's ruling is that an event CAN
    // shut the leader out, not that it always does. So: off every time, shut out in most.
    if (r1.contests.some(c => c.effect.deltas.some(d => d.delta !== 0))) cfHonest = false;
    // the same card as a DIRTY TRICK → floor holds
    const g2 = morningOf(seed, found); const L2 = leaderIn(g2);
    events.demo(g2, 10, { targetId: L2.id, provenance: "dirty_trick" });
    const r2 = resolveTurn(g2, null);
    if (!zeroed(r2, L2.name) && r2.contests.every(c => !c.floorOff)) heldTrick++;
    // …as BAD REPORTING → floor holds
    const g4 = morningOf(seed, found); const L4 = leaderIn(g4);
    events.demo(g4, 10, { targetId: L4.id, provenance: "bad_reporting" });
    const r4 = resolveTurn(g4, null);
    if (!zeroed(r4, L4.name) && r4.contests.every(c => !c.floorOff)) heldBad++;
    // a TRUE scandal that is not black-swan tier (Opposition Research) → floor holds
    const g3 = morningOf(seed, found); const L3 = leaderIn(g3);
    events.demo(g3, 6, { targetId: L3.id, provenance: "true" });
    const r3 = resolveTurn(g3, null);
    if (!zeroed(r3, L3.name) && r3.contests.every(c => !c.floorOff)) heldSmall++;
}
const overrideOk = cases >= 5 && offAll === cases && bitten * 2 >= cases && heldTrick === cases && heldBad === cases && heldSmall === cases && cfHonest;
check(overrideOk, `floor override wrong: cases ${cases}, floor off ${offAll}, bitten ${bitten}, held (trick ${heldTrick}, bad reporting ${heldBad}, small ${heldSmall}), cf honest ${cfHonest}`);
console.log(`  ${cases} mornings on which step 2's floor was holding the leader up — same seed, same morning, four versions of the news:`);
console.log(`    true black-swan scandal → floor off for the leader: ${offAll}/${cases}; shut out of a state: ${bitten}/${cases}`);
console.log(`    same card, a dirty trick: floor held ${heldTrick}/${cases} · bad reporting: held ${heldBad}/${cases} · a true but smaller scandal: held ${heldSmall}/${cases}`);
verdict(overrideOk, "the exception is exactly as narrow as ruled, and it is applied in the counterfactual too (a no-move turn under an override still measures zero).", "override too wide, too narrow, or not mirrored in the counterfactual");
console.log("");

// ================= 14. COUNTERFACTUAL HONESTY =================
console.log("14) COUNTERFACTUAL HONESTY — the shadow run sees the same news:");
let nonZero = 0, cContests = 0, cEvents = 0;
for (let i = 0; i < 60; i++) {
    for (const r of sample[i].results) {
        if (r.event) cEvents++;
        for (const c of r.contests) { cContests++; if (c.effect.flipped || c.effect.deltas.some(d => d.delta !== 0)) nonZero++; }
    }
}
check(nonZero === 0 && cEvents > 0, `no-move seasons measured ${nonZero} non-zero effects`);
verdict(nonZero === 0 && cEvents > 0, `60 no-move seasons, ${cEvents} events fired, ${cContests} contests: 0 deltas, 0 flips — the gold line never credits the news to the player.`, "the counterfactual saw different news");
console.log("");

if (!pass) { console.log("Failures:"); for (const f of fails) console.log("  - " + f); console.log(""); }
console.log(pass ? "GATE E (EVENTS): PASS" : "GATE E (EVENTS): FAIL");
process.exit(pass ? 0 : 1);
