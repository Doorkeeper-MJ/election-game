/* ============================================================
   masterDeck.js — THE MASTER EVENT DECK (v2 step 3, built for v3).

   MJ's ruling, 2026-11-01: NOTHING IS CUT. This deck is the master for
   every cycle the game will ever play; each cycle SELECTS its hand from
   it (cyclePack + buildHand below). MJ's ruling, 2026-12-05 (v3 ruling
   4): every card carries a YEAR TAG and a STRENGTH-OF-EVIDENCE TAG from
   the start, so a new year adds cards without rework.

   Two layers, deliberately separate:

     KINDS   — the 30 card kinds ported from the parked prototype
               (scripts/data/eventsDeck.js), ids unchanged. A kind is
               cycle-agnostic: its year tag is "any". It says what the
               card DOES (tier, resolver, deltas) and what it NEEDS to
               make sense (`needs`: an incumbent, a second party, a
               mechanic the engine has). It never names a 2016 person.

     A HAND  — what one cycle draws from: buildHand(pack) walks every
               kind, asks the cycle's pack whether it can play it, and
               stamps each card with that cycle's year tag and its
               evidence tag. Ineligible kinds are returned too, with the
               reason — "ineligible for 2016", never "cut".

   EVIDENCE lives in evidence.js, keyed by kind (and optionally by
   year). Every tag is "unsupported" until someone checks it. That file
   is the slot Duet Job 35 fills; nothing here changes when it lands.

   Effect sizes below are the PROTOTYPE'S numbers, carried over as
   starting values. They are not sourced. Job 35 (effect sizes for the
   30 kinds) is what sources or replaces them; until then the game
   shows every card as "unsupported".

   Fields:
     id, name, category, description   flavor (prototype text)
     cycle        year tag — "any" for a kind; a year for a dated card
     quadrant     the spec's §5.1 Wilber mapping (CC's read; MJ or Mike may re-bin)
     tier         minor | major | black_swan
     resolver     who it lands on — a GENERIC name; the cycle pack may re-point it
     primary / secondary   { polling, momentum, cash } deltas
     needs        capabilities the cycle must have (see cycle packs)
     scandal      true → provenance + Teflon apply (events.js)
     forceExit    true → the target's campaign ends (card 30)
     randomSign   each target gets + or − at random (card 20)
     sameTarget   the secondary block lands on the primary target (card 10)
   ============================================================ */

const Q = { PSY: "individual-inner", CUL: "collective-inner", BEH: "individual-outer", SYS: "collective-outer" };

const KINDS = [
    /* --- Economic --- */
    { id: 1, category: "Economic", name: "Economic Boom", description: "Jobs report beats expectations",
        quadrant: Q.SYS, tier: "minor", resolver: "incumbent_party", needs: ["incumbent_or_establishment"],
        primary: { polling: +2, momentum: +6 } },
    { id: 2, category: "Economic", name: "Recession Fears", description: "GDP contracts unexpectedly",
        quadrant: Q.SYS, tier: "major", resolver: "frontrunner_vs_rivals",
        primary: { polling: -3, momentum: -15 }, secondary: { polling: +1, momentum: +5 } },
    { id: 3, category: "Economic", name: "Gas Price Spike", description: "Energy prices spike nationally",
        quadrant: Q.CUL, tier: "minor", resolver: "lane:fiscal_hawks", needs: ["lane:fiscal_hawks"],
        primary: { polling: +2, momentum: +6 } },
    { id: 4, category: "Economic", name: "Stock Market Crash", description: "Markets drop 10%",
        quadrant: Q.SYS, tier: "minor", resolver: "all_active",
        primary: { polling: -2, momentum: -6 } },
    { id: 5, category: "Economic", name: "Housing Crisis", description: "Affordability at record low",
        quadrant: Q.CUL, tier: "minor", resolver: "lane:progressives", needs: ["lane:progressives"],
        primary: { polling: +2, momentum: +6 } },

    /* --- Scandal --- */
    { id: 6, category: "Scandal", name: "Opposition Research Drop", description: "Damaging research released",
        quadrant: Q.PSY, tier: "major", resolver: "random_active", scandal: true,
        primary: { polling: -4, momentum: -20 } },
    { id: 7, category: "Scandal", name: "Dark Money Revealed", description: "Campaign finance irregularities",
        quadrant: Q.CUL, tier: "minor", resolver: "lane:moderates", needs: ["lane:moderates"],
        primary: { polling: +2, momentum: +6 } },
    { id: 8, category: "Scandal", name: "Social Media Leak", description: "Private messages surface",
        quadrant: Q.PSY, tier: "major", resolver: "random_active", scandal: true,
        primary: { polling: -3, momentum: -15 } },
    { id: 9, category: "Scandal", name: "Past Statements Resurface", description: "Archival gaffe discovered",
        quadrant: Q.PSY, tier: "minor", resolver: "random_active", scandal: true,
        primary: { polling: -2, momentum: -8 } },
    { id: 10, category: "Scandal", name: "Legal Trouble", description: "Indictment or lawsuit; base rallies",
        quadrant: Q.PSY, tier: "black_swan", resolver: "random_active", scandal: true,
        primary: { polling: -7, momentum: -35 }, secondary: { polling: +3, momentum: +10 }, sameTarget: true },

    /* --- Debate/Media --- */
    { id: 11, category: "Debate/Media", name: "Debate Upset", description: "Underdog breaks through",
        quadrant: Q.PSY, tier: "major", resolver: "lowest", needs: ["debates"],
        primary: { polling: +5, momentum: +25 } },
    { id: 12, category: "Debate/Media", name: "Debate Gaffe", description: "Front-runner stumbles",
        quadrant: Q.PSY, tier: "black_swan", resolver: "frontrunner_vs_rivals", needs: ["debates"],
        primary: { polling: -6, momentum: -30 }, secondary: { polling: +1, momentum: +8 } },
    { id: 13, category: "Debate/Media", name: "Viral Moment", description: "Clip goes massively viral",
        quadrant: Q.PSY, tier: "major", resolver: "random_active",
        primary: { polling: +3, momentum: +15 } },
    { id: 14, category: "Debate/Media", name: "Major Endorsement Covered", description: "Media saturates on endorsement",
        quadrant: Q.SYS, tier: "major", resolver: "random_active",
        primary: { polling: +4, momentum: +20 } },
    { id: 15, category: "Debate/Media", name: "Town Hall Success", description: "Strong retail politics showing",
        quadrant: Q.BEH, tier: "minor", resolver: "random_active",
        primary: { polling: +2, momentum: +10 } },

    /* --- Foreign Policy --- */
    { id: 16, category: "Foreign Policy", name: "Foreign Policy Crisis", description: "International incident erupts",
        quadrant: Q.CUL, tier: "black_swan", resolver: "hawks_vs_doves", needs: ["lane:hawks"],
        primary: { polling: +5, momentum: +25 }, secondary: { polling: -3, momentum: -15 } },
    { id: 17, category: "Foreign Policy", name: "Peace Deal", description: "Diplomatic success announced",
        quadrant: Q.SYS, tier: "major", resolver: "incumbent_party", needs: ["incumbent_or_establishment"],
        primary: { polling: +4, momentum: +20 } },
    { id: 18, category: "Foreign Policy", name: "Military Incident", description: "Hostile act by foreign power",
        quadrant: Q.CUL, tier: "minor", resolver: "hawks_vs_doves", needs: ["lane:hawks"],
        primary: { polling: +3, momentum: +10 }, secondary: { polling: -1, momentum: -5 } },
    { id: 19, category: "Foreign Policy", name: "Trade War Escalates", description: "Economic nationalism surges",
        quadrant: Q.CUL, tier: "minor", resolver: "lane:anti_globalists", needs: ["lane:anti_globalists"],
        primary: { polling: +2, momentum: +8 } },
    { id: 20, category: "Foreign Policy", name: "Ally in Crisis", description: "Major ally requests assistance",
        quadrant: Q.SYS, tier: "minor", resolver: "all_active", randomSign: true,
        primary: { polling: 1, momentum: 3 } },

    /* --- Endorsements --- */
    { id: 21, category: "Endorsements", name: "Major Party Figure Endorses", description: "Party elder makes choice",
        quadrant: Q.SYS, tier: "major", resolver: "random_active",
        primary: { polling: +4, momentum: +20 } },
    { id: 22, category: "Endorsements", name: "Mega-Donor Enters", description: "Billionaire backs a candidate",
        quadrant: Q.BEH, tier: "black_swan", resolver: "random_active", needs: ["money"],
        primary: { polling: +4, momentum: +20, cash: +30 } },
    { id: 23, category: "Endorsements", name: "Celebrity Endorsement", description: "High-profile celebrity endorses",
        quadrant: Q.BEH, tier: "minor", resolver: "random_active",
        primary: { polling: +1, momentum: +5 } },
    { id: 24, category: "Endorsements", name: "Union Endorsement", description: "Major labor union backs Dem",
        quadrant: Q.BEH, tier: "major", resolver: "random_of_party:Democrat", needs: ["party:Democrat"],
        primary: { polling: +3, momentum: +15 } },
    { id: 25, category: "Endorsements", name: "Rival Drops and Endorses", description: "Dropped candidate endorses",
        quadrant: Q.BEH, tier: "major", resolver: "random_active", needs: ["no_native_exit_endorsement"],
        primary: { polling: +5, momentum: +20 } },

    /* --- Health --- */
    { id: 26, category: "Health", name: "Health Scare", description: "Candidate briefly hospitalized",
        quadrant: Q.PSY, tier: "major", resolver: "oldest", needs: ["ages"],
        primary: { polling: -2, momentum: -20 } },
    { id: 27, category: "Health", name: "Age/Fitness Questioned", description: "Media scrutinizes stamina",
        quadrant: Q.PSY, tier: "minor", resolver: "oldest", needs: ["ages"],
        primary: { polling: -2, momentum: -8 } },
    { id: 28, category: "Health", name: "Cognitive Test Demanded", description: "Press demands health transparency",
        quadrant: Q.PSY, tier: "minor", resolver: "frontrunner",
        primary: { polling: -2, momentum: -8 } },
    { id: 29, category: "Health", name: "Health Cleared", description: "Candidate passes medical review",
        quadrant: Q.PSY, tier: "minor", resolver: "oldest", needs: ["ages"],
        primary: { polling: +2, momentum: +10 } },
    { id: 30, category: "Health", name: "Candidate Withdraws (Health)", description: "Serious illness forces dropout",
        quadrant: Q.SYS, tier: "black_swan", resolver: "elderly_struggling", needs: ["ages", "dropouts"],
        forceExit: true }
].map(k => Object.freeze({ cycle: "any", needs: [], ...k }));

/* DATED CARDS — one historical event, one year. Empty today: the dated
   2016 deck ("2016 as it happened") is BANKED by MJ's 2026-11-01 ruling
   until each event is verified. The verified shock list that the fire
   rate is fitted to lives in pack-2016.js; when the dated deck is
   approved, its cards are added HERE with cycle: 2016 and drawn by the
   same code. A dated card has the same shape as a kind plus `date`. */
const DATED = [];

const MASTER = Object.freeze(KINDS.concat(DATED));

const EVIDENCE = require("./evidence.js");

/* Why a cycle cannot play a card, or null when it can. */
function whyIneligible(card, pack) {
    if (card.cycle !== "any" && card.cycle !== pack.year) return `a ${card.cycle} card`;
    for (const need of card.needs) {
        if (!pack.has(need)) return pack.reasonFor(need);
    }
    return null;
}

/* The cycle's hand. Returns { hand, ineligible } — every master card is in
   exactly one of the two lists. Each hand card is stamped with the cycle's
   year tag, its evidence tag, and the cycle's reading of the resolver. */
function buildHand(pack) {
    const hand = [], ineligible = [];
    for (const card of MASTER) {
        const why = whyIneligible(card, pack);
        if (why) { ineligible.push({ id: card.id, name: card.name, reason: why }); continue; }
        const read = pack.reads[card.id] || null;
        hand.push(Object.freeze({
            ...card,
            cycle: pack.year,                                   // YEAR TAG — the cycle this card is being played in
            masterCycle: card.cycle,                            // "any" (a kind) or the year (a dated card)
            evidence: EVIDENCE.lookup(pack.year, card.id),      // STRENGTH-OF-EVIDENCE TAG
            resolver: read && read.resolver ? read.resolver : card.resolver,
            reading: read ? read.reading : null                 // how this cycle reads the card, in words
        }));
    }
    return { hand, ineligible };
}

module.exports = { KINDS, DATED, MASTER, buildHand, whyIneligible, QUADRANTS: Q };
