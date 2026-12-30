# Working on this repository

Instructions for any coding agent (Codex, Antigravity, Claude or other) taking over. State as of 30 December 2026.

## What this is

A static website, electionsimulator2028.au, published by GitHub Pages from `main`. It has two parts:

- **The main simulator** (repo root: `index.html`, `assets/`, `partials/`). Sandbox and classic Campaign Mode. Live and stable.
- **Campaign V2** (`campaign-v2/`, React 19, TypeScript, Vite, Leaflet). Built output is committed to `campaign-build/`. **Almost all current work is here, in the beta:** https://electionsimulator2028.au/campaign-build/?effects=1

The same build without `?effects=1` is the **standard game**. It must not change.

## Working order

1. `git checkout main && git pull --ff-only origin main`. Ignore the old branches `codex/campaign-v2` and `event-answer-cards`.
2. Read [ROADMAP](campaign-v2/ROADMAP.md) "Where things stand", then the brief for the area you are touching (table below).
3. Edit in `campaign-v2/`, then test, build, look at it, update the docs, commit and push to `main`.
4. Confirm it is live: the site's `campaign-build/index.html` should name the new `assets/index-*.js` file. It takes a minute or two.

The owner has asked for changes to be pushed as they are finished, and for the briefs and roadmap to be kept up to date with every change.

```sh
cd campaign-v2
npm ci                 # Node 22.18 or newer
npm run check          # only what your change can affect (add -- --all for everything)
npm test               # every test, about 6 minutes
npx tsc --noEmit -p .
npm run build          # writes ../campaign-build, commit it too

# Browser checks: Python Playwright and Chromium. Serve the REPO ROOT first.
(cd .. && python3 -m http.server 4917)   # in another terminal
python3 beta-browser.py 4917
python3 map-browser.py 4917
python3 keep-browser.py 4917             # standard game
python3 geography-browser.py 4917
python3 polling-browser.py 4917
python3 n1-browser.py 4917               # pairs, prices and swaps on the hand
python3 new-rules-browser.py 4917        # three full campaigns on the new card rules
python3 new-rules-national-browser.py 4917 # three full national campaigns
python3 office-browser.py 4917           # the campaign office at #office
python3 n1-lab-browser.py 4917           # the seven-day card lab at #lab
python3 national-night-browser.py 4917   # national election night on a fixed save
python3 wiki-browser.py 4917             # the three Wikipedia tabs after the count
python3 past-browser.py 4917             # kept elections, in the article and My Collection
python3 play-again-browser.py 4917       # New Campaign clears the save and returns to the menu
python3 desk-browser.py 4917             # thorough: seven full campaigns, several minutes
python3 tools/play-seats.py Cook Ryan    # plays to election night and saves pictures. Add "phone" for phone size
```

**Which checks to run.** Use `npm run check` before each push. It follows imports, so styles only build, wording runs only its own test, and party room work skips the election's. Card and rule changes play a few campaigns instead of dozens, with every rule still checked on every move. Pack, store and card screens each get their own short browser check. While making a run of changes, push each one on the quick check and do one full run at the end. Save `npm run check -- --all` (every campaign, six screen sizes) for changes to saves or election rules, or for the end of a stage. For a new picture or a line of text, build it, look at it and push.

Run browser checks one at a time. They time out when the computer is busy.

## Rules

- **Standard game unchanged.** Gate every new rule with `trial`, `save.experiment` or `daily`. `keep-browser.py` and `npm test` guard this.
- **A build resets saved beta campaigns.** That is accepted. Say so when reporting a release.
- **Labor results stay the same** unless a change is meant to move them. To prove it, run `b2-local.mjs` before and after on one seat and compare the files.
- **Difficulty follows real life.** Seats should be about as hard as they really would be in each polling scenario. Tune with simulations, not by hand, and record the figures in BALANCE-B2.
- **Never `git add -A` at the repo root.** There are untracked drafts and pictures. Use `git add -A campaign-v2 campaign-build campaign-geography` and add individual assets by name.
- **`campaign-geography/play` holds only playable seats.** A test compares it with the member list.
- **Real people.** Portraits credited in My Collection → Photo Credits, never on a card back, and strengths and weaknesses about campaign style, role or record only. Nothing about private life. One member (Luke Gosling) faces court charges, so his card stays neutral.
- **Only the player's own how-to-vote card** can be seen or edited. The sandbox how-to-vote designs are copied exactly.
- **Leave the top bar's score note as it is.**

## House style (full rules in DESIGN-BRIEF section 2D)

- Red and blue are for parties only. Text is at least 12 px. Touch targets are at least 44 px.
- Animation runs only when `data-pace` allows it, and respects reduced motion.
- Australian English. Title Case for headings, buttons, tabs, labels and names. Sentence case for sentences, hints and live status.
- Parties use everyday names: Greens, never GVIC or GRN. LNP is the exception. Use `partyWord` in `partyColours.ts`.
- Check phone (390 px wide) and PC (1440 px) every time. The owner uses both.
- Report to the owner in short, plain language, with the result first.

## Which document covers what (all in `campaign-v2/`)

| Document | Covers |
| --- | --- |
| [ROADMAP.md](campaign-v2/ROADMAP.md) | What is done, what is next, in order |
| [PARTY-ROOM.md](campaign-v2/PARTY-ROOM.md) | Leadership challenges: stages, rules, measures |
| [DESIGN-BRIEF.md](campaign-v2/DESIGN-BRIEF.md) | Look, screens, house style, code map (section 6) |
| [BUILD-BRIEF.md](campaign-v2/BUILD-BRIEF.md) | Campaign build page, all 150 seats, how to build or change a seat |
| [BALANCE-B2.md](campaign-v2/BALANCE-B2.md) | Local and national balance rules and every measured figure |
| [PREFERENCES-BRIEF.md](campaign-v2/PREFERENCES-BRIEF.md) | Primary votes, voter groups, how-to-vote cards, preference deals |
| [MAP-BRIEF.md](campaign-v2/MAP-BRIEF.md) | Campaign maps, areas, standing, and the national map plan (M5) |
| [DECISIONS.md](campaign-v2/DECISIONS.md), [CARD-EFFECTS.md](campaign-v2/CARD-EFFECTS.md) | Decisions, political power, card rules |
| [CARD-CATALOGUE.md](campaign-v2/CARD-CATALOGUE.md), [CARD-PICTURES.md](campaign-v2/CARD-PICTURES.md) | The planned 150 cards, and pictures to replace |

Older documents include drafts that were not built. If a document and the code disagree, trust the code and tests, then fix the document.
