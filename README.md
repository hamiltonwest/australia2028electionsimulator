<div align="center">

# 🇦🇺 Australia 2028 Election Simulator

**Simulate the next Australian federal election seat by seat, or run the whole campaign yourself.**

[![Play now](https://img.shields.io/badge/Play_now-electionsimulator2028.au-0a7d4f?style=for-the-badge)](https://electionsimulator2028.au)

![Seats](https://img.shields.io/badge/House_seats-150-1f6feb)
![Leaders](https://img.shields.io/badge/Playable_leaders-116-d4a017)
![Cards](https://img.shields.io/badge/Campaign_cards-500%2B-c0392b)
![Honours](https://img.shields.io/badge/Honours-215-6f42c1)
![Stack](https://img.shields.io/badge/Built_with-HTML_·_CSS_·_JS-555)

</div>

---

## Overview

The Australia 2028 Election Simulator has two modes.

- **🗳️ The Sandbox** models all 150 House of Representatives electorates and the Senate. You can change the polls, leaders, events and preference flows, then watch the results come in on election night.
- **🎯 Campaign Mode** is a political strategy game. You pick a leader, guide them from late 2026 to polling day in 2028, and try to win government.

Every result is a simulation, not a prediction.

---

## 🗳️ The Sandbox

| | |
|---|---|
| **Seat-by-seat model** | Two-candidate-preferred counts for all 150 electorates, with demographic and regional swing, preference flows and an optional Coalition split |
| **Monte Carlo forecasts** | Repeated simulated elections give the chance of each party winning each seat and forming government |
| **Senate projection** | A Senate count alongside the House |
| **Live polling baseline** | National polling average built from published polls and refreshed automatically every day |
| **Scenarios** | Adjust national and state polls, change party leaders and trigger major political events |
| **Results views** | Geographic electorate map, equal-area hex cartogram, House chamber diagram, Wikipedia-style infobox and an animated election-night live count |
| **XYZ News** | Fictional rolling election-night coverage, analysis and kingmaker commentary |

---

## 🎯 Campaign Mode

### Choose your leader
**116 playable leaders** from Labor, the Liberals, the Nationals, the Greens, One Nation, the Teal independents, Katter's Australian Party and the Australian Democrats. Each one has their own perks, signature moves, personal cards and a unique Honour.

### 🏛️ Vault Legends
**18 historical leaders** can be unlocked and played, including Robert Menzies, John Curtin, Ben Chifley, Gough Whitlam, Malcolm Fraser, Bob Hawke, Paul Keating, John Howard, Tim Fischer, Don Chipp and Natasha Stott Despoja.

### The campaign
- **15 opening scenarios** and **500+ cards** covering policy, crises and campaign milestones
- Leadership spills, by-elections, leaders' debates and doorstop interviews
- National spirits, political-power decisions and voter blocs to win over
- Hung-parliament **kingmaker negotiations** on election night

### Progression
- **215 Honours** to earn
- Difficulty modes
- A collectible **leader-card binder** with custom card art
- A **tier list** ranking every leader from A to F, based on simulated runs

---

## 📄 Pages

| Page | What it covers |
|---|---|
| [`index.html`](https://electionsimulator2028.au) | The Sandbox and Campaign Mode |
| [`tier-list.html`](https://electionsimulator2028.au/tier-list.html) | Campaign Mode leader tier list |
| [`how-it-works.html`](https://electionsimulator2028.au/how-it-works.html) | How the seat model and preference engine work |
| [`data.html`](https://electionsimulator2028.au/data.html) | Published opinion polls, the MRP baseline and data sources |
| [`about.html`](https://electionsimulator2028.au/about.html) | Project background, data sources and full portrait credits |

---

## 🧩 Project Structure

<details>
<summary><b>Sandbox</b> (<code>assets/js/</code>)</summary>

| File | Purpose |
|---|---|
| `app.js` | Main simulator interface: controls, maps, chamber view, infobox and live count |
| `engine.js` | Election model: preference counts, Monte Carlo simulation and Senate count |
| `sim-data.js` | 150-seat dataset, polls, events, map shapes, hex coordinates and portrait metadata |
| `national-polls.js` | National polling average, refreshed daily |
| `poll-page.js` | Polling tables and charts on the data page |
| `news-text.js` | XYZ News headlines, analysis and kingmaker text |
| `traits.js` | Leader traits and modifiers |
| `chrome.js` / `front.js` | Shared navigation, footer, theme and front page |

</details>

<details>
<summary><b>Campaign Mode</b> (<code>assets/js/</code>)</summary>

| File | Purpose |
|---|---|
| `campaign-engine.js` | Campaign state machine, turn loop, debates, by-elections, spills and negotiations |
| `campaign-ui.js` / `campaign-board.js` | Campaign interface, briefing board and election-night flow |
| `campaign-data.js` – `campaign-data5.js` | Leaders, cards, scenarios, spirits and milestones |
| `campaign-vault.js` | Vault Legends, their unique cards and unlock rules |
| `campaign-economy.js` | Campaign economy and balance helpers |
| `campaign-achievements.js` | Honours |
| `campaign-collection.js` / `card-art.js` | Collectible leader cards and card artwork |
| `campaign-photos.js` | Photos for campaign questions |
| `tierlist-data.js` / `tierlist.js` | Tier list data and display |

</details>

<details>
<summary><b>Styles, assets and scripts</b></summary>

| Path | Purpose |
|---|---|
| `assets/css/site.css` | Site-wide light and dark themes |
| `assets/css/campaign.css` | Campaign Mode and collectible card styles |
| `assets/img/` | Favicon, party logos, chamber artwork, portraits and card art |
| `scripts/update-polls.py` | Rebuilds the national polling average from published polls |
| `scripts/test_polls.py` | Tests for the polling update |

</details>

---

## ⚖️ Notes & Credits

> **Independent simulation.** This project is not affiliated with any political party, pollster, broadcaster, the Parliament of Australia or the Australian Electoral Commission. **XYZ News** and its reporters are fictional. Campaign Mode options describe what the player chooses to do; none are quotes from real people.

- **Portraits and media:** Official Member and Senator portraits are © Commonwealth of Australia (AUSPIC / Department of Parliamentary Services), used under CC BY-NC-ND 4.0. Other images come from Wikimedia Commons and attributed editorial and archival sources. Full credits for each person are listed on [`about.html`](https://electionsimulator2028.au/about.html).
