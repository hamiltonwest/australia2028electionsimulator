// How each type of vote leans, from the AEC's 2025 first preferences by vote type (assets/js/votetype-2025.js, built by scripts/build-votetype.py).
// Ordinary votes are counted on the night. Postal, absent, provisional and out-of-division pre-poll declaration votes arrive over the following days
// and lean differently: postal votes lean to the Coalition, absent and provisional votes to the Greens and Labor.
(function (root) {
  const LEAN_GROUP = { ALP: 'ALP', COA: 'COA', NAT: 'COA', GRN: 'GRN', ON: 'ON', IND: 'IND' };
  const groupOf = ab => LEAN_GROUP[ab] || 'OTH';
  const partyGroup = ab => ({ ALP: 'ALP', LP: 'COA', LNP: 'COA', NP: 'COA', CLP: 'COA', GRN: 'GRN', GVIC: 'GRN', ON: 'ON', IND: 'IND', XEN: 'IND', KAP: 'IND' })[ab] || 'OTH';
  const sum = a => a.reduce((x, y) => x + y, 0);
  const seatOf = (VT, name) => VT && VT.seats && VT.seats[name === "O'Donoghue" ? 'Grey' : name];
  // share of the seat's formal votes cast in each vote type [ordinary, absent, provisional, pre-poll, postal]
  function mix(VT, name) {
    const d = seatOf(VT, name); if (!d) return null;
    const t = [0, 0, 0, 0, 0]; d.c.forEach(c => { for (let i = 0; i < 5; i++) t[i] += c[2 + i]; });
    const n = sum(t); return t.map(v => v / n);
  }
  // how far the late votes move the margin between two party groups, in first-preference points (positive when they favour the first group).
  // The ordinary-vote margin is the final margin minus this.
  function late(VT, name, gw, gr) {
    const m = mix(VT, name); if (!m || gw === gr) return 0;
    const L = VT.lean, a = L[gw] || L.OTH, b = L[gr] || L.OTH; let s = 0;
    for (let i = 1; i < 5; i++) s += m[i] * (a[i] - b[i]);
    return s;
  }
  // the candidate with the most first preferences on ordinary votes alone, and overall
  function leaders(VT, name) {
    const d = seatOf(VT, name); if (!d) return null;
    const top = f => d.c.reduce((b, c) => (f(c) > f(b) ? c : b));
    return { ord: top(c => c[2]), all: top(c => sum(c.slice(2))) };
  }
  const api = { groupOf, partyGroup, mix, late, leaders, seatOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.COUNTNIGHT = api;
})(typeof window !== 'undefined' ? window : globalThis);
