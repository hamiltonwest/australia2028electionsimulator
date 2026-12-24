# Primary vote and preferences · plan

[Roadmap](ROADMAP.md) · [Design brief](DESIGN-BRIEF.md) · [B2 balance](BALANCE-B2.md)

H1–H5 are in the beta. National preference deals shipped with M5.

## Why

Today every local campaign point is Labor primary vote, taken only from the Coalition. Greens, One Nation and independent primaries never move, preference flows are fixed, and the player only sees the after-preferences figure. In practice an Australian seat is won in two steps:

1. You win **first preferences**, the primary vote.
2. You **survive the count** on other parties' preferences, which their how-to-vote (HTV) cards steer.

This plan makes both steps something the player can see and play.

## What exists already

- **Count engine** (`assets/js/engine.js`): full preference distribution by party group (Labor, Coalition, Greens, One Nation, independents, others). It already supports how-to-vote cards per party (`D.htv[e] = {o: order, o0: 2025 order, f: share who follow, f0: share now}`), with a default card per party (`htvDefault`) and a test that a changed card moves seats (`htv.test.js`). The main simulator's sandbox edits these cards today.
- **`house()`** shifts only Labor's primary, taking it from the Coalition, then counts every seat with one shared flow setting.
- **B2 stakes** (`stakes.ts`) already work through a table of primary points against two-party share for the home seat, so a change to preferences can be fed in by rebuilding that table.
- **HTV artwork** is in `assets/img/htv` (Labor red, Greens green, and leader cut-outs).

## The plan in five stages

### H1 · Show the primary (built 21 Dec, beta local campaigns with the B2 stakes)

**As built:**
- **Score note:** unchanged ("Ahead by 7.60"). The pie already switches between two-party and primary, so the bar needs nothing new.
- **Score panel:** a "Preference count" block ("Labor starts on 36.7% of first preferences", then each exclusion: "Greens out · Labor 57.6%").
- **News:** a "Count" line ("Labor 35.4% primary → 56.3% after preferences", with the final two and the two parties whose preferences help Labor most).
- **Plan outcome:** "50% chance of −0.42 primary (−0.4 after preferences), otherwise −2.04 primary (−2.0 after preferences)". The compact phone line keeps only the after-preferences figure.
- **Dispatch:** "Primary ▼ 2.62 · ▼ 2.62 after preferences, was 56.25%".

H1 is display only. In 100-seed test games Corio's results are unchanged: 23, 75 and 86 wins for bad, average and good play. What the primary view shows is that **Corio's cushion is preferences**:

| Seat | Average play primary | After preferences | Preferences add |
| --- | ---: | ---: | ---: |
| Corio | 31.5% | 52.4% | +20.9 (Greens alone about +16) |
| Dickson | 30.4% | 50.2% | +19.8 |

Labor's primary in Corio ends barely above Dickson's. H2 and H3, which let preferences move, will therefore move Corio's difficulty more than any primary-only change.

**Original plan:**

- **Top bar score:** "Primary 38.2% · After preferences 53.1%". The score tap shows a primary bar for every party in the seat, plus the final-two count rounds already produced by `house()` (the `trace`).
- **Dispatch:** each day's result reads in primary first, for example "+1.4 primary → +1.1 after preferences".
- **News ticker:** a "Count" line when the final two change, for example "Greens now second in Grayndler".

Check: the numbers match `house()` exactly, and the standard game is unchanged.

### H2 · Voter groups (built 22 Dec, first version)

**As built** (`groups.ts`):
- **Six groups:** young renters, mortgage-belt families, retirees, tradies and small business, multicultural communities, and rural and peri-urban. Each is tied to one of the sandbox's demographic divides: `rent`, `fam`, `age`, `tradie`, `multi` and `rural`.
- **Presence** in a seat comes from the seat's factor score (`seat.fz`), from 0.2 to 2 times average.
- **One step of standing** (from −3 to +3) is two things. First, 0.35 × presence primary points to Labor, taken from the parties the divide's fitted loads say the group leans to. Second, 6% × presence of the group's minor-party voters tipped to Labor, passed to the engine as how-to-vote mixes.
- **Worth per seat.** The engine counts each group's step once per seat ("+0.62 a step" for renters in Sydney, +0.76 for families in Dickson, about 0 in seats Labor cannot reach). Each step then goes through the B2 stakes (walls, slip) like any gain, as Labor primary points. The panel shows the parties it moved in its explanation only.
- **What moves standing:**
  - Every press answer has group effects, printed in the newspaper under its figures. For a gamble, both ways are shown.
  - Diary and Crew cards carry a group (for example Community forum for retirees and Union organisers for tradies): +1 on a good day, once per group every three days. The plan outcome names it.
  - Decisions: Phone bank and Postal vote drive court retirees; Doorknock blitz and Barbecue court families.
  - Preference deals (Greens swap: renters +1, retirees −1; independent swap: rural +1; One Nation exchange: tradies +1, rural +1, multicultural −2, renters −2).
  - The rival's bus, whenever it goes unopposed, courts the group worth most to you (−1, at most every other day).
- **On screen:** a "Voter groups" section in the score panel (six pips per group, presence and worth a step), and a "Voters" news line for yesterday's changes, including "Coalition courting …".

Not yet: area-level group mixes (each area's top groups), a group-targeting decision ("Courting the minor vote") and group-aware rival stops.

**Original plan:**

Each seat's voters are split into **voter groups**. Every group has two numbers the player can move:

- **Primary pull:** how many of the group vote Labor first. Moving this changes your primary vote.
- **Preference lean:** of the group members who vote Greens, One Nation, independent or other first, how many number Labor above your main opponent. Moving this changes your after-preferences share without changing your primary.

| Group | Typical home | Leans first to | Second-preference behaviour |
| --- | --- | --- | --- |
| Young renters | Inner city, near uni and rail | Greens, Labor | Strongly Labor over Coalition |
| Mortgage-belt families | Middle and outer suburbs | Labor, Coalition | Split, and moves with cost-of-living news |
| Retirees | Older suburbs, coast, towns | Coalition, Labor | Mild Coalition. Independents' voters split |
| Tradies and small business | Outer suburbs, growth corridors | Coalition, One Nation | One Nation voters mostly to Coalition |
| Multicultural communities | Logan, Ashfield, Norlane and similar | Labor | Strongly Labor, but can be lost on local issues |
| Rural and peri-urban | Edge areas such as Dayboro, Bannockburn and Samford | Coalition, independents, One Nation | Independents' voters split. Protest voters mostly Coalition |

- **Group sizes come from the sandbox's census data, which already exists for every seat** (`sim-data.js`):
  - **`cr`:** 35 census figures per seat, such as renting, aged 65+, tradies and technicians, born overseas, farming, mortgage stress and apartment dwellers.
  - **`cz`:** the same 35 figures as z-scores against the national average.
  - **`census.f`:** their names.

  Each group is built from a few of these:

  | Group | Census figures used |
  | --- | --- |
  | Young renters | Renting, aged 18–34, apartments |
  | Mortgage-belt families | Owned with a mortgage, couples with children, mortgage stress |
  | Retirees | Aged 65+, median age |
  | Tradies and small business | Tradies and technicians, construction, trade certificate |
  | Multicultural communities | Born overseas, language other than English, plus the Muslim, South Asian, Chinese, Vietnamese and Filipino figures |
  | Rural and peri-urban | Farming occupations, city–country seat type |

  Within a seat, areas get their share from the 2025 booth primaries (`booths-2025.js`). Each area card shows its top two groups.
- **Each group's party lean comes from the sandbox's demographic divides** (`dfac`: education, age, renters v owners, mortgage-belt squeeze, multicultural, city–country, affluence, secular v religious, hardship, family suburbs, Muslim, Chinese-Australian and South Asian communities). Each divide already has fitted points per party for one standard deviation (`load` and `slope`), and the engine already applies them seat by seat (`demoF`). Group standing becomes a divide setting for the home seat only, so the numbers stay the main simulator's numbers. The sandbox's named shifts, such as "Tradies swing to One Nation" and "Apartment renters go Green", become ready-made event answers.
- **Group standing runs from −3 to +3**, starting at 0. Each step changes primary pull by about 1 point within the group and preference lean by 6 percentage points.

#### How everything ties in

**Between-turn events.** Every answer moves one to three groups, in both directions. The newspaper answer buttons show it with group icons, for example "Retirees ▲ · Young renters ▼".

| Event | Answer | Effect |
| --- | --- | --- |
| Hospital wants a hearing | Back the nurses' roster claim | Retirees +1, Families +1, Tradies −1 (cost) |
| Rental crisis rally | Join the march | Young renters +2 (Greens voters preference you more), Retirees −1 |
| Local factory closing | Promise a retraining fund | Tradies +1, Families +1, PP −10 |
| Mosque extension objection | Defend the approval | Multicultural +2, Rural −1 |

**Cards.**
- **Venue:** the area decides who you reach. A day's gain lands on each group in proportion to its share of that area.
- **Diary cards carry a group tag.** Seniors forum: Retirees. Uni O-week stall: Young renters. Footy club canteen: Families, Tradies. Temple or mosque open day: Multicultural. Country show: Rural. A tagged card adds +1 group standing on success (once per group per three days), and its reach counts double toward that group's primary.
- **Crew:** some Crew cards favour a group, such as Volunteer drivers for Rural and Phone bank callers for Retirees.
- **N2–N4:** new cards built on groups, such as "Community radio interview: +1 standing with every group under 0" and "Targeted mailout: move 1 standing from one group to another".

**Decisions** (political power).
- **Phone bank** chooses a group: +1 standing with it, in place of +8 Support.
- **Press release** chooses an issue. It gives +1 standing with the groups that care and −1 with one that disagrees.
- **Postal vote drive:** Retirees +1 and a stronger early-vote effect.
- **Doorknock blitz:** +1 standing with the top group in today's area.
- **New decision "Courting the minor vote" (25 PP):** +1 preference lean with one group only, with no primary effect. A pure preference play.

**HTV card (H3).** Each deal has a group reaction. The Greens swap gives Young renters +1 and Retirees −1. The One Nation exchange gives Tradies +1 and Rural +1, but Multicultural −2 and Young renters −2. Deals work on group preference lean, so a deal is worth most in a seat full of the groups it pleases.

**The rival** campaigns for groups too. Its bus targets the area whose groups it leads least with, and the news ticker says so: "Coalition courting retirees in Belmont".

#### In the engine

- **Primary:** a group's standing change is fed into the engine's own demographic step (`demoF`, the same code the sandbox sliders use) for the home seat. That moves every party's primary by the fitted amounts, instead of only taking from the Coalition as now.
- **Preferences:** for each minor party in the home seat, its flow to Labor versus the main opponent becomes the 2025 flow plus the sum over groups of (group's share of that party's voters × group lean change). This edits only the home seat's row of the flow matrix in the copy of the data passed to `count()`.
- **B2 stakes:** groups feed the same primary-to-share table. A preference gain lifts the whole table, but the floor stays anchored to the opening.

#### On screen

- **Voter groups panel** (a tap on the seat score): one row per group with its icon, size, a primary bar showing you against your opponent, and a preference meter ("6 in 10 of their Greens and minor voters put you ahead of the Coalition").
- **Plan preview:** "+1.6 primary · Families +1".
- **Dispatch:** a "Groups" line, for example "Retirees warming (+1) · Tradies cooler (−1)".

Check: B2 rerun with groups switched on, where scripts that ignore groups should finish within ±1 point of today. Add a test that every event answer, card tag and decision group effect appears in its printed text.

### H3 · The how-to-vote card event (built 22 Dec, beta local campaigns)

**As built:**
- **When:** after day 8's dispatch and any press question, a sheet covers the desk: "Preference deals close tonight".
- **Your card:** the sandbox's Labor how-to-vote card, lifted 1:1.
  - The markup is ported in `htvCards.ts` and the sandbox CSS is copied unchanged into `htv.css`.
  - It is drawn in a shadow root (`HtvCard.tsx`), always in the sandbox's phone layout, 338px wide.
  - It is fronted by the player's candidate, seat and portrait.
  - You reorder it with the sandbox's ▲▼ buttons, Reset and Random order.
- **Only your own party's card is shown or edited.** The follow slider is replaced by a read-only prediction ("Labor voters predicted to follow the card 30%") with a gauge.
- **Deals:** open ticket, Greens swap (Greens follow rate 20% → 35%, −0.3 primary), independent swap (5% → 25%, 15 Power) and One Nation exchange (One Nation puts Labor ahead of the Coalition, Greens go open, Unity −15). Choosing a deal moves your partner into place; breaking the terms disables Print.
- **Each deal shows its change after preferences** at today's primaries, including the Greens swap's primary cost.
- **The rival** replies on day 9 (seeded): usually a Coalition–One Nation swap, or a Coalition–independent deal after a One Nation exchange. The news "Preferences" line reports both.
- **Engine:** `house()` takes the deal cards for the home seat only and passes them to `count()` as `data.htv`, the sandbox's own path. From day 9 the B2 stakes switch to a share table counted with the deal cards (`relean`), keeping the original opening and floor.
- **Saves:** `save.htv = {o, deal, follow}`. The replay checks the terms and the coverage.
- **Tests:** `preferences.test.mjs`. The full-play browser check takes the Greens swap on day 8 at every width.

**Card portrait and sheet (22 Dec, options C and S2):**
- **Portrait:** the player's Labor card shows their parliamentary portrait cut out of its green backdrop, standing at its own size in front of a softly blurred outdoor photo inside the card's arch (`alp-cutout`), as real cards do. The arch, Step 1 box and ballot are unchanged.
  - Cut-outs are made once with the site's Wikipedia Studio remover (`assets/wiki-studio/bg-remove.js`: MediaPipe person mask, plus the high-quality BRIA RMBG-1.4 matte and its edge clean-up), run in a headless browser.
  - Files go to `assets/img/htv-cut/` and the list is in `htvCuts.ts` (`map-tools/htv-cuts.py`). A member without a cut-out keeps the plain portrait.
  - Note: RMBG-1.4's licence is non-commercial.
- **Backdrops:** four outdoor photos (a park, a street with trees, weatherboards and a main street; credits on the image), chosen per seat.
- **Deal sheet (S2):**
  - A meter shows the seat after preferences now and with the chosen deal.
  - Every deal lists the preference flows it changes, for example "Greens to Labor 82% → 85%", with a bar from before to after. The flows come from the home seat's count rounds at tonight's first preferences.

Other parties' cards (Greens, One Nation, Coalition) are lifted in `htvCards.ts` too, ready for later stages. They are not shown, since you only see your own party's card. Independents, Nationals and minor parties still need their own designs (later).

**Original plan:**

**When:** a between-turn newspaper event at the end of **day 8**, before early voting opens on day 10. Front page: "Preference deals close tonight". Cards are printed on day 9 and handed out from day 10.

**What you choose:**

1. **Your own card.** Choose who you number 2 and 3 (drag on a cream ballot card with numbered boxes, laid out like the main site's HTV cards). Your order matters only if Labor is knocked out, but other parties watch it.
2. **One preference deal**, offered from the minor parties standing in your seat. Each deal changes how that party's card treats you:

| Deal | What they do | What it costs you | Typical effect |
| --- | --- | --- | --- |
| Greens swap | Greens card puts Labor 2nd and pushes harder (more Greens voters follow the card) | You number Greens 2nd. Some centre voters dislike it: −0.3 primary from the centre pool | +0.4 to +1.0 after preferences in seats with a big Greens vote |
| Independent or minor-party swap | Their card ranks Labor above the Coalition, where it was split | You rank them 2nd, and it takes 15 PP to seal | +0.3 to +1.2 where independents poll strongly |
| Open ticket | No deal, so cards stay at their 2025 flows | Nothing | 0 |
| One Nation exchange | One Nation runs an open card instead of putting the Coalition first | You rank One Nation above the Greens. Unity −15, a "Labor deal with One Nation" headline, and the Greens card goes open in reply | +0.5 to +1.5 in outer-suburban and regional seats, and −0.5 to −1.0 where the Greens are big. A true gamble |

3. **Your group standings set the price.** A deal with a party whose voters sit in groups that like you is worth more, and the preview shows this.
4. **The rival answers.** Seeded, and shown the next morning: the Coalition may sign its own deal (for example a One Nation card putting the Coalition first more firmly). The player sees "Coalition and One Nation swap preferences · flows to Coalition +6%".

**How it works in the engine:** only the home seat's count changes. `house()` gets an optional per-seat HTV override and passes a copy of the data, with `htv` and the flow matrix adjusted, to `count()` for that seat. The B2 stakes table (primary points against share) is rebuilt with the deal in place, so all later days, floors and walls use the new preference picture. The floor stays anchored to the original opening, so a deal can't raise your floor.

**Preview before you commit:** each option shows its expected change after preferences, worked out by recounting the seat at today's primaries ("Greens swap · about +0.7 after preferences · centre −0.3 primary"). Flow bars show each party's split to Labor, before and after.

### H4 · Handing out the cards (built 22 Dec, first version)

**As built:** the follow lift is set by your standing on the evening of day 8, when the booth roster is drawn up. Each area adds −4 points at standing 0, rising to +6 at standing 3, averaged over the seat's areas. The lift applies to your card and your deal partner's card. It shows under the prediction gauge ("Booth coverage +3 points from your standing in each area tonight"). Polling-place stops counting double, and the Booth captains card, are still to come.

**Original plan:**

An HTV card only works if someone hands it out. The share of each party's voters who **follow** its card (`f` in the engine) depends on booth coverage:

- **Your areas' standing** (M4) raises how many of your own voters follow your card, and how strongly your deal partner's voters follow theirs, because your volunteers staff joint booths. Standing 3 in an area: +6% follow there. Standing 0: −4%.
- **Polling-place stops from day 10** count double for coverage.
- **New Crew card "Booth captains"** for N2: +coverage at today's stop's area for the rest of the campaign.

This gives the late campaign a second goal besides primary vote: cover the booths where the deals pay.

### H5 · National preferences (in beta)

The PM and opposition leader run the same event at party level on day 8: a national Greens or One Nation preference strategy, which changes the default cards in every seat. It uses the engine's existing global flow controls (`dLG`, `dCoa`, `coaON`) and the main simulator's HTV path. Local deals in the player's seat still override.

The player orders their own party’s card. An open ticket leaves the other cards unchanged before the reply. A Labor–Greens or Coalition–One Nation swap requires second place and adds five percentage points to partner follow, with a 0.1 point national swing penalty. A cross-party swap requires ranking that partner above the usual one. Only 3% follow, backlash costs 1.1 points, and the opponent loses access to that partner. These are game parameters, not polling estimates.

The preview counts all 150 seats before the reply. The other leader can make their usual swap with the same terms if the partner is free. The seeded chance is 45% after an open ticket and 60% after a friendly swap. The response and the cost are derived from the saved order and deal. Only the national defaults feed the national run. Where the count also receives a local override, the local order wins for that group. Local and national campaigns have separate saves.

## Re-tuning the B2 stakes

Groups and preferences add new ways to move the seat, so the B2 stakes (`stakes.ts`: scale 6, floor 35% of margin, slip 30%, news ±1.2, momentum 10%) must be re-tuned as each stage lands.

- **Everything goes through the stakes.** Group, event and preference gains pass through the same walls, momentum and slip as card gains. A preference deal rebuilds the primary-to-share table but keeps the original floor. This stops stacking past the walls.
- **Keep the targets, retune the knobs.** After H2, H3 and H4, rerun `STAKES=1 b2-local.mjs` and hold these:

  | Seat | Average play | Good play | Bad play |
  | --- | --- | --- | --- |
  | Dickson | 45–55 | 70–85 | under 15 |
  | Corio and Rankin | 70–78 | 85–92 | under 30 |
  | Grayndler and Sydney | 85–93 | 95+ | under 50 |

  Change one knob at a time, in this order: scale, then floor, then news swing. Record each change in BALANCE-B2.md.
- **Scripts learn the new tools.** The spending script gains group targeting and a fixed deal per run, so "good play" keeps meaning good use of every tool.
- **Wider use means a bigger retune.** The first national preference comparison is in BALANCE-B2. Run it again if local voter groups expand to national play.

## Balance targets

- A good deal is worth **0.5–1.5 points** after preferences. That is enough to swing Dickson, but should not decide a seat on its own when the campaign is weak.
- **No option is always right.** Over 300 seeded runs per seat, each of the four deals should be the best choice in at least one seat or scenario.
- **The One Nation exchange** should have a positive average only in seats where One Nation polls over 10%.
- **Booth coverage** (H4) should move follow rates by at most ±8%.
- Any B2 stakes results still hold. Rerun `b2-local.mjs` with each fixed deal as a script policy.

## Build order and size

| Stage | Size | Depends on | First check |
| --- | --- | --- | --- |
| H1 Show the primary | 1 session | Nothing | `house()` totals match. Standard game unchanged |
| H2 Voter groups | 3–4 sessions | H1, area booth data | B2 rerun within ±1 point. Printed group effects match the game |
| H3 HTV event | 2–3 sessions | H1. H2 helps but is not needed | Engine recount equals preview. Reload and Undo keep the choice |
| H4 Handing out cards | 1 session | H3, M4 standing | Follow-rate range test |
| H5 National | In beta | H3 | Main simulator HTV test still passes |

Saved games: H3 adds the deal to the save, so beta saves reset once, as with any push.

## Open questions for review

1. Should independent and minor deals name the real local parties and candidates (from the 2025 ballot), or use generic labels such as "Local independent"? Real names are richer, but need care with living candidates.
2. Should the One Nation exchange exist at all for Labor? It is historically rare, but makes the dilemma sharp.
3. Should deals ever be revealed as broken on election night (a partner's card handed out half-heartedly)? This adds luck, which the B2 drafts deliberately removed.

## Deals for every party (X4, 23 Dec 2026)

- A player from another party gets an open ticket, a swap with their friendliest party, a swap with a neutral one, and an exchange with a rival's friend. Their main opponent is never on the list.
- Labor and the Greens never swap with One Nation, and One Nation never swaps with them. A One Nation player can still strike a Labor or Greens Exchange. It costs 15 Unity, and half the partner's usual followers tear the card up.
- One Nation as the rival only courts the Coalition or an independent.
- Labor's own four deals are unchanged.
- Coalition cards are green for the Nationals and blue for the Liberals and LNP. Independents, Community Strong, Centre Alliance and Katter’s Party use the shared card in their own colour.
