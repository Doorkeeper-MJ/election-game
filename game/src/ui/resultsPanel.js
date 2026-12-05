/* resultsPanel.js — shows the last turn's per-state delegate awards,
   plus (Slice 2) the LEGIBILITY readout: the marginal effect of the
   player's own effort, from the real-engine counterfactual.

   Honest-copy rule: the delta is the LOCAL effect of the player's push
   in THAT contest given the real race state — so the copy always says
   "your push here", never season-long attribution. */

const { el } = require("./dom.js");
const { tip } = require("./tip.js");

function lastName(full) {
    const parts = full.split(" ");
    return parts[parts.length - 1];
}

// "Cruz +8 (73 vs 65) · Trump −8" — top movers by |delta|, player first.
function effectLine(effect, playerName) {
    const moved = effect.deltas
        .filter(d => d.delta !== 0)
        .sort((a, b) => {
            if (a.name === playerName) return -1;
            if (b.name === playerName) return 1;
            return Math.abs(b.delta) - Math.abs(a.delta);
        })
        .slice(0, 3);
    return moved.map(d => {
        const sign = d.delta > 0 ? "+" : "−";
        const mag = Math.abs(d.delta);
        const detail = d.name === playerName ? ` (${d.real} vs ${d.cf})` : "";
        return `${lastName(d.name)} ${sign}${mag}${detail}`;
    }).join(" · ");
}

function render(lastResult, game) {
    const player = game.field.find(c => c.id === game.playerId);
    const playerName = player ? player.name : null;

    const wrap = el("div", { class: "panel results" });
    // Copy FINAL (MJ pass 2026-08-08, approved as written).
    const t = tip("Each line: the state, the delegates it carried, and who won them. The gold ↳ line is the measured effect of your moves — your delegates with them versus without, same contest, same dice. ⚡ means your moves changed who won the state.");
    wrap.appendChild(el("h3", { text: `Results — ${lastResult.date}` }, [t.btn]));
    wrap.appendChild(t.body);

    // Three states to distinguish (copy set by MJ 2026-08-08):
    //   1. no moves made            -> hands-off line
    //   2. moves made, effect != 0  -> the gold line (unchanged)
    //   3. moves made, effect == 0  -> explicit zero line, never mislabeled
    //      as hands-off (a real push CAN measure zero; the gates only
    //      guarantee the converse — zero moves always measure zero).
    const pm = lastResult.playerMoves || null;
    const movesMade = pm ? pm.any : null; // null = pre-playerMoves result (legacy)

    let pushedAnywhere = false;
    let netPlayerDelta = 0;

    // v2 step 3 — THE NEWS. First what the race LEARNED today about an older story
    // (a scandal's truth comes out a turn or two after it broke), then today's card.
    // Every card shows its year and its strength-of-evidence tag (v3 ruling 4).
    // All copy here is DRAFT (2026-12-05) — for MJ's one copy sitting after step 3.
    const pts = v => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
    for (const f of (lastResult.eventFollowUps || [])) {
        const who = lastName(f.target);
        const head = f.type === "unravelled" ? `📰 IT WAS A DIRTY TRICK — the “${f.cardName}” story on ${who} falls apart`
            : f.type === "corrected" ? `📰 CORRECTION — the “${f.cardName}” story on ${who} was bad reporting`
                : `📰 THE STORY STANDS — “${f.cardName}” on ${who} is confirmed`;
        wrap.appendChild(el("div", { class: "newsflash followup", text: head }));
        let detail;
        if (f.type === "confirmed") detail = "It was true. Nothing comes back.";
        else if (!f.targetStillRunning) detail = `${who} is out of the race; the damage was done.`;
        else detail = `${who} recovers ${pts(f.returned.polling)} polling` +
            (f.whiff ? ` · the blame lands on ${lastName(f.whiff.name)}: ${pts(f.whiff.polling)}` : "");
        wrap.appendChild(el("div", { class: "effect-exit", text: detail }));
    }
    const ev = lastResult.event;
    if (ev) {
        const swan = ev.tier === "black_swan";
        wrap.appendChild(el("div", {
            class: "newsflash" + (swan ? " swan" : ""),
            text: `${swan ? "🚨 BLACK SWAN — " : "📰 "}${ev.headline.toUpperCase()}`
        }));
        // one line per candidate: a card that hits and helps the same person (Legal Trouble's
        // "base rallies") shows the net
        const net = [];
        for (const t of ev.targets) {
            if (t.exited) continue;
            const row = net.find(n => n.name === t.name);
            if (row) { row.polling += t.polling; row.momentum += t.momentum; row.cash += t.cash || 0; }
            else net.push({ name: t.name, polling: t.polling, momentum: t.momentum, cash: t.cash || 0 });
        }
        const moved = net.filter(t => t.polling !== 0 || t.momentum !== 0 || t.cash !== 0)
            .sort((a, b) => Math.abs(b.polling) - Math.abs(a.polling)).slice(0, 4)
            .map(t => `${lastName(t.name)} ${pts(t.polling)}` + (t.cash ? ` · +${t.cash} cash` : ""));
        const more = net.length > 4 ? " · …" : "";
        const lines = [`${ev.description}.` + (ev.reading ? ` In 2016 this ${ev.reading}.` : "")];
        if (moved.length) lines.push(`Polling: ${moved.join(" · ")}${more}`);
        const shrug = ev.is_scandal ? ev.targets.find(t => t.role === "primary" && t.teflon >= 0.5) : null;
        if (ev.is_scandal) lines.push("Nobody knows yet whether it is true." + (shrug ? ` ${lastName(shrug.name)} shrugs most of it off.` : ""));
        wrap.appendChild(el("div", { class: "effect-exit news-detail", text: lines.join(" ") }));
        const e = ev.evidence || { strength: "unsupported" };
        wrap.appendChild(el("div", {
            class: "evidence-tag ev-" + e.strength,
            text: `${ev.cycle} deck · evidence that this kind of event moves a race: ${e.strength.toUpperCase()}` +
                (e.strength === "unsupported" ? " (not yet checked)" : "") + (e.source ? ` — ${e.source}` : "")
        }));
    }

    // v2 step 2 — the newsroom headline: who suspended before today's voting,
    // whom he endorsed, where his voters went. Copy DRAFT (2026-11-01), MJ's pass pending.
    for (const x of (lastResult.exits || [])) {
        const who = lastName(x.name);
        wrap.appendChild(el("div", {
            class: "newsflash",
            text: (x.reason === "health" ? `📰 ${who.toUpperCase()} WITHDRAWS ON DOCTORS' ORDERS` : `📰 ${who.toUpperCase()} SUSPENDS CAMPAIGN`) +
                (x.endorsed ? ` — endorses ${lastName(x.endorsed)}` : "")
        }));
        const flows = x.flows.slice(0, 4).map(f => `${lastName(f.name)} +${f.amount.toFixed(1)}`).join(" · ");
        wrap.appendChild(el("div", {
            class: "effect-exit",
            text: `${who}'s ${x.polling.toFixed(1)} points of support move: ${flows}${x.flows.length > 4 ? " · …" : ""}` +
                (x.delegatesKept > 0 ? ` — keeps his ${x.delegatesKept} delegates` : "")
        }));
    }

    // v2 step 1 — the war-chest receipt, only when something was bought.
    if (pm && pm.bought > 0) {
        wrap.appendChild(el("div", {
            class: "effect-money",
            text: `War chest: bought ${pm.bought} extra effort for ${pm.spent} cash · ${pm.cashAfter} left`
        }));
    }

    for (const c of lastResult.contests) {
        const top = c.awards.slice().sort((a, b) => b.delegates - a.delegates)
            .slice(0, 3)
            .map(a => `${lastName(a.name)} ${a.delegates}`)
            .join(", ");
        wrap.appendChild(el("div", {
            class: "result-row",
            text: `${c.state} (${c.delegates}): ${top || "no award"}`
        }));

        // v2 step 2 — a cause that was NOT the player: the leader floor held here.
        // Copy DRAFT (2026-11-01), MJ's pass pending.
        if (c.leaderFloor && c.leaderFloor.held && c.leaderFloor.lift > 0) {
            wrap.appendChild(el("div", {
                class: "effect-floor",
                text: `⚖ Leader's floor held — ${lastName(c.leaderFloor.name)} stays viable here despite the momentum against him.`
            }));
        }

        const fx = c.effect;
        if (!fx || !fx.deltas) continue;
        const anyDelta = fx.deltas.some(d => d.delta !== 0);

        // Did the player's moves apply to THIS contest? Effort is per-state;
        // emphasis is turn-wide, so it touches every contest on the date.
        const movesHere = pm && (pm.effort[c.state] > 0 || pm.emphasis !== null);

        if (!anyDelta) {
            if (movesHere) {
                wrap.appendChild(el("div", {
                    class: "effect-zero",
                    text: "Your moves here: no measurable change this contest."
                }));
            }
            continue;
        }

        pushedAnywhere = true;
        if (playerName) {
            const mine = fx.deltas.find(d => d.name === playerName);
            if (mine) netPlayerDelta += mine.delta;
        }

        wrap.appendChild(el("div", {
            class: "effect-line",
            text: `↳ your moves here: ${effectLine(fx, playerName)}`
        }));

        if (fx.flipped) {
            const wonIt = playerName && fx.realWinner === playerName;
            wrap.appendChild(el("div", {
                class: "effect-flip",
                text: wonIt
                    ? `⚡ Your moves WON ${c.state} (was ${lastName(fx.cfWinner)}'s)`
                    : `⚡ Your moves changed the winner here: ${lastName(fx.cfWinner)} → ${lastName(fx.realWinner)}`
            }));
        }
    }

    if (pushedAnywhere && playerName) {
        const sign = netPlayerDelta > 0 ? "+" : (netPlayerDelta < 0 ? "−" : "±");
        wrap.appendChild(el("div", {
            class: "effect-summary",
            text: `Net effect of your moves this turn: ${lastName(playerName)} ${sign}${Math.abs(netPlayerDelta)} delegates`
        }));
    } else if (movesMade === false || (movesMade === null && !pushedAnywhere)) {
        wrap.appendChild(el("div", {
            class: "effect-none",
            text: "Hands-off turn — baseline result, no moves made."
        }));
    }

    return wrap;
}

module.exports = { render };
