(() => {
  const data = window.NATIONAL_POLLS;
  const parties = ['Labor', 'Coalition', 'Greens', 'One Nation', 'Others'];
  const $ = id => document.getElementById(id);
  function paragraph(parent, text) {
    const element = document.createElement('p');
    element.textContent = text;
    parent.append(element);
  }
  function table(parent, columns) {
    const wrap = document.createElement('div');
    wrap.style.overflowX = 'auto';
    const element = document.createElement('table');
    element.className = 'dtable';
    const header = element.createTHead().insertRow();
    for (const column of columns) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = column;
      header.append(th);
    }
    wrap.append(element);
    parent.append(wrap);
    return element.createTBody();
  }
  function row(body, values) {
    const line = body.insertRow();
    for (const value of values) line.insertCell().append(value ?? '–');
  }
  function source(poll) {
    const link = document.createElement('a');
    link.href = poll.source;
    link.textContent = poll.p;
    return link;
  }
  const dateLabel = iso => new Intl.DateTimeFormat('en-AU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(iso + 'T00:00:00Z'));
  function showFreshness(checked) {
    $('poll-summary').textContent = 'Source checked ' + dateLabel(checked) + ' · Latest fieldwork ended ' +
      data.cutoff + ' · ' + data.firms.length + ' firms in the average';
  }
  showFreshness(data.checked);
  // The small status file can advance between Pages deployments.
  fetch('https://raw.githubusercontent.com/hamiltonwest/australia2028electionsimulator/main/assets/js/poll-check.json')
    .then(response => response.ok ? response.json() : null)
    .then(status => {
      if (status?.baselineDate === data.checked && /^\d{4}-\d{2}-\d{2}$/.test(status.checked) &&
          status.checked > data.checked) showFreshness(status.checked);
    }).catch(() => {});
  const history = data.history;
  let movement = history.length - 1;
  while (movement > 0 && history[movement].average.every((v,i) =>
    v.toFixed(2) === history[movement-1].average[i].toFixed(2))) movement--;
  const previous = movement > 0 ? history[movement-1] : null;
  parties.forEach((name,i) => {
    const cell = document.createElement('div'), label = document.createElement('dt'), share = document.createElement('dd');
    label.textContent = name;
    share.textContent = data.average[i].toFixed(1) + '%';
    cell.append(label, share);
    if (previous) {
      const delta = +(history[movement].average[i] - previous.average[i]).toFixed(2);
      const change = document.createElement('dd');
      change.className = 'poll-delta';
      change.textContent = (delta > 0 ? '+' : '') + delta.toFixed(2) + ' pp';
      cell.append(change);
    }
    $('poll-average').append(cell);
  });
  if (previous) {
    const heading = document.createElement('h3');
    heading.className = 'art';
    heading.textContent = 'Latest Movement · ' + dateLabel(history[movement].date);
    $('poll-movement').append(heading);
    paragraph($('poll-movement'), history[movement].changes.join(' · '));
  }
  if (location.hash === '#polls') $('polls').open = true;
  const body = table($('contributors'), ['Fieldwork', 'Firm / source', 'Sample', 'Weight', 'ALP', 'L/NP', 'Lib', 'Nat', 'Grn', 'ON', 'Others']);
  data.firms.forEach((firm, i) => {
    const poll = data.polls.find(p => p.p === firm);
    const [alp, lib, nat, green, on, other] = poll.v;
    row(body, [poll.fieldwork, source(poll), poll.n, (100 * data.weights[i]).toFixed(1) + '%', alp, lib + (nat || 0), nat === null ? null : lib, nat, green, on, other]);
  });
  const method = $('poll-method');
  paragraph(method, 'Each firm contributes its latest national poll from the past 90 days. Weight halves every ' + (data.half || 28) + ' days from the end of fieldwork' + ((data.half || 28) < 28 ? ' (shortened for the final weeks of the campaign, when late swings are most likely)' : '') + '. Each primary vote total is scaled to 100%. Others follows each pollster’s grouping. The model applies its change proportionally to the existing minor-party and independent vote in each seat.');
  paragraph(method, 'Average absolute error in percentage points when predicting the next published primary vote across ' + data.cases + ' historical polls, using only earlier fieldwork dates. ' + Object.entries(data.benchmark).map(([k,v]) => (k === '0' ? 'Previous equal weighting' : k + '-day half-life') + ' ' + v.toFixed(3)).join(' · '));
  paragraph(method, 'Leaving out each firm in turn gives these ranges. They measure sensitivity to poll selection.');
  const sensitivity = table(method, ['Party', 'Lowest average', 'Highest average']);
  parties.forEach((name,i) => {
    const vals = data.sensitivity.map(v => v[i]);
    row(sensitivity, [name, Math.min(...vals).toFixed(2) + '%', Math.max(...vals).toFixed(2) + '%']);
  });
  const archive = $('poll-history');
  for (let i = history.length - 1; i >= 0; i--) {
    const item = history[i], before = history[i-1];
    paragraph(archive, item.date + ' · ' + item.changes.join(' · '));
    paragraph(archive, parties.map((name,j) => {
      const change = before ? item.average[j] - before.average[j] : 0;
      return name + ' ' + item.average[j].toFixed(2) + '%' + (before ? ' (' + (change >= 0 ? '+' : '') + change.toFixed(2) + ' pp)' : '');
    }).join(' · '));
    if (before) {
      const button = document.createElement('button');
      button.textContent = 'Compare expected House seats';
      const comparison = document.createElement('div');
      archive.append(button, comparison);
      button.onclick = async () => {
        button.disabled = true;
        try {
          const m = await comparisonModel();
          const a = m.compare(before), b = m.compare(item);
          paragraph(comparison, 'Same current model, default settings and seed, 1,000 counts per baseline. ' +
            m.P.map((party,j) => Math.abs(b[j]-a[j]) >= 0.05 ? party.n + ' ' + a[j].toFixed(1) + ' → ' + b[j].toFixed(1) : '').filter(Boolean).join(' · '));
        } catch { button.textContent = 'Comparison unavailable. Retry'; button.disabled = false; }
      };
    }
  }
  let modelPromise;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.append(s);
    });
  }
  async function comparisonModel() {
    if (!modelPromise) {
      modelPromise = (async () => {
        if (!window.DATA) await loadScript('assets/js/sim-data.js');
        if (!window.FLOWS2025) await loadScript('assets/js/flows-2025.js');
        if (!window.ENGINE) await loadScript('assets/js/engine.js');
        const DATA = window.DATA, ENGINE = window.ENGINE;
        if (!DATA || !ENGINE) throw new Error('Model unavailable');
        const D = ENGINE.prepare(DATA);
        if (window.FLOWS2025) D.seats.forEach(s => { const f = window.FLOWS2025[s.n === "O'Donoghue" ? 'Grey' : s.n]; if (f && f.lf) s.lf = f.lf; });
        ENGINE.calibrate(D);
        const P = DATA.groups;
        const onIdx = P.findIndex(g => g.ab === 'ON');
        const held = { 'New England': onIdx, 'Farrer': onIdx };
        const seatAdj = [];
        const capIx = DATA.seats.findIndex(x => x.n === 'Capricornia');
        if (capIx >= 0) seatAdj.push({ i: capIx, g: 1, amt: 8 }, { i: capIx, g: 1, amt: 3 });
        ['Capricornia', 'New England'].forEach(nm => {
          const i = D.seats.findIndex(s => s.n === nm);
          if (i >= 0) seatAdj.push({ i, g: held[nm] != null && held[nm] >= 0 ? held[nm] : D.seats[i].g, amt: -2.5 });
        });
        const pf = {
          onCoa: +(D.MC[3][1] / (D.MC[3][0] + D.MC[3][1])).toFixed(2),
          grnAlp: +(D.MC[2][0] / (D.MC[2][0] + D.MC[2][1] + D.MC[2][3])).toFixed(2),
          indAlp: +(D.MC[4][0] / (D.MC[4][0] + D.MC[4][1])).toFixed(2),
          lg: 0, minorOn: 1, htv: {}
        };
        const compare = entry => {
          const d = { g: new Array(P.length).fill(0), oth: 0 };
          entry.average.forEach((share, i) => {
            const v = share - D.nat5[i] * 100;
            if (i < 4) d.g[i] += v; else d.oth += v;
          });
          return ENGINE.simulate(D, {
            d, coaON: Math.min(0.95, Math.max(0.05, D.coaON)),
            errScale: 1, localSd: 1, afpK: 0.6, senGamma: 1, flowScale: 1,
            bigP: 0.1, bigX: 2, days: DATA.days, trials: 1000, seed: 2028,
            onBias: 0, mrpW: +DATA.mix.toFixed(2), regFlows: true, split: false,
            demo: [], pf, seatAdj, senD: {}, dd: false, called: {},
            libD: 0, natD: 0, senBoost: {}, seeds: [], lcOv: null, dfac: []
          }).dist.map(x => x.mean);
        };
        return { P, compare };
      })();
    }
    return modelPromise;
  }
  paragraph($('poll-tpp'), 'Published national two-party figures use pollster preference assumptions. In electorates with a different final pair, use the Sandbox seat’s two-candidate-preferred result.');
  const tpp = table($('poll-tpp'), ['Fieldwork','Firm / source','Labor','Coalition','Preference method']);
  for (const p of data.polls) {
    const [alp, lib, nat, grn, on, other] = p.v;
    row($('national-poll-rows'), [p.fieldwork, source(p), p.n, alp, lib + (nat || 0), grn, on, other]);
    if (p.tpp) row(tpp, [p.fieldwork, source(p), ...p.tpp, p.method]);
  }
  for (const r of data.rejected) paragraph($('poll-rejections'), r.join(' · '));
})();
