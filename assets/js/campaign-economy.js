// Pure, deterministic Card Dust, packs, and Two-Tier Foil Upgrade economy module.
// Loaded in the browser as window.CAMPAIGN_ECON and importable in Node.js for unit testing.
(function (root) {
  const DUP_DUST = Object.freeze({ A: 180, B: 100, C: 60, D: 40, E: 25, F: 25, N: 25 });
  const PACK_SEAL_DUST = 20;
  const PACK_DUP_THRESHOLD = 1 / 3;
  const PACK_DUP_MIN = 0.20;
  const PACK_DUP_MAX = 0.30;
  const FOIL_COST = Object.freeze({ 1: 120, 2: 260, direct2: 350 });
  const FOIL_NAME = Object.freeze({
    0: 'Standard',
    1: 'Platinum Brushed Chrome',
    2: 'Parliament Prism'
  });
  const FOIL_SHORT = Object.freeze({
    0: 'Standard',
    1: 'Platinum Foil',
    2: 'Prism Edition'
  });
  const RUN_DUST = Object.freeze({ win: 50, finish: 30 });
  const HONOUR_DUST = 15;
  const CHEAT_DUST_VAULT = 100000;
  const CHEAT_MACHINE_DUST = 5000;
  const CHEAT_PACK_TOKENS = 250;
  const CARD_RARITY_ORDER = Object.freeze({ V: 0, A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, N: 7 });

  // Assigns card numbers 1..N from rarest card type (Vault Legends -> Holo Rare -> Gold ->
  // Silver -> Bronze -> Common E -> Common F -> unrated) down to most common.
  function cardNumberMap(leaders, tierlistLeaders) {
    const tlById = {};
    (tierlistLeaders || []).forEach(x => { if (x && x.id) tlById[x.id] = x; });
    const ranked = (leaders || []).filter(l => l && l.id).map((l, idx) => {
      const tl = tlById[l.id] || null;
      const rarKey = l.craftOnly ? 'V' : String((tl && tl.grade) || 'N').toUpperCase();
      const rank = CARD_RARITY_ORDER[rarKey] != null ? CARD_RARITY_ORDER[rarKey] : CARD_RARITY_ORDER.N;
      const score = tl && typeof tl.score === 'number' ? tl.score : -999;
      return { id: l.id, name: String(l.name || l.id), rank, score, idx };
    });
    ranked.sort((a, b) =>
      a.rank - b.rank ||
      b.score - a.score ||
      a.name.localeCompare(b.name) ||
      a.idx - b.idx
    );
    const map = {};
    ranked.forEach((r, i) => { map[r.id] = i + 1; });
    return map;
  }

  function isDemUnlocked(cardsState, achMap, hofRuns) {
    if (cardsState && cardsState.secrets && cardsState.secrets.dem) return true;
    if (cardsState && cardsState.owned && (cardsState.owned.don_chipp || cardsState.owned.natasha_stott_despoja)) return true;
    if (achMap && achMap.KATTER_MAJORITY) return true;
    if (Array.isArray(hofRuns) && hofRuns.some(r => r && !r.ab && r.party === 'KAP' && Number(r.seats || 0) >= 76)) return true;
    return false;
  }

  function isLeaderVisible(leader, unlockedMap) {
    if (!leader) return false;
    if (!leader.secretVault) return true;
    return !!(unlockedMap && unlockedMap[leader.secretVault]);
  }

  function visibleLeaders(leaders, unlockedMap) {
    return (leaders || []).filter(l => isLeaderVisible(l, unlockedMap));
  }

  function browserUnlockedMap() {
    let cards = null, ach = null, hof = null;
    try { cards = JSON.parse(localStorage.getItem('es2028_campaign_cards_v1') || 'null'); } catch (e) {}
    try { ach = JSON.parse(localStorage.getItem('es2028_campaign_achievements_v1') || 'null'); } catch (e) {}
    try { hof = JSON.parse(localStorage.getItem('es2028_campaign_hof_v1') || 'null'); } catch (e) {}
    return { DEM: isDemUnlocked(cards, ach, hof) };
  }

  function dupDustFor(grade) {
    const g = String(grade || 'N').toUpperCase();
    return DUP_DUST[g] != null ? DUP_DUST[g] : DUP_DUST.N;
  }

  function foilTierOf(state, id) {
    const t = Number((state && state.foil && state.foil[id]) || 0);
    return t === 2 ? 2 : t === 1 ? 1 : 0;
  }

  // the finish a card shows: Standard, a bought foil, or a set frame. Bought finishes stay owned, so players can swap freely.
  // Absent a choice, a card shows the best foil it owns (as before).
  const SET_FRAME_COST = 250;
  function finishOf(state, id) {
    const f = state && state.finish && state.finish[id], t = foilTierOf(state, id);
    if (f === 'std') return 'std';
    if (f === 'f1' && t >= 1) return 'f1';
    if (f === 'f2' && t >= 2) return 'f2';
    if (typeof f === 'string' && f.indexOf('set:') === 0) return f;
    return t === 2 ? 'f2' : t === 1 ? 'f1' : 'std';
  }
  function shownFoilOf(state, id) { const f = finishOf(state, id); return f === 'f2' ? 2 : f === 'f1' ? 1 : 0; }
  function setFinish(state, id, f) { return { ...state, finish: { ...(state.finish || {}), [id]: f } }; }
  // set frames unlock when the set is complete (the caller checks that), then cost Dust to apply to each card
  function buySetFrame(state, id, k, setDone) {
    if (setDone === false) return { ok: false, reason: 'set', state };
    if (!state || !state.owned || !state.owned[id]) return { ok: false, reason: 'locked', state };
    const key = id + '|' + k; if (state.setbuy && state.setbuy[key]) return { ok: false, reason: 'already', state };
    const have = Math.max(0, Number(state.dust) || 0); if (have < SET_FRAME_COST) return { ok: false, reason: 'insufficient', shortfall: SET_FRAME_COST - have, cost: SET_FRAME_COST, state };
    return { ok: true, cost: SET_FRAME_COST, state: { ...state, dust: have - SET_FRAME_COST, setbuy: { ...(state.setbuy || {}), [key]: Date.now() }, finish: { ...(state.finish || {}), [id]: 'set:' + k } } };
  }
  function foilUpgradeCost(currentTier, targetTier) {
    const cur = Number(currentTier) || 0;
    const tgt = Number(targetTier) || 0;
    if (tgt !== 1 && tgt !== 2) return null;
    if (tgt <= cur) return null;
    if (cur === 0 && tgt === 1) return FOIL_COST[1];
    if (cur === 1 && tgt === 2) return FOIL_COST[2];
    if (cur === 0 && tgt === 2) return FOIL_COST.direct2;
    return null;
  }

  // Ensures a browser-local card profile has valid economy fields and grants a one-time
  // retroactive Dust credit for pre-existing Honours and completed Hall of Fame campaigns.
  function ensureCardState(raw, starterIds, hofRuns, honourCount) {
    const c = raw && typeof raw === 'object' ? { ...raw } : { owned: {}, opened: 0 };
    let changed = !raw || typeof raw !== 'object';

    c.owned = c.owned && typeof c.owned === 'object' ? { ...c.owned } : {};
    c.opened = Math.max(0, Number(c.opened) || 0);
    c.bonusPacks = Math.max(0, Number(c.bonusPacks) || 0);
    c.prestigeRuns = Math.max(0, Number(c.prestigeRuns) || 0);

    if (typeof c.dust !== 'number' || !Number.isFinite(c.dust) || c.dust < 0) {
      c.dust = 0;
      changed = true;
    }
    if (!c.foil || typeof c.foil !== 'object') {
      c.foil = {};
      changed = true;
    } else {
      c.foil = { ...c.foil };
    }
    if (!c.crafted || typeof c.crafted !== 'object') {
      c.crafted = {};
      changed = true;
    } else {
      c.crafted = { ...c.crafted };
    }
    if (!c.secrets || typeof c.secrets !== 'object') {
      c.secrets = {};
      changed = true;
    } else {
      c.secrets = { ...c.secrets };
    }

    const runs = Array.isArray(hofRuns) ? hofRuns : [];
    if (!raw) {
      runs.forEach(x => {
        if (x && x.leader && !c.owned[x.leader]) c.owned[x.leader] = x.at || Date.now();
      });
    }

    (starterIds || []).forEach(id => {
      if (!c.owned[id]) {
        c.owned[id] = 1;
        changed = true;
      }
    });

    let retroDust = 0;
    if (!c.dustCredited) {
      const validRuns = runs.filter(x => x && !x.ab);
      const runCredits = validRuns.reduce((sum, r) => sum + ((r.gov || r.k === 0) ? RUN_DUST.win : RUN_DUST.finish), 0);
      const honCredits = Math.max(0, Number(honourCount) || 0) * HONOUR_DUST;
      retroDust = runCredits + honCredits;
      if (retroDust > 0) c.dust += retroDust;
      c.dustCredited = 1;
      changed = true;
    }

    if (!c.secrets.dem && isDemUnlocked(c, null, runs)) {
      c.secrets.dem = Date.now();
      changed = true;
    }

    return { state: c, changed, retroDust };
  }

  // Pack series ordered from obscure / lower-tier (Series 1) through recognisable frontbenchers
  // and state leaders (Series 2) up to marquee Prime Ministers, A/B-tier stars and household names (Series 3).
  const PACK_SERIES = [
    // Series 1 (33): lowest-rated E-tier cards and more obscure backbenchers / minor senators / niche figures
    [
      "mark_latham", "darren_chester", "pat_conaghan", "zoe_mckenzie", "sam_birrell",
      "dugald_saunders", "perin_davey", "keith_pitt", "john_barilaro", "john_anderson",
      "michael_mccormack", "kevin_hogan", "cathy_mcgowan", "anne_webster", "steph_hodgins_may",
      "mark_vaile", "warren_truss", "kerryn_phelps", "steven_marshall", "cory_bernardi",
      "nick_mckim", "madeleine_king", "julian_leeser", "simon_holmes_a_court", "malcolm_roberts",
      "tim_wilson", "elizabeth_watson_brown", "andrew_leigh", "stephen_smith", "mehreen_faruqi",
      "penny_allman_payne", "christine_milne", "alex_hawke"
    ],
    // Series 2 (33): recognisable cabinet/shadow ministers, former/current premiers, senate leaders and Teals
    [
      "chris_bowen", "wayne_swan", "mark_butler", "clare_oneil", "roger_cook",
      "jason_clare", "kristina_keneally", "michelle_rowland", "anika_wells", "ed_husic",
      "stephen_conroy", "murray_watt", "david_littleproud", "matt_canavan", "bridget_mckenzie",
      "ted_obrien", "dan_tehan", "james_paterson", "michaelia_cash", "jane_hume",
      "christopher_pyne", "jeff_kennett", "mike_baird", "dominic_perrottet", "campbell_newman",
      "david_crisafulli", "matt_kean", "david_shoebridge", "larissa_waters", "richard_di_natale",
      "max_chandler_mather", "monique_ryan", "allegra_spender"
    ],
    // Series 3 (32): Prime Ministers, A/B-tier headliners, major party leaders and iconic premiers
    [
      "anthony_albanese", "pauline_hanson", "penny_wong", "jim_chalmers", "katy_gallagher",
      "richard_marles", "tanya_plibersek", "tony_burke", "kevin_rudd", "julia_gillard",
      "tony_abbott", "malcolm_turnbull", "scott_morrison", "peter_dutton", "angus_taylor",
      "josh_frydenberg", "peter_costello", "julie_bishop", "bill_shorten", "barnaby_joyce",
      "daniel_andrews", "mark_mcgowan", "gladys_berejiklian", "peter_malinauskas", "chris_minns",
      "annastacia_palaszczuk", "andrew_hastie", "sussan_ley", "adam_bandt", "sarah_hanson_young",
      "jacinta_nampijinpa_price", "zali_steggall"
    ]
  ];
  function seriesPool(leaders, series) {
    const ids = PACK_SERIES[series - 1] || [];
    return packEligibleLeaders(leaders).filter(leader => ids.includes(leader.id));
  }
  function seriesStatus(state, leaders) {
    const owned = (state && state.owned) || {};
    const unlockAll = !!(state && state.allSeries);
    const out = {};
    [1, 2, 3].forEach(n => {
      const ids = seriesPool(leaders, n).map(l => l.id);
      const got = ids.filter(id => owned[id]).length;
      const done = ids.length > 0 && got === ids.length;
      const prev = n > 1 ? out[n - 1] : null;
      const unlocked = n === 1 || unlockAll || !!(prev && prev.unlocked && prev.done);
      out[n] = {
        series: n,
        ids,
        got,
        total: ids.length,
        left: ids.length - got,
        done,
        unlocked,
        lockedBy: unlocked ? null : n - 1
      };
    });
    return out;
  }
  function isSeriesUnlocked(state, leaders, series) {
    const st = seriesStatus(state, leaders)[Number(series)];
    return !!(st && st.unlocked);
  }

  // Standard leader packs exclude craft-only Vault Legends.
  function packEligibleLeaders(leaders) {
    return (leaders || []).filter(l => l && !l.craftOnly);
  }

  // Per-card duplicate probability for non-guaranteed slots in standard packs:
  // 0% on the very first pack opened (openedCount === 0); after the first opened pack,
  // scales from 20% up to 30% as the set fills; 100% once every pack-eligible leader is owned.
  function packDupChance(ownedPackCount, totalPackCount, openedCount) {
    const total = Math.max(0, Number(totalPackCount) || 0);
    if (!total) return 0;
    const owned = Math.max(0, Math.min(total, Number(ownedPackCount) || 0));
    if (owned >= total) return 1;
    if (openedCount != null && Number(openedCount) <= 0) return 0;
    if (owned <= 0) return 0;
    const ratio = owned / total;
    return +(PACK_DUP_MIN + (PACK_DUP_MAX - PACK_DUP_MIN) * ratio).toFixed(4);
  }

  // Draws `count` distinct leaders for a pack using rarity-weighted `pickWeighted`.
  // Pack #1 (`openedCount === 0`): all new leaders (no dupes while fresh leaders exist).
  // Pack #2+ (`openedCount >= 1`): guarantees at least 1 duplicate per pack (when owned dupes exist),
  // plus `dupChance` on remaining slots, then shuffles slot order.
  function drawPackLeaders(packPool, ownedMap, pickWeighted, rng, count, openedCount) {
    const n = Math.max(1, Number(count) || 3);
    const opened = Math.max(0, Number(openedCount) || 0);
    const owned = ownedMap || {};
    const rand = typeof rng === 'function' ? rng : Math.random;
    const poolIds = (packPool || []).map(x => (typeof x === 'string' ? x : x && x.id)).filter(Boolean);
    const fresh = poolIds.filter(id => !owned[id]);
    const dupes = poolIds.filter(id => !!owned[id]);
    const dupChance = packDupChance(dupes.length, poolIds.length, opened);
    const out = [];
    const pick = typeof pickWeighted === 'function'
      ? (list => pickWeighted(list, 1)[0])
      : (list => list[Math.min(list.length - 1, Math.floor(rand() * list.length))]);
    const takeFrom = src => {
      const id = pick(src);
      if (!id) return null;
      out.push(id);
      const idx = src.indexOf(id);
      if (idx >= 0) src.splice(idx, 1);
      return id;
    };

    const guaranteedDup = opened >= 1 && dupes.length > 0;
    if (guaranteedDup) takeFrom(dupes);

    while (out.length < n && (fresh.length || dupes.length)) {
      const wantDup = !fresh.length || (opened >= 1 && dupes.length > 0 && dupChance > 0 && rand() < dupChance);
      const src = wantDup ? dupes : fresh;
      if (!takeFrom(src)) break;
    }

    // Shuffle slot positions so the guaranteed duplicate does not always sit in slot 1.
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return { ids: out, dupChance, guaranteedDup: guaranteedDup ? 1 : 0 };
  }

  // Computes exact Dust payout for opening a 3-card pack: +20 seal bonus + rarity-scaled duplicate dust.
  function computePackDust(pulledIds, ownedBefore, rarOf) {
    const owned = ownedBefore || {};
    const perCard = (pulledIds || []).map(id => {
      const isDup = !!owned[id];
      const rar = typeof rarOf === 'function' ? rarOf(id) : 'N';
      const dust = isDup ? dupDustFor(rar) : 0;
      return { id, rar, isDup, dust };
    });
    const dupDust = perCard.reduce((s, x) => s + x.dust, 0);
    return {
      sealDust: PACK_SEAL_DUST,
      dupDust,
      totalDust: PACK_SEAL_DUST + dupDust,
      perCard
    };
  }

  function canUpgradeFoil(state, id, targetTier) {
    if (!state || !id) return { ok: false, reason: 'invalid', cost: 0, shortfall: 0, currentTier: 0 };
    const currentTier = foilTierOf(state, id);
    if (!state.owned || !state.owned[id]) {
      return { ok: false, reason: 'locked', cost: 0, shortfall: 0, currentTier };
    }
    const cost = foilUpgradeCost(currentTier, targetTier);
    if (cost == null) {
      return { ok: false, reason: 'already', cost: 0, shortfall: 0, currentTier };
    }
    const have = Math.max(0, Number(state.dust) || 0);
    if (have < cost) {
      return { ok: false, reason: 'insufficient', cost, shortfall: cost - have, currentTier };
    }
    return { ok: true, reason: 'ok', cost, shortfall: 0, currentTier };
  }

  function applyFoilUpgrade(state, id, targetTier) {
    const chk = canUpgradeFoil(state, id, targetTier);
    if (!chk.ok) return { ok: false, reason: chk.reason, cost: chk.cost, shortfall: chk.shortfall, state };
    const next = {
      ...state,
      dust: (Number(state.dust) || 0) - chk.cost,
      owned: { ...(state.owned || {}) },
      crafted: { ...(state.crafted || {}) },
      foil: { ...(state.foil || {}), [id]: Number(targetTier) },
      finish: { ...(state.finish || {}), [id]: 'f' + Number(targetTier) }
    };
    return { ok: true, reason: 'upgraded', cost: chk.cost, shortfall: 0, tier: Number(targetTier), state: next };
  }

  function awardRunDust(state, wonOrTier1) {
    const gain = wonOrTier1 ? RUN_DUST.win : RUN_DUST.finish;
    const next = { ...state, dust: (Number(state && state.dust) || 0) + gain };
    return { gain, state: next };
  }

  function awardHonourDust(state, newlyEarnedCount) {
    const n = Math.max(0, Number(newlyEarnedCount) || 0);
    const gain = n * HONOUR_DUST;
    const next = { ...state, dust: (Number(state && state.dust) || 0) + gain };
    return { gain, state: next };
  }


  // ---- Vault Legend packs: Vault Legends are no longer crafted; each party pack costs 1,000 Dust and holds one legend
  // not yet in the collection. KAP opens once every Labor, Liberal, National and Greens legend is collected; the Democrats after KAP.
  const VAULT_PACK_COST = 1000;
  const VAULT_PACKS = [
    { k: 'ALP', n: 'Labor' }, { k: 'LIB', n: 'Liberal' }, { k: 'NAT', n: 'National' }, { k: 'GRN', n: 'Greens' },
    { k: 'KAP', n: "Katter’s Australian", gate: ['ALP', 'LIB', 'NAT', 'GRN'] }, { k: 'DEM', n: 'Australian Democrats', gate: ['KAP'] }
  ];
  function vaultPackOf(L) {
    if (!L || !L.craftOnly) return null;
    if (L.party === 'KAP' || L.party === 'DEM' || L.party === 'ALP' || L.party === 'GRN') return L.party;
    if (L.party === 'LNP') return L.sb === 'Nationals' ? 'NAT' : 'LIB';
    return null;
  }
  function vaultPackStatus(state, leaders) {
    const owned = (state && state.owned) || {}, out = {};
    VAULT_PACKS.forEach(P => {
      const ids = (leaders || []).filter(L => vaultPackOf(L) === P.k).map(L => L.id);
      const got = ids.filter(id => owned[id]).length;
      out[P.k] = { ...P, ids, got, total: ids.length, left: ids.length - got, done: ids.length > 0 && got === ids.length };
    });
    VAULT_PACKS.forEach(P => { out[P.k].unlocked = !P.gate || P.gate.every(g => !out[g].total || out[g].done); });
    return out;
  }
  function applyVaultPack(state, leaders, key, rnd, nowTs) {
    const st = vaultPackStatus(state, leaders)[key];
    if (!st || !st.total) return { ok: false, reason: 'invalid', state };
    if (!st.unlocked) return { ok: false, reason: 'locked', state };
    if (!st.left) return { ok: false, reason: 'soldout', state };
    const have = Math.max(0, Number(state.dust) || 0);
    if (have < VAULT_PACK_COST) return { ok: false, reason: 'insufficient', shortfall: VAULT_PACK_COST - have, state };
    const pool = st.ids.filter(id => !(state.owned || {})[id]), r = typeof rnd === 'function' ? rnd() : Math.random();
    const id = pool[Math.min(pool.length - 1, Math.floor(r * pool.length))], ts = nowTs != null ? nowTs : Date.now();
    const next = { ...state, dust: have - VAULT_PACK_COST, owned: { ...(state.owned || {}), [id]: ts }, crafted: { ...(state.crafted || {}) },
      foil: { ...(state.foil || {}) }, secrets: { ...(state.secrets || {}) }, vaultPacks: { ...(state.vaultPacks || {}), [key]: ((state.vaultPacks || {})[key] || 0) + 1 } };
    return { ok: true, id, cost: VAULT_PACK_COST, state: next };
  }

  // Merges two card profile objects (used by ES28-PROFILE-1 import/export) without losing progress.
  function mergeCardProfiles(localCards, incomingCards) {
    const loc = localCards && typeof localCards === 'object' ? localCards : { owned: {}, opened: 0, dust: 0, foil: {}, crafted: {} };
    const inc = incomingCards && typeof incomingCards === 'object' ? incomingCards : {};
    const owned = Object.assign({}, inc.owned || {}, loc.owned || {});
    const crafted = Object.assign({}, inc.crafted || {}, loc.crafted || {});
    const foil = {};
    const allFoilKeys = new Set([...Object.keys(inc.foil || {}), ...Object.keys(loc.foil || {})]);
    allFoilKeys.forEach(k => {
      const tier = Math.max(Number((loc.foil || {})[k]) || 0, Number((inc.foil || {})[k]) || 0);
      if (tier > 0) foil[k] = Math.min(2, tier);
    });
    const secrets = Object.assign({}, inc.secrets || {}, loc.secrets || {});
    const out = {
      owned,
      opened: Math.max(Number(loc.opened) || 0, Number(inc.opened) || 0),
      bonusPacks: Math.max(Number(loc.bonusPacks) || 0, Number(inc.bonusPacks) || 0),
      prestigeRuns: Math.max(Number(loc.prestigeRuns) || 0, Number(inc.prestigeRuns) || 0),
      dust: Math.max(Number(loc.dust) || 0, Number(inc.dust) || 0),
      foil,
      crafted,
      secrets,
      dustCredited: Math.max(Number(loc.dustCredited) || 0, Number(inc.dustCredited) || 0)
    };
    if (loc.allPacks || inc.allPacks) out.allPacks = true;
    if (loc.allSeries || inc.allSeries) out.allSeries = true;
    const vp = {}; new Set([...Object.keys(loc.vaultPacks || {}), ...Object.keys(inc.vaultPacks || {})]).forEach(k => { vp[k] = Math.max(Number((loc.vaultPacks || {})[k]) || 0, Number((inc.vaultPacks || {})[k]) || 0); });
    if (Object.keys(vp).length) out.vaultPacks = vp;
    return out;
  }

  const API = {
    DUP_DUST,
    PACK_SEAL_DUST,
    PACK_DUP_THRESHOLD,
    PACK_DUP_MIN,
    PACK_DUP_MAX,
    FOIL_COST,
    FOIL_NAME,
    FOIL_SHORT,
    RUN_DUST,
    HONOUR_DUST,
    CHEAT_DUST_VAULT,
    CHEAT_MACHINE_DUST,
    CHEAT_PACK_TOKENS,
    CARD_RARITY_ORDER,
    cardNumberMap,
    isDemUnlocked,
    isLeaderVisible,
    visibleLeaders,
    browserUnlockedMap,
    dupDustFor,
    foilTierOf,
    foilUpgradeCost,
    finishOf,
    shownFoilOf,
    setFinish,
    buySetFrame,
    SET_FRAME_COST,
    ensureCardState,
    packEligibleLeaders,
    packDupChance,
    PACK_SERIES,
    seriesPool,
    seriesStatus,
    isSeriesUnlocked,
    drawPackLeaders,
    computePackDust,
    canUpgradeFoil,
    applyFoilUpgrade,
    awardRunDust,
    awardHonourDust,
    mergeCardProfiles,
    VAULT_PACK_COST,
    VAULT_PACKS,
    vaultPackOf,
    vaultPackStatus,
    applyVaultPack
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) root.CAMPAIGN_ECON = API;
})(typeof window !== 'undefined' ? window : globalThis);
