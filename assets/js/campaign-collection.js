// Collection Binder & Head-to-Head Leader Card Comparator for Campaign Mode.
// 100% static and browser-local: reads live simulator data (CAMPAIGN_DATA, TIERLIST, TRAITS, CARD_ART, CAMPAIGN_ACH)
// and browser localStorage profile records without any external requests.
window.CAMPAIGN_COLL = (() => {
  const RAR_GROUPS = [
    { key: 'A', label: 'Holo Rare', grades: ['A'], cls: 'r-A' },
    { key: 'B', label: 'Gold', grades: ['B'], cls: 'r-B' },
    { key: 'C', label: 'Silver', grades: ['C'], cls: 'r-C' },
    { key: 'D', label: 'Bronze', grades: ['D'], cls: 'r-D' },
    { key: 'EF', label: 'Common', grades: ['E', 'F', 'N'], cls: 'r-E' }
  ];
  const RAR_NAME = { A: 'Holo Rare', B: 'Gold', C: 'Silver', D: 'Bronze', E: 'Common', F: 'Common', N: 'Common', V: 'Vault Legend' };
  const RAR_ORDER = { V: -1, A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, N: 6 };
  const FOIL_LABEL = ['Standard', 'Platinum Foil', 'Prism Edition'];
  const GRADE_DESC = { A: 'Easiest to win with', B: 'Comfortable', C: 'A real contest', D: 'Tough going', E: 'Little room for error', F: 'For experienced players', N: 'Unrated' };
  // difficulty dial (chrome.js DIAL) in place of the old star ratings
  const starText = g => window.DIAL ? window.DIAL.label(g) : 'Unrated';
  const starRow = g => window.DIAL ? window.DIAL.svg(g) : '';
  const MR_LABEL = ['Tier I reached', 'Tier II reached', 'Tier III reached', 'Played'];
  const TAG_LABELS = {
    ECONOMY: 'Economy',
    COST_OF_LIVING: 'Cost of living',
    HOUSING: 'Housing',
    ENERGY: 'Energy',
    NATIONAL_SECURITY: 'National security',
    TAX: 'Tax',
    MIGRATION: 'Migration',
    CRISIS: 'Scandals and crises',
    HEALTH: 'Health'
  };

  const state = {
    bStatus: 'all', // all | owned | missing | craftable | foilready | mastered | vault | foils
    bSeries: 'all', // all | 1 | 2 | 3 | vault
    bParty: 'all',  // all | ALP | LNP | ONP | GRN | IND | KAP
    bRar: 'all',    // all | A | B | C | D | EF | V
    bSet: null,     // the set opened in the Sets panel
    bSort: 'no',    // no | grade | party | mastery | recent
    bQ: '',
    bOpen: null,    // leader id shown in Binder dossier modal
    cmpA: null,
    cmpB: null,
    cmpCardsOpen: false // mobile toggle for full 3D trading cards in Comparator
  };

  let bObs = null, bProfsMap = new Map(), bDust = 0, bCtx = null, bCD = null;
  const B_MARGIN = 550;

  const fmtSign = (v, dp) => {
    const n = +v || 0;
    const d = dp != null ? dp : (Math.abs(n) < 10 && Math.round(n * 10) !== n * 10 ? 2 : 1);
    const s = Math.abs(n).toFixed(d).replace(/\.0$/, '');
    return n > 0 ? `+${s}` : n < 0 ? `−${s}` : '0';
  };
  const fmtDate = ts => {
    if (!ts || ts <= 1) return 'Starter leader';
    try {
      return new Date(ts).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return 'Collected';
    }
  };
  const rarBucketOf = g => (g === 'E' || g === 'F' || g === 'N' || !g) ? 'EF' : g;
  const tagName = k => TAG_LABELS[k] || k.toLowerCase().replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

  // Build Hall of Fame aggregate map once per render
  function hofMap(ctx) {
    const map = {};
    (ctx.E.hall() || []).forEach(x => {
      if (!x || x.ab || !x.leader) return;
      const o = map[x.leader] || (map[x.leader] = { runs: 0, wins: 0, bestK: 9, bestTier: '', bestSeats: 0, bestScore: 0, lastAt: 0 });
      o.runs++;
      if (x.gov) o.wins++;
      if (x.k < o.bestK) { o.bestK = x.k; o.bestTier = x.tier || ''; }
      if ((x.seats || 0) > o.bestSeats) o.bestSeats = x.seats || 0;
      if ((x.score || 0) > o.bestScore) o.bestScore = x.score || 0;
      if ((x.at || 0) > o.lastAt) o.lastAt = x.at || 0;
    });
    return map;
  }

  // Raw sandbox traits with exact numeric national and demographic/state vectors
  const TRAIT_RANK = t => t === 2 ? 0 : t === 1 ? 1 : t === -1 ? 2 : t === -2 ? 3 : 4;
  function rawTraits(L, ctx) {
    const T = window.TRAITS;
    if (!T) return [];
    const P = ctx.C.PARTIES[L.party];
    const ids = T.A[L.name + '|' + (L.sb || P.ldr)] || T.A[L.name] || [];
    const fmt = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(Math.abs(v) < 1 && Math.round(Math.abs(v) * 10) !== Math.abs(v) * 10 ? 2 : 1).replace(/\.0$/, '');
    return ids.map(id => T.L[id]).filter(Boolean).slice().sort((a, b) => TRAIT_RANK(a[1]) - TRAIT_RANK(b[1])).map(t => {
      const fx = [];
      if (t[3]) fx.push(`${fmt(t[3])} nationally`);
      (t[4] || []).forEach(([k, v]) => {
        if (!v) return;
        fx.push(`${fmt(v)} in ${(T.ML || {})[k] || k.replace(/^st:/, '')}`);
      });
      return {
        n: t[0],
        tier: t[1],
        d: t[2],
        nat: +t[3] || 0,
        fx: fx.length ? fx : ['No effect on the vote'],
        mods: (t[4] || []).map(([k, v]) => ({
          key: k,
          val: +v || 0,
          isState: /^st:/.test(k),
          label: (T.ML || {})[k] || k.replace(/^st:/, '')
        }))
      };
    });
  }

  function buildProfile(L, ctx, hMap, mast, cData, seriesMap) {
    const C = ctx.C, P = C.PARTIES[L.party], EC = ctx.EC;
    const no = ctx.cardNo ? ctx.cardNo(L) : (C.leaders.indexOf(L) + 1);
    const tl = ((window.TIERLIST || {}).leaders || []).find(x => x.id === L.id) || null;
    const rar = tl ? tl.grade : 'N';
    const isVault = !!L.craftOnly;
    const series = isVault ? 0 : ((seriesMap && seriesMap[L.id]) || 0);
    const rarBucket = isVault ? 'V' : rarBucketOf(rar);
    const rarLabel = isVault ? 'Vault Legend' : RAR_NAME[rar];
    const ownedAt = (cData.owned || {})[L.id] || 0;
    const owned = !!ownedAt;
    const craftedAt = (cData.crafted || {})[L.id] || 0;
    const foilTier = EC ? (EC.shownFoilOf ? EC.shownFoilOf(cData, L.id) : EC.foilTierOf(cData, L.id)) : 0, ownedFoil = EC ? EC.foilTierOf(cData, L.id) : 0;
    const craftCost = EC ? EC.craftCost(L, rar) : (isVault ? 500 : 80);
    const dust = cData.dust || 0;
    const canDirectCraft = !isVault && !owned && dust >= craftCost;
    const foilReady = owned && !!EC && ((ownedFoil < 1 && dust >= EC.FOIL_COST[1]) || (ownedFoil === 1 && dust >= EC.FOIL_COST[2]));
    const seat = ((ctx.APP.DATA.leaders.find(x => x.name === L.name && x.party === (L.sb || P.ldr)) || {}).seat || '').replace(' (candidate)', ' (running)');
    const fac = (L.party === 'ALP' || (L.party === 'LNP' && L.sb !== 'Nationals')) && ctx.facOf(L.name) ? ctx.facOf(L.name) : '';
    const byInfo = (C.byElect || {})[L.id] || null;
    const routeShort = byInfo
      ? (L.inc ? `By-election (${byInfo[0]})` : `By-election (${byInfo[0]}) + spill`)
      : L.inc ? 'Straight to campaign' : '5-question spill first';
    const routeSteps = byInfo ? (L.inc ? 1 : 2) : L.inc ? 0 : 1;
    const art = (window.CARD_ART || {})[L.name] || null;
    const ph = art ? art.src : ctx.APP.phOf(L.name);
    const traits = rawTraits(L, ctx);
    const netNat = +traits.reduce((s, t) => s + t.nat, 0).toFixed(2);
    const demMap = {};
    traits.forEach(t => t.mods.forEach(m => {
      if (!m.val) return;
      if (!demMap[m.key]) demMap[m.key] = { key: m.key, label: m.label, isState: m.isState, val: 0 };
      demMap[m.key].val = +(demMap[m.key].val + m.val).toFixed(2);
    }));
    const hof = hMap[L.id] || { runs: 0, wins: 0, bestK: 9, bestTier: '', bestSeats: 0, bestScore: 0, lastAt: 0 };
    const prog = ctx.ldrProg(L);
    const mk = mast[L.id];
    const searchQ = (L.name + ' ' + seat + ' ' + P.n + (L.sb ? ' ' + L.sb : '') + ' ' + fac + ' ' + (byInfo ? byInfo[0] : '') + ' ' + rarLabel + ' ' + RAR_NAME[rar] + ' ' + starText(rar) + (series ? ` series ${series}` : '') + (isVault ? ' vault legend craft' : '') + (foilTier === 1 ? ' platinum chrome foil' : foilTier === 2 ? ' prism foil edition' : '') + ' no.' + String(no).padStart(3, '0')).toLowerCase();
    return {
      L, id: L.id, name: L.name, party: L.party, partyName: P.n, no, tl, rar, isVault, series, rarBucket, rarLabel,
      owned, ownedAt, craftedAt, foilTier, ownedFoil, craftCost, canDirectCraft, foilReady, seat, fac, byInfo, routeShort, routeSteps, art, ph,
      traits, netNat, demMap, hof, prog, mk, searchQ
    };
  }

  function allProfiles(ctx) {
    const hMap = hofMap(ctx), mast = ctx.E.mastery(), cData = ctx.coll();
    const list = ctx.visLeaders ? ctx.visLeaders() : ctx.C.leaders;
    const seriesMap = {};
    if (ctx.EC && ctx.EC.seriesPool) {
      [1, 2, 3].forEach(n => {
        ctx.EC.seriesPool(ctx.C.leaders, n).forEach(L => { seriesMap[L.id] = n; });
      });
    }
    return list.map(L => buildProfile(L, ctx, hMap, mast, cData, seriesMap));
  }

  function rarityTotals(profiles) {
    const regular = profiles.filter(p => !p.isVault);
    return RAR_GROUPS.map(group => {
      const cards = regular.filter(p => group.grades.includes(p.rar));
      return { ...group, total: cards.length, owned: cards.filter(p => p.owned).length };
    });
  }

  function filteredBinderProfiles(profs, dust) {
    const q = state.bQ.trim().toLowerCase();
    let list = profs.filter(p => {
      if (state.bStatus === 'owned' && !p.owned) return false;
      if (state.bStatus === 'missing' && p.owned) return false;
      if (state.bStatus === 'craftable' && (p.isVault || p.owned || (dust || 0) < p.craftCost)) return false;
      if (state.bStatus === 'foilready' && !p.foilReady) return false;
      if (state.bStatus === 'mastered' && p.mk == null) return false;
      if (state.bStatus === 'vault' && !p.isVault) return false;
      if (state.bStatus === 'foils' && !(p.owned && p.foilTier > 0)) return false;
      if (state.bSeries === 'vault' && !p.isVault) return false;
      if ((state.bSeries === '1' || state.bSeries === '2' || state.bSeries === '3') && String(p.series) !== state.bSeries) return false;
      if (state.bParty !== 'all' && p.party !== state.bParty) return false;
      if (state.bRar !== 'all' && p.rarBucket !== state.bRar) return false;
      if (q && !p.searchQ.includes(q)) return false;
      return true;
    });
    const partyOrd = ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM'];
    list = list.slice().sort((a, b) => {
      if (state.bSort === 'grade') {
        const ra = a.isVault ? 'V' : a.rar, rb = b.isVault ? 'V' : b.rar;
        const gd = (RAR_ORDER[ra] ?? 9) - (RAR_ORDER[rb] ?? 9);
        return gd || ((b.tl ? b.tl.score : -9) - (a.tl ? a.tl.score : -9)) || a.no - b.no;
      }
      if (state.bSort === 'party') {
        return partyOrd.indexOf(a.party) - partyOrd.indexOf(b.party) || (RAR_ORDER[a.rar] ?? 9) - (RAR_ORDER[b.rar] ?? 9) || a.no - b.no;
      }
      if (state.bSort === 'mastery') {
        const am = a.mk == null ? 99 : a.mk, bm = b.mk == null ? 99 : b.mk;
        return am - bm || (b.hof.bestScore - a.hof.bestScore) || (b.owned ? 1 : 0) - (a.owned ? 1 : 0) || a.no - b.no;
      }
      if (state.bSort === 'recent') {
        return (b.ownedAt || 0) - (a.ownedAt || 0) || a.no - b.no;
      }
      return a.no - b.no;
    });
    return list;
  }

  // ---- COLLECTION BINDER RENDERER
  // card sets: collect every card in a set and its cards get a set frame and badge everywhere they appear
  const SETS = [
    { k: 'labpm', n: 'Labor Prime Ministers', c: '#c8102e', ids: ['john_curtin', 'ben_chifley', 'gough_whitlam', 'bob_hawke', 'paul_keating', 'kevin_rudd', 'julia_gillard', 'anthony_albanese'] },
    { k: 'coapm', n: 'Coalition Prime Ministers', c: '#1c4f9c', ids: ['robert_menzies', 'harold_holt', 'john_mcewen', 'john_gorton', 'malcolm_fraser', 'john_howard', 'tony_abbott', 'malcolm_turnbull', 'scott_morrison'] },
    { k: 'nats', n: 'Country and Nationals Leaders', c: '#2f7d4f', ids: ['john_mcewen', 'doug_anthony', 'tim_fischer', 'john_anderson', 'mark_vaile', 'warren_truss', 'barnaby_joyce', 'michael_mccormack', 'david_littleproud'] },
    { k: 'greens', n: 'Greens Leaders', c: '#10a043', ids: ['bob_brown', 'christine_milne', 'richard_di_natale', 'adam_bandt', 'larissa_waters'] },
    { k: 'premiers', n: 'The Premiers', c: '#8a5a00', ids: ['jeff_kennett', 'joh_bjelke_petersen', 'daniel_andrews', 'annastacia_palaszczuk', 'mark_mcgowan', 'gladys_berejiklian', 'dominic_perrottet', 'mike_baird', 'campbell_newman', 'steven_marshall', 'kristina_keneally', 'chris_minns', 'peter_malinauskas', 'roger_cook', 'david_crisafulli'] },
    { k: 'treas', n: 'The Treasurers', c: '#6b4fa0', ids: ['ben_chifley', 'harold_holt', 'john_howard', 'paul_keating', 'peter_costello', 'wayne_swan', 'chris_bowen', 'scott_morrison', 'josh_frydenberg', 'jim_chalmers'] },
    { k: 'crossbench', n: 'The Crossbench', c: '#00a3ad', ids: ['cathy_mcgowan', 'kerryn_phelps', 'zali_steggall', 'allegra_spender', 'monique_ryan', 'bob_katter', 'don_chipp', 'natasha_stott_despoja'] }];
  function setsStatus(cData) { const own = (cData && cData.owned) || {}, ids = new Set(((window.CAMPAIGN_DATA || {}).leaders || []).map(l => l.id));
    return SETS.map(S => { const m = S.ids.filter(id => ids.has(id)), got = m.filter(id => own[id]).length; return { ...S, ids: m, got, total: m.length, done: m.length > 0 && got === m.length }; }); }
  // the completed sets a card belongs to
  function doneSetsOf(id, cData) { return setsStatus(cData).filter(S => S.done && S.ids.includes(id)); }
  // the set frame a card is wearing: chosen in the Finish Studio, and unlocked by completing the set or buying it with Dust
  function setFrameOk(cData, id, k) { const S = setsStatus(cData).find(x => x.k === k); return !!S && S.ids.includes(id) && !!(cData && cData.setbuy && cData.setbuy[id + '|' + k]); }
  function activeSetOf(id, cData) { const EC = window.CAMPAIGN_ECON, f = EC && EC.finishOf ? EC.finishOf(cData, id) : ''; if (!f || f.indexOf('set:') !== 0) return null; const k = f.slice(4);
    return setFrameOk(cData, id, k) ? setsStatus(cData).find(x => x.k === k) : null; }
  function vaultStore(ctx) {
    const { EC, C, esc } = ctx, cData = ctx.coll();
    const statuses = Object.values(EC.vaultPackStatus(cData, C.leaders)).filter(x => x.total);
    const vpShown = statuses.filter(x => x.unlocked), vpNext = statuses.find(x => !x.unlocked);
    const vpCol = k => k === 'LIB' ? 'var(--coa)' : k === 'NAT' ? 'var(--nat, #2f7d4f)' : ctx.PC(k);
    const VLG = { ALP: 'alp', LIB: 'lnp', NAT: 'nat', GRN: 'grn', KAP: 'kap', DEM: 'dem' };
    const vpTile = x => {
      const can = !x.done && (cData.dust || 0) >= EC.VAULT_PACK_COST, need = EC.VAULT_PACK_COST - (cData.dust || 0);
      return `<div class="bdv-pack${x.done ? ' done' : ''}" style="--pc:${vpCol(x.k)}">
        <span class="bdv-pk-art v-${x.k}" aria-hidden="true"><span class="bdv-pk-foil"></span>${VLG[x.k] ? `<img class="bdv-pk-logo" src="assets/img/logos/${VLG[x.k]}.png" alt="">` : `<b>${esc(x.k)}</b>`}<small>Vault</small></span>
        <span class="bdv-pk-info"><b>${esc(x.n)} pack</b><small>1 legend per pack · ${x.got}/${x.total} collected</small>
          <span class="bdv-pk-bar"><i style="width:${Math.round(x.got / x.total * 100)}%"></i></span></span>
        ${x.done ? '<span class="bdv-pk-done">Complete</span>' : `<button type="button" class="bdv-pk-buy" data-vpack="${x.k}"${can ? '' : ' disabled'} aria-label="Buy the ${esc(x.n)} Vault pack for 1,000 Dust">${can ? 'Open · 1,000 Dust' : `Need ${need.toLocaleString()} more Dust`}</button>`}
      </div>`;
    };
    return vpShown.map(vpTile).join('') + (vpNext ? `<div class="bdv-pack mystery" aria-label="Locked Vault pack">
        <span class="bdv-pk-art" aria-hidden="true"><b>?</b><small>Vault</small></span>
        <span class="bdv-pk-info"><b>Sealed pack</b><small>${vpNext.k === 'KAP' ? 'Collect every Labor, Liberal, National and Greens legend to reveal it.' : 'Complete the last pack to reveal it.'}</small></span>
      </div>` : '');
  }
  function renderBinder(ctx) {
    const esc = ctx.esc, C = ctx.C, EC = ctx.EC, profs = allProfiles(ctx), cData = ctx.coll();
    const total = profs.length;
    const totalPad = String(C.leaders.length).padStart(3, '0');
    const ownedCount = profs.filter(p => p.owned).length;
    const masteredCount = profs.filter(p => p.mk != null).length;
    const foilCount = profs.filter(p => p.owned && p.foilTier > 0).length;
    const vaultProfs = profs.filter(p => p.isVault).sort((a, b) => a.no - b.no);
    const vaultRange = vaultProfs.length
      ? `${String(vaultProfs[0].no).padStart(3, '0')}–${String(vaultProfs[vaultProfs.length - 1].no).padStart(3, '0')}`
      : `001–005`;
    const vaultOwned = vaultProfs.filter(p => p.owned).length;
    const VS = EC && EC.vaultPackStatus ? EC.vaultPackStatus(cData, C.leaders) : {};
    const vpList = (EC && EC.VAULT_PACKS ? EC.VAULT_PACKS : []).map(P => VS[P.k]).filter(x => x && x.total);
    const vpShown = vpList.filter(x => x.unlocked), vpNext = vpList.find(x => !x.unlocked);
    const vpTotal = vpShown.reduce((a, x) => a + x.total, 0), vpLeft = vpShown.reduce((a, x) => a + x.left, 0);
    const dust = cData.dust || 0;
    const craftableCount = profs.filter(p => p.canDirectCraft).length;
    const foilReadyCount = profs.filter(p => p.foilReady).length;
    const seriesStats = [1, 2, 3].map(n => {
      const items = profs.filter(p => p.series === n);
      return { n, owned: items.filter(p => p.owned).length, total: items.length };
    });
    const pct = Math.round(ownedCount / total * 100);
    const leftPacks = ctx.packsLeft();
    const rarOdds = rarityTotals(profs);
    const filtered = filteredBinderProfiles(profs, dust);

    const SS = setsStatus(cData);
    const partyStats = Object.entries(C.PARTIES).map(([k, P]) => {
      const items = profs.filter(p => p.party === k);
      const got = items.filter(p => p.owned).length;
      return { key: k, name: P.n, got, total: items.length, pct: items.length ? Math.round(got / items.length * 100) : 0 };
    }).filter(s => s.total > 0);

    const SEEN_KEY = 'es2028_binder_seen_v1';
    let seenAt = 0; try { seenAt = +localStorage.getItem(SEEN_KEY) || 0; } catch (e) {}
    if (!state._seenFix) { state._seenFix = seenAt; try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch (e) {} }
    const isFresh = p => p.owned && state._seenFix > 0 && (cData.owned || {})[p.id] > state._seenFix;
    bProfsMap = new Map(filtered.map(p => [p.id, p]));
    bDust = dust;
    bCtx = ctx;
    bCD = cData;
    const binderSlot = p => {
      const noStr = String(p.no).padStart(3, '0');
      const active = state.bOpen === p.id ? ' on' : '';
      const rarCls = p.isVault ? 'r-V is-vault' : `r-${p.rar}`;
      const foilCls = p.owned && p.foilTier ? ` foil-${p.foilTier}` : '';
      const finishLbl = p.owned && p.foilTier ? FOIL_LABEL[p.foilTier] : '';
      const canCraft = p.canDirectCraft;
      const pc = ctx.cardPC ? ctx.cardPC(p.L) : ctx.PC(p.party);
      const sAct = p.owned ? activeSetOf(p.id, cData) : null, sDone = sAct ? [sAct] : [];
      return `<button type="button" class="bd-slot bslot ${rarCls}${foilCls}${sDone.length ? ' set-done' : ''}${isFresh(p) ? ' fresh' : ''}${p.owned ? ' owned' : ' missing'}${canCraft ? ' ready' : ''}${active}" data-bopen="${p.id}" data-bq="${esc(p.searchQ)}" style="--pc:${pc}${sDone.length ? `;--setc:${sDone[0].c}` : ''}" aria-label="No. ${noStr} ${esc(p.name)}, ${esc(p.L.sb === 'Nationals' ? 'Nationals' : p.partyName)}, ${esc(p.rarLabel)}, ${p.owned ? (finishLbl || 'Collected') : p.isVault ? 'Vault pack · 1,000 Dust' : `Craft for ${p.craftCost} Dust`}"></button>`;
    };

    const vaultCard = p => {
      const noStr = String(p.no).padStart(3, '0');
      const img = p.ph && !/^data:image\/svg/.test(p.ph)
        ? `<img src="${esc(p.ph)}" alt="" loading="lazy"${p.art && p.art.pos ? ` style="object-position:${esc(p.art.pos)}"` : ''}>`
        : `<span class="bdv-init">${esc(String(p.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?')}</span>`;
      const canCraft = !p.owned && dust >= p.craftCost;
      const statusText = p.owned
        ? (p.foilTier ? FOIL_LABEL[p.foilTier] : 'Collected')
        : (canCraft ? `Ready · ${p.craftCost} Dust` : `Craft · ${p.craftCost} Dust`);
      const roleShort = p.party === 'KAP'
        ? 'KAP · Majority Run'
        : p.party === 'DEM'
          ? 'Democrats · Majority Run'
          : p.L.sb === 'Nationals'
            ? 'Nationals · By-election + Spill'
            : `${p.partyName} · By-election + Spill`;
      const pc = ctx.cardPC ? ctx.cardPC(p.L) : ctx.PC(p.party);
      return `<button type="button" class="bdv-card${isFresh(p) ? ' fresh' : ''}${p.owned ? ' owned' : ' locked'}${canCraft ? ' ready' : ''}${p.owned && p.foilTier ? ' foil-' + p.foilTier : ''}" data-bopen="${p.id}" style="--pc:${pc}">
        <span class="bdv-art">${img}<span class="bdv-no num">#${noStr}</span></span>
        <span class="bdv-info">
          <b>${esc(p.name)}</b>
          <small>${esc(roleShort)}</small>
          <em class="bdv-tag num${p.owned && p.foilTier ? ' f' + p.foilTier : ''}">${esc(statusText)}</em>
        </span>
      </button>`;
    };

    const rarFilterName = state.bRar === 'V'
      ? 'Vault Legend'
      : ((RAR_GROUPS.find(x => x.key === state.bRar) || {}).label || '');

    const dossierHtml = state.bOpen ? renderDossier(profs, filtered, ctx) : '';

    const hasSecretVault = vaultProfs.some(p => p.craftCost >= 1000);
    const vaultCostCopy = hasSecretVault
      ? '500 Card Dust (1,000 Dust for two mystery cards from a forgotten crossbench powerhouse)'
      : '500 Card Dust';

    return ctx.toolbar()
      + ctx.mast('Campaign Mode', 'Collection Binder', `Every leader trading card from No. 001 to No. ${totalPad}. Earn Card Dust from duplicate packs, campaigns and honours to craft missing leaders, unlock the ${vaultProfs.length} Vault Legends, or upgrade finishes to Platinum and Prism foil.`)
      + `<div class="bd-topnav"><button type="button" class="cmp-link back" data-a="back">← Back to leaders</button><div class="bd-topacts"><button type="button" class="ghost" data-a="compare">Compare two leaders →</button>${ctx.packBtn()}</div></div>`
      + `<section class="bd-summary" aria-label="Collection overview">
          <div class="bd-sum-main">
            <div class="bd-sum-head">
              <div><span class="kick">Album completion</span><h3 class="bd-big num">${ownedCount}<span>/${total}</span> <small>${pct}% collected</small></h3></div>
              <div class="bd-sum-kpis num">
                <span class="kpi-dust"><b>${dust.toLocaleString()}</b><small>Card Dust</small></span>
                <span><b>${foilCount}</b><small>Foils</small></span>
                <span><b>${masteredCount}</b><small>Played</small></span>
                <span><b>${total - ownedCount}</b><small>Missing</small></span>
                <span><b>${leftPacks}</b><small>Pack tokens</small></span>
              </div>
            </div>
            <div class="bd-meter" role="progressbar" aria-valuenow="${ownedCount}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${ownedCount} of ${total} leaders collected"><i style="width:${pct}%"></i></div>
            ${(() => {
              const allHon = ctx.visAch && ctx.achCount ? ctx.achCount() >= ctx.visAch().length : false;
              const pRuns = Math.max(0, Number(cData.prestigeRuns) || 0);
              return allHon
                ? `<p class="bd-packnote bd-prestige"><b>Post-honours prestige active:</b> all honours complete. Every finished campaign awards +1 pack token (<span class="num"><b>${pRuns.toLocaleString()}</b> prestige run${pRuns === 1 ? '' : 's'} · <b>+${pRuns.toLocaleString()}</b> bonus token${pRuns === 1 ? '' : 's'}</span>).</p>`
                : `<p class="bd-packnote">Earn one pack token per honour, then +1 token every campaign once all honours are complete. Redeem tokens in the Store.</p>`;
            })()}
          </div>
          <div class="bd-breakdowns">
            <div class="bd-bk">
              <div class="bd-bkh"><strong>By party</strong><small>Select a party to filter</small></div>
              <div class="bd-bklist">${partyStats.map(s => `<button type="button" class="bd-bkrow${state.bParty === s.key ? ' on' : ''}${s.got === s.total ? ' complete' : ''}" data-bparty="${state.bParty === s.key ? 'all' : s.key}" style="--pc:${ctx.PC(s.key)}" aria-pressed="${state.bParty === s.key}">
                <span class="bd-bkl"><i class="sw" style="background:${ctx.PC(s.key)}"></i>${esc(s.name)}</span>
                <span class="bd-bkbar"><i style="width:${s.pct}%;background:${ctx.PC(s.key)}"></i></span>
                <span class="bd-bkn num">${s.got}/${s.total}${s.got === s.total ? ' <em class="bd-done">Complete</em>' : ''}</span>
              </button>`).join('')}</div>
            </div>
            <div class="bd-bk">
              <div class="bd-bkh"><strong>By rarity</strong><small>All three series</small></div>
              <div class="bd-bklist">${rarOdds.map(r => `<button type="button" class="bd-bkrow bd-rrow ${r.cls}${state.bRar === r.key ? ' on' : ''}" data-brar="${state.bRar === r.key ? 'all' : r.key}" aria-pressed="${state.bRar === r.key}">
                <span class="bd-bkl"><i class="bd-rdiam ${r.cls}" aria-hidden="true"></i>${esc(r.label)}</span>
                <span class="bd-bkbar"><i style="width:${r.total ? Math.round(r.owned / r.total * 100) : 0}%"></i></span>
                <span class="bd-bkn num">${r.owned}/${r.total}</span>
              </button>`).join('')}<button type="button" class="bd-bkrow bd-rrow r-V${state.bRar === 'V' ? ' on' : ''}" data-brar="${state.bRar === 'V' ? 'all' : 'V'}" aria-pressed="${state.bRar === 'V'}">
                <span class="bd-bkl"><i class="bd-rdiam r-V" aria-hidden="true"></i>Vault Legend</span>
                <span class="bd-bkbar"><i style="width:${vpTotal ? Math.round(vaultOwned / vpTotal * 100) : 0}%"></i></span>
                <span class="bd-bkn num">${vaultOwned}/${vpTotal}</span>
              </button></div>
            </div>
            <div class="bd-bk bd-sets">
              <div class="bd-bkh"><strong>Sets</strong><small>${SS.filter(S => S.done).length} of ${SS.length} complete</small></div>
              <div class="bd-setgrid" role="group" aria-label="Sets">${SS.map(S => { const pct = S.total ? Math.round(S.got / S.total * 100) : 0, on = state.bSet === S.k;
                return `<button type="button" class="bd-settile${S.done ? ' complete' : ''}${on ? ' on' : ''}" style="--sc:${S.c};--p:${pct}" data-bset="${on ? '' : S.k}" aria-expanded="${on}" aria-label="${esc(S.n)}: ${S.got} of ${S.total} collected${S.done ? ', complete' : ''}">
                  <span class="bst-ring" aria-hidden="true"><b class="num">${S.got}<small>/${S.total}</small></b></span>
                  <span class="bst-n">${esc(S.n)}</span>
                  ${S.done ? '<span class="bst-done" aria-hidden="true">★ Complete</span>' : `<span class="bst-need">${S.total - S.got} to go</span>`}</button>`; }).join('')}</div>
              ${(() => { const S = SS.find(x => x.k === state.bSet); if (!S) return '';
                const pmap = {}; profs.forEach(p => { pmap[p.id] = p; });
                const mem = S.ids.map(id => pmap[id]).filter(Boolean);
                const bought = mem.filter(p => cData.setbuy && cData.setbuy[p.id + '|' + S.k]).length;
                return `<div class="bd-setopen" style="--sc:${S.c}" role="region" aria-label="${esc(S.n)} cards">
                  <div class="bso-h"><div><span class="kick">Set</span><h5>${esc(S.n)}</h5></div><div class="bso-stat"><b class="num">${S.got}/${S.total}</b><small>${S.done ? `Frame unlocked · on ${bought} card${bought === 1 ? '' : 's'}` : 'Complete it to unlock the set frame'}</small></div></div>
                  <div class="bso-cards">${mem.map(p => `<button type="button" class="bso-c${p.owned ? ' got' : ' need'}" data-bopen="${p.id}" aria-label="${esc(p.name)}: ${p.owned ? 'collected' : 'not collected yet'}">
                      <span class="bso-ph">${p.ph ? `<img src="${esc(p.ph)}" alt="" loading="lazy">` : `<i>${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</i>`}${p.owned ? '<em class="bso-tick" aria-hidden="true">✓</em>' : ''}</span>
                      <span class="bso-nm">${esc(p.name)}</span>
                      <small>${p.owned ? esc(p.rarLabel) : p.isVault ? `Vault · craft ${p.craftCost}` : `Need · craft ${p.craftCost}`}</small></button>`).join('')}</div></div>`; })()}
            </div>
          </div>
        </section>`
      + `<section class="bd-vault" aria-label="Vault Legends">
          <div class="bdv-head">
            <div><span class="kick">Archive edition · Vault packs</span><h4>Vault Legends</h4></div>
            <p>Never in regular leader packs. Each party's Vault pack costs <b>1,000 Dust</b> and holds one legend you don't have yet.</p>
          </div>
          <div class="bdv-packs">${ctx.packBtn()}</div>
          ${vaultProfs.length || vpLeft ? `<div class="bdv-row">${vaultProfs.map(vaultCard).join('')}${Array.from({ length: vpLeft }, () => `<span class="bdv-card bdv-q" aria-hidden="true"><span class="bdv-art"><b>?</b></span><span class="bdv-info"><b>Vault Legend</b><small>Still in a pack</small></span></span>`).join('')}</div>` : ''}
        </section>`
      + `<section class="bd-controls" aria-label="Filter and sort binder">
          <div class="bd-segs" role="group" aria-label="Collection status">
            ${[['all', `All (${total})`], ['owned', `Collected (${ownedCount})`], ['missing', `Unowned (${total - ownedCount})`], ['craftable', `Craftable (${craftableCount})`], ['foilready', `Foil-ready (${foilReadyCount})`], ['foils', `Foils (${foilCount})`], ['mastered', `Played (${masteredCount})`]].map(([k, lbl]) =>
              `<button type="button" class="seg${state.bStatus === k ? ' on' : ''}" data-bstatus="${k}" aria-pressed="${state.bStatus === k}">${lbl}</button>`
            ).join('')}
          </div>
          <div class="bd-series-segs" role="group" aria-label="Filter by series">
            ${[['all', 'All series'], ...seriesStats.map(s => [String(s.n), `Series ${s.n} (${s.owned}/${s.total})`]), ['vault', `Vault Legends (${vaultOwned}/${vaultProfs.length})`]].map(([k, lbl]) =>
              `<button type="button" class="seg${state.bSeries === k ? ' on' : ''}" data-bseries="${k}" aria-pressed="${state.bSeries === k}">${lbl}</button>`
            ).join('')}
          </div>
          <div class="bd-tools">
            <label class="bd-search"><span class="sr">Search binder</span><input id="bdq" type="search" placeholder="Search name, seat, party, series, foil or #${totalPad}…" autocomplete="off" value="${esc(state.bQ)}"></label>
            <label class="bd-sort"><span class="kick">Sort</span><select id="bdsort" class="cs-sel">
              <option value="no"${state.bSort === 'no' ? ' selected' : ''}>Card number (001–${totalPad})</option>
              <option value="grade"${state.bSort === 'grade' ? ' selected' : ''}>Rarity and difficulty</option>
              <option value="party"${state.bSort === 'party' ? ' selected' : ''}>Party</option>
              <option value="mastery"${state.bSort === 'mastery' ? ' selected' : ''}>Mastery and best score</option>
              <option value="recent"${state.bSort === 'recent' ? ' selected' : ''}>Recently collected</option>
            </select></label>
            ${(state.bStatus !== 'all' || state.bSeries !== 'all' || state.bParty !== 'all' || state.bRar !== 'all' || state.bQ)
              ? `<button type="button" class="cmp-link bd-clear" data-a="bclear">Clear filters</button>` : ''}
          </div>
          <p class="bd-count cmp-note" id="bdcount" role="status">Showing <b class="num">${filtered.length}</b> of ${total} cards${state.bSeries !== 'all' ? ' · ' + (state.bSeries === 'vault' ? 'Vault Legends' : `Series ${state.bSeries}`) : ''}${state.bParty !== 'all' ? ' · ' + esc(C.PARTIES[state.bParty].n) : ''}${state.bRar !== 'all' ? ' · ' + esc(rarFilterName) : ''}</p>
        </section>`
      + (() => {
          if (['owned', 'foils', 'foilready', 'mastered', 'vault'].includes(state.bStatus) || state.bSeries === 'vault' || state.bRar === 'V') return '';
          const qcAll = filtered.filter(p => p.canDirectCraft).slice().sort((a, b) => a.craftCost - b.craftCost || a.no - b.no);
          if (!qcAll.length) return '';
          const shown = qcAll.slice(0, 6);
          return `<section class="bd-qcraft-bar" aria-label="Quick craft missing leaders">
            <div class="bd-qcraft-hd"><span class="kick">Quick craft</span><small class="num">${qcAll.length} missing leader${qcAll.length === 1 ? '' : 's'} ready to craft · ${dust.toLocaleString()} Dust available</small>${qcAll.length > 6 && state.bStatus !== 'craftable' ? `<button type="button" class="cmp-link" data-bstatus="craftable">Show all ${qcAll.length}</button>` : ''}</div>
            <div class="bd-qcraft-list">${shown.map(p => {
              const pc = ctx.cardPC ? ctx.cardPC(p.L) : ctx.PC(p.party);
              return `<button type="button" class="bd-qcraft-chip" data-qcraft="${p.id}" style="--pc:${pc}" aria-label="Craft ${esc(p.name)} for ${p.craftCost} Card Dust"><i aria-hidden="true"></i><b>${esc(p.name)}</b><small class="num">${p.craftCost} Dust</small></button>`;
            }).join('')}</div>
          </section>`;
        })()
      + (filtered.length
        ? `<div class="bd-grid" id="bdgrid">${filtered.map(binderSlot).join('')}</div>`
        : `<div class="bd-empty"><p>No leader cards match your current filters.</p><button type="button" class="ghost" data-a="bclear">Show all ${total} cards</button></div>`)
      + dossierHtml;
  }

  function renderDossier(profs, filtered, ctx) {
    const esc = ctx.esc, EC = ctx.EC, cData = ctx.coll(), dust = cData.dust || 0;
    const p = profs.find(x => x.id === state.bOpen);
    if (!p) return '';
    const navPool = filtered.some(x => x.id === p.id) ? filtered : profs;
    const idx = navPool.findIndex(x => x.id === p.id);
    const prev = idx > 0 ? navPool[idx - 1] : navPool[navPool.length - 1];
    const next = idx >= 0 && idx < navPool.length - 1 ? navPool[idx + 1] : navPool[0];
    const noStr = String(p.no).padStart(3, '0');
    const L = p.L;
    const tl = p.tl;
    const cardHtml = ctx.buildTCard(L, { inModal: true, hideCompareBtn: true });

    const acqText = p.owned
      ? (p.craftedAt ? `Crafted · ${fmtDate(p.craftedAt)}` : fmtDate(p.ownedAt))
      : (p.isVault ? 'Craft-only Vault Legend (not in packs)' : `Leader packs or direct craft (${p.craftCost} Dust)`);

    const craftShortfall = Math.max(0, p.craftCost - dust);
    const cost1 = EC ? EC.foilUpgradeCost(p.ownedFoil, 1) : 120;
    const cost2 = EC ? EC.foilUpgradeCost(p.ownedFoil, 2) : (p.ownedFoil === 1 ? 260 : 350);

    const workshopHtml = !p.owned
      ? `<div class="bd-dsec bd-craft">
          <div class="bd-whead"><span class="kick">Direct Craft Workshop</span><span class="bd-dbal num">Balance: <b>${dust.toLocaleString()}</b> Dust</span></div>
          <p class="bd-wcopy">${p.isVault
            ? `Vault Legend No. ${noStr} never drops in regular packs. Craft ${esc(p.name)} directly with Card Dust to unlock their full 2028 campaign.`
            : `Skip the pack odds and craft ${esc(p.name)} directly for <b>${p.craftCost} Card Dust</b>.`}</p>
          <button type="button" class="bd-craft-btn${craftShortfall ? ' locked' : ''}" data-craft="${p.id}"${craftShortfall ? ' disabled' : ''}>${craftShortfall
            ? `Need ${craftShortfall.toLocaleString()} more Dust (${p.craftCost} required)`
            : `Craft ${esc(p.name)} for ${p.craftCost} Dust`}</button>
        </div>`
      : `<div class="bd-dsec bd-foil-studio">
          <div class="bd-whead"><span class="kick">Card Finish Studio</span><span class="bd-dbal num">Balance: <b>${dust.toLocaleString()}</b> Dust</span></div>
          <div class="bd-foil-grid">${(() => {
            const fin = EC && EC.finishOf ? EC.finishOf(cData, p.id) : 'std', of = p.ownedFoil || 0, SC = EC ? EC.SET_FRAME_COST : 250;
            const use = (f, on) => on ? '<span class="bd-fstat num">Active</span>' : `<button type="button" class="bd-fbtn use" data-finish="${p.id}:${f}">Use</button>`;
            const row = (cls, sw, name, sub, act, ctl) => `<div class="bd-fopt ${cls}${act ? ' active' : ''}"><span class="bd-fsw ${sw}" aria-hidden="true"></span><span class="bd-fmeta"><b>${name}</b><small>${sub}</small></span>${ctl}</div>`;
            const sets = setsStatus(cData).filter(S => S.ids.includes(p.id));
            return row('', 'std', 'Standard', 'Archival print', fin === 'std', use('std', fin === 'std'))
              + row('f1', 'plat', 'Platinum Brushed Chrome', 'Machined steel sheen and chrome trim', fin === 'f1', of >= 1 ? use('f1', fin === 'f1') : `<button type="button" class="bd-fbtn" data-foil="${p.id}:1"${dust < cost1 ? ' disabled' : ''}>${dust < cost1 ? `Need ${cost1 - dust}` : `${cost1} Dust`}</button>`)
              + row('f2', 'prism', 'Parliament Prism', 'Pearlescent spectrum refraction', fin === 'f2', of >= 2 ? use('f2', fin === 'f2') : `<button type="button" class="bd-fbtn" data-foil="${p.id}:2"${dust < cost2 ? ' disabled' : ''}>${dust < cost2 ? `Need ${cost2 - dust}` : `${cost2} Dust`}</button>`)
              + sets.map(S => { const f = 'set:' + S.k, bought = !!(cData.setbuy && cData.setbuy[p.id + '|' + S.k]);
                  const sub = bought ? 'Owned' : S.done ? `Set complete · ${S.got}/${S.total} · now available` : `Locked · complete the set first (${S.got}/${S.total})`;
                  const ctl = bought ? use(f, fin === f) : S.done ? `<button type="button" class="bd-fbtn" data-setbuy="${p.id}:${S.k}"${dust < SC ? ' disabled' : ''}>${dust < SC ? `Need ${SC - dust}` : `${SC} Dust`}</button>` : '<span class="bd-fstat num bd-flock">🔒 Locked</span>';
                  return row('fset' + (S.done || bought ? '' : ' locked'), 'setsw" style="--setc:' + S.c, `${esc(S.n.replace(/\b\w+/g, (w, i) => i && /^(and|of|the)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)))} Frame`, sub, fin === f && bought, ctl); }).join(''); })()}
        </div>`;

    return `<div class="bd-modal" role="dialog" aria-modal="true" aria-labelledby="bdd-title" data-bdclose="bg">
      <div class="bd-sheet" style="--pc:${ctx.cardPC ? ctx.cardPC(p.L) : ctx.PC(p.party)}">
        <div class="bd-sh-top">
          <div class="bd-sh-id">
            <span class="kick">Card No. ${noStr}/${String(profs.length).padStart(3, '0')} · ${esc(p.rarLabel)}${p.owned && p.foilTier ? ' · ' + esc(FOIL_LABEL[p.foilTier]) : ''}</span>
            <h3 id="bdd-title">${esc(p.name)}</h3>
            <p class="bd-sh-sub">${esc(p.partyName)}${p.fac ? ' · ' + esc(p.fac) : ''}${p.seat ? ' · ' + esc(p.seat) : ''}</p>
          </div>
          <div class="bd-sh-nav">
            <button type="button" class="ghost bd-navbtn" data-bopen="${prev.id}" aria-label="Previous card: ${esc(prev.name)}">← Prev</button>
            <button type="button" class="ghost bd-navbtn" data-bopen="${next.id}" aria-label="Next card: ${esc(next.name)}">Next →</button>
            <button type="button" class="bd-x" data-a="bclose" aria-label="Close card dossier">&times;</button>
          </div>
        </div>
        <div class="bd-sh-body">
          <div class="bd-sh-card">${cardHtml}<p class="bd-flipcap">Tap card to flip front and back</p></div>
          <div class="bd-sh-info">
            <div class="bd-dsec">
              <span class="kick">Collection status</span>
              <dl class="bd-dl num">
                <div><dt>Status</dt><dd>${p.owned ? `Collected · ${esc(FOIL_LABEL[p.foilTier])}` : (p.isVault ? 'Locked · Vault Legend' : 'Not yet collected')}</dd></div>
                <div><dt>Acquired</dt><dd>${esc(acqText)}</dd></div>
                <div><dt>Honours</dt><dd>${p.prog.a}/${p.prog.h}</dd></div>
                <div><dt>Leader-only answers</dt><dd>${p.prog.b}/${p.prog.o}</dd></div>
              </dl>
            </div>
            ${workshopHtml}
            ${tl ? `<div class="bd-dsec">
              <span class="kick">Campaign benchmark (${starText(tl.grade)})</span>
              <dl class="bd-dl num">
                <div><dt>Difficulty</dt><dd>${starText(tl.grade)} · ${GRADE_DESC[tl.grade] || ''}</dd></div>
                <div><dt>Win rate</dt><dd>${tl.win}%${tl.fail ? ` · ${tl.fail}% pre-campaign exit` : ''}</dd></div>
                <div><dt>Typical seats</dt><dd>${tl.seatsR} (${esc(tl.typ)})</dd></div>
                <div><dt>Optimal ceiling</dt><dd>${tl.seatsB} (${esc(tl.top)})</dd></div>
              </dl>
            </div>` : ''}
            <div class="bd-dsec">
              <span class="kick">Your campaign record</span>
              ${p.hof.runs ? `<dl class="bd-dl num">
                <div><dt>Campaigns finished</dt><dd>${p.hof.runs} (${p.hof.wins} government win${p.hof.wins === 1 ? '' : 's'})</dd></div>
                <div><dt>Best result</dt><dd>${esc(p.hof.bestTier || 'Played')}</dd></div>
                <div><dt>Best seats</dt><dd>${p.hof.bestSeats}</dd></div>
                <div><dt>Best score</dt><dd><b>${p.hof.bestScore.toLocaleString()}</b></dd></div>
              </dl>` : `<p class="bd-empty-rec">No completed campaigns as ${esc(p.name)} yet.</p>`}
            </div>
            <div class="bd-sh-acts">
              ${p.owned
                ? `<button type="button" class="bd-play" data-lead="${p.id}">Play campaign as ${esc(p.name.split(' ').slice(-1)[0])} →</button>`
                : `<button type="button" class="bd-play locked" disabled>${p.isVault ? 'Craft with Dust to play' : 'Collect or craft to play'}</button>`}
              <button type="button" class="ghost" data-cmpfrom="${p.id}">Compare head-to-head</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ---- HEAD-TO-HEAD LEADER COMPARATOR RENDERER
  function defaultPair(profs) {
    if (!state.cmpA || !profs.some(p => p.id === state.cmpA)) {
      state.cmpA = (profs.find(p => p.id === 'anthony_albanese') || profs[0]).id;
    }
    if (!state.cmpB || !profs.some(p => p.id === state.cmpB) || state.cmpB === state.cmpA) {
      const alt = profs.find(p => p.id === 'angus_taylor' && p.id !== state.cmpA)
        || profs.find(p => p.party !== (profs.find(x => x.id === state.cmpA) || {}).party)
        || profs.find(p => p.id !== state.cmpA);
      state.cmpB = alt ? alt.id : state.cmpA;
    }
  }

  function pickSmartRival(idA, profs, currentB) {
    const a = profs.find(p => p.id === idA);
    if (!a) return profs[0].id;
    const sameParty = profs
      .filter(p => p.party === a.party && p.id !== idA)
      .sort((x, y) => ((y.tl ? y.tl.score : -9) - (x.tl ? x.tl.score : -9)));
    if (sameParty.length) {
      const curIdx = sameParty.findIndex(p => p.id === currentB);
      return sameParty[(curIdx + 1) % sameParty.length].id;
    }
    const other = profs.find(p => p.id !== idA && p.id !== currentB) || profs[0];
    return other.id;
  }

  function leaderSelectOptions(profs, selectedId, ctx) {
    const esc = ctx.esc;
    return Object.entries(ctx.C.PARTIES).map(([pk, P]) => {
      const ls = profs.filter(p => p.party === pk).sort((a, b) => a.no - b.no);
      if (!ls.length) return '';
      return `<optgroup label="${esc(P.n)}">${ls.map(p => {
        const tag = p.isVault ? 'Vault' : p.rar;
        const suffix = p.owned
          ? (p.foilTier === 2 ? ' · Prism' : p.foilTier === 1 ? ' · Platinum' : '')
          : ' · locked';
        return `<option value="${p.id}"${p.id === selectedId ? ' selected' : ''}>#${String(p.no).padStart(3, '0')} ${esc(p.name)} (${tag}${suffix})</option>`;
      }).join('')}</optgroup>`;
    }).join('');
  }

  function formatMechanics(p) {
    const L = p.L;
    const ppPerTurn = L.pp || 0;
    const debBase = L.deb != null ? L.deb : 0;
    const debTags = Object.entries(L.debTag || {}).map(([k, v]) => `${fmtSign(v, 0)} ${tagName(k)}`);
    const startUnity = L.inc && L.unity ? `${L.unity}` : `60${L.unityAdj ? ` (${fmtSign(L.unityAdj, 0)} adjustment)` : ''}`;
    const unityExtra = [];
    if (L.unityDrift) unityExtra.push(`${fmtSign(L.unityDrift, 0)} a turn drift`);
    if (L.schism) unityExtra.push(`−${L.schism} if schism`);
    const pfList = [];
    const addPf = (o) => Object.entries(o || {}).forEach(([k, v]) => {
      const lbl = k === 'grn' ? 'Greens to Labor' : k === 'on' ? 'One Nation to Coalition' : 'teal-seat preferences';
      pfList.push(`${fmtSign(v, 0)} pts ${lbl}`);
    });
    addPf(L.pf);
    addPf(L.pfMinus);
    const negNotes = [];
    if (L.neg) {
      Object.entries(L.neg.tag || {}).forEach(([k, m]) => negNotes.push(`${tagName(k)} ×${m}`));
      Object.entries(L.neg.r || {}).forEach(([k, m]) => negNotes.push(`${({ IN: 'Inner', OUT: 'Outer', PROV: 'Provincial', RUR: 'Rural' })[k] || k} ×${m}`));
      Object.entries(L.neg.st || {}).forEach(([k, m]) => negNotes.push(`${k} ×${m}`));
      Object.entries(L.neg.tagR || {}).forEach(([k, o]) => Object.entries(o).forEach(([rk, m]) => negNotes.push(`${tagName(k)} (${rk}) ×${m}`)));
    }
    return {
      ppPerTurn,
      ppBonusNote: L.ppSpirit ? ' + spirit bonus' : '',
      debBase,
      debTags,
      startUnityVal: L.inc && L.unity ? L.unity : 60 + (L.unityAdj || 0),
      startUnityText: startUnity + (unityExtra.length ? ' · ' + unityExtra.join(', ') : ''),
      pfText: pfList.length ? pfList.join(', ') : 'Baseline flows',
      negText: negNotes.length ? negNotes.join(', ') : 'No extra setback multipliers'
    };
  }

  function renderCompare(ctx) {
    const esc = ctx.esc, profs = allProfiles(ctx);
    defaultPair(profs);
    const A = profs.find(p => p.id === state.cmpA) || profs[0];
    const B = profs.find(p => p.id === state.cmpB) || profs[1] || profs[0];
    const mA = formatMechanics(A), mB = formatMechanics(B);

    const metricRow = (label, valA, valB, numA, numB, opts) => {
      opts = opts || {};
      const lowerBetter = !!opts.lowerBetter;
      const maxVal = opts.max != null ? opts.max : Math.max(Math.abs(numA || 0), Math.abs(numB || 0), 1);
      const wA = opts.bar ? Math.min(100, Math.max(0, Math.round((Math.max(0, numA || 0) / maxVal) * 100))) : 0;
      const wB = opts.bar ? Math.min(100, Math.max(0, Math.round((Math.max(0, numB || 0) / maxVal) * 100))) : 0;
      const winA = numA != null && numB != null && numA !== numB && (lowerBetter ? numA < numB : numA > numB);
      const winB = numA != null && numB != null && numA !== numB && (lowerBetter ? numB < numA : numB > numA);
      const pcA = ctx.cardPC ? ctx.cardPC(A.L) : ctx.PC(A.party);
      const pcB = ctx.cardPC ? ctx.cardPC(B.L) : ctx.PC(B.party);
      return `<div class="cp-row">
        <div class="cp-cell left${winA ? ' win' : ''}" style="--pc:${pcA}">
          <div class="cp-val num">${valA}${winA ? ' <em class="cp-edge" aria-label="Advantage">Edge</em>' : ''}</div>
          ${opts.bar ? `<span class="cp-bar left"><i style="width:${wA}%"></i></span>` : ''}
        </div>
        <div class="cp-lbl">${esc(label)}${opts.sub ? `<small>${esc(opts.sub)}</small>` : ''}</div>
        <div class="cp-cell right${winB ? ' win' : ''}" style="--pc:${pcB}">
          <div class="cp-val num">${winB ? '<em class="cp-edge" aria-label="Advantage">Edge</em> ' : ''}${valB}</div>
          ${opts.bar ? `<span class="cp-bar right"><i style="width:${wB}%"></i></span>` : ''}
        </div>
      </div>`;
    };

    const allDemKeys = [...new Set([...Object.keys(A.demMap), ...Object.keys(B.demMap)])];
    allDemKeys.sort((k1, k2) => {
      const s1 = /^st:/.test(k1) ? 0 : 1, s2 = /^st:/.test(k2) ? 0 : 1;
      if (s1 !== s2) return s1 - s2;
      const m1 = Math.max(Math.abs((A.demMap[k1] || {}).val || 0), Math.abs((B.demMap[k1] || {}).val || 0));
      const m2 = Math.max(Math.abs((A.demMap[k2] || {}).val || 0), Math.abs((B.demMap[k2] || {}).val || 0));
      return m2 - m1;
    });

    const pcOf = p => (ctx.cardPC ? ctx.cardPC(p.L) : ctx.PC(p.party));
    const miniHead = (p, side) => {
      const init = p.name.split(/\s+/).filter(Boolean);
      const two = init.length > 1 ? init[0][0] + init[init.length - 1][0] : p.name.slice(0, 2);
      const ph = p.ph && !/^data:image\/svg/.test(p.ph)
        ? `<img class="cp-mph" src="${esc(p.ph)}" alt=""${p.art && p.art.pos ? ` style="object-position:${esc(p.art.pos)}"` : ''}>`
        : `<span class="cp-mph cp-minit">${esc(two.toUpperCase())}</span>`;
      return `<div class="cp-mhead ${side}" style="--pc:${pcOf(p)}">
        ${ph}
        <div class="cp-mtxt">
          <span class="cp-mkick">#${String(p.no).padStart(3, '0')} · ${esc(p.L.sb === 'Nationals' ? 'Nationals' : p.partyName)}</span>
          <b>${esc(p.name)}</b>
          <small>${starText(p.rar)}${p.id === 'mark_latham' ? ' (L plate)' : ''} · ${esc(p.rarLabel)}${p.owned ? (p.foilTier ? ' · ' + esc(FOIL_LABEL[p.foilTier]) : '') : ' · Locked'}</small>
        </div>
      </div>`;
    };

    const perkBlock = p => `<div class="cp-perks" style="--pc:${pcOf(p)}">
      <p class="pk ${p.L.noGood ? 'bad' : 'good'}">${ctx.TM(p.L.noGood ? -1 : 1)}<span><b>${esc(p.L.plus[0])}</b> ${ctx.kw(esc(p.L.plus[1]))}</span></p>
      <p class="pk bad">${ctx.TM(-1)}<span><b>${esc(p.L.minus[0])}</b> ${ctx.kw(esc(p.L.minus[1]))}</span></p>
    </div>`;

    const matesBlock = p => `<div class="cp-mates" style="--pc:${pcOf(p)}">${p.L.mates.map((m, i) =>
      `<span class="cp-mate">${ctx.photo(m, 'mt-ph')}<span><i>${esc(ctx.mateRole(p.L, i, m))}</i><b>${esc(m)}</b></span></span>`
    ).join('')}</div>`;

    const traitsList = p => p.traits.length
      ? `<ul class="cp-tlist">${p.traits.map(t => `<li class="t${t.tier}">${ctx.TM(t.tier)}<span><b>${esc(t.n)}</b><small>${esc(t.d)}</small><em class="tc-fx">${(t.fx || []).map(esc).join(' · ')}</em></span></li>`).join('')}</ul>`
      : `<p class="cmp-note">No sandbox character traits.</p>`;

    const statusLine = p => p.owned
      ? `Collected · ${FOIL_LABEL[p.foilTier]} (${p.craftedAt ? 'Crafted ' + fmtDate(p.craftedAt) : fmtDate(p.ownedAt)})`
      : (p.isVault ? `Vault Legend · Craft for ${p.craftCost} Dust` : `Locked · Packs or ${p.craftCost} Dust`);

    return ctx.toolbar()
      + ctx.mast('Campaign Mode · Head-to-head', 'Compare Leaders', `Line up any two of the ${profs.length} leaders side by side across tier-list benchmarks, campaign mechanics, demographic vote reach, running mates and your personal record.`)
      + `<div class="bd-topnav"><button type="button" class="cmp-link back" data-a="back">← Back to leaders</button><div class="bd-topacts"><button type="button" class="ghost" data-a="binder">Open Collection Binder →</button></div></div>`
      + `<section class="cp-picker" aria-label="Choose two leaders to compare">
          <div class="cp-pgrid">
            <label class="cp-selbox" style="--pc:${pcOf(A)}">
              <span class="kick">Leader A</span>
              <select id="cmpA" class="cs-sel" aria-label="Leader A">${leaderSelectOptions(profs, A.id, ctx)}</select>
            </label>
            <button type="button" class="cp-swap" data-a="cmpswap" title="Swap Leader A and Leader B" aria-label="Swap leaders">${ctx.ICON('flip')}<span>Swap</span></button>
            <label class="cp-selbox" style="--pc:${pcOf(B)}">
              <span class="kick">Leader B</span>
              <select id="cmpB" class="cs-sel" aria-label="Leader B">${leaderSelectOptions(profs, B.id, ctx)}</select>
            </label>
          </div>
          <div class="cp-quick">
            <button type="button" class="ghost" data-a="cmprival">Same-party rival for ${esc(A.name.split(' ').slice(-1)[0])}</button>
            <button type="button" class="ghost" data-a="cmprand">${ctx.ICON('dice')} Random matchup</button>
            <button type="button" class="ghost cp-mcardtog" data-a="cmpcards" aria-expanded="${state.cmpCardsOpen ? 'true' : 'false'}">${state.cmpCardsOpen ? 'Hide full trading cards' : 'Show full trading cards'}</button>
          </div>
        </section>`
      + `<div class="cp-mstrip" aria-hidden="true">${miniHead(A, 'left')}<span class="cp-vs">VS</span>${miniHead(B, 'right')}</div>`
      + `<section class="cp-stage${state.cmpCardsOpen ? ' m-open' : ''}" aria-label="Trading card comparison">
          <div class="cp-slot">
            ${ctx.buildTCard(A.L, { inModal: true, hideCompareBtn: true })}
            <div class="cp-slot-act">
              ${A.owned
                ? `<button type="button" class="bd-play" data-lead="${A.id}">Play as ${esc(A.name.split(' ').slice(-1)[0])} →</button>`
                : `<button type="button" class="ghost" data-bjump="${A.id}">Craft in Binder (${A.craftCost} Dust) →</button>`}
            </div>
          </div>
          <div class="cp-vs-col" aria-hidden="true"><span>VS</span></div>
          <div class="cp-slot">
            ${ctx.buildTCard(B.L, { inModal: true, hideCompareBtn: true })}
            <div class="cp-slot-act">
              ${B.owned
                ? `<button type="button" class="bd-play" data-lead="${B.id}">Play as ${esc(B.name.split(' ').slice(-1)[0])} →</button>`
                : `<button type="button" class="ghost" data-bjump="${B.id}">Craft in Binder (${B.craftCost} Dust) →</button>`}
            </div>
          </div>
        </section>`
      + `<section class="cp-section" aria-labelledby="cp-h-bench">
          <div class="cmp-fighead"><span class="fig">Fig. 1</span><strong id="cp-h-bench">Tier-list difficulty and campaign benchmarks</strong><small>Measured across 1,200 simulated campaigns in the current 2028 scenario.</small></div>
          <div class="cp-colhead">
            <span style="--pc:${pcOf(A)}"><i class="sw" style="background:${pcOf(A)}"></i>${esc(A.name)}</span>
            <span class="cp-chm">Metric</span>
            <span style="--pc:${pcOf(B)}">${esc(B.name)}<i class="sw" style="background:${pcOf(B)}"></i></span>
          </div>
          <div class="cp-table">
            ${metricRow('Difficulty', `<b>${starText(A.rar)}${A.id === 'mark_latham' ? ' (L plate)' : ''}</b> · ${GRADE_DESC[A.rar]}`, `<b>${starText(B.rar)}${B.id === 'mark_latham' ? ' (L plate)' : ''}</b> · ${GRADE_DESC[B.rar]}`, A.tl ? A.tl.score : -9, B.tl ? B.tl.score : -9)}
            ${metricRow('Benchmark score', A.tl ? A.tl.score.toFixed(2) : '—', B.tl ? B.tl.score.toFixed(2) : '—', A.tl ? A.tl.score : 0, B.tl ? B.tl.score : 0, { bar: true, max: 2.5 })}
            ${metricRow('Success rate', A.tl ? `${A.tl.win}%` : '—', B.tl ? `${B.tl.win}%` : '—', A.tl ? A.tl.win : 0, B.tl ? B.tl.win : 0, { bar: true, max: 100, sub: 'Sub-optimal runs meeting party goal' })}
            ${metricRow('Pre-campaign exit risk', A.tl ? `${A.tl.fail}%` : '—', B.tl ? `${B.tl.fail}%` : '—', A.tl ? A.tl.fail : 0, B.tl ? B.tl.fail : 0, { lowerBetter: true, bar: true, max: 100, sub: 'Spill or by-election loss rate' })}
            ${metricRow('Typical seats', A.tl ? `${A.tl.seatsR} <small>${esc(A.tl.typ)}</small>` : '—', B.tl ? `${B.tl.seatsR} <small>${esc(B.tl.typ)}</small>` : '—', A.tl ? A.tl.seatsR : 0, B.tl ? B.tl.seatsR : 0, { bar: true, max: 115 })}
            ${metricRow('Optimal ceiling', A.tl ? `${A.tl.seatsB} <small>${esc(A.tl.top)}</small>` : '—', B.tl ? `${B.tl.seatsB} <small>${esc(B.tl.top)}</small>` : '—', A.tl ? A.tl.seatsB : 0, B.tl ? B.tl.seatsB : 0, { bar: true, max: 115 })}
          </div>
        </section>`
      + `<section class="cp-section" aria-labelledby="cp-h-mech">
          <div class="cmp-fighead"><span class="fig">Fig. 2</span><strong id="cp-h-mech">Campaign route and starting mechanics</strong><small>How each leader enters the race and what tools they start with.</small></div>
          <div class="cp-table">
            ${metricRow('Route to campaign', esc(A.routeShort), esc(B.routeShort), A.routeSteps, B.routeSteps, { lowerBetter: true })}
            ${metricRow('Political Power a turn', `+${mA.ppPerTurn}${esc(mA.ppBonusNote)}`, `+${mB.ppPerTurn}${esc(mB.ppBonusNote)}`, mA.ppPerTurn, mB.ppPerTurn, { bar: true, max: 6 })}
            ${metricRow('Debate skill', `${mA.debBase}${mA.debTags.length ? ` <small>${esc(mA.debTags.join(', '))}</small>` : ''}`, `${mB.debBase}${mB.debTags.length ? ` <small>${esc(mB.debTags.join(', '))}</small>` : ''}`, mA.debBase, mB.debBase, { bar: true, max: 3 })}
            ${metricRow('Starting caucus unity', esc(mA.startUnityText), esc(mB.startUnityText), mA.startUnityVal, mB.startUnityVal, { bar: true, max: 100 })}
            ${metricRow('Preference flows', esc(mA.pfText), esc(mB.pfText), null, null)}
            ${metricRow('Setback exposure', esc(mA.negText), esc(mB.negText), null, null)}
          </div>
        </section>`
      + `<section class="cp-section" aria-labelledby="cp-h-perks">
          <div class="cmp-fighead"><span class="fig">Fig. 3</span><strong id="cp-h-perks">Signature perks and weaknesses</strong><small>Campaign-specific rules on each leader’s card.</small></div>
          <div class="cp-split">
            <div class="cp-box"><h4 style="--pc:${pcOf(A)}">${esc(A.name)}</h4>${perkBlock(A)}</div>
            <div class="cp-box"><h4 style="--pc:${pcOf(B)}">${esc(B.name)}</h4>${perkBlock(B)}</div>
          </div>
        </section>`
      + `<section class="cp-section" aria-labelledby="cp-h-reach">
          <div class="cmp-fighead"><span class="fig">Fig. 4</span><strong id="cp-h-reach">Sandbox vote reach and character traits</strong><small>Net national vote swing plus every state and Census demographic modifier (points per SD).</small></div>
          <div class="cp-table">
            ${metricRow('Net national vote effect', `<b>${fmtSign(A.netNat, 2)} pts</b>`, `<b>${fmtSign(B.netNat, 2)} pts</b>`, A.netNat, B.netNat)}
            ${allDemKeys.map(k => {
              const dA = A.demMap[k], dB = B.demMap[k];
              const lbl = (dA || dB).label, isSt = (dA || dB).isState;
              const vA = dA ? dA.val : 0, vB = dB ? dB.val : 0;
              const tA = dA ? `<b class="${vA > 0 ? 'up' : 'dn'}">${fmtSign(vA)}</b>` : '<span class="cp-z">0</span>';
              const tB = dB ? `<b class="${vB > 0 ? 'up' : 'dn'}">${fmtSign(vB)}</b>` : '<span class="cp-z">0</span>';
              return metricRow(lbl, tA, tB, vA, vB, { sub: isSt ? 'State swing (pts)' : 'Demographic (pts/SD)' });
            }).join('')}
          </div>
          <div class="cp-split cp-traits-split">
            <div class="cp-box"><h4 style="--pc:${pcOf(A)}">${esc(A.name)}’s traits</h4>${traitsList(A)}</div>
            <div class="cp-box"><h4 style="--pc:${pcOf(B)}">${esc(B.name)}’s traits</h4>${traitsList(B)}</div>
          </div>
        </section>`
      + `<section class="cp-section" aria-labelledby="cp-h-ticket">
          <div class="cmp-fighead"><span class="fig">Fig. 5</span><strong id="cp-h-ticket">The ticket and your personal record</strong><small>Running mates and your own saved Hall of Fame history in this browser.</small></div>
          <div class="cp-split">
            <div class="cp-box"><h4 style="--pc:${pcOf(A)}">${esc(A.name)}’s ticket</h4>${matesBlock(A)}</div>
            <div class="cp-box"><h4 style="--pc:${pcOf(B)}">${esc(B.name)}’s ticket</h4>${matesBlock(B)}</div>
          </div>
          <div class="cp-table cp-rec-table">
            ${metricRow('Collection status', esc(statusLine(A)), esc(statusLine(B)), null, null)}
            ${metricRow('Your runs and wins', `${A.hof.runs} run${A.hof.runs === 1 ? '' : 's'} · ${A.hof.wins} win${A.hof.wins === 1 ? '' : 's'}`, `${B.hof.runs} run${B.hof.runs === 1 ? '' : 's'} · ${B.hof.wins} win${B.hof.wins === 1 ? '' : 's'}`, A.hof.wins, B.hof.wins)}
            ${metricRow('Your best seats', A.hof.runs ? `${A.hof.bestSeats}` : '—', B.hof.runs ? `${B.hof.bestSeats}` : '—', A.hof.bestSeats, B.hof.bestSeats)}
            ${metricRow('Your best score', A.hof.runs ? `<b>${A.hof.bestScore.toLocaleString()}</b>` : '—', B.hof.runs ? `<b>${B.hof.bestScore.toLocaleString()}</b>` : '—', A.hof.bestScore, B.hof.bestScore)}
            ${metricRow('Honours and answers', `${A.prog.a}/${A.prog.h} honours · ${A.prog.b}/${A.prog.o} answers`, `${B.prog.a}/${B.prog.h} honours · ${B.prog.b}/${B.prog.o} answers`, A.prog.a + A.prog.b, B.prog.a + B.prog.b)}
          </div>
          <div class="cp-foot-acts">
            ${A.owned ? `<button type="button" class="bd-play" data-lead="${A.id}">Start campaign as ${esc(A.name)} →</button>` : `<button type="button" class="ghost" data-bjump="${A.id}">Craft ${esc(A.name)} in Binder (${A.craftCost} Dust)</button>`}
            ${B.owned ? `<button type="button" class="bd-play" data-lead="${B.id}">Start campaign as ${esc(B.name)} →</button>` : `<button type="button" class="ghost" data-bjump="${B.id}">Craft ${esc(B.name)} in Binder (${B.craftCost} Dust)</button>`}
          </div>
        </section>`;
  }

  function binderSlotInner(p, ctx, dust, cData) {
    const esc = ctx.esc;
    const noStr = String(p.no).padStart(3, '0');
    const inits = nm => String(nm || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
    const img = p.ph && !/^data:image\/svg/.test(p.ph)
      ? `<img src="${esc(p.ph)}" alt="" loading="eager" decoding="async"${p.art && p.art.pos ? ` style="object-position:${esc(p.art.pos)}"` : ''}>`
      : `<span class="bds-init" aria-hidden="true">${esc(inits(p.name))}</span>`;
    const rib = p.mk != null ? `<i class="bds-rib m${Math.min(3, p.mk)}" title="${MR_LABEL[Math.min(3, p.mk)]}">${p.mk <= 2 ? ['I', 'II', 'III'][p.mk] : '·'}</i>` : '';
    const finishLbl = p.owned && p.foilTier ? FOIL_LABEL[p.foilTier] : '';
    const canCraft = p.canDirectCraft;
    const nextFoilCost = p.foilReady && ctx.EC ? (p.ownedFoil < 1 ? ctx.EC.FOIL_COST[1] : ctx.EC.FOIL_COST[2]) : 0;
    const nextFoilLbl = p.ownedFoil < 1 ? 'Platinum' : 'Prism';
    const footTxt = p.owned
      ? (state.bStatus === 'foilready' && nextFoilCost
        ? `${nextFoilLbl} ready · ${nextFoilCost} Dust`
        : finishLbl
          ? `${finishLbl} · ${p.hof.runs ? `${p.hof.bestSeats} seats` : `${p.prog.a}/${p.prog.h} honours`}`
          : (p.hof.runs ? `${p.hof.bestSeats} best seats · ${p.prog.a}/${p.prog.h} honours` : `Collected · ${p.prog.a}/${p.prog.h} honours`))
      : (canCraft ? `Ready · ${p.craftCost} Dust` : p.isVault ? 'Vault pack · 1,000 Dust' : `Craft · ${p.craftCost} Dust`);
    const sAct = p.owned ? activeSetOf(p.id, cData) : null, sDone = sAct ? [sAct] : [];
    return `<span class="bds-in">
      <span class="bds-top"><span class="bds-no num">#${noStr}</span>${p.id === 'mark_latham'
        ? `<span class="bds-g g-${p.rar} g-lplate" title="${starText(p.rar)} (L plate)" aria-label="${starText(p.rar)}, L plate"><svg class="lp-l" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.6 3.2h3.1v10.3h5.7v3.3H5.6z"/></svg></span>`
        : `<span class="bds-g g-${p.rar}" title="${starText(p.rar)}" aria-label="${starText(p.rar)}">${starRow(p.rar)}</span>`}</span>
      <span class="bds-art">${img}${sDone.length ? `<span class="bds-set" title="Set complete: ${esc(sDone.map(S => S.n).join(', '))}">Set</span>` : ''}${!p.owned ? `<span class="bds-veil${p.isVault ? ' vlt' : ''}" aria-hidden="true"><span>${canCraft ? 'Craft ready' : p.isVault ? 'Vault pack' : 'Locked'}</span></span>` : ''}${rib}</span>
      <span class="bds-meta"><b>${esc(p.name)}</b><small>${esc(p.L.sb === 'Nationals' ? 'Nationals' : p.partyName)} · ${esc(p.rarLabel)}</small></span>
      <span class="bds-foot num${p.owned && p.foilTier ? ' f' + p.foilTier : ''}">${esc(footTxt)}</span>
    </span>`;
  }

  function mountBinderSlot(el) {
    if (!el || !el.classList.contains('bslot') || !bCtx) return;
    const p = bProfsMap.get(el.dataset.bopen);
    if (!p) return;
    el.innerHTML = binderSlotInner(p, bCtx, bDust, bCD);
    el.classList.remove('bslot');
    el.style.removeProperty('height');
  }

  function unmountBinderSlot(el, force) {
    if (!el || el.classList.contains('bslot')) return;
    if (!force && document.activeElement && (document.activeElement === el || el.contains(document.activeElement))) return;
    const h = el.offsetHeight;
    el.innerHTML = '';
    el.classList.add('bslot');
    if (!force && h > 100) el.style.height = h + 'px';
    else el.style.removeProperty('height');
  }

  function disconnectBinderGrid() {
    if (bObs) { bObs.disconnect(); bObs = null; }
  }

  function mountBinderGrid(rootEl, innEl, ctx) {
    disconnectBinderGrid();
    if (ctx) bCtx = ctx;
    if (!innEl) return;
    const grid = innEl.querySelector('#bdgrid');
    if (!grid) return;
    const scroller = rootEl || document.getElementById('cmp');
    const rootRect = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    const topLim = rootRect.top - B_MARGIN, botLim = rootRect.bottom + B_MARGIN;
    const eligible = [];
    grid.querySelectorAll('.bd-slot').forEach(el => {
      if (el.hidden) { unmountBinderSlot(el, true); return; }
      eligible.push(el);
    });
    if (!eligible.length) return;
    if (typeof IntersectionObserver === 'function') {
      bObs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) mountBinderSlot(en.target);
          else unmountBinderSlot(en.target);
        });
      }, { root: scroller || null, rootMargin: `${B_MARGIN}px 0px ${B_MARGIN}px 0px`, threshold: 0 });
    }
    eligible.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom >= topLim && r.top <= botLim) mountBinderSlot(el);
      else unmountBinderSlot(el);
      if (bObs) bObs.observe(el);
    });
    if (!grid._bfocus) {
      grid._bfocus = true;
      grid.addEventListener('focusin', e => {
        const s = e.target && e.target.closest && e.target.closest('.bd-slot.bslot');
        if (s) mountBinderSlot(s);
      });
    }
  }

  function openComparePair(aId, bId, api) {
    state.bOpen = null;
    state.cmpA = aId;
    state.cmpB = bId;
    if (api && api.setView) api.setView('compare');
  }

  // Fast in-place search filter in Binder so typing never loses input focus
  function applyBinderSearch(inn, total) {
    const q = state.bQ.trim().toLowerCase();
    let shown = 0;
    inn.querySelectorAll('.bd-slot').forEach(el => {
      const ok = !q || (el.dataset.bq || '').includes(q);
      el.hidden = !ok;
      if (ok) shown++;
    });
    const cnt = document.getElementById('bdcount');
    if (cnt) cnt.innerHTML = `Showing <b class="num">${shown}</b> of ${total} cards${q ? ' matching “' + q.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]) + '”' : ''}`;
    mountBinderGrid(document.getElementById('cmp'), inn, bCtx);
  }

  // the binder turns a page when you switch party or collection status
  function pageTurn() { const g = document.getElementById('bdgrid'); if (!g || document.querySelector('.cmp.nomotion')) return; g.classList.remove('bd-turn'); void g.offsetWidth; g.classList.add('bd-turn'); if (window.__cmpBuzz) window.__cmpBuzz(6); setTimeout(() => g.classList.remove('bd-turn'), 700); }
  // a crafted card or a new foil finish gets a shimmer wipe across the card in the dossier
  function shimmer() { const c = document.querySelector('.bd-sheet .tcard') || document.querySelector('.bd-sheet'); if (!c || document.querySelector('.cmp.nomotion')) return; c.classList.remove('foil-up'); void c.offsetWidth; c.classList.add('foil-up'); if (window.__cmpBuzz) window.__cmpBuzz([12, 30, 24]); setTimeout(() => c.classList.remove('foil-up'), 1500); }
  function handleClick(b, ctx, api) {
    if (b.dataset.bstatus) { state.bStatus = b.dataset.bstatus; api.rerender(true); pageTurn(); return true; }
    if (b.dataset.bseries) { state.bSeries = b.dataset.bseries; api.rerender(true); pageTurn(); return true; }
    if (b.dataset.bparty) { state.bParty = b.dataset.bparty; api.rerender(true); pageTurn(); return true; }
    if (b.dataset.brar) { state.bRar = b.dataset.brar; api.rerender(true); return true; }
    if (b.dataset.bopen) { state.bOpen = b.dataset.bopen; api.rerender(true); return true; }
    if (b.dataset.vpack && ctx.buyVaultPack) {
      const res = ctx.buyVaultPack(b.dataset.vpack);
      if (res && res.ok) { state.bOpen = res.id; api.rerender(true); }
      return true;
    }
    if (b.dataset.qcraft && ctx.craftLeader) {
      const res = ctx.craftLeader(b.dataset.qcraft);
      if (res && res.ok) api.rerender(true);
      return true;
    }
    if (b.dataset.craft && ctx.craftLeader) {
      const res = ctx.craftLeader(b.dataset.craft);
      if (res && res.ok) { api.rerender(true); shimmer(); }
      return true;
    }
    if (b.dataset.bset !== undefined) { state.bSet = b.dataset.bset || null; api.rerender(true); const el = document.querySelector(state.bSet ? '.bd-setopen' : '.bd-sets'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return true; }
    if (b.dataset.finish && ctx.setFinish) { const i = b.dataset.finish.indexOf(':'); ctx.setFinish(b.dataset.finish.slice(0, i), b.dataset.finish.slice(i + 1)); api.rerender(true); return true; }
    if (b.dataset.setbuy && ctx.buySetFrame) { const i = b.dataset.setbuy.indexOf(':'); const res = ctx.buySetFrame(b.dataset.setbuy.slice(0, i), b.dataset.setbuy.slice(i + 1)); if (res && res.ok) { api.rerender(true); shimmer(); } return true; }
    if (b.dataset.foil && ctx.upgradeFoil) {
      const parts = b.dataset.foil.split(':');
      const res = ctx.upgradeFoil(parts[0], +parts[1]);
      if (res && res.ok) { api.rerender(true); shimmer(); }
      return true;
    }
    if (b.dataset.bjump) {
      state.bStatus = 'all'; state.bSeries = 'all'; state.bParty = 'all'; state.bRar = 'all'; state.bQ = '';
      state.bOpen = b.dataset.bjump;
      api.setView('binder');
      return true;
    }
    if (b.dataset.cmpfrom) {
      const profs = allProfiles(ctx);
      state.bOpen = null;
      state.cmpA = b.dataset.cmpfrom;
      state.cmpB = pickSmartRival(state.cmpA, profs, state.cmpB);
      api.setView('compare');
      return true;
    }
    const a = b.dataset.a;
    if (a === 'bclose') { state.bOpen = null; api.rerender(true); return true; }
    if (a === 'bclear') { state.bStatus = 'all'; state.bSeries = 'all'; state.bParty = 'all'; state.bRar = 'all'; state.bQ = ''; api.rerender(true); return true; }
    if (a === 'cmpswap') { const t = state.cmpA; state.cmpA = state.cmpB; state.cmpB = t; api.rerender(true); return true; }
    if (a === 'cmprival') {
      const profs = allProfiles(ctx);
      defaultPair(profs);
      state.cmpB = pickSmartRival(state.cmpA, profs, state.cmpB);
      api.rerender(true);
      return true;
    }
    if (a === 'cmprand') {
      const vis = ctx.visLeaders ? ctx.visLeaders() : ctx.C.leaders;
      const ids = vis.map(l => l.id);
      const i = Math.floor(Math.random() * ids.length);
      let j = Math.floor(Math.random() * (ids.length - 1));
      if (j >= i) j++;
      state.cmpA = ids[i]; state.cmpB = ids[j];
      api.rerender(true);
      return true;
    }
    if (a === 'cmpcards') { state.cmpCardsOpen = !state.cmpCardsOpen; api.rerender(true); return true; }
    return false;
  }

  function handleChange(el, ctx, api) {
    if (el.id === 'bdsort') { state.bSort = el.value; api.rerender(true); return true; }
    if (el.id === 'cmpA') {
      if (el.value === state.cmpB) state.cmpB = state.cmpA;
      state.cmpA = el.value;
      api.rerender(true);
      return true;
    }
    if (el.id === 'cmpB') {
      if (el.value === state.cmpA) state.cmpA = state.cmpB;
      state.cmpB = el.value;
      api.rerender(true);
      return true;
    }
    return false;
  }

  function handleInput(el, inn, ctx) {
    if (el.id === 'bdq') {
      state.bQ = el.value;
      const total = (ctx.visLeaders ? ctx.visLeaders() : ctx.C.leaders).length;
      applyBinderSearch(inn, total);
      return true;
    }
    return false;
  }

  return {
    state,
    SETS,
    setsStatus,
    doneSetsOf,
    activeSetOf,
    renderBinder, vaultStore,
    renderCompare,
    mountBinderGrid,
    disconnectBinderGrid,
    openComparePair,
    handleClick,
    handleChange,
    handleInput,
    applyBinderSearch
  };
})();
