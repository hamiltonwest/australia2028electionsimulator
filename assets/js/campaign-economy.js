// Pure, deterministic Card Dust, Direct Crafting, and Two-Tier Foil Upgrade economy module.
// Loaded in the browser as window.CAMPAIGN_ECON and importable in Node.js for unit testing.
(function (root) {
  const DUP_DUST = Object.freeze({ A: 180, B: 100, C: 60, D: 40, E: 25, F: 25, N: 25 });
  const PACK_SEAL_DUST = 20;
  const PACK_DUP_THRESHOLD = 1 / 3;
  const PACK_DUP_MIN = 0.20;
  const PACK_DUP_MAX = 0.30;
  const CRAFT_COST = Object.freeze({ A: 420, B: 280, C: 180, D: 120, E: 80, F: 80, N: 80, V: 500 });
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

  function rarityKeyForCraft(leader, grade) {
    if (leader && leader.craftOnly) return 'V';
    const g = String(grade || 'N').toUpperCase();
    return CRAFT_COST[g] != null ? g : 'N';
  }

  function craftCost(leader, grade) {
    if (leader && typeof leader.craftCost === 'number' && leader.craftCost > 0) return leader.craftCost;
    return CRAFT_COST[rarityKeyForCraft(leader, grade)];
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

  // Fixed rosters keep previously released cards in their original series.
  const PACK_SERIES = [
    ["andrew_leigh", "anthony_albanese", "chris_minns", "ed_husic", "julia_gillard", "kristina_keneally", "mark_mcgowan", "penny_wong", "roger_cook", "tanya_plibersek", "adam_bandt", "elizabeth_watson_brown", "mehreen_faruqi", "richard_di_natale", "allegra_spender", "malcolm_turnbull", "zali_steggall", "angus_taylor", "campbell_newman", "darren_chester", "dominic_perrottet", "jacinta_nampijinpa_price", "jeff_kennett", "josh_frydenberg", "keith_pitt", "matt_canavan", "michaelia_cash", "perin_davey", "sam_birrell", "sussan_ley", "tony_abbott", "barnaby_joyce", "mark_latham"],
    ["anika_wells", "bill_shorten", "clare_oneil", "jason_clare", "katy_gallagher", "madeleine_king", "michelle_rowland", "peter_malinauskas", "stephen_conroy", "tony_burke", "christine_milne", "larissa_waters", "nick_mckim", "sarah_hanson_young", "cathy_mcgowan", "monique_ryan", "alex_hawke", "anne_webster", "christopher_pyne", "david_crisafulli", "dugald_saunders", "james_paterson", "john_anderson", "julian_leeser", "kevin_hogan", "matt_kean", "mike_baird", "peter_costello", "scott_morrison", "ted_obrien", "warren_truss", "cory_bernardi", "pauline_hanson"],
    ["annastacia_palaszczuk", "chris_bowen", "daniel_andrews", "jim_chalmers", "kevin_rudd", "mark_butler", "murray_watt", "richard_marles", "stephen_smith", "wayne_swan", "david_shoebridge", "max_chandler_mather", "penny_allman_payne", "steph_hodgins_may", "kerryn_phelps", "simon_holmes_a_court", "andrew_hastie", "bridget_mckenzie", "dan_tehan", "david_littleproud", "gladys_berejiklian", "jane_hume", "john_barilaro", "julie_bishop", "mark_vaile", "michael_mccormack", "pat_conaghan", "peter_dutton", "steven_marshall", "tim_wilson", "zoe_mckenzie", "malcolm_roberts"],
  ];
  function seriesPool(leaders, series) {
    const ids = PACK_SERIES[series - 1] || [];
    return packEligibleLeaders(leaders).filter(leader => ids.includes(leader.id));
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

  function canCraft(state, leader, grade) {
    if (!state || !leader || !leader.id) return { ok: false, reason: 'invalid', cost: 0, shortfall: 0 };
    if (leader.craftOnly) return { ok: false, reason: 'pack', cost: VAULT_PACK_COST, shortfall: 0 };
    const cost = craftCost(leader, grade);
    if (state.owned && state.owned[leader.id]) {
      return { ok: false, reason: 'owned', cost, shortfall: 0 };
    }
    const have = Math.max(0, Number(state.dust) || 0);
    if (have < cost) {
      return { ok: false, reason: 'insufficient', cost, shortfall: cost - have };
    }
    return { ok: true, reason: 'ok', cost, shortfall: 0 };
  }

  function applyCraft(state, leader, grade, nowTs) {
    const chk = canCraft(state, leader, grade);
    if (!chk.ok) return { ok: false, reason: chk.reason, cost: chk.cost, shortfall: chk.shortfall, state };
    const ts = nowTs != null ? nowTs : Date.now();
    const next = {
      ...state,
      dust: (Number(state.dust) || 0) - chk.cost,
      owned: { ...(state.owned || {}), [leader.id]: ts },
      crafted: { ...(state.crafted || {}), [leader.id]: ts },
      foil: { ...(state.foil || {}) },
      secrets: { ...(state.secrets || {}) }
    };
    return { ok: true, reason: 'crafted', cost: chk.cost, shortfall: 0, state: next };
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
    { k: 'KAP', n: "Katter's Australian", gate: ['ALP', 'LIB', 'NAT', 'GRN'] }, { k: 'DEM', n: 'Australian Democrats', gate: ['KAP'] }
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
    CRAFT_COST,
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
    rarityKeyForCraft,
    craftCost,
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
    seriesPool,
    drawPackLeaders,
    computePackDust,
    canCraft,
    applyCraft,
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
