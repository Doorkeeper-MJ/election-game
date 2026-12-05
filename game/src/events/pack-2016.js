/* ============================================================
   pack-2016.js — the 2016 Republican primary's EVENT pack.

   What the 2016 cycle brings to the master deck: what it can play,
   how it reads the generic cards, and the play-layer data the cards
   need that the frozen model/data-2016.js does not hold (ages).
   model/ is never edited; this file is the play layer's own data.

   A new cycle (1976, 2008, the 2016 general) is a new pack file with
   the same shape. Nothing in the deck or the engine changes.
   ============================================================ */

const YEAR = 2016;

/* AGES on Feb 1, 2016 (Iowa). Public record. The AGES are what was verified, by
   Duet Job 32 + CC, 2026-12-04; Bush is 62, not 63 (born Feb 11, 1953,
   checked on Wikipedia and Wikidata). The birthdates in the comments are
   CC's working notes and consistent with those ages; re-check before citing.
   Keyed by the frozen pack's ids. */
const AGES = Object.freeze({
    "R16-1": 69,   // Donald Trump     b. 1946-06-14
    "R16-2": 45,   // Ted Cruz         b. 1970-12-22
    "R16-3": 44,   // Marco Rubio      b. 1971-05-28
    "R16-4": 63,   // John Kasich      b. 1952-05-13
    "R16-5": 62,   // Jeb Bush         b. 1953-02-11
    "R16-6": 64,   // Ben Carson       b. 1951-09-18
    "R16-7": 53,   // Chris Christie   b. 1962-09-06
    "R16-8": 53,   // Rand Paul        b. 1963-01-07
    "R16-9": 60    // Mike Huckabee    b. 1955-08-24
});

/* Issue axes in the frozen pack (model/data-2016.js AXES), by index. */
const AX = { IMMIGRATION: 0, TRADE: 1, ECONOMY: 2, FOREIGN: 3, ESTABLISHMENT: 4, SOCIAL: 5 };

/* LANES — how 2016 reads the prototype's one-number "ideology" cards.
   The prototype sorted candidates on a single left-right scale; a
   one-party primary has no such scale, but the calibration pack has
   six issue axes. Each lane is a plain predicate on ONE existing axis:
   no new rating is invented (v2 Vision rule). These readings are CC's
   and are MJ's or Mike Rotello's to re-bin.
     null = the cycle has no such lane → cards needing it are ineligible. */
const LANES = Object.freeze({
    hawks:           { axis: AX.FOREIGN, op: ">=", value: 7, reading: "the hawks (Foreign Policy 7+)" },
    doves:           { axis: AX.FOREIGN, op: "<=", value: 4, reading: "the doves (Foreign Policy 4 or under)" },
    anti_globalists: { axis: AX.TRADE, op: ">=", value: 7, reading: "the protectionists (Trade 7+)" },
    fiscal_hawks:    { axis: AX.ECONOMY, op: ">=", value: 6, reading: "the candidates running on jobs and prices (Economy/Jobs 6+)" },
    outsiders:       { axis: AX.ESTABLISHMENT, op: ">=", value: 7, reading: "the outsiders (Establishment axis 7+): exposed insider money helps whoever runs against the insiders" },
    progressives:    null
});

/* What 2016 GOP can play. A card's `needs` are checked against this. */
const CAPS = Object.freeze({
    "incumbent_or_establishment": false,  // SET ASIDE by MJ 2026-12-05 (cards 1 and 17): Obama was president; good national news helps no Republican
    "money": true,                        // step 1: the war chest
    "ages": true,                         // AGES above
    "dropouts": true,                     // step 2: a forced exit has somewhere to go
    "debates": false,
    "party:Democrat": false,
    "no_native_exit_endorsement": false
});

const REASONS = Object.freeze({
    "incumbent_or_establishment": "set aside for 2016 (MJ, 2026-12-05): Obama was president, so good national news under him helps no Republican",
    "debates": "debates are held for step 5 — the first debate in the game is the real thing, a choice, not a card (MJ, 2026-11-01)",
    "party:Democrat": "needs a Democrat; this is a one-party primary",
    "no_native_exit_endorsement": "the exit-and-endorse is modeled natively since step 2 (dropouts.js) — the card would double it",
    "lane:progressives": "needs a progressive lane; the 2016 Republican field has none"
});

/* How 2016 reads specific cards. `resolver` re-points the generic one. */
const READS = Object.freeze({
    1:  { resolver: "establishment", reading: "lands on the establishment candidate (there is no incumbent to point at)" },
    17: { resolver: "establishment", reading: "lands on the establishment candidate (there is no incumbent to point at)" }
});

/* THE ESTABLISHMENT CANDIDATE (spec §2.1a). The spec proposed deriving
   it from strength, authenticity and name recognition. The frozen pack
   already carries the thing itself — the Establishment axis (0 insider
   … 10 outsider) — so the reading uses that datum directly: the active
   candidate LOWEST on that axis, polling breaking ties. No new field. */
const ESTABLISHMENT_AXIS = AX.ESTABLISHMENT;

/* WHO IS "THE ESTABLISHMENT CANDIDATE" IN 2016 — RULED by MJ 2026-12-05:
   "after Bush, is not Kasich, but Christie, then Huckabee, then Rubio,
   then Cruz, then Kasich." The first of these still running is the
   one. This overrides the Establishment axis above for 2016 (the axis
   alone put Kasich second). Trump, Carson and Paul are never it; if
   none of the six is running, the axis decides. */
const ESTABLISHMENT_ORDER = Object.freeze(["R16-5", "R16-7", "R16-9", "R16-3", "R16-2", "R16-4"]);

/* THE 2016 SHOCK CALENDAR — the record the fire rate is fitted to.
   Duet Job 32 + CC's three checks, 2026-12-04 (spec, STEP-3 INPUTS
   VERIFIED). MJ ruled the density the same day: "Fit to 7" — confirmed
   + partly, same-day shocks not counted. `before` is the first contest
   date the shock precedes. This is NOT a deck: the dated 2016 deck is
   banked until each event is verified one by one.
     job32: "confirmed" — sources show it moved the race
            "partly"    — it happened; no source shows it moved votes
     evidence: the strength tag each would carry as a dated card.
     RULED by MJ 2026-12-05: confirmed → probable, partly → possible.
     source: Duet Job 32 (MJ's Drive, 2026-12-04); most of its quotes
     came through a summarizer. Only the Marquette poll (Wisconsin run)
     was checked verbatim by CC. No tag is raised to "clear" on this. */
const SHOCKS = Object.freeze([
    { date: "2016-02-13", what: "Justice Scalia dies",                              job32: "partly",    before: "2016-02-20", counted: true,  evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-02-26", what: "Christie endorses Trump",                          job32: "confirmed", before: "2016-03-01", counted: true,  evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-03-03", what: "Romney's speech against Trump",                    job32: "partly",    before: "2016-03-05", counted: true,  evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-03-11", what: "The Chicago rally is called off",                  job32: "partly",    before: "2016-03-12", counted: true,  evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-03-29", what: "The Wisconsin run (Lewandowski charged, Walker endorses Cruz, the abortion remark)", job32: "confirmed", before: "2016-04-05", counted: true, evidence: "probable", source: "Duet Job 32, 2026-12-04; Marquette Law School Poll, Mar 30 2016, law.marquette.edu/poll/2016/03/30 (CC verbatim)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-04-09", what: "Colorado's delegates go to Cruz",                  job32: "confirmed", before: "2016-04-19", counted: true,  evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-04-24", what: "The Cruz–Kasich pact",                             job32: "confirmed", before: "2016-04-26", counted: true,  evidence: "probable", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    // same-day shocks — happened on a contest date; NOT counted (MJ's "Fit to 7")
    { date: "2016-02-01", what: "The Carson-is-quitting rumor (Iowa night)",        job32: "partly",    before: "2016-02-01", counted: false, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" },
    { date: "2016-03-22", what: "The Brussels attacks",                             job32: "partly",    before: "2016-03-22", counted: false, evidence: "possible", source: "Duet Job 32, 2026-12-04 (quotes via summarizer)", checked: "MJ ruling 2026-12-05" }
]);
const SHOCK_TARGET = Object.freeze({ shocks: 7, dates: 22 });   // MJ, 2026-12-04

function has(need) {
    if (need.indexOf("lane:") === 0) return !!LANES[need.slice(5)];
    return CAPS[need] === true;
}
function reasonFor(need) {
    return REASONS[need] || `this cycle lacks "${need}"`;
}

module.exports = Object.freeze({
    year: YEAR, AGES, AX, LANES, CAPS, READS, ESTABLISHMENT_AXIS, ESTABLISHMENT_ORDER, SHOCKS, SHOCK_TARGET,
    has, reasonFor, reads: READS
});
