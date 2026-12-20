# Political Power and the Decisions tab

[Campaign V2 roadmap](ROADMAP.md) · Current progress and delivery order for all stages.

Design proposal for the 20-turn campaign. Read alongside [card effects](CARD-EFFECTS.md) and the [interface brief](UI-OVERHAUL.md). Costs and thresholds are playtest values.

**The choice** · Do I spend influence to fix today's hand, save for a deal, or give up a day of fieldwork to rebuild the team?

## Bring back the original economy

The [classic engine](../assets/js/campaign-engine.js) uses `ppGain`, `decisionsFor` and `enact` for income, eligibility and spending. It checks party, leader discounts, government status, cooldowns and uses. Repeated effects decay to 60% of their previous strength. Start with the [original catalogue](../assets/js/campaign-data.js) and translate each effect individually. Keep visible cooldowns and limits. Omit hidden diminishing returns for discrete effects like replacing one card.

- Both roles open turn 1 with **40 PP**, capped at 100. Pay once at the start of turns 2–20. Candidates earn 10 per turn. Leaders earn 8 plus half their classic PP rating rounded up, capped at 12 total before Unity. Default to 10 for unrated leaders. Show the active trading card's contribution. Only the serving leader earns that modifier.
- Add 1 income at opening Unity 75–100%. Low Unity already reduces Crew choices. Leave base income intact. Show the next payment and any overflow. Unused PP has no election-night value.
- Replace the local redraw reserve with this balance. Convert four starting power to 40 PP, one redraw to 10 PP and a two-power press reward to 20 PP. Audit other active sources before enabling income. Keep the once-per-turn redraw separate from the decision slot. It spends immediately because it reveals cards. Keep national campaign funds for paid operations and stamina for playing cards.
- With neutral traits and no bonuses the budget is 230 PP before overflow. Redrawing on all 20 turns leaves just 30 PP. Saving usually buys a major decision every three or four turns. Check whether this creates a real choice in playtests.

## Map and controls

Use the Hearts of Iron IV pattern of a persistent resource counter and a map-side Decisions list. Keep the campaign's existing typography and turn controls.

1. Put **Decisions · 40 PP** in the status rail. Flag a deadline or new crisis once. Avoid a permanent alert just because the player can afford something.
2. Open a drawer in the inspector area. Keep the current zoom, electorate, hand and planned cards. On phones use a bottom sheet with a collapsed summary. Closing restores focus to the trigger. Escape, keyboard selection and reduced motion work throughout.
3. Lead with **Expiring this turn**, then **Organisation**, **Public outreach** and **Strategy**. Show active effects and remaining turns above the list. Collapse unavailable items under a count. Hide other roles' options. Use plain reasons such as “Needs 5 more PP” or “Available turn 9”.
4. Each row shows name, cost, benefit and downside. Expand for target, eligibility, timing and remaining uses. Highlight affected booths or divisions on the map. Show the impact on cards and tomorrow's draw before commitment. Never reveal the outcome roll.
5. Queue one optional decision. Pin its summary beside End turn with Undo. Revalidate when the player changes cards or targets. If invalid, explain the conflict and require removal or repair. Never silently retarget or spend. Decisions that replace a card use a fixed preview. Undo restores the same hand. Block redraw of an affected row until the decision is removed.
6. Confirm with End turn. Show costs, effects, failed conditions and expiry in the dispatch and journal. Questions and the turn-four debate keep their existing sequence. No decision interrupts a pending answer.

## Opening catalogue

All Unity, Candidate Support and Public Confidence values range from 1% to 100%. Track costs and rewards are additive percentage points. A gap of four means using an option on turn 5 makes it available again on turn 9. Limits apply per campaign. All Unity changes affect the following deal. No action buys votes outright.

| Role and decision | Cost and availability | Effect and sacrifice | Gap / uses |
| --- | --- | --- | --- |
| Both · Team meeting | 0 PP, Unity 1–33%, through turn 19 | Restore 15 Unity points. Give up positive crew effects and combos while paying normal card costs. | 1 / unlimited |
| Candidate · Branch mediation | 25 PP, Unity 1–40%, through turn 19 | Restore 20 Unity points and keep Crew active. Lose 10 Candidate Support points for cancelling public engagements. | 4 / 2 |
| Candidate · Borrow organisers | 20 PP, select an unvisited booth, through turn 19 | Guarantee that booth in a fresh non-rival Venue slot tomorrow. Lose 10 Unity points for moving volunteers. | 3 / 3 |
| Candidate · Call local radio | 15 PP, rival pressure active, media diary selected | Clear one pressure on success. Add 8 percentage points of backfire risk. Pay even on failure. | 3 / 3 |
| Leader · Backbench Peace Summit | 35 PP, Party Unity 1–40%, through turn 19 | Restore 20 Party Unity points. Concessions cost 10 Public Confidence points. | 4 / 3 |
| Leader · Outer-Suburbs Digital Blitz | 30 PP and 1 fund, outer-metro visit | Extend half the visit's signed persuasion effect to one other chosen outer-metro seat in that state. A backfire spreads too. | 3 / 3 |
| Opposition leader · Costed Alternative Budget | 35 PP, economic policy launch, before a scheduled economic question | Unlock a prepared answer for that question. Lose 10 Party Unity points over spending cuts. | 6 / 1 |
| PM · Bring forward the review | 30 PP, an outstanding state hearing promise | Extend its deadline by one turn within the campaign. Lose 10 Public Confidence points for the delay. | 5 / 1 |

## Everyday decisions (beta, December 2026)

Cheap, frequent ways to spend power so the balance does not sit at the cap. They appear in the beta only, listed once a plan exists. One decision per day still applies.

| Role and decision | Cost and availability | Effect | Gap / uses |
| --- | --- | --- | --- |
| Candidate · Extra volunteers | 20 PP, complete plan | +1 stamina today | 1 / 4 |
| Candidate · Doorknock blitz | 20 PP, a stop not visited before | +8 reach | 2 / 6 |
| Candidate · Press release | 15 PP, active Diary card not already on the brief | Counts as on the brief, +9 reach | 2 / 6 |
| Candidate · Shadow the rival | 30 PP, rival not already contested | Rival costs 8 less reach and built-up pressure clears | 3 / 3 |
| Candidate · Crisis comms on standby | 15 PP, a risk check today | +15% odds (still capped at 95%) | 1 / 8 |
| Candidate · Thank-you barbecue | 15 PP, Unity 41–74% | +8 Unity | 3 / 4 |
| Candidate · Phone bank | 20 PP, Support 41–74% | +8 Candidate Support | 3 / 4 |
| Candidate · Postal vote drive | 30 PP, before early voting | Early votes count 10 percentage points more for the rest of the campaign | once |
| Leader · Fundraiser dinner | 20 PP, funds not already full tomorrow | +1 fund tomorrow | 2 / 5 |
| Leader · Targeted ad buy | 25 PP, another seat within 6 points in the visit's state | +0.3 points in that seat, scaled by early voting | 2 / 5 |
| Leader · Shadow cabinet tour | 30 PP, another seat in the visit's state | Half the visit's signed effect in that seat, backfires included, no extra fund | 3 / 3 |
| Leader · Debate prep | 40 PP, before the debate day | On debate day +4 pitch and −10 risk | once |
| Leader · Preference deal | 35 PP, a planned visit | +0.25 points across the visit's state for the rest of the campaign | once |
| Leader · Pre-poll staffing | 30 PP, early voting under way | Today's visit gain ignores the early-voting discount | 2 / 4 |

The AI rival does not use them yet. Prices are first guesses: run seeds and check PP wasted at the cap before and after.


Use the same slot for high-track actions in the [card plan](CARD-EFFECTS.md). Charge only the displayed 20 percentage points from the relevant track. Team meeting stays available every low turn, even with zero PP and a held-only Crew. No double payment. Hide options without a valid target or remaining benefit. An explicit sacrifice must leave at least 1% on its track. Protect carried cards, promised hearings and rival venues.

**Example** · A candidate opens turn 8 with 30 PP, Unity 25%, Candidate Support 65% and two Crew choices. Mediation reserves 25 PP, leaving 5 available, so redraw is unavailable. With no other effects, turn 9 opens at 15 PP, Unity 45%, Candidate Support 55% and three Crew choices. Team meeting would raise Unity to 40%, restore the third slot, preserve Candidate Support and leave 40 PP, at the cost of today's crew benefits. The quality of that crew determines which choice is attractive.

## Delivery and checks

- **D1 alongside E1** · Define a single PP ledger, role filters, cost reservations and deterministic decision records behind a switch. Store turn, decision ID, target, balance changes, uses and expiry. Test reload, repeated confirmation, undo, event rewards, income cap and last turn. Keep existing saves out of balance comparisons.
- **D2 alongside E2** · Ship the drawer and Team meeting with the first restricted Crew deal. Add mediation and local radio next. Test zero PP, held-only Crew, unpaid costs, redraw conflicts, keyboard and phone layouts. Add organisers once forced venue placement respects every hand guarantee.
- **D3 alongside E3** · Add Summit and Blitz with equivalent AI budgets, cooldowns and information. Verify the map and dispatch match the affected divisions. Compare both parties across all polling baselines.
- **D4 with E4–E5** · Add track spending, role-specific questions and leader discounts one at a time. Defer reshuffles, faction promises and preference deals until staff, party-room and preference systems can honour them.
- Log PP wasted at cap, unused options, redraw frequency, low-Unity streaks and decisions by opening hand. Compare matched 20-turn seeds with and without each option. Revisit any decision chosen in over 70% of eligible turns or a recovery path that repeatedly leaves players stranded.
