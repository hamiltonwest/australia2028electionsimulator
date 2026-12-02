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
  const age = Math.floor((Date.now() - data.polls[0].ts * 1000) / 86400000);
  $('poll-summary').textContent = 'Fieldwork through ' + data.cutoff + ' (' + age + ' days ago). Last successful source check ' + data.checked + '.';
  $('poll-average').textContent = parties.map((p, i) => p + ' ' + data.average[i].toFixed(1) + '%').join(' · ');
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
  const history = data.history;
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
          const app = await comparisonModel();
          const compare = entry => app.withS({...app.BASE, pollBaseline: entry}, () => {
            const settings = {...app.settings(), trials: 1000, seed: 2028};
            return model.contentWindow.ENGINE.simulate(app.D, settings).dist.map(x => x.mean);
          });
          const a = compare(before), b = compare(item);
          paragraph(comparison, 'Same current model, default settings and seed, 1,000 counts per baseline. ' +
            app.P.map((party,j) => Math.abs(b[j]-a[j]) >= 0.05 ? party.n + ' ' + a[j].toFixed(1) + ' → ' + b[j].toFixed(1) : '').filter(Boolean).join(' · '));
        } catch { button.textContent = 'Comparison unavailable. Retry'; button.disabled = false; }
      };
    }
  }
  let model;
  async function comparisonModel() {
    if (!model) {
      model = document.createElement('iframe');
      model.hidden = true;
      model.src = 'index.html';
      document.body.append(model);
    }
    for (let i = 0; i < 150; i++) {
      if (model.contentWindow.APP?.getR()) return model.contentWindow.APP;
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error('Model timed out');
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
