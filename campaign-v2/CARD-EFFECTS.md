# Campaign ’28 · Card effects beyond reach

[Campaign V2 roadmap](ROADMAP.md) · Current progress and delivery order for all stages.

Design proposal for playtesting after UI-4. These values are starting hypotheses. This document does not change current campaign rules.

## What the player should be deciding

*I can put a restless branch back together today, keep my promise in public or risk a headline in the next marginal. I only have one diary slot.*

Give each hand three jobs. Win votes now, keep the team functioning and build enough public trust for a future decision. A player should sometimes be pleased to play a low-reach card. Keep the existing 20 turns, up to nine choices, optional holds, ten base stamina and one final election count.

## Two signals on the board

Display both tracks as whole percentages from **1% to 100%**. Start each at 50% for playtesting, independently of the starting polls. Label 1–30% Low, 31–74% Steady and 75–100% High. The campaign continues at 1%.

Use additive percentage points for every change. A gain of 10 points takes 50% to 60%. Show the actual before and after values, including any limit applied. Reserve PP for Political Power.

| Question | Local role | National role | What changes |
| --- | --- | --- | --- |
| Will my own people work together? | Campaign Unity among candidate, volunteers and branch | Party Unity across MPs, factions and campaign headquarters | Coordination, crew availability and internal demands |
| Will the public give us a hearing? | Candidate Support among local residents and community groups | Public Confidence in the national campaign | Access to opportunities, scepticism and recovery from controversy |

Candidate Support means willingness to listen, volunteer, host an event or give an explanation a fair hearing. The election forecast measures vote intention. A popular candidate can still trail after preferences. A party can be ahead while its members quarrel. Keep these tracks separate from projected votes, House seats, cash, stamina and the future leadership ballot.

### First playable rules

Use the **opening** values to determine today's conditions. Apply changes once at the end of the turn with any question response included. Effects earned today first matter tomorrow. A carried card does nothing until played.

| Band | Local | National |
| --- | --- | --- |
| Unity 1–30% | Campaign Unity limits the Crew row to one or two cards. | Party Unity sets the same limit on national Crew. |
| Unity 75–100% | Optionally spend 20 Unity points to call in a replacement crew. Preview the seeded replacement before confirming. | Optionally spend 20 Party Unity points to have a frontbencher cover the interstate travel surcharge on one visit. |
| Candidate Support / Public Confidence 1–30% | An unprepared media appearance adds 8 percentage points to backfire risk. A media crew cancels this penalty. | A repeat visit to the same seat adds 8 risk points. A listening session avoids this penalty. |
| Candidate Support / Public Confidence 75–100% | Spend 20 Candidate Support points to secure a community host. Turn a fresh diary slot into a listening session. | Spend 20 Confidence points to convene a public hearing. Replace a fresh diary slot with a forum for the selected seat. |

Steady uses today's base rules. High values create an optional decision and fall after use. Each option appears only when useful. No universal extra vote multiplier. Share one action per turn across both tracks and the [Decisions tab](DECISIONS.md). Preview and undo are free. Confirm at End turn. Protect carried and pinned slots. Disable an intervention when it duplicates a card or offers no benefit.

Prototype the **low-band conditions and ordinary card changes first**. Add high-band interventions once players understand the two tracks. Do not ship permanent low-band penalties without the recovery paths below.

### Current beta · Support and Unity control the deal (C2b)

The beta starts at **3/2/2**. Location is fixed at three. Candidate Support (nationally Public Confidence) determines Diary capacity. Unity determines Crew capacity. Apply 1–33% → one, 34–66% → two and 67–100% → three independently. See [design brief C2b](DESIGN-BRIEF.md) for pins, safeguards and tests. Recovery actions open whenever a row is down to one card. The tables and worked examples below describe the earlier Crew-only system.

### Earlier rule · How Unity controlled the deal

A divided team has fewer people willing to work together. Limit **Crew** in both roles. Keep three Venue and three Diary slots so the player can still confront the rival and honour a promise. Candidate Support and Public Confidence affect public reactions only.

| Opening Unity | Crew slots | Total cards | Fresh cards with one hold in each row |
| --- | --- | --- | --- |
| 31–100% | 3 | 9 | 6 |
| 16–30% | 2 | 8 | 5 |
| 1–15% | 1 | 7 | 4 |

- Subtract each carried card from its row's capacity. At 1–15% Unity a held Crew fills the only slot. Warn before holding it and show the projected next hand for success and backfire. Normal hold expiry still applies.
- Deal in stable seeded order. Preserve the rival venue and any required hearing. Show a small “Crew 2/3 · Unity 25%” label. Redraw replaces eligible fresh cards within the same limits. Never redraw a hold or unlock a missing slot mid-turn.
- At Unity 1–30% offer **Team Meeting** in Decisions for 0 Political Power. Commit the crew to internal work. Keep its printed cost and fatigue, waive its positive effects and combos, and restore 15 Unity points at close. This works even with a held crew. Show the lost benefits before confirmation. Recovery from 1% to 31% takes two meetings in the absence of other effects.
- No extra stamina or funds penalty for low Unity. Skip future-hand recovery on turn 20. Keep the opening hand limit for that turn.

## A card should have a verb

A venue determines where a consequence lands. A diary action establishes the public commitment. Crew changes how the plan is delivered. Give a card one distinctive rule and a visible cost. Existing reach numbers are a starting point. Reduce reach on dual-purpose cards when the added ability makes them automatic choices.

| Existing card | Local rule to trial | National adaptation | Trade-off |
| --- | --- | --- | --- |
| Community Forum | Accept a promise to return with a hearing within two turns. Gain 10 Candidate Support points on delivery, lose 10 on expiry. | The promise belongs to the visited state. Any qualifying return there counts. | Reserves a future diary or route. Only one open promise. |
| Listening Session | Gain 10 Candidate Support points when low or fulfil a hearing promise. | Restore 10 Confidence points after a repeat visit. | Low reach. No double recovery for fulfilling a promise. |
| Marathon Rally | Gain 10 Candidate Support points on success, lose 10 Unity points from overwork. | Build Confidence at the expense of Party Unity. | Existing stamina fatigue remains. Test reducing fatigue if the cost is excessive. |
| Quiet Preparation | Restore 10 Unity points if a crew was mobilised last turn. | Settle a frontbench disagreement. | Gives the rival a free stop. No public appearance. |
| Morning Radio | A successful rebuttal removes one step of rival pressure. A backfire loses 10 Candidate Support points. | A successful interview reveals the rival's likely tactic next turn. | Exposes the campaign to a gaffe. Reveal intent, never the roll. |
| Policy Launch | A successful launch with research creates a prepared response for the next press question. | Prepare an extra economic response option with an explicit cost. | Without research, a backfire loses 10 points of Public Confidence or Candidate Support. |
| Volunteers | Protect against one point of crew fatigue when Unity is steady or high. | Cover one point of overnight fatigue on a field visit. | Gives up media protection. Never raises base stamina. |
| Branch Mentors | Restore 10 Unity points after a contested appearance. | Reconcile two wings of the party following a failed visit. | Replace part of the existing reach. Cannot trigger two turns in a row. |
| Full Mobilisation | Prevent the rival from building pressure this turn even if unopposed. | Contest the opposing leader's national pitch from a different seat. | Costs 10 Unity points and existing fatigue. No free second seat swing. |
| Research Desk | Show a reliable follow-up option when a promise is due. | Reduce one issue-specific backfire penalty. | Sacrifice field reach. No generic immunity. |
| Volunteer Drivers | Move the next local venue shortlist towards an unvisited booth. | Preserve the existing free interstate journey. | Low reach and no protection against hostile media. |
| Headquarters | Unlock a reconciliation action when Unity is low. | Allow a single meeting with party organisers. | Forego the venue's usual recovery if reconciliation is used. |

The first release should test six cards only. Start with Forum, Listening Session, Rally, Quiet Preparation, Branch Mentors and Full Mobilisation. Keep the longer list as alternatives. Reuse their existing art and IDs. Flag role-specific wording to prevent a local promise appearing in a national run.

### Combos and politician traits

- **Packed Hall** can offer an optional conversion of its +9 reach into +10 Candidate Support points when a community commitment is due. Keep the existing stamina discount. The player chooses which payoff they want.
- **Taking the Fight to Them** can clear an internal complaint on success, with a Unity loss on backfire. Replace part of its immediate reach bonus during this test.
- **Prime Time** can create a one-turn scrutiny marker. The next media move gains a stronger pitch and carries greater risk. A local event lets scrutiny lapse.
- A candidate trait changes conditions in the home electorate only. A party leader trait modifies national coordination or confidence. In the beta, one person holding both roles keeps both strengths but only the candidate card's weakness (23 Dec 2026), so Albanese's repeat penalty counts once. Where one person holds both roles in the standard game, apply each distinct trait once in its own scope. Cap mitigation at five percentage points per turn and keep politician collection rarity separate from these modifiers. The proposed campaign deck has stronger rare draws as described in [design brief section 2A](DESIGN-BRIEF.md).

These are later experiments. Add one conversion at a time. Avoid a confirmation screen on every combo. Use a reversible choice in the plan when a conversion exists.

## Example · three-turn recovery

Start a local turn with Unity 35%, Candidate Support 65% and a narrow poll lead. A successful Marathon Rally takes Unity to 25% and Candidate Support to 75%. The dispatch explains that tomorrow's hand will have two Crew choices. No automatic change is added to the vote estimate for reaching 75%.

Next morning the player can spend 20 Candidate Support points on a hosted listening session. They instead choose Quiet Preparation after mobilising a crew at the rally. Unity returns to 35%. The rival is unopposed and builds pressure. Candidate Support stays at 75%. On the third morning all three Crew slots return, the rival has gained ground and the hosted session remains an option. No single choice fixed every problem.

For a national example, a leader at Unity 75% and Confidence 35% can use a frontbencher to cover an interstate transfer. That makes a high-impact visit affordable now but takes Unity to 55%. Retaining Unity and using Drivers instead frees no media protection. The Compare panel should show both plans, including the next day's position.

## Keeping it fair and readable

1. Apply at most one trigger per source and cap ordinary net movement at ±20 percentage points on each track per turn. Deduct an intervention separately. Clamp final values to 1–100%. Resolve simultaneous effects from a common opening snapshot. Record any capped amount in the expanded log.
2. Guarantee Team Meeting at low Unity and Listening Session at low Candidate Support or Public Confidence. Allow both together. Check all 9, 18 or 27 combinations after travel and modifiers. Preserve three affordable plans and at least one affordable due hearing when owed. Reserve cheap fresh Venue and Diary options first. If a forced expensive crew still blocks this guarantee, show the smallest emergency stamina discount needed on the affected plans. Log every use and rebalance if frequent.
3. Avoid repeated punishment. A setback may cause one direct track loss or one delayed obligation from that source. Never stack a hidden second penalty for the same event. No random campaign collapse. Limit a spontaneous track event to one every three turns, on a separate seeded channel, and give it two viable responses.
4. Turn 19 creates no obligation due beyond election day. On turn 20 replace delayed rewards with clearly priced immediate alternatives or remove the cards. Outstanding commitments resolve exactly once. Avoid endgame stockpiling bonuses.
5. Keep two small labelled figures beside the resources. Example “Unity 35% → 25% · 2 Crew tomorrow”. During planning show conditional gains and losses separately. After play show actual changes and the next consequence. Journal entries must identify the originating card, promise or answer. Use labels as well as colour.
6. In the first version, local Unity belongs to that campaign and national Unity to the party. A future challenge for leadership should carry relationships and commitments forward. Winning a ballot would activate the leader traits. The track itself must never decide an individual MP's vote.

## Build and balance gates

| Checkpoint | Scope | Required evidence |
| --- | --- | --- |
| E1 | Pure effect resolver, opening snapshot, preview branches, saved order replay and dispatch lines under a development switch | Same seeds and choices reproduce deltas. No changes to polls or draws when disabled. Skip, reload and replay never reapply effects. |
| E2 | Six local cards, two low-band conditions, guaranteed recovery and one promise | Test 7/8/9-card deals, redraws, held-only Crew and recovery at every whole percentage, especially 1%, 15/16%, 30/31%, 74/75% and 100%. Include seven stamina, three pins, due hearings, backfires and turns 19–20. Confirm recovery is never a forced loss. |
| E3 | National cards and mirrored AI rules | Both parties pay real costs and act without seeing future rolls. Re-run all three baselines with both leaders. |
| E4 | High-band interventions, then a single combo conversion and trait trial | Compare with and without each mechanic. Remove any that create a dominant opening or meaningless click. |
| E5 | Classic question integration | Review each old response individually. Map original unity and popularity effects to the new scale. Avoid also awarding the full old polling bonus for the same effect. |

Run paired 20-turn seeds with reach-first, risk-aware, organisation-first and adaptive policies. Compare median margins, seats, majority rates, proportion of turns stuck low, repeated card choices, comeback frequency and ignored high-band actions. Investigate any run trapped low for four consecutive turns despite taking recovery actions. Aim for each track to change a real choice two to five times per campaign. Verify with human playtests. Separate scenario difficulty from party balance and test targeted travel and selective holds before changing the starting polls.

## Pairs

The list and its order live in `recipes.ts`. Only the first pair that fits is paid. A Venue and a Diary that match on tag alone earn nothing. Community Forum and Volunteers at the rival’s stop always make Taking the Fight to Them, even at a Town Hall, so the plan loses Packed Hall’s 1 stamina saving.
