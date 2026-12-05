/* ============================================================
   evidence.js — STRENGTH-OF-EVIDENCE TAGS for the master deck.

   ▶▶ THIS IS THE FILE DUET JOB 35 FILLS IN. Nothing else changes. ◀◀

   MJ's v3 principle 2 ("potential, probable, clear" as a visible
   feature): every card shows how strong the evidence is that this
   kind of event actually moves a race, and where that comes from.

   Vocabulary (v3 ruling 4, 2026-12-05):
     clear        strong, replicated evidence that it moves votes
     probable     good evidence, some dispute
     possible     happened and plausibly mattered; no source shows it moved votes
     unsupported  not checked, or checked and nothing found — THE DEFAULT

   RULE: a tag other than "unsupported" MUST carry a `source` (a public,
   citable one) and `checked` (who, when). Gate E refuses the deck
   otherwise. A tag is never raised on recollection.

   Two levels, most specific wins:
     BY_KIND[kindId]          the kind in general (Job 35's question:
                              "what is the measured effect size of a
                              scandal / an endorsement / a health scare?")
     BY_YEAR[year][kindId]    the kind in ONE cycle, when a year's
                              record supports a different tag
   A dated card (masterDeck.DATED) carries its own id and is tagged in
   BY_YEAR under its year.

   Record shape:
     strength   one of the four words above
     source     null | "author, title, year, URL" — public and citable
     effect     null | { polling: [lo, hi], note } — the sourced effect size,
                when Job 35 finds one; the engine's numbers are then set from it
     note       null | one line a player can read
     checked    null | "who, YYYY-MM-DD"
   ============================================================ */

const STRENGTHS = Object.freeze(["clear", "probable", "possible", "unsupported"]);

function blank() {
    return { strength: "unsupported", source: null, effect: null, note: null, checked: null };
}

// One entry per kind, all blank until checked. Fill in place:
//   6: { strength: "probable", source: "…", effect: { polling: [-3, -1], note: "…" }, note: "…", checked: "Duet Job 35, 2026-12-0x" },
const BY_KIND = {};
for (let id = 1; id <= 30; id++) BY_KIND[id] = blank();

// Year-specific overrides. Empty today.
const BY_YEAR = {
    2016: {}
};

// ---- FILLED from Duet Job 35, 2026-12-05, on MJ's ruling ("Yes, all three"). ----
// Cap (MJ ruling 1): a tag is only as strong as its source was checked. Most of Job 35
// came through a summarizer, so nothing is "clear": Duet's two "clear" calls (16/18 for
// an incumbent's rally; 21 in aggregate) are held at "probable". `effect.polling` is the
// evidence's range for the card's target, in points; the card numbers move toward these
// in the sizes build (MJ ruling 2), not here. Full working: vault note
// "2026-12-05 Job 35 Findings — What the Evidence Says About the 30 Cards".
const J35 = "Duet Job 35, 2026-12-05 (via summarizer unless noted)";
const J35V = "Duet Job 35, 2026-12-05; source opened word for word by CC, 2026-12-05";
const K = (strength, source, polling, note, checked) =>
    ({ strength, source, effect: polling ? { polling, note } : null, note, checked: strength === "unsupported" ? null : (checked || J35) });
Object.assign(BY_KIND, {
    1:  K("unsupported", null, null, "No study of a jobs report in primaries; a good economy matters only by discouraging a challenge to a sitting president (Steger, LSE)."),
    2:  K("probable", "Pew, 'New Hampshire and the Nation', Jan 22 1992; Christian Science Monitor, Feb 20 1992", [-3, 0], "Hurts a sitting president whose party is divided (Bush vs Buchanan 1992). In an open race, about zero."),
    3:  K("possible", "CBS News, 'What happened in Ind. and N.C.', 2008", [0, 1], "Clinton's 2008 gas-tax holiday 'likely did not move votes'. Matters less than believed."),
    4:  K("possible", "ABC News (Langer), trust and electability elevate Biden, March 2020", [-1, 1], "One case: the March 2020 crash, as Democrats moved to the 'steady' candidate."),
    5:  K("unsupported", null, null, "No primary case found."),
    6:  K("probable", "Gallup, 'Cain Ties Romney Atop GOP Field', Nov 2011; NPR, 'Iowa's GOP voters abandoning Herman Cain', Dec 2 2011", [-15, -3], "Hits thin-support candidates hardest: Cain fell from 23% to 8% in Iowa and quit within a month."),
    7:  K("possible", "Rottinghaus, 'Monkey Business', PS 2014 (Journalist's Resource summary)", [0, 0], "Scandal bites money first; no finance story alone moved polls (Cruz's Goldman loan, Jan 2016: he won Iowa)."),
    8:  K("possible", "Gallup, 'Obama Support Among Bitter Voters Unchanged', 2008", [-2, 0], "Small and fast to fade (Clinton/Flowers 1992, Obama 'bitter' 2008). No Republican case."),
    9:  K("probable", "Gallup Daily tracking, Mar 16-18 and Mar 25-27, 2008", [-4, 0], "Down, then back within about ten days if the candidate answers it (Obama and Wright, 2008)."),
    10: K("possible", "Barari, Coppock, Graham & Padgett, 'Did Trump's Indictments Rally His Base?', Public Opinion Quarterly 88(4), 2024 (Yale ISPS release Sept 12 2023, opened by CC); Romano, Yahoo News, Aug 8 2023 (538 averages, opened by CC)", [-2, 9], "The 'base rallies' story is mostly myth: one rise (+8.8 after the first indictment), then flat (-1.7 after the second); the (second, documents) indictment itself cost 1.6 points among Republicans. It does raise money. Grok (cross-check) thinks the first-indictment rise deserves more weight.", J35V),
    11: K("probable", "Morning Consult, Harris surges after first debates (2019) and loses steam after Detroit; Fortune and TIME on Fiorina, 2015", [6, 12], "Up 6 to 12 points nationally, fading within one to two months unless a win follows."),
    12: K("probable", "Gallup, Perry's 'oops' moment, 2011; Morning Consult, Bloomberg after the Las Vegas debate, 2020", [-5, -3], "Down 3 to 5 points, usually speeding a slide already under way."),
    13: K("probable", "Gallup on the 2008 Democratic race (Clinton, Obama 'bitter')", [0, 1], "Probable that the effect is SMALL: clips confirm a trend rather than start one. Unsupported for a large effect."),
    14: K("probable", "Garthwaite & Moore, Oprah endorsement estimate (upper bound); Rothenberg on the Kennedy endorsement, 2008", [0, 2], "Small for any single endorsement, however covered."),
    15: K("probable", "Bednar, Applied Economics Letters 25(10), 2018 (abstract opened): 'a visit by a candidate increases the vote share … by about 2.4 percentage points' (one Democratic primary)", [1, 3], "Local, a few points, in the state visited."),
    16: K("probable", "Gallup 103537 and 102265 (Carter-Kennedy, opened by CC and the Source Opener); YouGov/CBS Iowa, Nov 15-19 2015, and Quinnipiac Iowa after the Paris attacks (Carson 28 to 18, Cruz 10 to 23)", [-8, 9], "Rallies voters to a sitting president (Carter 1979; fades in 3-4 months). With no incumbent, it reshuffles the field: after Paris 2015, Carson -8, Cruz +9 in Iowa. Duet's 'clear' held at probable: the 46-point swing is Duet's arithmetic."),
    17: K("possible", "Gallup retrospective on Carter (Camp David)", [0, 2], "Small and short, for a sitting president; gone within about nine months."),
    18: K("probable", "As kind 16 (Gallup verbatim; YouGov/CBS 2015)", [-8, 9], "As kind 16: the hostage seizure (Nov 1979) is the strongest case."),
    19: K("unsupported", null, null, "No event study; trade sorts voters as an issue (NPR, Michigan 2016) but no trade-war event moved primary polls."),
    20: K("possible", "Quinnipiac, Dec 2023 (Ukraine and Israel aid debates)", [0, 0], "None measured."),
    21: K("probable", "Cohen, Karol, Noel & Zaller, 'Polls or Pols?', Brookings, June 1 2003 (quote opened word for word by the Source Opener): 'endorsements influence polls about three times more than polls influence endorsements'; The Party Decides, 2008", [0, 3], "Large added together, small singly (Kennedy for Obama 2008, 'wasn't important'). Duet's 'clear in aggregate' held at probable."),
    22: K("probable", "Brookings, 'Polls or Pols?': with polls and endorsements known, 'the effect of money falls to near zero'", [0, 1], "Prolongs a campaign more than it moves polls (Adelson for Gingrich 2012, Bloomberg 2020, Jeb's super PAC 2016)."),
    23: K("possible", "Garthwaite & Moore (Oprah, upper bound); Pew poll at the time (15% more, 15% less likely)", [0, 1], "Small; probable only for a mega-celebrity with a matching audience."),
    24: K("probable", "Las Vegas Sun, 2008 ('the Culinary didn't deliver'); CBS, 'Losing With A Union Label'", [0, 2], "Small or mixed; organisation helps in caucuses more than in polls. Democratic only."),
    25: K("probable", "Morning Consult, March 2020 (Biden 36%, up 10); Princeton Election Consortium, Rubio in South Carolina 2016", [5, 10], "Up 5 to 10 within days; holds when it consolidates a lane, fades when the front-runner is already ahead."),
    26: K("probable", "PBS on Sanders's fourth-quarter fundraising after his heart attack, 2019", [-1, 1], "None to small (Sanders 2019: polls flat, money up)."),
    27: K("probable", "Niskanen Center review of age studies", [-2, 0], "A small penalty, about 2 points in one study; worry is widespread but rarely moves primary choices."),
    28: K("unsupported", null, null, "No measured poll effect found (McCain 1999, Trump 2015)."),
    29: K("unsupported", null, null, "No measured poll effect found (Sanders 2019, Tsongas 1992)."),
    30: K("unsupported", null, null, "No case in scope: Tsongas left in 1992 over money, not illness.")
});

// Year-specific (2016 has no sitting president in the Republican race).
// MJ ruling 1 (2026-12-05): foreign crisis and hostile act are "probable" only with a sitting
// president in the race; "possible" in 2016 (fixed after the Critic's stop round, same day).
BY_YEAR[2016][16] = K("possible", "YouGov/CBS Iowa, Nov 15-19 2015 (opened by the Source Opener; the link to Paris is our framing, not the page's); Quinnipiac Iowa (via cross-check); no sitting president in the race", [-8, 9], "No incumbent to rally to; one Iowa poll showed a reshuffle (Carson -8, Cruz +9). Thin.");
BY_YEAR[2016][18] = K("possible", "As 2016 card 16", [-8, 9], "As 2016 card 16.");
BY_YEAR[2016][2] = K("possible", "As kind 2 (Pew 1992; NBC News, Michigan 2008 exit poll)", [0, 0], "Open race: economy-first voters did not sort clearly by candidate (Michigan 2008).");


/* ONE TARGET PER CARD — what the sizes build aims at (fixed after the Critic's stop round,
   2026-12-05: `effect.polling` is the SPREAD of real cases, not a target; aiming at
   card 10's spread [-2, 9] would have made it a gain, against MJ's ruling 3).
   The TYPICAL effect on the card's own target(s), full size, polling points; momentum
   follows in proportion. Typical, not the record: Gemini's cross-check warned that the
   famous cases are outliers (most debates move national polls under 2 points; most
   dropouts are 1-4% candidates). CC's proposal under MJ's ruling 2; the sizes build
   tests it with the sweep. null = no card effect to aim at.
   floor: true = THE EVIDENCE IS NIL (unsupported, or a measured zero). The ±0.5 is a DESIGN
   floor so the card still reads on screen, not a finding (Critic, second read). Perplexity's
   point stands: no evidence is not proof of a small effect. MJ may rule these to 0. */
const TARGET = {
    1:  { primary: +0.5, floor: true },  2:  { primary: -2,   secondary: +1 },
    3:  { primary: +0.5 },               4:  { primary: -0.5 },
    5:  { primary: +0.5, floor: true },  6:  { primary: -4 },
    7:  { primary: +0.5, floor: true },  8:  { primary: -1 },
    9:  { primary: -2 },                 10: { primary: -1.5, secondary: 0 },   // MJ ruling 3: a small loss, no rally; stays a BLACK SWAN (MJ, 2026-12-05)
    11: { primary: +6 },                 12: { primary: -3,   secondary: +0.5 },
    13: { primary: +0.5 },               14: { primary: +1 },
    15: { primary: +1.5 },               16: { primary: +4,   secondary: -2 },   // with a sitting president
    17: { primary: +1 },                 18: { primary: +2,   secondary: -1 },
    19: { primary: +0.5, floor: true },  20: { primary: 0 },
    21: { primary: +1.5 },               22: { primary: +0.5 },                 // the cash stays; the polls barely move
    23: { primary: +0.5 },               24: { primary: +1 },
    25: { primary: +5 },                 26: { primary: -0.5 },
    27: { primary: -1 },                 28: { primary: -0.5, floor: true },
    29: { primary: +0.5, floor: true },  30: null   // card 30 is an exit, not a polling effect: nothing to size
};
const TARGET_BY_YEAR = {
    2016: {                                  // an open race: no sitting president
        2:  { primary: -0.5, secondary: 0, floor: true },
        16: { primary: +1.5, secondary: -1.5 },
        18: { primary: +1,   secondary: -1 }
    }
};
function targetFor(year, cardId) {
    const y = TARGET_BY_YEAR[year] && cardId in TARGET_BY_YEAR[year] ? TARGET_BY_YEAR[year][cardId] : TARGET[cardId];
    return y === undefined ? null : y;
}

function lookup(year, cardId) {
    const y = BY_YEAR[year] && BY_YEAR[year][cardId];
    const rec = y || BY_KIND[cardId] || blank();
    return Object.freeze({ ...blank(), ...rec });
}

/* Every problem with the tags, as strings. Empty = clean. Used by Gate E. */
function audit() {
    const problems = [];
    const one = (where, rec) => {
        if (STRENGTHS.indexOf(rec.strength) === -1) problems.push(`${where}: unknown strength "${rec.strength}"`);
        if (rec.strength !== "unsupported") {
            if (!rec.source) problems.push(`${where}: tagged "${rec.strength}" with no source`);
            if (!rec.checked) problems.push(`${where}: tagged "${rec.strength}" with no checked-by`);
        }
    };
    for (const id of Object.keys(BY_KIND)) one(`kind ${id}`, { ...blank(), ...BY_KIND[id] });
    for (const y of Object.keys(BY_YEAR)) for (const id of Object.keys(BY_YEAR[y])) one(`${y} card ${id}`, { ...blank(), ...BY_YEAR[y][id] });
    return problems;
}

function counts(year) {
    const out = { clear: 0, probable: 0, possible: 0, unsupported: 0 };
    for (let id = 1; id <= 30; id++) out[lookup(year, id).strength]++;
    return out;
}

module.exports = { STRENGTHS, BY_KIND, BY_YEAR, TARGET, TARGET_BY_YEAR, targetFor, lookup, audit, counts };
