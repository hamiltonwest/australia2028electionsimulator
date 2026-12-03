const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./campaign-economy.js');

test('duplicate dust scales by rarity and includes +20 pack-seal bonus', () => {
  const owned = { a1: 1, b1: 1, c1: 1, d1: 1, e1: 1 };
  const grades = { a1: 'A', b1: 'B', c1: 'C', d1: 'D', e1: 'E', fresh1: 'A' };
  const rarOf = id => grades[id] || 'N';

  const res = E.computePackDust(['a1', 'b1', 'fresh1'], owned, rarOf);
  assert.equal(res.sealDust, 20);
  assert.equal(res.dupDust, 180 + 100);
  assert.equal(res.totalDust, 300);
  assert.equal(res.perCard[0].isDup, true);
  assert.equal(res.perCard[0].dust, 180);
  assert.equal(res.perCard[2].isDup, false);
  assert.equal(res.perCard[2].dust, 0);

  const allCommonDup = E.computePackDust(['c1', 'd1', 'e1'], owned, rarOf);
  assert.equal(allCommonDup.dupDust, 60 + 40 + 25);
  assert.equal(allCommonDup.totalDust, 145);
});

test('packEligibleLeaders excludes craft-only Vault Legends', () => {
  const leaders = [
    { id: 'anthony_albanese', party: 'ALP' },
    { id: 'paul_keating', party: 'ALP', craftOnly: true, vault: true },
    { id: 'bob_katter', party: 'KAP', craftOnly: true, vault: true }
  ];
  const eligible = E.packEligibleLeaders(leaders);
  assert.deepEqual(eligible.map(x => x.id), ['anthony_albanese']);
});

test('two-tier foil upgrades work step-by-step (0->1->2) and direct (0->2)', () => {
  const s0 = { owned: { bob_katter: 100, paul_keating: 100 }, dust: 800, foil: {}, crafted: {} };

  // Locked leader cannot be upgraded
  const locked = E.applyFoilUpgrade(s0, 'john_howard', 1);
  assert.equal(locked.ok, false);
  assert.equal(locked.reason, 'locked');

  // Step 0 -> 1 (Platinum Brushed Chrome: 120 Dust)
  const t1 = E.applyFoilUpgrade(s0, 'bob_katter', 1);
  assert.equal(t1.ok, true);
  assert.equal(t1.cost, 120);
  assert.equal(t1.state.dust, 680);
  assert.equal(E.foilTierOf(t1.state, 'bob_katter'), 1);

  // Step 1 -> 2 (Parliament Prism from Platinum: 260 Dust)
  const t2 = E.applyFoilUpgrade(t1.state, 'bob_katter', 2);
  assert.equal(t2.ok, true);
  assert.equal(t2.cost, 260);
  assert.equal(t2.state.dust, 420);
  assert.equal(E.foilTierOf(t2.state, 'bob_katter'), 2);

  // Already at max tier
  const again = E.applyFoilUpgrade(t2.state, 'bob_katter', 2);
  assert.equal(again.ok, false);
  assert.equal(again.reason, 'already');

  // Direct 0 -> 2 (Parliament Prism direct: 350 Dust)
  const direct = E.applyFoilUpgrade(t2.state, 'paul_keating', 2);
  assert.equal(direct.ok, true);
  assert.equal(direct.cost, 350);
  assert.equal(direct.state.dust, 70);
  assert.equal(E.foilTierOf(direct.state, 'paul_keating'), 2);
});

test('ensureCardState grants one-time retroactive Dust credit and stays idempotent', () => {
  const hof = [
    { leader: 'anthony_albanese', gov: true, k: 0, ab: false },
    { leader: 'angus_taylor', gov: false, k: 2, ab: false },
    { leader: 'bob_brown', gov: false, k: 3, ab: true }
  ];
  const first = E.ensureCardState(null, ['anthony_albanese', 'angus_taylor'], hof, 4);
  // 1 win (50) + 1 non-win finish (30) + 4 honours (60) = 140
  assert.equal(first.retroDust, 140);
  assert.equal(first.state.dust, 140);
  assert.equal(first.state.dustCredited, 1);

  const second = E.ensureCardState(first.state, ['anthony_albanese', 'angus_taylor'], hof, 4);
  assert.equal(second.retroDust, 0);
  assert.equal(second.state.dust, 140);
  assert.equal(second.changed, false);
});

test('awardRunDust and awardHonourDust grant exact gameplay rewards', () => {
  const base = { owned: {}, dust: 100 };
  const rWin = E.awardRunDust(base, true);
  assert.equal(rWin.gain, 50);
  assert.equal(rWin.state.dust, 150);

  const rFin = E.awardRunDust(rWin.state, false);
  assert.equal(rFin.gain, 30);
  assert.equal(rFin.state.dust, 180);

  const rHon = E.awardHonourDust(rFin.state, 3);
  assert.equal(rHon.gain, 45);
  assert.equal(rHon.state.dust, 225);
});

test('mergeCardProfiles preserves max dust, max foil tier per leader, and union of crafted/owned', () => {
  const local = {
    owned: { anthony_albanese: 1, bob_katter: 100 },
    opened: 4,
    dust: 320,
    foil: { anthony_albanese: 2, bob_katter: 1 },
    crafted: { bob_katter: 100 },
    dustCredited: 1
  };
  const incoming = {
    owned: { anthony_albanese: 1, paul_keating: 200 },
    opened: 7,
    dust: 540,
    foil: { anthony_albanese: 1, bob_katter: 2, paul_keating: 1 },
    crafted: { paul_keating: 200 },
    allPacks: true
  };
  const merged = E.mergeCardProfiles(local, incoming);
  assert.equal(merged.dust, 540);
  assert.equal(merged.opened, 7);
  assert.equal(merged.allPacks, true);
  assert.equal(merged.foil.anthony_albanese, 2);
  assert.equal(merged.foil.bob_katter, 2);
  assert.equal(merged.foil.paul_keating, 1);
  assert.ok(merged.owned.bob_katter);
  assert.ok(merged.owned.paul_keating);
  assert.ok(merged.crafted.bob_katter);
  assert.ok(merged.crafted.paul_keating);
});

test('packDupChance is 0% on first pack, ramps 20%-30% after first pack, and 100% when full', () => {
  assert.equal(E.packDupChance(5, 65, 0), 0);
  assert.equal(E.packDupChance(30, 65, 0), 0);
  const afterFirstLow = E.packDupChance(8, 65, 1);
  assert.ok(afterFirstLow >= 0.20 && afterFirstLow <= 0.22, `expected ~0.21, got ${afterFirstLow}`);
  const mid = E.packDupChance(33, 65, 3);
  assert.ok(mid >= 0.24 && mid <= 0.26, `expected ~0.25, got ${mid}`);
  const nearFull = E.packDupChance(64, 65, 10);
  assert.ok(nearFull >= 0.29 && nearFull <= 0.30, `expected ~0.30, got ${nearFull}`);
  assert.equal(E.packDupChance(65, 65, 10), 1);
});

test('drawPackLeaders is duplicate-free on first pack and guarantees at least 1 dupe on every pack after', () => {
  const pool = Array.from({ length: 65 }, (_, i) => ({ id: `L${i}` }));
  const pickFirst = (list, n) => list.slice(0, n);

  // First pack (opened = 0): even with rng=0 and 8 owned starters, produces 0 duplicates
  const owned8 = Object.fromEntries(pool.slice(0, 8).map(x => [x.id, 1]));
  const firstPack = E.drawPackLeaders(pool, owned8, pickFirst, () => 0, 3, 0);
  assert.equal(firstPack.dupChance, 0);
  assert.equal(firstPack.guaranteedDup, 0);
  assert.equal(firstPack.ids.length, 3);
  assert.equal(new Set(firstPack.ids).size, 3);
  assert.ok(firstPack.ids.every(id => !owned8[id]));

  // After first pack (opened >= 1): even with rng=0.99, ALWAYS guarantees at least 1 duplicate
  const secondPackHighRng = E.drawPackLeaders(pool, owned8, pickFirst, () => 0.99, 3, 1);
  assert.equal(secondPackHighRng.guaranteedDup, 1);
  assert.equal(secondPackHighRng.ids.length, 3);
  assert.equal(new Set(secondPackHighRng.ids).size, 3);
  assert.equal(secondPackHighRng.ids.filter(id => !!owned8[id]).length, 1);
  assert.equal(secondPackHighRng.ids.filter(id => !owned8[id]).length, 2);

  // After first pack (opened >= 1) with low rng: can produce >1 duplicate while staying distinct
  const secondPackLowRng = E.drawPackLeaders(pool, owned8, pickFirst, () => 0.05, 3, 2);
  assert.equal(secondPackLowRng.ids.length, 3);
  assert.equal(new Set(secondPackLowRng.ids).size, 3);
  assert.ok(secondPackLowRng.ids.filter(id => !!owned8[id]).length >= 2);

  // Monte Carlo check across 50 subsequent packs: every single pack has >= 1 dupe
  let seed = 42;
  const prng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 1; i <= 50; i++) {
    const res = E.drawPackLeaders(pool, owned8, pickFirst, prng, 3, i);
    const dupCount = res.ids.filter(id => !!owned8[id]).length;
    assert.ok(dupCount >= 1, `pack ${i + 1} had ${dupCount} dupes`);
    assert.equal(new Set(res.ids).size, 3);
  }

  // At 100% (65 owned): draws 3 distinct owned duplicates (Dust Pack)
  const ownedAll = Object.fromEntries(pool.map(x => [x.id, 1]));
  const full = E.drawPackLeaders(pool, ownedAll, pickFirst, () => 0.99, 3, 20);
  assert.equal(full.dupChance, 1);
  assert.equal(full.ids.length, 3);
  assert.equal(new Set(full.ids).size, 3);
  assert.ok(full.ids.every(id => !!ownedAll[id]));
});

test('cardNumberMap assigns No. 1 to rarest card type (Vault Legends) down to most common', () => {
  const leaders = [
    { id: 'common_f', name: 'Mark Latham' },
    { id: 'silver_c', name: 'Jim Chalmers' },
    { id: 'holo_a', name: 'Tanya Plibersek' },
    { id: 'vault_hi', name: 'Paul Keating', craftOnly: true },
    { id: 'gold_b', name: 'Clare O\'Neil' },
    { id: 'bronze_d', name: 'Angus Taylor' },
    { id: 'common_e', name: 'Tim Wilson' },
    { id: 'vault_lo', name: 'Bob Katter', craftOnly: true }
  ];
  const tl = [
    { id: 'common_f', grade: 'F', score: -0.6 },
    { id: 'silver_c', grade: 'C', score: 1.47 },
    { id: 'holo_a', grade: 'A', score: 2.23 },
    { id: 'vault_hi', grade: 'A', score: 2.04 },
    { id: 'gold_b', grade: 'B', score: 2.02 },
    { id: 'bronze_d', grade: 'D', score: 1.27 },
    { id: 'common_e', grade: 'E', score: 0.84 },
    { id: 'vault_lo', grade: 'F', score: 0.42 }
  ];
  const map = E.cardNumberMap(leaders, tl);
  assert.equal(map.vault_hi, 1);
  assert.equal(map.vault_lo, 2);
  assert.equal(map.holo_a, 3);
  assert.equal(map.gold_b, 4);
  assert.equal(map.silver_c, 5);
  assert.equal(map.bronze_d, 6);
  assert.equal(map.common_e, 7);
  assert.equal(map.common_f, 8);
});

test('Vault Legends come only from 1,000 Dust party packs; KAP opens after every major legend, then the Democrats', () => {
  const L = [
    { id: 'paul_keating', party: 'ALP', craftOnly: true }, { id: 'bob_hawke', party: 'ALP', craftOnly: true },
    { id: 'john_howard', party: 'LNP', craftOnly: true }, { id: 'tim_fischer', party: 'LNP', sb: 'Nationals', craftOnly: true },
    { id: 'bob_brown', party: 'GRN', craftOnly: true }, { id: 'bob_katter', party: 'KAP', craftOnly: true },
    { id: 'don_chipp', party: 'DEM', craftOnly: true }, { id: 'anthony_albanese', party: 'ALP' }
  ];
  assert.deepEqual(E.packEligibleLeaders(L).map(x => x.id), ['anthony_albanese']);
  let s = { owned: {}, dust: 900 };
  assert.equal(E.applyVaultPack(s, L, 'ALP').reason, 'insufficient');
  s = { ...s, dust: 10000 };
  let st = E.vaultPackStatus(s, L);
  assert.equal(st.KAP.unlocked, false); assert.equal(st.DEM.unlocked, false);
  assert.equal(E.applyVaultPack(s, L, 'KAP').reason, 'locked');
  const r = E.applyVaultPack(s, L, 'ALP', () => 0);
  assert.equal(r.ok, true); assert.equal(r.state.dust, 9000); assert.ok(['paul_keating', 'bob_hawke'].includes(r.id));
  s = r.state;
  ['ALP', 'LIB', 'NAT', 'GRN'].forEach(k => { while (E.vaultPackStatus(s, L)[k].left) s = E.applyVaultPack(s, L, k).state; });
  assert.equal(E.applyVaultPack(s, L, 'ALP').reason, 'soldout');
  st = E.vaultPackStatus(s, L);
  assert.equal(st.KAP.unlocked, true); assert.equal(st.DEM.unlocked, false);
  s = E.applyVaultPack(s, L, 'KAP').state;
  assert.equal(E.vaultPackStatus(s, L).DEM.unlocked, true);
  s = E.applyVaultPack(s, L, 'DEM').state;
  assert.ok(s.owned.don_chipp); assert.equal(s.dust, 10000 - 7000);
});

test('series membership is stable across roster order and excludes Vault cards', () => {
  const leaders = ['kevin_rudd', 'chris_bowen', 'andrew_leigh'].map(id => ({ id }));
  leaders.push({ id: 'anthony_albanese', craftOnly: true });
  assert.deepEqual(E.seriesPool(leaders, 1).map(l => l.id), ['andrew_leigh']);
  assert.deepEqual(E.seriesPool(leaders, 2).map(l => l.id), ['chris_bowen']);
  assert.deepEqual(E.seriesPool(leaders, 3).map(l => l.id), ['kevin_rudd']);
  assert.deepEqual(E.seriesPool(leaders, 0), []);
});

test('every pack-eligible leader in campaign data maps to exactly one series with no gaps or duplicates', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const ctx = { window: {} };
  ctx.globalThis = ctx;
  for (const f of ['campaign-data.js', 'campaign-data2.js', 'campaign-data3.js', 'campaign-data4.js', 'campaign-data5.js', 'campaign-vault.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
  }
  const allLeaders = ctx.window.CAMPAIGN_DATA.leaders;
  const eligible = E.packEligibleLeaders(allLeaders);
  const s1 = E.seriesPool(allLeaders, 1).map(l => l.id);
  const s2 = E.seriesPool(allLeaders, 2).map(l => l.id);
  const s3 = E.seriesPool(allLeaders, 3).map(l => l.id);
  const combined = [...s1, ...s2, ...s3];
  assert.equal(combined.length, eligible.length);
  assert.equal(new Set(combined).size, eligible.length);
  assert.ok(s1.includes('mark_latham') && s1.includes('john_barilaro'));
  assert.ok(s2.includes('clare_oneil') && s2.includes('david_littleproud'));
  assert.ok(s3.includes('anthony_albanese') && s3.includes('peter_dutton') && s3.includes('kevin_rudd') && s3.includes('julia_gillard'));
});

test('series unlock sequentially as prior series completes, or immediately with PackAddict (allSeries)', () => {
  const leaders = [
    { id: 'mark_latham' }, { id: 'andrew_leigh' },
    { id: 'chris_bowen' }, { id: 'clare_oneil' },
    { id: 'anthony_albanese' }, { id: 'kevin_rudd' }
  ];

  // Fresh profile: only Series 1 is unlocked
  let s = { owned: {} };
  let st = E.seriesStatus(s, leaders);
  assert.equal(st[1].unlocked, true);
  assert.equal(st[2].unlocked, false);
  assert.equal(st[2].lockedBy, 1);
  assert.equal(st[3].unlocked, false);
  assert.equal(st[3].lockedBy, 2);
  assert.equal(E.isSeriesUnlocked(s, leaders, 1), true);
  assert.equal(E.isSeriesUnlocked(s, leaders, 2), false);
  assert.equal(E.isSeriesUnlocked(s, leaders, 3), false);

  // Completing Series 1 unlocks Series 2, keeps Series 3 locked
  s = { owned: { mark_latham: 1, andrew_leigh: 1 } };
  st = E.seriesStatus(s, leaders);
  assert.equal(st[1].done, true);
  assert.equal(st[2].unlocked, true);
  assert.equal(st[3].unlocked, false);

  // Even if Series 2 is owned without Series 1, Series 3 remains locked until Series 1 & 2 are done
  const skipS1 = { owned: { chris_bowen: 1, clare_oneil: 1 } };
  assert.equal(E.isSeriesUnlocked(skipS1, leaders, 2), false);
  assert.equal(E.isSeriesUnlocked(skipS1, leaders, 3), false);

  // Completing Series 1 and Series 2 unlocks Series 3
  s = { owned: { mark_latham: 1, andrew_leigh: 1, chris_bowen: 1, clare_oneil: 1 } };
  assert.equal(E.isSeriesUnlocked(s, leaders, 3), true);

  // PackAddict (allSeries: true) unlocks all 3 immediately and persists across ensureCardState / mergeCardProfiles
  const addict = { owned: {}, allSeries: true };
  assert.equal(E.isSeriesUnlocked(addict, leaders, 1), true);
  assert.equal(E.isSeriesUnlocked(addict, leaders, 2), true);
  assert.equal(E.isSeriesUnlocked(addict, leaders, 3), true);

  const ensured = E.ensureCardState({ owned: { anthony_albanese: 1 }, opened: 0, dust: 0, foil: {}, crafted: {}, secrets: {}, allSeries: true, dustCredited: 1 }, ['anthony_albanese'], [], 0);
  assert.equal(ensured.state.allSeries, true);

  const merged = E.mergeCardProfiles({ owned: {} }, { owned: {}, allSeries: true });
  assert.equal(merged.allSeries, true);
});

test('CHEAT_PACK_TOKENS is 250 and bonusPacks and prestigeRuns persist uncapped across ensureCardState and mergeCardProfiles', () => {
  assert.equal(E.CHEAT_PACK_TOKENS, 250);
  const ensured = E.ensureCardState({ owned: { anthony_albanese: 1 }, opened: 10, dust: 0, foil: {}, crafted: {}, secrets: {}, bonusPacks: 500, prestigeRuns: 12, dustCredited: 1 }, ['anthony_albanese'], [], 0);
  assert.equal(ensured.state.bonusPacks, 500);
  assert.equal(ensured.state.prestigeRuns, 12);
  assert.equal(ensured.changed, false);

  const merged = E.mergeCardProfiles({ owned: {}, bonusPacks: 250, prestigeRuns: 4 }, { owned: {}, bonusPacks: 503, prestigeRuns: 9 });
  assert.equal(merged.bonusPacks, 503);
  assert.equal(merged.prestigeRuns, 9);
});


