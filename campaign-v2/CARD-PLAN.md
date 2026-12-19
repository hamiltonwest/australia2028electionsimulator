# Stage 3.85 · Play three, keep up to three

Implemented for the 20-turn campaign. The archived 10-turn mode retains its original draw rules.

For the proposed finite deck, stronger rarity tiers, visible stamina and Pin controls, see [design brief section 2A](DESIGN-BRIEF.md) and [roadmap C1–C5](ROADMAP.md). The table below assumes full Diary and Crew capacity, as in the standard game. The beta scales both rows under C2b.

## One useful decision now, one for tomorrow

Imagine drawing Town hall on a media day. You take Morning radio elsewhere today and keep the hall for tomorrow. During the press event you promise a public hearing, knowing you have a good location. Tomorrow the hall stays in place and two new venues arrive. The diary deal guarantees an affordable hearing option. Playing Town hall with Community forum triggers Packed hall for +9 reach and −1 stamina. If the rival counters local campaigning, you can still change course.

## The deal

| Held from last turn | New venues | New diary | New crew | Fresh cards | Hand size |
| --- | ---: | ---: | ---: | ---: | ---: |
| None | 3 | 3 | 3 | 9 | 9 |
| Town hall | 2 | 3 | 3 | 8 | 9 |
| Town hall and Volunteers | 2 | 3 | 2 | 7 | 9 |
| One in every row | 2 | 2 | 2 | 6 | 9 |

- Play one per row. Optionally keep one other card per row. Holding costs no stamina or power. The price is seeing one fewer new option.
- Keep lasts for the next turn only. A carried card can be played or discarded. It cannot be held again. The player can hold another fresh card from that row.
- Only played cards activate traits, costs, recovery, fatigue, promise checks and repetition penalties. Keep never banks unused stamina. The base reset stays at ten.
- Keep is a separate labelled toggle on each eligible card. Picking another hold in the row moves the pin. Playing the pinned card releases it immediately. All choices are reversible until End turn.
- Show “2 kept · 7 new next turn” beside End turn. Never add a separate mandatory discard screen.

## Make drawing and playing feel good

1. **Deal.** Carried cards stay face up. Fresh cards enter in row order, staggered over about 600 ms total. A held card gets a brass pin, a visible “Kept” label and a one-turn reminder. New cards are usable as soon as they land.
2. **Choose.** Clicking a card lifts it into the plan, retaining its place in the row so the board never jumps. Matching cards light up with the actual combo name and numeric bonus. Selecting Town hall highlights both hearing cards. Highlight the matching map pin in both directions.
3. **Commit.** Show stamina spent, next-turn stamina, risk, any promise at stake and the number of new cards due. Keep and Play have different shapes, labels and keyboard focus. No drag, hover or long press is required.
4. **Resolve.** The chosen three appear in sequence in the existing dispatch. Leave the scoring sequence, politician activations and poll in that screen. Unheld cards are discarded. No second scoring animation. Reuse Normal, Fast, Instant, reduced motion and sound settings.
5. **Return.** Dispatch and press consequences finish first. On return, reveal the fresh cards around the held ones. Never replay the deal on a simple rerender, journal visit or map click.

## Rules for special cases

- **Rival stop.** The rival venue is always fresh and cannot be held. A kept venue retains its type and exact polling place. If the rival moves there, move the held card to pin 1 as a combined contested stop, preserve the venue’s cost and combo identity and deal two other locations. Resolve contest risk and coverage once. Do not let the player steer the rival by pinning locations.
- **Redraw.** Keep the existing once-per-turn cost of one political power. Protect cards carried from last turn and this turn’s rival location. Replace the remaining cards. Show the replacement count before confirming. Clear outgoing pins and plays on replaced cards. Never let this turn’s pins become a free selective redraw.
- **Promises and low stamina.** Build the legal hand around fixed cards. Check all 27 combinations with actual leader discounts. Guarantee at least three affordable plans and an affordable forum or listening session whenever due. Resample only free slots. Use a deterministic cheap fallback that respects the pins.
- **Final stretch.** Turn 19 disables Keep on recovery cards excluded from the last deal, with a reason. Turn 20 hides all Keep controls. Cards with no next-turn benefit must not advertise one.
- **Saving.** Persist held IDs and exact venue names with committed orders. Validate they were dealt, eligible, unplayed and unique by row. Replay consumes the same seeded draws. Press answers, refreshes and redraws must never duplicate a hold.

## First balance check

Run `node --experimental-strip-types cards-balance.mjs 100 anthony_albanese ali_france adaptive none` and repeat with `random` and `purposeful` in the last position. Each run uses Dickson seeds 0–99, the same adaptive play policy, the second press response and no redraws. Both holding policies fill each eligible slot. Purposeful ranks spares by reach minus three times cost plus three times next-turn stamina.

| Policy | Seat wins | Mean final vote | Holds per run | Consecutive identical combos per run | Distinct card IDs seen per run |
| --- | ---: | ---: | ---: | ---: | ---: |
| None | 89 | 51.05% | 0 | 1.77 | 38.60 |
| Random | 86 | 50.95% | 52.28 | 1.88 | 37.65 |
| Purposeful | 89 | 50.96% | 52.20 | 1.82 | 37.57 |

Filling all slots reduced variety slightly without a clear win advantage. Keep the one-turn expiry and free holds for now. This sample covers one candidate and seat. It does not measure how people use selective holds for promises or future combos. Test those decisions, time per turn and overall difficulty across seats before changing costs.
