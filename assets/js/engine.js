// Election engine: preference count + Monte Carlo (shared by the page and the node calibration script)
(function (root) {
  const REG = r => (r === 'Inner Metro' ? 0 : r === 'Outer Metro' ? 1 : 2);
  const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
  const TYPES = ['Inner Metro', 'Outer Metro', 'Provincial', 'Rural'];
  // seeded RNG (mulberry32) + normal draws
  function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let spare = null;
    const n = () => { if (spare !== null) { const s = spare; spare = null; return s; } let x, y, s; do { x = u() * 2 - 1; y = u() * 2 - 1; s = x * x + y * y; } while (s === 0 || s >= 1); const m = Math.sqrt(-2 * Math.log(s) / s); spare = y * m; return x * m; };
    return { u, n };
  }
  // one count. p = primaries by column (0 ALP 1 LIB 2 NAT 3 GRN 4 ON 5 TOP 6 FFP 7 HMP 8 IND 9 OTH, 10+ other parties), in points
  // contenders: 0 ALP, 1 COA, 2 GRN, 3 ON, 4 the seat’s lead crossbencher (column lc), 5 the strongest other minor candidate (column mm)
  const MINOR_IN = [0.06, 0.12, 0.06, 0.15, 0.12];
  const LABOR_OUT=[0.55,0.65,0.12,0.08,0.25,0.12,0],LABOR_IN=[0.55,0.40,0.08,0.24,0.25,0.18,0];
  // Each slider sets a pairwise ratio; multi-candidate counts normalise the same weights.
  function splitPreferenceWeight(e,j,k,D,fl){
    const p=D.laborSplit?.preferences;if(!p)return null;
    const ratio=v=>{v=Math.max(0.05,Math.min(0.95,v));return v/(1-v);};
    const leftCoal=flow(0,1,k,D,fl)*0.6;
    if(e===0&&j===6)return leftCoal*ratio(p.plpDlp);
    if(e===0&&j===2)return leftCoal*ratio(p.plpGreens);
    if(e===6){if(j===0)return LABOR_OUT[1]*ratio(p.dlpPlp);if(j===2)return LABOR_OUT[1]/ratio(p.dlpCoalition);return LABOR_OUT[j];}
    if(e===2&&j===6)return flow(2,0,k,D,fl)/ratio(p.greensPlp);
    if(e===1&&j===6)return flow(1,0,k,D,fl)*ratio(p.coalitionDlp);
    return null;
  }
  // How-to-vote cards (Sandbox): D.htv[e] = {o: card order, o0: the order the party's 2025 flows imply, f: share of its voters who follow the card, f0: the share assumed to follow it now}
  // over contenders 0 Labor, 1 Coalition, 2 Greens, 3 One Nation, 4 independent, 5 the leading minor candidate. The modelled flow already includes today's card followers,
  // so take f0 of the pile off the card's highest surviving pick, let the rest flow as before, and send f to the new card's highest surviving pick.
  function htvMix(e, w, ok, D) {
    const H = D.htv && D.htv[e]; if (!H) return false;
    let den = 0; for (let j = 0; j < w.length; j++) if (ok(j)) den += w[j]; if (den <= 0) return false;
    const top = o => o.find(j => j !== e && j < w.length && ok(j)), t0 = top(H.o0 || []), t1 = top(H.o || []);
    const free = w.map((v, j) => ok(j) ? v / den : 0); if (t0 != null) free[t0] = Math.max(0, free[t0] - (H.f0 || 0));
    const fs = free.reduce((a, b) => a + b, 0) || 1, f = t1 == null ? 0 : Math.min(1, Math.max(0, H.f));
    for (let j = 0; j < w.length; j++) w[j] = ok(j) ? (1 - f) * free[j] / fs + (j === t1 ? f : 0) : 0;
    return true;
  }
  function count(p, lead, k, D, fl, split, lc, tr, bias) {
    lc = lc == null ? 8 : lc;
    const natShare = D.natRealignment ? p[2] / Math.max(1e-9, p[1] + p[2]) : 0;
    const liberalLeak = 0.10 * p[1] * natShare;
    const MN = split ? D.leakSplit * D.splitShare * (p[1] + p[2]) : D.leak * Math.min(p[1], p[2]);
    const t = [p[0] + 0.45 * MN + liberalLeak / 2, p[1] + p[2] - MN - liberalLeak, p[3], p[4] + 0.55 * MN, lead * p[lc] + liberalLeak / 2, 0];
    const labor = D.laborSplit;
    if(labor)t.push(p[labor.c]||0);
    const contenders=t.length;
    const NC = p.length, CT = D.colT;
    const minors = new Array(NC).fill(0);
    for (let j = 5; j < NC; j++) minors[j] = labor&&j===labor.c?0:j === lc ? (1 - lead) * p[j] : p[j];
    let mm = -1, mv = 0; for (let j = 5; j < NC; j++) if (minors[j] > mv && !(j === 8 && lc === 8)) { mv = minors[j]; mm = j; }
    if (mm < 0 && minors[8] > 0) { mm = 8; mv = minors[8]; }
    if (mm >= 0) { t[5] = mv; minors[mm] = 0; }
    const present = t.map(v => v > 0);
    const add = [0, 0, 0, 0, 0];
    for (let m = 5; m < NC; m++) {
      if (minors[m] <= 0) continue;
      let row = D.colRow && D.colRow[m] ? D.colRow[m][k] : D.MMR[k * 5 + CT[m]];
      if (D.htv && D.htv[5]) { row = row.slice(0, 5); htvMix(5, row, j => present[j], D); }
      let den = 0; for (let j = 0; j < 5; j++) if (present[j]) den += row[j];
      if (den <= 0) continue;
      for (let j = 0; j < 5; j++) if (present[j]) add[j] += minors[m] * row[j] / den;
    }
    for (let j = 0; j < 5; j++) t[j] += add[j];
    const mrow = mm >= 0 && D.colRow && D.colRow[mm] ? D.colRow[mm][k] : D.MMR[k * 5 + (mm >= 0 ? CT[mm] : 4)];
    const alive = new Array(contenders).fill(true); if (tr) tr.push({ ex: -1, t: t.slice(), mm });
    for (let round = 0; round < contenders-2; round++) {
      let e = -1, lo = Infinity;
      for (let j = 0; j < contenders; j++) if (alive[j] && t[j] < lo) { lo = t[j]; e = j; }
      alive[e] = false;
      const pile = t[e]; t[e] = -1; const before = tr ? t.slice() : null;
      if (pile <= 0) continue;
      const w = new Array(contenders).fill(0); let den = 0;
      for (let j = 0; j < contenders; j++) if (alive[j]) {
        if(labor&&(e===6||j===6)){
          // PLP -> Greens, DLP -> Liberals; the two Labor tickets still exchange preferences.
          w[j]=e===6?LABOR_OUT[j]:LABOR_IN[e];
        }else w[j] = e === 5 ? (j < 5 ? mrow[j] : 0) : (j === 5 ? (D.minorIn || MINOR_IN)[e] : flow(e, j, k, D, fl));
        // A separate Nationals ticket favours Labor and independents, and receives
        // fewer One Nation preferences. Weight the joint contender by its local mix.
        if (natShare > 0) {
          if (e === 1 && (j === 0 || j === 4)) w[j] *= 1 + 0.5 * natShare;
          if (e === 3 && j === 1) w[j] *= 1 - 0.35 * natShare;
        }
        if(labor&&e===0){if(j===2)w[j]*=1.8;if(j===1)w[j]*=0.6;}
        const configured=splitPreferenceWeight(e,j,k,D,fl);if(configured!==null)w[j]=configured;
        if (bias && j === bias.candidate) w[j] *= bias.weight;
        den += w[j];
      }
      if (e < 6 && D.htv && htvMix(e, w, j => alive[j], D)) den = 1;
      if (den <= 0) continue;
      for (let j = 0; j < contenders; j++) if (alive[j]) t[j] += pile * w[j] / den;
      if (tr) tr.push({ ex: e, pile, gain: t.map((v, j) => alive[j] ? v - before[j] : 0), t: t.slice() });
    }
    const rem = []; for (let j = 0; j < contenders; j++) if (alive[j]) rem.push(j);
    const a = rem[0], b = rem[1];
    const sh = t[b] / Math.max(1e-9, t[a] + t[b]);
    return { lo: a, hi: b, key: (a + 1) * 10 + (b + 1), share: sh, t, mm };
  }
  // flow from e to j for region k, with per-trial shocks fl = {coaON, lg}
  function flow(e, j, k, D, fl) {
    let v = D.MC[e][j];
    if (e === 1 && (j === 0 || j === 3)) {
      const c = Math.min(0.97, Math.max(0.03, fl.coaON + D.offCoa[k] + fl.dCoa));
      v = 0.494 * (j === 3 ? c : 1 - c);
      return v;
    }
    if ((e === 0 || e === 2) && (j === 1 || j === 3)) {
      const tot = D.MC[e][1] * D.RegF[k][e * 5 + 1] + D.MC[e][3] * D.RegF[k][e * 5 + 3];
      const f = Math.min(0.99, Math.max(0.01, D.MC[e][1] * D.RegF[k][e * 5 + 1] / Math.max(1e-9, tot) + fl.dLG));
      return tot * (j === 1 ? f : 1 - f);
    }
    // One Nation voters rarely put a teal-style independent ahead of the Liberals: damp that flow (onXb, default 0.5)
    if (e === 3 && j === 4) return v * D.RegF[k][e * 5 + j] * (fl.onXb != null ? fl.onXb : D.onXb != null ? D.onXb : 0.5);
    return v * D.RegF[k][e * 5 + j];
  }
  // Hypothetical two-party estimates for the split use the count’s directional weights.
  function laborPairShare(p,x,y,s,D,fl){
    const contender=g=>g===D.laborSplit.g?6:g<4?g:4,dx=contender(x),dy=contender(y);
    let first=0,total=0;
    p.forEach((v,c)=>{
      if(!v)return;total+=v;const group=D.colG[c];if(group===x){first+=v;return;}if(group===y)return;
      const e=c<5?[0,1,1,2,3][c]:c===D.laborSplit.c?6:5;
      const row=c>=5?(D.colRow?.[c]?.[s.k]||D.MMR[s.k*5+D.colT[c]]):null;
      const weight=j=>{
        const configured=splitPreferenceWeight(e,j,s.k,D,fl);if(configured!==null)return configured;
        if(e===6)return LABOR_OUT[j];if(j===6)return LABOR_IN[e];
        let w=e===5?row[j]:flow(e,j,s.k,D,fl);
        if(e===0){if(j===2)w*=1.8;if(j===1)w*=0.6;}return w;
      };
      const a=weight(dx),b=weight(dy);first+=v*(a+b>0?a/(a+b):0.5);
    });
    return total?first/total:0.5;
  }
  // national shifts (pts) -> seat primaries using the fitted swing style
  // d = {g: points per group (0 ALP 1 COA 2 GRN 3 ON, 4+ crossbench groups), oth: points spread over every minor column}
  function shiftSeat(p, d, nat, D) {
    if (Array.isArray(d)) d = { g: [d[0], d[1], d[2], d[3]], oth: d[4] || 0 };
    const g = d.g || [], G = D.colG;
    const q = p.slice();
    const r = (i, dd) => (nat[i] > 0 ? Math.max(0, (nat[i] + dd) / nat[i]) : 1);
    q[0] *= r(0, g[0] || 0);
    const coaNat = nat[1] + nat[2], rC = coaNat > 0 ? Math.max(0, (coaNat + (g[1] || 0)) / coaNat) : 1;
    q[1] *= rC; q[2] *= rC;
    if (q[3] > 0 || (g[2] || 0) > 0) q[3] = Math.max(0, q[3] + (g[2] || 0));
    const rO = r(4, g[3] || 0);
    q[4] = Math.max(0, 0.3 * q[4] * rO + 0.7 * (q[4] + (g[3] || 0)));
    let othNat = 0; for (let i = 5; i < q.length; i++) othNat += nat[i];
    const rX = othNat > 0 ? Math.max(0, (othNat + (d.oth || 0)) / othNat) : 1;
    const gn = D.gNat;
    // crossbench groups: a national gain is shared out as points in the seats the group contests, not multiplied on its best seats,
    // so a small party’s surge can’t turn a 25% seat into an implausible 80% primary
    const gs = {}; for (let i = 5; i < q.length; i++) gs[G[i]] = (gs[G[i]] || 0) + q[i];
    for (let i = 5; i < q.length; i++) { const gi = G[i], dg = g[gi] || 0; const rg = dg && gn[gi] > 0 ? Math.max(0, (gn[gi] + dg) / gn[gi]) : 1;
      const gc = D.gCont && D.gCont[gi];
      if (dg > 0 && gc > 0 && q[i] > 0) {
        // gains: equal points per contested seat (as if it stood in at least a quarter of the country), with diminishing returns near 100%
        const add = dg / Math.max(gc, 0.25) * q[i] / gs[gi], room = Math.max(1, 100 - q[i]);
        q[i] = (100 - room * Math.exp(-add / room)) * rX; }
      else q[i] *= rX * rg; }
    const s = q.reduce((a, b) => a + b, 0);
    return q.map(v => v * 100 / s);
  }
  // demographic rules: {f: factor index, party: 0 ALP 1 COA 2 GRN 3 ON 4 IND, amt: points per standard deviation}
  // also: {rg: AEC seat type, amt} adds a flat amount in seats of that type (used by campaign mode)
  // also: {st: state, amt} adds a flat amount in that state’s seats; {col: vote column} targets one column (only where that party stands)
  function demo(p, cz, rules, st, rg) {
    if (!rules.length || !cz) return p;
    const q = p.slice();
    rules.forEach(r => {
      if (!r.amt) return;
      let add;
      if (r.rg) { if (r.rg !== rg) return; add = r.amt; }
      else if (r.st) { if (r.st !== st) return; add = r.amt; }
      else { if (r.f == null || r.f < 0) return; const z = Math.max(-3, Math.min(3, cz[r.f] || 0)); add = r.amt * z; }
      if (r.col != null) { if (q[r.col] > 0) q[r.col] = Math.max(0, q[r.col] + add); }
      else if (r.party === 1) { const c = q[1] + q[2]; if (c > 0) { q[1] = Math.max(0, q[1] + add * q[1] / c); q[2] = Math.max(0, q[2] + add * q[2] / c); } }
      else { const j = [0, -1, 3, 4, 8][r.party]; if (q[j] > 0 || add > 0) q[j] = Math.max(0, q[j] + add); }
    });
    const t = q.reduce((a, b) => a + b, 0); return q.map(v => v * 100 / t);
  }
  // demographic divide sliders: facs = [{v: slider value, load: [ALP, COA, GRN, ON, IND] points per SD per step}], fz = seat factor scores
  function demoF(p, s, facs, D) {
    if (!facs || !facs.length || !s.fz) return p;
    const q = p.slice(); const add = [0, 0, 0, 0, 0];
    facs.forEach((f, k) => { if (!f.v) return; const z = f.one ? Math.max(0, s.fz[f.i]) : s.fz[f.i]; for (let g = 0; g < 5; g++) add[g] += f.v * f.load[g] * z; });
    q[0] = Math.max(0, q[0] + add[0]);
    const c = q[1] + q[2]; if (c > 0) { q[1] = Math.max(0, q[1] + add[1] * q[1] / c); q[2] = Math.max(0, q[2] + add[1] * q[2] / c); }
    if (q[3] > 0 || add[2] > 0) q[3] = Math.max(0, q[3] + add[2]);
    q[4] = Math.max(0, q[4] + add[3]);
    const ic = D.colG[s.lc] === 4 ? s.lc : 8; if (q[ic] > 0) q[ic] = Math.max(0, q[ic] + add[4]);
    const t = q.reduce((a, b) => a + b, 0); return q.map(v => v * 100 / t);
  }
  // Flows refitted to the AEC’s 2025 distribution-of-preferences reports for all 150 divisions (every exclusion, 2025 primaries):
  // One Nation voters (a single row from 1.5 million transferred votes) and the Australian Federation, Family First, Libertarian,
  // People First and Shooters, Fishers and Farmers voters, whose preferences mostly head to One Nation and the Coalition rather than Labor.
  // Back-tested on the 2025 count, the refit cuts the average final-count error from 1.61 to 1.22 points and gets the winner right in 144 divisions, up from 138.
  const DOP_ON = [0.13, 0.401, 0.124, 0, 0.345];
  const DOP_MINOR = { 5: [0.106, 0.17, 0.083, 0.448, 0.194], 6: [0.122, 0.196, 0.134, 0.347, 0.2], 11: [0.099, 0.218, 0.07, 0.401, 0.212], 12: [0.082, 0.138, 0.081, 0.505, 0.194], 15: [0.158, 0.172, 0.069, 0.377, 0.223] };
  // Senate micro-party flows refitted to the AEC’s 2025 Senate distribution of preferences (eight states and territories, 961 exclusions):
  // preference weights between the groups still in the count, and the share of votes that exhaust, for each micro-party group with enough data.
  // Held out one state at a time, the fitted flows predict where preferences go about twice as well as the earlier estimates.
  const SEN_ROWS = {"JLN":[0.0721,0.0555,0.0429,0.0536,0.0,0.022,0.0261,0.0306,0.0182,0.0158,0.0041,0.0287,0.0198,0.0108,0.0581,0.0015,0.0015,0.0548,0.1108,0.0298,0.0305,0.0421,0.0155,0.0262,0.0128,0.0314,0.0375,0.0015,0.0916,0.0542],"HMP":[0.0569,0.0287,0.0757,0.0414,0.0709,0.0299,0.0,0.0223,0.0301,0.0231,0.0051,0.013,0.1017,0.0173,0.0074,0.0056,0.007,0.0121,0.0058,0.0164,0.0641,0.0078,0.045,0.0358,0.0086,0.0428,0.025,0.002,0.125,0.0738],"AFP":[0.037,0.0603,0.0257,0.1375,0.0857,0.0022,0.0416,0.0,0.0385,0.0423,0.006,0.0582,0.022,0.0217,0.0233,0.0253,0.02,0.0106,0.0249,0.0225,0.0618,0.0193,0.0125,0.0027,0.1344,0.0032,0.046,0.0002,0.0092,0.0055],"FFP":[0.0428,0.0689,0.0392,0.1024,0.0155,0.003,0.0375,0.0423,0.0,0.0358,0.0155,0.0564,0.0533,0.0584,0.0076,0.0027,0.0522,0.0074,0.0149,0.0103,0.0172,0.0342,0.1058,0.0035,0.0877,0.0042,0.0614,0.0002,0.0123,0.0073],"AV":[0.0603,0.0298,0.1578,0.0278,0.0323,0.0746,0.0302,0.0414,0.0975,0.0,0.0057,0.025,0.0475,0.0131,0.0063,0.016,0.0248,0.005,0.0176,0.034,0.0589,0.0237,0.0106,0.0624,0.0012,0.0522,0.0036,0.0214,0.0179,0.0013],"LTP":[0.039,0.0839,0.0743,0.0949,0.0181,0.0679,0.0326,0.0247,0.0395,0.008,0.0,0.0661,0.0188,0.0205,0.0445,0.0041,0.0171,0.0312,0.0657,0.0043,0.0041,0.0141,0.0334,0.0055,0.0664,0.0065,0.095,0.0003,0.019,0.0005],"GRPF":[0.0285,0.0418,0.0277,0.2192,0.0274,0.0025,0.0448,0.0696,0.133,0.0167,0.0091,0.0,0.011,0.0194,0.0361,0.0076,0.0181,0.0185,0.0277,0.001,0.0159,0.0311,0.0154,0.003,0.1074,0.0036,0.0525,0.0002,0.0106,0.0008],"AJP":[0.0541,0.0254,0.1088,0.0379,0.0319,0.1076,0.0932,0.0206,0.059,0.0429,0.0067,0.0249,0.0,0.0122,0.0367,0.0137,0.0063,0.0749,0.017,0.0337,0.0203,0.007,0.0011,0.0445,0.0009,0.0372,0.0025,0.0445,0.0127,0.022],"AUC":[0.041,0.2125,0.0216,0.058,0.0102,0.0027,0.0229,0.0246,0.174,0.0244,0.0064,0.0218,0.021,0.0,0.0568,0.0002,0.0002,0.0066,0.0192,0.0011,0.0136,0.0064,0.0955,0.0032,0.0792,0.0038,0.0554,0.0002,0.0111,0.0066],"ASP":[0.0571,0.062,0.0294,0.1105,0.0636,0.0066,0.0757,0.035,0.0458,0.0033,0.0086,0.028,0.0229,0.0687,0.0,0.0005,0.0142,0.0091,0.033,0.0027,0.014,0.0084,0.0564,0.0078,0.0468,0.0094,0.1365,0.0005,0.0274,0.0162],"VNS":[0.0298,0.0035,0.2388,0.0091,0.003,0.0166,0.0355,0.003,0.0116,0.0036,0.0024,0.0084,0.02,0.0004,0.006,0.2444,0.0,0.007,0.0034,0.0411,0.0181,0.0144,0.0003,0.0139,0.0003,0.0116,0.0008,0.2422,0.004,0.0069],"IAP":[0.0758,0.0287,0.0905,0.0108,0.0536,0.0639,0.0816,0.0259,0.0347,0.0335,0.003,0.0184,0.0589,0.0149,0.0101,0.0137,0.0286,0.0267,0.013,0.1581,0.0,0.0096,0.0013,0.0535,0.0011,0.0447,0.0031,0.0262,0.0153,0.0007],"OTH":[0.0528,0.0222,0.098,0.0293,0.0284,0.0532,0.0506,0.0159,0.0403,0.0355,0.0189,0.0276,0.0412,0.0109,0.0353,0.0178,0.0397,0.0225,0.0229,0.0077,0.0275,0.031,0.0311,0.0636,0.0052,0.0761,0.0153,0.0037,0.0761,0.0]};
  const SEN_EX = {"JLN":0.046,"HMP":0.373,"AFP":0.132,"FFP":0.135,"AV":0.042,"LTP":0.029,"GRPF":0.047,"AJP":0.057,"AUC":0.057,"ASP":0.034,"VNS":0.026,"IAP":0.037,"OTH":0.04};
  // Ballot-level flow weights fitted to the AEC’s 12.3 million formal Senate ballots (scripts/fit-senate-ballots.py). They replace the count-level rows above for the groups listed; exhaust rates stay with the count-level fit.
  // how much each seat’s polling places swung differently from one another in 2025, as a scale on seat-level noise (scripts/fit-local-spread.py)
  const LOCAL_SD = {"Adelaide":0.86,"Aston":0.78,"Ballarat":0.87,"Banks":1.14,"Barker":0.89,"Barton":1.31,"Bass":0.86,"Bean":0.77,"Bendigo":1.32,"Bennelong":1.06,"Berowra":1.08,"Blair":0.95,"Blaxland":1.32,"Bonner":0.85,"Boothby":0.97,"Bowman":0.82,"Braddon":0.96,"Bradfield":1.14,"Brand":0.77,"Brisbane":1.32,"Bruce":0.92,"Bullwinkel":1.04,"Burt":0.99,"Calare":0.92,"Calwell":1.14,"Canberra":1.1,"Canning":1.18,"Capricornia":0.78,"Casey":0.93,"Chifley":1.32,"Chisholm":0.9,"Clark":0.99,"Cook":0.87,"Cooper":0.96,"Corangamite":0.98,"Corio":0.95,"Cowan":1.13,"Cowper":1.15,"Cunningham":0.91,"Curtin":1.04,"Dawson":0.85,"Deakin":0.82,"Dickson":0.93,"Dobell":0.86,"Dunkley":0.74,"Durack":1.1,"Eden-Monaro":0.95,"Fadden":0.86,"Fairfax":0.83,"Farrer":0.94,"Fenner":0.88,"Fisher":0.94,"Flinders":0.86,"Flynn":1.11,"Forde":0.95,"Forrest":0.89,"Fowler":1.32,"Franklin":0.83,"Fraser":0.9,"Fremantle":0.81,"Gellibrand":0.9,"Gilmore":0.82,"Gippsland":0.82,"Goldstein":1.32,"Gorton":0.97,"Grayndler":0.86,"Greenway":1.32,"Grey":1.02,"Griffith":0.96,"Groom":1.05,"Hasluck":0.99,"Hawke":0.79,"Herbert":0.79,"Hindmarsh":1.0,"Hinkler":0.8,"Holt":0.9,"Hotham":0.93,"Hughes":1.01,"Hume":0.9,"Hunter":0.89,"Indi":1.32,"Isaacs":0.93,"Jagajaga":0.94,"Kennedy":1.14,"Kingsford Smith":0.84,"Kingston":1.32,"Kooyong":1.32,"La Trobe":0.98,"Lalor":1.11,"Leichhardt":1.32,"Lilley":0.79,"Lindsay":0.87,"Lingiari":1.32,"Longman":0.93,"Lyne":0.89,"Lyons":1.05,"Macarthur":0.91,"Mackellar":1.17,"Macnamara":0.98,"Macquarie":0.99,"Makin":0.95,"Mallee":0.92,"Maranoa":0.86,"Maribyrnong":0.87,"Mayo":0.94,"McEwen":0.94,"McMahon":1.32,"McPherson":0.84,"Melbourne":1.19,"Menzies":1.03,"Mitchell":0.79,"Monash":0.87,"Moncrieff":0.75,"Moore":0.89,"Moreton":1.01,"New England":1.01,"Newcastle":0.79,"Nicholls":1.32,"O'Connor":1.19,"Oxley":0.89,"Page":1.15,"Parkes":0.96,"Parramatta":1.08,"Paterson":0.89,"Pearce":1.06,"Perth":0.9,"Petrie":0.92,"Rankin":1.02,"Reid":1.06,"Richmond":1.23,"Riverina":1.23,"Robertson":0.81,"Ryan":1.06,"Scullin":0.83,"Shortland":0.81,"Solomon":0.89,"Spence":1.01,"Sturt":0.91,"Swan":0.79,"Sydney":0.9,"Tangney":1.04,"Wannon":1.32,"Warringah":1.05,"Watson":0.93,"Wentworth":0.92,"Werriwa":1.0,"Whitlam":1.03,"Wide Bay":0.78,"Wills":1.29,"Wright":0.97};
  const SEN_PL = {"HMP":[0.1036,0.0566,0.1255,0.0614,0.0297,0.0001,0.0001,0.0001,0.0693,0.0334,0.011,0.0153,0.1179,0.0181,0.0682,0.0148,0.0252,0.0389,0.0204,0.0267,0.0568,0.0151,0.0229,0.0001,0.0356,0.0001,0.0269,0.0014,0.0001,0.0051],"UAP":[0.0548,0.1048,0.0321,0.2032,0.0593,0.0001,0.0654,0.0001,0.0872,0.0337,0.0156,0.0378,0.035,0.0449,0.0598,0.0086,0.0085,0.0108,0.0188,0.0101,0.0137,0.0286,0.0208,0.0001,0.0001,0.0001,0.0437,0.0007,0.0001,0.0024],"GRPF":[0.0233,0.0552,0.0148,0.2142,0.0295,0.0001,0.0302,0.0001,0.1585,0.012,0.1064,0.0001,0.0153,0.0835,0.0342,0.0031,0.0071,0.0084,0.0192,0.0065,0.0084,0.0108,0.0297,0.0001,0.0978,0.0001,0.03,0.0007,0.0001,0.0013],"FFP":[0.0591,0.1058,0.047,0.1129,0.0197,0.0001,0.0375,0.0001,0.0001,0.0438,0.0405,0.0643,0.0463,0.1417,0.0266,0.0065,0.0161,0.021,0.0238,0.0102,0.0207,0.0249,0.0194,0.0001,0.0563,0.0001,0.0495,0.0009,0.0001,0.0053],"AJP":[0.0814,0.0433,0.1291,0.0386,0.0312,0.1106,0.1136,0.0001,0.072,0.0397,0.0084,0.0119,0.0001,0.0173,0.0246,0.0194,0.032,0.0378,0.0152,0.0467,0.0443,0.0167,0.0183,0.0001,0.0199,0.0001,0.0221,0.0011,0.0001,0.0047],"JLN":[0.1376,0.1119,0.08,0.1157,0.0001,0.0001,0.0499,0.0001,0.0528,0.0265,0.008,0.0288,0.0453,0.0202,0.0583,0.009,0.0001,0.0189,0.0181,0.0175,0.0299,0.0538,0.0122,0.0001,0.044,0.0001,0.0569,0.0001,0.0001,0.0047],"AV":[0.0667,0.0313,0.1673,0.0287,0.0215,0.0001,0.0365,0.0001,0.0815,0.0001,0.005,0.0184,0.0448,0.0208,0.0091,0.0519,0.1559,0.0208,0.0209,0.0342,0.0904,0.0247,0.0226,0.0001,0.0191,0.0001,0.017,0.0008,0.0001,0.01],"AUC":[0.0658,0.1481,0.0347,0.1228,0.0206,0.0001,0.0234,0.0001,0.2253,0.0182,0.0136,0.0501,0.0237,0.0001,0.0001,0.0036,0.0001,0.0178,0.0173,0.0075,0.0233,0.0228,0.0335,0.0001,0.0601,0.0001,0.0647,0.0001,0.0001,0.0031],"ASP":[0.089,0.1064,0.0261,0.1468,0.1138,0.0001,0.1216,0.0001,0.0774,0.0258,0.022,0.0205,0.0474,0.0001,0.0001,0.0001,0.0122,0.0244,0.0295,0.0135,0.019,0.0226,0.0001,0.0001,0.0745,0.0001,0.0001,0.0026,0.0001,0.0046],"VNS":[0.0785,0.007,0.5307,0.0047,0.0001,0.0001,0.0783,0.0001,0.0102,0.0791,0.0044,0.0051,0.0737,0.0001,0.0051,0.0001,0.0001,0.0237,0.0043,0.0202,0.0571,0.0135,0.0001,0.0001,0.003,0.0001,0.0001,0.0004,0.0001,0.0009],"LTP":[0.0504,0.0905,0.0331,0.1275,0.0228,0.0944,0.0371,0.0001,0.0809,0.0135,0.0001,0.0766,0.0269,0.0491,0.0621,0.0079,0.0133,0.0188,0.0243,0.0214,0.0077,0.0266,0.0247,0.0001,0.0512,0.0001,0.0367,0.0011,0.0001,0.0014],"IAP":[0.1171,0.0463,0.1272,0.0235,0.0524,0.0001,0.1173,0.0001,0.0718,0.0667,0.0058,0.0206,0.0862,0.0231,0.0212,0.0247,0.0375,0.0281,0.0164,0.0405,0.0001,0.0257,0.0166,0.0001,0.0207,0.0001,0.0001,0.0013,0.0001,0.0092],"SPP":[0.0719,0.0403,0.0859,0.0238,0.0337,0.156,0.079,0.0001,0.044,0.0264,0.0187,0.0238,0.0636,0.0167,0.0245,0.0267,0.0516,0.0001,0.0231,0.0495,0.0339,0.0383,0.0252,0.0001,0.0217,0.0001,0.0175,0.0015,0.0001,0.0029],"AUD":[0.1549,0.0932,0.1216,0.0341,0.0588,0.0001,0.0355,0.0001,0.0489,0.0319,0.0215,0.0237,0.0385,0.0273,0.0197,0.0173,0.0471,0.0336,0.0249,0.022,0.0282,0.0001,0.0286,0.0001,0.0185,0.0001,0.065,0.0019,0.0001,0.0033],"SAL":[0.0704,0.0146,0.1759,0.0093,0.0284,0.0001,0.0719,0.0001,0.0117,0.0548,0.0053,0.015,0.0481,0.0065,0.0001,0.0001,0.0001,0.0388,0.0142,0.1046,0.1933,0.0214,0.0064,0.0001,0.0944,0.0001,0.0105,0.0001,0.0001,0.0045],"CEC":[0.0594,0.0436,0.0714,0.0637,0.0405,0.0001,0.0472,0.0001,0.0891,0.0461,0.037,0.0663,0.0388,0.0371,0.0443,0.0277,0.0409,0.0382,0.0001,0.0172,0.0313,0.0369,0.0456,0.0001,0.0426,0.0001,0.0265,0.0048,0.0001,0.0037],"SOPA":[0.0932,0.031,0.1058,0.0311,0.0474,0.0001,0.0921,0.0001,0.0428,0.0405,0.0137,0.0251,0.1001,0.0212,0.0207,0.0345,0.0527,0.069,0.016,0.0001,0.0488,0.0435,0.0201,0.0001,0.0187,0.0001,0.019,0.0015,0.0001,0.0117],"GAP":[0.0427,0.0344,0.0484,0.0643,0.0265,0.0001,0.0507,0.0001,0.1189,0.0248,0.0258,0.0525,0.0389,0.1335,0.0001,0.0084,0.0001,0.0344,0.1144,0.0112,0.0189,0.0337,0.0001,0.0001,0.0936,0.0001,0.0242,0.0001,0.0001,0.0001],"ALP":[0.0001,0.0511,0.1894,0.0205,0.0543,0.3034,0.0754,0.0001,0.0384,0.0147,0.0051,0.0069,0.0548,0.0132,0.0129,0.0074,0.0136,0.0128,0.0084,0.0112,0.0235,0.0289,0.0091,0.0001,0.0104,0.0001,0.03,0.0005,0.0001,0.0043],"GRN":[0.1835,0.0282,0.0001,0.0073,0.0226,0.2058,0.0906,0.0001,0.0222,0.0272,0.004,0.0048,0.0797,0.005,0.0068,0.0477,0.1002,0.0277,0.0063,0.0168,0.0681,0.0199,0.0046,0.0001,0.0039,0.0001,0.015,0.0006,0.0001,0.0015],"POC":[0.4196,0.107,0.2522,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0389,0.0001,0.0935,0.0001,0.0001,0.0001,0.0001,0.0889,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001],"NAT":[0.0488,0.3554,0.0449,0.1483,0.0815,0.0001,0.0371,0.0001,0.0994,0.0158,0.0332,0.0084,0.0172,0.0232,0.0001,0.0024,0.0001,0.0057,0.0072,0.0037,0.0001,0.0293,0.0181,0.0001,0.0205,0.0001,0.0001,0.0001,0.0001,0.0001]};
  const SEN_EX_POOL = 0.081;
  function prepare(D) {
    if (D.sen2 && !D.sen2.dopFit) {
      const S2 = D.sen2; S2.dopFit = true; S2.flows = S2.flows.map(r => r.slice());
      S2.groups = S2.groups.map(g => ({ ...g }));
      S2.groups.forEach((g, i) => { if (SEN_ROWS[g.k]) { S2.flows[i] = SEN_ROWS[g.k].slice(); g.ex = SEN_EX[g.k]; } else if (g.ex === 0.4) g.ex = SEN_EX_POOL; });
      S2.groups.forEach((g, i) => { const r = SEN_PL[g.k]; if (r) { const t = r.reduce((x, y) => x + y, 0); S2.flows[i] = r.map(x => x / t); } });
    }
    if (!D.dopFit) {
      D.dopFit = true; D.MC[3] = DOP_ON.slice(); D.onXb = 1;
      if (D.colRow) Object.entries(DOP_MINOR).forEach(([c, r]) => { if (D.colRow[c]) D.colRow[c] = D.colRow[c].map(() => r.slice()); });
    }
    D.offCoa = [-0.11, 0, 0.07];
    D.nat100 = D.nat.map(v => v * 100);
    D.leakSplit = 0.25; D.splitShare = 0.35;
    D.seats.forEach((s, i) => {
      s.k = REG(s.rg); s.si = STATES.indexOf(s.st); s.ti = TYPES.indexOf(s.rg); s.i = i;
      const m = D.mix || 0; s.ex = s.p.map((v, j) => Math.max(0, m < 0.999 ? (v - m * s.ct[j]) / (1 - m) : v));
      s.splitOK = s.inc === 'LNP' && (s.rg === 'Provincial' || s.rg === 'Rural') && s.st !== 'QLD' && s.st !== 'NT' && Math.min(s.p[1], s.p[2]) === 0;
    });
    const n5 = [D.nat[0], D.nat[1] + D.nat[2], D.nat[3], D.nat[4], D.nat.slice(5).reduce((a, b) => a + b, 0)];
    D.nat5 = n5;
    D.NG = D.groups.length; D.gNat = new Array(D.NG).fill(0); D.nat100.forEach((v, j) => { D.gNat[D.colG[j]] += v; });
    return D;
  }
  function calibrate(D) {
    let mism = 0;
    const fl0 = { coaON: D.coaON, dCoa: 0, dLG: 0 };
    D.seats.forEach(s => {
      const c = count(s.p, s.lead, s.k, D, fl0, false, s.lc);
      const target = s.xb ? s.xs : 1 - (s.b2 + s.adj + D.meanQ);
      if (!s.xb) s.key = 12;
      if (c.key === s.key) s.off = target - c.share;
      else {
        // the model’s final two differ from the spreadsheet’s: keep the model’s pair, but set the margin so the
        // spreadsheet’s win chances for those two parties carry over
        mism++; s.miss = s.key;
        const wb = (s.wb || []).concat([0]); const pa = wb[c.lo] || 0, pb = wb[c.hi] || 0;
        if (pa + pb > 0) { const p = Math.min(0.98, Math.max(0.02, pb / (pa + pb))); s.key = c.key; s.off = 0.5 + 0.06 * Math.log(p / (1 - p)) / 1.702 - c.share; }
        else s.off = 0;
      }
    });
    return mism;
  }
  // preference settings pf = {onCoa: share of One Nation preferences to the Coalition (v Labor), grnAlp: share of Greens preferences to Labor,
  // indAlp: share of teal and independent preferences to Labor (v the Coalition), lg: shift in Labor/Greens voters ranking the Coalition above One Nation, minorOn: multiplier on minor-party flows to One Nation}
  function adjustFlows(D, pf) {
    if (!pf) return D;
    const X = Object.create(D);
    X.laborSplit=pf.laborSplit===undefined?D.laborSplit:pf.laborSplit;
    X.MC = D.MC.map(r => r.slice());
    if (pf.htv !== undefined) X.htv = pf.htv && Object.keys(pf.htv).length ? pf.htv : null;
    if (pf.onCoa != null) { const r = X.MC[3], s = r[0] + r[1]; r[1] = s * pf.onCoa; r[0] = s * (1 - pf.onCoa); }
    if (pf.indAlp != null) { const r = X.MC[4], t = r[0] + r[1]; r[0] = t * pf.indAlp; r[1] = t * (1 - pf.indAlp); }
    if (pf.grnAlp != null) { const o = D.MC[2], r = X.MC[2], s = o[0] + o[1] + o[3], ot = o[1] + o[3]; r[0] = s * pf.grnAlp; r[1] = s * (1 - pf.grnAlp) * (ot > 0 ? o[1] / ot : 0.5); r[3] = s * (1 - pf.grnAlp) * (ot > 0 ? o[3] / ot : 0.5); }
    const m = pf.minorOn == null ? 1 : pf.minorOn;
    if (m !== 1) {
      const sc = r => { const q = r.slice(); const t0 = q.reduce((a, b) => a + b, 0); q[3] *= m; const t1 = q.reduce((a, b) => a + b, 0); return q.map(v => v * t0 / t1); };
      X.MMR = D.MMR.map(sc);
      if (D.colRow) X.colRow = D.colRow.map(rr => rr ? rr.map(sc) : rr);
    }
    if (pf.natRealignment != null) {
      X.natRealignment = !!pf.natRealignment;
      if (X.natRealignment && D.sen2) {
        X.sen2 = {...D.sen2, flows:D.sen2.flows.map(row=>row.slice())};
        const groups=D.sen2.groups, nat=groups.findIndex(g=>g.k==='NAT');
        if (nat >= 0) {
          groups.forEach((g,i)=>{
            if (['ALP','INDO','POC','CSA'].includes(g.k)) X.sen2.flows[nat][i] *= 1.5;
            if (['COA','ON'].includes(g.k)) X.sen2.flows[i][nat] *= 0.65;
          });
        }
      }
    }
    if(X.laborSplit&&D.sen2){
      const sen=X.sen2?{...X.sen2}: {...D.sen2};
      sen.flows=(X.sen2||D.sen2).flows.map(row=>row.slice());
      const right=sen.groups.findIndex(g=>g.k==='DLP');
      sen.groups.forEach((g,i)=>{
        if(i===right)return;
        const left=sen.flows[i][0]||0.01;
        sen.flows[i][right]=left*(g.k==='GRN'?0.25:g.k==='COA'?5:g.k==='ALP'?6:1);
        sen.flows[right][i]=g.k==='ALP'?0.45:g.k==='COA'?0.35:g.k==='GRN'?0.04:0.015;
      });
      const p=X.laborSplit.preferences;
      if(p){
        const ratio=v=>v/(1-v),coal=sen.groups.findIndex(g=>g.k==='COA'),greens=sen.groups.findIndex(g=>g.k==='GRN');
        sen.flows[greens][right]=sen.flows[greens][0]/ratio(p.greensPlp);
        sen.flows[coal][right]=sen.flows[coal][0]*ratio(p.coalitionDlp);
        sen.flows[0][right]=sen.flows[0][coal]*ratio(p.plpDlp);
        sen.flows[0][greens]=sen.flows[0][coal]*ratio(p.plpGreens);
        sen.flows[right][0]=sen.flows[right][coal]*ratio(p.dlpPlp);
        sen.flows[right][greens]=sen.flows[right][coal]/ratio(p.dlpCoalition);
      }
      X.sen2=sen;
    }
    X.lgShift = pf.lg || 0;
    return X;
  }
  // move one party’s vote in one seat by amt points (taken proportionally from everyone else)
  function seatShift(p, s, g, amt, D) {
    const q = p.slice(), G = D.colG; let cols = []; for (let j = 0; j < q.length; j++) if (G[j] === g) cols.push(j);
    if (!cols.length) return q;
    const own = cols.reduce((a, j) => a + q[j], 0);
    if (own <= 0) cols = [g === 4 && G[s.lc] === 4 ? s.lc : cols[0]];
    const add = Math.max(-own, amt), tot = q.reduce((a, b) => a + b, 0), rest = tot - own;
    const o2 = cols.reduce((a, j) => a + q[j], 0);
    cols.forEach(j => { q[j] += o2 > 0 ? add * q[j] / o2 : add / cols.length; });
    if (rest > 0) for (let j = 0; j < q.length; j++) if (!cols.includes(j)) q[j] = Math.max(0, q[j] - add * q[j] / rest);
    const t = q.reduce((a, b) => a + b, 0); return q.map(v => v * 100 / t);
  }
  // Senate preference discipline: raise each party’s preference flows to a power, so 1 leaves them as fitted, below 1 spreads them more evenly and above 1 follows the main flow more strictly
  function sharpenSenate(D, k) {
    if (!D.sen2 || !k || k === 1) return D;
    const flows = D.sen2.flows.map(r => { const t = r.reduce((a, b) => a + b, 0); if (t <= 0) return r.slice(); const w = r.map(v => (v > 0 ? Math.pow(v, k) : 0)), u = w.reduce((a, b) => a + b, 0) || 1; return w.map(v => v / u * t); });
    return Object.assign(Object.create(D), { sen2: { ...D.sen2, flows } });
  }
  // settings: {d:[5 pts], coaON, errScale, bigP, bigX, days, trials, seed, onBias}
  function simulate(D0, S) {
    const D = sharpenSenate(adjustFlows(D0, {...S.pf,laborSplit:S.laborSplit||null}), S.senGamma);
    const R = rng(S.seed || 1);
    // preference flows by seat type, fitted to the 2025 distribution-of-preferences reports (shifts from the national share, in points):
    // [One Nation to Coalition v Labor, Greens to Labor v Coalition, Coalition to One Nation]. Inner-city Greens voters favour Labor most;
    // the third figure (Coalition voters' preferences for One Nation, from only 25 exclusions) is kept from the earlier estimate.
    const RG = S.regFlows === false ? {} : { 'Inner Metro': [0.04, 0.05, -0.06], 'Outer Metro': [0, -0.015, -0.02], 'Provincial': [0.015, -0.01, 0.03], 'Rural': [-0.01, -0.01, 0.06] };
    const cl = v => Math.min(0.97, Math.max(0.03, v)), on0 = D.MC[3][1] / (D.MC[3][0] + D.MC[3][1]), g0 = D.MC[2][0] / (D.MC[2][0] + D.MC[2][1] + D.MC[2][3]);
    const DV = {}; Object.entries(RG).forEach(([k, a]) => { DV[k] = adjustFlows(D, { onCoa: cl(on0 + a[0]), grnAlp: cl(g0 + a[1]), lg: D.lgShift || 0 }); });
    // each seat's own lean from the AEC's 2025 flow of preferences by polling place (s.lf, Labor v Coalition finals only), weighted against the seat-type figure.
    // The weights come from how far a seat's lean in 2022 carried into 2025 (112 and 109 Labor v Coalition seats in both): Greens to Labor correlation 0.69, slope 0.78,
    // so three-quarters weight; One Nation to the Coalition correlation 0.43, slope 0.33, so a quarter. Predicting each 2025 lean from 2022 at these weights beats the seat-type figure alone
    const SLG = 0.75, SLO = 0.25, DSL = S.regFlows === false || S.seatFlows === false || S.historicalYear ? null : D.seats.map(s => { if (!s.lf) return null; const r = RG[s.rg] || [0, 0];
      const on = s.lf[1] == null ? r[0] : (1 - SLO) * r[0] + SLO * s.lf[1] / 1000, g = s.lf[0] == null ? r[1] : (1 - SLG) * r[1] + SLG * s.lf[0] / 1000;
      return adjustFlows(D, { onCoa: cl(on0 + on), grnAlp: cl(g0 + g), lg: D.lgShift || 0 }); });
    const Dof = s => (DSL && DSL[s.i]) || DV[s.rg] || D, dON = s => (RG[s.rg] ? RG[s.rg][2] : 0);
    const tf = Math.min(1.5, Math.max(0.6, Math.sqrt((Math.max(0, S.days) + 90) / 455)));
    const N = D.seats.length, NG = D.NG, G = D.colG, wins = new Array(N).fill(0).map(() => new Array(NG).fill(0));
    const NATG = D.groups ? D.groups.findIndex(g => g.ab === 'NAT') : -1, SPL = !!S.split && NATG >= 0;
    // with the Coalition split, a Coalition win goes to whichever of the Liberals and Nationals leads in the seat
    const lcOf = s => S.historicalYear && D.colG[s.lc] === D.groups.findIndex(g=>g.ab==='CSA') ? 8 : (S.lcOv && S.lcOv[s.n] != null) ? S.lcOv[s.n] : s.lc;   // lead crossbencher, e.g. an independent who has joined a party
    const grp = (s, c, w, p) => { const g = w===6&&S.laborSplit?S.laborSplit.g:w < 4 ? w : w === 4 ? G[lcOf(s)] : G[c.mm]; if (g !== 1 || !SPL || !p) return g;
      if (p[1] > 0 && p[2] > 0) return p[2] > p[1] ? NATG : 1; return p[2] > 0 || s.nr ? NATG : 1; };
    const tally = []; const cen = []; let majA = 0, majC = 0, majD = 0;
    const w = S.mrpW == null ? (D.mix || 0) : S.mrpW;
    const start = D.seats.map(s => { if(S.historicalYear)return s.b.slice();const q = s.ex.map((v, j) => w * s.ct[j] + (1 - w) * v); const t = q.reduce((a, b) => a + b, 0); return q.map(v => v * 100 / t); });
    // the Australian Federation Party without Clive Palmer’s money: scale its vote and spread what it loses across the others in proportion
    if (!S.historicalYear && S.afpK != null && S.afpK !== 1) { const a = D.groups.findIndex(g => g.ab === 'AFP'); if (a >= 0) start.forEach(q => { if (q[a] <= 0) return; const take = q[a] * (1 - S.afpK), rest = 100 - q[a]; if (rest <= 0) return; q.forEach((v, j) => { q[j] = j === a ? q[a] - take : v + take * v / rest; }); }); }
    // a minor party standing in seats it did not contest in 2025: seed its vote there (part of the independent vote moves across,
    // plus a starting share taken from the others, a little more from the Coalition), and lift its national base to match
    let DS = D;
    if(S.historicalYear){
      const nat100=Array(D.nat100.length).fill(0);let total=0;
      start.forEach((p,i)=>{total+=D.seats[i].fv;p.forEach((v,j)=>nat100[j]+=v*D.seats[i].fv);});
      nat100.forEach((v,j)=>nat100[j]=v/total);
      const gNat=Array(D.NG).fill(0);nat100.forEach((v,j)=>gNat[D.colG[j]]+=v);
      DS=Object.assign(Object.create(D),{nat100,gNat});
    }
    if (S.seeds && S.seeds.length) {
      const add = new Array(D.nat100.length).fill(0); let W = 0;
      start.forEach((p, i) => { const s = D.seats[i]; W += s.fv; const p0 = p.slice();
        S.seeds.forEach(sd => { const f = sd.f[i] || 0, a = sd.a[i] || 0, f1 = (sd.from1 && sd.from1[i]) || 0; if (!f && !a && !f1) return;
          if (f1 && p[1] > 0) { const mv1 = p[1] * f1; p[1] -= mv1; p[sd.c] += mv1; }
          if (f) { const mv = p[8] * f; p[8] -= mv; p[sd.c] += mv; }
          if (a) {
            const w = sd.c === 2
              ? p.map((v, j) => j === sd.c ? 0 : v * (j === 1 ? 2.5 : j === 3 ? 2.0 : 0.7))
              : p.map((v, j) => j === sd.c ? 0 : v * (j === 1 || j === 2 ? 1.6 : 1));
            const z = w.reduce((x, y) => x + y, 0) || 1;
            for (let j = 0; j < p.length; j++) if (j !== sd.c) p[j] = Math.max(0, p[j] - a * w[j] / z);
            p[sd.c] += a;
          } });
        p.forEach((v, j) => { add[j] += (v - p0[j]) * s.fv; }); });
      const nat100 = D.nat100.map((v, j) => Math.max(0.01, v + add[j] / W)), gNat = new Array(D.gNat.length).fill(0);
      nat100.forEach((v, j) => { gNat[D.colG[j]] += v; });
      DS = Object.create(D); DS.nat100 = nat100; DS.gNat = gNat;
    }
    { const gc = new Array(D.NG).fill(0); let Wt = 0;
      start.forEach((p, i) => { const fv = D.seats[i].fv; Wt += fv; const seen = {}; p.forEach((v, j) => { const g = D.colG[j]; if (j >= 5 && v > 0.05 && !seen[g]) { seen[g] = 1; gc[g] += fv; } }); });
      DS = Object.create(DS); DS.gCont = gc.map(v => v / Wt); }
    const base = start.map((p, i) => demo(shiftSeat(p, S.d, DS.nat100, DS), D.seats[i].cz, S.demo || [], D.seats[i].st, D.seats[i].rg));
    if (S.dfac && S.dfac.length) for (let i = 0; i < base.length; i++) base[i] = demoF(base[i], D.seats[i], S.dfac, D);
    // Coalition split: separate Liberal and National primary-vote changes (points of the national vote), applied to each party’s own columns
    if (S.split && (S.libD || S.natD)) {
      const natCols = s => (s.nr && s.st === 'QLD') ? [1, 2] : [2], libCols = s => (s.nr && s.st === 'QLD') ? [] : [1];
      let L = 0, Nn = 0, W = 0;
      D.seats.forEach((s, i) => { W += s.fv; libCols(s).forEach(j => L += base[i][j] * s.fv); natCols(s).forEach(j => Nn += base[i][j] * s.fv); });
      L /= W; Nn /= W;
      // scale each party’s columns, renormalise each seat, and repeat so the national shares land on the target after renormalising
      const tL = Math.max(0, L + (S.libD || 0)), tN = Math.max(0, Nn + (S.natD || 0)), b0 = base.map(q => q.slice());
      let rL = L > 0 ? tL / L : 1, rN = Nn > 0 ? tN / Nn : 1;
      for (let it = 0; it < 6; it++) {
        let aL = 0, aN = 0;
        for (let i = 0; i < base.length; i++) { const s = D.seats[i], q = b0[i].slice();
          libCols(s).forEach(j => q[j] *= rL); natCols(s).forEach(j => q[j] *= rN);
          const t = q.reduce((a, b) => a + b, 0) || 1; base[i] = q.map(v => v * 100 / t);
          libCols(s).forEach(j => aL += base[i][j] * s.fv / W); natCols(s).forEach(j => aN += base[i][j] * s.fv / W); }
        if (aL > 0) rL *= tL / aL; if (aN > 0) rN *= tN / aN;
      }
    }
    if(S.laborSplit){
      const {c,seats}=S.laborSplit;
      base.forEach((p,i)=>{const right=Math.max(0,Math.min(1,seats[i]));p[c]=p[0]*right;p[0]*=1-right;});
      if(S.laborSplit.rules?.length)base.forEach((p,i)=>{base[i]=demo(p,D.seats[i].cz,S.laborSplit.rules,D.seats[i].st,D.seats[i].rg);});
      // Independent sliders for the two tickets, restricted to seats where each stands.
      const columns=[0,c],shifts=[S.laborSplit.leftShift||0,S.laborSplit.rightShift||0];
      if(shifts.some(Boolean)){
        const weight=D.seats.reduce((t,s)=>t+s.fv,0),original=base.map(p=>p.slice());
        const national=columns.map(col=>base.reduce((t,p,i)=>t+p[col]*D.seats[i].fv/weight,0));
        const targets=national.map((v,i)=>Math.max(0,v+shifts[i]));
        const factors=national.map((v,i)=>v>0?targets[i]/v:1);
        for(let it=0;it<12;it++){
          base.forEach((_,i)=>{const p=original[i].slice();columns.forEach((col,k)=>p[col]*=factors[k]);const total=p.reduce((a,b)=>a+b,0)||1;base[i]=p.map(v=>100*v/total);});
          columns.forEach((col,k)=>{const v=base.reduce((t,p,i)=>t+p[col]*D.seats[i].fv/weight,0);if(v>0)factors[k]*=targets[k]/v;});
        }
      }
    }
    // {i, g, amt} moves a party’s vote in one seat; {i, g, standAside: true, to, frac} has the party not run there at all,
    // with a share (frac) of its vote going to an allied party (to) and the rest spread across the field
    (S.seatAdj || []).forEach(a => { if (!base[a.i]) return;
      if (a.standAside) { const own = base[a.i].reduce((t, v, j) => t + (D.colG[j] === a.g ? v : 0), 0);
        if (own > 0 && a.to != null && a.frac > 0) base[a.i] = seatShift(base[a.i], D.seats[a.i], a.to, own * a.frac, D);
        base[a.i] = seatShift(base[a.i], D.seats[a.i], a.g, -100, D); return; }
      if (a.amt) base[a.i] = seatShift(base[a.i], D.seats[a.i], a.g, a.amt, D); });
    // Chaos rerolls the balance between minor parties, nationally and by state.
    // Keep each seat’s total minor vote intact so this changes who benefits from fragmentation.
    const chaosGroups=S.minorChaos?D.groups.map((party,g)=>g).filter(g=>g>=4&&!['NAT','DLP','OTH'].includes(D.groups[g].ab)):[];
    const chaosColumns=chaosGroups.length?D.colG.map((g,j)=>chaosGroups.includes(g)?j:-1).filter(j=>j>=0):[];
    const redistribute=(p,weights)=>{
      let total=0,weighted=0;chaosColumns.forEach(j=>{total+=p[j];weighted+=p[j]*weights[G[j]];});
      if(weighted>0)chaosColumns.forEach(j=>{p[j]=p[j]*weights[G[j]]*total/weighted;});
    };
    if(S.minorChaos){
      const chaos=rng((S.seed||1)^0x43a05e17),bounded=(z,scale)=>Math.max(0.12,Math.min(5,Math.exp(z*scale)));
      const national=D.groups.map(()=>1);chaosGroups.forEach(g=>national[g]=bounded(chaos.n(),1.15));
      const states=STATES.map(()=>{const factors=national.slice();chaosGroups.forEach(g=>factors[g]*=bounded(chaos.n(),0.5));return factors;});
      base.forEach((p,i)=>{const weights=states[D.seats[i].si].slice();chaosGroups.forEach(g=>weights[g]*=bounded(chaos.n(),0.22));redistribute(p,weights);});
    }
    const split = D.seats.map(s => !!(S.split && s.splitOK));
    const lsd = D.seats.map(s => (S.localSd == null ? 1 : S.localSd) * (S.localSpread === false ? 1 : (LOCAL_SD[s.n === "O'Donoghue" ? 'Grey' : s.n] || 1)));
    const fvT = D.seats.reduce((a, s) => a + s.fv, 0);
    const S2 = D.sen2, senTot = [], NS = S2 ? S2.groups.length : 0;
    const senSt = S2 ? S2.states.map(() => ({ mean: new Array(NS).fill(0), last: new Array(NS).fill(0), runner: new Array(NS).fill(0) })) : null;
    const SEN = null, gov = { la: 0, ca: 0, lg: 0, co: 0, xd: 0, onOpp: 0 };
    if(S.laborSplit){gov.dr=0;gov.ld=0;gov.cd=0;}
    const fl0 = { coaON: S.coaON, dCoa: 0, dLG: D.lgShift || 0 };
    const margin = [];
    const seatCounts = [];
    // the seat calibration already carries each seat's 2025 result, so the local lean must not move today's margin a second time:
    // take out the difference it makes at the calibration primaries, leaving only how the seat responds as the vote moves
    const OFF = D.seats.map((s, i) => { if (!DSL || !DSL[s.i] || S.laborSplit) return s.off; const f = { ...fl0, coaON: cl(fl0.coaON + dON(s)) };
      const a = count(s.p, s.lead, s.k, DV[s.rg] || D, f, split[i], lcOf(s)), b = count(s.p, s.lead, s.k, DSL[s.i], f, split[i], lcOf(s));
      return a.key === s.key && b.key === s.key ? s.off + a.share - b.share : s.off; });
    const central = D.seats.map((s, i) => {
      const p = base[i], args = [p, s.lead, s.k, Dof(s), { ...fl0, coaON: cl(fl0.coaON + dON(s)) }, split[i], lcOf(s)];
      const raw = count(...args);
      let bias;
      // Fit the seat calibration through real transfers. Only accept a fit from
      // the calibrated pairing; retain the nearest attainable count on a boundary.
      if (!S.laborSplit && raw.key === s.key && Math.abs(OFF[i]) > 0.00001) {
        const target = Math.min(1, Math.max(0, raw.share + OFF[i]));
        let error = Math.abs(raw.share - target), low = OFF[i] > 0 ? 0 : -12, high = OFF[i] > 0 ? 12 : 0;
        for (let n = 0; n < 16 && error > 0.00001; n++) {
          const mid = (low + high) / 2, candidateBias = { candidate: raw.hi, weight: Math.exp(mid) };
          const trial = count(...args, null, candidateBias);
          if (trial.key !== raw.key) {
            if (OFF[i] > 0) high = mid; else low = mid;
            continue;
          }
          const distance = Math.abs(trial.share - target);
          if (distance < error) { error = distance; bias = candidateBias; }
          if (trial.share < target) low = mid; else high = mid;
        }
      }
      const rounds = S.centralOnly ? null : [];
      const c = count(...args, rounds, bias);
      const winner = c.share > 0.5 ? c.hi : c.lo, runner = winner === c.hi ? c.lo : c.hi;
      const w = grp(s, c, winner, p), r = grp(s, c, runner, p);
      margin[i] = { w, r, m: Math.abs(c.share - 0.5) * 100 };
      if (rounds) seatCounts[i] = { rounds, winner, runner, groups: c.t.map((_, j) => grp(s, c, j, p)) };
      return S.called?.[i] ?? w;
    });
    if (S.centralOnly) { const cc = new Array(NG).fill(0); central.forEach(w => cc[w]++); return { central, cenCount: cc, base, margin }; }
    for (let t = 0; t < S.trials; t++) {
      const big = R.u() < S.bigP ? S.bigX : 1;
      const m = tf * big * S.errScale;
      const nat2 = R.n() * 0.018 * m;
      const bloc = R.n();
      const st2 = STATES.map(() => (Math.sqrt(0.4) * bloc + Math.sqrt(0.6) * R.n()) * 0.022 * m);
      const ty2 = TYPES.map(() => R.n() * 0.012 * m);
      const onN = R.n();
      const pe = S.pErr || {}, eO = pe.on != null ? pe.on : 1, eG = pe.grn != null ? pe.grn : 1, eI = pe.ind != null ? pe.ind : 1;
      const onS = STATES.map(() => (Math.sqrt(0.75) * onN + Math.sqrt(0.25) * R.n()) * 0.12 * m * eO);
      const onT = TYPES.map(() => R.n() * 0.12 * 0.5 * m * eO);
      const grn = R.n() * 0.08 * m * eG, ind = R.n() * 0.10 * m * eI;
      const fl = { coaON: S.coaON, dCoa: R.n() * 0.08 * S.flowScale, dLG: (D.lgShift || 0) + R.n() * 0.06 * S.flowScale };
      const minorWeights=S.minorChaos?D.groups.map((_,g)=>chaosGroups.includes(g)?Math.max(0.2,Math.min(4,Math.exp(R.n()*0.6*m))):1):null;
      const seats = new Array(NG).fill(0); const natT = [0, 0, 0, 0, 0]; const natG = new Array(NG).fill(0);
      for (let i = 0; i < N; i++) {
        const s = D.seats[i], p = base[i].slice();
        const sw = (nat2 + st2[s.si] + (s.ti >= 0 ? ty2[s.ti] : 0)) * 100;
        if(S.laborSplit){const c=S.laborSplit.c,share=S.laborSplit.seats[i];p[0]+=0.6*sw*(1-share);p[c]+=0.6*sw*share;}else p[0] += 0.6 * sw; p[1] -= 0.5 * sw * (p[1] / Math.max(1e-9, p[1] + p[2])); p[2] -= 0.5 * sw * (p[2] / Math.max(1e-9, p[1] + p[2]));
        const onRel = S.onBias + onS[s.si] + (s.ti >= 0 ? onT[s.ti] : 0);
        const dOn = p[4] * onRel; p[4] += dOn; p[1] -= 0.4 * dOn * (p[1] / Math.max(1e-9, p[1] + p[2])); p[2] -= 0.4 * dOn * (p[2] / Math.max(1e-9, p[1] + p[2])); if(S.laborSplit){const c=S.laborSplit.c,share=S.laborSplit.seats[i];p[0]-=0.35*dOn*(1-share);p[c]-=0.35*dOn*share;}else p[0] -= 0.35 * dOn; p[9] -= 0.25 * dOn * 0;
        p[3] *= 1 + grn; p[8] *= 1 + ind; if (lcOf(s) !== 8) p[lcOf(s)] *= 1 + ind;
        for (let j = 0; j < p.length; j++) { if(!S.laborSplit&&j===D.laborColumn)continue;p[j] = Math.max(0, p[j] * (1 + R.n() * 0.06 * m * lsd[i])); }
        if(minorWeights)redistribute(p,minorWeights);
        const c = count(p, s.lead, s.k, Dof(s), { ...fl, coaON: cl(fl.coaON + dON(s)) }, split[i], lcOf(s));
        const ps = p.reduce((a, b) => a + b, 0) || 1, wv = s.fv / fvT / ps;
        natT[0] += p[0] * wv; natT[1] += (p[1] + p[2]) * wv; natT[2] += p[3] * wv; natT[3] += p[4] * wv; for (let j = 5; j < p.length; j++) natT[4] += p[j] * wv;
        for (let j = 0; j < p.length; j++) natG[G[j]] += p[j] * wv;
        let sh = !S.laborSplit && c.key === s.key ? c.share + OFF[i] : c.share;
        sh += R.n() * 0.028 * m * lsd[i] * (c.key === 12 ? 1 : 0.6);
        const w = S.called && S.called[i] != null ? S.called[i] : grp(s, c, sh > 0.5 ? c.hi : c.lo, p);   // seats called on election night are fixed
        wins[i][w]++; seats[w]++;
      }
      tally.push(seats);
      const coa = seats[1] + (SPL ? seats[NATG] : 0);   // split: Liberals and Nationals counted together for a Coalition government
      if (seats[0] >= 76) { majA++; gov.la++; } else if (S.laborSplit&&seats[S.laborSplit.g]>=76) {majD++;gov.dr++;} else if (coa >= 76) { majC++; gov.ca++; }
      else if (seats[0] + seats[2] >= 76) gov.lg++; else if(S.laborSplit&&seats[0]+seats[S.laborSplit.g]>=76)gov.ld++;else if(S.laborSplit&&coa+seats[S.laborSplit.g]>=76)gov.cd++;else if (coa + seats[3] >= 76) gov.co++; else gov.xd++;
      if (seats[3] > (SPL ? Math.max(seats[1], seats[NATG]) : seats[1])) gov.onOpp++;
      if (S2) {
        const tot = senTrial(D, S, natG, R.n, m, null);
        senTot.push(tot.tot); tot.st.forEach((r, k) => { r.won.forEach((w, g) => senSt[k].mean[g] += w); senSt[k].last[r.last]++; if (r.runner >= 0) senSt[k].runner[r.runner]++; });
      }
    }
    const prob = wins.map(w => w.map(v => v / S.trials));
    const cenCount = new Array(NG).fill(0); central.forEach(w => cenCount[w]++);
    const likely = central.slice();
    const likeCount = new Array(NG).fill(0); likely.forEach(w => likeCount[w]++);
    const pct = (arr, q) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(q * a.length))]; };
    const dist = Array.from({ length: NG }, (_, j) => j).map(j => { const col = tally.map(r => r[j]); return { p5: pct(col, 0.05), med: pct(col, 0.5), p95: pct(col, 0.95), mean: col.reduce((a, b) => a + b, 0) / col.length, hist: col }; });
    let sen = null, senPass = null, senState = null, senCentral = null;
    if (S2) {
      sen = S2.groups.map((_, g) => { const col = senTot.map(r => r[g]); return { p5: pct(col, 0.05), med: pct(col, 0.5), p95: pct(col, 0.95), mean: col.reduce((a, b) => a + b, 0) / col.length }; });
      senState = senSt.map(r => ({ mean: r.mean.map(v => v / S.trials), last: r.last.map(v => v / S.trials), runner: r.runner.map(v => v / S.trials) }));
      // central Senate: House central national vote, no random error
      const natC = new Array(NG).fill(0); let W = 0; D.seats.forEach((s, i) => { const p = base[i], ps = p.reduce((a, b) => a + b, 0) || 1; W += s.fv; p.forEach((v, j) => natC[G[j]] += v / ps * s.fv); });
      senCentral = senTrial(D, S, natC.map(v => v / W), null, 0, true);
      const iA = 0, iC = 1, iG = 2, iO = 3; senPass = { lg: senTot.filter(r => r[iA] + r[iG] >= 39).length / senTot.length, co: senTot.filter(r => r[iC] + r[iO] >= 39).length / senTot.length };
    }
    Object.keys(gov).forEach(k => gov[k] /= S.trials);
    return { seatCounts, margin, prob, likely, likeCount, central, cenCount, dist, pA: majA / S.trials, pC: majC / S.trials, pD:majD/S.trials,pH: 1 - (majA + majC + majD) / S.trials, tf, base, sen, senPass, senState, senCentral, senTot, gov };
  }
  // ---- Senate: each state’s 2025 Senate vote moved by the House vote change for the matching party, plus Senate-only shifts
  function senShares(D, S, natG, st, rn, m) {
    const S2 = D.sen2, b = S2.base[st], NSg = b.length, out = new Array(NSg);
    const sd = S.senD || {};
    for (let g = 0; g < NSg; g++) {
      const h = S2.groups[g].h; let v = b[g];
      // CSA has no 2025 Senate ticket. Use its simulated national House support
      // as a judgement-based starting vote for a ticket in each jurisdiction.
      if (S2.groups[g].k === 'CSA' && h >= 0) v = Math.max(0, natG[h] || 0);
      if (h >= 0 && b[g] > 0) { const p25 = D.prim25[h]; const support=natG[h]+(S.laborSplit&&h===0?(natG[S.laborSplit.g]||0):0); let r = p25 > 0 ? support / p25 : 1; r = h < 4 ? Math.max(0.05, Math.min(8, r)) : Math.max(0.3, Math.min(3, Math.pow(r, 0.7))); v *= r; }
      if (sd[g]) { const nb = S2.nat[g]; v += sd[g] / 100 * (nb > 0 ? (b[g] / nb) : S2.groups[g].k === 'CSA' ? 1 : 0); }
      if (rn && v > 0) v *= Math.exp(rn() * 0.10 * m);
      out[g] = Math.max(0, v);
    }
    if(S.laborSplit){
      const right=S2.groups.findIndex(g=>g.k==='DLP'),left=S2.groups.findIndex(g=>g.k==='ALP');
      // State-specific faction support follows the same seats as the House, preserving the Labor vote.
      let total=0,weighted=0,all=0,allRight=0;
      D.seats.forEach((seat,i)=>{const v=seat.fv*seat.p[0];all+=v;allRight+=v*S.laborSplit.seats[i];if(seat.si===st){total+=v;weighted+=v*S.laborSplit.seats[i];}});
      if(right>=0&&left>=0){
        const base=all?allRight/all:0.5,state=total?weighted/total:0.5;
        const support=(natG[0]||0)+(natG[S.laborSplit.g]||0),share=support?(natG[S.laborSplit.g]||0)/support:base;
        const odds=share/Math.max(1e-9,1-share)/(base/Math.max(1e-9,1-base));
        const f=state*odds/Math.max(1e-9,1-state+state*odds);
        out[right]=out[left]*f;out[left]*=1-f;
      }
    }
    // Coalition split: the Nationals run their own Senate tickets (share of the 2025 joint Coalition vote, judgement by state)
    if (S.split) { const ic = S2.groups.findIndex(g => g.k === 'COA'), inn = S2.groups.findIndex(g => g.k === 'NAT');
      if (ic >= 0 && inn >= 0) { const f = [0.3, 0.25, 0.35, 0.15, 0.05, 0.05, 0, 0][st] || 0; out[inn] += out[ic] * f; out[ic] *= 1 - f; } }
    if (S.senBoost && S.senBoost[st]) S.senBoost[st].forEach(([g, v]) => { if (g >= 0 && g < NSg) out[g] += v * (rn ? Math.exp(rn() * 0.15 * m) : 1); });   // a new Senate ticket with no 2025 vote (e.g. a high-profile candidate)
    if (S.pocockCSA) {
      const pocock = S2.groups.findIndex(g => g.k === 'POC');
      const csa = S2.groups.findIndex(g => g.k === 'CSA');
      if (pocock >= 0 && csa >= 0) {
        out[csa] += out[pocock];
        out[pocock] = 0;
      }
    }
    const z = out.reduce((a, c) => a + c, 0) || 1; return out.map(v => v / z);
  }
  function senTrial(D, S, natG, rn, m, central) {
    const S2 = D.sen2, dd = !!S.dd, tot = dd ? new Array(S2.groups.length).fill(0) : S2.cont.slice(), st = [];
    for (let k = 0; k < S2.states.length; k++) {
      const n = dd ? (k < 6 ? 12 : 2) : S2.seats[k];
      const tr = central ? [] : null, r = senCount(senShares(D, S, natG, k, rn, m), n, S2, tr); if (tr) r.trace = tr;
      r.won.forEach((w, g) => tot[g] += w); st.push(r);
    }
    return { tot, st };
  }
  // party-level count: Droop quota, surpluses stay with the party ticket, lowest excluded and transferred by flows (with exhaustion)
  function senCount(share, n, S2, tr) {
    const G2 = share.length, v = share.slice(), won = new Array(G2).fill(0), alive = v.map(x => x > 0), q = 1 / (n + 1), F = S2.flows;
    let left = n, last = -1, runner = -1, guard = 0;
    if (tr) tr.push({ t: 'start', v: v.slice(), q });
    while (left > 0 && guard++ < 80) {
      let any = false;
      for (let g = 0; g < G2; g++) while (alive[g] && v[g] >= q && left > 0) { if (tr) tr.push({ t: 'el', g, v: v[g], n: won[g] + 1 }); won[g]++; v[g] -= q; left--; last = g; any = true; }
      if (left === 0) break;
      const cand = []; for (let g = 0; g < G2; g++) if (alive[g]) cand.push(g);
      if (cand.length <= left) { cand.sort((a, b) => v[b] - v[a]); for (let i = 0; left > 0 && cand.length; i++) { const g = cand[i % cand.length]; if (tr) tr.push({ t: 'fill', g, v: v[g], n: won[g] + 1 }); won[g]++; left--; last = g; } break; }
      if (cand.length === left + 1 && !any) { cand.sort((a, b) => v[b] - v[a]); for (let i = 0; i < left; i++) { if (tr) tr.push({ t: 'fill', g: cand[i], v: v[cand[i]], n: won[cand[i]] + 1 }); won[cand[i]]++; last = cand[i]; } runner = cand[left]; if (tr) tr.push({ t: 'runner', g: runner, v: v[runner] }); left = 0; break; }
      if (any) continue;
      let e = -1, lo = Infinity; for (const g of cand) if (v[g] < lo) { lo = v[g]; e = g; }
      alive[e] = false; const pile = v[e] * (1 - S2.groups[e].ex), raw = v[e]; v[e] = 0;
      let den = 0; for (let g = 0; g < G2; g++) if (alive[g]) den += F[e][g];
      const b4 = tr ? v.slice() : null;
      if (den > 0) for (let g = 0; g < G2; g++) if (alive[g]) v[g] += pile * F[e][g] / den;
      if (tr) tr.push({ t: 'ex', e, raw, pile, gain: v.map((x, g) => alive[g] ? x - b4[g] : 0) });
    }
    return { won, last, runner };
  }
  function senateCount(share, n, F) {
    const v = share.slice(); const won = new Array(10).fill(0); const alive = v.map((x, i) => x > 0);
    let left = n; const q = 1 / (n + 1); let guard = 0;
    while (left > 0 && guard++ < 40) {
      let any = false;
      for (let g = 0; g < 8; g++) while (alive[g] && v[g] >= q && left > 0) { won[g]++; v[g] -= q; left--; any = true; }
      if (left === 0) break;
      const cand = []; for (let g = 0; g < 8; g++) if (alive[g]) cand.push(g);
      if (cand.length <= left) { cand.sort((a, b) => v[b] - v[a]); let i = 0; while (left > 0 && cand.length) { won[cand[i % cand.length]]++; left--; i++; } break; }
      if (any) continue;
      // exclude: unwinnable groups first, then the lowest
      let e = -1;
      for (let g = 8; g < 10; g++) if (alive[g]) { e = g; break; }
      if (e < 0) { let lo = Infinity; for (const g of cand) if (v[g] < lo) { lo = v[g]; e = g; } }
      alive[e] = false; const pile = v[e]; v[e] = 0;
      const row = F[e]; let den = 0; for (let g = 0; g < 8; g++) if (alive[g]) den += row[g];
      const keep = 1 - row[8];
      if (den > 0) for (let g = 0; g < 8; g++) if (alive[g]) v[g] += pile * keep * row[g] / den;
    }
    return won;
  }
  // the order each group's 2025 preferences actually ran in (strongest flow first), used as the starting how-to-vote card
  function htvDefault(D) {
    const fl = { coaON: D.coaON, dCoa: 0, dLG: D.lgShift || 0 }, mi = D.minorIn || MINOR_IN, out = {};
    for (let e = 0; e < 6; e++) {
      const wt = j => { if (e === 5) { let a = 0; D.MMR.forEach(r => a += r[j] || 0); return j < 5 ? a : 0; } if (j === 5) return mi[e]; let a = 0; D.RegF.forEach((_, k) => a += flow(e, j, k, D, fl)); return a / D.RegF.length; };
      out[e] = [0, 1, 2, 3, 4, 5].filter(j => j !== e).sort((a, b) => wt(b) - wt(a));
    }
    return out;
  }
  const API = { htvDefault, laborPairShare, senShares, senCount, demoF, adjustFlows, seatShift, senateCount, demo, count, simulate, prepare, calibrate, shiftSeat, STATES, TYPES };
  if (typeof module !== 'undefined') module.exports = API; else root.ENGINE = API;
})(this);
