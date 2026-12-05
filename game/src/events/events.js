/* ============================================================
   events.js — THE EVENT ENGINE (v2 step 3, spec §2.1 as RULED by MJ
   2026-11-01 and 2026-12-04; built for v3 per ruling 4, 2026-12-05).

   Runs once per turn, at the top, after dropouts and before the war
   chest and every contest — and only under a profile with events:
   true. Under frozen-2016 apply() returns nothing and touches nothing.

   EVERY DRAW comes from game.dice.event(turnIndex) — a fresh generator
   per turn, a pure function of (seed, turn). Zero contest dice move.
   The event is applied to the live field BEFORE the legibility
   snapshot, so the counterfactual ("what if I had done nothing this
   turn") sees the same news by construction.

   WHAT HAPPENS, IN ORDER:
     1. THE NEWS CLIMATE (MJ: "randomize… emulate the real world").
        Not a flat coin. A two-state weather — HOT or QUIET — that
        persists from turn to turn; news comes in bursts. The season's
        average is fitted to the verified 2016 record: 7 shocks across
        22 contest dates (MJ, 2026-12-04, "Fit to 7"). The first two
        draws of every turn are the climate and the fire roll, in that
        order, whatever else happens — so the PATTERN of news days is a
        pure function of the seed, identical whatever the player does.
     2. FOLLOW-UPS. Scandals that have come due resolve (below).
     3. THE CARD. On a news day one card is drawn from the cycle's
        hand, weighted by tier, without replacement. A card that finds
        nobody to land on goes back and another is drawn.
     4. THE EFFECT. Persistent on the live field: polling, momentum,
        cash. (The player's levers are pressure applied this turn; an
        event is something that happened to the race.) The player is
        hit at the same odds as everyone.

   SCANDALS — MJ: "the scandal might be really true, or a dirty trick,
   or bad reporting. Some candidates can make it through, almost
   unscathed."
     PROVENANCE. A scandal card carries a hidden truth, drawn here:
       true          the story sticks.
       dirty_trick   it unravels a turn or two later; most of the damage
                     returns, and whoever stood to gain takes a whiff.
       bad_reporting a correction next turn; near-full recovery.
     The hit lands the same night regardless. Nobody — not the result,
     not the newsroom, not the voices — is told the provenance until the
     turn the race learns it (result.eventFollowUps).
     TEFLON. The damage a scandal does is scaled by the target's
     authenticity × strength from the frozen calibration pack — a
     transform of existing data, no new rating.
     THE LEADER'S FLOOR. Step 2's rule (the delegate leader is never
     shut out of a state by momentum) has ONE exception, MJ's: a TRUE,
     black-swan-tier scandal on the delegate leader switches the floor
     off for that turn's contests (floorOff()), in the real run and the
     counterfactual alike.

   CARD 30 (health withdrawal) — kept, black-swan, very rare, NEVER the
   player. The first event to use step 2's exit + redistribution.

   Returns { event, followUps, exits }. All arithmetic is recorded on
   the result so the ledger can be audited (Gate E, Gate D check 4).
   ============================================================ */

const CFG = require("../config-play.js");
const DECK = require("./masterDeck.js");
const PACKS = { 2016: require("./pack-2016.js") };
const dropouts = require("../cluster/dropouts.js");

function enabled(game) {
    return !!(game && game.profile && game.profile.events);
}

function packFor(game) {
    const year = game.profile.cycle;
    const pack = PACKS[year];
    if (!pack) throw new Error(`events: no event pack for cycle ${year}`);
    return pack;
}

/* Lazily built on the first events turn. Lives on the game (it is game
   state: the deck thins, the weather persists, scandals wait). */
function stateOf(game) {
    if (!game.eventState) {
        const pack = packFor(game);
        const built = DECK.buildHand(pack);
        game.eventState = {
            year: pack.year,
            hand: built.hand,                         // the cycle's cards (frozen objects)
            ineligible: built.ineligible,
            deck: built.hand.map(c => c.id),          // ids still to be drawn
            climate: null,                            // "hot" | "quiet" — set on the first turn
            pending: [],                              // scandals whose truth is not yet known
            floorBreaks: [],                          // { turnIndex, id, name, cardId } — the floor override, when earned
            log: [],                                  // every event fired this season
            trail: []                                 // per turn: { turnIndex, climate, newsDay, cardId } — the weather record (gates, sweeps; never shown)
        };
    }
    return game.eventState;
}

/* ---------- the news climate ---------- */
function stationaryHot() {
    const a = CFG.EVENT_P_QUIET_TO_HOT, b = 1 - CFG.EVENT_P_HOT_STAY;
    return a / (a + b);
}
// One step of the weather. Consumes exactly ONE draw.
function stepClimate(prev, r) {
    if (prev === null) return r < stationaryHot() ? "hot" : "quiet";
    if (prev === "hot") return r < CFG.EVENT_P_HOT_STAY ? "hot" : "quiet";
    return r < CFG.EVENT_P_QUIET_TO_HOT ? "hot" : "quiet";
}
function fireProbability(climate) {
    return climate === "hot" ? CFG.EVENT_P_FIRE_HOT : CFG.EVENT_P_FIRE_QUIET;
}
// Long-run share of turns with news — what the fit holds at 7/22.
function expectedDensity() {
    const h = stationaryHot();
    return h * CFG.EVENT_P_FIRE_HOT + (1 - h) * CFG.EVENT_P_FIRE_QUIET;
}

/* ---------- who a card lands on ---------- */
function lanePredicate(lane) {
    return c => {
        const v = c.calib ? c.calib.issues[lane.axis] : null;
        if (v === null || v === undefined) return false;
        return lane.op === ">=" ? v >= lane.value : v <= lane.value;
    };
}
function pick(list, rng) {
    return list.length ? list[Math.floor(rng() * list.length)] : null;
}
function frontrunner(live) {
    return live.slice().sort((a, b) => (b.delegates - a.delegates) || (b.polling - a.polling))[0] || null;
}
function oldest(live, pack) {
    return live.slice().sort((a, b) => (pack.AGES[b.id] || 0) - (pack.AGES[a.id] || 0))[0] || null;
}

// Returns { primary: [], secondary: [] }. `rng` is consumed only by the random resolvers.
function resolveTargets(card, game, rng) {
    const pack = packFor(game);
    const live = dropouts.liveField(game.field);
    const none = { primary: [], secondary: [] };
    const r = card.resolver;
    if (r === "random_active") { const p = pick(live, rng); return { primary: p ? [p] : [], secondary: [] }; }
    if (r === "all_active") return { primary: live, secondary: [] };
    if (r === "frontrunner") { const f = frontrunner(live); return { primary: f ? [f] : [], secondary: [] }; }
    if (r === "frontrunner_vs_rivals") {
        const f = frontrunner(live);
        return f ? { primary: [f], secondary: live.filter(c => c !== f) } : none;
    }
    if (r === "lowest") {
        const l = live.slice().sort((a, b) => a.polling - b.polling)[0];
        return { primary: l ? [l] : [], secondary: [] };
    }
    if (r === "oldest") { const o = oldest(live, pack); return { primary: o ? [o] : [], secondary: [] }; }
    if (r === "establishment") {
        const ax = pack.ESTABLISHMENT_AXIS;
        if (pack.ESTABLISHMENT_ORDER) {                    // the cycle's own ruling wins (2016: MJ, 2026-12-05)
            for (const id of pack.ESTABLISHMENT_ORDER) {
                const hit = live.find(c => c.id === id);
                if (hit) return { primary: [hit], secondary: [] };
            }
        }
        const e = live.slice().sort((a, b) => (a.calib.issues[ax] - b.calib.issues[ax]) || (b.polling - a.polling))[0];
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
        // Card 30. Never the player (MJ). Never the delegate leader (step 2's exit
        // rule, kept here — flagged for MJ). Old enough for the card to be about age.
        const leader = dropouts.leaderOf(live);
        const pool = live.filter(c =>
            c.id !== game.playerId && c !== leader &&
            (pack.AGES[c.id] || 0) >= CFG.EVENT_HEALTH_EXIT_MIN_AGE);
        if (!pool.length || live.length - 1 < CFG.DROPOUT_MIN_FIELD) return none;
        const t = pool.slice().sort((a, b) => (a.momentum - b.momentum) || (a.polling - b.polling))[0];
        return { primary: [t], secondary: [] };
    }
    return none;   // a resolver this cycle cannot run (e.g. random_of_party) — the card misfires
}

/* ---------- applying an effect ---------- */
function teflonOf(c) {
    // 0 (takes the whole hit) … TEFLON_MAX (shrugs most of it off)
    if (!c.calib) return 0;
    return CFG.EVENT_TEFLON_MAX * (c.calib.authenticity * c.calib.strength) / 100;
}
function clampMomentum(game, v) {
    if (!game.profile.momentumBrake) return v;
    return Math.max(-CFG.MOMENTUM_CAP, Math.min(CFG.MOMENTUM_CAP, v));
}
// Apply raw deltas to one candidate; returns what ACTUALLY moved (after floors and the band).
function move(game, c, dPoll, dMom, dCash) {
    const p0 = c.polling, m0 = c.momentum, k0 = c.cash || 0;
    c.polling = Math.max(0, c.polling + dPoll);
    c.momentum = clampMomentum(game, c.momentum + dMom);
    if (dCash) c.cash = Math.max(0, k0 + dCash);
    return { polling: c.polling - p0, momentum: c.momentum - m0, cash: (c.cash || 0) - k0 };
}
function round2(x) { return Math.round(x * 100) / 100; }

function applyBlock(game, card, list, block, role, rng, out) {
    if (!block) return;
    for (const c of list) {
        const sign = card.randomSign ? (rng() < 0.5 ? -1 : 1) : 1;
        let dPoll = (block.polling || 0) * sign * CFG.EVENT_POLL_SCALE;
        let dMom = (block.momentum || 0) * sign * CFG.EVENT_MOM_SCALE;
        const dCash = block.cash || 0;
        let teflon = 0;
        if (card.scandal && role === "primary") {          // Teflon absorbs the DAMAGE, never a gain
            teflon = teflonOf(c);
            if (dPoll < 0) dPoll *= (1 - teflon);
            if (dMom < 0) dMom *= (1 - teflon);
        }
        const moved = move(game, c, dPoll, dMom, dCash);
        out.push({
            id: c.id, name: c.name, role: role, is_player: c.id === game.playerId,
            polling: moved.polling, momentum: moved.momentum, cash: moved.cash,
            teflon: round2(teflon)
        });
    }
}

/* ---------- scandals: provenance and what follows ---------- */
function drawProvenance(rng) {
    const r = rng();
    if (r < CFG.SCANDAL_P_TRUE) return "true";
    if (r < CFG.SCANDAL_P_TRUE + CFG.SCANDAL_P_DIRTY_TRICK) return "dirty_trick";
    return "bad_reporting";
}

function fileScandal(game, st, card, target, hit, rng) {
    // Two draws, always, in this order: the truth, then how long it takes to come out.
    const provenance = drawProvenance(rng);
    const lag = 1 + (rng() < 0.5 ? 0 : 1);                       // 1 or 2 turns
    const delay = provenance === "bad_reporting" ? 1 : lag;      // a correction is quick; a trick or a confirmation takes 1–2
    // Whoever stood to gain: the rival nearest the target on the issues (the lane it clears).
    const rivals = dropouts.liveField(game.field).filter(c => c !== target);
    const gainer = rivals.length ? dropouts.pickEndorsee(target, rivals, game.cycle) : null;
    st.pending.push({
        cardId: card.id, cardName: card.name, tier: card.tier,
        targetId: target.id, targetName: target.name,
        provenance: provenance,
        firedTurn: game.turnIndex, dueTurn: game.turnIndex + delay,
        damage: { polling: Math.min(0, hit.polling), momentum: Math.min(0, hit.momentum) },   // ≤ 0, as actually applied
        gainerId: gainer ? gainer.id : null
    });
    // MJ's one exception to the leader's floor: TRUE + black-swan tier + on the delegate leader.
    const leader = dropouts.leaderOf(dropouts.liveField(game.field));
    if (provenance === "true" && card.tier === "black_swan" && leader && leader === target && game.profile.momentumBrake) {
        st.floorBreaks.push({ turnIndex: game.turnIndex, id: target.id, name: target.name, cardId: card.id });
    }
}

// Resolve every scandal that has come due. No dice: the truth was drawn when it fired.
function resolveDue(game, st) {
    const out = [];
    const still = [];
    for (const p of st.pending) {
        if (p.dueTurn > game.turnIndex) { still.push(p); continue; }
        const target = game.field.find(c => c.id === p.targetId);
        const alive = target && target.active !== false;
        const rec = {
            type: p.provenance === "true" ? "confirmed" : (p.provenance === "dirty_trick" ? "unravelled" : "corrected"),
            provenance: p.provenance,
            cardId: p.cardId, cardName: p.cardName,
            target: p.targetName, targetId: p.targetId, target_is_player: p.targetId === game.playerId,
            firedTurn: p.firedTurn,
            targetStillRunning: !!alive,
            returned: { polling: 0, momentum: 0 },
            whiff: null
        };
        if (p.provenance !== "true" && alive) {
            const share = p.provenance === "dirty_trick" ? CFG.SCANDAL_RETURN_DIRTY_TRICK : CFG.SCANDAL_RETURN_BAD_REPORTING;
            const moved = move(game, target, -p.damage.polling * share, -p.damage.momentum * share, 0);
            rec.returned = { polling: moved.polling, momentum: moved.momentum };
        }
        if (p.provenance === "dirty_trick" && p.gainerId) {
            const g = game.field.find(c => c.id === p.gainerId);
            if (g && g.active !== false) {
                const moved = move(game, g, -CFG.SCANDAL_WHIFF_POLLING, -CFG.SCANDAL_WHIFF_MOMENTUM, 0);
                rec.whiff = { id: g.id, name: g.name, is_player: g.id === game.playerId, polling: moved.polling, momentum: moved.momentum };
            }
        }
        out.push(rec);
    }
    st.pending = still;
    return out;
}

/* ---------- the draw ---------- */
function weightOf(card) {
    if (card.forceExit) return CFG.EVENT_WEIGHT_HEALTH_EXIT;
    return CFG.EVENT_TIER_WEIGHT[card.tier] || 0;
}
// Weighted, without replacement. Consumes ONE draw. Returns the card or null.
function drawCard(st, rng, skip) {
    const ids = st.deck.filter(id => !skip.has(id));
    const cards = ids.map(id => st.hand.find(c => c.id === id));
    const total = cards.reduce((s, c) => s + weightOf(c), 0);
    const r = rng() * total;
    if (!cards.length || total <= 0) return null;
    let acc = 0;
    for (const c of cards) { acc += weightOf(c); if (r < acc) return c; }
    return cards[cards.length - 1];
}

function headlineFor(card, targets) {
    const prim = targets.filter(t => t.role === "primary");
    const last = n => n.split(" ").pop();
    if (card.forceExit) return `${card.name}: ${prim.map(t => last(t.name)).join(", ")}`;
    if (prim.length === 1) return `${card.name}: ${last(prim[0].name)}`;
    return card.name;
}

// Fire one specific card (already chosen). Returns the event record, or null on a misfire.
function fire(game, st, card, rng, forced) {
    const t = forced || resolveTargets(card, game, rng);
    if (!t.primary.length) return null;

    const targets = [];
    const exits = [];
    if (card.forceExit) {
        const leaver = t.primary[0];
        const x = dropouts.forceExit(game, leaver, "health");
        if (!x) return null;
        exits.push(x);
        targets.push({ id: leaver.id, name: leaver.name, role: "primary", is_player: false, polling: -x.polling, momentum: 0, cash: 0, teflon: 0, exited: true });
    } else {
        applyBlock(game, card, t.primary, card.primary, "primary", rng, targets);
        if (card.sameTarget) applyBlock(game, card, t.primary, card.secondary, "same-target", rng, targets);
        else applyBlock(game, card, t.secondary, card.secondary, "secondary", rng, targets);
        if (card.scandal) {
            const hit = targets.find(x => x.role === "primary");
            fileScandal(game, st, card, t.primary[0], hit, rng);
        }
    }

    const pack = packFor(game);
    const lane = card.resolver.indexOf("lane:") === 0 ? pack.LANES[card.resolver.slice(5)] : null;
    const event = {
        cardId: card.id, name: card.name, category: card.category, description: card.description,
        tier: card.tier, quadrant: card.quadrant,
        cycle: card.cycle,                                       // YEAR TAG
        evidence: card.evidence,                                 // STRENGTH-OF-EVIDENCE TAG { strength, source, effect, note, checked }
        reading: card.reading || (lane ? `lands on ${lane.reading}` : null),
        is_scandal: !!card.scandal,                              // provenance is NOT here — nobody knows yet
        headline: headlineFor(card, targets),
        targets: targets,
        forced_exit: exits.length ? exits[0].name : null,
        turnIndex: game.turnIndex
    };
    return { event, exits };
}

/* ---------- the turn step ---------- */
function apply(game) {
    const nothing = { event: null, followUps: [], exits: [] };
    if (!enabled(game)) return nothing;
    const st = stateOf(game);
    const rng = game.dice.event(game.turnIndex);

    // Draws 1 and 2 — ALWAYS, in this order, before anything state-dependent.
    st.climate = stepClimate(st.climate, rng());
    const newsDay = rng() < fireProbability(st.climate);

    const followUps = resolveDue(game, st);

    let fired = null;
    if (newsDay) {
        const skip = new Set();
        for (let tries = 0; tries <= CFG.EVENT_MAX_REDRAWS && !fired; tries++) {
            const card = drawCard(st, rng, skip);
            if (!card) break;
            fired = fire(game, st, card, rng);
            if (fired) st.deck = st.deck.filter(id => id !== card.id);   // drawn — out of the deck for the season
            else skip.add(card.id);                                       // nobody to land on today — it stays in the deck
        }
    }
    if (fired) st.log.push(fired.event);
    st.trail.push({ turnIndex: game.turnIndex, climate: st.climate, newsDay: newsDay, cardId: fired ? fired.event.cardId : null });
    return { event: fired ? fired.event : null, followUps: followUps, exits: fired ? fired.exits : [], climate: st.climate, newsDay: newsDay };
}

/* The floor override for THIS turn: the candidate whose floor is off, or null. */
function floorOff(game) {
    if (!enabled(game) || !game.eventState) return null;
    const b = game.eventState.floorBreaks.find(x => x.turnIndex === game.turnIndex);
    return b ? b.name : null;
}

/* DEV / GATE ONLY — force one card this turn, optionally with a fixed provenance
   and target. Never called by the game. Uses the turn's own event stream. */
function demo(game, cardId, opts) {
    if (!enabled(game)) return null;
    const st = stateOf(game);
    const card = st.hand.find(c => c.id === cardId);
    if (!card) return null;
    const o = opts || {};
    const rng = game.dice.event(game.turnIndex);
    let forced = null;
    if (o.targetId) {
        const target = dropouts.liveField(game.field).find(c => c.id === o.targetId);
        if (!target) return null;
        forced = { primary: [target], secondary: [] };
    }
    const before = st.pending.length;
    const fired = fire(game, st, card, rng, forced);
    if (!fired) return null;
    st.deck = st.deck.filter(id => id !== card.id);
    st.log.push(fired.event);
    if (o.provenance && st.pending.length > before) {
        const p = st.pending[st.pending.length - 1];
        st.floorBreaks = st.floorBreaks.filter(b => !(b.turnIndex === game.turnIndex && b.cardId === card.id));
        p.provenance = o.provenance;
        if (o.provenance === "bad_reporting") p.dueTurn = game.turnIndex + 1;
        const leader = dropouts.leaderOf(dropouts.liveField(game.field));
        if (o.provenance === "true" && card.tier === "black_swan" && leader && leader.id === p.targetId && game.profile.momentumBrake) {
            st.floorBreaks.push({ turnIndex: game.turnIndex, id: p.targetId, name: p.targetName, cardId: card.id });
        }
    }
    return fired;
}

module.exports = {
    enabled, apply, floorOff, demo, stateOf, packFor,
    stepClimate, fireProbability, stationaryHot, expectedDensity,
    resolveTargets, teflonOf, weightOf, drawProvenance
};
