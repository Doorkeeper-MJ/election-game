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

module.exports = { STRENGTHS, BY_KIND, BY_YEAR, lookup, audit, counts };
