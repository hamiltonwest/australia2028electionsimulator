// Campaign mode screens: leader select, the campaign desk (HUD, cards, decisions, figures), election night, the verdict front page, honours.
(() => {
  const C = window.CAMPAIGN_DATA, E = window.CAMPAIGN, A = window.CAMPAIGN_ACH, APP = window.APP, EC = window.CAMPAIGN_ECON;
  if (!C || !E || !A || !APP) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const PN = p => ({ ALP: 'Labor', LNP: 'Coalition', ONP: 'One Nation', GRN: 'Greens', IND: 'Independents', KAP: 'Katter’s Australian Party', DEM: 'Australian Democrats', OTH: 'Others' })[p];
  const PS = p => ({ ALP: 'Labor', LNP: 'Coal.', ONP: 'ON', GRN: 'Greens', IND: 'Ind.', KAP: 'KAP', DEM: 'Dem.', OTH: 'Oth.' })[p];
  const PNL = p => `<span class="lf">${PN(p)}</span><span class="ls" aria-hidden="true">${PS(p)}</span>`;
  const PC = p => ({ ALP: 'var(--alp)', LNP: 'var(--coa)', ONP: 'var(--on)', GRN: 'var(--grn)', IND: 'var(--ind)', KAP: 'var(--kap)', DEM: 'var(--dem)', OTH: 'var(--oth)' })[p];
  const cardPC = L => (L && L.sb === 'Nationals') ? 'var(--nat)' : PC(L && L.party);
  const sgn = (v, d) => { const k = d == null ? (Math.abs(v) < 10 && v % 1 ? 1 : 0) : d, r = +(+v).toFixed(k); return (r > 0 ? '+' : r < 0 ? '−' : '±') + Math.abs(r).toFixed(k); };
  const surname = n => n.split(' ').slice(-1)[0];
  const TIERSYM = { 2: '++', 1: '+', 0: '•', '-1': '−', '-2': '−−', 3: '+++', '-3': '−−−' };
  const LET = 'ABCDEF';
  // tier marks for the trading cards: stacked chevrons, up in green for help and down in red for harm, a dot when neutral
  const TMW = t => t >= 2 ? 'Strong boost' : t > 0 ? 'Boost' : t <= -2 ? 'Strong drag' : t < 0 ? 'Drag' : 'Neutral';
  const TM = t => { const n = Math.min(3, Math.abs(t)), up = t > 0; if (!n) return `<span class="tmk z" role="img" aria-label="Neutral"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="2"/></svg></span>`;
    const h = 12, step = 3.4, top = (h - (4 + step * (n - 1))) / 2; let d = ''; for (let k = 0; k < n; k++) { const y = top + k * step; d += up ? `M2.5 ${(y + 4).toFixed(1)}L6 ${y.toFixed(1)}L9.5 ${(y + 4).toFixed(1)}` : `M2.5 ${y.toFixed(1)}L6 ${(y + 4).toFixed(1)}L9.5 ${y.toFixed(1)}`; }
    return `<span class="tmk ${up ? 'up' : 'dn'} n${n}" role="img" aria-label="${TMW(t)}"><svg viewBox="0 0 12 12"><path d="${d}"/></svg></span>`; };
  // stat medallions (Political Power, caucus unity, momentum, caucus votes): a coloured disc with a cream glyph
  const SXG = {
    pp: '<path d="M12 6.2l1.55 3.15 3.45.5-2.5 2.45.6 3.45L12 14.1l-3.1 1.65.6-3.45L7 9.85l3.45-.5z" fill="currentColor"/><path d="M5.2 9.5c-.6 3.6 1.2 6.9 4.3 8.3M18.8 9.5c.6 3.6-1.2 6.9-4.3 8.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M5.4 12.2l-1.3-.6M6.3 14.8l-1.2.2M8 16.9l-.8.9M18.6 12.2l1.3-.6M17.7 14.8l1.2.2M16 16.9l.8.9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    unity: '<circle cx="12" cy="8.2" r="2.3" fill="currentColor"/><circle cx="6.6" cy="10" r="1.9" fill="currentColor"/><circle cx="17.4" cy="10" r="1.9" fill="currentColor"/><path d="M8.2 17.5c0-2.6 1.7-4.6 3.8-4.6s3.8 2 3.8 4.6zM3.6 17.5c0-2.2 1.3-3.8 3-3.8.6 0 1.1.2 1.6.5-.8.9-1.3 2-1.4 3.3zM20.4 17.5c0-2.2-1.3-3.8-3-3.8-.6 0-1.1.2-1.6.5.8.9 1.3 2 1.4 3.3z" fill="currentColor"/>',
    mom: '<path d="M6 7l5 5-5 5M12 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    votes: '<path d="M8.5 4.8h7v7.4h-7z" fill="currentColor"/><path d="M10 8.6l1.4 1.3 2.6-2.8" fill="none" stroke="var(--sxd)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 12.2h14.4v7H4.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.2 12.2h7.6" stroke="var(--sxd)" stroke-width="2"/>'
  };
  Object.assign(SXG, {
    poll: '<path d="M5.5 18.5h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M6.6 17.6v-4.4h2.6v4.4zM10.7 17.6V8.4h2.6v9.2zM14.8 17.6v-6.6h2.6v6.6z" fill="currentColor"/>',
    sta: '<path d="M13.4 3.8L6.6 13h4.6l-1 7.2 7.2-9.6h-4.7z" fill="currentColor"/>',
    base: '<path d="M12 4.6l7.4 6.2h-2.2v7.8h-3.6v-4.8h-3.2v4.8H6.8v-7.8H4.6z" fill="currentColor"/>',
    tgt: '<circle cx="12" cy="12" r="6.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    prom: '<path d="M15.2 8.6c-.6-1.1-1.8-1.7-3.2-1.7-1.9 0-3.2 1-3.2 2.4 0 3.2 6.6 1.7 6.6 5 0 1.5-1.4 2.6-3.4 2.6-1.5 0-2.8-.7-3.4-1.9M12 4.8v2.1M12 17v2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    tour: '<path d="M12 19.6s-5.4-5.3-5.4-9.3a5.4 5.4 0 0 1 10.8 0c0 4-5.4 9.3-5.4 9.3z" fill="currentColor"/><circle cx="12" cy="10.2" r="1.9" fill="var(--sxd)"/>',
    pos: '<path d="M7.2 19.4V4.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M7.9 5.2h9.6l-2.2 3.4 2.2 3.4H7.9z" fill="currentColor"/>',
    pact: '<path d="M10.2 13.8a3 3 0 0 1 0-4.2l2-2a3 3 0 0 1 4.2 4.2l-1 1M13.8 10.2a3 3 0 0 1 0 4.2l-2 2a3 3 0 0 1-4.2-4.2l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
  });
  const SXN = { pp: 'Political Power', unity: 'Caucus unity', mom: 'Momentum', votes: 'Caucus votes' };
  const SX = (k, cls) => `<span class="sx sx-${k}${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 24 24">${SXG[k]}</svg></span>`;
  // put the medallion in front of each stat named in a piece of (already escaped) text
  const KW = /\b(Political Power|PP|caucus unity|Caucus unity|unity|Unity|momentum|Momentum|caucus votes|Caucus votes)\b/g;
  const kw = h => String(h).replace(KW, m => { const l = m.toLowerCase(); const k = (l === 'political power' || l === 'pp') ? 'pp' : l.includes('unity') ? 'unity' : l.includes('votes') ? 'votes' : 'mom'; return `<span class="sxw">${SX(k, 'in')}${m}</span>`; });
  let st = null, view = 'select', fb = null, open = false, lastFocus = null, achOpen = null, tourSel = [], tourHard = false, shareURL = null, counting = null, negOff = {}, negBack = null, negAsk = 1, doorT = null, codeMsg = '', achF = 'all', achL = '', ldrQ = '', ldrF = 'all', cmpPins = [];
  const PREFKEY = 'es2028_campaign_prefs_v1';
  const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  const PDEF = { sound: 1, diff: 'std', mode: 'run', scen: 'std', motion: RM ? 0 : 1, timers: 1, compact: window.innerWidth < 600 ? 1 : 0, party: 'ALP', favs: [] };
  const prefs = (() => { try { return Object.assign({}, PDEF, JSON.parse(localStorage.getItem(PREFKEY) || '{}')); } catch (e) { return { ...PDEF }; } })();
  if (!Array.isArray(prefs.favs)) prefs.favs = [];
  const savePrefs = () => { try { localStorage.setItem(PREFKEY, JSON.stringify(prefs)); } catch (e) {} };
  const isFav = id => Array.isArray(prefs.favs) && prefs.favs.includes(id);
  const isPinned = id => cmpPins.includes(id);
  function syncQuickUI() {
    inn.querySelectorAll('[data-fav]').forEach(btn => {
      const on = isFav(btn.dataset.fav);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on);
    });
    inn.querySelectorAll('[data-pin]').forEach(btn => {
      const on = isPinned(btn.dataset.pin);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on);
    });
    const fs = $('favstrip');
    if (fs) fs.outerHTML = favStrip();
    const tr = $('cmppintray');
    if (tr) tr.outerHTML = cmpTray();
  }
  function toggleFav(id) {
    if (!id) return;
    const L = leaderById(id);
    if (isFav(id)) {
      prefs.favs = prefs.favs.filter(x => x !== id);
    } else {
      if (prefs.favs.length >= 6) {
        notice('Favourites', 'You can pin up to 6 favourite leaders. Remove one first.');
        return;
      }
      prefs.favs = prefs.favs.concat(id);
    }
    savePrefs();
    sfx('tick');
    syncQuickUI();
    if (L) notice('Favourites', isFav(id) ? `${L.name} added to your quick-play deck` : `${L.name} removed from favourites`);
  }
  function togglePin(id) {
    if (!id) return;
    if (isPinned(id)) {
      cmpPins = cmpPins.filter(x => x !== id);
    } else {
      if (cmpPins.length >= 2) cmpPins = [cmpPins[1], id];
      else cmpPins = cmpPins.concat(id);
    }
    sfx('tick');
    syncQuickUI();
  }
  // a soft paper flip (filtered noise) and a short buzz, on by default; both can be switched off in the toolbar
  let AC = null;
  // short synthesised cues: a click, a tick, a gavel, a page turn, a chime and a bell
  function tone(f, dur, type, gain, at) { const t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02); return o; }
  // a light tap on phones that support it; off with the Motion setting
  function buzz(p) { if (!prefs.motion) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  window.__cmpBuzz = buzz;
  function sfx(kind) {
    if (!prefs.sound) return;
    if (['tick', 'gavel', 'page', 'chime', 'bell'].includes(kind)) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (kind === 'tick') tone(1900, 0.04, 'square', 0.05);
      else if (kind === 'gavel') { tone(140, 0.18, 'triangle', 0.35); tone(110, 0.2, 'triangle', 0.3, 0.16); }
      else if (kind === 'chime') { tone(880, 0.5, 'sine', 0.1); tone(1320, 0.6, 'sine', 0.08, 0.09); }
      else if (kind === 'bell') { [0, 0.5].forEach(a => { tone(660, 1.1, 'sine', 0.12, a); tone(1320, 0.7, 'sine', 0.04, a); }); }
      else if (kind === 'page') { const t = AC.currentTime, len = 0.32, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * x) * 0.5; }
        const src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; fl.type = 'highpass'; fl.frequency.setValueAtTime(1200, t); fl.frequency.linearRampToValueAtTime(4000, t + len); g.gain.value = 0.12; src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t); }
    } catch (e) {} return; }
    try { if (navigator.vibrate) navigator.vibrate(kind === 'good' ? [8, 40, 8] : kind === 'bad' ? 24 : 8); } catch (e) {}
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, len = 0.16, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, 2) * (0.6 + 0.4 * Math.sin(x * 40)); }
      const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; f.type = 'bandpass'; f.frequency.value = kind === 'bad' ? 900 : kind === 'good' ? 2600 : 1800; f.Q.value = 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + len); } catch (e) {}
  }

  // ---- shell
  const root = document.createElement('div'); root.id = 'cmp'; root.className = 'cmp'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'cmp-title');
  root.innerHTML = '<div class="cmp-in" id="cmpin"></div><div class="cmp-toasts" id="cmptoasts" aria-live="polite"></div>';
  document.body.appendChild(root);
  const bar = document.createElement('div'); bar.className = 'cmp-lockbar'; bar.id = 'cmpbar'; bar.hidden = true; document.body.appendChild(bar);
  const inn = $('cmpin');
  // the site’s top bar, the same as on every other page
  if (window.SiteBar) SiteBar.mount(root);
  if (window.SiteBar) { const f = document.createElement('div'); f.className = 'cmp-foot'; root.insertBefore(f, $('cmptoasts')); SiteBar.mountFoot(f); }

  function show() { if (!open) { lastFocus = document.activeElement; open = true; } root.hidden = false; document.body.classList.add('cmp-open'); if (window.SiteBar) SiteBar.mark(); render(); focusTitle(); }
  function hide() { disconnectVGrid(); if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.disconnectBinderGrid) window.CAMPAIGN_COLL.disconnectBinderGrid(); giveBack(); stopCount(); open = false; root.hidden = true; document.body.classList.remove('cmp-open'); if (document.getElementById('front')?.hidden) APP.openSandbox(); if (window.SiteBar) SiteBar.mark(); lockbar(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function lockbar() {
    const on = !!st && (st.phase === 'ENDED' || st.phase === 'ELECTION' || st.phase === 'HUNG');
    document.body.classList.toggle('cmp-lock', on); bar.hidden = !on || open;
    if (on && !open) { const L = E.ldrOf(st);
      bar.innerHTML = `<span class="lb-flag">Campaign result</span><span class="lb-txt"><b>${esc(L.name)}</b>${st.tier ? ' · ' + esc(st.tier.n) : st.phase === 'HUNG' ? ' · hung parliament, deals to do' : ''}. The sandbox is locked to your campaign.</span><button type="button" data-a="verdict">${st.phase === 'HUNG' ? 'Back to the deals' : 'Back to the verdict'}</button><button type="button" class="ghost" data-a="sandbox">Explore it in the sandbox</button><button type="button" class="ghost" data-a="exit">Exit campaign</button>`; }
  }
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'verdict') { view = viewFor(); show(); } else if (b.dataset.a === 'sandbox') toSandbox(); else exitRun(); });
  // take the finished campaign into the sandbox: the run ends, the lock lifts, and the sandbox opens on the campaign’s settings
  function toSandbox() { if (window.APP) { APP.govOv = null; APP.negOv = null; APP.nameSaltV = null; APP.cmpParty = null; } E.release(st); st = null; fb = null; achOpen = null; view = 'select'; document.body.classList.remove('cmp-lock'); bar.hidden = true; if (open) hide();
    APP.sync(); const sb = document.getElementById('sandbox'), tab = document.getElementById('sbxtab'); if (sb && tab && sb.dataset.open !== '1') tab.click();
    setTimeout(() => { const h = document.getElementById('h-sand'); if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } if (sb) sb.scrollIntoView({ block: 'start', behavior: prefs.motion ? 'smooth' : 'auto' }); }, 300); }
  // keyboard play: A–F or 1–6 picks an option, Enter or N moves on from a clipping; Tab stays inside the campaign while it is open
  // the policy deck: left and right arrows move a card at a time
  document.addEventListener('keydown', e => { const d = e.target && e.target.classList && e.target.classList.contains('tk-deck') ? e.target : null; if (!d || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault(); const c = d.querySelector('.tk-pol'), w = c ? c.getBoundingClientRect().width + 10 : d.clientWidth; d.scrollBy({ left: e.key === 'ArrowRight' ? w : -w, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  document.addEventListener('keydown', e => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Tab') { const f = [...root.querySelectorAll('button:not([disabled]),[href],summary,[tabindex="0"]')].filter(x => x.offsetParent !== null); if (!f.length) return;
      const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || !root.contains(document.activeElement))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } return; }
    if (view !== 'game' || !st || e.target.matches?.('select,input,textarea')) return;
    const t = document.activeElement, onCtl = t && t.matches && t.matches('button,summary,a');
    if (!fb) { const k = e.key.toUpperCase(), n = /^[1-6]$/.test(k) ? +k - 1 : LET.indexOf(k); if (n >= 0 && k.length === 1) { const b = inn.querySelectorAll('.cmp-opt')[n]; if (b && !b.disabled) { e.preventDefault(); b.click(); } } }
    else if ((e.key === 'Enter' && !onCtl) || e.key === 'n' || e.key === 'N') { const b = inn.querySelector('[data-a="next"]'); if (b) { e.preventDefault(); b.click(); } } });
  const refocus = a => { const b = inn.querySelector(`[data-a="${a}"]`); if (b) b.focus(); };
  const keepFocus = (attr, v) => { const b = inn.querySelector(`[data-${attr}="${v}"]`); if (b) b.focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.querySelector('.pk-ov')) { e.preventDefault(); closePack(); return; } if (e.key === 'Escape' && view === 'store' && open) { e.preventDefault(); view = storeReturn; render(); focusTitle(); return; } if (e.key === 'Escape' && coach) { e.preventDefault(); coachEnd(true); return; } if (e.key === 'Escape' && open && decOpen && inn.querySelector('.dec-drawer.open')) { e.preventDefault(); setDecs(false); return; } if (e.key === 'Escape' && open) { e.preventDefault(); if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.state.bOpen) { window.CAMPAIGN_COLL.state.bOpen = null; const y = root.scrollTop; render(); root.scrollTop = y; } else if (achOpen) { achOpen = null; render(); } else if (view === 'ach' || view === 'binder' || view === 'compare' || view === 'hall') { view = st ? viewFor() : 'select'; render(); } else hide(); } });
  const viewFor = () => !st ? 'select' : st.phase === 'FAILED' ? 'failed' : st.phase === 'ENDED' ? 'verdict' : st.phase === 'HUNG' ? 'hung' : st.phase === 'ELECTION' ? 'night' : st.phase === 'CAMPAIGN' && st.needSetup ? 'setup' : st.phase === 'CAMPAIGN' && st.needTour && !st.queue.length ? 'tour' : 'game';

  // ---- pop-up notices: a small card dealt onto the corner of the table. Honours get a foil card, Card Dust a coin card,
  // a campaign launch a card in the party’s colour; anything else a plain gilt card. Tap a card to clear it.
  const DEAL_IC = { ok: '<path d="M5 12l4 4 10-10"/>', dust: '<path d="M12 3l7 9-7 9-7-9z"/><path d="M5 12h14"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>', swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', pack: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M5 8h14"/>' };
  function dealNote(o) { const box = $('cmptoasts'); if (!box) return; [...box.children].forEach(c => { if (!c.classList.contains('out')) c.classList.add('back'); });
    while (box.children.length >= 2) box.firstChild.remove();
    const t = document.createElement('button'); t.type = 'button'; t.className = 'dnote ' + (o.kind || 'plain'); t.setAttribute('aria-label', `${o.kick}: ${o.title}${o.body ? '. ' + o.body : ''}. Tap to dismiss`);
    if (o.col) t.style.setProperty('--dc', o.col);
    const coin = ic => `<span class="dl-coin" aria-hidden="true">${ic}</span>`, svg = k => `<svg viewBox="0 0 24 24">${DEAL_IC[k] || DEAL_IC.ok}</svg>`;
    t.innerHTML = o.kind === 'dust' ? `<span class="dl-in">${coin(svg('dust'))}<span class="dl-tx"><b class="dl-big num">${esc(o.big)}</b><small class="dl-k">${esc(o.kick)}</small></span></span>${o.body ? `<span class="dl-foot">${esc(o.body)}</span>` : ''}`
      : o.kind === 'honour' ? `<span class="dl-in"><span class="dl-band">${coin(o.icon)}<small class="dl-k">${esc(o.kick)}</small></span><b class="dl-t">${esc(o.title)}</b>${o.body ? `<span class="dl-b">${esc(o.body)}</span>` : ''}</span>`
      : o.kind === 'launch' ? `<span class="dl-in"><span class="dl-band"><small class="dl-k">${esc(o.kick)}</small><b class="dl-t">${esc(o.title)}</b></span>${o.body ? `<span class="dl-b">${esc(o.body)}</span>` : ''}</span>`
      : `<span class="dl-in">${coin(svg(o.ic))}<span class="dl-tx"><small class="dl-k">${esc(o.kick)}</small><b class="dl-t">${esc(o.title)}</b></span></span>`;
    const bye = () => { if (t.classList.contains('out')) return; t.classList.add('out'); setTimeout(() => t.remove(), 520); };
    t.addEventListener('click', bye); box.appendChild(t); setTimeout(bye, o.ms || 4200); }
  function toast(a) { setTimeout(() => sfx('chime'), 400); dealNote({ kind: 'honour', kick: 'Honour earned', title: a.title, body: a.d && a.d.length < 90 ? a.d : '', icon: mIcon(a, false), ms: 5200 }); }

  // ---- shared pieces
  const inits = n => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  const photo = (n, cls) => { const p = APP.phOf(n); return p && !/^data:image\/svg/.test(p) ? `<img class="${cls || 'ph'}" src="${esc(p)}" alt="" decoding="async" loading="${cls === 'hud-ph' ? 'eager' : 'lazy'}">` : `<span class="${cls || 'ph'} noph" aria-hidden="true"><i>${esc(inits(n))}</i></span>`; };
  // openings unlock with honours
  function scenNeed(id) { const k = (C.scenLock || {})[id]; return k ? Math.max(0, k - achCount()) : 0; }
  // a leader’s progress: their own honours and leader-only answers
  function ldrProg(L) { const g = A.get(), lo = E.loGet(), hs = A.list.filter(a => a.leader === L.id), os = (C.LO || []).filter(o => o.only === L.id);
    const a = hs.filter(x => g[x.id]).length, b = os.filter(o => lo[o.lo]).length, t = hs.length + os.length; return { a, b, h: hs.length, o: os.length, f: t ? (a + b) / t : 0 }; }
  function ldrTags(L) { const t = []; if (L.craftOnly) t.push('vault'); if (EC && EC.foilTierOf(coll(), L.id) > 0) t.push('foil'); if (exMP(L)) t.push('comeback'); if (L.fresh) t.push('fresh'); if ((C.byElect || {})[L.id]) t.push('byelection'); if (L.sb === 'Nationals') t.push('nationals'); const f = facOf(L.name); if (f === 'Labor Left') t.push('left'); if (f === 'Labor Right') t.push('right'); if (L.party === 'LNP' && L.sb !== 'Nationals') { if (f === 'Liberal moderate') t.push('mod'); if (f === 'National Right') t.push('natright'); if (f === 'Centre Right') t.push('centre'); } if (L.more) t.push('more'); else t.push('main'); return t.join(' '); }
  // the tier-list difficulty dial (chrome.js DIAL; it replaced the old star ratings); Mark Latham’s wears an L plate instead (a nod to the 2004 "Latham and the economy" billboards)
  const starRow = g => window.DIAL.svg(g) || esc(g);
  const starLabel = g => window.DIAL.label(g);
  // on the trading card the difficulty sits as a ribbon on the foot of the portrait, mirroring the LEADER / CHALLENGER tag;
  // tapping it opens the same explanation as the tier list (chrome.js handles [data-info] taps without flipping the card)
  function diffRibbon(L, g) { const D = window.DIAL, lab = D.label(g.grade), lp = L.id === 'mark_latham';
    const why = String(g.why || ''), nl = why.indexOf('\n'), head = 'Difficulty: ' + (nl < 0 ? why || lab : why.slice(0, nl)) + (lp ? ' (L plate)' : ''), info = head + (nl < 0 ? '' : why.slice(nl)) + '\nA measure of difficulty in this scenario, not of the person.';
    return `<em class="lt-diff g-${g.grade}${lp ? ' lp' : ''}" data-info="${esc(info)}" aria-label="Difficulty ${esc(lab)}${lp ? ', L plate' : ''}. Show why">${lp ? '<svg class="lp-l" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.6 3.2h3.1v10.3h5.7v3.3H5.6z"/></svg>' : D.svg(g.grade, { cls: 'dl-rb' })}<span>${esc(D.word(g.grade))}</span></em>`; }
  function gradeTag(L, g) { if (L.id === 'mark_latham') return `<em class="lt-grade g-${g.grade} g-lplate" data-info="${esc('Difficulty: ' + starLabel(g.grade) + ', shown as an L plate. ' + (g.why || ''))}" aria-label="Difficulty ${starLabel(g.grade)}, shown as an L plate"><svg class="lp-l" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.6 3.2h3.1v10.3h5.7v3.3H5.6z"/></svg></em>`;
    return `<em class="lt-grade g-${g.grade}" data-info="${esc((g.why || '') + '\nA measure of difficulty in this scenario, not of the person.')}" aria-label="Difficulty ${starLabel(g.grade)}">${starRow(g.grade)}</em>`; }
  // a former MP who would need a by-election to get back in counts as a comeback, whether or not the data flags it
  const exMP = L => !!L.cb || (!L.fresh && !L.inc && !!(window.CAMPAIGN_DATA.byElect || {})[L.id]);
  // running mates: Labor deputies come from the other faction; the Coalition has a party deputy and a coalition partner
  function facOf(n) { const F = (typeof FAC !== 'undefined' && FAC[n]) || (typeof FAC_NEW !== 'undefined' && FAC_NEW[n]) || (C.FACX || {})[n]; return F === 'LL' ? 'Labor Left' : F === 'LR' ? 'Labor Right' : F === 'LM' ? 'Liberal moderate' : F === 'NR' ? 'National Right' : F === 'CR' ? 'Centre Right' : ''; }
  function mateRole(L, i, m) { if (L.party === 'ALP') { const f = facOf(m); return 'Deputy' + (f ? ' · ' + f : ''); }
    if (L.party === 'LNP') return i === 0 ? (L.sb === 'Nationals' ? 'Nationals deputy' : 'Liberal deputy' + (facOf(m) ? ' · ' + facOf(m) : '')) : (L.sb === 'Nationals' ? 'Coalition partner · Liberal leader' : 'Coalition partner · Nationals leader');
    return i === 0 ? 'Running mate' : 'With'; }
  const traitRank = t => t === 2 ? 0 : t === 1 ? 1 : t === -1 ? 2 : t === -2 ? 3 : 4;
  function siteTraits(L) { const T = window.TRAITS; if (!T) return []; const ids = T.A[L.name + '|' + (L.sb || C.PARTIES[L.party].ldr)] || T.A[L.name] || [];
    return ids.map(id => T.L[id]).filter(Boolean).slice().sort((a, b) => traitRank(a[1]) - traitRank(b[1])).map(t => ({ n: t[0], tier: t[1], d: t[2], fx: traitFx(t) })); }
  // a trait’s vote effects in words: national points for your party, then extras by kind of seat or by state
  function traitFx(t) { const T = window.TRAITS, f = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(Math.abs(v) < 1 && Math.round(Math.abs(v) * 10) !== Math.abs(v) * 10 ? 2 : 1).replace(/\.0$/, ''), out = [];
    if (t[3]) out.push(`${f(t[3])} nationally`);
    (t[4] || []).forEach(([m, v]) => { if (!v) return; out.push(`${f(v)} in ${(T.ML || {})[m] || m.replace(/^st:/, '')}`); });
    return out.length ? out : ['No effect on the vote']; }
  const mIcon = (a, hid) => hid || !a.svg ? `<b class="mq">${hid ? '?' : ICON('medal')}</b>` : `<svg class="mi" viewBox="0 0 24 24" aria-hidden="true">${a.svg}</svg>`;
  const unlockedMap = () => (EC && EC.browserUnlockedMap ? EC.browserUnlockedMap() : {});
  // Vault Legends (Bob Katter and the Democrats included) stay hidden until a Vault pack puts them in the collection
  const visLeaders = () => { const o = coll().owned || {}; return C.leaders.filter(L => !L.craftOnly || o[L.id]); };
  const visParties = () => { const vl = visLeaders(); return Object.entries(C.PARTIES).filter(([p]) => vl.some(l => l.party === p)); };
  const visAch = () => (A.visibleList ? A.visibleList() : A.list);
  const achCount = () => { const va = visAch(); return Object.keys(A.get()).filter(k => va.some(a => a.id === k)).length; };
  // campaign settings and navigation: compact utility bar on desktop & clean 2-row strip on mobile
  const toolbar = () => { const va = visAch(), vl = visLeaders(), n = achCount(), N = va.length, c = coll(), ownN = vl.filter(L => !!c.owned[L.id]).length, dustN = c.dust || 0;
    return `<div class="cmp-tools"><div class="ct-util" role="group" aria-label="Settings and Card Dust">`
    + `<button type="button" class="ct-tog" data-a="sound" aria-pressed="${!!prefs.sound}"><i aria-hidden="true"></i><span>Sound</span></button>`
    + `<button type="button" class="ct-tog" data-a="motion" aria-pressed="${!!prefs.motion}"><i aria-hidden="true"></i><span>Motion</span></button>`
    + `<button type="button" class="ct-dust-chip num" data-a="binder" title="Card Dust balance: open Binder to upgrade foils"><b>${dustN.toLocaleString()}</b><span>Dust</span></button></div>`
    + `<nav class="ct-nav" aria-label="Campaign views"><button type="button" class="ct-btn" data-a="board" title="Best scores by leader, difficulty, today’s challenge and Ironman">${ICON('medal', 'ct-ic')}Leaderboards</button>`
    + `<button type="button" class="ct-btn ct-bind${view === 'binder' ? ' on' : ''}" data-a="binder" title="Browse your ${vl.length}-card leader album, Vault Legends, and foil studio">${ICON('diamond', 'ct-ic')}<span>Binder</span><b class="num">${ownN}<small>/${vl.length}</small></b></button>`
    + `<button type="button" class="ct-btn ct-cmp${view === 'compare' ? ' on' : ''}" data-a="compare" title="Compare any two leader cards side by side">${ICON('flip', 'ct-ic')}<span>Compare</span></button>`
    + `<button type="button" class="ct-btn ct-hall${view === 'hall' ? ' on' : ''}" data-a="hall" title="Your past campaigns, Hall of Fame, and profile codes">${ICON('star', 'ct-ic')}<span class="ct-full">Hall &amp; Profile</span><span class="ct-short">Profile</span></button>`
    + `<button type="button" class="ct-btn ct-hon${view === 'ach' ? ' on' : ''}" data-a="ach" aria-label="Honours: ${n} of ${N} earned">${ICON('medal', 'ct-ic')}<span>Honours</span><b class="num">${n}<small>/${N}</small></b><span class="ct-bar" aria-hidden="true"><i style="width:${(n / N * 100).toFixed(1)}%"></i></span></button></nav></div>`; };
  const mast = (flag, title, dek) => `<header class="cmp-mast"><div class="cm-flag">${flag}</div><h2 id="cmp-title" tabindex="-1">${title}</h2>${dek ? `<p class="cm-dek">${dek}</p>` : ''}</header>`;
  const fig = (n, t, sub) => `<div class="cmp-fighead">${n ? `<span class="fig">Fig. ${n}</span>` : ''}<strong>${t}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;
  function medal(a, opts) { const got = A.get()[a.id], hid = a.secret && !got && !(opts && opts.run);
    return `<button type="button" class="medal-tile${got ? ' got' : ''}${opts && opts.fresh ? ' fresh' : ''}${achOpen === a.id ? ' on' : ''}" data-achv="${a.id}" aria-expanded="${achOpen === a.id}">
      <span class="medal ${A.rim().cls}">${mIcon(a, hid)}</span><span class="mt-txt"><b>${hid ? 'Secret Honour' : esc(a.title)}</b><small>${[a.sub, opts && opts.fresh ? 'new' : got ? 'earned' : a.sub ? '' : 'not earned yet'].filter(Boolean).map(esc).join(' · ')}</small></span>${a.hard ? '<em class="hard">Hard</em>' : ''}</button>`; }
  function achDetail(a, why) { const got = A.get()[a.id], hid = a.secret && !got;
    return `<div class="ach-detail" role="region" aria-label="${esc(a.title)}"><span class="medal lg ${A.rim().cls}">${mIcon(a, hid)}</span><div>
      <div class="kick">${esc(a.cat)}${a.secret ? ' · secret' : ''}${a.hard ? ' <em class="hard">Hard</em>' : ''}</div><h4>${hid ? 'Secret Honour' : esc(a.title)}</h4><p>${hid ? 'Keep playing to find out what this one takes.' : esc(a.d)}</p>
      ${why || (got && got.w) ? `<p class="how"><b>How you earned it:</b> ${esc(why || got.w)}</p>` : ''}
      ${got ? `<p class="when">Earned ${new Date(got.at).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}${got.by ? ' as ' + esc((C.leaders.find(l => l.id === got.by) || {}).name || '') : ''}</p>` : '<p class="when">Not earned yet.</p>'}</div>
      <button type="button" class="cmp-link close" data-achv="${a.id}" aria-label="Close">${ICON('close')}</button></div>`; }

  // ---- leader select
  // today’s challenge: one leader and one opening for everyone, shown in place of the leader grid
  function dailyCard() { const L = E.dailyLeader(), S = E.dailyScen(), P = C.PARTIES[L.party], dd = E.daily()[E.today()];
    const seat = ((APP.DATA.leaders.find(x => x.name === L.name && x.party === (L.sb || P.ldr)) || {}).seat || '').replace(' (candidate)', ' (running)');
    const g = ((window.TIERLIST || {}).leaders || []).find(x => x.id === L.id), when = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
    const start = (C.byElect || {})[L.id] ? `A by-election in ${esc(C.byElect[L.id][0])} first${L.inc ? '' : ', then the leadership spill'}` : L.inc ? 'Straight to the campaign' : 'A five-question leadership spill first';
    return `<section class="cmp-daily" style="--pc:${cardPC(L)}" aria-labelledby="cd-h"><div class="cd-top"><span class="kick" id="cd-h">Today’s challenge · ${esc(when)}</span><span class="cd-note">Same for everyone · new at midnight</span></div>
      <div class="cd-cols"><div class="cd-ldr"><span class="cd-pic">${photo(L.name, 'cd-ph')}${g ? `${gradeTag(L, g)}` : ''}</span>
        <div><span class="kick">Your leader</span><h3>${esc(L.name)}</h3><p class="cd-sub">${esc(P.n)}${seat ? ' · ' + esc(seat) : ''}</p><p class="cd-perks"><span class="pk ${L.noGood ? 'bad' : 'good'}"><b>${esc(L.plus[0])}</b> ${kw(esc(L.plus[1]))}</span><span class="pk bad"><b>${esc(L.minus[0])}</b> ${kw(esc(L.minus[1]))}</span></p></div></div>
        <div class="cd-scen"><span class="kick">The opening</span><h3>${esc(S.n)}</h3><p>${esc(S.d)}</p></div></div>
      <ul class="cd-rules"><li>${start}</li><li>Standard difficulty</li><li>Same opening, cards and luck for everyone, until your choices differ</li><li>Same election-night count</li></ul>
      <div class="cd-go"><button type="button" class="cmp-go" data-lead="${L.id}">Start today’s challenge as ${esc(surname(L.name))} →</button><span class="cd-best">${dd ? `Your best today: <b class="num">${dd.score}</b> points` : 'No score yet today'}</span></div></section>`; }
  let CARD_NO_CACHE = null, CARD_NO_LEN = -1;
  function cardNo(L) {
    if (!L || !L.id) return 0;
    // numbered across the whole series (hidden Vault Legends included), so numbers never shift as legends are unlocked
    const tl = (window.TIERLIST || {}).leaders || [], vl = C.leaders;
    const key = vl.length * 10000 + tl.length * 10;
    if (!CARD_NO_CACHE || CARD_NO_LEN !== key) {
      CARD_NO_CACHE = EC && EC.cardNumberMap
        ? EC.cardNumberMap(vl, tl)
        : Object.fromEntries(vl.map((x, i) => [x.id, i + 1]));
      CARD_NO_LEN = key;
    }
    return CARD_NO_CACHE[L.id] || (vl.indexOf(L) + 1);
  }
  const MR_TITLES = ['Top tier reached', 'Second tier reached', 'Third tier reached', 'Played'];
  let LEAD_MAP = null, LEAD_MAP_N = -1;
  function leaderById(id) {
    if (!LEAD_MAP || LEAD_MAP_N !== C.leaders.length) {
      LEAD_MAP = new Map(C.leaders.map(x => [x.id, x]));
      LEAD_MAP_N = C.leaders.length;
    }
    return LEAD_MAP.get(id) || null;
  }
  function cardQuery(L, seat, isVault) {
    return esc((L.name + ' ' + seat + ' ' + C.PARTIES[L.party].n + (L.sb ? ' ' + L.sb : '') + (isVault ? ' vault legend' : '') + ' ' + (((C.byElect || {})[L.id] || [])[0] || '')).toLowerCase().replace(/\((nsw|vic|qld|wa|sa|tas|act|nt)\)/g, (m, k) => m + ' ' + { nsw: 'new south wales', vic: 'victoria', qld: 'queensland', wa: 'western australia', sa: 'south australia', tas: 'tasmania', act: 'canberra', nt: 'northern territory' }[k]));
  }
  function cardMeta(L, opts) {
    opts = opts || {};
    const p = L.party, P = C.PARTIES[p], mast = opts.mast || E.mastery(), cData = coll();
    const tr = siteTraits(L), seat = ((APP.DATA.leaders.find(x => x.name === L.name && x.party === (L.sb || P.ldr)) || {}).seat || '').replace(' (candidate)', ' (running)');
    const mk = mast[L.id];
    const g = ((window.TIERLIST || {}).leaders || []).find(x => x.id === L.id), rar = g ? g.grade : 'N', no = cardNo(L);
    const isVault = !!L.craftOnly;
    const isOwned = !!cData.owned[L.id];
    const foilTier = isOwned && EC ? (EC.shownFoilOf ? EC.shownFoilOf(cData, L.id) : EC.foilTierOf(cData, L.id)) : 0;
    const frameRar = isVault ? 'V' : rar;
    const foilCls = foilTier === 2 ? ' foil-2' : foilTier === 1 ? ' foil-1' : '';
    const vaultCls = isVault ? ' is-vault' : '';
    const badge = isVault ? (L.inc ? 'Vault · Leader' : 'Vault Legend') : L.inc ? (P.cross && p !== 'ONP' ? (p === 'IND' ? (L.fresh ? 'Fresh face' : L.cb ? 'Comeback' : L.more ? 'Teal' : 'Convenor') : 'Leader') : 'Leader') : exMP(L) ? 'Comeback' : L.sb === 'Nationals' ? 'Nationals' : 'Challenger';
    const fac = (L.party === 'ALP' || (L.party === 'LNP' && L.sb !== 'Nationals')) && facOf(L.name) ? facOf(L.name) : '';
    const route = (C.byElect || {})[L.id] ? `By-election in ${esc(C.byElect[L.id][0])}${L.inc ? ', then the campaign' : ', then the spill'}` : L.inc ? 'Straight to the campaign' : 'Five-question spill first';
    const art = (window.CARD_ART || {})[L.name], cred = art ? art.credit : (APP.phCred && APP.phCred(L.name) ? 'Photo: ' + APP.phCred(L.name) : '');
    const isNat = L.sb === 'Nationals';
    const logo = isNat ? 'nat' : { ALP: 'alp', LNP: 'lnp', GRN: 'grn', ONP: 'onp', KAP: 'kap', DEM: 'dem', IND: 'csa' }[L.party], RN = { A: 'Holo Rare', B: 'Gold', C: 'Silver', D: 'Bronze', E: 'Common', F: 'Common', N: 'Common', V: 'Vault Legend' };
    const rarLabel = isVault
      ? (foilTier === 2 ? 'Vault · Prism' : foilTier === 1 ? 'Vault · Platinum' : 'Vault Legend')
      : (foilTier === 2 ? 'Prism Edition' : foilTier === 1 ? 'Platinum Foil' : RN[rar]);
    const q = cardQuery(L, seat, isVault);
    const lockedCls = !isOwned && !opts.forceUnlocked ? ' locked' : '';
    const noHoldCls = opts.inModal ? ' no-hold' : '';
    const backCrest = logo
        ? `<img class="tc-logo${isNat ? ' nat' : L.party === 'KAP' ? ' kap' : L.party === 'DEM' ? ' dem' : ''}" src="assets/img/logos/${logo}.png" alt="" decoding="async">`
        : L.party === 'KAP'
          ? `<span class="tc-kap-crest" aria-hidden="true">KAP</span>`
          : L.party === 'DEM'
            ? `<span class="tc-dem-crest" aria-hidden="true">DEM</span>`
            : `<span class="tc-oth-crest" aria-hidden="true">${/teal/i.test(C.PARTIES[L.party].n) ? 'TEAL' : esc(String(L.party).slice(0, 4))}</span>`;
    const totCards = C.leaders.length;
    const sAct = isOwned && window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.activeSetOf ? window.CAMPAIGN_COLL.activeSetOf(L.id, cData) : null, sDone = sAct ? [sAct] : [];
    const cls = `cmp-ltile tcard r-${frameRar}${vaultCls}${foilCls}${lockedCls}${noHoldCls}${sDone.length ? ' set-done' : ''}`;
    const style = `--pc:${cardPC(L)}${sDone.length ? `;--setc-f:${sDone[0].c}` : ''}`;
    const aria = `${esc(L.name)}, ${esc(isNat ? 'Nationals' : C.PARTIES[L.party].n)}${foilTier === 2 ? ', Parliament Prism foil' : foilTier === 1 ? ', Platinum Brushed Chrome foil' : ''}. ${opts.inModal ? 'Press to flip the card.' : `Press to flip the card; press and hold to play as ${esc(surname(L.name))}.`}`;
    return { p, P, mast, cData, tr, seat, mk, g, rar, no, isVault, isOwned, foilTier, frameRar, badge, fac, route, art, cred, isNat, RN, rarLabel, q, backCrest, totCards, sDone, cls, style, aria };
  }
  function buildTCardInner(L, opts, m) {
    opts = opts || {};
    m = m || cardMeta(L, opts);
    const { tr, seat, mk, g, no, isVault, isOwned, foilTier, frameRar, badge, fac, route, art, RN, rarLabel, backCrest, totCards, sDone } = m;
    const imgLoad = 'eager';
    const lockHtml = isVault
      ? `<span class="tc-lock vault-lock" aria-hidden="true"><b>Vault Legend</b><small>Vault packs in the Store</small></span>`
      : `<span class="tc-lock" aria-hidden="true"><b>Not collected</b><small>Series packs in the Store</small></span>`;
    const favOn = isFav(L.id), pinOn = isPinned(L.id);
    const qActs = !opts.inModal && !opts.forceUnlocked
      ? `<span class="tc-qacts"><button type="button" class="tc-qbtn tc-fav${favOn ? ' on' : ''}" data-fav="${L.id}" aria-pressed="${favOn}" title="${favOn ? 'Remove from favourites' : 'Add to favourites (max 6)'}" aria-label="${favOn ? 'Remove ' + esc(L.name) + ' from favourites' : 'Add ' + esc(L.name) + ' to favourites'}">★</button><button type="button" class="tc-qbtn tc-pin${pinOn ? ' on' : ''}" data-pin="${L.id}" aria-pressed="${pinOn}" title="${pinOn ? 'Unpin from comparison' : 'Pin to compare side by side'}" aria-label="${pinOn ? 'Unpin ' + esc(L.name) + ' from compare' : 'Pin ' + esc(L.name) + ' to compare'}">⇄</button></span>`
      : '';
    return `<div class="tc-3d"><div class="tc-flip">
      <section class="tc-face tc-front" aria-label="${esc(L.name)}, front of card"><i class="tc-shine" aria-hidden="true"></i>${sDone.length ? '<i class="tc-sfc" aria-hidden="true"><b></b><b></b><b></b><b></b></i>' : ''}
        <header class="tc-top"><b class="lt-name">${esc(L.name)}</b><span class="tc-pcrest">${backCrest}</span></header>
        <div class="tc-art lt-pic${mk != null ? ' mast m' + mk : ''}${art ? ' has-art' : ''}"><i class="tc-gem g-${frameRar}" aria-hidden="true" title="${RN[frameRar] || ''}"></i>${art ? `<img class="lt-ph" src="${esc(art.src)}" alt="" loading="${imgLoad}" decoding="async" style="object-position:${esc(art.pos || '50% 20%')}">` : (() => { const src = APP.phOf(L.name); return src && !/^data:/.test(src) ? `<img class="tc-bgph" src="${esc(src)}" alt="" aria-hidden="true" loading="${imgLoad}" decoding="async"><img class="lt-ph tc-fit" src="${esc(src)}" alt="" loading="${imgLoad}" decoding="async">` : photo(L.name, 'lt-ph'); })()}<i class="tc-holo" aria-hidden="true"></i><i class="tc-glare" aria-hidden="true"></i>${lockHtml}<em class="lt-badge ${L.inc ? 'inc' : 'ch'}${isVault ? ' vlt' : ''}">${badge}</em>${g ? diffRibbon(L, g) : ''}${mk != null ? `<i class="lt-rib" title="${MR_TITLES[Math.min(3, mk)]}" aria-label="${MR_TITLES[Math.min(3, mk)]}">${mk <= 2 ? ['I', 'II', 'III'][mk] : '·'}</i>` : ''}</div>
        <div class="tc-type"><span>${esc(C.PARTIES[L.party].n)}${L.sb === 'Nationals' ? ' · Nationals' : ''}${fac ? ' · ' + esc(fac) : ''}</span><small>${esc(seat)}</small></div>
        <p class="tc-route">${route}</p>
        <div class="tc-moves lt-perks"><p class="pk ${L.noGood ? 'bad' : 'good'}">${TM(L.noGood ? -1 : 1)}<span><b>${esc(L.plus[0])}</b> ${kw(esc(L.plus[1]))}</span></p><p class="pk bad">${TM(-1)}<span><b>${esc(L.minus[0])}</b> ${kw(esc(L.minus[1]))}</span></p></div>
        ${tr.length ? `<p class="tc-more"><span>Character traits on back</span><span class="tc-mk" aria-hidden="true">${tr.map(t => TM(t.tier)).join('')}</span></p>` : ''}
        <footer class="tc-foot"><span class="tc-no">No. ${String(no).padStart(3, '0')}/${String(totCards).padStart(3, '0')}</span>${qActs}<span class="tc-rar${foilTier ? ' f' + foilTier : ''}">${rarLabel}</span>${sDone.length ? `<span class="tc-set" style="--setc:${sDone[0].c}"><i aria-hidden="true">★</i><span class="tc-setn" title="Set complete: ${esc(sDone.map(S => S.n).join(', '))}">${esc(sDone[0].n)}</span></span>` : ''}</footer>
      </section>
      </div></div>
      ${opts.inModal ? '' : `<div class="tc-ring" aria-hidden="true"><svg viewBox="0 0 80 80"><circle class="tr-bg" cx="40" cy="40" r="34"/><circle class="tr-arc" cx="40" cy="40" r="34"/></svg><b>Play as<br>${esc(surname(L.name))}</b></div>
      <div class="tc-hint" aria-hidden="true"><i class="tc-hbar"><i></i></i><span class="h-own"><b>Tap</b> to flip · <b>hold</b> to play as ${esc(surname(L.name))}</span><span class="h-lock"><b>Tap</b> to flip · ${isVault ? 'Vault' : 'Series'} packs in the Store</span></div>`}`;
  }
  function buildTCardBack(L, opts) {
    opts = opts || {};
    const m = cardMeta(L, opts), pg = ldrProg(L);
    const { tr, seat, no, foilTier, fac, cred, rarLabel, backCrest, totCards, sDone } = m;
    return `<section class="tc-face tc-back" aria-label="${esc(L.name)}, back of card"><i class="tc-shine" aria-hidden="true"></i>${sDone.length ? '<i class="tc-sfc" aria-hidden="true"><b></b><b></b><b></b><b></b></i>' : ''}
        <div class="tc-bscroll"><header class="tc-bhead">${backCrest}<span><b>${esc(L.name)}</b><small>${esc(seat)}${fac ? ' · ' + esc(fac) : ''}</small></span></header>
        <div class="tc-bsec"><span class="tc-bk">The ticket</span><div class="lt-mates">${L.mates.map((mt, i) => `<span>${photo(mt, 'mt-ph')}<span class="mt-who"><i>${esc(mateRole(L, i, mt))}</i>${esc(mt)}</span></span>`).join('')}</div></div>
        ${tr.length ? `<div class="tc-bsec"><span class="tc-bk">Character traits</span><ul class="tc-traits">${tr.map(t => `<li class="t${t.tier}">${TM(t.tier)}<span><b>${esc(t.n)}</b>${esc(t.d)}<em class="tc-fx">${t.fx.map(esc).join(' · ')}</em></span></li>`).join('')}</ul></div>` : ''}
        <div class="tc-bsec"><span class="tc-bk">Your collection</span><div class="lt-prog" title="Honours and leader-only answers"><i class="pb"><i style="width:${Math.round(pg.f * 100)}%"></i></i><small>Honours ${pg.a}/${pg.h} · answers ${pg.b}/${pg.o}</small></div></div>
        ${cred ? `<p class="tc-cred">${esc(cred)}</p>` : ''}
        <footer class="tc-foot"><span class="tc-no">No. ${String(no).padStart(3, '0')}/${String(totCards).padStart(3, '0')}</span>${!opts.hideCompareBtn ? `<button type="button" class="tc-cmpbtn" data-cmpfrom="${L.id}">Compare →</button>` : ''}<span class="tc-rar${foilTier ? ' f' + foilTier : ''}">${rarLabel}</span></footer></div>
      </section>`;
  }
  function buildTCard(L, opts) {
    opts = opts || {};
    const m = cardMeta(L, opts);
    return `<div class="${m.cls}" data-lead="${L.id}" data-tags="${ldrTags(L)}${m.isOwned ? ' owned' : ''}" data-q="${m.q}"${opts.hideCompareBtn ? ' data-nocmp="1"' : ''} style="${m.style}" tabindex="0" role="button" aria-label="${m.aria}">${buildTCardInner(L, opts, m)}</div>`;
  }
  function buildVSlot(L, cData) {
    const P = C.PARTIES[L.party], isNat = L.sb === 'Nationals', isOwned = !!(cData && cData.owned && cData.owned[L.id]);
    const seat = ((APP.DATA.leaders.find(x => x.name === L.name && x.party === (L.sb || P.ldr)) || {}).seat || '').replace(' (candidate)', ' (running)');
    const q = cardQuery(L, seat, !!L.craftOnly);
    const aria = `${esc(L.name)}, ${esc(isNat ? 'Nationals' : P.n)}. Press to flip the card; press and hold to play as ${esc(surname(L.name))}.`;
    return `<div class="cmp-ltile tcard vslot" data-lead="${L.id}" data-tags="${ldrTags(L)}${isOwned ? ' owned' : ''}" data-q="${q}" style="--pc:${cardPC(L)}" tabindex="0" role="button" aria-label="${aria}"></div>`;
  }
  function collCtx() {
    return { C, E, A, APP, EC, ICON, esc, PC, cardPC, cardNo, PN, SX, TM, kw, photo, gradeTag, siteTraits, facOf, mateRole, exMP, ldrProg, coll, owns, packsLeft, packBtn, collBar, achCount, visAch, toolbar, mast, buildTCard, upgradeFoil, setFinish, buySetFrame, buyVaultPack, buzz, notice, visLeaders, visParties };
  }
  function favStrip() {
    const vl = visLeaders(), vset = new Set(vl.map(l => l.id));
    const list = (prefs.favs || []).filter(id => vset.has(id)).map(leaderById).filter(Boolean).slice(0, 6);
    if (!list.length) return `<section class="fav-strip empty" id="favstrip" hidden></section>`;
    const cData = coll();
    const thumb = L => {
      const art = (window.CARD_ART || {})[L.name], ph = APP.phOf(L.name), src = art ? art.src : ph && !/^data:image\/svg/.test(ph) ? ph : null, pos = art && art.pos ? art.pos : '50% 18%';
      return src ? `<img src="${esc(src)}" alt="" loading="eager" decoding="async" style="object-position:${esc(pos)}">` : `<b aria-hidden="true">${esc(inits(L.name))}</b>`;
    };
    return `<section class="fav-strip" id="favstrip" aria-label="Quick-play favourites">
      <div class="fs-hd"><span class="kick">Quick-play favourites</span><small class="num">${list.length}/6 pinned · click ★ on any card to add or remove</small></div>
      <div class="fs-row">${list.map(L => {
        const own = !!(cData.owned && cData.owned[L.id]);
        return `<div class="fs-card${own ? '' : ' locked'}" style="--pc:${cardPC(L)}">
          <span class="fs-pic">${thumb(L)}</span>
          <span class="fs-info"><b>${esc(L.name)}</b><small>${esc(L.sb === 'Nationals' ? 'Nationals' : PN(L.party))}</small></span>
          <span class="fs-acts">${own ? `<button type="button" class="fs-play" data-lead="${L.id}" aria-label="Start campaign as ${esc(L.name)}">Play</button>` : `<button type="button" class="fs-play lock" data-bjump="${L.id}" aria-label="View ${esc(L.name)} in Binder">Binder</button>`}<button type="button" class="fs-rm" data-fav="${L.id}" title="Remove from favourites" aria-label="Remove ${esc(L.name)} from favourites">&times;</button></span>
        </div>`;
      }).join('')}</div>
    </section>`;
  }
  function cmpTray() {
    const items = cmpPins.map(leaderById).filter(Boolean);
    if (!items.length) return `<div class="cmp-pintray empty" id="cmppintray" hidden></div>`;
    const slot = (L, idx) => L
      ? `<span class="pt-slot filled" style="--pc:${cardPC(L)}"><i class="pt-dot" aria-hidden="true"></i><b>${esc(L.name)}</b><button type="button" class="pt-x" data-pin="${L.id}" aria-label="Remove ${esc(L.name)} from comparison">&times;</button></span>`
      : `<span class="pt-slot wait">Pick leader ${idx + 1} with ⇄</span>`;
    return `<div class="cmp-pintray" id="cmppintray" role="region" aria-label="Quick leader comparison">
      <span class="kick pt-k">Compare</span>
      <div class="pt-slots">${slot(items[0], 0)}<span class="pt-vs" aria-hidden="true">vs</span>${slot(items[1], 1)}</div>
      <div class="pt-acts"><button type="button" class="pt-go" data-a="cmpgo"${items.length === 2 ? '' : ' disabled'}>Compare now →</button><button type="button" class="ghost pt-clr" data-a="cmpclr">Clear</button></div>
    </div>`;
  }
  function vSelect() {
    if (scenNeed(prefs.scen)) { prefs.scen = 'std'; savePrefs(); }
    const vl = visLeaders(), vp = visParties(), demOn = !!unlockedMap().DEM;
    if (prefs.party !== 'all' && prefs.party !== 'own' && !vp.some(([k]) => k === prefs.party)) { prefs.party = 'ALP'; savePrefs(); }
    const saved = E.load(), cData = coll();
    const cols = vp.map(([p, P]) => {
      const ls = vl.filter(l => l.party === p);
      const tile = L => buildVSlot(L, cData);
      // sitting members of parliament show straight away; anyone who would need a by-election to get in sits behind one clear toggle
      const outP = L => !!((C.byElect || {})[L.id] || L.cb || L.fresh);
      const inn0 = ls.filter(L => !outP(L)), out = ls.filter(outP);
      // within each group: the party’s real current leader first, then by tier-list grade (A to F), strongest first
      const TLs = ((window.TIERLIST || {}).leaders || []), rk = L => { const i = TLs.findIndex(x => x.id === L.id); return i < 0 ? 1e4 : i; };
      const ord = g => g.slice().sort((a, b) => (b.inc && !b.more ? 1 : 0) - (a.inc && !a.more ? 1 : 0) || rk(a) - rk(b));
      const innG = [[null, ord(inn0.filter(L => L.sb !== 'Nationals'))], ['Nationals', ord(inn0.filter(L => L.sb === 'Nationals'))]].filter(g => g[1].length);
      const outG = [['Nationals', ord(out.filter(L => L.sb === 'Nationals'))], ['Comebacks', ord(out.filter(L => exMP(L) && L.sb !== 'Nationals'))], ['New candidates', ord(out.filter(L => !exMP(L) && L.sb !== 'Nationals'))]].filter(g => g[1].length);
      return `<section class="cmp-pcol" data-p="${p}" style="--pc:${PC(p)}"><h3><span>${P.n}</span><small>${p === 'ALP' ? 'Defending 94 seats' : p === 'LNP' ? 'From 2025’s low of 43' : p === 'ONP' ? 'Polling at record highs' : esc((C.TIERNOTE || {})[p] || '')}</small></h3>`
        + (innG.length ? `<h4 class="lt-grp lt-inp">In Parliament</h4>` + innG.map(([h, g]) => (h ? `<h4 class="lt-grp">${h}</h4>` : '') + g.map(tile).join('')).join('') : '')
        + (out.length ? `<details class="lt-more lt-out"${innG.length ? '' : ' open'}><summary><span class="lo-t">Out of Parliament</span><span class="lo-n">${out.length} leader${out.length > 1 ? 's' : ''}</span><span class="lo-h">Would need a by-election to get in</span></summary><div class="lt-mg">${outG.map(([h, g]) => `<h4 class="lt-grp">${h}</h4>${g.map(tile).join('')}`).join('')}</div></details>` : '')
        + `</section>`; }).join('');
    const vaultN = vl.filter(l => l.craftOnly).length;
    const partyCopy = demOn
      ? 'Labor, the Coalition, One Nation, the Greens, the teal independents, Katter’s Australian Party or the Australian Democrats'
      : 'Labor, the Coalition, One Nation, the Greens, the teal independents or Katter’s Australian Party';
    return toolbar() + mast('Australia 2028 · The campaign', 'Choose your leader', `Fight the 2028 federal election as ${partyCopy}, plus ${vaultN} Vault Legends. Twenty-five turns over five weeks: every answer moves the vote and the seat count updates as you go.`)
      + (saved ? `<div class="cmp-resume"><span class="kick">Campaign in progress</span><span><b>${esc(E.ldrOf(saved).name)}</b>, ${saved.phase === 'BYELECTION' ? 'by-election question ' + saved.turn : saved.phase === 'SPILL' ? 'spill question ' + saved.turn : saved.phase === 'ENDED' ? 'finished' : 'turn ' + saved.turn + ' of ' + saved.T}.</span><button type="button" data-a="resume">Resume</button><button type="button" class="ghost" data-a="discard">Discard</button></div>` : '')
      + (() => { const d = E.daily()[E.today()], D = E.DIFF;
          return `<div class="sel-grid"><aside class="sel-side" aria-label="Set up your run"><div class="cmp-setup"><div class="cs-grp" role="radiogroup" aria-label="Mode"><span class="kick">Mode ${SiteBar.ib('mode', 'the modes')}</span><div class="cs-segs">
            <button type="button" class="seg${prefs.mode === 'run' ? ' on' : ''}" data-mode="run" aria-pressed="${prefs.mode === 'run'}">Free campaign</button>
            <button type="button" class="seg${prefs.mode === 'daily' ? ' on' : ''}" data-mode="daily" aria-pressed="${prefs.mode === 'daily'}">Today’s challenge</button>
            <button type="button" class="seg${prefs.mode === 'iron' ? ' on' : ''}" data-mode="iron" aria-pressed="${prefs.mode === 'iron'}">Ironman</button></div></div>
            <div class="cs-grp" role="radiogroup" aria-label="Difficulty"${prefs.mode === 'daily' ? ' hidden' : ''}><span class="kick">Difficulty ${SiteBar.ib('difficulty', 'difficulty')}</span><div class="cs-segs">${Object.entries(D).map(([k, x]) => `<button type="button" class="seg${prefs.diff === k ? ' on' : ''}" data-diff="${k}" aria-pressed="${prefs.diff === k}">${x.n}</button>`).join('')}</div></div>
            <label class="cs-grp scen"${prefs.mode === 'daily' ? ' hidden' : ''}><span class="kick">Opening ${SiteBar.ib('opening', 'openings')}</span><select class="cs-sel" id="cmpscen">${C.scenarios.map(x => { const need = scenNeed(x.id); return `<option value="${x.id}"${prefs.scen === x.id ? ' selected' : ''}${need ? ' disabled' : ''}>${esc(x.n)}${need ? ` · locked: earn ${need} more honour${need > 1 ? 's' : ''}` : ''}</option>`; }).join('')}</select></label>
            ${prefs.mode === 'daily' ? '' : `<p class="cs-note scen-d"><b>${esc((E.scenOf(prefs.scen) || C.scenarios[0]).n)}.</b> ${esc((E.scenOf(prefs.scen) || C.scenarios[0]).d)}</p>`}
            ${prefs.mode === 'iron' ? '<p class="cs-note iron"><b>Ironman.</b> Rough polls only: no seat map, no pollster table, no exact numbers. No run codes, and walking away counts as a loss. Scores count half as much again.</p>' : ''}
            <p class="cs-note">${prefs.mode === 'daily' ? 'One leader and one opening, drawn at random each day: the same for everyone.'
              : prefs.diff === 'easy' ? 'Easy: rivals answer back more softly, the polls are honest and Political Power comes faster.' : prefs.diff === 'hard' ? 'Hard: rivals hit back harder, the polls can be badly wrong, and Political Power is tight. Scores count for more.' : 'Standard: the campaign as designed.'}</p></div>`; })()
      + `<details class="cmp-howd"><summary>How a campaign plays</summary><div class="cmp-how"><span><b>${SX('pp', 'in')}Political Power</b> builds each turn; spend it on campaign decisions.</span><span><b>${SX('unity', 'in')}Caucus unity</b> below 40 leaks; below 20 means revolt.</span><span><b>${SX('mom', 'in')}Momentum</b> lifts your vote and fades a point a turn. Hold 6 or more while ahead to ride a wave.</span><span><b>Rivals answer back:</b> an average answer just holds ground. Beat the typical answer to build a lead.</span><span><b>The polls lie a little.</b> Several pollsters, each with a lean, and a hidden miss you only find out about on election night.</span><span><b>Every week</b> you pick two states to tour; in the final week pre-poll is open and each day counts for less.</span></div></details>`
      + `<details class="cmp-code"><summary>Continue a campaign from another device</summary><p class="cmp-note">Paste a run code from Copy a run code (in any campaign’s side column).</p><textarea id="cmpcode" rows="3" spellcheck="false" aria-label="Run code" placeholder="ES28-…"></textarea><div class="cmp-endbtns"><button type="button" data-a="loadcode">Load the run</button><span class="code-msg" role="status">${esc(codeMsg)}</span></div></details></aside><div class="sel-main">`
      + (prefs.mode === 'daily' ? dailyCard() : `${favStrip()}<div class="ldr-find" role="search"><div class="lf-tabs" role="tablist" aria-label="Party">${[...vp.map(([k, P]) => [k, k === 'IND' ? 'Teals' : (P.short || P.n)]), ['all', 'All'], ['own', 'Unlocked']].map(([k, n]) => `<button type="button" role="tab" class="lf-tab${prefs.party === k ? ' on' : ''}" data-lp="${k}" aria-selected="${prefs.party === k}"${C.PARTIES[k] ? ` style="--pc:${PC(k)}"` : k === 'own' ? ' style="--pc:#c9962e"' : ''}>${esc(n)}<small>${k === 'all' ? vl.length : k === 'own' ? vl.filter(l => owns(l.id)).length : vl.filter(l => l.party === k).length}</small></button>`).join('')}</div><div class="lf-bar"><label class="lf-q"><span class="sr">Find a leader</span><input id="ldrq" type="search" placeholder="Search name, seat or party…" autocomplete="off" value="${esc(ldrQ)}"></label><div class="lf-acts"><button type="button" class="ghost lf-rand" data-a="randlead" title="Start a campaign as a random leader from your collection">${ICON('dice')} Random</button>${packBtn()}</div></div><div class="lf-chips" role="group" aria-label="Filter leaders">${[['all', 'All', ''], ['owned', 'Unlocked', '!own'], ['vault', 'Vault', `ALP,LNP,KAP${demOn ? ',DEM' : ''},all,own`], ['main', 'Headliners', ''], ['comeback', 'Comebacks', ''], ['fresh', 'Fresh', ''], ['nationals', 'Nationals', 'LNP,all,own'], ['left', 'Labor Left', 'ALP,all,own'], ['right', 'Labor Right', 'ALP,all,own'], ['mod', 'Moderates', 'LNP,all,own'], ['natright', 'Nat. Right', 'LNP,all,own'], ['centre', 'Centre Right', 'LNP,all,own']].map(([k, n, scope]) => `<button type="button" class="seg${ldrF === k ? ' on' : ''}" data-lf="${k}"${scope ? ` data-lscope="${scope}"` : ''} aria-pressed="${ldrF === k}">${n}</button>`).join('')}</div><div class="lf-meta"><p class="coll-n">${collBar()}</p><a class="lf-tl" href="tier-list.html">Tier list ${ICON('star')}</a></div><p class="lf-n cmp-note" id="lfn" role="status"></p></div>`
      + `<div class="cmp-pcols${C.PARTIES[prefs.party] && prefs.mode !== 'daily' ? ' one' : ''}">${prefs.mode === 'daily' ? '' : cols}</div><p class="cmp-note">Vote effects come from each leader’s sandbox traits (++ to −−); the perks are campaign rules. XYZ News is fictional, and none of the choices are quotes from real people. Tier-list difficulty ratings (Easy to Brutal) measure how hard each leader is to win with in the current scenario, not a judgement of the people themselves.</p>${cmpTray()}</div></div>`);
  }

  // ---- figures
  function seatbar(seats, base) {
    const order = ({
      ALP: ['ALP', 'GRN', 'DEM', 'IND', 'OTH', 'KAP', 'ONP', 'LNP'],
      LNP: ['LNP', 'ONP', 'KAP', 'DEM', 'IND', 'OTH', 'GRN', 'ALP'],
      ONP: ['ONP', 'KAP', 'LNP', 'DEM', 'IND', 'OTH', 'GRN', 'ALP'],
      GRN: ['GRN', 'ALP', 'DEM', 'IND', 'OTH', 'KAP', 'ONP', 'LNP'],
      IND: ['IND', 'DEM', 'GRN', 'ALP', 'OTH', 'KAP', 'ONP', 'LNP'],
      KAP: ['KAP', 'ONP', 'LNP', 'DEM', 'IND', 'OTH', 'GRN', 'ALP'],
      DEM: ['DEM', 'IND', 'GRN', 'ALP', 'OTH', 'KAP', 'ONP', 'LNP']
    })[st.party] || ['ALP', 'GRN', 'DEM', 'IND', 'OTH', 'KAP', 'ONP', 'LNP'];
    const seg = order.filter(p => seats[p]).map(p => `<i style="flex:${seats[p]};background:${PC(p)}" title="${PN(p)} ${seats[p]}"></i>`).join('');
    const showP = ['ALP', 'LNP', 'ONP', 'GRN', 'IND'];
    if (st.party === 'KAP' || (seats.KAP || 0) >= 2) showP.push('KAP');
    if (st.party === 'DEM' || (seats.DEM || 0) >= 2) showP.push('DEM');
    const nums = showP.map(p => { const d = base ? (seats[p] || 0) - (base[p] || 0) : 0;
      const lbl = p === 'KAP' ? '<span class="lf">KAP</span><span class="ls" aria-hidden="true">KAP</span>' : p === 'DEM' ? '<span class="lf">Democrats</span><span class="ls" aria-hidden="true">Dem.</span>' : PNL(p);
      return `<span class="sn${p === st.party ? ' me' : ''}" style="--pc:${PC(p)}"><small>${lbl}</small><b class="num">${seats[p] || 0}</b>${d ? `<em class="${(p === st.party) === (d > 0) ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</em>` : '<em>&nbsp;</em>'}</span>`; }).join('');
    return `<div class="cmp-seatnums${showP.length > 5 ? ' n6' : ''}" style="--cols:${showP.length}">${nums}</div><div class="cmp-seatbar" role="img" aria-label="Projected seats: ${showP.map(p => PN(p) + ' ' + (seats[p] || 0)).join(', ')}"><div class="sb-track">${seg}</div><span class="sb-76" aria-hidden="true"><span>76</span></span></div>`;
  }
  // the site’s own AEC boundary map, built once and recoloured each turn, with city insets drawn from the same paths
  let MAPEL = null;
  function mapEl() {
    if (MAPEL) return MAPEL;
    const G = window.SIM.GEO, D = APP.D, qs = new Set(G.qseats || []);
    const paths = D.seats.map((s, i) => `<path id="cmpc${i}" class="cc" data-st="${s.st}"${qs.has(s.n) ? ' clip-path="url(#cmpqclip)"' : ''} d="${G.cells[s.n].d}"/>`).join('');
    const views = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'].filter(v => G.views[v]);
    const inset = v => { const b = G.views[v]; return `<figure class="ins"><svg viewBox="${b.join(' ')}" role="img" aria-label="${v} inset">${D.seats.map((s, i) => { const c = G.cells[s.n].c; return c && c[0] > b[0] - b[2] && c[0] < b[0] + 2 * b[2] && c[1] > b[1] - b[3] && c[1] < b[1] + 2 * b[3] ? `<use href="#cmpc${i}"/>` : ''; }).join('')}</svg><figcaption>${v}</figcaption></figure>`; };
    MAPEL = document.createElement('div'); MAPEL.className = 'cmp-geo';
    MAPEL.innerHTML = `<div class="mz-ctl" role="group" aria-label="Map zoom"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="reset">Reset</button><button type="button" data-z="big" aria-pressed="false">Bigger map</button></div><div class="mz-wrap"><svg class="cmp-map" viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="Seat map: who leads in each of the 150 seats in the latest poll">${G.qmask ? `<defs><clipPath id="cmpqclip"><path d="${G.qmask}"/></clipPath></defs>` : ''}${paths}</svg><p class="mz-hint">Scroll or double-click to zoom · drag to move · keys + − and arrows</p></div><div class="mz-cities" role="group" aria-label="Zoom to a city"><span class="kick">Zoom to</span>${views.map(v => `<button type="button" data-city="${v}">${v}</button>`).join('')}</div>`;
    mapZoom(MAPEL, G);
    // on the tour screen a tap on a seat picks its state
    MAPEL.addEventListener('click', e => { if (!inn.classList.contains('v-tour')) return; const p = e.target.closest('.cc'); if (!p) return; const b = inn.querySelector(`[data-tour="${p.dataset.st}"]`); if (b) b.click(); });
    return MAPEL;
  }
  // zoom and pan for the campaign map: buttons, drag, pinch, and ctrl/trackpad wheel
  function mapZoom(el, G) { const ZMAX = 28; const svg = el.querySelector('.cmp-map'), wrap = el.querySelector('.mz-wrap'); let z = 1, cx = G.w / 2, cy = G.h / 2; const pts = new Map(); let pinch0 = null, drag = null;
    const set = () => { z = Math.max(1, Math.min(ZMAX, z)); const w = G.w / z, h = G.h / z; cx = Math.max(w / 2, Math.min(G.w - w / 2, cx)); cy = Math.max(h / 2, Math.min(G.h - h / 2, cy));
      svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`); el.classList.toggle('zoomed', z > 1); };
    const zoomAt = (f, px, py) => { const r = svg.getBoundingClientRect(), w = G.w / z, h = G.h / z; if (px != null) { const mx = cx - w / 2 + (px - r.left) / r.width * w, my = cy - h / 2 + (py - r.top) / r.height * h; z *= f; const w2 = G.w / Math.max(1, Math.min(ZMAX, z)), h2 = G.h / Math.max(1, Math.min(ZMAX, z)); cx = mx - (px - r.left) / r.width * w2 + w2 / 2; cy = my - (py - r.top) / r.height * h2 + h2 / 2; } else z *= f; set(); };
    el.querySelector('.mz-ctl').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; e.stopPropagation(); const k = b.dataset.z;
      if (k === 'in') zoomAt(1.6); else if (k === 'out') zoomAt(1 / 1.6); else if (k === 'reset') { z = 1; cx = G.w / 2; cy = G.h / 2; set(); el.querySelectorAll('[data-city]').forEach(x => x.classList.remove('on')); } else if (k === 'big') { const on = el.classList.toggle('big'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Smaller map' : 'Bigger map'; } });
    // scrolling over the map zooms it; once fully zoomed out, scrolling down passes through to the page
    svg.addEventListener('wheel', e => { if (z === 1 && e.deltaY > 0 && !e.ctrlKey) return; e.preventDefault(); zoomAt(Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1)), e.clientX, e.clientY); }, { passive: false });
    svg.addEventListener('dblclick', e => { e.preventDefault(); zoomAt(e.shiftKey ? 1 / 1.8 : 1.8, e.clientX, e.clientY); });
    const zoomTo = b => { z = Math.min(ZMAX, Math.min(G.w / b[2], G.h / b[3]) * 0.75); cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2; set(); };
    el.querySelector('.mz-cities').addEventListener('click', e => { const b = e.target.closest('[data-city]'); if (!b) return; e.stopPropagation(); zoomTo(G.views[b.dataset.city]); el.querySelectorAll('[data-city]').forEach(x => x.classList.toggle('on', x === b)); });
    wrap.tabIndex = 0; wrap.setAttribute('aria-label', 'Seat map. Plus and minus zoom, arrow keys move.');
    wrap.addEventListener('keydown', e => { const k = e.key, step = 0.12; if (k === '+' || k === '=') zoomAt(1.4); else if (k === '-' || k === '_') zoomAt(1 / 1.4); else if (k === '0') { z = 1; cx = G.w / 2; cy = G.h / 2; set(); }
      else if (k.startsWith('Arrow')) { const w = G.w / z, h = G.h / z; if (k === 'ArrowLeft') cx -= w * step; if (k === 'ArrowRight') cx += w * step; if (k === 'ArrowUp') cy -= h * step; if (k === 'ArrowDown') cy += h * step; set(); } else return; e.preventDefault(); });
    svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z }; drag = null; } else if (z > 1 && e.button === 0) { drag = { x: e.clientX, y: e.clientY, cx, cy, moved: false }; try { svg.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('dragging'); } });
    svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch0 && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const f = pinch0.z * d / (pinch0.d || 1) / z; zoomAt(f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); e.preventDefault(); return; }
      if (drag) { const r = svg.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; cx = drag.cx - dx / r.width * G.w / z; cy = drag.cy - dy / r.height * G.h / z; set(); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (!pts.size) { drag = null; el.classList.remove('dragging'); } }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    set(); }
  function paintMap() { const slot = $('cmpmapslot'); if (!slot || !st || !st.poll || !st.poll.central) return; const el = mapEl(); if (el.parentNode !== slot) slot.appendChild(el);
    el.querySelectorAll('.rip').forEach(p => p.classList.remove('rip', 'rip-up', 'rip-dn', 'rip-x'));
    const tour = view === 'tour' && tourSel.length; el.classList.toggle('tourmode', view === 'tour'); el.querySelectorAll('.cc').forEach(p => p.classList.toggle('dimst', !!tour && !tourSel.includes(p.dataset.st)));
    if (fb && fb.rip) fb.rip.forEach(([i, d]) => { const p = el.querySelector('#cmpc' + i); if (p) p.classList.add('rip', d > 0 ? 'rip-up' : d < 0 ? 'rip-dn' : 'rip-x'); });
    const G = window.SIM.GEO;
    st.poll.central.forEach((g, i) => { const p = el.querySelector('#cmpc' + i); if (p) { const nf = `var(--${APP.P[g].k})`; if (p.style.fill && p.style.fill !== nf && prefs.motion) { const c = (G.cells[APP.D.seats[i].n] || {}).c; p.style.transitionDelay = c ? Math.round((1 - c[0] / G.w) * 700) + 'ms' : '0ms'; } else p.style.transitionDelay = '0ms'; p.style.fill = nf; const s = APP.D.seats[i];
      const sp = (st.spot || []).find(x => x.i === i); p.dataset.lab = `<b>${esc(s.n)} <small>${s.st}</small></b>${esc(APP.P[g].n)} ahead in the latest poll${sp ? ' · one of your seats to watch' : ''}${s.mem ? `<small>Held by ${esc(s.mem)} (${esc(PFULL(s.inc))})</small>` : ''}`; } }); }
  // ---- the national mood: illustrated cards in the side panel, and a ribbon across the top of the desk that is always in view
  const moodCls = t => t <= -2 ? 'n2' : t < 0 ? 'n1' : t >= 2 ? 'p2' : t > 0 ? 'p1' : 'z';
  const moodWord = t => t <= -2 ? 'Hurts you badly' : t < 0 ? 'Hurts you' : t >= 2 ? 'Helps you a lot' : t > 0 ? 'Helps you' : 'Cuts both ways';
  const moodSuite = s => s.own ? 'Your campaign' : s.side === 'gov' ? 'Government' : s.side === 'opp' ? (st.party === 'LNP' ? 'Opposition' : 'Crossbench') : 'The country';
  function moodArt(s, cls) { const a = (C.moodArt || {})[s.grp], ic = (C.spiritIcon || {})[s.grp];
    return a ? `<svg class="mood-art ${cls || ''}" viewBox="0 0 64 64" aria-hidden="true">${a}</svg>` : `<svg class="mood-art ${cls || ''}" viewBox="0 0 64 64" aria-hidden="true"><circle class="mb" cx="32" cy="32" r="30"/>${ic ? `<g transform="translate(14 14) scale(1.5)">${ic}</g>` : ''}</svg>`; }
  function moodCard(id) { const s = E.spirit(id), t = E.tierFor(st, id), lock = E.lever(st, id), fx = E.moodFx(st, id), path = E.moodPath(st, id);
    return `<article class="mood-card ${moodCls(t)}${s.own ? ' own' : ''}">${moodArt(s, 'big')}<div class="mc-t"><small class="mc-k">${esc((C.spiritIssue || {})[s.grp] || 'The mood')} · ${moodSuite(s)}</small><h4>${esc(s.n)}</h4><p class="mc-d">${esc(s.d)}</p>
      <p class="mc-tier"><b>${moodWord(t)}</b>${lock ? '<i class="sp-lock">Government’s call</i>' : ''}</p>${fx.length ? `<ul class="mc-fx">${fx.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${path.better || path.worse ? `<p class="mc-path">${path.better ? `<span class="up">Better for you: ${esc(E.spirit(path.better).n)}</span>` : ''}${path.worse ? `<span class="dn">Worse for you: ${esc(E.spirit(path.worse).n)}</span>` : ''}</p>` : ''}
      ${lock ? '<p class="mc-note">Only the government can move this one. Your answers on it shape your own vote, not the mood.</p>' : ''}</div></article>`; }
  function spiritRows() { return `<div class="mood-cards">${st.spirits.filter(id => E.spirit(id)).map(moodCard).join('')}</div>`; }
  let moodSeen = null, moodOpen = null;
  function moodRibbon() { if (!st || st.phase !== 'CAMPAIGN') return ''; const ids = st.spirits.filter(id => E.spirit(id)), prev = moodSeen && moodSeen.run === st.started ? moodSeen.ids : ids;
    moodSeen = { run: st.started, ids: ids.slice() }; if (moodOpen && !ids.includes(moodOpen)) moodOpen = null;
    return `<section class="mood-rib" aria-label="The national mood"><div class="mr-hd"><span class="kick">The national mood</span><small>Tap a mood to see what it does</small></div><div class="mr-row">${ids.map(id => { const s = E.spirit(id), t = E.tierFor(st, id);
      return `<button type="button" class="mtok ${moodCls(t)}${s.own ? ' own' : ''}${prev.includes(id) ? '' : ' chg'}${moodOpen === id ? ' on' : ''}" data-mood="${id}" aria-expanded="${moodOpen === id}" aria-label="${esc(s.n)}: ${moodWord(t)}">${moodArt(s)}<span class="mt-t"><small>${esc((C.spiritIssue || {})[s.grp] || 'The mood')}</small><b>${esc(s.n)}</b></span><i class="mt-s" aria-hidden="true">${TIERSYM[Math.max(-3, Math.min(3, t))]}</i></button>`; }).join('')}</div>
      <div class="mr-pop"${moodOpen ? '' : ' hidden'}>${moodOpen ? moodCard(moodOpen) : ''}</div></section>`; }
  function track() {
    if (st.phase === 'BYELECTION') return `<div class="cmp-track spill" data-tip="bytrack" tabindex="0" aria-describedby="cmptip" aria-label="By-election question ${st.turn} of 5">${[1, 2, 3, 4, 5].map(t => `<i class="${t < st.turn ? 'done' : t === st.turn ? 'now' : ''}${t === 5 ? ' mile' : ''}" title="${t === 5 ? 'Polling day' : 'Question ' + t}"></i>`).join('')}<span class="tk-l">By-election in ${esc(st.by.seat)} · count after question 5${st.inc ? '' : ', then the spill'}</span></div>`;
    if (st.phase === 'SPILL') return `<div class="cmp-track spill" data-tip="spilltrack" tabindex="0" aria-describedby="cmptip" aria-label="Spill question ${st.turn} of 5">${[1, 2, 3, 4, 5].map(t => `<i class="${t < st.turn ? 'done' : t === st.turn ? 'now' : ''}${t === 4 ? ' mile' : ''}" title="${t === 4 ? 'The ballot' : 'Question ' + t}"></i>`).join('')}<span class="tk-l">Spill · ballot after question 4</span></div>`;
    const mt = new Set(E.milestoneTurns(st.T)), wk = st.T / 5;
    let h = ''; for (let t = 1; t <= st.T; t++) h += `<i class="${t < st.turn ? 'done' : t === st.turn ? 'now' : ''}${mt.has(t) ? ' mile' : ''}${t % wk === 0 && t < st.T ? ' wk' : ''}" title="Turn ${t}${mt.has(t) ? ' · milestone' : ''}"></i>`;
    return `<div class="cmp-track" data-tip="track" tabindex="0" aria-describedby="cmptip" aria-label="Turn ${Math.min(st.turn, st.T)} of ${st.T}">${h}<span class="tk-l">Turn ${Math.min(st.turn, st.T)} of ${st.T} · ${ICON('diamond', 'ic-s')} milestones</span></div>`;
  }
  // a small line of your poll position across the campaign
  function spark(key, w, h, lab) { return sparkOf((st.hist || []).map(x => x[key]), w, h, lab); }
  function sparkOf(pts, w, h, lab) { pts = pts.filter(v => v != null); if (pts.length < 2) return '';
    const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1, X = i => (i / (pts.length - 1) * (w - 4) + 2).toFixed(1), Y = v => (h - 3 - (v - lo) / sp * (h - 6)).toFixed(1);
    const last = pts[pts.length - 1], first = pts[0];
    return `<svg class="spark ${last >= first ? 'up' : 'dn'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(lab)}: from ${first} to ${last}"><polyline points="${pts.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/><circle cx="${X(pts.length - 1)}" cy="${Y(last)}" r="2.4"/></svg>`; }
  function pollTable() {
    const ps = st.polls || [], cols = st.party === 'KAP' ? ['ALP', 'LNP', 'ONP', 'GRN', 'KAP'] : st.party === 'DEM' ? ['ALP', 'LNP', 'ONP', 'GRN', 'DEM'] : ['ALP', 'LNP', 'ONP', 'GRN'];
    return `<div class="pt-wrap"><table class="cmp-polls"><thead><tr><th scope="col">Poll</th>${cols.map(p => `<th scope="col" class="num" style="--c:${PC(p)}">${PS(p)}</th>`).join('')}<th scope="col" class="num">Your seats</th></tr></thead><tbody>
      ${ps.map(p => `<tr class="${p.internal ? 'int' : ''}"><th scope="row">${esc(p.n)}${p.note ? `<small>${esc(p.note)}</small>` : ''}</th>${cols.map(q => `<td class="num${q === st.party ? ' me' : ''}">${(p.nat[q] || 0).toFixed(1)}</td>`).join('')}<td class="num me">${p.seats[st.party]}</td></tr>`).join('')}
      <tr class="avg"><th scope="row">Poll average<small>public polls only</small></th>${cols.map(q => `<td class="num${q === st.party ? ' me' : ''}">${(st.poll.nat[q] || 0).toFixed(1)}</td>`).join('')}<td class="num me">${st.poll.seats[st.party]}</td></tr></tbody></table></div>`; }
  // ---- the election at a glance: hex grid, a two-ring chamber, vote bars with 2025 behind them, seats and change, and the two-party vote.
  // Columns are ordered by vote, biggest first, so the order changes as the campaign moves.
  const KEYS6 = ['ALP', 'LNP', 'GRN', 'ONP', 'IND', 'KAP', 'DEM', 'OTH'], ABBR = { ALP: 'ALP', LNP: 'L/NP', GRN: 'GRN', ONP: 'ON', IND: 'IND', KAP: 'KAP', DEM: 'DEM', OTH: 'OTH' };
  const LEANS = { ALP: 'Centre-left', LNP: 'Centre-right', GRN: 'Left', ONP: 'Populist right', IND: 'Independent', KAP: 'Populist nationalist', DEM: 'Social liberal', OTH: 'Various' };
  const ARC = ['ALP', 'GRN', 'DEM', 'IND', 'OTH', 'KAP', 'ONP', 'LNP'];   // left to right in the chamber
  let BASE25 = null;
  function base25() { if (BASE25) return BASE25; const v = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, IND: 0, KAP: 0, DEM: 0, OTH: 0 }, s25 = { ...v }, pr = APP.DATA.prim25 || [], la = APP.DATA.last || [];
    pr.forEach((x, g) => { v[E.keyOf(g)] += x * 100; }); la.forEach((x, g) => { s25[E.keyOf(g)] += x; });
    const est = tppEst(v); BASE25 = { v, s: s25, tpp: 55.2, off: 55.2 - est }; return BASE25; }
  // a two-party estimate from first preferences and the usual preference flows, calibrated so 2025 comes out at 55.2
  function tppEst(n) { const pf = (APP.BASE || {}).pf || {}, g = pf.grnAlp || 0.85, on = pf.onCoa || 0.7;
    const a = n.ALP + n.GRN * g + n.ONP * (1 - on) + n.IND * 0.6 + (n.KAP || 0) * 0.45 + (n.DEM || 0) * 0.56 + (n.OTH || 0) * 0.45, tot = n.ALP + n.LNP + n.GRN + n.ONP + n.IND + (n.KAP || 0) + (n.DEM || 0) + (n.OTH || 0); return a / tot * 100; }
  // the chamber as a gauge: tinted band with a solid outer stripe, quarter ticks, a needle on the majority line and the end parties named underneath
  function chamber(outer, inner, innerLab, opt) { opt = opt || {}; const W = 360, H = 222, cx = 180, cy = 182, f = v => v.toFixed(1);
    const pt = (r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    const band = (r0, r1, a0, a1) => { const p0 = pt(r1, a0), p1 = pt(r1, a1), p2 = pt(r0, a1), p3 = pt(r0, a0); return `M${f(p0[0])} ${f(p0[1])}A${r1} ${r1} 0 0 1 ${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}A${r0} ${r0} 0 0 0 ${f(p3[0])} ${f(p3[1])}Z`; };
    const totOf = x => ARC.reduce((a, p) => a + (x[p] || 0), 0) || 1, ang = (v, tot) => Math.PI * (1 - v / tot), lab = p => p === 'OTH' ? (opt.othName || 'Others') : PN(p);
    // each ring: a faded inner band for the previous result (greyed out), a solid outer stripe for this one
    const arcs = (x, r0, r1, cls, word) => { const tot = totOf(x); let a0 = Math.PI; return ARC.filter(p => x[p]).map(p => { const a1 = a0 - Math.PI * x[p] / tot;
      const g = `<path class="${cls}" style="--pc:${PC(p)}" d="${band(r0, r1, a0, a1)}"><title>${esc(lab(p))} ${x[p]}${word}</title></path>`; a0 = a1; return g; }).join(''); };
    const ring = (x, prev, r0, rs, r1) => arcs(prev || x, r0, rs, 'ch-was', prev ? ` (${opt.prevWord || 'before'})` : '') + arcs(x, rs, r1, 'ch-now', '');
    const ticks = (x, r0, r1, labels) => { const tot = totOf(x), maj = Math.floor(tot / 2) + 1; return [0, Math.round(tot / 4), maj, Math.round(tot * 3 / 4), tot].map(v => { const a = ang(v, tot), p0 = pt(r0, a), p1 = pt(r1, a), pl = pt(r1 + 12, a);
      return `<line class="ch-tk${v === maj ? ' maj' : ''}" x1="${f(p0[0])}" y1="${f(p0[1])}" x2="${f(p1[0])}" y2="${f(p1[1])}"/>${labels ? `<text class="ch-tl" x="${f(pl[0])}" y="${f(pl[1] + 3.5)}">${v}</text>` : ''}`; }).join(''); };
    const tot = totOf(outer), maj = Math.floor(tot / 2) + 1, na = ang(maj, tot), np = pt(152, na);
    const ends = ARC.filter(p => outer[p]), L = ends[0], R = ends[ends.length - 1];
    const endTxt = (p, x, anchor) => p ? `<text class="ch-end" x="${x}" y="${H - 4}" text-anchor="${anchor}" style="fill:${PC(p)}">${esc(lab(p))} ${outer[p]}</text>` : '';
    return `<svg class="gl-ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.name || 'Chamber')}: ${ARC.filter(p => outer[p]).map(p => lab(p) + ' ' + outer[p]).join(', ')}. ${maj} for a majority.">
      <path class="ch-track" d="${band(104, 150, Math.PI, 0)}"/>${ring(outer, opt.prev, 104, 130, 150)}${ticks(outer, 98, 154, true)}
      <g class="ch-needle"><line x1="${cx}" y1="${cy}" x2="${f(np[0])}" y2="${f(np[1])}"/></g>
      ${inner ? `<path class="ch-track" d="${band(46, 78, Math.PI, 0)}"/>${ring(inner, opt.prevIn, 46, 62, 78)}${ticks(inner, 42, 82, false)}` : ''}
      <circle class="ch-hub" cx="${cx}" cy="${cy}" r="7"/><text class="ch-in" x="${cx}" y="${cy + 24}">${inner ? esc(innerLab) : maj + ' to win'}</text>
      ${endTxt(L, 6, 'start')}${R !== L ? endTxt(R, W - 6, 'end') : ''}</svg>`; }
  // first preferences as a ledger: this election’s bar, the 2025 vote as a striped bar under it, then the seats
  const LOGO = { ALP: 'alp', LNP: 'lnp', GRN: 'grn', ONP: 'onp', IND: 'csa' };
  function ledger(o, nat, b, cols, arw) { const top = Math.max(...cols.map(p => Math.max(nat[p] || 0, b.v[p] || 0)), 1) / 0.56;
    return `<div class="gl-ledger" role="table" aria-label="First preferences and seats by party"><div class="lg-h" role="row"><span role="columnheader">First preferences <i class="lg-k now"></i>2028 <i class="lg-k was"></i>2025</span><span role="columnheader">Seats</span></div>
      ${cols.map(p => { const v = nat[p] || 0, v0 = b.v[p] || 0, s0 = b.s[p] || 0, sn = o.seats[p] || 0, w = x => (x / top * 100).toFixed(1);
        return `<div class="lg-row${p === st.party ? ' me' : ''}" role="row" style="--pc:${PC(p)}"><span class="lg-tile${LOGO[p] ? ' logo' : ''}" role="cell">${LOGO[p] ? `<img src="assets/img/logos/${LOGO[p]}.png" alt="${esc(PN(p))}">` : ABBR[p]}</span>
          <span class="lg-track" role="cell" aria-label="${esc(PN(p))}: ${v.toFixed(1)}% (2025: ${v0.toFixed(1)}%)"><i class="now" style="width:${w(v)}%"></i><b class="lg-v num" style="left:${w(v)}%">${o.iron ? '~' + Math.round(v) : v.toFixed(1)}%<small>${arw(v - v0, 1)}</small></b><i class="was" style="width:${w(v0)}%"></i></span>
          <span class="lg-seats" role="cell">${sn >= 76 ? '<em title="Majority">Maj.</em>' : ''}<b class="num">${sn}</b><small>${arw(sn - s0, 0)}</small></span></div>`; }).join('')}</div>`; }
  function glance(o) { const b = base25(), nat = { ...o.nat }; nat.OTH = Math.max(0, 100 - ['ALP', 'LNP', 'GRN', 'ONP', 'IND', 'KAP', 'DEM'].reduce((a, p) => a + (nat[p] || 0), 0));
    const cols = KEYS6.filter(p => (p !== 'OTH' || nat.OTH >= 1 || o.seats.OTH) && (p !== 'KAP' || st.party === 'KAP' || (o.seats.KAP || 0) >= 2 || (nat.KAP || 0) >= 1.5) && (p !== 'DEM' || st.party === 'DEM' || (o.seats.DEM || 0) >= 2 || (nat.DEM || 0) >= 1.5)).sort((a, c) => (nat[c] || 0) - (nat[a] || 0));
    const arw = (d, k) => d > 0.05 ? `<i class="up">↗ ${Math.abs(d).toFixed(k)}</i>` : d < -0.05 ? `<i class="dn">↙ ${Math.abs(d).toFixed(k)}</i>` : '<i>=</i>';
    // on the final page the two-party figures come straight from the count, the same numbers as the sandbox’s gauge
    const X = o.tpp, tpp = X ? X.ac : Math.max(0, Math.min(100, tppEst(nat) + b.off)), dt = tpp - b.tpp;
    return `<div class="glance${o.iron ? ' iron' : ''}">${o.map ? `<div class="gl-map">${o.map}</div>` : ''}
      <figure class="gl-chf">${chamber(o.seats, o.inner, o.innerLab, { name: 'The House', prev: b.s, prevIn: o.prevIn, prevWord: '2025' })}<figcaption>${esc(o.chamberCap)}</figcaption></figure>
      ${ledger(o, nat, b, cols, arw)}
      <div class="gl-tpps">${tppRow('Labor v Coalition', 'ALP', 'LNP', tpp, dt)}${X ? tppRow('Labor v One Nation', 'ALP', 'ONP', X.ao, null) + tppRow('Coalition v One Nation', 'LNP', 'ONP', X.co, null) : tppRow('Labor v One Nation', 'ALP', 'ONP', ...two(nat, b.v, ALPON)) + tppRow('Coalition v One Nation', 'LNP', 'ONP', ...two(nat, b.v, LNPON))}</div>
      <p class="cmp-note gl-note">Arrows compare with the 2025 election; the striped bar under each party is its 2025 vote. ${X ? 'Two-party figures are counted seat by seat from the result, the same way as the sandbox’s two-party gauge. Only Labor v Coalition has a 2025 figure to compare against.' : 'Two-party figures are estimates from first preferences and the usual preference flows.'}</p></div>`; }
  // the other two contests: who each party’s voters would put ahead, as a share going to the first-named side
  const ALPON = { ALP: 1, GRN: 0.9, LNP: 0.3, ONP: 0, IND: 0.75, KAP: 0.4, DEM: 0.72, OTH: 0.5 }, LNPON = { LNP: 1, ALP: 0.85, GRN: 0.85, ONP: 0, IND: 0.8, KAP: 0.55, DEM: 0.78, OTH: 0.5 };
  function flow(n, F) { let a = 0, t = 0; for (const p of KEYS6) { const v = n[p] || 0; a += v * F[p]; t += v; } return t ? a / t * 100 : 50; }
  function two(n, n0, F) { const a = flow(n, F); return [a, a - flow(n0, F)]; }
  function tppRow(lab, A, B, a, d) { const arw = (x) => d == null ? '' : x > 0.05 ? `<i class="up">↗ ${Math.abs(x).toFixed(1)}</i>` : x < -0.05 ? `<i class="dn">↙ ${Math.abs(x).toFixed(1)}</i>` : '<i>=</i>';
    a = Math.max(0, Math.min(100, a));
    return `<div class="gl-tpp" role="img" aria-label="${lab}: ${PN(A)} ${a.toFixed(1)}%, ${PN(B)} ${(100 - a).toFixed(1)}%"><div class="kick">${lab}</div>
      <div class="gl-tpp-n"><span style="color:${PC(A)}"><b class="num">${a.toFixed(1)}%</b> ${arw(d)}</span><span style="color:${PC(B)}">${arw(-d)} <b class="num">${(100 - a).toFixed(1)}%</b></span></div>
      <div class="gl-tpp-bar"><i style="width:${a.toFixed(1)}%;background:${PC(A)}"></i><i style="width:${(100 - a).toFixed(1)}%;background:${PC(B)}"></i><b></b></div></div>`; }
  // seats to watch: three close seats with their own (noisy) local polls
  const PFULL = p => ({ ALP: 'Labor', LNP: 'the Coalition', ONP: 'One Nation', GRN: 'the Greens', IND: 'an independent', KAP: 'Katter’s Australian Party', DEM: 'the Australian Democrats' })[p] || p;
  function pinnedSeat() {
    const seats = st.spot || [];
    return seats.find(x => x.i === st.pinnedSeat) || seats[0];
  }
  function seatDispatch() {
    const x = pinnedSeat();
    if (!x) return '';
    const history = x.h || [], previous = history.at(-2)?.v;
    const poll = x.v == null ? 'Outside the top two' : st.iron ? (x.v >= 50 ? 'Leading locally' : 'Trailing locally') : `${x.v.toFixed(1)}% local two-candidate share`;
    const move = !st.iron && x.v != null && previous != null ? ` · ${sgn(x.v - previous, 1)} pts since last reading` : '';
    const stateArt = STCOL[x.st]
      ? `<span class="seat-pin-art" aria-hidden="true" style="--s1:${STCOL[x.st][0]};--s2:${STCOL[x.st][1]}">${stMini(x.st)}<b>${esc(x.st)}</b></span>` : '';
    const mp = APP.seatMember(APP.D.seats[x.i]);
    const member = `<div class="seat-pin-member"><span class="seat-pin-face" style="border-color:${esc(mp.colour)}">${mp.photo ? `<img src="${esc(mp.photo)}" alt="">` : esc(inits(mp.name || 'MP'))}</span>
      <span><b>${esc(mp.name || 'Sitting member')}</b><small>${esc(mp.party)} · Sitting MP</small></span></div>`;
    return `<section class="seat-dispatch">${stateArt}<label><span class="kick">Watched seats</span><select data-seat-pin aria-label="Watched seats">${st.spot.map(seat => `<option value="${seat.i}"${seat.i === x.i ? ' selected' : ''}>${esc(seat.n)} · ${esc(seat.st)}</option>`).join('')}</select></label>
      <p><b>${esc(poll)}</b>${move}</p>${member}</section>`;
  }
  function seatCall(x) {
    if (!x) return '';
    return `<div class="seat-call" style="--seat-ink:${PC(x.win)}"><span class="kick">XYZ News · Watched seats</span><strong>${esc(x.n)}</strong><span>${esc(PN(x.win))} <b>${x.win === x.inc ? 'HOLD' : 'GAIN'}</b>${Number.isFinite(x.margin) ? ' · ' + x.margin.toFixed(1) + ' pt margin' : ''}</span></div>`;
  }
  function pinnedResult() {
    const seat = pinnedSeat();
    return seat && st.result?.spots?.find(x => x.n === seat.n && x.st === seat.st);
  }
  function turnLine(entry) {
    const w = entry.why;
    if (entry.phase !== 'CAMPAIGN') return '';
    if (entry.platBroke) return '<p class="turn-line">Breaking your platform promise cost you its vote and unity bonuses.</p>';
    if (entry.backflip) return `<p class="turn-line">Reversing your position on ${esc(C.stanceNames[entry.backflip] || entry.backflip)} cost you momentum and caucus support.</p>`;
    if (!w) return '';
    const factors = [[w.choice, 'Your choice'], [w.back, 'The rival response'], [w.news, 'The rest of the day’s news'], [w.polls, 'Polling variation']];
    const [value, subject] = factors.filter(([v]) => Number.isFinite(v)).sort((a,b) => Math.abs(b[0]) - Math.abs(a[0]))[0] || [];
    if (!value) {
      if (entry.promise) return `<p class="turn-line">This promise adds about $${entry.promise} billion to the campaign ledger.</p>`;
      return '';
    }
    const offset = entry.pd === 0 ? ', with other shifts cancelling it out' : Math.sign(entry.pd) !== Math.sign(value) ? ', although the overall poll moved the other way' : '';
    return `<p class="turn-line">${subject} ${value > 0 ? 'lifted' : 'lowered'} your seat projection${st.iron ? '' : ' by ' + Math.abs(value) + (Math.abs(value) === 1 ? ' seat' : ' seats')}${offset}.</p>`;
  }
  function ballotSlip(won, votes) {
    const share = Number.isFinite(votes);
    return `<section class="ballot-slip" style="--seat-ink:${PC(st.party)}"><span class="kick">Party room · Leadership ballot</span><strong>${share ? (won ? 'Leadership secured' : 'Challenge defeated') : (won ? 'Leadership retained' : 'Leader replaced')}</strong>${share ? `<div class="ballot-rule"><i style="width:${votes}%"></i></div><small>${Number(votes.toFixed(1))}% support · 50% required</small>` : ''}</section>`;
  }
  function spotRow(x) { const v = x.v, s2 = v == null ? '' : `${v.toFixed(1)}–${(100 - v).toFixed(1)}`;
    const f = (x.h.find(y => y.v != null) || {}).v, d = v != null && f != null ? v - f : null;
    return `<li class="spot ${v == null ? 'out' : v >= 50 ? 'up' : 'dn'}"><span class="sp-name"><b>${esc(x.n)}</b><small>${x.st} · held by ${PFULL(x.inc)}${d != null && Math.abs(d) >= 0.1 ? ` · <span class="${d > 0 ? 'up' : 'dn'}">${sgn(d, 1)} since the start</span>` : ''}</small></span><span class="sp-v">${v == null ? '<small>Not in the top two</small>' : `<b class="num">${s2}</b><small>${v >= 50 ? 'You lead' : 'You trail'}</small>`}</span></li>`; }
  function spotFig(n) { if (!st.spot || !st.spot.length) return '';
    return `<section class="cmp-fig">${fig(n, 'Seats to Watch', 'Local seat polls: your two-candidate share. Small samples, so allow five points either way.')}<ul class="cmp-spots">${st.spot.map(spotRow).join('')}</ul></section>`; }
  // ---- tips: what each part of the top bar means, on hover, focus or tap; and seat names on the map
  function tipText(k) {
    const L = E.ldrOf(st), g = E.ppGain(st), coa = st.party === 'LNP';
    const T = {
      bypoll: ['Your vote in the seat', st.by ? `Your two-candidate share in the ${st.by.seat} by-election poll. You started on ${st.by.m0.toFixed(1)}% and need more than 50% after preferences on polling day, after question 5. The reward is measured from your starting figure: every point of swing to you ${st.inc ? 'adds 3 Political Power for the campaign (up to 20)' : 'brings about 1.5 extra caucus votes to your leadership challenge (up to 12)'}. By-elections are local: they do not move your national vote.` : ''],
      pact: ['Coalition agreement', 'You lead the Coalition from the Nationals side, so the Liberal party room has to be kept on side too. City-friendly choices lift it; bush-first choices cost it. Under 25, Liberal MPs brief against you (unity −2 a turn) and run their own candidates in regional seats; back above 45 and they make peace. At 75 or more, the Liberal machine adds 5 Political Power each week.'],
      bytrack: ['The by-election', 'Five questions in the seat, then the count. Lose and the run ends.'],
      role: [E.role(st), st.phase === 'BYELECTION' ? `You do not have a seat in the House. Win the ${st.by.seat} by-election first${st.inc ? ', then the campaign begins' : ', then challenge for the leadership: the bigger your swing from the seat’s starting figure, the more caucus votes you start with'}.` : st.phase === 'SPILL' && !st.spillWon ? 'You are challenging for the leadership. Five questions, then a party-room ballot after question 4: you need 50% of the caucus votes.'
        : st.party === 'ALP' ? 'Labor governs, so you act: your choices are government decisions. Your rivals can only promise.' : coa ? 'The Coalition is the Opposition: you can only promise, so government actions on shared cards read as promises.'
        : st.party === 'KAP' ? 'Katter’s Australian Party starts from Kennedy alone and fields candidates nationwide. Forming majority government (76+ seats) is an arduous national climb.'
        : st.party === 'DEM' ? 'The Australian Democrats start from zero lower-house seats and run candidates nationwide. Turning a centre-ground watchdog revival into a 76-seat majority is an uphill climb.'
        : st.party === 'GRN' ? 'The Greens sit on the crossbench. You need inner-city seats, and in a hung parliament your support could decide who governs.' : st.party === 'IND' ? 'The teals are independents with no party machine. Every seat counts, and a hung parliament puts you in the room where it is decided.' : 'One Nation sits on the crossbench: you promise, and you can bargain your support.'],
      votes: ['Caucus votes', `Your share of the party room: ${Math.round(st.votes)}%. Deals with factions and the Nationals usually win the most votes, at a cost to unity. You need 50% at the ballot after question 4, or you go to the backbench. The spill does not move the polls while it runs; the change of leader reaches them once, when you win: a lift on 54% or more (bigger from 60%), a loss of votes if you scrape in on 53% or less.`],
      pp: ['Political Power', `The campaign’s currency. You earn ${g} a turn: 6 base, 1 more for every 20 points of unity, your leader’s bonus${st.unity >= 75 ? ', and 2 more for a united team' : ''}. Spend it on Campaign decisions below the card; some options cost it too. Decisions get weaker each time you reuse them.`],
      unity: ['Caucus unity', `How united your party room is, out of 100. It falls 1 a turn from campaign fatigue. At 75 or more, risky calls land more often, momentum gains get a bonus point and you earn 2 more Political Power. Under 40, leaks cost you votes and momentum every turn. Under 30, you get a one-turn warning to lift unity back to 30 or more, or face a snap leadership vote. Under 20, the caucus revolts.`],
      mom: ['Momentum', `From −10 to +10. Each point adds (or takes) a little of your vote every turn, and momentum fades a point a turn as the news moves on. It also sets the odds on momentum checks. Hold 6 or more while gaining ground and your campaign becomes a wave; fall to −5 while losing and it goes into freefall.`],
      vote: ['Your vote in the polls', `Your first-preference vote in the public poll average: ${st.poll.nat[st.party].toFixed(1)}%, ${sgn(st.poll.nat[st.party] - st.pollNat0[st.party], 1)} since the first poll. The polls are out by a hidden amount, revealed only on election night.`],
      stamina: ['Stamina', `The leader’s energy, out of 100. It falls 3 a turn on a normal tour and 7 on a hard pace. Below 30, your leader may fluff a line on camera, costing votes and momentum. A rest day restores it.`],
      nats: ['Nationals goodwill', `Coalition only. It rises when your choices help rural seats more than the inner city, and falls the other way. Below 25, the Nationals run against the Liberals in regional seats and split your vote. Back above 45 and they make peace.`],
      base: ['Your base', 'How strong you are in the outer suburbs, the bush and the inner city. Hold 2 points of support or more in one of them for three turns running and that base offers you a bonus card.'],
      tour: ['This week’s tour', `You are touring ${(st.tour || []).join(' and ')}${st.tourHard ? ' at a hard pace' : ''}. Your state-level gains there count half again, and you build a little support each day. A hard pace adds a point of momentum a day but burns more stamina. You pick again each week.`],
      pre: ['Early voting', 'In the final week early voting is open, so each day’s news reaches fewer undecided voters: everything you do counts for less, by up to half on the last day. An early-voting drive (from turn 16) banks more of your own vote ahead of time, so later bad news hurts you less.'],
      internal: ['Internal polling', 'Your own polling, far more accurate than the public polls. It appears in Fig. 1 while it lasts.'],
      track: ['The Campaign', `Turn ${Math.min(st.turn, st.T)} of ${st.T}: five weeks of five days. Diamonds are milestones, the big set pieces, and a rival answers each one. Each week ends with a weekend review and a new tour.`],
      spilltrack: ['The spill', 'Five questions. The ballot comes after question 4: you need 50% of the caucus votes to win the leadership.'],
      target: ['This week’s target', `${targetText(st.target)} Meet it by the end of the week for 10 Political Power and a point of momentum.`],
      ledger: ['The promise ledger', `Every spending promise adds to the bill: about $${Math.round(st.ledger.bn)} billion from ${st.ledger.n} promise${st.ledger.n === 1 ? '' : 's'} so far${st.ledger.plat ? `, of which your launch platform is $${Math.round(st.ledger.plat)} billion` : ''}. Promises on top of the platform: about $${Math.round(E.newBn(st))} billion. Past $${E.LEDGER.attack} billion of those your rivals will come after your costings; past $${E.LEDGER.ugly} billion without clean costings, the final days turn ugly. The Budget Office calls the whole bill fully funded up to $${E.AUDIT_T.ok} billion and a black hole past $${E.AUDIT_T.bad} billion.`],
      backflip: ['Backflips', `Taking the other side of an issue you have already taken a side on costs votes, momentum and unity. Your positions so far: ${Object.entries(st.stances).map(([k, v]) => (C.stanceNames[k] || k) + (v === '+' ? ' (for)' : ' (against)')).join(', ') || 'none yet'}.`]
    };
    return T[k];
  }
  const tipEl = document.createElement('div'); tipEl.className = 'cmp-tip'; tipEl.id = 'cmptip'; tipEl.setAttribute('role', 'tooltip'); tipEl.hidden = true; root.appendChild(tipEl);
  let tipFor = null;
  let tipAt = 0;
  function showTip(el, html) { tipFor = el; tipAt = Date.now(); tipEl.innerHTML = html; tipEl.hidden = false;
    const r = el.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 16); tipEl.style.maxWidth = w + 'px';
    const tw = tipEl.offsetWidth, th = tipEl.offsetHeight; let x = r.left + r.width / 2 - tw / 2; x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
    let y = r.bottom + 8; if (y + th > window.innerHeight - 8) y = Math.max(8, r.top - th - 8); tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; }
  function hideTip() { tipFor = null; tipEl.hidden = true; }
  // the election-night map is the sandbox’s: label its seats with what the count has shown so far, never the final result early
  function liveLab(i) { const s = APP.D.seats[i], LK = st && st.result && st.result.likely; if (!s) return '';
    const live = APP.replay && APP.replay.active(), done = live ? APP.replay.done() : null, lead = live ? APP.replay.lead() : null; let txt = 'Not counted yet';
    if (LK && (!live || (done && done.has(i)))) { const g = LK[i], w = E.keyOf(g); txt = `<span class="lt-w" style="--pc:var(--${APP.P[g].k})">${esc(APP.P[g].n)} ${s.inc === w ? 'hold' : 'gain from ' + esc(PN(s.inc))}</span>`; }
    else if (lead && lead.has(i)) { const g = lead.get(i); txt = `${esc(APP.P[g].n)} ahead · still counting`; }
    return `<b>${esc(s.n)} <small>${s.st}</small></b>${txt}`; }
  const tipHTML = el => { if (el.classList && el.classList.contains('cell') && el.dataset.i != null) return liveLab(+el.dataset.i); const k = el.dataset.tip; if (k) { const t = st && tipText(k); return t ? `<b>${esc(t[0])}</b>${esc(t[1])}` : ''; } const p = seatOf(el); return p ? p.dataset.lab || '' : ''; };
  const seatOf = el => { if (!el) return null; if (el.classList && el.classList.contains('cc')) return el; if (el.tagName === 'use') { const id = (el.getAttribute('href') || '').slice(1); return id ? MAPEL && MAPEL.querySelector('#' + id) : null; } return null; };
  const tipTarget = t => t && t.closest ? (t.closest('[data-tip]') || (t.closest('.cmp-geo') && (t.closest('use') || t.closest('.cc'))) || (t.closest('#cmpmapslot') && t.classList && t.classList.contains('cell') ? t : null)) : null;
  root.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = tipTarget(e.target); if (t && t !== tipFor) { const h = tipHTML(t); if (h) showTip(t, h); } else if (!t && tipFor) hideTip(); });
  root.addEventListener('pointerleave', hideTip);
  root.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) { const h = tipHTML(t); if (h) showTip(t, h); } else hideTip(); });
  root.addEventListener('click', e => { const t = tipTarget(e.target); if (!t) { if (tipFor && !tipEl.contains(e.target)) hideTip(); return; } if (tipFor === t && e.pointerType !== 'mouse' && Date.now() - tipAt > 400) { hideTip(); return; } const h = tipHTML(t); if (h) showTip(t, h); }, true);
  root.addEventListener('scroll', hideTip, { passive: true }); window.addEventListener('resize', hideTip);
  const targetText = t => !t ? 'No target this week.' : C.targets[t.k].replace('{v}', t.k === 'vote' ? t.v.toFixed(1) : t.v);
  // the change since the last turn, as a small arrow
  function trend(k) { const H = st.hist || []; if (H.length < 2) return ''; const a = H[H.length - 2][k], b = H[H.length - 1][k]; if (a == null || b == null || a === b) return '';
    return `<i class="trend ${b > a ? 'up' : 'dn'}" aria-label="${b > a ? 'up' : 'down'} since last turn">${b > a ? '▲' : '▼'}</i>`; }
  function hud() {
    const L = E.ldrOf(st), by = st.phase === 'BYELECTION', sp = st.phase === 'SPILL' || by, wk = st.T / 5, iron = !!st.iron;
    const when = by ? `By-election · question ${st.turn} of 5` : sp ? `Spill · question ${st.turn} of 5` : `Week ${Math.min(5, Math.ceil(st.turn / wk))} of 5`, wide = window.innerWidth > 860;
    const lab = (full, short) => `<small><span class="lf">${full}</span><span class="ls" aria-hidden="true">${short}</span></small>`;
    const mom = Math.max(-10, Math.min(10, st.mom));
    return `<div class="cmp-hud" style="--pc:${cardPC(L)}"><h2 id="cmp-title" class="sr" tabindex="-1">Campaign Mode</h2>
      <div class="hud-who">${photo(L.name, 'hud-ph')}<span class="hw-t" data-tip="role" tabindex="0" aria-describedby="cmptip"><small class="kick">${E.role(st)} · ${when}</small><b>${esc(L.name)}</b></span>
        <span class="hud-btns"><button type="button" class="hb" data-a="close" aria-label="Close Campaign Mode (your run is saved)">${ICON('close')}</button></span></div>
      <div class="hud-stats">${by ? `<span class="hs" data-tip="bypoll" tabindex="0" aria-describedby="cmptip">${SX('votes', 'hud')}${lab('Your vote in ' + esc(st.by.seat), 'Seat')}<b class="num ${st.by.m >= 50 ? 'good' : 'warn'}">${st.by.m.toFixed(1)}%</b><i class="meter" role="meter" aria-label="Your two-candidate vote in the seat" aria-valuemin="30" aria-valuemax="70" aria-valuenow="${st.by.m}"><i style="width:${Math.max(0, Math.min(100, (st.by.m - 30) * 2.5))}%"></i><i class="tick" style="left:50%"></i></i></span>` : sp ? `<span class="hs" data-tip="votes" tabindex="0" aria-describedby="cmptip">${SX('votes', 'hud')}${lab('Caucus votes', 'Votes')}<b class="num ${st.votes >= 50 ? 'good' : 'warn'}">${Math.round(st.votes)}%</b><i class="meter" role="meter" aria-label="Caucus votes" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(st.votes)}"><i style="width:${st.votes}%"></i><i class="tick" style="left:50%"></i></i></span>`
        : `<span class="hs" data-tip="pp" tabindex="0" aria-describedby="cmptip">${SX('pp', 'hud')}${lab('Political Power', 'Power')}<b class="num">${st.pp}${trend('pp')}</b><i class="meter pp segd" role="meter" aria-label="Political Power" aria-valuemin="0" aria-valuemax="20" aria-valuenow="${Math.min(20, st.pp)}"><i style="width:${Math.min(100, st.pp * 5)}%"></i></i><em>+${E.ppGain(st)} a turn</em></span>`}
        <span class="hs${!sp && st.specWarn ? ' spill-warn' : ''}" data-tip="unity" tabindex="0" aria-describedby="cmptip">${SX('unity', 'hud')}${lab('Caucus unity', 'Unity')}<b class="num ${st.unity < 20 || (!sp && st.specWarn) ? 'crit' : st.unity < 40 ? 'warn' : st.unity >= 75 ? 'good' : ''}">${Math.round(st.unity)}${sp ? '' : trend('u')}</b><i class="meter u segd" role="meter" aria-label="Caucus unity" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(st.unity)}"><i style="width:${st.unity}%"></i><i class="tick" style="left:20%"></i><i class="tick" style="left:30%"></i><i class="tick" style="left:40%"></i><i class="tick" style="left:75%"></i></i>${!sp && st.specWarn ? '<em class="u-warn" role="alert">Spill next turn: lift to 30+</em>' : ''}</span>
        <span class="hs" data-tip="mom" tabindex="0" aria-describedby="cmptip">${SX('mom', 'hud')}${lab('Momentum', 'Mtm.')}<b class="num ${st.mom > 0 ? 'good' : st.mom < 0 ? 'warn' : ''}">${sgn(st.mom, 0)}${sp ? '' : trend('m')}</b><i class="meter mom" role="meter" aria-label="Momentum" aria-valuemin="-10" aria-valuemax="10" aria-valuenow="${mom}"><i style="left:${mom < 0 ? 50 + mom * 5 : 50}%;width:${Math.abs(mom) * 5}%" class="${mom < 0 ? 'neg' : ''}"></i><i class="tick" style="left:50%"></i></i></span>
        <span class="hs vote" data-tip="vote" tabindex="0" aria-describedby="cmptip">${SX('poll', 'hud')}${lab('Your vote', 'Vote')}${(() => { const v = st.poll.nat[st.party], H = st.hist || [], f = H.length > 1 ? H[H.length - 2].v : v;
          return iron ? `<b class="num">~${Math.round(v)}%</b><em>Ironman: rough polls only</em>` : `<b class="num"><span class="anim" data-from="${f.toFixed(1)}" data-to="${v.toFixed(1)}">${v.toFixed(1)}</span>%${trend('v')}</b><em class="${v >= st.pollNat0[st.party] ? 'up' : 'dn'}">${sgn(v - st.pollNat0[st.party], 1)} since the first poll</em>`; })()}</span></div></div>
      <div class="cmp-hud2">${sp ? '' : `<details class="hud-more"${wide ? ' open' : ''}><summary>Stamina ${Math.round(st.stamina)}${st.nats != null ? ` · Nationals ${Math.round(st.nats)}` : ''}${st.pact != null ? ` · Coalition agreement ${Math.round(st.pact)}` : ''}${st.tour && st.tour.length ? ` · touring ${st.tour.join(', ')}` : ''}</summary><div class="hud-sub"><span class="hm" data-tip="stamina" tabindex="0" aria-describedby="cmptip">${SX('sta', 'sub')}<small>Stamina</small><i class="meter st" role="meter" aria-label="Stamina" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(st.stamina)}"><i style="width:${st.stamina}%" class="${st.stamina < 30 ? 'neg' : ''}"></i></i><b class="num">${Math.round(st.stamina)}</b></span>
        ${st.pact != null ? `<span class="hm" data-tip="pact" tabindex="0" aria-describedby="cmptip">${SX('pact', 'sub')}<small>Coalition agreement</small><i class="meter nt" role="meter" aria-label="Coalition agreement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(st.pact)}"><i style="width:${st.pact}%" class="${st.pact < 25 ? 'neg' : ''}"></i><i class="tick" style="left:25%"></i></i><b class="num">${Math.round(st.pact)}</b></span>` : ''}
        ${st.nats != null ? `<span class="hm" data-tip="nats" tabindex="0" aria-describedby="cmptip">${SX('pact', 'sub')}<small>Nationals goodwill</small><i class="meter nt" role="meter" aria-label="Nationals goodwill" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(st.nats)}"><i style="width:${st.nats}%" class="${st.nats < 25 ? 'neg' : ''}"></i><i class="tick" style="left:25%"></i></i><b class="num">${Math.round(st.nats)}</b></span>` : ''}
        <span class="hm base" data-tip="base" tabindex="0" aria-describedby="cmptip">${SX('base', 'sub')}<small>Your base</small>${['OUT', 'RUR', 'IN'].map(k => { const v = (st.base || {})[k] || 0; const won = (st.flags || []).includes('BASE_' + k), n = won ? 2 : Math.max(0, Math.min(2, Math.floor(v + 1e-9))); return `<span class="bm${won ? ' won' : ''}" title="${{ OUT: 'Outer suburbs', RUR: 'Rural', IN: 'Inner city' }[k]}: ${v.toFixed(1)} of 2 points. Hold 2 for three turns to unlock a bonus"><u>${{ OUT: 'Suburbs', RUR: 'Bush', IN: 'City' }[k]}</u><span class="pips">${won ? '✓' : [0, 1].map(j => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</span></span>`; }).join('')}</span>
        ${st.tour && st.tour.length ? `<span class="hm tour" data-tip="tour" tabindex="0" aria-describedby="cmptip">${SX('tour', 'sub')}<small>Touring${st.tourHard ? ' hard' : ''}</small><b>${st.tour.join(' · ')}</b></span>` : ''}
        ${E.banked(st) ? `<span class="hm pre" data-tip="pre" tabindex="0" aria-describedby="cmptip">${SX('votes', 'sub')}<small>Pre-poll open</small><b class="num">${Math.round(E.banked(st) * 100)}% of votes cast</b></span>` : ''}${st.bank ? `<span class="hm pre" data-tip="pre" tabindex="0" aria-describedby="cmptip">${SX('votes', 'sub')}<small>Your vote banked early</small><b class="num">${Math.round(st.bank * 100)}%</b></span>` : ''}
        ${st.internal >= st.turn ? `<span class="hm" data-tip="internal" tabindex="0" aria-describedby="cmptip"><small>Internal polling</small><b>${st.internal - st.turn + 1} turn${st.internal - st.turn ? 's' : ''} left</b></span>` : ''}
        ${targetStrip()}<span class="hm ledger" data-tip="ledger" tabindex="0" aria-describedby="cmptip">${SX('prom', 'sub')}<small>Promises</small><b class="num">${st.ledger.n} · $${Math.round(st.ledger.bn)}bn</b></span>
        ${Object.keys(st.stances).length ? `<span class="hm flips" data-tip="backflip" tabindex="0" aria-describedby="cmptip">${SX('pos', 'sub')}<small>Positions taken</small><b class="num">${Object.keys(st.stances).length}${st.backflips ? ` · ${st.backflips} backflip${st.backflips > 1 ? 's' : ''}` : ''}</b></span>` : ''}</div></details>`}
      ${track()}${moodRibbon()}</div>`;
  }
  // this week’s target as a strip under the turn track, with how close you are
  function targetStrip() { const t = st.target; if (!t) return '';
    const cur = t.k === 'seats' ? st.poll.seats[st.party] : t.k === 'vote' ? +st.poll.nat[st.party].toFixed(1) : t.k === 'mom' ? st.mom : Math.round(st.unity);
    const span = { seats: 6, vote: 2, mom: 6, unity: 25 }[t.k], f = Math.max(0, Math.min(1, (cur - (t.v - span)) / span)), ok = cur >= t.v, fmt = v => t.k === 'vote' ? (+v).toFixed(1) + '%' : t.k === 'mom' ? sgn(v, 0) : v;
    const goal = t.k === 'seats' ? `${t.v}+ seats` : t.k === 'vote' ? `${t.v.toFixed(1)}% vote` : t.k === 'mom' ? `momentum ${sgn(t.v, 0)}` : `unity ${t.v}+`;
    return `<span class="hm tgt-pill${ok ? ' ok' : ''}" data-tip="target" tabindex="0" aria-describedby="cmptip">${SX('tgt', 'sub')}<small>Target</small><b>${goal}</b><span class="tgt-bar" role="meter" aria-label="Progress to this week’s target" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(f * 100)}"><i style="width:${Math.round(f * 100)}%"></i></span><em>${ok ? 'On track ✓' : 'now ' + fmt(cur)}</em></span>`; }
  function chips(fx) {
    return fx.length ? `<ul class="cmp-fx">${fx.map(([l, v, good, k]) => `<li class="${good == null && k === 'sp' ? 'nil' : good ? 'good' : 'bad'}">${good == null && k === 'sp' ? TM(0) : TM(good ? 1 : -1)}${k === 'sp' || k === 'sh' || k === 'nb' ? kw(esc(l)) + (k === 'sh' ? ` (${v} turns)` : k === 'nb' ? ' +' + v : '') : `${kw(esc(l))} <b>${k === 'v' ? sgn(+v.toFixed(2), 2) : k === 'pf' ? sgn(v) + ' pts' : sgn(v)}</b>`}</li>`).join('')}</ul>` : '';
  }

  // ---- the campaign log: every turn, decision and its tone, with your poll seats and Political Power over time
  function campaignLog() {
    const L = (st.log || []).filter(e => e.phase === 'CAMPAIGN' || e.dec); if (!L.length) return '';
    return `<details class="cmp-log"><summary><span>Campaign log</span><small>${L.length} entries</small></summary>
      ${(() => { const H = st.hist || [], a = H[0], z = H[H.length - 1]; if (!a || !z) return ''; const ups = L.filter(e => e.tone === 'up').length, dns = L.filter(e => e.tone === 'dn').length;
        const cell = (t, x, y) => `<span><small>${t}</small><b class="num">${x} → ${y}</b><em class="${y > x ? 'up' : y < x ? 'dn' : ''}">${sgn(y - x, 0)}</em></span>`;
        return `<div class="log-stats">${st.iron ? '' : cell('Your seats in the polls', a.s, z.s)}${cell('Political Power', a.pp, st.pp)}<span><small>Good turns · bad turns</small><b class="num"><i class="up">${ups}</i> · <i class="dn">${dns}</i></b></span></div>`; })()}
      <ol class="log-list">${L.slice().reverse().map(e => `<li class="t-${e.tone || 'flat'}"><span class="lg-t">${e.deb ? 'Debate ' + e.deb.n + '/' + (e.deb.total || 4) : e.dec ? 'Decision' : e.interrupt ? 'Extra' : 'Turn ' + e.turn}</span><b>${esc(e.t)}</b>${e.opt ? `<small>${esc(e.opt)}</small>` : ''}${st.iron ? '' : `<em class="num">${e.pd > 0 ? '+' + e.pd : e.pd < 0 ? '−' + Math.abs(e.pd) : '±0'}</em>`}</li>`).join('')}</ol></details>`; }
  // why the seat count moved, in parts that add up to the change
  function whyBox(w) { const rows = [['Your choice', w.choice], ['Rivals answering back', w.back], ['The rest of the day’s news', w.news], ['The polls themselves', w.polls]].filter(([, v]) => v != null);
    const n = v => v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '±0';
    return `<details class="clip-why"><summary>Why did that happen?</summary><ul>${rows.map(([t, v]) => `<li class="${v > 0 ? 'up' : v < 0 ? 'dn' : ''}"><span>${t}</span><b class="num">${n(v)}</b></li>`).join('')}</ul>
      <p class="cmp-note">In seats. “The rest of the day’s news” is momentum, the national mood, your tour and anything that happened on its own. “The polls themselves” is the difference between the real shift and what this turn’s pollsters measured.</p></details>`; }
  // ---- the campaign desk
  // under an answer: whether it keeps or breaks a promise (your platform, or a side you have already taken) and whether it makes a new spending promise
  function optWarn(c, o) { if (!st || st.phase !== 'CAMPAIGN') return ''; const out = [], names = C.stanceNames || {};
    (o.st || '').split(' ').filter(Boolean).forEach(x => { const iss = x.slice(0, -1), sg = x.slice(-1), pl = st.platOn !== false && st.platSt ? st.platSt[iss] : null, prev = st.stances ? st.stances[iss] : null;
      if (pl && pl === sg) out.push(`<em class="oddsx ow keep">Keeps your platform promise on ${esc(names[iss] || iss)}</em>`);
      else if (pl && pl !== sg) out.push(`<em class="oddsx ow break">Breaks your platform promise on ${esc(names[iss] || iss)}: a backflip that wipes out your platform</em>`);
      else if (prev && prev !== sg) out.push(`<em class="oddsx ow flip">Backflip on ${esc(names[iss] || iss)}</em>`); });
    E.moodPreview(st, o).forEach(m => out.push(m.locked ? `<em class="oddsx ow mlock">Only the government can move ${esc(m.n)}</em>` : `<em class="oddsx ow mood ${m.good ? 'good' : 'bad'}">Mood${m.risky ? ', if it lands' : ''}: ${m.to ? `${esc(m.from)} → ${esc(m.to)}` : `Clears ${esc(m.from)}`}</em>`));
    if (E.offBrand(st.party, o)) out.push(`<em class="oddsx ow off">Off-brand for ${esc(E.offWho(st.party))}: vote gains cut by ${Math.round((1 - E.OFF_K) * 100)}% and caucus unity −${E.OFF_U}</em>`);
    return out.join(''); }
  // what kind of answer: a spending promise (with its rough cost), a position on an issue, or a campaign tactic
  function optKind(c, o) { const k = st && E.kindOf(st, c, o); if (!k) return '';
    const T = { promise: ['Promise · ' + (k.stated ? '' : 'about ') + '$' + k.bn + 'bn', 'New spending: it goes on your promise ledger'], position: ['Position', 'Takes a side on the issue, with no new spending'], tactic: ['Tactic', 'A campaign call: no new spending and no side taken on policy'] }[k.k];
    return `<span class="okind k-${k.k}" title="${T[1]}"><i aria-hidden="true"></i>${T[0]}</span>`; }
  function renderDesk() {
    const L = E.ldrOf(st);
    let main;
    if (fb) {
      const flips = fb.flips || [], N = APP.NATI, mine = g => C.PARTIES[st.party].g.includes(g) || (st.party === 'LNP' && g === N);
      const gain = flips.filter(f => mine(f[2])).length, loss = flips.filter(f => mine(f[1])).length;
      const wk = st.T / 5, tt = fb.turn, day = fb.phase === 'BYELECTION' ? `By-election · question ${tt} result` : fb.phase === 'SPILL' ? `Spill · question ${tt} result` : `Week ${Math.min(5, Math.ceil(tt / wk))} · day ${((tt - 1) % wk) + 1}`;
      const clipDate = fb.dec ? 'Campaign decision' : fb.card === 'PREP' ? 'Before the debate' : fb.deb ? (fb.deb.opener ? `The leaders’ debate · Question 1 of ${fb.deb.total || 4}` : fb.deb.n === (fb.deb.total || 4) ? 'The leaders’ debate · Final exchange' : `The leaders’ debate · Exchange ${fb.deb.n} of ${fb.deb.total || 4}`) : fb.interrupt ? 'Off the clock' : day;
      const debSum = (() => {
        if (!fb.deb) return '';
        const rn = esc(surname((E.incOf(fb.deb.rival) || { name: 'your rival' }).name));
        if (fb.deb.opener) {
          if (fb.deb.how === 'rng_ok') return `Your opening answer landed with the room, putting ${rn} on the back foot from the first question.`;
          if (fb.deb.how === 'rng_no') return `Your opening gamble fell flat in the room, letting ${rn} seize the early running.`;
          if (fb.deb.how === 'sig') return `Your signature opening set the terms of the night before ${rn} could settle.`;
          return fb.deb.win ? `The room leaned your way on the opening question, giving you the early edge over ${rn}.` : `${rn} had the sharper opening on energy, putting you on the back foot heading into the exchanges.`;
        }
        return `You ${C.debate.styleN[fb.deb.mine]}; ${rn} ${C.debate.styleN[fb.deb.theirs]}.${fb.deb.mine === fb.deb.theirs ? ' Same approach, so it came down to debate skill.' : ''}`;
      })();
      const nextQ = st.queue && st.queue[0];
      const debDone = !!(fb.deb && (fb.deb.ex === 3 || (!fb.deb.ex && fb.deb.n === 3)));
      const nextLbl = st.phase === 'FAILED' ? 'See what happened' : st.phase === 'ELECTION' ? 'On to election night' : fb.dec ? 'Back to the campaign' : (nextQ && st.deb && nextQ === st.deb.opener) ? 'Take the podium' : nextQ === 'DEB3' ? 'Final exchange' : (nextQ && /^DEB[12]$/.test(nextQ)) ? (fb.deb && fb.deb.opener ? 'Into the exchanges' : 'Next exchange') : debDone ? 'Back to the campaign' : 'Next turn';
      main = `<article class="cmp-clip t-${fb.tone || 'flat'}${fb.deb ? ' deb-clip' : ''}" style="--ec:${PC(st.party)}"><div class="clip-in"><span class="tone-glyph" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">${fb.tone === 'up' ? 'A good turn.' : fb.tone === 'dn' ? 'A bad turn.' : 'A neutral turn.'}</span><div class="clip-mast"><span class="xyzlogo">XYZ News</span><span class="clip-date">${clipDate}</span>${fb.deb ? `<span class="stamp ${fb.deb.win ? 'ok' : 'no'}">${fb.deb.opener ? (fb.deb.win ? 'Won the opener' : 'Lost the opener') : (fb.deb.win ? 'Won the exchange' : 'Lost the exchange')}</span>` : fb.ok === true ? '<span class="stamp ok">It landed</span>' : fb.ok === false ? '<span class="stamp no">It backfired</span>' : ''}${fb.backflip ? '<span class="stamp no">Backflip</span>' : ''}${fb.door === 'timeout' ? '<span class="stamp no">Walked away</span>' : ''}</div>
        ${!fb.dec && (fb.kind === 'promise' || fb.kind === 'position') ? `<p class="clip-kind k-${fb.kind}">${st.party === 'ALP' ? 'Government' : st.party === 'LNP' ? 'Opposition' : 'Crossbench'} ${fb.kind === 'promise' ? (st.party === 'ALP' ? 'commitment' : 'pledge') : 'position'}</p>` : ''}<h3 class="clip-hl" tabindex="-1">${esc(fb.dec ? fb.t : (fb.h || fb.t))}</h3>
        ${turnLine(fb)}
        ${fb.phase === 'SPILL' && (fb.shift != null || st.failWhy === 'spill') ? ballotSlip(fb.shift != null, st.votes) : fb.card === 'SPEC' && (st.failWhy === 'rolled' || fb.ok === true) ? ballotSlip(fb.ok === true) : ''}
        <div class="clip-play${fb.opt ? '' : ' solo'}">${fb.opt ? `<p class="clip-you"><span class="kick">You played</span><span class="cy-t">${esc(fb.opt)}</span><span class="cy-pip" aria-hidden="true"></span></p>` : ''}${(() => { if (fb.phase === 'BYELECTION') { const m = fb.by && fb.by.res != null ? fb.by.res : fb.bym; return m == null ? '' : `<p class="pd ${m >= 50 ? 'up' : 'dn'}"><b class="num">${m.toFixed(1)}%</b> ${fb.by && fb.by.res != null ? 'Your final two-candidate vote in ' : 'Your two-candidate vote in the latest poll of '}${esc(st.by.seat)}</p>`; }
          if (fb.phase === 'SPILL') return '';
          const d = fb.pd || 0, n = Math.abs(d), w = n === 1 ? 'seat' : 'seats';
          if (st.iron) return d > 0 ? '<p class="pd up"><b class="num">▲</b> The polls moved your way</p>' : d < 0 ? '<p class="pd dn"><b class="num">▼</b> The polls moved against you</p>' : '<p class="pd"><b class="num">–</b> No clear change in the polls</p>';
          return d > 0 ? `<p class="pd up"><b class="num">+${n}</b> You gain ${n} ${w} in the latest poll</p>` : d < 0 ? `<p class="pd dn"><b class="num">−${n}</b> ${n} ${w} swing${n === 1 ? 's' : ''} away from you in the latest poll</p>` : '<p class="pd"><b class="num">±0</b> No change in your seat count in the latest poll</p>'; })()}</div>
        ${fb.deb ? debWorm() : ''}${debSum ? `<p class="clip-deb">${debSum}</p>` : ''}${chips(fb.fx || [])}
        ${fb.rival ? `<p class="clip-rival" style="--rc:${PC(fb.rival.p)}">${fb.rival.who ? `<span class="cr-pic" aria-hidden="true">${matePic(fb.rival.who, fb.rival.p, 'sm')}</span>` : ''}<span class="cr-t"><span class="kick">Meanwhile</span> ${fb.rival.x ? `${esc(fb.rival.who)} chose: ${esc(fb.rival.x)}` : esc(fb.rival.t)} </span><b class="cr-v pcv" style="--c:${PC(fb.rival.p)}"><small>${PN(fb.rival.p)}</small>${sgn(fb.rival.amt, 2)}</b></p>` : ''}
        ${fb.endorse ? `<p class="clip-end"><span class="kick">Endorsed</span> ${fb.endorse.map(esc).join(' · ')}</p>` : ''}
        ${fb.promise ? `<p class="clip-dim">A spending promise: ${fb.promiseStated ? '' : 'about '}$${fb.promise} billion. The ledger now stands at about $${Math.round(st.ledger.bn)} billion.</p>` : ''}
        ${fb.eff && fb.eff < 1 ? `<p class="clip-dim">Used before, so it works ${Math.round(fb.eff * 100)}% as well this time.</p>` : ''}
        ${fb.by && fb.by.res != null ? byTab(fb.by) : ''}
        ${fb.banked ? `<p class="clip-dim">About ${fb.banked}% of your vote was already banked at pre-poll, so the damage was smaller than it would have been.</p>` : ''}
        ${(fb.notes || []).length ? `<ul class="cmp-notes">${fb.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <div class="clip-flips">
          ${fb.why && !st.iron ? whyBox(fb.why) : ''}</div>
        <button type="button" class="cmp-go" data-a="next">${nextLbl} <span class="go-ar" aria-hidden="true">→</span></button></div></article>`;
    } else {
      const c = E.cardFor(st), tag = c.tag, shown = c.opts.filter(o => !o.timeout), mt = E.milestoneTurns(st.T);
      const tom = st.phase === 'CAMPAIGN' && !c.door && !c.deb && !/^DEB/.test(c.id) && st.miles[st.turn + 1] ? (st.turn + 1 === mt[3] ? 'The Leaders’ Debate' : (E.cardFor({ ...st, cur: st.miles[st.turn + 1], queue: [] }) || {}).t) : null;
      const kick = c.k || (st.phase === 'SPILL' ? (c.ballot ? 'The ballot · you need 50%' : 'Leadership spill') : c.mile ? 'Campaign milestone' : c.req ? 'Consequences' : c.party ? C.PARTIES[c.party].n + ' only' : 'On the trail');
      const ftLeft = st.phase === 'SPILL' ? `Spill · question ${st.turn} of 5` : st.phase === 'BYELECTION' ? `By-election · question ${st.turn} of 5` : c.deb ? (c.debOpener ? `Debate night · opening question` : c.deb === (c.debTotal || 4) ? `Debate night · final exchange` : `Debate night · exchange ${c.deb} of ${c.debTotal || 4}`) : `Week ${Math.min(5, Math.ceil(st.turn / (st.T / 5)))} · day ${((st.turn - 1) % (st.T / 5)) + 1}`;
      main = `<section class="cmp-play">${tom ? `<p class="cmp-tomorrow"><span class="kick">Tomorrow</span> <b>${esc(tom)}</b> <small>a milestone day</small></p>` : ''}${(() => { evc = evKind(c, tag); return ''; })()}<article class="cmp-card ev${c.mile && !c.deb ? ' mile' : ''}${c.debOpener ? ' deb-open' : ''}${c.ballot ? ' ballot' : ''}${c.door ? ' door' : ''}${c.deb ? ' deb' : ''}" style="--ec:${evc.col}"><div class="ev-in"><header class="ev-hd"><span class="ev-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${evc.ic}</svg></span><div class="ev-ht"><div class="kick"><span class="rolep">${esc(c.role)}</span>${kick}<span class="ev-iss">${esc(evc.n)}</span></div></div></header>
        ${c.deb && st.deb ? debStage(c.deb, c) : evArt(c, tag)}<div class="ev-body"><h3 tabindex="-1">${esc(c.t)}</h3><p class="q">${esc(c.q || 'Where do you stand?')}</p></div>${c.door && prefs.timers ? `<div class="door-timer" role="timer" aria-label="Time to answer"><span class="dt-ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="dt-bg" cx="20" cy="20" r="17"/><circle class="dt-arc" cx="20" cy="20" r="17"/></svg><b id="doorsec">10</b></span><span class="dt-lab">seconds to answer, or you walk away</span><button type="button" class="cmp-link" data-a="notimer">Turn off timers</button></div>` : ''}<footer class="ev-ft"><span>${ftLeft}</span><span class="cmp-keys" aria-hidden="true">Keys <kbd>A</kbd>–<kbd>${LET[shown.length - 1]}</kbd></span><span>${st.phase === 'CAMPAIGN' ? `Turn ${String(st.turn).padStart(2, '0')}/${st.T}` : ''}</span></footer></div></article>
        <div class="cmp-hand${c.debOpener ? ' deb-open-hand' : ''}" style="--ec:${evc.col}"><p class="hand-lab" aria-hidden="true">${c.debOpener ? 'Opening answer' : c.deb ? 'Your answer' : 'Your hand'} <span>· play a card</span></p><div class="cmp-opts" data-n="${shown.length}" role="group" aria-label="Your answers">${shown.map((o, k) => {
          const pr = o.rng ? E.chance(st, o.rng, o.tag || tag) : null, dis = o.cost && st.pp < o.cost, MV = { a: ['Attack', '<path class="k" d="M5 19L19 5M13 5h6v6"/>'], d: ['Detail', '<path class="k" d="M5 7h14M5 12h14M5 17h9"/>'], z: ['One-liner', '<path class="k" d="M13 3L5 14h6l-1 7 8-11h-6z"/>'] }[o.deb];
          const kd = E.kindOf(st, c, o); return `<button type="button" class="cmp-opt${o.only ? ' special' : ''}${MV ? ' mv mv-' + o.deb : ''}${kd ? ' k-' + kd.k : ''}" data-opt="${o.i}" aria-keyshortcuts="${LET[k]} ${k + 1}"${dis ? ' disabled' : ''}><span class="ol">${LET[k]}</span>${MV ? `<span class="mv-k"><svg viewBox="0 0 24 24" aria-hidden="true">${MV[1]}</svg>${MV[0]}</span>` : ''}<span class="ot">${optKind(c, o)}${esc(o.x)}${pr != null ? `<em class="oddsx odds ${pr >= 0.6 ? 'hi' : pr >= 0.4 ? 'mid' : 'lo'}"><span class="og" aria-hidden="true"><i style="width:${Math.round(pr * 100)}%"></i></span>${Math.round(pr * 100)}% chance it lands · on ${o.rng.k === 'd' ? 'debate skill' : o.rng.k === 'u' ? `${SX('unity', 'in')}caucus unity` : `${SX('mom', 'in')}momentum`}</em>` : ''}${o.cost ? `<em class="oddsx">Costs ${SX('pp', 'in')}${o.cost} Political Power</em>` : ''}${o.only ? `<em class="oddsx">Only ${esc(surname(L.name))} would say this</em>` : ''}${optWarn(c, o)}</span></button>`; }).join('')}</div></div></section>`;
    }
    const decs = st.phase === 'CAMPAIGN' ? E.decisionsFor(st) : null, decN = decs && !fb ? decs.filter(d => d.can).length : 0;
    updateDeskRegion('hud', hud());
    updateDeskRegion('turn', main);
    updateDeskRegion('seat', st.phase === 'CAMPAIGN' ? seatDispatch() : '');
    updateDeskRegion('ticket', ticketPanel());
    updateDeskRegion('log', campaignLog());
    updateDeskRegion('run', runPanel(L));
    deskAside.dataset.rt = rtab();
    updateDeskRegion('head', st.iron ? `<section class="cmp-fig">${fig(1, 'The Polls, Roughly', 'Ironman: no pollster table, no seat map, no exact numbers.')}${ironPoll()}</section>
        <section class="cmp-fig">${fig(2, 'The National Mood', 'What each mood does, and whether it helps or hurts you.')}${spiritRows()}</section>`
        : `${st.phase === 'SPILL' ? caucusFig() : ''}<section class="cmp-fig rt-head">${fig(st.phase === 'SPILL' ? 2 : 1, 'The Latest Polls, as Seats', 'Each pollster leans a little; the real result is counted on election night.')}${seatbar(st.poll.seats, st.poll0)}</section>
        <div class="rt-tabs" role="tablist" aria-label="Campaign data">${RTABS.map(([k, n]) => `<button type="button" role="tab" class="rt-tab${rtab() === k ? ' on' : ''}" data-rt="${k}" aria-selected="${rtab() === k}">${n}</button>`).join('')}</div>`);
    deskTabs.clear();
    showDeskTab();
    updateDeskRegion('drawer', decs ? decDrawer(decs, decN) : '');
  }

  // Comment anchors keep the existing grid children, CSS selectors and tab order intact.
  let deskAside;
  const deskRegions = new Map(), deskTabs = new Map();
  function mountDesk() {
    inn.innerHTML = `<div class="cmp-game"><!--hud--><div class="cmp-grid"><div class="cmp-left"><!--turn--><!--seat--><!--ticket--><!--log--><!--run--></div><aside class="cmp-right"><!--head--><!--tab--></aside></div><!--drawer--></div>`;
    deskAside = inn.querySelector('.cmp-right');
    const anchors = document.createTreeWalker(inn, NodeFilter.SHOW_COMMENT);
    for (let end; (end = anchors.nextNode());) deskRegions.set(end.data, { end, nodes: [] });
  }
  function updateDeskRegion(name, html) {
    const region = deskRegions.get(name);
    if (region.html === html) return;
    const range = document.createRange();
    range.setStartBefore(region.end);
    const fragment = range.createContextualFragment(html);
    // Local poll readings change frequently. Keep the selector and its keyboard focus.
    const seat = name === 'seat' && region.nodes[0];
    if (seat && fragment.firstElementChild && seat.querySelector('label').isEqualNode(fragment.querySelector('label'))) {
      const fresh = fragment.firstElementChild;
      for (const selector of ['.seat-pin-art', 'p', '.seat-pin-member']) {
        const before = seat.querySelector(selector), after = fresh.querySelector(selector);
        if (before && after && !before.isEqualNode(after)) before.replaceWith(after);
        else if (before && !after) before.remove();
        else if (!before && after) seat.insertBefore(after, selector === '.seat-pin-art' ? seat.firstChild : null);
      }
    } else {
      region.nodes.forEach(node => node.remove());
      region.nodes = Array.from(fragment.childNodes);
      region.end.before(fragment);
    }
    region.html = html;
  }
  function deskPanel(tab) {
    switch (tab) {
      case 'map': return `<section class="cmp-fig rt-p rt-glance"><div class="glance"><div class="gl-map"><div id="cmpmapslot"></div></div></div><p class="cmp-note rt-mapnote">Tap or hover over a seat for its name; seats that changed hands this turn flash.</p></section>`;
      case 'vote': return `<section class="cmp-fig rt-p rt-glance">${glance({ seats: st.poll.seats, nat: st.poll.nat, central: st.poll.central, inner: null, innerLab: '', chamberCap: 'Solid: seats in the poll. Faded: the 2025 result.' })}</section>`;
      case 'polls': return `<section class="cmp-fig rt-p rt-polls">${pollTable()}</section>`;
      case 'sen': return `<section class="cmp-fig rt-p rt-sen">${senateLivePanel()}</section>`;
      case 'trail': return `<div class="rt-p rt-trail">${spotFig(0)}<section class="cmp-fig">${fig(0, 'The National Mood', 'What each mood does, and whether it helps or hurts you.')}${spiritRows()}</section></div>`;
    }
  }
  function showDeskTab() {
    const tab = rtab();
    if (!st.iron && !deskTabs.has(tab)) deskTabs.set(tab, deskPanel(tab));
    updateDeskRegion('tab', st.iron ? '' : deskTabs.get(tab));
  }
  // campaign decisions live in a drawer on the right edge, with a tab that is always on screen
  let decOpen = false, decCat = 'all';
  const DEC_CATS = [
    { k: 'ticket', n: 'Your ticket', short: 'Ticket' },
    { k: 'field', n: 'Voters & field', short: 'Voters' },
    { k: 'media', n: 'Media & mood', short: 'Media' },
    { k: 'party', n: 'Party & war room', short: 'Party' }
  ];
  const DEC_CAT_MAP = {
    DEC_TEAM_DEP: 'ticket', DEC_TEAM_TRE: 'ticket',
    DEC_MORTGAGE_BLITZ: 'field', DEC_REGIONAL_CONVOY: 'field', DEC_PREFERENCE_DEAL: 'field', DEC_EARLY_VOTE: 'field',
    DEC_ALP_DELIVERY: 'field', DEC_ONP_JOYCE_RALLY: 'field', DEC_GRN_DOORS: 'field', DEC_GRN_YOUTH: 'field',
    DEC_IND_LOCAL: 'field', DEC_IND_TOWNHALL: 'field', DEC_KAP_NATIONAL_FIELD: 'field', DEC_KAP_BUSH_BLITZ: 'field',
    DEC_DEM_FIELD: 'field', DEC_DEM_MODERATES: 'field',
    DEC_MEDIA_BLITZ: 'media', DEC_ATTACK_SATURATION: 'media', DEC_FISCAL_RESTRAINT: 'media', DEC_ALT_BUDGET: 'media', DEC_CYNICISM_RESET: 'media',
    DEC_KAP_BRADFIELD: 'media', DEC_DEM_WATCHDOG: 'media',
    DEC_REST_DAY: 'party', DEC_UNITY_SUMMIT: 'party', DEC_INTERNAL_POLL: 'party',
    DEC_LNP_NATS_PACT: 'party', DEC_NATS_PEACE: 'party', DEC_ONP_VETTING_SWEEP: 'party'
  };
  const decCatOf = d => d.cat || DEC_CAT_MAP[d.id] || (d.party ? 'field' : 'party');
  function decRec(d) {
    if (!st || !d.can || fb) return '';
    if (d.id === 'DEC_UNITY_SUMMIT' && st.unity < 45) return 'Unity is low';
    if (d.id === 'DEC_REST_DAY' && st.stamina < 45) return 'Stamina is low';
    if (d.id === 'DEC_FISCAL_RESTRAINT' && st.spirits.includes('RBA_485_SQUEEZE')) return 'Eases rate squeeze';
    if (d.id === 'DEC_ALT_BUDGET' && (st.spirits.includes('SHOW_US_THE_PLAN') || st.spirits.includes('BLACK_HOLE_STORIES'))) return 'Shores up your plan';
    if (d.id === 'DEC_CYNICISM_RESET' && (st.spirits.includes('ANTI_ESTABLISHMENT_CYNICISM') || st.spirits.includes('THROW_THE_BUMS_OUT'))) return 'Eases voter cynicism';
    if (d.id === 'DEC_MORTGAGE_BLITZ' && st.party === 'ALP' && st.spirits.includes('HOUSING_SHORTFALL_400K') && !st.flags.includes('MORTGAGE_BLITZ')) return 'Targets housing mood';
    if (d.id === 'DEC_PREFERENCE_DEAL' && st.party === 'LNP' && st.spirits.includes('THREE_WAY_RIGHT_FRACTURE')) return 'Tightens right prefs';
    if (d.id === 'DEC_MEDIA_BLITZ' && st.mom <= -2) return 'Rebuilds momentum';
    if (d.id === 'DEC_TEAM_TRE' && (E.newBn(st) >= 18 || (st.ledger && st.ledger.bn >= 60))) return 'Trims costings risk';
    if (d.id === 'DEC_NATS_PEACE' && ((st.nats != null && st.nats < 35) || (st.pact != null && st.pact < 35))) return 'Calms Coalition rift';
    if (d.id === 'DEC_LNP_NATS_PACT' && st.nats != null && st.nats < 45) return 'Steadies Nationals';
    if (d.id === 'DEC_EARLY_VOTE' && st.turn >= 16 && st.turn <= 21) return 'Pre-poll window open';
    return '';
  }
  function decDrawer(decs, n) {
    const groups = DEC_CATS.map(g => {
      const items = decs.filter(d => decCatOf(d) === g.k).slice().sort((a, b) => (decRec(b) ? 1 : 0) - (decRec(a) ? 1 : 0) || a.cost - b.cost);
      const ready = fb ? 0 : items.filter(d => d.can).length;
      return { ...g, items, ready };
    }).filter(g => g.items.length);
    if (decCat !== 'all' && !groups.some(g => g.k === decCat)) decCat = 'all';
    const decBtn = d => {
      const rec = decRec(d);
      let badgeCls = 'ok', badgeTxt = `Ready · ${d.left} use${d.left > 1 ? 's' : ''} left`;
      if (d.left <= 0) { badgeCls = 'off'; badgeTxt = 'Used up'; }
      else if (d.from && st.turn < d.from) { badgeCls = 'lock'; badgeTxt = `Opens turn ${d.from}`; }
      else if (d.wait > 0) { badgeCls = 'cd'; badgeTxt = `Cooldown: ${d.wait} turn${d.wait > 1 ? 's' : ''}`; }
      else if (st.pp < d.cost) { badgeCls = 'pp'; badgeTxt = `Need ${d.cost - st.pp} more PP`; }
      const effTxt = d.eff < 1 && d.left > 0 ? `<span class="dc-eff">${Math.round(d.eff * 100)}% strength</span>` : '';
      return `<button type="button" class="cmp-dec${rec ? ' rec' : ''}" data-dec="${d.id}"${d.can && !fb ? '' : ' disabled'}><span class="dc-top"><b>${esc(d.n)}</b><em class="num dc-cost">${SX('pp')}${d.cost}</em></span>${rec ? `<em class="dc-rec">Recommended now: ${esc(rec)}</em>` : ''}<span>${kw(esc(d.d))}</span><small class="dc-st"><span class="dc-pill ${badgeCls}">${badgeTxt}</span>${effTxt}</small></button>`;
    };
    const tabs = `<div class="dd-tabs" role="tablist" aria-label="Decision categories"><button type="button" role="tab" class="dd-tab${decCat === 'all' ? ' on' : ''}" data-dcat="all" aria-selected="${decCat === 'all'}">All${n ? `<small class="num">${n}</small>` : ''}</button>${groups.map(g => `<button type="button" role="tab" class="dd-tab${decCat === g.k ? ' on' : ''}${g.ready ? ' has' : ''}" data-dcat="${g.k}" aria-selected="${decCat === g.k}">${esc(g.short)}${g.ready ? `<small class="num">${g.ready}</small>` : ''}</button>`).join('')}</div>`;
    const body = groups.map(g => `<section class="dec-grp" data-dgrp="${g.k}" aria-labelledby="decg-${g.k}"${decCat !== 'all' && decCat !== g.k ? ' hidden' : ''}><header class="dg-hd"><h3 id="decg-${g.k}">${esc(g.n)}</h3><span class="dg-meta num${g.ready ? ' has' : ''}">${g.ready ? `${g.ready} ready` : `${g.items.length} ${g.items.length === 1 ? 'option' : 'options'}`}</span></header><div class="dg-items">${g.items.map(decBtn).join('')}</div></section>`).join('');
    return `<button type="button" class="dec-tab${decOpen ? ' on' : ''}${n ? ' has' : ''}" data-a="decs" aria-expanded="${decOpen}" aria-controls="cmpdecs"><span class="dt-pp">${SX('pp')}</span><span class="dt-t">Decisions</span>${n ? `<b class="dt-n" aria-label="${n} affordable">${n}</b>` : ''}</button>
      <button type="button" class="dec-scrim${decOpen ? ' open' : ''}" data-a="decs" tabindex="-1" aria-hidden="true"></button>
      <aside id="cmpdecs" class="dec-drawer${decOpen ? ' open' : ''}" aria-label="Campaign decisions"${decOpen ? '' : ' inert'}><header class="dd-hd"><div><span class="kick">Campaign decisions</span><b class="dd-pp">${SX('pp', 'in')}${st.pp} Political Power to spend</b>${n ? `<small>${n} you can afford now</small>` : ''}</div><button type="button" class="dd-x" data-a="decs" aria-label="Close campaign decisions">${ICON('close')}</button></header>${tabs}
      ${fb ? '<p class="dd-wait">Finish reading the news, then come back to spend your Political Power.</p>' : st.queue && st.queue.length ? '<p class="dd-wait">Answer this question first: decisions open between scheduled events.</p>' : st.revolt ? '<p class="dd-wait">The party room is in revolt: settle it before spending Political Power.</p>' : ''}<div class="dec-list">${body}</div></aside>`; }
  function setDecs(v) { decOpen = v; const d = inn.querySelector('.dec-drawer'), t = inn.querySelector('.dec-tab'), sc = inn.querySelector('.dec-scrim'); if (!d) return;
    d.classList.toggle('open', v); sc && sc.classList.toggle('open', v); if (v) d.removeAttribute('inert'); else d.setAttribute('inert', ''); if (t) { t.classList.toggle('on', v); t.setAttribute('aria-expanded', v); }
    if (v) { const x = d.querySelector('.dd-x'); if (x) setTimeout(() => x.focus({ preventScroll: true }), 60); } else if (t) t.focus({ preventScroll: true }); }
  function setDecCat(k) { decCat = k || 'all'; const d = inn.querySelector('.dec-drawer'); if (!d) return;
    d.querySelectorAll('.dd-tab').forEach(x => { const on = x.dataset.dcat === decCat; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    d.querySelectorAll('.dec-grp').forEach(s => { s.hidden = decCat !== 'all' && s.dataset.dgrp !== decCat; });
    const list = d.querySelector('.dec-list'); if (list) list.scrollTop = 0; }
  // event cards: each issue has its own frame colour and icon; doorstops, debates, milestones and the party room have theirs
  let evc = null;
  const EVI = { mic: '<path class="k" d="M12 4.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V7A2.5 2.5 0 0 1 12 4.5zM7 11.5a5 5 0 0 0 10 0M12 16.5v3M9 19.5h6"/>', warn: '<path class="k" d="M12 4.5l8 14H4zM12 10v4M12 16.4v.2"/>',
    globe: '<circle class="k" cx="12" cy="12" r="7.5"/><path class="k" d="M4.5 12h15M12 4.5c2.6 2.6 2.6 12.4 0 15M12 4.5c-2.6 2.6-2.6 12.4 0 15"/>', star: '<path class="k" d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"/>',
    ballot: '<path class="k" d="M5 11.5h14v8H5zM8.5 11.5V5h7v6.5M10 8.3l1.3 1.2 2.4-2.6"/>', people: '<circle class="k" cx="9" cy="8.5" r="2.3"/><circle class="k" cx="15.5" cy="9" r="2"/><path class="k" d="M4.5 18.5c0-3 2-5 4.5-5s4.5 2 4.5 5M13 14c2.6-.6 5.5 1.2 5.5 4.5"/>',
    pin: '<path class="k" d="M12 20s-5.5-5.3-5.5-9.5a5.5 5.5 0 0 1 11 0C17.5 14.7 12 20 12 20z"/><circle class="k" cx="12" cy="10.5" r="2"/>', bars: '<path class="k" d="M5 19.5h14M7 17.5v-5M11 17.5v-9M15 17.5v-6M19 17.5V6"/>',
    podium: '<path class="k" d="M6 19.5h12M8 19.5v-7h8v7M10 12.5V9h4v3.5M12 9V5.5"/><circle class="k" cx="12" cy="5" r="1"/>' };
  function evKind(c, tag) { const SI = C.spiritIcon || {};
    const T = { COST_OF_LIVING: ['Cost of living', '#d0622c', SI.RBA], HOUSING: ['Housing', '#7a5aa8', SI.HOUSING], ENERGY: ['Energy', '#c08a12', SI.GRID], HEALTH: ['Health', '#1f8a7a', SI.MEDICARE], ECONOMY: ['Economy', '#2f6ea8', EVI.bars],
      TAX: ['Tax', '#5c7a2f', SI.TAX], NATIONAL_SECURITY: ['Defence', '#33456b', SI.AUKUS], MIGRATION: ['Migration', '#8a5a2f', EVI.globe], CRISIS: ['Crisis', '#b02a30', EVI.warn], PREFS: ['Preferences', '#3f8a3a', EVI.ballot], IR: ['Workplace', '#6a6458', EVI.people] };
    if (c.deb) return { n: c.debOpener ? 'Opening question' : 'The debate', col: '#2c2c2a', ic: EVI.podium }; if (c.door) return { n: 'Doorstop', col: '#b02a30', ic: EVI.mic };
    if (st.phase === 'SPILL' || c.ballot) return { n: 'Party room', col: PC(st.party), ic: EVI.ballot }; if (st.phase === 'BYELECTION') return { n: 'By-election', col: PC(st.party), ic: EVI.pin };
    const t = T[tag]; if (c.mile) return { n: t ? t[0] : 'Milestone', col: '#9a7414', ic: EVI.star };
    return t ? { n: t[0], col: t[1], ic: t[2] || EVI.pin } : { n: 'On the trail', col: PC(st.party), ic: EVI.pin }; }
  // the card’s picture: a sourced photo for this question or its topic when there is one, otherwise the issue’s own engraved art
  const PHOTOS = window.CAMPAIGN_PHOTOS || { tags: {}, cards: {} };
  // which shared photo slot a question belongs to: its own topic, or where it happens (doorstop, party room, by-election, world news)
  function photoSlot(c, tag) {
    if (c.deb) return null; if (c.door) return 'DOORSTOP';
    if (st.phase === 'SPILL' || c.ballot) { const L0 = E.ldrOf(st), k = st.party === 'LNP' ? (L0 && L0.sb === 'Nationals' ? 'NAT' : 'LIB') : { ALP: 'ALP', ONP: 'ONP', GRN: 'GRN' }[st.party]; return k ? 'PARTY_ROOM_' + k : null; }
    if (st.phase === 'BYELECTION') return 'BY_ELECTION'; if (c.id === 'WORLD') return 'WORLD';
    return tag || 'ON_THE_TRAIL'; }
  const photoFig = ph => `<figure class="ev-art ph"><img src="${esc(ph.src)}" alt="${esc(ph.alt || '')}" style="object-position:${esc(ph.pos || '50% 50%')}" decoding="async" fetchpriority="high"></figure>`;
  function evArt(c, tag) { const own = (PHOTOS.cards || {})[c.photo || c.id] || (c.photo && (PHOTOS.tags || {})[c.photo]); if (own && own.src) return photoFig(own);
    const Lr = E.ldrOf(st), who = c.only && Lr && c.only === Lr.id ? Lr.name : c.mate && Lr ? (st.team && st.team.dep) || (Lr.mates || [])[0] : null;
    if (who) { const art = (window.CARD_ART || {})[who], p = APP.phOf(who), src = art && art.src ? art.src : p && !/^data:image\/svg/.test(p) ? p : null;
      if (src) { const pos = art && art.src === src && art.pos ? art.pos : '50% 18%';
        return `<div class="ev-art gen lc${c.mate ? ' mt' : ''}" aria-hidden="true"><span class="ea-rays"></span><span class="lc-card"><img src="${esc(src)}" alt="" loading="lazy" style="object-position:${esc(pos)}"><span class="lc-band">${esc(c.mate ? 'Running mate' : PN(st.party))}</span></span><span class="lc-k">${c.mate ? 'Your deputy' : 'Only you get this one'}</span><span class="ea-word">${esc(who.split(' ').slice(-1)[0])}</span></div>`; } }
    const sp = (PHOTOS.tags || {})[photoSlot(c, tag)]; if (sp && sp.src) return photoFig(sp);
    const where = st.phase === 'BYELECTION' && st.by ? st.by.seat : st.phase === 'SPILL' ? 'The Party Room' : c.deb ? '' : (st.tour && st.tour.length ? st.tour.join(' · ') : '');
    return `<div class="ev-art gen" aria-hidden="true"><span class="ea-rays"></span><span class="ea-med"><svg viewBox="0 0 24 24">${evc.ic}</svg></span><span class="ea-word">${esc(evc.n)}</span>${where ? `<span class="ea-where">${esc(where)}</span>` : ''}</div>`; }
  // the audience worm: one wandering line through the debate questions so far, above the line when the room is with you
  function debWorm() {
    const logs = (st.log || []).filter(e => e.deb), res = logs.map(e => e.deb.win); if (!res.length) return '';
    const hasOp = !!(st.deb && st.deb.opener) || logs.some(e => e.deb.opener);
    const tot = (st.deb && st.deb.total) || (hasOp || res.length > 3 ? 4 : 3);
    const wins = res.filter(Boolean).length, done = res.length >= tot;
    let seed = 0; for (const ch of (st.leader || '') + (st.seed || '')) seed = (seed * 31 + ch.charCodeAt(0)) % 9973; const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return (seed % 1000) / 1000; };
    const W = 360, H = 88, mid = H / 2, per = W / tot, pts = [[0, mid]], marks = []; let y = mid;
    res.forEach((win, k) => {
      for (let s2 = 1; s2 <= 12; s2++) { const target = mid + (win ? -1 : 1) * (15 + 12 * rnd()) * Math.min(1, s2 / 6); y = y + (target - y) * 0.35 + (rnd() - 0.5) * 9; y = Math.max(7, Math.min(H - 7, y)); pts.push([k * per + s2 * per / 12, y]); }
      marks.push([pts[pts.length - 1][0], pts[pts.length - 1][1], win]);
    });
    const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' '), R = E.incOf(st.deb ? st.deb.rival : null), rp = st.deb ? st.deb.rival : 'OTH', last = pts[pts.length - 1];
    const segs = tot === 4 && hasOp ? ['Opening', 'Exch. 2', 'Exch. 3', 'Exch. 4'] : Array.from({ length: tot }, (_, i) => `Exch. ${i + 1}`);
    const divs = Array.from({ length: tot - 1 }, (_, i) => `<line class="dw-x" x1="${((i + 1) * per).toFixed(1)}" x2="${((i + 1) * per).toFixed(1)}" y1="0" y2="${H}"/>`).join('');
    const prevDots = marks.slice(0, -1).map(([mx, my, w]) => `<circle class="dw-pt ${w ? 'w' : 'l'}" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3"/>`).join('');
    return `<figure class="deb-worm" style="--me:${PC(st.party)};--rv:${PC(rp)}"><figcaption><span class="kick">The worm</span><small>Undecided voters in the studio audience, ${tot === 4 ? 'question by question' : 'exchange by exchange'}</small><b class="dw-score num${done ? (wins > tot / 2 ? ' up' : wins < tot / 2 ? ' dn' : '') : ''}">${done ? `Final: ${wins} of ${tot}` : `${wins} of ${res.length} won`}</b></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The audience worm: you won ${wins} of ${res.length} ${tot === 4 ? 'questions' : 'exchanges'}"><rect class="dw-me" x="0" y="0" width="${W}" height="${mid}"/><rect class="dw-rv" x="0" y="${mid}" width="${W}" height="${mid}"/>
      ${divs}<line class="dw-mid" x1="0" x2="${W}" y1="${mid}" y2="${mid}"/>
      <path class="dw-line" d="${d}" pathLength="1"/>${prevDots}<circle class="dw-dot ${res[res.length - 1] ? 'w' : 'l'}" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.2"/></svg>
      <div class="dw-segs" style="--segs:${tot}">${segs.map((lb, k) => `<em class="${k < res.length ? (res[k] ? 'w' : 'l') : 'off'}">${lb}</em>`).join('')}</div>
      <div class="dw-sides"><span>▲ Liking ${esc(surname(E.ldrOf(st).name))}</span><span>Liking ${esc(surname(R ? R.name : PN(rp)))} ▼</span></div></figure>`;
  }
  // the leaders' debate: the two of you face off, with the four questions (opening + three exchanges) as diamonds
  function debStage(n, c) {
    const L = E.ldrOf(st), R = E.incOf(st.deb.rival), res = (st.log || []).filter(e => e.deb).map(e => e.deb.win);
    const tot = (c && c.debTotal) || (st.deb && st.deb.total) || 4, isOp = !!(c && c.debOpener);
    const lbl = isOp ? `Opening · 1 of ${tot}` : n === tot && tot === 4 ? `Final · ${tot} of ${tot}` : `Exchange ${n} of ${tot}`;
    const side = (nm, p, cls, sub) => `<span class="ds-side ${cls}" style="--pc:${PC(p)}"><span class="ds-card">${photo(nm, 'ds-ph')}<span class="ds-band"><b>${esc(surname(nm))}</b><small>${esc(PN(p))}</small></span></span><small class="ds-sub">${sub}</small></span>`;
    return `<div class="deb-stage${isOp ? ' is-open' : ''}">${side(L.name, st.party, 'me', 'You')}<span class="ds-mid"><em>vs</em><span class="ds-dots" aria-label="Questions won: ${res.filter(Boolean).length} of ${res.length}">${Array.from({ length: tot }, (_, i) => `<i class="${i < res.length ? (res[i] ? 'w' : 'l') : i === n - 1 ? 'now' : ''}"></i>`).join('')}</span><small>${lbl}</small></span>${side(R ? R.name : PN(st.deb.rival), st.deb.rival, 'riv', 'Rival')}</div>`;
  }
  // during a spill: the party room as 100 seats, filled with your votes, against the 50% line
  function caucusFig() { const v = Math.round(st.votes); setTimeout(() => { lastVotes = v; }, 0); const inc = E.incOf ? E.incOf(st.party) : null, P = C.PARTIES[st.party];
    return `<section class="cmp-fig cau-fig" style="--pc:${PC(st.party)}">${fig(1, 'The Party Room', 'Each square is one per cent of the caucus. You need half to win the ballot.')}
      <div class="cau-head"><span><b class="num">${v}%</b><small>with you</small></span><span class="cau-need ${v >= 50 ? 'ok' : ''}">${v >= 50 ? 'Enough to win, if it holds' : `${50 - v} more to win`}</span><span><b class="num">${100 - v}%</b><small>with ${esc(inc ? inc.name.split(' ').slice(-1)[0] : 'the leader')}</small></span></div>
      <div class="cau-waffle" role="img" aria-label="${v} per cent of the ${esc(P.n)} caucus with you">${Array.from({ length: 100 }, (_, i) => `<i class="${i < v ? 'me' : ''}${i < v && i >= lastVotes ? ' new' : ''}" style="--d:${Math.max(0, i - lastVotes) * 25}ms"></i>`).join('')}</div></section>`; }
  let lastVotes = 0;
  // the right column shows one panel at a time: the map, the vote, the pollsters, the Senate, or seats to watch and the mood
  const RTABS = [['map', 'Map'], ['vote', 'The vote'], ['polls', 'Pollsters'], ['sen', 'Senate'], ['trail', 'Watch & mood']];
  function rtab() { return RTABS.some(t => t[0] === prefs.rtab) ? prefs.rtab : 'map'; }
  function senateLivePanel() {
    if (!st || !E.projectSenate) return '';
    const z = E.projectSenate(st);
    if (!z) return '<p class="cmp-note">Senate projection is not available yet.</p>';
    const rows = ['ALP', 'LNP', 'GRN', 'ONP', 'OTH'];
    return `${fig(0, 'Projected Senate ' + SiteBar.ib('senate', 'the Senate'), `${z.continuing || 36} continuing + ${z.contested || 40} contested · 39 controls the chamber`)}
      <div class="sen-live">
        <figure class="gl-chf">${chamber(z, null, null, { name: 'Projected Senate', othName: 'Crossbench', prev: senBefore(), prevWord: 'before the election' })}</figure>
        <div class="sen-work ${z.verdictCls || 'mid'}">
          <span class="kick">Workability verdict</span>
          <b>${esc(z.verdict || '')}</b>
          <small>${esc(z.verdictDetail || '')}</small>
        </div>
        <div class="sen-split" role="table" aria-label="Projected Senate seats by party">
          <div class="ss-row ss-hd" role="row"><span role="columnheader">Party</span><span role="columnheader" class="num">Cont.</span><span role="columnheader" class="num">Won</span><span role="columnheader" class="num">Total</span></div>
          ${rows.map(p => `<div class="ss-row${p === st.party ? ' me' : ''}" role="row" style="--pc:${PC(p)}"><span role="cell"><i class="sw" style="background:${PC(p)}"></i>${p === 'OTH' ? 'Crossbench' : PN(p)}</span><span role="cell" class="num">${z.cont ? z.cont[p] : '—'}</span><span role="cell" class="num">${z.won ? z.won[p] : '—'}</span><span role="cell" class="num"><b>${z[p]}</b></span></div>`).join('')}
        </div>
        ${z.cross && z.cross.length ? `<p class="cmp-note">Projected crossbench: ${z.cross.map(([n, v]) => `${esc(n)} ${v}`).join(', ')}.</p>` : ''}
      </div>`;
  }
  // leader perks and the run’s housekeeping, under the play area
  function runPanel(L) {
    const art = (window.CARD_ART || {})[L.name], ph = APP.phOf(L.name), src = art ? art.src : ph && !/^data:image\/svg/.test(ph) ? ph : null, pos = art && art.pos ? art.pos : '50% 18%';
    const trait = (good, t) => `<li class="rt ${good ? 'good' : 'bad'}"><span class="rt-ic" aria-hidden="true">${good ? '+' : '−'}</span><div><b>${esc(t[0])}</b><p>${kw(esc(t[1]))}</p></div></li>`;
    return `<section class="cmp-run rn2" style="--pc:${cardPC(L)}"><div class="rn-top"><span class="rn-card" aria-hidden="true"><span class="rn-cp">${src ? `<img src="${esc(src)}" alt="" loading="lazy" style="object-position:${esc(pos)}">` : `<b>${esc(inits(L.name))}</b>`}</span><span class="rn-cb">${esc(PN(st.party))}</span></span>
      <div class="rn-id"><span class="kick">Your leader</span><b class="rn-name">${esc(L.name)}</b><small class="rn-sub">${esc(E.role(st))}${L.seat ? ' · ' + esc(L.seat) : ''}</small></div></div>
      <ul class="rn-traits">${trait(!L.noGood, L.plus)}${trait(false, L.minus)}</ul>
      <div class="rn-acts"><button type="button" class="rn-btn" data-a="ach">${ICON('medal')} Honours <b class="num">${achCount()}/${visAch().length}</b></button>${st.iron ? '' : `<button type="button" class="rn-btn" data-a="copycode">${ICON('check')} Copy a run code</button>`}<button type="button" class="rn-btn cmp-quit" data-a="abandon">${ICON('close')} Abandon campaign</button></div>${st.iron ? '' : `<p class="code-msg cmp-note" role="status">${esc(codeMsg)}</p>`}</section>`;
  }


  // Ironman: the poll average as a band of seats for the big parties, rounded to fives
  function ironPoll() { const s = st.poll.seats, band = v => { const lo = Math.max(0, Math.floor((v - 4) / 5) * 5); return `${lo}–${lo + 10}`; };
    const list = st.party === 'KAP' ? ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP'] : st.party === 'DEM' ? ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'DEM'] : ['ALP', 'LNP', 'ONP', 'GRN', 'IND'];
    return `<ul class="iron-poll">${list.map(p => `<li class="${p === st.party ? 'me' : ''}" style="--pc:${PC(p)}"><span>${PN(p)}</span><b class="num">${band(s[p] || 0)}</b></li>`).join('')}</ul><p class="cmp-note">Seats in the poll average, give or take. 76 wins a majority.</p>`; }
  // ---- a hung parliament: make offers to the crossbench, or (on the crossbench) pick a side and a price
  const PNF = p => (C.blocs[p] || {}).n || PN(p) || p;
  function vHung() {
    const n = st.neg, me = st.party, L = E.ldrOf(st), riv = n.mode === 'form' ? (me === n.A ? n.B : n.A) : null, mine = me === n.A ? n.sA : n.sB;
    const bcol = k => PC(['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM'].includes(k) ? k : 'OTH'), cross = n.blocs.reduce((a, b) => a + b.seats, 0), HS = 150;
    const leanTxt = b => { if (n.mode === 'form') { const a = b.lean[me], r = b.lean[riv]; return a >= 0.6 && a > r + 0.15 ? 'Leans to you' : r >= 0.6 && r > a + 0.15 ? 'Leans to ' + PN(riv) : a < 0.2 && r < 0.2 ? 'Wants neither' : 'Undecided'; }
      const a = b.lean[n.A], c = b.lean[n.B]; return a > c + 0.15 ? 'Leans to ' + PN(n.A) : c > a + 0.15 ? 'Leans to ' + PN(n.B) : 'Undecided'; };
    const seg = (k, v, lab) => `<i class="hp-seg" style="flex:${v};background:${bcol(k)}" title="${esc(PNF(k))} ${v}"><b>${v >= 6 ? v : ''}</b></i>`;
    const chamber = `<div class="hp-ch" role="img" aria-label="${PN(n.A)} ${n.sA}, ${PN(n.B)} ${n.sB}, crossbench ${cross}. 76 seats are needed to govern."><div class="hp-chbar">${[[n.A, n.sA]].concat(n.blocs.map(b => [b.k, b.seats]), [[n.B, n.sB]]).map(([k, v]) => seg(k, v)).join('')}<span class="hp-76" aria-hidden="true"><em>76 to govern</em></span></div>
      <div class="hp-key"><span style="--c:${bcol(n.A)}"><i></i>${PN(n.A)} <b class="num">${n.sA}</b></span>${n.blocs.map(b => `<span class="bl" style="--c:${bcol(b.k)}"><i></i>${esc(b.n)} <b class="num">${b.seats}</b></span>`).join('')}<span style="--c:${bcol(n.B)}"><i></i>${PN(n.B)} <b class="num">${n.sB}</b></span></div></div>`;
    const head = `<article class="cmp-front hung hp"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">Hung parliament · the deals</span></div>
      <h2 id="cmp-title" class="fp-hl sm" tabindex="-1">Nobody Has 76</h2>
      <p class="fp-deck">${PN(n.A)} ${n.sA} seats, ${PN(n.B)} ${n.sB}. The crossbench holds ${cross} seats, and the next government needs them.</p>${chamber}`;
    if (n.mode === 'form') {
      const counted = n.blocs.filter(b => (negOff[b.k] || 0) > 0 || b.lean[me] >= 0.6), all = counted.reduce((a, b) => a + b.seats, mine), cost = n.blocs.reduce((a, b) => a + (C.offers[negOff[b.k] || 0].u || 0), 0), gap = 76 - all, ok = all >= 76;
      const track = `<div class="hp-path ${ok ? 'ok' : 'short'}"><div class="hp-ph"><span class="kick">Your path to 76</span><span class="hp-big"><b class="num">${all}</b><small>of 76</small></span><span class="hp-state">${ok ? `Enough to govern${all > 76 ? ` · ${all - 76} to spare` : ''}` : `${gap} short`}</span></div>
        <div class="hp-trk" role="img" aria-label="${all} of the 76 seats you need if everyone you have made an offer to says yes"><i class="hp-seg" style="--k:0;width:${mine / HS * 100}%;background:${bcol(me)}"></i>${counted.map((b, k) => `<i class="hp-seg" style="--k:${k + 1};width:${b.seats / HS * 100}%;background:${bcol(b.k)}" title="${esc(b.n)} ${b.seats}"></i>`).join('')}<span class="hp-76" aria-hidden="true"></span></div>
        <div class="hp-pf"><span>If every bloc you court, and every bloc already leaning your way, says yes.</span><span class="hp-cost${cost < 0 ? ' neg' : ''}">Unity ${cost < 0 ? '−' + (-cost) : '0'}</span></div></div>`;
      const cards = n.blocs.map(b => { const a = b.lean[me], r = b.lean[riv], cur = negOff[b.k] || 0, tot = Math.max(0.01, a + r), pa = Math.round(a / tot * 100);
        return `<section class="hb-card" style="--bc:${bcol(b.k)}"><div class="hb-top"><span class="hb-seats"><b class="num">${b.seats}</b><small>seat${b.seats === 1 ? '' : 's'}</small></span><div class="hb-who"><b>${esc(b.n)}</b><em>${leanTxt(b)}</em></div></div>
          <div class="hb-lean" role="img" aria-label="${leanTxt(b)}"><i class="me" style="width:${pa}%;background:${bcol(me)}"></i><i class="rv" style="width:${100 - pa}%;background:${bcol(riv)}"></i></div><div class="hb-ll"><span>You</span><span>${esc(PN(riv))}</span></div>
          <p class="hb-ask">${esc(b.ask)}</p>
          <div class="hb-offers" role="radiogroup" aria-label="Your offer to ${esc(b.n)}">${C.offers.map((o, k) => `<button type="button" class="seg${cur === k ? ' on' : ''}" data-off="${b.k}:${k}" aria-pressed="${cur === k}">${o.n}<small>${o.d}</small></button>`).join('')}</div></section>`; }).join('');
      const floor = (() => { const Lme = E.ldrOf(st), Rr = E.incOf(riv), yes = b => (negOff[b.k] || 0) > 0 || b.lean[me] >= 0.6;
        const chip = b => `<span class="hpf-chip" data-flip="bloc-${b.k}" style="--bc:${bcol(b.k)}" title="${esc(b.n)} · ${b.seats} seat${b.seats === 1 ? '' : 's'}"><b>${esc(({ IND: 'IND', TEAL: 'TEAL', XEN: 'CA', CA: 'CA', ONP: 'ONP', GRN: 'GRN', KAP: 'KAP', DEM: 'DEM' })[b.k] || String(b.k).slice(0, 4))}</b><small class="num">${b.seats}</small></span>`;
        return `<div class="hp-floor" aria-hidden="true"><div class="hpf-side me"><span class="hpf-ldr" style="--bc:${bcol(me)}">${photo(Lme.name, 'hpf-ph')}</span><span class="hpf-n"><b class="num">${all}</b><small>with you</small></span><span class="hpf-chips">${n.blocs.filter(yes).map(chip).join('')}</span></div>
          <div class="hpf-mid"><span class="kick">Undecided</span><span class="hpf-chips">${n.blocs.filter(b => !yes(b)).map(chip).join('') || '<em>Everyone has picked a side</em>'}</span></div>
          <div class="hpf-side rv"><span class="hpf-ldr" style="--bc:${bcol(riv)}">${Rr ? photo(Rr.name, 'hpf-ph') : ''}</span><span class="hpf-n"><b class="num">${riv === n.A ? n.sA : n.sB}</b><small>${esc(PN(riv))}</small></span></div></div>`; })();
      return toolbar() + head + `${floor}<p class="fp-body">You have ${mine}. Make an offer to each bloc: the more you give, the likelier they are to back you, but every concession costs caucus unity, and ${esc(surname((E.incOf(riv) || { name: PN(riv) }).name))} is making offers too.</p>${track}
        <div class="hb-grid">${cards}</div>
        <div class="cmp-endbtns"><button type="button" data-a="settle">Put it to the House →</button></div></article>`; }
    const can = k => (((C.blocs[me] || {}).lean || {})[k] || 0) >= 0.1, sides = [n.A, n.B];
    const sideCard = k => { const s = k === n.A ? n.sA : n.sB, tot = s + n.mine, on = negBack === k, ok = can(k);
      return `<button type="button" class="hk-side${on ? ' on' : ''}" style="--bc:${bcol(k)}" data-back="${k}" aria-pressed="${on}"${ok ? '' : ' disabled'}><span class="kick">Back</span><b>${PN(k)}</b>
        <span class="hk-sum"><b class="num">${ok ? tot : s}</b><small>${ok ? `of 76 with your ${n.mine}` : 'seats'}</small></span>
        <span class="hk-trk"><i style="width:${s / HS * 100}%;background:${bcol(k)}"></i>${ok ? `<i style="width:${n.mine / HS * 100}%;background:${bcol(me)}"></i>` : ''}<span class="hp-76"></span></span>
        <small class="hk-note">${ok ? (tot >= 76 ? 'Enough to govern' : `${76 - tot} short, others needed`) : 'Your members would never wear it'}</small></button>`; };
    return toolbar() + head + `<p class="fp-body">${esc(C.PARTIES[me].n)} hold ${n.mine} seat${n.mine === 1 ? '' : 's'}, and both sides want them. Pick a side and a price. Ask for everything and they may say no; ask for less and they will almost certainly agree.</p>
      <div class="hung-king hk"><div class="hk-sides" role="radiogroup" aria-label="Who do you back?">${sides.map(sideCard).join('')}<button type="button" class="hk-side none${negBack === 'none' ? ' on' : ''}" data-back="none" aria-pressed="${negBack === 'none'}"><span class="kick">Or</span><b>Stay on the crossbench</b><small class="hk-note">Back no one and let them sort it out.</small></button></div>
        <div class="hk-price cs-grp" role="radiogroup" aria-label="Your price"${negBack && negBack !== 'none' ? '' : ' hidden'}><span class="kick">Your price</span><button type="button" class="seg${negAsk === 1 ? ' on' : ''}" data-ask="1" aria-pressed="${negAsk === 1}">Modest asks<small>Almost certain to agree</small></button><button type="button" class="seg${negAsk === 2 ? ' on' : ''}" data-ask="2" aria-pressed="${negAsk === 2}">Everything on your list<small>They may say no</small></button></div></div>
      <div class="hung-blocs other"><div class="kick">The rest of the crossbench</div><div class="hk-chips">${n.blocs.filter(b => b.k !== me).map(b => `<span class="hk-chip" style="--bc:${bcol(b.k)}"><i></i><b>${esc(b.n)}</b><span class="num">${b.seats}</span><em>${leanTxt(b)}</em></span>`).join('') || '<p>No one else.</p>'}</div></div>
      <div class="cmp-endbtns"><button type="button" data-a="settle"${negBack ? '' : ' disabled'}>Announce your decision →</button></div></article>`;
  }
  // how it was settled, for the verdict
  function hungOut() { const r = st.result, n = r.neg || st.neg; if (!n || !n.out) return ''; const o = n.out;
    const rows = n.blocs.map(b => { const v = o.backers[b.k]; return `<li><b>${esc(b.n)}</b> <span class="num">${b.seats}</span> <em class="${v ? (v === st.party ? 'up' : 'dn') : ''}">${v ? 'backed ' + PN(v) : 'sat on the crossbench'}</em></li>`; }).join('');
    return `<section class="fp-hung"><div class="kick">How the hung parliament was settled</div><p class="cmp-note">${PN(o.gov)} governs with ${o.gov === n.A ? o.tA : o.tB} votes on the floor of the House${o.floor ? ', a working majority' : ', as a minority that the rest of the crossbench lets survive'}.${n.mode === 'king' ? (o.back ? ` You backed ${PN(o.back)}${o.kingOk ? '' : ', but they would not meet your price'}.` : ' You stayed on the crossbench.') : ''}</p><ul class="hung-res">${rows}</ul></section>`; }

  // a fresh salt each game, so unnamed candidates get different made-up names every run (kept with the save)
  function nameSalt() { if (!st) return ''; if (!st.nameSalt) st.nameSalt = Math.random().toString(36).slice(2, 10); return st.nameSalt; }
  // the five closest seats, as swipeable results cards
  let closeK = 0;
  function closeOut() { const L = (APP.closestSeats ? APP.closestSeats(5, nameSalt()) : []); if (!L.length) return ''; const k = Math.min(closeK, L.length - 1), c = L[k];
    const nf = v => v.toLocaleString('en-AU'), mg = m => m < 0.1 ? m.toFixed(2) : m.toFixed(1), ini = n => n.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('');
    const pair = c.win.g === c.lose.g ? [c.lose, c.win] : (c.lose.ab === c.held ? [c.lose, c.win] : c.win.ab === c.held ? [c.win, c.lose] : [c.lose, c.win]);
    const [A, B] = pair, f = Math.min(1, c.m / 2), ARC = Math.PI * 22;
    const av = x => `<span class="cs-av" style="--c:${x.col}">${x.pic ? `<img src="${esc(x.pic)}" alt="">` : `<b>${x.anon ? esc(x.ab) : esc(ini(x.who))}</b>`}${x.mp ? '<i>MP</i>' : ''}</span>`;
    const pts = [c.gain ? `Previously held by ${esc(c.held)}${c.mem ? ` (${esc(c.mem)})` : ''}.` : `Held by ${esc(c.held)}${c.mem ? `, ${esc(c.mem)} returned` : ''}.`,
      `Decided by about ${nf(c.votes)} votes after preferences.`,
      c.gain ? (c.mem ? `${esc(c.mem)} loses the seat.` : `${esc(c.win.party)} take the seat.`) : `${esc(c.lose.party)} fall just short.`];
    const tabs = L.map((x, j) => `<button type="button" role="tab" class="cs-tab${j === k ? ' on' : ''}" aria-selected="${j === k}" data-close="${j}"><b>${esc(x.n)}</b><small>${x.m < 0.1 ? x.m.toFixed(2) : x.m.toFixed(1)}% margin</small></button>`).join('');
    return `<section class="fp-close">${fig('#', 'The Five Closest Seats', 'Ordered by two-candidate margin after the full count, closest first.')}
      <div class="cs-tabs" role="tablist" aria-label="Closest seats">${tabs}</div>
      <article class="cs-card" role="tabpanel" aria-label="${esc(c.n)}">
        <div class="cs-top"><div><h3>${esc(c.n)} <small>${esc(c.st)}</small></h3><div class="cs-pills"><span style="background:${c.win.col}">${esc(c.win.ab)} ${c.gain ? 'GAIN' : 'RETAIN'}</span>${c.gain ? `<span class="from" style="--c:${c.heldCol}">FROM ${esc(c.held)}</span>` : ''}</div></div>
          <div class="cs-dial"><svg width="50" height="28" viewBox="0 0 50 28" aria-hidden="true"><path d="M3 25 A22 22 0 0 1 47 25" fill="none" stroke="#4a4d54" stroke-width="5"/><path d="M3 25 A22 22 0 0 1 47 25" fill="none" stroke="${c.win.col}" stroke-width="5" stroke-dasharray="${(ARC * Math.max(0.04, f)).toFixed(1)} 200"/></svg><span>${mg(c.m)}% margin to ${esc(c.win.ab)}</span></div></div>
        <p class="cs-ct">100% counted, final result</p>
        <div class="cs-proj"><b>XYZ News</b> Result</div>
        <h4>Result After Preferences</h4>
        <div class="cs-who"><div>${av(A)}<b class="num">${A.pct.toFixed(1)}%</b></div><div><b class="num">${B.pct.toFixed(1)}%</b>${av(B)}</div></div>
        <div class="cs-bar"><i style="width:${A.pct}%;background:${A.col}"></i><i style="flex:1;background:${B.col}"></i><em></em></div>
        <div class="cs-names${(A.party.length + B.party.length > 30 || A.who.length + B.who.length > 28) ? ' long' : ''}"><div><span style="color:${A.col}">${esc(A.party)}</span><b>${esc(A.who)}</b></div><div><span style="color:${B.col}">${esc(B.party)}</span><b>${esc(B.who)}</b></div></div>
        <ul>${pts.map(t => `<li>${t}</li>`).join('')}</ul>
        <div class="cs-nav"><button type="button" class="cs-arw" data-close="${(k + L.length - 1) % L.length}" aria-label="Previous seat">←</button><span class="cs-dots">${L.map((x, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</span><span class="cs-pos">${k + 1} of ${L.length}</span><button type="button" class="cs-arw" data-close="${(k + 1) % L.length}" aria-label="Next seat">→</button></div>
      </article></section>`; }
  // the Senate, from the same count
  // the Senate before the election, grouped the same way as the campaign’s Senate result
  function senBefore() { const B = APP.senBefore, SK = APP.SK || [], o = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, OTH: 0 }; if (!B) return null;
    SK.forEach((k, i) => { const v = B[i] || 0, q = k === 'COA' ? 'LNP' : k === 'ON' ? 'ONP' : ['ALP', 'GRN'].includes(k) ? k : 'OTH'; o[q] += v; }); return o; }
  function senateOut() { const z = st.result.sen; if (!z) return ''; const t = ['ALP', 'LNP', 'GRN', 'ONP'].map(p => [p, z[p]]).concat([['OTH', z.OTH]]);
    const side = st.party === 'ALP' || st.party === 'GRN' ? 'Labor and the Greens' : st.party === 'LNP' || st.party === 'ONP' ? 'the Coalition and One Nation' : null;
    const hasSplit = !!(z.cont && z.won);
    return `<section class="fp-sen">${fig('#', 'The Senate ' + SiteBar.ib('senate', 'the Senate'), `All 76 senators after the half-Senate election (${z.continuing || 36} continuing + ${z.contested || 40} contested). 39 controls the chamber.`)}<div class="sen-grid"><figure class="gl-chf">${chamber(z, null, null, { name: 'The Senate', othName: 'Crossbench', prev: senBefore(), prevWord: 'before the election' })}</figure>
      <div class="sen-side"><ul class="sen-tiles">${t.map(([p, v]) => `<li style="--pc:${PC(p)}"><b class="num">${v}</b><span>${p === 'OTH' ? 'Crossbench' : PN(p)}</span>${hasSplit ? `<small class="num">${z.cont[p]} cont. + ${z.won[p]} won</small>` : ''}</li>`).join('')}</ul>
      ${z.verdict ? `<div class="sen-work ${z.verdictCls || 'mid'}"><span class="kick">Workability verdict</span><b>${esc(z.verdict)}</b><small>${esc(z.verdictDetail || '')}</small></div>` : ''}
      ${side ? `<p class="sen-verdict ${z.ctl ? 'up' : 'dn'}"><span class="kick">${esc(side[0].toUpperCase() + side.slice(1))}</span><b class="num">${z.side}</b> of 76 <em>${z.ctl ? 'Control the Senate' : `${39 - z.side} short of control`}</em></p>` : `<p class="sen-verdict"><span class="kick">The crossbench</span><b class="num">${z.OTH}</b> of 76</p>`}
      ${z.cross.length ? `<p class="cmp-note">Crossbench: ${z.cross.map(([n, v]) => `${esc(n)} ${v}`).join(', ')}.</p>` : ''}</div></div></section>`; }
  // the campaign in numbers
  function statsOut() { const ents = st.log.filter(e => e.phase === 'CAMPAIGN' && !e.dec), decs = st.log.filter(e => e.dec), r = st.result;
    const best = ents.filter(e => e.pd > 0).sort((a, b) => b.pd - a.pd)[0], worst = ents.filter(e => e.pd < 0).sort((a, b) => a.pd - b.pd)[0];
    const dc = {}; decs.forEach(e => { dc[e.t] = (dc[e.t] || 0) + 1; }); const topDec = Object.entries(dc).sort((a, b) => b[1] - a[1])[0];
    const spent = decs.reduce((a, e) => a + Math.abs(((e.fx || []).find(f => f[3] === 'pp' && f[1] < 0) || [0, 0])[1]), 0);
    const tg = st.targets || [], dd = st.doors || {}, np = Object.keys(st.stances).length, turns = ents.filter(e => !e.interrupt).length;
    const tiles = [['Turns', turns, `${ents.filter(e => e.tone === 'up').length} good · ${ents.filter(e => e.tone === 'dn').length} bad`],
      ['Political Power left', st.pp, `${st.ppEarned || 0} earned · ${spent} spent on decisions`],
      ['Promises', `$${Math.round(st.ledger.bn)}bn`, `${st.ledger.n} promise${st.ledger.n === 1 ? '' : 's'}`],
      ['The Leaders’ Debate', st.debWins == null ? '—' : `${st.debWins}/${st.debTotal || (st.deb && st.deb.total) || ((st.log || []).filter(e => e.deb).length || 4)}`, st.debWins == null ? 'not reached' : 'questions won'],
      ['Doorstops', dd.n ? `${dd.n - dd.t}/${dd.n}` : '—', dd.n ? 'answered in time' : 'none'],
      ['Weekly targets', tg.length ? `${tg.filter(t => t.ok).length}/${tg.length}` : '—', tg.length ? 'met' : 'none'],
      ['Positions', np, `${st.backflips} backflip${st.backflips === 1 ? '' : 's'}`],
      ['Campaign decisions', decs.length, topDec ? `most used: ${esc(topDec[0])} (${topDec[1]})` : 'none taken']];
    const wide = [['Best moment', best ? esc(best.h || best.t) : '', best ? `+${best.pd}` : '', 'up'], ['Worst moment', worst ? esc(worst.h || worst.t) : 'None that cost you', worst ? `−${-worst.pd}` : '', 'dn'],
      ['Endorsements', st.endorse.length ? (C.endorsers || []).filter(x => st.endorse.includes(x.id)).map(x => esc(x.n)).join(', ') : 'None', '', ''],
      ['Closest seat', r.close ? `${esc(r.close.n)} (${r.close.st}): ${PN(r.close.w)}` : '—', r.close ? `${(r.close.m * 2).toFixed(1)} pts` : '', '']];
    if (!best) wide[0][1] = 'None that moved the polls';
    return `<section class="fp-stats">${fig('#', 'The Campaign in Numbers')}<div class="st-tiles">${tiles.map(([k, v, sub]) => `<div class="st-tile"><span class="kick">${kw(k)}</span><b class="num">${v}</b><small>${sub}</small></div>`).join('')}</div>
      <dl class="st-wide">${wide.map(([k, v, n, c]) => `<div><dt>${k}</dt><dd>${v}</dd>${n ? `<dd class="st-n ${c}">${n}</dd>` : ''}</div>`).join('')}</dl></section>`; }
  function byTab(b) { if (!b || !b.tab) return ''; const rows = b.tab.slice().sort((x, y) => y[1] - x[1]), NM = { ALP: 'Labor', LNP: 'Liberal', GRN: 'Greens', ONP: 'One Nation', IND: 'Independent', OTH: 'Other' };
    return `<div class="by-tab" role="table" aria-label="The count in ${esc(b.seat)}"><div class="bt-cap">The count in ${esc(b.seat)}</div><div class="bt-row bt-h" role="row"><span role="columnheader">Candidate</span><span role="columnheader">First prefs</span><span role="columnheader">Final</span></div>${rows.map(([p, pv, fv]) => `<div class="bt-row${p === st.party ? ' me' : ''}" role="row" style="--pc:${PC(p)}"><span role="cell"><i class="mq-dot" aria-hidden="true"></i>${p === st.party ? esc(E.ldrOf(st).name) : (APP.randCand ? esc(APP.randCand(b.seat, p, nameSalt())) + ` <small class="bt-pty">${NM[p] || esc(PN(p))}</small>` : (NM[p] || esc(PN(p))) + ' candidate')}</span><span role="cell" class="num">${pv.toFixed(1)}%</span><span role="cell" class="num">${fv != null ? '<b>' + fv.toFixed(1) + '%</b>' : '–'}</span></div>`).join('')}</div>`; }
  // ---- end screens
  function failHon() { const m = A.met(st, null); return m.length ? `<section class="fp-honours"><div class="kick">Honours from this run</div><div class="medal-row">${m.map(a => medal(a, { run: true })).join('')}</div></section>` : ''; }
  function vFailed() {
    const L = E.ldrOf(st), rolled = st.failWhy === 'rolled';
    if (st.failWhy === 'by') return toolbar() + `<article class="cmp-front"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">By-election special</span></div>
      <h2 id="cmp-title" class="fp-hl" tabindex="-1">${esc(st.by.seat)} Says No</h2><p class="fp-deck">${esc(L.name)} loses the ${esc(st.by.seat)} by-election, ${st.by.res.toFixed(1)}% to ${(100 - st.by.res).toFixed(1)}% after preferences. ${st.inc ? 'The comeback is over before the general election even starts.' : 'The comeback is over before the leadership is even in play.'}</p>
      ${byTab(st.by)}<p class="fp-body">You started on ${st.by.m0.toFixed(1)}%. Local promises and time in the seat are the safest gains; national-profile gambles and attacks can swing it either way.</p>
      ${failHon()}<div class="cmp-endbtns"><button type="button" data-a="retry">Try the by-election again</button><button type="button" class="ghost" data-a="new">Pick another leader</button></div></article>`;
    return toolbar() + `<article class="cmp-front"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">Leadership special</span></div>
      <h2 id="cmp-title" class="fp-hl" tabindex="-1">${rolled ? 'Rolled Mid-Campaign' : 'The Spill Fails'}</h2><p class="fp-deck">${rolled ? `${esc(L.name)} loses a snap party-room vote in the middle of the campaign. A new leader takes over for the run home.` : `${esc(L.name)} finished on ${Math.round(st.votes)}% in the party-room ballot and goes to the backbench. The ${esc(C.PARTIES[st.party].n)} campaign goes ahead without you.`}</p>
      ${ballotSlip(false, rolled ? null : st.votes)}<p class="fp-body">${rolled ? 'Caucus unity under 30 invites a challenge. Calling a snap vote is a gamble on unity; buying quiet with Political Power is safer.' : 'You needed 50%. Every question in the spill moves caucus votes: deals with the factions and the Nationals usually buy the most, at a cost to unity.'}</p>
      ${failHon()}<div class="cmp-endbtns"><button type="button" data-a="retry">${rolled ? 'Try again' : 'Try the spill again'}</button><button type="button" class="ghost" data-a="new">Pick another leader</button></div></article>`;
  }
  function vNight() {
    return toolbar() + `<article class="cmp-front night live-count"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">Election night · live</span></div>
      <div class="night-clock" aria-hidden="true"><span class="nc-face"><i class="nc-h"></i><i class="nc-m"></i></span><b class="nc-t num">5:59:50<small>pm AEST</small></b></div>
      <h2 id="cmp-title" class="fp-hl" tabindex="-1">Polls Have Closed</h2><p class="fp-deck">Voting has ended in the eastern states. The simulator is counting every seat thousands of times, with your campaign built in.</p>
      <div class="night-count" role="status"><span class="spin" aria-hidden="true"></span><span>Counting…</span></div></article>`;
  }
  function epilogue() {
    const r = st.result, L = E.ldrOf(st), sn = surname(L.name), P = { ALP: 'Labor', LNP: 'the Coalition', ONP: 'One Nation', GRN: 'the Greens', IND: 'the teal independents', KAP: 'Katter’s Australian Party', DEM: 'the Australian Democrats' }[st.party], k = st.tier.k, me = r.seats[st.party];
    const cleared = C.startSpirits.filter(id => !st.spirits.some(s => E.spirit(s).grp === E.spirit(id).grp)).map(id => E.spirit(id).n.toLowerCase());
    const won = r.gov === st.party, best = st.log.filter(e => e.ok === true).map(e => e.t)[0];
    const govName = r.gov === 'ALP' ? 'Labor' : r.gov === 'LNP' ? 'the Coalition' : r.gov === 'KAP' ? 'Katter’s Australian Party' : r.gov === 'DEM' ? 'the Australian Democrats' : 'One Nation';
    const neg = r.neg || st.neg, kmDeal = !!(r.hung && neg && neg.mode === 'king' && neg.out && neg.out.kingOk && neg.out.back === r.gov);
    const tGov = kmDeal ? (r.gov === neg.A ? neg.out.tA : neg.out.tB) : 0;
    const lines = [];
    const VAULT_EPI = {
      paul_keating: won
        ? `Thirty-two years after leaving The Lodge for Potts Point, Paul Keating walked back into the House through Blaxland and took Labor to ${me} seats${r.hung ? ' in a hung parliament' : ''}. He called it sweeter than 1993.`
        : `Leaving Potts Point for one last fight was not enough: Paul Keating finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes government, though his concession speech will be replayed for decades.`,
      john_howard: won
        ? `Twenty-one years after losing Bennelong, John Howard won his old seat back and returned the Coalition to The Lodge with ${me} seats${r.hung ? ' and a crossbench deal' : ''}. Lazarus with a triple bypass has done it again.`
        : `John Howard paused the morning tracksuit walk for one more crack at the outer suburbs, finishing on ${me} seat${me === 1 ? '' : 's'} while ${govName} takes office.`,
      gough_whitlam: won
        ? `Fourteen years since he passed, Gough Whitlam returned in Werriwa, waved off the questions, and led Labor to ${me} seats${r.hung ? ' in a hung parliament' : ''}. Apparently 1975 was only an intermission.`
        : `Returning to life got Gough Whitlam back onto the ballot, but 2028 voters balked at the price tag: he finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} forms government, leaving the tally room with one dry Latin quote.`,
      robert_menzies: won
        ? `Fifty years since his passing in Melbourne, Sir Robert Menzies returned to life, reclaimed Kooyong, and put the Liberal Party he founded back in The Lodge with ${me} seats${r.hung ? ' and a crossbench deal' : ''}.`
        : `Returning half a century after his passing could not completely shelter the party founder from 2028 housing and energy politics: Robert Menzies finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes office.`,
      bob_katter: won
        ? `Historians will be arguing for a century over how a campaign launched from Mount Isa turned one seat in Kennedy into ${/^8|^(11|18)$/.test(String(me)) ? 'an' : 'a'} ${me}-seat Katter’s Australian Party government${r.hung ? ' with crossbench backing' : ''}.`
        : kmDeal
          ? `Bob Katter turned ${me} seat${me === 1 ? '' : 's'} into the balance of power, swinging Katter’s Australian Party behind ${govName} to assemble ${tGov} votes on the floor of the House. Mount Isa’s price (dams, ethanol mandates and supermarket divestiture) is now government policy.`
          : me >= 5
            ? `Starting from Kennedy alone, Bob Katter built Katter’s Australian Party into a ${me}-seat regional bloc. ${govName} takes The Lodge, but dams, ethanol and supermarket break-ups are suddenly on Canberra’s desk.`
            : `Bob Katter’s national run finishes on ${me} seat${me === 1 ? '' : 's'} with ${govName} in government. Taking Kennedy to the rest of the country remains harder than it looks from Mount Isa.`,
      bob_hawke: won
        ? `Back in Wills and back in front of the television cameras, Bob Hawke turned consensus politics into ${me} Labor seats${r.hung ? ' in a hung parliament' : ''}. The Accord was dusted off before the first beer was poured.`
        : `Even Bob Hawke’s charm could not carry a tired government across the line: Labor finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes office, and Hawke leaves the tally room promising nobody gets sacked for turning up on Monday.`,
      john_curtin: won
        ? `Returned through Fremantle, John Curtin ran a quiet, disciplined campaign that delivered ${me} seats for Labor${r.hung ? ' in a hung parliament' : ''}. Voters looked at a nervous region and picked the steady hand.`
        : `John Curtin’s calm pitch won respect in Western Australia, but ${me} seat${me === 1 ? '' : 's'} leaves Labor short as ${govName} forms government. The wartime style did not stretch far enough on the east coast.`,
      ben_chifley: won
        ? `Ben Chifley won Macquarie back and held the line for Labor with ${me} seats${r.hung ? ' in a hung parliament' : ''}. A plain-spoken budget and the Light on the Hill carried the day.`
        : `Ben Chifley kept his speech short and his costings tight, finishing on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes The Lodge. The voters were not in the mood for old-fashioned thrift.`,
      malcolm_fraser: won
        ? `Returning through Wannon, Malcolm Fraser rebuilt the Liberal broad church and delivered ${me} Coalition seats${r.hung ? ' with crossbench backing' : ''}. Life may not be meant to be easy, but polling day went his way.`
        : `Malcolm Fraser’s return through Wannon held the rural base together, yet ${me} seat${me === 1 ? '' : 's'} falls short as ${govName} governs. The inner-city seats stayed out of reach.`,
      john_gorton: won
        ? `John Gorton came back through Goldstein, broke half the party’s rules on the trail, and still led the Coalition to ${me} seats${r.hung ? ' and a crossbench deal' : ''}. Premiers across the country are already bracing.`
        : `John Gorton’s blunt style lit up the nightly news, but ${me} seat${me === 1 ? '' : 's'} leaves the Coalition on the opposition benches while ${govName} forms government.`,
      harold_holt: won
        ? `Harold Holt returned through Macnamara and took the Coalition back to The Lodge with ${me} seats${r.hung ? ' in a hung parliament' : ''}. Optimism and blue-ribbon charm proved harder to beat than Labor expected.`
        : `Harold Holt won back a slice of Melbourne, yet ${me} seat${me === 1 ? '' : 's'} is not enough as ${govName} takes government. The outer suburbs proved tougher than the harbourside.`,
      john_mcewen: won
        ? `Sir John McEwen came back through Nicholls, took the Coalition leadership from the Country Party benches, and delivered ${me} seats${r.hung ? ' with crossbench support' : ''}. Tariffs and regional industry are back on the cabinet agenda.`
        : `John McEwen held the bush in line, but leading the Coalition from the rural wing ends on ${me} seat${me === 1 ? '' : 's'} as ${govName} forms government. City voters stayed sceptical of protectionism.`,
      doug_anthony: won
        ? `Doug Anthony won Richmond back and took the Coalition to The Lodge with ${me} seats${r.hung ? ' in a hung parliament' : ''}, proving a Nationals leader can hold both the bush and the suburbs together.`
        : `Doug Anthony kept the Coalition agreement steady, yet ${me} seat${me === 1 ? '' : 's'} leaves him short as ${govName} governs. Country seats alone do not reach 76.`,
      tim_fischer: won
        ? `Tim Fischer returned through Farrer in the Akubra, ran a relentless regional rail tour, and stunned Canberra with ${me} Coalition seats${r.hung ? ' and a crossbench deal' : ''}.`
        : `Tim Fischer drew crowds at every country station from Albury to Townsville, finishing on ${me} seat${me === 1 ? '' : 's'} while ${govName} forms government.`,
      joh_bjelke_petersen: won
        ? `Forty years after the Joh for Canberra push stalled, Joh Bjelke-Petersen walked back through Maranoa and took the Coalition to ${me} seats${r.hung ? ' in a hung parliament' : ''}. Feed the chooks: Canberra belongs to Kingaroy.`
        : `Joh Bjelke-Petersen turned Queensland into a fortress again, but southern voters shut the door: the Coalition finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes office.`,
      don_chipp: won
        ? `Fifty years after founding the party to keep the bastards honest, Don Chipp took the Australian Democrats from zero lower-house seats to ${/^8|^(11|18)$/.test(String(me)) ? 'an' : 'a'} ${me}-seat government${r.hung ? ' with crossbench support' : ''}. The two-party system has been cracked clean in half.`
        : kmDeal
          ? `Don Chipp turned ${me} Democrat seat${me === 1 ? '' : 's'} into the balance of power in the lower house, backing ${govName} to reach ${tGov} votes on the floor. Keeping the bastards honest now runs through the House as well as the Senate.`
          : me >= 5
            ? `Starting from zero seats in the House, Don Chipp built an ${me}-seat Australian Democrats revival across the middle ground. ${govName} governs, but the centre has its own party room again.`
            : `Don Chipp’s Australian Democrats revival finishes on ${me} seat${me === 1 ? '' : 's'} with ${govName} in government. Breaking into single-member lower-house seats remains the hardest climb in Australian politics.`,
      natasha_stott_despoja: won
        ? `Natasha Stott Despoja carried the Australian Democrats from zero lower-house seats all the way to ${/^8|^(11|18)$/.test(String(me)) ? 'an' : 'a'} ${me}-seat government${r.hung ? ' with crossbench backing' : ''}. Adelaide’s favourite daughter has redrawn the map of Australia.`
        : kmDeal
          ? `Natasha Stott Despoja turned ${me} Democrat seat${me === 1 ? '' : 's'} into kingmaker leverage, swinging behind ${govName} to assemble ${tGov} votes on the floor. Paid parental leave, integrity laws and HECS reform are the price of office.`
          : me >= 5
            ? `From zero seats at the start of the writ, Natasha Stott Despoja won ${me} seats for the Australian Democrats across Adelaide and the inner suburbs. ${govName} takes The Lodge, but the Democrats are back in Canberra.`
            : `Natasha Stott Despoja finishes on ${me} seat${me === 1 ? '' : 's'} as ${govName} takes office. Winning single-member House seats from a standing start proved too steep this time.`
    };
    if (VAULT_EPI[L.id]) lines.push(VAULT_EPI[L.id]);
    else lines.push(k === 0 ? `Historians will file the 2028 election under “realignment”. ${L.name} led ${P} to ${me} seats, a result few had thought possible when the writs were issued.`
      : won ? `${L.name} led ${P} into government with ${me} seats${r.hung ? ', relying on the crossbench to govern' : ''}.`
      : kmDeal ? `${L.name} played kingmaker with ${me} seat${me === 1 ? '' : 's'}, swinging ${P} behind ${govName} to assemble ${tGov} votes on the floor of the House.`
      : C.PARTIES[st.party].cross && k <= 2 ? `${L.name} led ${P} to ${me} seat${me === 1 ? '' : 's'}: ${esc(st.tier.n.toLowerCase())}, with ${govName} in government.`
      : `For ${P}, 2028 ended in disappointment: ${me} seat${me === 1 ? '' : 's'}, and ${govName} in government.`);
    if (!st.inc) lines.push(`${sn} took the leadership in a ${st.votes <= 53 ? 'bruising' : 'decisive'} party-room spill on ${Math.round(st.votes)}%, and spent the campaign ${st.minUnity < 40 ? 'fighting leaks from a divided team' : 'with the party largely united behind them'}.`);
    else lines.push(st.minUnity < 40 ? `The campaign was dogged by leaks; caucus unity fell as low as ${Math.round(st.minUnity)}.` : `Discipline held: caucus unity never dropped below ${Math.round(st.minUnity)}.`);
    if (st.log.some(e => (e.notes || []).some(n => /caught a wave/.test(n)))) lines.push('At its height the campaign became a wave, the kind of run that rewrites electoral maps.');
    if (st.log.some(e => (e.notes || []).some(n => /freefall/.test(n)))) lines.push('There was a stretch where nothing went right and the bad news fed on itself.');
    if (best) lines.push(`The moment campaign veterans still talk about: “${best}”.`);
    if (cleared.length) lines.push(`By polling day the campaign had cleared ${cleared.slice(0, 3).join(', ')}${cleared.length > 3 ? ' and more' : ''} from the national mood.`);
    if (r.leaderSeatWon === false) lines.push(`And in a final twist, ${sn} lost ${r.leaderSeat}.`);
    return lines.join(' ');
  }
  // how wrong were the polls? the final poll average against the count, party by party
  function pollsWrong() { const r = st.result, f = st.pollFinal; if (!f || !f.seats) return '';
    const rows = ['ALP', 'LNP', 'ONP', 'GRN', 'IND'];
    if (st.party === 'KAP' || (r.seats.KAP || 0) >= 2) rows.push('KAP');
    if (st.party === 'DEM' || (r.seats.DEM || 0) >= 2) rows.push('DEM');
    const miss = Math.max(...rows.map(p => Math.abs((r.seats[p] || 0) - (f.seats[p] || 0)))), mx = Math.max(10, ...rows.flatMap(p => [r.seats[p] || 0, f.seats[p] || 0])) * 1.08, X = v => (v / mx * 100).toFixed(1);
    return `<section class="fp-polls">${fig('#', 'How Wrong Were the Polls?', 'Seats in the final poll average against the count. Hollow: the final poll. Solid: the result.')}
      <p class="pw-say">${miss >= 12 ? 'A big miss. The pollsters will be writing apologies for weeks.' : miss >= 6 ? 'A respectable miss: close enough to argue about.' : 'The polls were close this time.'}${st.spirits.includes('POLL_HERDING') ? ' They all agreed with each other, which turned out to mean less than it seemed.' : ''}</p>
      <div class="pw-rows">${rows.map(p => { const rs = r.seats[p] || 0, fs = f.seats[p] || 0, d = rs - fs, a = Math.min(rs, fs), w = Math.abs(d);
        return `<div class="pw-row${p === st.party ? ' me' : ''}" style="--pc:${PC(p)}"><span class="pw-p"><b>${PN(p)}</b><small>vote ${(f.nat[p] || 0).toFixed(1)}→${(r.nat[p] || 0).toFixed(1)}%</small></span>
          <span class="pw-db" aria-label="${esc(PN(p))}: final poll ${fs} seats, result ${rs}"><i class="ln" style="left:${X(a)}%;width:${X(w)}%"></i><i class="po" style="left:${X(fs)}%"></i><i class="rs" style="left:${X(rs)}%"></i></span>
          <span class="pw-m"><b class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d ? sgn(d, 0) : '±0'}</b><small>${fs} → ${rs}</small></span></div>`; }).join('')}</div></section>`; }
  // the campaign in one picture: your seats in the poll average each turn, what the model really had (hidden until now), every turn’s
  // tone as a dot, and the count at the end. Below it, the turning points.
  const dayOf = t => { const wk = st.T / 5; return `Week ${Math.min(5, Math.ceil(t / wk))}, day ${((t - 1) % wk) + 1}`; };
  function recap(n) {
    const H = (st.hist || []).filter(x => x.t >= 0), r = st.result; if (H.length < 3) return '';
    const W = 680, Hh = 230, L = 38, R = 74, T = 14, B = 30, me = r.seats[st.party], hasC = H.every(x => x.c != null);
    const vals = H.map(x => x.s).concat(hasC ? H.map(x => x.c) : [], [me, 76]), lo = Math.max(0, Math.min(...vals) - 6), hi = Math.min(150, Math.max(...vals) + 6);
    const X = t => L + t / (st.T + 1) * (W - L - R), Y = v => T + (hi - v) / (hi - lo) * (Hh - T - B);
    const line = k => H.map((x, j) => `${j ? 'L' : 'M'}${X(x.t).toFixed(1)} ${Y(x[k]).toFixed(1)}`).join('');
    const ents = st.log.filter(e => e.phase === 'CAMPAIGN' && !e.interrupt), at = t => (H.find(x => x.t === t) || H[H.length - 1]).s;
    const dots = ents.filter(e => !e.dec).map(e => `<circle class="rc-dot ${e.tone || 'flat'}" cx="${X(e.turn).toFixed(1)}" cy="${Y(at(e.turn)).toFixed(1)}" r="4.2"><title>${esc(dayOf(e.turn))}: ${esc(e.h || e.t)}</title></circle>`).join('');
    const decs = ents.filter(e => e.dec).map(e => `<rect class="rc-dec" x="${(X(e.turn) - 3).toFixed(1)}" y="${(Hh - B + 5).toFixed(1)}" width="6" height="6"><title>${esc(dayOf(e.turn))}: decision, ${esc(e.t)}</title></rect>`).join('');
    const mt = E.milestoneTurns(st.T).map(t => `<path class="rc-mile" d="M${X(t).toFixed(1)} ${Hh - B + 14}l4 4-4 4-4-4z"><title>Milestone, turn ${t}</title></path>`).join('');
    const ticks = [0, 5, 10, 15, 20].map(t => `<text class="rc-ax" x="${X(t).toFixed(1)}" y="${Hh - 2}" text-anchor="middle">${t ? 'T' + t : 'Start'}</text>`).join('');
    const yt = [lo, Math.round((lo + hi) / 2), hi].map(v => Math.round(v)).map(v => `<text class="rc-ax" x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('');
    const ex = X(st.T + 1), ey = Y(me), last = H[H.length - 1];
    const pts = ents.filter(e => !e.dec), rank = e => (e.pd || 0) + (e.dn || 0) / 10, best = pts.filter(e => e.tone === 'up').sort((a, b) => rank(b) - rank(a)).slice(0, 3), worst = pts.filter(e => e.tone === 'dn').sort((a, b) => rank(a) - rank(b)).slice(0, 3);
    const tp = e => `<li class="t-${e.tone}"><span class="lg-t">${esc(dayOf(e.turn))}</span><b>${esc(e.h || e.t)}</b><em class="num">${e.pd > 0 ? '+' + e.pd : e.pd < 0 ? '−' + Math.abs(e.pd) : '±0'}</em></li>`;
    const miss = hasC ? last.c - last.s : null;
    return `<section class="fp-recap" style="--pc:${PC(st.party)}">${fig(n, 'How the Campaign Unfolded', 'Your seats in the poll average after each turn. Each dot is a turn: green if it gained you seats, black if it cost you, hollow if nothing moved. Squares are campaign decisions; diamonds are milestones.')}
      <div class="rc-wrap"><svg class="rc" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Your seats in the polls went from ${H[0].s} to ${last.s} over the campaign; the count gave you ${me}.">
        <line class="rc-76" x1="${L}" x2="${W - R + 30}" y1="${Y(76).toFixed(1)}" y2="${Y(76).toFixed(1)}"/><text class="rc-ax b" x="${W - R + 34}" y="${(Y(76) + 4).toFixed(1)}">76</text>
        ${hasC ? `<path class="rc-true" d="${line('c')}"/>` : ''}<path class="rc-poll" d="${line('s')}"/>${dots}${decs}${mt}${ticks}${yt}
        <line class="rc-end" x1="${X(last.t).toFixed(1)}" y1="${Y(last.s).toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><circle class="rc-res" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="7"/><text class="rc-lab" x="${(ex + 11).toFixed(1)}" y="${(ey + 5).toFixed(1)}">${me}</text><text class="rc-ax" x="${ex.toFixed(1)}" y="${Hh - 2}" text-anchor="middle">Count</text>
      </svg></div>
      <p class="rc-key"><span><i class="k-poll"></i>The polls</span>${hasC ? '<span><i class="k-true"></i>What the model really had (hidden during the campaign)</span>' : ''}<span><i class="k-res"></i>The count</span></p>
      ${hasC && Math.abs(miss) >= 3 ? `<p class="cmp-note">By the final week the polls had you ${Math.abs(miss)} seats too ${miss > 0 ? 'low' : 'high'}. ${miss > 0 ? 'You were doing better than anyone could see.' : 'The polls flattered you.'}</p>` : ''}
      ${best.length || worst.length ? `<div class="rc-tp">${best.length ? `<div><div class="kick">Where you won it</div><ol class="log-list">${best.map(tp).join('')}</ol></div>` : ''}${worst.length ? `<div><div class="kick">Where it hurt</div><ol class="log-list">${worst.map(tp).join('')}</ol></div>` : ''}</div>` : ''}</section>`; }
  // the campaign’s key moments on your vote line
  function momentsOut(n) {
    const H = (st.hist || []).filter(x => x.v != null), r = st.result; if (H.length < 3) return '';
    const ents = st.log.filter(e => e.phase === 'CAMPAIGN'), mt = E.milestoneTurns(st.T), MN = ['The launch', 'The costings', 'The Press Club', 'The debate', 'The final pitch'], out = [], seen = new Set();
    const add = (t, txt, cls) => { if (out.length >= 10 || seen.has(txt)) return; seen.add(txt); out.push({ t, txt, cls }); };
    ents.forEach(e => { const k = mt.indexOf(e.turn); if (k >= 0 && st.miles && e.card === st.miles[e.turn] && !e.deb) add(e.turn, `${MN[k]}: ${e.h || e.t}`, e.tone || 'flat');
      if (e.deb && (e.deb.ex === 3 || (!e.deb.ex && e.deb.n === 3))) { const tot = e.deb.total || st.debTotal || (st.deb && st.deb.total) || 3, w = st.debWins != null ? st.debWins : 0; add(e.turn, `Debate night: you won ${st.debWins != null ? st.debWins : '?'} of ${tot} ${tot === 4 ? 'questions' : 'exchanges'}`, w > tot / 2 ? 'up' : w < tot / 2 ? 'dn' : 'flat'); }
      if (e.card === 'WORLD') add(e.turn, `World news: ${e.t}`, e.tone || 'flat'); if (e.card === 'LATE') add(e.turn, 'The Late Scandal', 'dn'); if (e.card === 'MONEY') add(e.turn, 'The costings attack', e.tone || 'flat');
      if (e.backflip) add(e.turn, `Backflip on ${C.stanceNames[e.backflip] || e.backflip}`, 'dn'); if (e.card === 'REVOLT' || e.card === 'SPEC') add(e.turn, 'Leadership trouble', 'dn'); });
    const pts = ents.filter(e => !e.dec && !e.interrupt), rk = e => (e.pd || 0) + (e.dn || 0) / 10;
    const best = pts.slice().sort((a, b) => rk(b) - rk(a))[0], worst = pts.slice().sort((a, b) => rk(a) - rk(b))[0];
    if (best && rk(best) > 0) add(best.turn, `Best day: ${best.h || best.t}`, 'up'); if (worst && rk(worst) < 0) add(worst.turn, `Worst day: ${worst.h || worst.t}`, 'dn');
    out.sort((a, b) => a.t - b.t);
    const W = 680, Hh = 220, L = 42, R = 60, T = 16, B = 30, vs = H.map(x => x.v).concat([r.nat[st.party]]), lo = Math.floor(Math.min(...vs) - 1), hi = Math.ceil(Math.max(...vs) + 1);
    const X = t => L + t / (st.T + 1) * (W - L - R), Y = v => T + (hi - v) / (hi - lo || 1) * (Hh - T - B), vAt = t => (H.filter(x => x.t <= t).pop() || H[0]).v;
    const path = H.map((x, j) => `${j ? 'L' : 'M'}${X(x.t).toFixed(1)} ${Y(x.v).toFixed(1)}`).join(''), ex = X(st.T + 1), ey = Y(r.nat[st.party]);
    const yt = [lo, (lo + hi) / 2, hi].map(v => `<text class="rc-ax" x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v.toFixed(v % 1 ? 1 : 0)}%</text>`).join('');
    return `<section class="fp-recap mo" style="--pc:${PC(st.party)}">${fig(n, 'Your Vote, and the Moments That Moved It', 'Your first-preference vote in the poll average after each turn, with the campaign’s key moments numbered. The dot at the end is the count.')}
      <div class="rc-wrap"><svg class="rc" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Your vote went from ${H[0].v.toFixed(1)}% to ${r.nat[st.party].toFixed(1)}% on the night.">${yt}
        <path class="rc-poll" d="${path}"/><line class="rc-end" x1="${X(H[H.length - 1].t).toFixed(1)}" y1="${Y(H[H.length - 1].v).toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><circle class="rc-res" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="6"/><text class="rc-lab" x="${(ex + 9).toFixed(1)}" y="${(ey + 5).toFixed(1)}">${r.nat[st.party].toFixed(1)}%</text>
        ${out.map((m, k) => `<g class="mo-m ${m.cls}"><line x1="${X(m.t).toFixed(1)}" x2="${X(m.t).toFixed(1)}" y1="${(Y(vAt(m.t)) + 8).toFixed(1)}" y2="${Hh - B + 4}"/><circle cx="${X(m.t).toFixed(1)}" cy="${Y(vAt(m.t)).toFixed(1)}" r="9"/><text x="${X(m.t).toFixed(1)}" y="${(Y(vAt(m.t)) + 4).toFixed(1)}" text-anchor="middle">${k + 1}</text><title>${esc(m.txt)}</title></g>`).join('')}
        ${[0, 5, 10, 15, 20].map(t => `<text class="rc-ax" x="${X(t).toFixed(1)}" y="${Hh - 6}" text-anchor="middle">${t ? 'T' + t : 'Start'}</text>`).join('')}</svg></div>
      <ol class="mo-list">${out.map(m => `<li class="${m.cls}"><span class="lg-t">${esc(dayOf(m.t))}</span>${esc(m.txt)}</li>`).join('')}</ol></section>`; }
  // the inquiry: why it went the way it did, and what to do next time
  function inquiryOut() { const r = st.result, me = st.party, won = r.gov === me || (C.PARTIES[me].cross && st.tier.k <= 1), N = C.PARTIES[me].n, F = [], tips = [];
    const H = st.hist || [], v0 = H.length ? H[0].v : st.nat0[me], v1 = r.nat[me];
    F.push([v1 >= v0 ? 'up' : 'dn', `Your first-preference vote went from ${v0.toFixed(1)}% at the start to ${v1.toFixed(1)}% on the night.`]);
    const pts = st.log.filter(e => e.phase === 'CAMPAIGN' && !e.dec && !e.interrupt), rk = e => (e.pd || 0) + (e.dn || 0) / 10;
    const b = pts.slice().sort((a, c) => rk(c) - rk(a))[0], w = pts.slice().sort((a, c) => rk(a) - rk(c))[0];
    if (b && rk(b) > 0) F.push(['up', `The best call: “${b.h || b.t}” (${dayOf(b.turn).toLowerCase()}).`]); if (w && rk(w) < 0) F.push(['dn', `The worst call: “${w.h || w.t}” (${dayOf(w.turn).toLowerCase()}).`]);
    if (st.debWins != null) { const tot = st.debTotal || (st.deb && st.deb.total) || ((st.log || []).filter(e => e.deb).length || 4); F.push([st.debWins > tot / 2 ? 'up' : st.debWins < tot / 2 ? 'dn' : 'flat', `You won ${st.debWins} of ${tot} debate ${tot === 4 ? 'questions' : 'exchanges'}.`]); if (st.debWins < tot / 2) tips.push('Read the rival’s tell before the debate: an attack beats a one-liner, calm beats an attack, a one-liner beats calm.'); }
    F.push([st.minUnity >= 50 ? 'up' : 'dn', `Caucus unity never fell below ${Math.round(st.minUnity)}.`]); if (st.minUnity < 40) tips.push('Protect caucus unity: under 40 the leaks start, and under 30 your leadership is in play.');
    if (st.backflips) { F.push(['dn', `${st.backflips} backflip${st.backflips > 1 ? 's' : ''} cost you votes and momentum.`]); tips.push('Pick a side on each issue and stay there: every backflip costs votes, momentum and unity.'); }
    if (st.offBrands) { F.push(['dn', `${st.offBrands} off-brand answer${st.offBrands > 1 ? 's' : ''} cost you credibility and unity.`]); tips.push('Stay near your party’s home ground: an answer far from it wins less and costs caucus unity.'); }
    if (st.ledger && E.newBn(st) >= E.LEDGER.attack) { const ok = st.flags.includes('PASSED_PBO_CLEAN'); F.push([ok ? 'up' : 'dn', `About $${Math.round(st.ledger.bn)} billion in promises${ok ? ', with clean costings' : ' and no clean costings'}.`]); if (!ok) tips.push('Get your costings cleared before the final week, or the black-hole story will follow you.'); }
    const last = H[H.length - 1]; if (last && last.c != null) { const m = last.c - last.s; if (Math.abs(m) >= 3) F.push([m > 0 ? 'up' : 'dn', `The polls had you ${Math.abs(m)} seats too ${m > 0 ? 'low' : 'high'} by the final week.`]); }
    if (st.bank) F.push(['up', `Your early-voting drive banked ${Math.round(st.bank * 100)}% of your vote before the last days.`]);
    if (st.pp >= 50) { F.push(['dn', `You finished with ${st.pp} Political Power unspent.`]); tips.push('Spend your Political Power: decisions like blitzes and drives are worth more than a full war chest.'); }
    if (!tips.length) tips.push(won ? 'Do it again from a harder opening, or on Hard.' : 'Try a different week-one tour: the states you visit early decide where your momentum lands.');
    return `<section class="fp-inq ${won ? 'won' : 'lost'}" style="--pc:${PC(me)}"><span class="inq-stamp">${won ? 'Won' : 'Lost'}</span><div class="kick">The inquiry</div><h3>${won ? `Why ${esc(N)} Won` : `Why ${esc(N)} ${C.PARTIES[me].cross ? 'Fell Short' : 'Lost'}`}</h3>
      <ul class="inq-f">${F.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join('')}</ul><div class="kick">Next time</div><ol class="inq-t">${tips.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>`; }
  // the count’s seat-by-seat winners, if still in memory (a reloaded run only keeps the totals)
  const lastLikely = () => (st.result && st.result.likely) || null;
  // the seats to watch, settled
  function spotsOut() { const sp = st.result.spots; if (!sp || !sp.length) return '';
    return `<section class="fp-spots">${fig('#', 'The Seats to Watch', 'The seats you followed through the campaign, and how they fell.')}<ul class="spot-cards">${sp.map(x => `<li class="${x.mine ? 'up' : 'dn'}" style="--wc:${PC(x.win)}">
      <span class="sc-st">${x.st} · held by ${PFULL(x.inc)}</span><b class="sc-n">${esc(x.n)}</b><span class="sc-stamp">${x.mine ? 'Won' : 'Lost'}</span>
      <span class="sc-res"><i></i>${PN(x.win)} ${x.inc === x.win ? 'hold' : 'gain'}</span>
      ${x.poll != null ? `<span class="sc-poll"><span class="sc-bar"><i style="width:${Math.max(0, Math.min(100, x.poll)).toFixed(1)}%"></i><b></b></span><small>Last local poll had you ${x.poll >= 50 ? 'ahead' : 'behind'}, ${x.poll.toFixed(1)}%</small></span>` : ''}</li>`).join('')}</ul></section>`; }
  // a shareable result card, drawn on a canvas in the site’s broadsheet style
  function shareText() { const r = st.result, L = E.ldrOf(st); return `Australia 2028 Election Simulator, campaign mode: ${L.name} (${C.PARTIES[st.party].n}): ${st.tier.n}, ${r.seats[st.party]} seats. Score ${st.score}${st.daily ? ' in the daily challenge for ' + st.daily : ''}.`; }
  function shareCard() {
    const r = st.result, L = E.ldrOf(st), cv = document.createElement('canvas'), W = 1200, H = 630; cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#000', pc = p => css({ ALP: '--alp', LNP: '--coa', ONP: '--on', GRN: '--grn', IND: '--ind', KAP: '--kap', DEM: '--dem', OTH: '--oth' }[p]);
    const INK = '#16140f', MUTED = '#5d6670';
    g.fillStyle = '#f5f1e8'; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(0, 0, W, 10); g.fillStyle = pc(st.party); g.fillRect(0, 10, W, 8);
    g.fillStyle = '#c8102e'; g.fillRect(60, 52, 210, 54); g.fillStyle = '#fff'; g.font = '900 34px Fraunces, Georgia, serif'; g.fillText('XYZ NEWS', 78, 91);
    g.fillStyle = MUTED; g.font = '600 19px "IBM Plex Mono", monospace'; g.fillText('ELECTION SPECIAL · CAMPAIGN MODE', 296, 88);
    g.fillStyle = INK; g.fillRect(60, 126, W - 120, 3); g.fillRect(60, 133, W - 120, 1);
    // left: the result
    g.fillStyle = pc(st.party); g.font = '900 72px Fraunces, Georgia, serif'; g.fillText(st.tier.n, 60, 222, 640);
    g.fillStyle = INK; g.font = 'italic 28px "Source Serif 4", Georgia, serif'; g.fillText(`${L.name} · ${C.PARTIES[st.party].n} · ${r.seats[st.party]} seats`, 60, 268, 640);
    const ps = st.party === 'KAP' ? ['ALP', 'LNP', 'ONP', 'GRN', 'KAP'] : st.party === 'DEM' ? ['ALP', 'LNP', 'ONP', 'GRN', 'DEM'] : ['ALP', 'LNP', 'ONP', 'GRN', 'IND'], cw = 128; g.fillRect(60, 300, 640, 2);
    ps.forEach((p, k) => { g.fillStyle = pc(p); g.font = '900 54px Fraunces, Georgia, serif'; g.fillText(String(r.seats[p] || 0), 64 + k * cw, 368); g.fillStyle = INK; g.font = '600 14px "IBM Plex Mono", monospace'; g.fillText(PS(p).toUpperCase(), 66 + k * cw, 394); });
    let x = 60; ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM', 'OTH'].forEach(p => { const w = 640 * (r.seats[p] || 0) / 150; g.fillStyle = pc(p); g.fillRect(x, 418, w, 24); x += w; });
    g.fillStyle = INK; g.fillRect(60 + 640 * 76 / 150, 410, 3, 40);
    g.font = '600 19px "IBM Plex Mono", monospace'; g.fillText(`SCORE ${st.score}  ·  HONOURS ${(st.ach || []).length}  ·  ${st.daily ? 'DAILY ' + st.daily : E.DIFF[st.diff].n.toUpperCase()}${st.iron ? '  ·  IRONMAN' : ''}`, 60, 494, 640);
    if (r.hung) { g.fillStyle = MUTED; g.font = 'italic 21px "Source Serif 4", Georgia, serif'; g.fillText(`Hung parliament: ${PN(r.gov)} governs.`, 60, 530, 640); }
    // right: the campaign in one line, and the seats to watch
    const bx = 740, by = 160, bw = 400, bh = 380; g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(bx, by, bw, bh);
    
    const LKm = lastLikely(), HX = APP.HEX; let mapped = false;
    if (LKm && HX && HX.cells && window.Path2D) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; Object.values(HX.cells).forEach(c => { x0 = Math.min(x0, c.c[0]); y0 = Math.min(y0, c.c[1]); x1 = Math.max(x1, c.c[0]); y1 = Math.max(y1, c.c[1]); });
      const pad = 26, vw = x1 - x0 + 2 * pad, vh = y1 - y0 + 2 * pad, mw = bw - 36, mh = 215, sc = Math.min(mw / vw, mh / vh), ox = bx + 18 + (mw - vw * sc) / 2, oy = by + 44 + (mh - vh * sc) / 2;
      g.fillStyle = MUTED; g.font = '600 15px "IBM Plex Mono", monospace'; g.fillText('EVERY SEAT, BY STATE', bx + 18, by + 30);
      g.save(); g.translate(ox, oy); g.scale(sc, sc); g.translate(-(x0 - pad), -(y0 - pad));
      APP.D.seats.forEach((s2, i) => { const c = HX.cells[s2.n]; if (!c) return; g.fillStyle = css('--' + APP.P[LKm[i]].k) || '#999'; g.fill(new Path2D(c.d)); g.strokeStyle = '#f5f1e8'; g.lineWidth = 1.4 / sc; g.stroke(new Path2D(c.d)); });
      if (HX.hbord) { g.strokeStyle = INK; g.lineWidth = 1.6 / sc; g.stroke(new Path2D(HX.hbord)); } g.restore(); mapped = true; }
    const Hs = (st.hist || []).filter(h => h.s != null); if (!mapped && Hs.length > 1) { g.fillStyle = MUTED; g.font = '600 15px "IBM Plex Mono", monospace'; g.fillText('YOUR SEATS IN THE POLLS', bx + 18, by + 30);
      const big = !C.PARTIES[st.party].cross, vals = Hs.map(h => h.s).concat([r.seats[st.party]], big ? [76] : []), lo = Math.max(0, Math.min(...vals) - (big ? 5 : 2)), hi = Math.min(150, Math.max(...vals) + (big ? 5 : 2)), cx0 = bx + 22, cx1 = bx + bw - 60, cy0 = by + 48, cy1 = by + 210;
      const X = t => cx0 + t / (st.T + 1) * (cx1 - cx0), Y = v => cy0 + (hi - v) / (hi - lo || 1) * (cy1 - cy0);
      if (big) { g.setLineDash([4, 5]); g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(cx0, Y(76)); g.lineTo(cx1 + 30, Y(76)); g.stroke(); g.setLineDash([]);
        g.fillStyle = INK; g.font = '600 13px "IBM Plex Mono", monospace'; g.fillText('76', cx1 + 34, Y(76) + 4); }
      else { g.fillStyle = MUTED; g.font = '600 13px "IBM Plex Mono", monospace'; g.fillText(String(hi), cx1 + 34, cy0 + 4); g.fillText(String(lo), cx1 + 34, cy1 + 4); }
      g.strokeStyle = pc(st.party); g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); Hs.forEach((h, j) => { const px = X(h.t), py = Y(h.s); j ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
      const last = Hs[Hs.length - 1], ex = X(st.T + 1), ey = Y(r.seats[st.party]); g.setLineDash([2, 4]); g.strokeStyle = MUTED; g.lineWidth = 2; g.beginPath(); g.moveTo(X(last.t), Y(last.s)); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]);
      g.fillStyle = pc(st.party); g.beginPath(); g.arc(ex, ey, 9, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.fillStyle = MUTED; g.font = '600 12px "IBM Plex Mono", monospace'; g.fillText('START', cx0 - 4, cy1 + 22); g.fillText('COUNT', ex - 22, cy1 + 22); }
    const sp = r.spots || []; g.fillStyle = MUTED; g.font = '600 15px "IBM Plex Mono", monospace'; g.fillText('SEATS TO WATCH', bx + 18, by + 270);
    sp.slice(0, 3).forEach((z, k) => { const y = by + 302 + k * 26; g.fillStyle = z.mine ? css('--grn') : css('--alp'); g.font = '800 20px Fraunces, Georgia, serif'; g.fillText(z.mine ? '✓' : '✗', bx + 18, y);
      g.fillStyle = INK; g.font = '20px "Source Serif 4", Georgia, serif'; g.fillText(`${z.n} (${z.st}) · ${z.mine ? 'won' : 'lost'}`, bx + 44, y, bw - 60); });
    if (!sp.length) { g.fillStyle = MUTED; g.font = 'italic 18px "Source Serif 4", Georgia, serif'; g.fillText('None this campaign.', bx + 18, by + 302); }
    g.fillStyle = MUTED; g.font = 'italic 17px "Source Serif 4", Georgia, serif'; g.fillText('Fictional game result from the Australia 2028 Election Simulator. XYZ News is not a real outlet.', 60, 608);
    try { return cv.toDataURL('image/png'); } catch (e) { return null; }
  }
  // where this result sits in the record since 1949, by share of House seats
  function histLine(p, s) { const H = C.HIST || [], name = { ALP: 'Labor', LNP: 'the Coalition' }[p], sh = s / 150;
    if (p === 'GRN') return s > 4 ? `A record: the Greens’ best was 4 House seats, in 2022.` : s === 4 ? 'Equal to the Greens’ record of 4 House seats, set in 2022.' : `The Greens’ record is 4 House seats, set in 2022.`;
    if (p === 'ONP') return s > 0 ? `One Nation had never won a House seat at a general election before. Now it has ${s}.` : 'One Nation has still never won a House seat at a general election.';
    if (p === 'KAP') return s >= 76 ? `A seismic political earthquake: Katter’s Australian Party had never held more than one House seat before, and now commands ${/^8|^(11|18)$/.test(String(s)) ? 'an' : 'a'} ${s}-seat majority.` : s > 1 ? `Katter’s Australian Party had never held more than one House seat before. Now it holds ${s}.` : s === 1 ? 'Katter’s Australian Party remains a one-seat force.' : 'Katter’s Australian Party is left without a House seat for the first time since it was founded in 2011.';
    if (p === 'DEM') return s >= 76 ? `Unprecedented in Australian history: the Australian Democrats had never won a single House of Representatives seat before, and now hold ${/^8|^(11|18)$/.test(String(s)) ? 'an' : 'a'} ${s}-seat majority.` : s > 0 ? `The Australian Democrats had never won a House of Representatives seat in their history. Now they hold ${s}.` : 'The Australian Democrats have still never won a House of Representatives seat.';
    if (!name) return ''; const k = p === 'ALP' ? 2 : 3, f = x => x[k] / x[1], cap = name.charAt(0).toUpperCase() + name.slice(1);
    // shares within about half a seat count as equal, so 58 of 150 matches 58 of 151 instead of "beating" it
    const EQ = 0.6 / 150, same = x => Math.abs(f(x) - sh) < EQ, also = x => same(x) && x[k] === s ? `also won ${s} seats` : `won ${x[k]} of ${x[1]} seats`;
    const hi = H.filter(x => f(x) >= sh - EQ), lo = H.filter(x => f(x) <= sh + EQ), last = H[H.length - 1][0];
    if (!hi.length) { const b = H.reduce((a, x) => f(x) > f(a) ? x : a); return `${cap}’s biggest share of the House since at least 1949, beating ${b[k]} of ${b[1]} in ${b[0]}.`; }
    if (!lo.length) { const w = H.reduce((a, x) => f(x) < f(a) ? x : a); return `${cap}’s smallest share of the House since at least 1949, below ${w[k]} of ${w[1]} in ${w[0]}.`; }
    const bh = hi[hi.length - 1], wl = lo[lo.length - 1];
    if (bh[0] !== last) return `${cap}’s best result since ${bh[0]}, when it ${also(bh)}.`;
    if (wl[0] !== last) return `${cap}’s worst result since ${wl[0]}, when it ${also(wl)}.`;
    const L = H[H.length - 1]; return `Level with ${name}’s ${L[0]} result of ${L[k]} seats.`; }
  function showArticle() { const slot = $('cmpartslot'); if (!slot || !window.APP || !APP.article) return; if (APP.replay && APP.replay.active()) APP.replay.skip();
    APP.nameSaltV = nameSalt(); APP.cmpParty = st.party; APP.govOv = govIndex(); const n0 = st && st.result && st.result.hung ? (st.result.neg || st.neg) : null; APP.negOv = n0 && n0.out ? n0 : null; APP.article(); borrow('article', slot); }
  function vVerdict() { let k = 2; return vVerdict0().replace(/Fig\. #/g, () => 'Fig. ' + (k++)); }
  function vVerdict0() {
    const r = st.result, L = E.ldrOf(st), fresh = new Set((st.ach || []).map(a => a.id)), met = A.met(st, r);
    const big = ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM', 'OTH'].filter(p => (p === 'KAP' ? (st.party === 'KAP' || (r.seats.KAP || 0) >= 2) : p === 'DEM' ? (st.party === 'DEM' || (r.seats.DEM || 0) >= 2) : p === 'OTH' ? !!r.seats.OTH : true));
    const head = r.gov === st.party ? (st.tier.k === 0 ? 'in a landslide' : r.hung ? 'in a hung parliament' : 'to a majority') : '';
    const hl = st.tier.k === 0 ? st.tier.n : r.gov === st.party ? `${surname(L.name)} wins ${head.replace(/^in |^to /, m => m)}` : st.tier.n;
    const det = achOpen && met.find(a => a.id === achOpen);
    const neg0 = r.neg || st.neg, kmDeal0 = !!(r.hung && neg0 && neg0.mode === 'king' && neg0.out && neg0.out.kingOk && neg0.out.back === r.gov);
    const secretBanner = st.secretUnlock === 'DEM'
      ? `<section class="verdict-secret-unlock" role="status"><div class="kick">Secret Vault unlocked</div><h3>The Australian Democrats Have Entered the Vault</h3><p>Winning a majority government as Katter’s Australian Party unlocked a hidden playable party: the <b>Australian Democrats</b>, led by <b>Don Chipp</b> and <b>Natasha Stott Despoja</b>. Find their cards in the Democrats Vault pack in the Store.</p><div class="cmp-endbtns"><button type="button" data-a="pack">Open Card Store</button></div></section>`
      : '';
    const mateBanner = st.mateUnlock ? `<section class="verdict-mate-unlock" role="status">${matePic(st.mateUnlock, st.party)}<div><div class="kick">Running mate unlocked</div><h3>${esc(st.mateUnlock)} Joins Your Bench</h3><p>Won with ${esc(st.mateUnlock)} as deputy, so any ${esc(PN(st.party))} leader can now pick them as deputy or ${esc(treTitle().toLowerCase())}.</p></div></section>` : '';
    return toolbar() + `<article class="cmp-front verdict" style="--pc:${PC(st.party)}"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">Election special · final result</span></div>
      <div class="kick">${esc(C.PARTIES[st.party].n)} · ${esc(L.name)} · ${st.tier.k < 3 ? 'Tier ' + (st.tier.k + 1) : 'Defeat'}${st.scen && st.scen !== 'std' && E.scenOf(st.scen) ? ' · ' + esc(E.scenOf(st.scen).n) : ''}</div>
      <h2 id="cmp-title" class="fp-hl" tabindex="-1">${esc(st.tier.n)}<span class="v-stamp t${st.tier.k}" aria-hidden="true">${st.tier.k < 3 ? 'Tier ' + (st.tier.k + 1) : 'Defeat'}</span></h2>
      <p class="fp-deck">${kmDeal0 ? `${esc(L.name)} plays kingmaker with ${r.seats[st.party]} seat${r.seats[st.party] === 1 ? '' : 's'}, putting ${PN(r.gov)} into government.` : `${esc(L.name)} ${r.gov === st.party ? 'forms government' : C.PARTIES[st.party].cross ? (st.tier.k <= 2 ? 'finishes' : 'is left') : 'falls short'} with ${r.seats[st.party]} seat${r.seats[st.party] === 1 ? '' : 's'}. ${r.hung ? `Hung parliament: ${PN(r.gov)} governs.` : PN(r.gov) + ' majority.'}`}</p>
      ${secretBanner}${mateBanner}
      <div class="fp-odds">${big.map(p => `<span class="${p === st.party ? 'me' : ''}" style="--c:${PC(p)}"><b class="num">${r.seats[p] || 0}</b><small>${PS(p)}</small></span>`).join('')}</div>
      ${seatbar(r.seats, st.seats0)}
      ${(() => { const h = histLine(st.party, r.seats[st.party]); return h ? `<p class="fp-hist"><span class="kick">For the record</span> ${esc(h)}</p>` : ''; })()}
      <div class="kick tier-k">How the result is graded ${SiteBar.ib('tier', 'tiers')}</div><ol class="tierrow">${C.tiers[st.party].map(([n], k) => `<li class="${k === st.tier.k ? 'on' : ''}"><small>${k < 3 ? 'Tier ' + (k + 1) : 'Defeat'}</small><b>${esc(n)}</b></li>`).join('')}</ol>
      <div class="fp-cols"><div class="fp-story"><div class="kick">The history books</div><p class="cmp-epi">${esc(epilogue())}</p></div>
        <aside class="fp-side"><div class="kick">The night in numbers</div><dl>
          <dt><span data-info="@tpp">Two-party (Labor v Coalition)</span></dt><dd class="num">${r.tpp.toFixed(1)}–${(100 - r.tpp).toFixed(1)}</dd>
          <dt>Your first preferences</dt><dd class="num">${(r.nat[st.party] || 0).toFixed(1)}% <small>${sgn((r.nat[st.party] || 0) - (st.nat0[st.party] || 0), 1)}</small></dd>
          ${r.leaderSeat ? `<dt>${esc(r.leaderSeat)}</dt><dd>${r.leaderSeatWon ? 'Held' : 'Lost'}</dd>` : ''}
          <dt><span data-info="@score">Score</span>${st.diff !== 'std' ? ` (${E.DIFF[st.diff].n.toLowerCase()})` : ''}${st.daily ? ' · daily' : ''}${st.iron ? ' · Ironman' : ''}</dt><dd class="num">${st.score || 0}</dd>
          ${st.dustEarned ? `<dt>Card Dust earned</dt><dd class="num">+${st.dustEarned}</dd>` : ''}
          ${st.packEarned ? `<dt>Prestige pack token${st.prestigeRun ? ` (run #${st.prestigeRun})` : ''}</dt><dd class="num">+1</dd>` : ''}
          <dt>${SX('unity', 'in')}<span data-info="@unity">Lowest caucus unity</span></dt><dd class="num">${Math.round(st.minUnity)}</dd><dt>${SX('pp', 'in')}<span data-info="@pp">Political Power left</span></dt><dd class="num">${st.pp}</dd></dl></aside></div>
      ${hungOut()}
      <section class="fp-glance">${fig(1, 'The Result at a Glance', r.sen ? 'Outer ring: the House. Inner ring: the Senate. Solid bands are this election; the faded bands behind them are the chamber before it.' : 'Solid: this election. Faded: 2025.')}${glance({ seats: r.seats, nat: r.nat, central: lastLikely(), tpp: lastLikely() && APP.tpps ? APP.tpps() : null, inner: r.sen ? { ALP: r.sen.ALP, LNP: r.sen.LNP, GRN: r.sen.GRN, ONP: r.sen.ONP, OTH: r.sen.OTH } : null, prevIn: senBefore(), innerLab: 'Senate', chamberCap: r.sen ? 'House, and the Senate inside it' : 'The House' })}</section>
      <section class="fp-report">${seatCall(pinnedResult())}<div id="cmpartslot"></div></section>
      ${promiseTracker()}
      ${recap('#')}
      ${momentsOut('#')}
      ${inquiryOut()}
      ${spotsOut()}
      ${senateOut()}
      ${pollsWrong()}
      ${statsOut()}
      <section class="fp-honours"><div class="kick">Honours from this run <small>${met.length ? 'tap one to see how you earned it' : ''}</small></div>
        ${met.length ? `<div class="medal-row">${met.map(a => medal(a, { fresh: fresh.has(a.id), run: true })).join('')}</div>${det ? achDetail(det, A.why(det, st, r)) : ''}` : '<p class="cmp-note">None this time. Open Honours to see what each one takes.</p>'}</section>
      ${shareURL ? `<div class="share-modal" role="dialog" aria-label="Your result card"><img src="${shareURL}" alt="Result card: ${esc(L.name)}, ${esc(st.tier.n)}, ${r.seats[st.party]} seats"><p class="cmp-note">Long-press or right-click the card to save it.</p><div class="cmp-endbtns"><button type="button" data-a="copyres">Copy the result as text</button><button type="button" class="ghost" data-a="shareclose">Close</button></div></div>` : ''}
      <div class="cmp-endbtns"><button type="button" data-a="results">See the full results</button><button type="button" class="ghost" data-a="sandbox">Explore it in the sandbox</button><button type="button" class="ghost" data-a="share">Save result as image</button><button type="button" class="ghost" data-a="new">Play again</button><button type="button" class="ghost" data-a="exit">Exit campaign</button></div>
      <p class="cmp-note">The results page now shows your campaign: the map, the XYZ News report and every seat. The sandbox stays locked until you exit, or until you take the campaign into it: that ends this run and opens the sandbox with your campaign’s settings to tweak.</p></article>`;
  }
  // the week in review (after weeks 1–4) and the tour for the coming week
  const STATES = [['NSW', 46], ['VIC', 38], ['QLD', 30], ['WA', 16], ['SA', 10], ['TAS', 5], ['ACT', 3], ['NT', 2]];
  // a mini map of Australia for each state card: that state filled, the rest faint (simplified outlines, lon/lat)
  const AUPOLY = {
    WA: [[129,-14.9],[128.1,-15.2],[126.8,-13.9],[125.3,-14.6],[124.4,-16.3],[122.9,-16.4],[122.2,-17.9],[121.2,-19.5],[119,-20.2],[117,-20.6],[114.7,-21.8],[113.6,-22.6],[113.4,-24.5],[114.2,-26.3],[115,-29.5],[115.7,-31.7],[115.1,-33.6],[115,-34.3],[116.6,-35],[118,-35],[119.9,-33.9],[122,-33.9],[123.6,-33.9],[124.2,-32.9],[126,-32.3],[129,-31.7]],
    NT: [[129,-14.9],[129.6,-13.5],[130.3,-12.4],[131,-12.1],[132.6,-11.5],[133.5,-11.8],[135.2,-12.2],[136.8,-12.2],[136.5,-13.3],[135.5,-14.8],[137.5,-16.2],[138,-16.5],[138,-26],[129,-26]],
    SA: [[129,-26],[141,-26],[141,-38.05],[140,-37.5],[139.6,-36.9],[139.3,-35.6],[138.1,-35.6],[138.5,-34.8],[137.8,-32.6],[137.4,-34],[136.8,-35],[135.9,-34.8],[134.2,-32.7],[132.2,-32],[131.2,-31.5],[129,-31.7]],
    QLD: [[138,-16.5],[139.3,-17.4],[140.8,-17.4],[141.6,-15],[141.6,-12.6],[142.5,-10.7],[143.3,-11.9],[143.8,-14.4],[145.3,-14.9],[145.4,-16.4],[146.1,-17.6],[146.3,-19],[148.8,-20.3],[150.5,-22.4],[151.2,-23.8],[153.2,-25.9],[153.1,-27.5],[153.55,-28.2],[151,-28.9],[149,-29],[141,-29],[141,-26],[138,-26]],
    NSW: [[141,-29],[149,-29],[151,-28.9],[153.55,-28.2],[153.6,-29],[153.3,-30.3],[152.9,-31.5],[152.5,-32.4],[151.3,-33.6],[150.9,-34.5],[150.2,-35.7],[149.9,-37.5],[148.2,-36.8],[147,-36.1],[144.9,-35.9],[143.3,-35],[141,-34]],
    VIC: [[141,-34],[143.3,-35],[144.9,-35.9],[147,-36.1],[148.2,-36.8],[149.9,-37.5],[148,-37.8],[146.3,-39],[145.4,-38.5],[144.9,-37.9],[144.4,-38.3],[143.5,-38.8],[142,-38.4],[141,-38.05]],
    TAS: [[144.6,-40.7],[146.5,-41.1],[148.3,-40.9],[148.3,-42.2],[147.9,-43.2],[146.9,-43.6],[145.9,-43.5],[145.2,-42.2]],
    ACT: [[148.8,-35.1],[149.4,-35.1],[149.4,-35.9],[148.8,-35.9]] };
  const AUD = Object.fromEntries(Object.entries(AUPOLY).map(([k, pts]) => [k, 'M' + pts.map(([x, y]) => `${((x - 112.5) * .89).toFixed(1)},${(-y - 10.3).toFixed(1)}`).join('L') + 'Z']));
  const stMini = k => `<svg class="sc-map" viewBox="0 0 37 34" aria-hidden="true">${Object.keys(AUD).filter(s => s !== k && s !== 'ACT').map(s => `<path d="${AUD[s]}"/>`).join('')}<path class="me" d="${AUD[k]}"/>${k === 'ACT' ? `<circle class="me-r" cx="${((149.1 - 112.5) * .89).toFixed(1)}" cy="${(35.5 - 10.3).toFixed(1)}" r="2.6"/>` : ''}</svg>`;
  const STNAME = { NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland', WA: 'Western Australia', SA: 'South Australia', TAS: 'Tasmania', ACT: 'Canberra', NT: 'Northern Territory' };
  // each state’s sporting colours, for the band on its tour card
  const STCOL = { NSW: ['#1f6fb2', '#0b2f5e'], VIC: ['#16305f', '#0a1730'], QLD: ['#7a1f3d', '#4a0f24'], WA: ['#1d1d1d', '#c99a06'], SA: ['#b3122b', '#0b2a5c'], TAS: ['#0b6b4f', '#c9930d'], ACT: ['#0057a8', '#c9a400'], NT: ['#b4521a', '#2a1a10'] };
  function weekReview() {
    const wk = st.T / 5, w = st.review, ents = st.log.filter(e => e.phase === 'CAMPAIGN' && !e.dec && !e.interrupt && Math.ceil(e.turn / wk) === w);
    if (!ents.length) return '';
    const rank = e => (e.pd || 0) + (e.dn || 0) / 10, best = ents.slice().sort((a, b) => rank(b) - rank(a))[0], worst = ents.slice().sort((a, b) => rank(a) - rank(b))[0];
    const start = st.hist.find(x => x.t === (w - 1) * wk) || st.hist[0], h = st.hist.filter(x => x.t > (w - 1) * wk && x.t <= w * wk), end = h.length ? h[h.length - 1] : start;
    const s0 = start.s, s1 = end.s, d = s1 - s0, tone = d > 0 ? 'up' : d < 0 ? 'dn' : 'flat', L = E.ldrOf(st);
    // the week’s seat line
    const pts = [start].concat(h), lo = Math.min(...pts.map(p => p.s)) - 2, hi = Math.max(...pts.map(p => p.s)) + 2, W = 620, H = 150, X = k => 14 + k * (W - 28) / Math.max(1, pts.length - 1), Y = v => H - 16 - (v - lo) / Math.max(1, hi - lo) * (H - 34);
    const line = pts.map((p, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(p.s).toFixed(1)}`).join(''), area = line + `L${X(pts.length - 1).toFixed(1)} ${H - 10}L${X(0).toFixed(1)} ${H - 10}Z`;
    const maj = 76 >= lo && 76 <= hi ? `<line class="wk-76" x1="8" x2="${W - 8}" y1="${Y(76).toFixed(1)}" y2="${Y(76).toFixed(1)}"/><text class="wk-76t" x="${W - 10}" y="${(Y(76) - 4).toFixed(1)}" text-anchor="end">76 to win</text>` : '';
    const chart = `<svg class="wk-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your seats in the poll average each day this week, from ${s0} to ${s1}">${maj}<path class="wk-area" d="${area}"/><path class="wk-line" d="${line}" pathLength="1"/>${pts.map((p, k) => `<circle class="wk-dot${k === pts.length - 1 ? ' last' : ''}" cx="${X(k).toFixed(1)}" cy="${Y(p.s).toFixed(1)}" r="${k === pts.length - 1 ? 4.5 : 3}" style="--k:${k}"/>`).join('')}${pts.map((p, k) => `<text class="wk-day" x="${X(k).toFixed(1)}" y="${H - 1}" text-anchor="middle">${k ? 'D' + k : 'Start'}</text>`).join('')}</svg>`;
    const stat = (ic, lab, a, b, fmt) => { const dd = b - a; return `<div class="wk-stat">${SX(ic)}<span><small>${lab}</small><b class="num">${fmt(b)}</b><em class="${dd > 0.05 ? 'up' : dd < -0.05 ? 'dn' : ''}">${dd > 0.05 ? '▲' : dd < -0.05 ? '▼' : '='} ${fmt(Math.abs(dd))} this week</em></span></div>`; };
    const mom = (e, good) => `<div class="wk-mo ${good ? 'up' : 'dn'}">${TM(good ? 2 : -2)}<span><small>${good ? 'Best moment' : 'Worst moment'}</small><b>${esc(e.h || e.t)}</b>${e.pd ? `<em>${e.pd > 0 ? '+' : '−'}${Math.abs(e.pd)} seat${Math.abs(e.pd) === 1 ? '' : 's'}</em>` : ''}</span></div>`;
    const t = (st.targets || []).find(x => x.w === w);
    return `<article class="cmp-front week wk-v2 t-${tone}"><div class="wk-in"><div class="wk-mast"><span class="xyzlogo">XYZ News</span><span class="wk-ed">Weekend edition</span><span class="wk-no">Week ${w} of 5</span></div>
      <h2 id="cmp-title" class="wk-hl" tabindex="-1">${d > 0 ? 'A Good Week' : d < 0 ? 'A Rough Week' : 'A Week of Trench Warfare'} for ${esc(surname(L.name))}</h2>
      <div class="wk-hero"><div class="wk-chartbox"><div class="kick">Your seats, day by day</div>${chart}</div>
        <div class="wk-delta"><span class="wk-med">${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)}</span><p><b class="num">${s0} → ${s1}</b> seats in the poll average</p></div></div>
      <div class="wk-stats">${stat('poll', 'Your vote', start.v, end.v, v => (+v).toFixed(1) + '%')}${stat('unity', 'Caucus unity', start.u, end.u, v => Math.round(v))}${stat('mom', 'Momentum', start.m, end.m, v => Math.round(v))}</div>
      <div class="wk-mos">${mom(best, true)}${best !== worst ? mom(worst, false) : ''}</div>
      ${t ? `<div class="wk-tgt ${t.ok ? 'ok' : 'no'}">${SX('tgt')}<span><small>This week’s target</small><b>${esc(targetText(t))}</b>${t.ok ? '<em>+10 Political Power and a point of momentum</em>' : ''}</span><span class="wk-stamp">${t.ok ? 'Met' : 'Missed'}</span></div>` : ''}</div></article>`;
  }

  // ---- before the campaign: pick the ticket and the platform, and meet your opponent
  let suSel = null;
  const tPool = () => { const c = coll(); return E.teamPool(st, c.owned, c.mates || {}); };
  const likelyPlatform = () => E.likelyPlatform(st, st.party, E.ldrOf(st).sb === 'Nationals');
  const likelyTeam = () => E.likelyTeam(st, tPool());
  function suInit() { if (suSel && suSel.run === st.started && suSel.leader === E.ldrOf(st).name) return suSel; const L = E.ldrOf(st);
    suSel = { run: st.started, leader: L.name, ...likelyTeam(), pol: likelyPlatform() }; return suSel; }
  // a running mate’s portrait: square-cut like the sandbox’s leader tiles, with their faction’s colour under it
  const facCol = (n, party) => { const k = (APP.FAC || {})[n] || (C.FACX || {})[n], F = (APP.FACN || {})[k]; return F ? F[1] : E.partyOf(n).col; };
  const facName = n => { const k = (APP.FAC || {})[n] || (C.FACX || {})[n], F = (APP.FACN || {})[k]; return F ? F[0] : ''; };
  const matePic = (n, party, cls) => { const p = APP.phOf(n), ok = p && !/^data:image\/svg/.test(p); return `<span class="mp-tile ${cls || ''}"><span class="mp-pic">${ok ? `<img src="${esc(p)}" alt="" loading="lazy">` : `<b aria-hidden="true">${esc(inits(n))}</b>`}</span><i class="mp-fac" style="background:${facCol(n, party)}"></i></span>`; };
  const ML = () => ((window.TRAITS || {}).ML || {});
  const fxLine = fx => { const ml = ML(), byM = {}; fx.forEach(([m, v]) => { byM[m] = (byM[m] || 0) + v; });
    return Object.entries(byM).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(([m, v]) => `<span class="su-fx ${v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)} ${esc(ml[m] || m)}</span>`).join(''); };
  const treTitle = () => st.party === 'ALP' ? 'Treasurer' : st.party === 'LNP' ? 'Shadow Treasurer' : 'Economic spokesperson';
  // the seat types a set of effects moves most, in words: "Lifts renter-heavy and young seats · costs high-income seats"
  function fxWords(fx, k) { const ml = ML(), byM = {}; fx.forEach(([m, v]) => { byM[m] = (byM[m] || 0) + v * (k || 1); });
    const nm = m => m.startsWith('st:') ? (ml[m] || m.slice(3)).replace(/^the /, '') : (ml[m] || m).replace(/ seats$| suburbs$| communities$/, '');
    const up = Object.entries(byM).filter(([, v]) => v > 0.04).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([m]) => nm(m)), dn = Object.entries(byM).filter(([, v]) => v < -0.04).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([m]) => nm(m));
    const j = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    return [up.length ? `<span class="fw up">Lifts ${esc(j(up))}</span>` : '', dn.length ? `<span class="fw dn">costs ${esc(j(dn))}</span>` : ''].filter(Boolean).join('<span class="fw-sep"> · </span>'); }
  // the promise tracker on the verdict: each platform promise, whether it held, how often you campaigned on it and what it moved
  function promiseTracker() { if (!st.platform || !st.platform.length) return ''; const ps = E.policiesFor(st), hits = st.platHits || {}, br = st.platOn === false, T = st.team, a = st.audit;
    const rows = st.platform.map(id => { const p = ps.find(x => x.id === id); if (!p) return ''; const iss = p.st ? p.st.slice(0, -1) : null, n = iss ? hits[iss] || 0 : 0, broke = br && st.platBroke === iss;
      return `<tr class="${broke ? 'pt-br' : ''}"><th scope="row">${esc(p.n)}<small>${p.cost > 0 ? `$${p.cost}bn` : p.cost < 0 ? `raises $${-p.cost}bn` : 'no cost'}</small></th><td>${broke ? '<em class="pt-s br">Backflipped</em>' : br ? '<em class="pt-s lost">Bonus lost</em>' : '<em class="pt-s ok">Kept</em>'}</td><td class="num">${n ? `${n}×` : '—'}</td><td class="pt-fx">${br ? '<span class="fw">No longer counted</span>' : fxWords(p.fx, 0.35 * (p.fitK < 0 ? 0.8 : 1))}</td></tr>`; }).join('');
    const lines = [T ? `${esc(T.dep)} as deputy, ${esc(T.tre)} as ${esc(treTitle().toLowerCase())}${st.reshuffled ? ` (reshuffled: ${esc(st.reshuffled.in)} replaced ${esc(st.reshuffled.out)})` : ''}.` : '',
      a ? `Costings: $${a.bn}bn, ${a.k === 'ok' ? 'fully funded' : a.k === 'mid' ? 'a stretch but credible' : 'called a black hole'}.` : '',
      br ? `Platform broken by a backflip on ${esc(C.stanceNames[st.platBroke] || st.platBroke)}.` : 'Platform held for the whole campaign.'].filter(Boolean);
    return `<section class="fp-promises"><div class="kick">Promise tracker</div><p class="pt-sum">${lines.join(' ')}</p><div class="pt-wrap"><table class="pt-tbl"><thead><tr><th scope="col">Promise</th><th scope="col">Status</th><th scope="col">On message</th><th scope="col">What it moved</th></tr></thead><tbody>${rows}</tbody></table></div></section>`; }
  function vSetup() { const sel = suInit(), L = E.ldrOf(st), pool = tPool(), pols = E.policiesFor(st), cost = E.platformCost(st, sel.pol), ai = E.rivalAI(st), Pl = E.PLAT, R = E.incOf(ai.riv);
    sel.peek = sel.peek || {};
    // one role: a strip of portrait tiles like the sandbox’s leader picker, and the chosen (or previewed) person in detail beneath
    const role = (r, n, title, blurb) => { const shown = sel.peek[r] && pool.find(x => x.n === sel.peek[r]) || pool.find(x => x.n === sel[r]) || pool.find(x => E.roleOk(L, x.n, r)), inf = shown ? shown[r] : null, both = sel.dep && sel.dep === sel.tre;
      const rp = pool.filter(x => E.roleOk(L, x.n, r)), tiles = (r === 'tre' ? rp.filter(x => x.utre).concat(rp.filter(x => !x.utre)) : rp.filter(x => x.udep).concat(rp.filter(x => !x.udep))).map(x => `<button type="button" class="su-tile${sel[r] === x.n ? ' on' : ''}${x.lock ? ' locked' : ''}${shown && shown.n === x.n && sel[r] !== x.n ? ' peek' : ''}" data-su="${r}" data-n="${esc(x.n)}" aria-pressed="${sel[r] === x.n}" aria-label="${esc(x.n)}${x.lock ? ', locked' : ''}">${matePic(x.n, st.party)}<span class="st-n">${esc(surname(x.n))}</span>${x.lock ? '<span class="st-lock" aria-hidden="true"><span class="su-lock"></span></span>' : (r === 'tre' ? x.utre || (x.def && !pool.some(y => y.utre)) : x.udep) ? '<span class="st-def">Usual</span>' : ''}</button>`).join('');
      const fn = shown ? facName(shown.n) : '', src = !shown ? '' : shown.lock ? 'Locked' : shown.utre ? 'Your party’s ' + treTitle().toLowerCase() : shown.n === E.coalitionMate(L) ? (L.sb === 'Nationals' ? 'Liberal leader' : 'Nationals leader') + ' · Coalition deputy' : shown.def ? 'Your usual ticket' : shown.how === 'mate' ? 'Unlocked running mate' : shown.how === 'stand' ? 'Party default' : 'From your Binder';
      const detail = !shown ? '' : `<div class="su-detail${shown.lock ? ' locked' : ''}" aria-live="polite">${matePic(shown.n, st.party, 'lg')}<div class="sd-body"><div class="sd-top"><b>${esc(shown.n)}</b>${sel[r] === shown.n ? '<em class="sd-chosen">Chosen</em>' : ''}</div>
        <small class="sd-meta">${[inf.party.n, src, fn, inf.home].filter(Boolean).map(esc).join(' · ')}</small>
        ${shown.lock ? `<p class="sd-why"><span class="su-lock" aria-hidden="true"></span>${esc(shown.why)}</p>` : `${inf.traits.length ? `<div class="sd-traits">${inf.traits.map(t => `<span class="su-tr t${t.tier}">${esc(t.n)}</span>`).join('')}</div>` : '<p class="sd-none">No traits on record</p>'}
        <div class="sd-fx">${r === 'tre' && both ? '<span class="fw">Traits already counted as deputy</span>' : `${inf.nat ? `<span class="fw ${inf.nat > 0 ? 'up' : 'dn'}">${inf.nat > 0 ? '+' : '−'}${Math.abs(inf.nat).toFixed(2)} nationally</span><span class="fw-sep"> · </span>` : ''}${fxWords(inf.fx) || '<span class="fw">No seat effect</span>'}`}</div>
        <div class="sd-perks">${r === 'dep' && inf.u ? `<span class="sd-perk ${inf.u > 0 ? 'up' : 'dn'}" title="${esc(inf.uWhy)}">${inf.u > 0 ? '+' : '−'}${Math.abs(inf.u)} unity · ${esc(inf.uWhy)}</span>` : ''}${r === 'tre' ? '<span class="sd-perk up">+1 Political Power a turn</span>' : ''}</div>`}</div></div>`;
      return `<div class="su-sec"><div class="su-sh"><span class="su-n">${n}</span><div><b>${title}</b><small>${blurb}</small></div></div><div class="su-strip" role="group" aria-label="${title}: pick one">${tiles}</div>${detail}</div>`; };
    const cats = [...new Set(pols.map(p => p.cat))];
    const pol = p => { const on = sel.pol.includes(p.id), cl = on ? null : E.clashOf(p.id, sel.pol), blocked = st.daily || (!on && (!!cl || sel.pol.length >= Pl.max));
      const why = st.daily ? 'locked for today’s challenge' : cl ? `clashes with ${cl.n}` : blocked ? `you already have ${Pl.max}` : '';
      return `<button type="button" class="su-pol${on ? ' on' : ''}${blocked ? ' blk' : ''} f${p.fitK}" data-su="pol" data-id="${p.id}" aria-pressed="${on}"${blocked ? ' aria-disabled="true"' : ''} aria-label="${esc(p.n)}, ${p.cost > 0 ? `costs $${p.cost} billion` : p.cost < 0 ? `raises $${-p.cost} billion` : 'no cost'}, ${p.fitK > 0 ? 'on brand' : p.fitK < 0 ? 'off brand' : 'neutral'}${why ? ', unavailable: ' + why : ''}" aria-describedby="spd-${p.id}">
        <span class="sp-box" aria-hidden="true"></span><span class="sp-main"><span class="sp-top"><b>${esc(p.n)}</b><span class="sp-cost num">${p.cost > 0 ? `$${p.cost}bn` : p.cost < 0 ? `+$${-p.cost}bn` : '$0'}</span></span>
        <span class="sp-d" id="spd-${p.id}">${esc(p.d)}</span><span class="sp-fx">${fxWords(p.fx, 0.35 * (p.fitK < 0 ? 0.8 : 1))}</span>
        <span class="sp-tags"><em class="sp-fit">${p.fitK > 0 ? 'On brand · +1 unity' : p.fitK < 0 ? 'Off brand · −4 unity' : 'Neutral'}</em>${p.stL ? `<em class="sp-st">Commits you ${esc(p.stL)}</em>` : ''}${cl ? `<em class="sp-cl">Clashes with ${esc(cl.n)}</em>` : ''}</span></span></button>`; };
    const ready = sel.dep && sel.tre && sel.dep !== L.name && sel.tre !== L.name && !pool.find(x => x.n === sel.dep).lock && !pool.find(x => x.n === sel.tre).lock && sel.pol.length >= Pl.min && sel.pol.length <= Pl.max && cost.pp <= st.pp;
    const syns = E.ticketSynergy ? E.ticketSynergy(st, sel.dep, sel.tre) : [];
    return toolbar() + `<div class="cmp-game">${hud()}</div><section class="cmp-build" style="--ec:${PC(st.party)}">
      <header class="su-hd"><button type="button" class="cmp-link su-back" data-su="back">← Back to leaders</button><span class="kick">Before the writs are issued</span><h3 class="su-h" tabindex="-1">Build Your Campaign</h3>${st.daily ? '<p class="su-daily"><b>Today’s challenge:</b> everyone runs the same ticket and platform, so these are locked in. Tap a portrait to see who else you could have picked.</p>' : '<p>Pick who stands beside you and what you promise. Both shape your vote for the whole campaign.</p>'}</header>
      ${role('dep', 1, 'Your deputy', 'Brings a third of their traits, good and bad. One from the other faction steadies the party room.')}
      ${role('tre', 2, 'Your ' + treTitle().toLowerCase(), 'Brings a third of their traits and +1 Political Power a turn. Your deputy can do both jobs.')}
      ${synergyBox(syns, true)}
      <div class="su-sec"><div class="su-sh"><span class="su-n">3</span><div><b>Your platform</b><small>Pick ${Pl.min}–${Pl.max}. The first ${Pl.free} are free, then ${Pl.pp} Political Power each. Answers that match a promise land 10% harder; a backflip on one wipes out the whole platform’s bonuses.</small></div></div>
        <div class="su-bar" role="status" aria-label="${sel.pol.length} policies picked, ${Pl.min} to ${Pl.max} allowed; ${cost.bn >= 0 ? '$' + cost.bn : 'minus $' + -cost.bn} billion promised; unity ${cost.u >= 0 ? '+' : '−'}${Math.abs(cost.u)}; ${cost.pp} of ${st.pp} Political Power"><span class="sb-i"><b class="num">${sel.pol.length}</b><small>of ${Pl.min}–${Pl.max}</small></span><span class="sb-i"><b class="num">${cost.bn >= 0 ? '$' + cost.bn : '−$' + -cost.bn}bn</b><small>promised</small></span><span class="sb-i ${cost.u < 0 ? 'dn' : cost.u > 0 ? 'up' : ''}"><b class="num">${cost.u > 0 ? '+' : cost.u < 0 ? '−' : '±'}${Math.abs(cost.u)}</b><small>unity</small></span><span class="sb-i ${cost.pp > st.pp ? 'dn' : ''}"><b class="num">${cost.pp}</b><small>of ${st.pp} Power</small></span>${st.daily ? '' : `<button type="button" class="su-auto" data-su="auto" title="Put back the card’s usual deputy and treasurer and the party’s most likely platform">Auto-pick</button>`}</div>
        ${cats.map(c => `<div class="su-cat"><h4>${esc(c)}</h4><div class="su-pols">${pols.filter(p => p.cat === c).map(pol).join('')}</div></div>`).join('')}</div>
      <div class="su-sec su-riv"><div class="su-sh"><span class="su-n">4</span><div><b>Your opponents</b><small>How they will campaign against you. The first is the one you face in the debates, all campaign.</small></div></div>
        ${(() => { const mine = {}; sel.pol.forEach(id => { const p = pols.find(x => x.id === id); if (p && p.st) mine[p.st.slice(0, -1)] = p.st.slice(-1); });
          // every other major, Labor and the Coalition above One Nation; the first is the one you debate, locked in for the whole campaign
          return E.rivals(st).map((p, i) => { const a2 = E.rivalAI(st, p), R2 = E.incOf(p); return `<div class="su-rv${i ? ' oth' : ''}">${i === 1 ? '<span class="kick rv-also-k">Also in the race</span>' : ''}<div class="su-rival" style="--rc:${PC(p)}">${R2 ? matePic(R2.name, p, 'lg') : ''}<div><b>${esc(a2.who)}</b><span class="rv-tags"><em class="ai-tag">${esc(a2.n)}</em>${i ? '' : '<em class="rv-deb">Your debate opponent</em>'}</span><small>${esc(a2.d)}</small></div></div>${rivBlock(E.rivalTicket(st, p), mine, !i)}</div>`; }).join(''); })()}</div>
      </section><div class="su-go" style="--ec:${PC(st.party)}"><button type="button" class="cmp-go" data-su="go"${ready ? '' : ' disabled'}>${ready ? 'Launch the campaign' : !sel.dep || !sel.tre ? 'Pick your deputy and ' + treTitle().toLowerCase() : sel.pol.length < Pl.min ? `Pick ${Pl.min - sel.pol.length} more polic${Pl.min - sel.pol.length === 1 ? 'y' : 'ies'}` : 'Not enough Political Power'} <span class="go-ar" aria-hidden="true">→</span></button></div>`; }
  function synergyBox(syns, inSetup) {
    const list = Array.isArray(syns) ? syns : [];
    const good = list.filter(s => s.kind !== 'warn');
    const bad = list.filter(s => s.kind === 'warn');
    if (!inSetup && !list.length) return '';
    const renderItems = (items, emptyMsg) => items.length
      ? `<ul class="syn-list">${items.map(s => `<li class="syn-item${s.kind === 'warn' ? ' warn' : ''}"><b>${esc(s.name || s.n || '')}</b><span class="syn-desc">${esc(s.desc || s.d || '')}</span>${s.fxLabel ? `<em class="syn-fx">${esc(s.fxLabel)}</em>` : ''}</li>`).join('')}</ul>`
      : `<p class="syn-empty">${esc(emptyMsg)}</p>`;
    return `<div class="syn-box syn-split-wrap${inSetup ? ' in-setup' : ''}" role="region" aria-label="Ticket synergies and anti-synergies"><div class="syn-split">
      <div class="syn-col good${good.length ? ' has-items' : ' is-empty'}"><div class="syn-col-hd"><span class="kick">Synergies</span><small class="num">${good.length} active</small></div>${renderItems(good, `Pair leaders across factions, states, or with a distinct ${treTitle().toLowerCase()} to unlock bonuses.`)}</div>
      <div class="syn-col warn${bad.length ? ' has-items' : ' is-empty'}"><div class="syn-col-hd"><span class="kick">Anti-synergies</span><small class="num">${bad.length} active</small></div>${renderItems(bad, 'None active. Your ticket avoids factional, single-state or role-overlap penalties.')}</div>
    </div></div>`;
  }
  // the rival’s ticket and platform, with the promises that clash with yours marked
  function rivBlock(rt, mySt, key = true) { if (!rt) return ''; const ps = E.policiesFor(st);
    const chips = rt.pol.map(id => { const p = ps.find(x => x.id === id), iss = p && p.st ? p.st.slice(0, -1) : null, cl = iss && mySt[iss] && mySt[iss] !== p.st.slice(-1);
      return p ? `<em class="rv-p${cl ? ' cl' : ''}"${cl ? ` title="Clashes with your platform: debates on this land harder"` : ''}>${esc(p.n)}${cl ? ' <b aria-label="clashes with yours">⚡</b>' : ''}</em>` : ''; }).join('');
    const dL = rt.party === 'LNP' ? 'Coalition deputy' : 'Deputy', tL = rt.party === 'ALP' ? 'Treasurer' : rt.party === 'LNP' ? 'Shadow Treasurer' : 'Economic spokesperson';
    // one person in both jobs is shown once, with both titles
    const ppl = (rt.dep && rt.dep === rt.tre ? [[rt.dep, dL + ' and ' + tL.toLowerCase()]] : [[rt.dep, dL], [rt.tre, tL]]).filter(([n]) => n);
    return `<div class="rv-x"><div class="rv-ppl">${ppl.map(([n, r]) => `<span class="tk-m">${matePic(n, rt.party, 'sm')}<span><b>${esc(n)}</b><small>${r} · ${esc(E.partyOf(n).n)}</small></span></span>`).join('')}</div><div class="rv-pols"><span class="kick">Their likely platform</span>${chips}</div>${key && Object.keys(mySt).length ? '<small class="rv-k">⚡ marks a promise that clashes with yours: debate exchanges on it count for more.</small>' : ''}</div>`; }
  function suClick(b) { const sel = suInit(), k = b.dataset.su, Pl = E.PLAT;
    if (k === 'back') { E.clear(); st = null; fb = null; suSel = null; view = 'select'; render(); root.scrollTop = 0; return; }
    if (st.daily && k !== 'go') { if (k === 'dep' || k === 'tre') { sel.peek = sel.peek || {}; sel.peek[k] = b.dataset.n === sel[k] ? null : b.dataset.n; } else return; }
    else if (k === 'dep' || k === 'tre') { const x = tPool().find(y => y.n === b.dataset.n); sel.peek = sel.peek || {}; if (x && x.lock) sel.peek[k] = x.n; else { sel[k] = b.dataset.n; sel.peek[k] = null; } }
    else if (k === 'pol') { if (b.getAttribute('aria-disabled') === 'true') return; const id = b.dataset.id; sel.pol = sel.pol.includes(id) ? sel.pol.filter(x => x !== id) : sel.pol.length < Pl.max ? sel.pol.concat(id) : sel.pol; }
    else if (k === 'auto') { Object.assign(sel, likelyTeam(), { pol: likelyPlatform(), peek: {} }); }
    else if (k === 'go') { const r = E.setup(st, { dep: sel.dep, tre: sel.tre, pol: sel.pol, owned: coll().owned, mates: coll().mates || {} }); if (!r) return; sfx('good'); buzz([14, 40, 20]); notice('Campaign launched', `${sel.dep} as deputy, ${sel.tre} as ${treTitle().toLowerCase()}, ${sel.pol.length} policies`); view = viewFor(); render(); root.scrollTop = 0; focusTitle(); return; }
    const y = root.scrollTop, xs = [...inn.querySelectorAll('.su-strip')].map(e => e.scrollLeft); render(); root.scrollTop = y; inn.querySelectorAll('.su-strip').forEach((e, i) => { e.scrollLeft = xs[i] || 0; }); }
  // the ticket, the platform and the opponent’s style, kept in view during the campaign
  // the ticket, the platform and the opponent’s style, kept in view during the campaign; "See all" opens the deputy,
  // the treasurer and a swipeable deck of every policy (your platform first)
  let tkOpen = false, tkAll = false, rshRole = null;
  function rshBlock() { if (st.phase !== 'CAMPAIGN' || !st.team) return '';
    if (st.reshuffled) { const r = st.reshuffled; return `<p class="rsh-done"><b>Reshuffled in week ${Math.ceil(r.turn / (st.T / 5))}:</b> ${esc(r.in)} replaced ${esc(r.out)} as ${r.role === 'dep' ? 'deputy' : treTitle().toLowerCase()}. One reshuffle per campaign.</p>`; }
    const R = E.RESHUFFLE, can = st.pp >= R.pp, pool = tPool().filter(x => !x.lock && x.n !== (rshRole ? st.team[rshRole] : '') && (!rshRole || E.roleOk(E.ldrOf(st), x.n, rshRole)));
    return `<div class="rsh"><div class="rsh-hd"><b>Reshuffle</b><small>Once per campaign. Costs ${R.pp} Political Power, ${-R.u} unity (${-R.u - R.usual} if you drop someone from your usual ticket), ${-R.m} momentum and a day of bad press. The newcomer’s traits replace the outgoing one’s.</small></div>
      <div class="tk-seg" role="group" aria-label="Who to replace"><button type="button" class="seg${rshRole === 'dep' ? ' on' : ''}" data-a="rsh" data-r="dep" aria-pressed="${rshRole === 'dep'}"${can ? '' : ' disabled'}>Replace deputy</button><button type="button" class="seg${rshRole === 'tre' ? ' on' : ''}" data-a="rsh" data-r="tre" aria-pressed="${rshRole === 'tre'}"${can ? '' : ' disabled'}>Replace ${esc(treTitle().toLowerCase())}</button></div>
      ${!can ? `<small class="rsh-no">You need ${R.pp} Political Power.</small>` : rshRole ? `<div class="su-strip rsh-strip" role="group" aria-label="Pick the new ${rshRole === 'dep' ? 'deputy' : treTitle().toLowerCase()}">${pool.map(x => { const inf = x[rshRole]; return `<button type="button" class="su-tile" data-a="rshgo" data-n="${esc(x.n)}" aria-label="Make ${esc(x.n)} ${rshRole === 'dep' ? 'deputy' : treTitle().toLowerCase()}: ${inf.traits.map(t => t.n).join(', ') || 'no traits'}">${matePic(x.n, st.party)}<span class="st-n">${esc(surname(x.n))}</span></button>`; }).join('')}</div><small class="rsh-no">Tap a portrait to make the swap.</small>` : ''}</div>`; }
  function tkPerson(n, r) { const inf = E.mateInfo(st, n, r), both = st.team.dep === st.team.tre, fn = facName(n);
    return `<div class="tk-card">${matePic(n, st.party, 'lg')}<div class="sd-body"><div class="sd-top"><b>${esc(n)}</b><em class="sd-chosen">${r === 'dep' ? (both ? 'Deputy and ' + treTitle().toLowerCase() : 'Deputy') : treTitle()}</em></div>
      <small class="sd-meta">${[inf.party.n, fn, inf.home].filter(Boolean).map(esc).join(' · ')}</small>
      ${inf.traits.length ? `<div class="sd-traits">${inf.traits.map(t => `<span class="su-tr t${t.tier}">${esc(t.n)}</span>`).join('')}</div>` : '<p class="sd-none">No traits on record</p>'}
      <div class="sd-fx">${r === 'tre' && both ? '<span class="fw">Traits already counted as deputy</span>' : `${inf.nat ? `<span class="fw ${inf.nat > 0 ? 'up' : 'dn'}">${inf.nat > 0 ? '+' : '−'}${Math.abs(inf.nat).toFixed(2)} nationally</span><span class="fw-sep"> · </span>` : ''}${fxWords(inf.fx) || '<span class="fw">No seat effect</span>'}`}</div>
      <div class="sd-perks">${r === 'dep' && inf.u ? `<span class="sd-perk ${inf.u > 0 ? 'up' : 'dn'}">${inf.u > 0 ? '+' : '−'}${Math.abs(inf.u)} unity at launch · ${esc(inf.uWhy)}</span>` : ''}${r === 'tre' || both ? '<span class="sd-perk up">+1 Political Power a turn</span>' : ''}</div></div></div>`; }
  function tkDeck() { const plat = st.platform || [], all = E.policiesFor(st), mine = all.filter(p => plat.includes(p.id)), rest = all.filter(p => !plat.includes(p.id)), list = tkAll ? mine.concat(rest) : mine;
    const card = (p, i) => { const on = plat.includes(p.id), broke = on && st.platOn === false;
      return `<article class="tk-pol f${p.fitK}${on ? ' on' : ''}" aria-roledescription="slide" aria-label="${i + 1} of ${list.length}: ${esc(p.n)}"><div class="tp-top"><span class="kick">${esc(p.cat)}</span><span class="tp-n num">${i + 1} / ${list.length}</span></div>
        <h5>${esc(p.n)}</h5><span class="sp-cost num">${p.cost > 0 ? `$${p.cost}bn` : p.cost < 0 ? `+$${-p.cost}bn` : '$0'}</span>
        <p class="sp-d">${esc(p.d)}</p><p class="sp-fx">${fxWords(p.fx, 0.35 * (p.fitK < 0 ? 0.8 : 1))}</p>
        <div class="sp-tags">${on ? `<em class="${broke ? 'sp-cl' : 'tp-in'}">${broke ? 'In your platform · bonuses lost' : 'In your platform'}</em>` : '<em class="tp-out">Not promised</em>'}<em class="sp-fit">${p.fitK > 0 ? 'On brand' : p.fitK < 0 ? 'Off brand' : 'Neutral'}</em>${p.stL ? `<em class="sp-st">Commits you ${esc(p.stL)}</em>` : ''}</div></article>`; };
    return `<div class="tk-dh"><b>Policies</b><div class="tk-seg" role="group" aria-label="Which policies"><button type="button" class="seg${tkAll ? '' : ' on'}" data-a="tkmine" aria-pressed="${!tkAll}">Your platform (${mine.length})</button><button type="button" class="seg${tkAll ? ' on' : ''}" data-a="tkall" aria-pressed="${tkAll}">All ${all.length}</button></div></div>
      <div class="tk-deckw"><button type="button" class="tk-nav prev" data-a="tkprev" aria-label="Previous policy">‹</button><div class="tk-deck" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Policies: swipe, or use the arrow keys or buttons">${list.map(card).join('')}</div><button type="button" class="tk-nav next" data-a="tknext" aria-label="Next policy">›</button></div>`; }
  function ticketPanel() { if (!st.team) return ''; const ai = E.rivalAI(st), pols = E.policiesFor(st).filter(p => (st.platform || []).includes(p.id)), R = E.incOf(ai.riv);
    const face = n => { const p = APP.phOf(n), art = (window.CARD_ART || {})[n], src = p && !/^data:image\/svg/.test(p) ? p : art && art.src, pos = src === (art && art.src) && art.pos ? art.pos : '50% 18%';
      return src ? `<img src="${esc(src)}" alt="" loading="eager" decoding="async" style="object-position:${esc(pos)}">` : `<b aria-hidden="true">${esc(inits(n))}</b>`; };
    const mini = (n, role, col, cls) => `<span class="tk-c ${cls || ''}" style="--fc:${col}"><span class="tk-cp">${face(n)}</span><span class="tk-cn"><b>${esc(surname(n))}</b><small>${esc(role)}</small></span></span>`;
    const same = st.team.dep === st.team.tre;
    const syns = E.activeSynergies ? E.activeSynergies(st) : [];
    return `<section class="cmp-ticket tk2${tkOpen ? ' open' : ''}" style="--ec:${PC(st.party)};--rc:${PC(ai.riv)}"><div class="tk-hd"><span class="kick">Your ticket</span><button type="button" class="tk-more" data-a="ticket" aria-expanded="${tkOpen}">${tkOpen ? 'Hide' : 'Ticket and policies'} <span aria-hidden="true">${tkOpen ? '▴' : '▾'}</span></button></div>
      <div class="tk-team${same ? ' one' : ''}">${mini(st.team.dep, same ? 'Deputy · ' + treTitle() : 'Deputy', E.partyOf(st.team.dep).col, 'me')}${same ? '' : mini(st.team.tre, treTitle(), E.partyOf(st.team.tre).col, 'me')}<span class="tk-vs" aria-hidden="true">vs</span>${R ? mini(R.name, ai.n, PC(ai.riv), 'riv') : `<span class="tk-c riv" style="--fc:${PC(ai.riv)}"><span class="tk-cn"><b>${esc(ai.who)}</b><small>${esc(ai.n)}</small></span></span>`}</div>
      ${syns.length ? `<div class="tk-syn-sum"><span class="kick">${syns.some(s => s.kind === 'warn') && syns.some(s => s.kind !== 'warn') ? 'Ticket effects' : syns.every(s => s.kind === 'warn') ? 'Anti-synergies' : 'Synergies'}</span>${syns.map(s => `<em class="tk-syn-tag${s.kind === 'warn' ? ' warn' : ''}" title="${esc([s.desc || s.d, s.fxLabel].filter(Boolean).join(' · '))}">${esc(s.name || s.n || '')}</em>`).join('')}</div>` : ''}
      <div class="tk-plat${st.platOn === false ? ' tk-broken' : ''}"><div class="tk-ph2"><span class="kick">Platform</span>${st.platOn === false ? `<b class="tk-bk">Broken: backflip on ${esc(C.stanceNames[st.platBroke] || st.platBroke || '')}</b>` : '<b class="tk-ok">On message</b>'}</div><ul class="tk-pols">${pols.map(p => `<li class="f${p.fitK}"${p.stL ? ` title="Commits you ${esc(p.stL)}"` : ''}>${esc(p.n)}</li>`).join('')}</ul></div>
      ${tkOpen ? `<div class="tk-x"><div class="tk-people">${tkPerson(st.team.dep, 'dep')}${st.team.tre !== st.team.dep ? tkPerson(st.team.tre, 'tre') : ''}</div>${synergyBox(syns, false)}${rshBlock()}${tkDeck()}<div class="tk-rv" style="--rc:${PC(ai.riv)}"><p class="tk-riv-d"><b>${esc(ai.who)} · ${esc(ai.n)}.</b> ${esc(ai.d)}</p>${rivBlock(st.rivT || E.rivalTicket(st), st.platOn === false ? {} : st.platSt || {})}</div></div>` : ''}</section>`; }
  function vTour() {
    const wk = st.T / 5, nextW = Math.min(5, Math.ceil(st.turn / wk));
    const lead = {}, tot = {}, spot = {}; (st.poll.central || []).forEach((g, i) => { const k = APP.D.seats[i].st; tot[k] = (tot[k] || 0) + 1; if (C.PARTIES[st.party].g.includes(g)) lead[k] = (lead[k] || 0) + 1; }); (st.spot || []).forEach(x => { const k = APP.D.seats[x.i].st; spot[k] = (spot[k] || 0) + 1; });
    const riv = E.rivalOf ? E.rivalOf(st) : (st.party === 'ALP' ? 'LNP' : 'ALP');
    const rObj = E.incOf ? E.incOf(riv) : null;
    const rSn = rObj ? surname(rObj.name) : PN(riv);
    const rivTour = (st.rivTour && st.rivTour.length ? st.rivTour : (E.rivalTourFor ? E.rivalTourFor(st, nextW) : [])) || [];
    return toolbar() + `<div class="cmp-game">${hud()}</div>` + (st.review && !st.iron ? `<details class="brief-archive"><summary>Read last week’s XYZ News review</summary>${weekReview()}</details>` : '') + `<div class="tour-grid"><section class="cmp-tour tv2" style="--ec:${PC(st.party)}"><div class="tv-in"><header class="tv-hd"><span class="ev-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${EVI.pin}</svg></span><div><div class="kick"><span class="tv-wk">Week ${nextW} of 5</span>The tour</div><h3 class="tour-h" tabindex="-1">Where Does the Leader Go This Week?</h3></div></header><div class="tv-body">
      ${seatDispatch()}
      <p class="q">Pick two states. Your state-level gains there count half again, and you build a little each day you are there. A hard pace adds a point of momentum a day but burns stamina (now ${Math.round(st.stamina)}).</p>
      <div class="tour-states sc-row">${STATES.map(([k, n]) => { const hasRiv = rivTour.includes(k); return `<button type="button" class="tst sc${tourSel.includes(k) ? ' on' : ''}${hasRiv ? ' has-riv' : ''}" data-tour="${k}" aria-pressed="${tourSel.includes(k)}" aria-label="${STNAME[k]}, ${n} seats${st.iron ? '' : `, you lead ${lead[k] || 0}`}${hasRiv ? `, ${rSn} touring here this week` : ''}" style="--pc:${PC(st.party)};--rc:${PC(riv)};--s1:${STCOL[k][0]};--s2:${STCOL[k][1]}"><span class="sc-top" aria-hidden="true"><b class="sc-n num">${n}</b><small>seats</small></span><span class="sc-band" aria-hidden="true">${stMini(k)}<b>${k}</b><small>${STNAME[k]}</small></span>${st.iron ? '<span class="sc-lead" aria-hidden="true"></span>' : `<span class="sc-lead" aria-hidden="true"><span class="sc-bar"><i style="width:${Math.round(100 * (lead[k] || 0) / n)}%"></i></span><small class="tst-lead"><span class="lw">You </span>lead <b class="num">${lead[k] || 0}</b></small></span>`}${hasRiv ? `<span class="tst-riv" title="${esc(rSn)} (${esc(PN(riv))}) is touring ${k} this week"><i aria-hidden="true"></i>${esc(rSn)}</span>` : ''}<span class="sc-stamp" aria-hidden="true">On tour</span>${spot[k] ? `<em class="tst-w" title="${spot[k]} of your seats to watch" aria-label="${spot[k]} of your seats to watch">${spot[k]}</em>` : ''}</button>`; }).join('')}</div>
      ${rivTour.length ? `<p class="tour-note tour-key"><i class="tour-key-dot" style="background:${PC(riv)}" aria-hidden="true"></i><span><b>${esc(rSn)} (${esc(PN(riv))})</b> is touring <b>${rivTour.join(' and ')}</b> this week. Tour a state they visit to contest them head-to-head and blunt their daily gain, or leave them uncontested.</span></p>` : ''}
      ${Object.keys(spot).length ? `<p class="tour-note tour-key"><i class="tour-key-dot" aria-hidden="true"></i><span>The red badge counts your watched seats in each state.</span></p>` : ''}<div class="tour-pace"><button type="button" class="seg${!tourHard ? ' on' : ''}" data-pace="0" aria-pressed="${!tourHard}">Normal pace</button><button type="button" class="seg${tourHard ? ' on' : ''}" data-pace="1" aria-pressed="${tourHard}">Hard pace</button></div>
      <button type="button" class="cmp-go" data-a="tourgo"${tourSel.length === 2 ? '' : ' disabled'}>${tourSel.length === 2 ? `Tour ${tourSel.join(' and ')}` : `Pick ${2 - tourSel.length} more state${tourSel.length === 1 ? '' : 's'}`} <span class="go-ar" aria-hidden="true">→</span></button></div></div></section>${st.iron ? '' : `<section class="tour-map tv2" style="--ec:${PC(st.party)}"><div class="cmp-fighead"><strong>Pick on the map</strong><small>Tap a seat to choose its state. Coloured by who leads in the latest poll.</small></div><div id="cmpmapslot"></div></section>`}</div>`;
  }
  // election night: the sandbox’s own results-night replay (clock, speed, live feed, skip), borrowed onto this page
  // borrow a sandbox element into the campaign page and put it back where it came from
  const BORROW = {};
  function borrow(id, slot) { const el = document.getElementById(id); if (!el || !slot) return; if (!BORROW[id]) BORROW[id] = { el, parent: el.parentNode, next: el.nextSibling }; slot.appendChild(el); }
  function giveBack() { Object.keys(BORROW).forEach(id => { const b = BORROW[id]; if (b.next && b.next.parentNode === b.parent) b.parent.insertBefore(b.el, b.next); else b.parent.appendChild(b.el); delete BORROW[id]; }); if (window.APP) APP.noWhatIf = 0; }
  function stopCount() { if (counting) { clearInterval(counting); counting = null; } }
  // the government after a hung parliament is settled, so the infobox and the report name the right side
  function govIndex() { const r = st && st.result; if (!r || !r.gov || !r.hung) return null; const P = APP.P; let c;
    if (r.likely) { c = new Array(P.length).fill(0); r.likely.forEach(g => c[g]++); }
    else { const rr = APP.getR && APP.getR(); c = rr && rr.likeCount ? rr.likeCount : null; }
    if (!c) return null;
    const ix = P.map((_, j) => j).filter(j => E.keyOf(j) === r.gov && j !== 4).sort((a, b) => c[b] - c[a]); return ix.length && c[ix[0]] ? ix[0] : null; }
  let countRun = null;
  function countSenateCard() {
    const z = st && st.result && st.result.sen;
    if (!z) return '';
    const rows = ['ALP', 'LNP', 'GRN', 'ONP', 'OTH'];
    return `<section class="cnt-sen" aria-label="Senate half-election tracker">
      <div class="csn-hd"><span class="kick">Half-Senate projection</span><small class="num">${z.continuing || 36} continuing + ${z.contested || 40} contested · 39 controls chamber</small></div>
      <div class="csn-row">${rows.map(p => `<span class="csn-p${p === st.party ? ' me' : ''}" style="--pc:${PC(p)}"><b class="num">${z[p]}</b><small>${p === 'OTH' ? 'Crossbench' : PS(p)}</small>${z.cont && z.won ? `<em class="num">${z.cont[p]}+${z.won[p]}</em>` : ''}</span>`).join('')}</div>
      ${z.verdict ? `<p class="csn-v ${z.verdictCls || 'mid'}"><b>${esc(z.verdict)}.</b> ${esc(z.verdictDetail || '')}</p>` : ''}
    </section>`;
  }
  function vCount() {
    return toolbar() + `<article class="cmp-front night live-count"><div class="fp-mast"><span class="xyzlogo">XYZ News</span><span class="fp-ed">Election night · live</span></div>
      <h2 id="cmp-title" class="fp-hl sm" tabindex="-1">The Count</h2><p class="fp-deck" id="cntclock">Seats are called as each state’s polls close, east to west. Change the speed or skip ahead in the results panel.</p>
      <div class="cnt-tally" id="cnttally" aria-live="off"></div><div class="cnt-gains" id="cntgains" aria-live="off"><span class="cg-k">Seats changing hands</span><div class="cg-row" id="cntgrow"><span class="cg-none">None called yet</span></div></div><p class="cnt-proj" id="cntproj" role="status" hidden></p><div id="pinned-call" role="status"></div><div id="cmpmapslot" class="count-map live"></div>${st.spot && st.spot.length ? `<div class="cnt-spots"><div class="kick">Seats to watch</div><ul id="cntspots" aria-live="polite">${st.spot.map(x => `<li data-i="${x.i}"><b>${esc(x.n)}</b> <small>${x.st}</small> <span>Counting…</span></li>`).join('')}</ul></div>` : ''}${countSenateCard()}
      <div class="cmp-endbtns"><button type="button" data-a="verdictgo" id="cntgo" hidden>See the verdict →</button></div></article>`;
  }
  function playCount() {
    const slot = $('cmpmapslot'); if (!slot || !st.result || !st.result.likely || !APP.replay) { view = viewFor(); render(); return; }
    borrow('map', slot); APP.noWhatIf = 1; stopCount();
    if (!APP.replay.active() && countRun !== st.result) APP.replay.start();
    countRun = st.result;
    const LK = st.result.likely, key = E.keyOf, seen = new Set(), gseen = new Set(), gains = []; let projected = false;
    const PNm = p => ({ ALP: 'Labor', LNP: 'Coalition', ONP: 'One Nation', GRN: 'Greens', IND: 'Independent', KAP: 'Katter’s Australian Party', DEM: 'Australian Democrats', OTH: 'Other' }[p] || p);
    let previousCalls, previousSize = -1;
    const tick = () => { const live = APP.replay.active(), done = live ? APP.replay.done() : null;
      if (live && done === previousCalls && done.size === previousSize) return;
      // A seek replaces the called-seat set, including seeks between equally sized tallies.
      if (live && previousCalls && previousCalls !== done) {
        seen.clear(); gseen.clear(); gains.length = 0; projected = false;
        $('cntproj').hidden = true;
        $('pinned-call').replaceChildren();
        $('cntgrow')._n = -1;
        $('cnttally')._was = {};
        inn.querySelectorAll('#cntspots li').forEach(li => {
          li.className = ''; li.querySelector('span').textContent = 'Counting…';
        });
      }
      previousCalls = done; previousSize = done ? done.size : -1;
      const tally = { ALP: 0, LNP: 0, ONP: 0, GRN: 0, IND: 0, KAP: 0, DEM: 0, OTH: 0 };
      LK.forEach((g, i) => { if (!done || done.has(i)) tally[key(g)]++; });
      { const box = $('cnttally'); if (box) { const ks = Object.keys(tally).filter(q => tally[q] || q === st.party).sort((a, b) => (b === st.party) - (a === st.party) || tally[b] - tally[a]).slice(0, 5), was = box._was || {};
        box.innerHTML = `<span class="ctl-k">${done ? `${done.size} of 150 called` : 'Every seat called'}</span>` + ks.map(q => `<span class="ctl-p${q === st.party ? ' me' : ''}${was[q] != null && was[q] !== tally[q] ? ' bump' : ''}" style="--pc:${PC(q)}"><b class="num">${tally[q]}</b><small>${esc(PNm(q))}${q === st.party ? ' · you' : ''}</small>${q === st.party ? `<i class="ctl-bar"><i style="width:${Math.min(100, tally[q] / 76 * 100).toFixed(1)}%"></i><u></u></i>` : ''}</span>`).join('');
        if (was[st.party] != null && tally[st.party] > was[st.party]) buzz(8); box._was = { ...tally }; } }
      { const row = $('cntgrow'); if (row) { const HK = { ON: 'ONP', CSA: 'IND', KAP: 'KAP' }, H = APP.HELD || {};
          LK.forEach((g, i) => { if (gseen.has(i) || (done && !done.has(i))) return; gseen.add(i); const s = APP.D.seats[i], was = HK[H[s.n]] || (H[s.n] ? 'OTH' : s.inc), now = key(g); if (!was || was === now) return;
            gains.push({ n: s.n, st: s.st, now, was }); });
          if (gains.length !== row._n) { row._n = gains.length; const mine = gains.filter(x => x.now === st.party).length, lost = gains.filter(x => x.was === st.party).length;
            row.innerHTML = gains.slice(-14).reverse().map((x, j) => `<span class="cg-c${j === 0 ? ' new' : ''}${x.now === st.party ? ' up' : x.was === st.party ? ' dn' : ''}" style="--pc:${PC(x.now)};--wc:${PC(x.was)}"><b>${esc(x.n)}</b><small>${esc(PS(x.now))} gain from ${esc(PS(x.was))}</small></span>`).join('');
            const k = row.parentNode.querySelector('.cg-k'); if (k) k.textContent = `Seats changing hands · ${gains.length}${mine || lost ? ` · you +${mine} / −${lost}` : ''}`; } } }
      (st.spot || []).forEach(x => { if (seen.has(x.i) || (done && !done.has(x.i))) return; seen.add(x.i);
        if (x.i === pinnedSeat()?.i) { const call = $('pinned-call'); if (call) call.innerHTML = seatCall(pinnedResult()); }
        const li = document.querySelector('#cntspots li[data-i="' + x.i + '"]'); if (!li) return;
        const k = key(LK[x.i]); li.className = k === st.party ? 'up' : 'dn'; li.querySelector('span').textContent = `${PN(k)} ${x.inc === k ? 'hold' : 'gain'}`; });
      if (!projected) { const top = Object.keys(tally).find(q => tally[q] >= 76); if (top) { projected = true; const pj = $('cntproj'); if (pj) { pj.hidden = false; pj.className = 'cnt-proj ' + (top === st.party ? 'up' : 'dn'); pj.innerHTML = `<span class="kick">XYZ News projects</span> <b>${PNm(top)} majority</b>${done ? ` <small>with ${150 - done.size} seats still to call</small>` : ''}`; } if (live) sfx(top === st.party ? 'good' : 'bad'); } }
      if (live) return;
      stopCount(); const c = $('cntclock'); if (c) c.textContent = 'The count is in. Every seat has been called.';
      const pj = $('cntproj'); if (pj && pj.hidden) { pj.hidden = false; pj.className = 'cnt-proj'; pj.innerHTML = '<span class="kick">XYZ News projects</span> <b>A hung parliament</b> <small>no party has 76 seats</small>'; }
      const g = $('cntgo'); if (g) g.hidden = false; sfx(st.result.gov === st.party ? 'good' : 'bad'); };
    counting = setInterval(tick, 250); tick();
  }
  function vHall() {
    const vl = visLeaders(), h = E.hall().filter(x => C.leaders.some(l => l.id === x.leader)), d = E.daily(), days = Object.keys(d).sort().reverse().slice(0, 7);
    return toolbar() + mast('Campaign Mode · Hall of Fame', 'Your past campaigns', 'Saved in this browser only. Scores: 10 a seat, a bonus for your tier and honours, scaled by difficulty.') + `<button type="button" class="cmp-link back" data-a="back">← Back</button>`
      + (() => { const by = {}; h.forEach(x => { if (x.ab) return; const o = by[x.leader] = by[x.leader] || { n: 0, k: 9, seats: 0, score: 0, gov: 0 }; o.n++; o.k = Math.min(o.k, x.k); o.seats = Math.max(o.seats, x.seats || 0); o.score = Math.max(o.score, x.score || 0); if (x.gov) o.gov++; });
          const rows = vl.filter(L => by[L.id]).sort((a, b) => by[a.id].k - by[b.id].k || by[b.id].score - by[a.id].score), MR = ['I · top tier', 'II · second tier', 'III · third tier'];
          return rows.length ? `<section class="ach-cat"><div class="cmp-fighead"><strong>Leader mastery</strong><small>${rows.length} of ${vl.length} leaders played</small></div><table class="cmp-hof mastery"><thead><tr><th scope="col">Leader</th><th scope="col">Best tier</th><th scope="col" class="num">Runs</th><th scope="col" class="num">Wins</th><th scope="col" class="num">Best seats</th><th scope="col" class="num">Best score</th></tr></thead><tbody>${rows.map(L => { const o = by[L.id];
            return `<tr style="--pc:${PC(L.party)}"><th scope="row"><i class="mq-dot" aria-hidden="true"></i>${esc(L.name)}</th><td><span class="lt-rib m${Math.min(3, o.k)}" aria-hidden="true">${o.k <= 2 ? ['I', 'II', 'III'][o.k] : '·'}</span> ${o.k <= 2 ? MR[o.k].split(' · ')[1] : 'played'}</td><td class="num">${o.n}</td><td class="num">${o.gov}</td><td class="num">${o.seats}</td><td class="num"><b>${o.score}</b></td></tr>`; }).join('')}</tbody></table></section>` : ''; })()
      + (days.length ? `<section class="ach-cat"><div class="cmp-fighead"><strong>Daily challenge bests</strong></div><table class="cmp-hof"><tbody>${days.map(k => `<tr><th scope="row">${k}</th><td>${esc((C.leaders.find(l => l.id === d[k].leader) || {}).name || '')}</td><td class="num">${d[k].seats} seats</td><td class="num"><b>${d[k].score}</b></td></tr>`).join('')}</tbody></table></section>` : '')
      + `<section class="ach-cat"><div class="cmp-fighead"><strong>Every campaign</strong><small>${h.length} played</small></div>${h.length ? `<table class="cmp-hof"><thead><tr><th scope="col">Date</th><th scope="col">Leader</th><th scope="col">Result</th><th scope="col" class="num">Seats</th><th scope="col" class="num">Score</th></tr></thead><tbody>${h.map(x => `<tr><th scope="row">${new Date(x.at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}${x.daily ? ' <em class="tagp">daily</em>' : ''}${x.diff && x.diff !== 'std' ? ` <em class="tagp">${E.DIFF[x.diff].n.toLowerCase()}</em>` : ''}${x.scen && x.scen !== 'std' && E.scenOf(x.scen) ? ` <em class="tagp">${esc(E.scenOf(x.scen).n.toLowerCase())}</em>` : ''}${x.iron ? ' <em class="tagp iron">Ironman</em>' : ''}</th><td><i class="sw" style="background:${PC(x.party)}"></i>${esc((C.leaders.find(l => l.id === x.leader) || {}).name || '')}</td><td>${esc(x.tier)}</td><td class="num">${x.seats}</td><td class="num"><b>${x.score}</b></td></tr>`).join('')}</tbody></table>` : '<p class="cmp-note">No campaigns finished yet.</p>'}</section>` + profilePanel();
  }
  function vAch() {
    const va = visAch(), vl = visLeaders();
    const g0 = A.get(), keep = a => (achF === 'all' || (achF === 'got' ? !!g0[a.id] : achF === 'not' ? !g0[a.id] : achF === 'hard' ? a.hard : true)) && (!achL || a.leader === achL), shown = va.filter(keep);
    const cats = [...new Set(shown.map(a => a.cat))];
    const ldrs = vl.filter(L => va.some(a => a.leader === L.id));
    const filt = `<div class="ach-filter" role="group" aria-label="Filter honours">${[['all', 'All'], ['got', 'Earned'], ['not', 'Not earned'], ['hard', 'Hard']].map(([k, n]) => `<button type="button" class="seg${achF === k ? ' on' : ''}" data-af="${k}" aria-pressed="${achF === k}">${n}</button>`).join('')}
      <label class="af-l"><span class="sr">Leader</span><select class="cs-sel" id="achl"><option value="">Any leader</option>${ldrs.map(L => `<option value="${L.id}"${achL === L.id ? ' selected' : ''}>${esc(L.name)}</option>`).join('')}</select></label><small class="af-n">${shown.length} of ${va.length} shown</small></div>`;
    const rm = A.rim();
    return toolbar() + mast('Campaign Mode · Honours', `${achCount()} of ${va.length} earned`, 'Saved in this browser only. Tap any honour to see what it takes, and how you earned it.') + `<button type="button" class="cmp-link back" data-a="back">← Back</button>`
      + `<div class="rim-bar"><span class="medal ${rm.cls}"><b class="mq rim-n${String(rm.pts >= 1000 ? (rm.pts / 1000).toFixed(1) + 'k' : rm.pts).length}">${rm.pts >= 1000 ? (rm.pts / 1000).toFixed(rm.pts >= 10000 ? 0 : 1) + 'k' : rm.pts}</b></span><span><b>${rm.pts} points · ${esc(rm.n)}</b><small>Honours are worth 10 points, hard ones 25. ${rm.next ? `${rm.next.at - rm.pts} more for the ${esc(rm.next.n.toLowerCase())}.` : 'Every rim unlocked.'}</small></span><i class="meter"><i style="width:${Math.min(100, rm.pts / rm.max * 100)}%"></i>${A.RIMS.slice(1).map(r => `<i class="tick" style="left:${r[0] / rm.max * 100}%"></i>`).join('')}</i></div>`
      + filt + (shown.length ? '' : '<p class="cmp-note">No honours match this filter.</p>')
      + cats.map((c, k) => { const items = shown.filter(a => a.cat === c), det = items.find(a => a.id === achOpen), part = items[0].part, prev = k ? shown.find(a => a.cat === cats[k - 1]).part : null;
        const ph = part && part !== prev ? `<h3 class="ach-part">${esc(part)}<small>${(() => { const its = shown.filter(a => a.part === part); return its.filter(a => A.get()[a.id]).length + ' of ' + its.length; })()}</small></h3>` : '';
        return ph + `<section class="ach-cat"><div class="cmp-fighead"><strong>${c}</strong><small>${items.filter(a => A.get()[a.id]).length} of ${items.length}</small></div><div class="medal-row">${items.map(a => medal(a)).join('')}</div>${det ? achDetail(det) : ''}</section>`; }).join('')
      + collection();
  }
  // every leader’s signature and cursed answers: the ones you have tried, and how many are left
  function collection() { const vl = visLeaders(), visIds = new Set(vl.map(L => L.id)), got = E.loGet(), seen = new Set(), all = (C.LO || []).filter(o => visIds.has(o.only) && !seen.has(o.lo) && seen.add(o.lo)), n = all.filter(o => got[o.lo]).length;
    const MILE = ['', 'the launch', 'the costings', 'the Press Club', 'the debate', 'the final pitch'], side = L => L.sb === 'Nationals' ? 'NAT' : L.party;
    const SIDES = [['ALP', 'Labor'], ['LNP', 'Coalition'], ['NAT', 'Nationals'], ['ONP', 'One Nation'], ['GRN', 'Greens'], ['IND', 'Teal Independents'], ['KAP', 'Katter’s Australian Party'], ['DEM', 'Australian Democrats']];
    const by = vl.map(L => ({ L, os: all.filter(o => o.only === L.id).sort((a, b) => (a.cursed ? 1 : 0) - (b.cursed ? 1 : 0)) })).filter(x => x.os.length);
    const ldr = ({ L, os }) => `<div class="lo-ldr" style="--pc:${cardPC(L)}"><b>${esc(L.name)}</b><small class="lo-n">${os.filter(o => got[o.lo]).length} of ${os.length}</small><ul>${os.map(o => `<li class="${got[o.lo] ? 'got' : ''}${o.cursed ? ' cursed' : ''}"><small>${o.cursed ? 'Cursed' : 'Signature'} · ${(() => { const m = /:m(\d)$/.exec(o.lo); return m ? MILE[+m[1]] : 'one card'; })()}</small>${got[o.lo] ? esc(o.x) : '<i>Not tried yet</i>'}</li>`).join('')}</ul></div>`;
    return `<h3 class="ach-part">Leader-Only Answers<small>${n} of ${all.length} tried</small></h3><p class="cmp-note">Each leader has a signature answer and a cursed one (off-brand, or a big gamble), on one of the five milestone days. Grouped by side; leaders you can pick straight away come first.</p>`
      + SIDES.map(([k, name]) => { const g = by.filter(x => side(x.L) === k); if (!g.length) return ''; const os = g.flatMap(x => x.os), m = os.filter(o => got[o.lo]).length;
        return `<details class="ach-cat lo-col"${m ? ' open' : ''}><summary class="cmp-fighead"><strong>${name}</strong><small>${m} of ${os.length} tried · ${g.length} leader${g.length > 1 ? 's' : ''}</small></summary><div class="lo-grid">${g.map(ldr).join('')}</div></details>`; }).join(''); }

  function syncLFChips() {
    const q = ldrQ.trim().toLowerCase();
    const p = q ? 'all' : prefs.party;
    let activeHidden = false;
    inn.querySelectorAll('[data-lf]').forEach(btn => {
      const sc = btn.dataset.lscope || '';
      let show = true;
      if (sc) {
        if (sc.startsWith('!')) show = p !== sc.slice(1);
        else show = sc.split(',').includes(p);
      }
      btn.hidden = !show;
      if (!show && btn.dataset.lf === ldrF) activeHidden = true;
    });
    if (activeHidden) {
      ldrF = 'all';
      inn.querySelectorAll('[data-lf]').forEach(btn => {
        const on = btn.dataset.lf === 'all';
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on);
      });
    }
  }
  // virtualised leader card grid: only mount cards near the scroll viewport and unmount off-screen slots while preserving measured height
  let vObs = null, vMast = null, vResizeT = 0;
  const V_MARGIN = 650;
  function slotProtected(el) {
    return el.classList.contains('holding') || el.classList.contains('chosen') || el.classList.contains('tilting') || el.classList.contains('flipping') || el.classList.contains('flipped') || (document.activeElement && (document.activeElement === el || el.contains(document.activeElement)));
  }
  function mountSlot(el) {
    if (!el || !el.classList.contains('vslot')) return;
    const L = leaderById(el.dataset.lead);
    if (!L) return;
    const m = cardMeta(L, { mast: vMast || E.mastery() });
    el.className = m.cls;
    el.style.cssText = m.style;
    el.setAttribute('aria-label', m.aria);
    el.innerHTML = buildTCardInner(L, { mast: m.mast }, m);
    if (window.SiteBar) SiteBar.infoize(el);
  }
  function unmountSlot(el, force) {
    if (!el || el.classList.contains('vslot')) return;
    if (!force && slotProtected(el)) return;
    if (el === tiltEl) { tiltReset(tiltEl); tiltEl = null; }
    if (el._ft) { clearTimeout(el._ft); el._ft = 0; }
    const h = el.offsetHeight;
    const L = leaderById(el.dataset.lead);
    el.innerHTML = '';
    el.className = 'cmp-ltile tcard vslot';
    el.style.cssText = '--pc:' + (L ? cardPC(L) : 'var(--accent)') + (!force && h > 100 ? ';height:' + h + 'px' : '');
  }
  function disconnectVGrid() {
    if (vObs) { vObs.disconnect(); vObs = null; }
  }
  function syncVGrid() {
    disconnectVGrid();
    if (view !== 'select') return;
    vMast = E.mastery();
    const rootRect = root.getBoundingClientRect();
    const topLim = rootRect.top - V_MARGIN, botLim = rootRect.bottom + V_MARGIN;
    const eligible = [];
    inn.querySelectorAll('.cmp-ltile.tcard').forEach(el => {
      const hidden = el.hidden || !!el.closest('[hidden]') || !!el.closest('details.lt-more:not([open])');
      if (hidden) { unmountSlot(el, true); return; }
      eligible.push(el);
    });
    if (!eligible.length) return;
    if (typeof IntersectionObserver === 'function') {
      vObs = new IntersectionObserver(entries => {
        if (view !== 'select') return;
        entries.forEach(en => {
          if (en.isIntersecting) mountSlot(en.target);
          else unmountSlot(en.target);
        });
      }, { root, rootMargin: `${V_MARGIN}px 0px ${V_MARGIN}px 0px`, threshold: 0 });
    }
    eligible.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom >= topLim && r.top <= botLim) mountSlot(el);
      else unmountSlot(el);
      if (vObs) vObs.observe(el);
    });
  }
  root.addEventListener('focusin', e => {
    const c = e.target && e.target.classList && e.target.classList.contains('vslot') ? e.target : null;
    if (c && view === 'select') mountSlot(c);
  });
  root.addEventListener('toggle', e => {
    if (view === 'select' && e.target.classList && e.target.classList.contains('lt-more')) {
      syncVGrid();
      if (e.target.open) deal(e.target);
    }
  }, true);
  window.addEventListener('resize', () => {
    if (!open || view !== 'select') return;
    clearTimeout(vResizeT);
    vResizeT = setTimeout(() => {
      if (!open || view !== 'select') return;
      inn.querySelectorAll('.cmp-ltile.tcard.vslot').forEach(el => { el.style.removeProperty('height'); });
      syncVGrid();
    }, 150);
  });
  function applyLF() { syncLFChips(); const q = ldrQ.trim().toLowerCase(), mine = prefs.party === 'own', act = !!q || ldrF !== 'all' || mine; let n = 0;
    inn.querySelectorAll('.cmp-ltile').forEach(b => { const ok = (!q || (b.dataset.q || '').includes(q)) && (ldrF === 'all' || (b.dataset.tags || '').split(' ').includes(ldrF)) && (!mine || (b.dataset.tags || '').split(' ').includes('owned')); b.hidden = !ok; if (ok) n++; });
    inn.querySelectorAll('.lt-more').forEach(d => { const vis = d.querySelectorAll('.cmp-ltile:not([hidden])').length; if (act) d.open = !!vis; d.hidden = act && !vis; const cnt = d.querySelector('.lo-n'); if (cnt) cnt.textContent = `${vis} leader${vis === 1 ? '' : 's'}`; d.querySelectorAll('.lt-grp').forEach(h => { let x = h.nextElementSibling, any = false; while (x && !x.classList.contains('lt-grp')) { if (!x.hidden) any = true; x = x.nextElementSibling; } h.hidden = !any; }); });
    inn.querySelectorAll('.cmp-pcol > .lt-grp').forEach(h => { let x = h.nextElementSibling, any = false; while (x && x.classList.contains('cmp-ltile')) { if (!x.hidden) any = true; x = x.nextElementSibling; } if (h.classList.contains('lt-inp') && x && x.classList.contains('lt-grp')) any = any || !![...h.parentNode.querySelectorAll(':scope > .cmp-ltile')].some(t => !t.hidden); h.hidden = !any; });
    const one = !q && !!C.PARTIES[prefs.party]; const pc = inn.querySelector('.cmp-pcols'); if (pc) pc.classList.toggle('one', one);
    inn.querySelectorAll('.cmp-pcol').forEach(c => { c.hidden = !c.querySelector('.cmp-ltile:not([hidden])') || (one && c.dataset.p !== prefs.party); });
    if (one) n = inn.querySelectorAll('.cmp-pcol:not([hidden]) .cmp-ltile:not([hidden])').length;
    syncVGrid();
    inn.querySelectorAll('.lf-tab').forEach(t => t.classList.toggle('dim', !!q));
    const el = $('lfn'); if (el) el.textContent = act ? `${n} leader${n === 1 ? '' : 's'} shown${q ? ' across all parties' : ''}` : ''; }
  // ---- first-time tips: a short guided look at the hand of answers, the decisions tab, the numbers and the tour
  const TIPS = {
    game: [['.cmp-hand', 'Your hand', 'Every question deals you answer cards. Tap one to play it. Gold cards are special moves, and the small print shows the odds when an answer is a gamble.'],
      ['.dec-tab', 'Campaign decisions', 'Open this tab at any time to spend Political Power: ad blitzes, rest days, preference deals and more.'],
      ['.cmp-hud', 'Your numbers', 'Political Power, caucus unity, momentum and your vote. Let unity slide too far and your party may spill you.']],
    tour: [['.sc-row', 'The weekly tour', 'Pick two states to campaign in this week. Gains there count half again. A red badge means some of your seats to watch are in that state.']]
  };
  let coach = null;
  function coachEnd(done) { if (!coach) return; if (done) { prefs.tips = { ...(prefs.tips || {}), [coach.k]: 1 }; savePrefs(); }
    coach.el.remove(); document.querySelectorAll('.coach-on').forEach(e => e.classList.remove('coach-on')); window.removeEventListener('resize', coachPlace); root.removeEventListener('scroll', coachPlace); coach = null; }
  function coachPlace() { if (!coach) return; if (!document.body.classList.contains('cmp-open')) { coachEnd(false); return; } const [sel] = TIPS[coach.k][coach.i], t = document.querySelector('.cmp ' + sel), b = coach.el.querySelector('.coach-b'); if (!t) { coachEnd(false); return; }
    const r = t.getBoundingClientRect(), bw = Math.min(340, innerWidth - 24), bh = b.offsetHeight || 160, below = r.bottom + bh + 18 < innerHeight;
    b.style.width = bw + 'px'; b.style.left = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2)) + 'px';
    b.style.top = (below ? Math.min(innerHeight - bh - 12, r.bottom + 14) : Math.max(12, r.top - bh - 14)) + 'px'; b.classList.toggle('up', !below); }
  function coachShow() { const [sel, h, d] = TIPS[coach.k][coach.i], t = document.querySelector('.cmp ' + sel), n = TIPS[coach.k].length;
    document.querySelectorAll('.coach-on').forEach(e => e.classList.remove('coach-on')); if (!t) { coachEnd(false); return; }
    t.classList.add('coach-on'); if (!t.classList.contains('dec-tab')) t.scrollIntoView({ block: 'center', behavior: prefs.motion ? 'smooth' : 'auto' });
    coach.el.querySelector('.coach-b').innerHTML = `<span class="kick">${n > 1 ? `Tip ${coach.i + 1} of ${n}` : 'Tip'}</span><b>${esc(h)}</b><p>${esc(d)}</p><div class="coach-acts"><button type="button" class="coach-skip" data-coach="skip">${n > 1 && coach.i < n - 1 ? 'Skip tips' : ''}</button><button type="button" class="coach-next" data-coach="next">${coach.i < n - 1 ? 'Next' : 'Got it'}</button></div>`;
    setTimeout(coachPlace, prefs.motion ? 380 : 30); coach.el.querySelector('.coach-next').focus({ preventScroll: true }); }
  function coachMaybe() { return; }
  let renderCollection;
  function render() {
    const previous = renderCollection;
    renderCollection = {};
    try { renderScreen(); } finally { renderCollection = previous; }
  }
  function renderScreen() {
    disconnectVGrid();
    if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.disconnectBinderGrid) window.CAMPAIGN_COLL.disconnectBinderGrid();
    if (view !== 'store' && view !== 'select' && view !== 'ach' && view !== 'board' && view !== 'hall' && view !== 'binder' && view !== 'compare' && !st) view = 'select';
    if (view !== 'game' && MAPEL) MAPEL.remove();
    giveBack(); if (view !== 'count') stopCount();
    if (view === 'game' && !fb && viewFor() === 'setup') view = 'setup';
    if (view === 'game' && !fb && viewFor() === 'tour') { view = 'tour'; if (!tourSel.length) { tourSel = (st.tour || []).slice(); tourHard = !!st.tourHard; } }
    root.classList.toggle('tbl', ['game', 'tour', 'setup', 'night', 'count', 'verdict', 'hung', 'failed'].includes(view));
    if (view !== 'game') { decOpen = false; decCat = 'all'; }
    hideTip(); const sameView = inn.classList.contains('v-' + view), prevV = sameView ? snapVals() : null, prevKey = inn.dataset.key || '';
    const flipBefore = {}; inn.querySelectorAll('[data-flip]').forEach(el => { flipBefore[el.dataset.flip] = el.getBoundingClientRect(); });
    inn.className = 'cmp-in v-' + view;
    clearDoor();
    if (view === 'game') {
      if (!sameView || !deskAside?.isConnected) mountDesk();
      renderDesk();
    } else {
      deskRegions.clear();
      deskTabs.clear();
      deskAside = null;
      inn.innerHTML = view === 'store' ? renderStore() : view === 'select' ? vSelect() : view === 'binder' && window.CAMPAIGN_COLL ? window.CAMPAIGN_COLL.renderBinder(collCtx()) : view === 'compare' && window.CAMPAIGN_COLL ? window.CAMPAIGN_COLL.renderCompare(collCtx()) : view === 'ach' ? vAch() : view === 'hall' ? vHall() : view === 'board' ? vBoard() : view === 'failed' ? vFailed() : view === 'night' ? vNight() : view === 'count' ? vCount() : view === 'setup' ? vSetup() : view === 'tour' ? vTour() : view === 'hung' ? vHung() : view === 'verdict' ? vVerdict() : '';
    }
    if (window.SiteBar) SiteBar.infoize(inn);
    root.dataset.rim = A.rim().cls; root.classList.toggle('nomotion', !prefs.motion);
    const key = view + '|' + (view === 'game' ? (fb ? 'fb' + (st.log || []).length : 'c' + st.turn + (st.cur || '')) : '');
    inn.dataset.key = key; if (prefs.motion) { if (prevV) tweenVals(prevV); if (key !== prevKey) enter(sameView); }
    const chip = inn.querySelector('.ct-dust-chip b');
    if (chip) {
      const now = coll().dust || 0;
      if (prefs.motion && lastDust != null && lastDust !== now) dustTween(chip, lastDust, now);
      lastDust = now;
    } else lastDust = null;
    if (prefs.motion) flipAfter(flipBefore);
    if (view === 'game' && st) { weekCard(); shakeDrops(); }
    if (coach) coachEnd(true); setTimeout(coachMaybe, 0);
    if (view === 'game') { paintMap(); startDoor(); if (key !== prevKey) { animVote(); if (fb && prefs.motion) inn.querySelectorAll('.clip-flips .pd b.num').forEach(el => countUp(el)); } } if (view === 'tour') paintMap(); if (view === 'count') playCount(); if (view === 'verdict') { showArticle(); if (prefs.motion && key !== prevKey) inn.querySelectorAll('.fp-odds b.num').forEach((el, i) => setTimeout(() => countUp(el, 900), 250 + i * 60)); } if (view === 'board') fillBoard(); if (view === 'select') { applyLF(); if (key !== prevKey) deal(); } if (view === 'binder' && window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.mountBinderGrid) window.CAMPAIGN_COLL.mountBinderGrid(root, inn, collCtx());
    lockbar();
  }

  // the tour screen updates in place when you pick a state: no redraw of the top bar or the card
  function tourUpdate() { inn.querySelectorAll('.tst[data-tour]').forEach(x => { const on = tourSel.includes(x.dataset.tour); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    const go = inn.querySelector('[data-a="tourgo"]'); if (go) { go.disabled = tourSel.length !== 2; go.innerHTML = `${tourSel.length === 2 ? `Tour ${tourSel.join(' and ')}` : `Pick ${2 - tourSel.length} more state${tourSel.length === 1 ? '' : 's'}`} <span class="go-ar" aria-hidden="true">→</span>`; }
    if (MAPEL) MAPEL.querySelectorAll('.cc').forEach(p => p.classList.toggle('dimst', !!tourSel.length && !tourSel.includes(p.dataset.st))); }
  // ---- smooth updates: bars and numbers slide from their last values instead of snapping
  const TW_W = ['.cmp-hud .meter > i:first-child', '.cmp-hud2 .meter > i:first-child', '.cmp-hud2 .bm > i', '.gl-ledger .lg-track i.now', '.tgt-bar > i'], TW_F = '.sb-track > i', TW_N = ['.cmp-hud .hs:not(.vote) b.num', '.cmp-seatnums b.num', '.cmp-hud2 .hm b.num'];
  function snapVals() { const o = { w: {}, f: {}, n: {} };
    TW_W.forEach(sel => inn.querySelectorAll(sel).forEach((el, i) => { o.w[sel + i] = [el.style.width, el.style.left]; }));
    inn.querySelectorAll(TW_F).forEach(el => { o.f[(el.title || '').replace(/ \d+$/, '')] = el.style.flexGrow || el.style.flex; });
    TW_N.forEach(sel => inn.querySelectorAll(sel).forEach((el, i) => { const t = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : ''; o.n[sel + i] = t; }));
    return o; }
  function tweenVals(o) {
    const mv = []; TW_W.forEach(sel => inn.querySelectorAll(sel).forEach((el, i) => { const p = o.w[sel + i]; if (!p) return; const w = el.style.width, l = el.style.left; if (p[0] === w && p[1] === l) return; mv.push([el, w, l]); el.style.transition = 'none'; if (p[0]) el.style.width = p[0]; if (p[1]) el.style.left = p[1]; }));
    const fl = []; inn.querySelectorAll(TW_F).forEach(el => { const p = o.f[(el.title || '').replace(/ \d+$/, '')], now = el.style.flexGrow || el.style.flex; if (p == null || p === now) return; fl.push([el, now]); el.style.transition = 'none'; el.style.flex = p; });
    if (mv.length || fl.length) { void inn.offsetWidth; mv.forEach(([el, w, l]) => { el.style.transition = 'width .7s cubic-bezier(.2,.7,.2,1), left .7s cubic-bezier(.2,.7,.2,1)'; el.style.width = w; if (l) el.style.left = l; });
      fl.forEach(([el, f]) => { el.style.transition = 'flex-grow .8s cubic-bezier(.2,.7,.2,1)'; el.style.flex = f; }); }
    TW_N.forEach(sel => inn.querySelectorAll(sel).forEach((el, i) => { const p = o.n[sel + i], tn = el.firstChild; if (!p || !tn || tn.nodeType !== 3) return; const now = tn.nodeValue; if (p === now) return;
      const num = t => { const m = /^([^\d−-]*)([−-]?)([\d.]+)(.*)$/.exec(t); return m ? { pre: m[1], v: (m[2] ? -1 : 1) * parseFloat(m[3]), dp: (m[3].split('.')[1] || '').length, post: m[4], sg: m[2] } : null; };
      const a = num(p), b = num(now); if (!a || !b || a.pre !== b.pre) return; const t0 = performance.now(), d = 700;
      const f = t => { const k = Math.min(1, (t - t0) / d), v = a.v + (b.v - a.v) * (1 - Math.pow(1 - k, 3)); tn.nodeValue = k < 1 ? b.pre + (v < 0 ? '−' : '') + Math.abs(v).toFixed(b.dp) + b.post : now; if (k < 1 && tn.isConnected) requestAnimationFrame(f); };
      el.classList.add('tick'); setTimeout(() => el.classList.remove('tick'), 750); requestAnimationFrame(f); })); }
  // a number counts up from zero to its shown value (keeps any sign, prefix and suffix)
  // the Dust balance counts up or down to its new value
  // FLIP: elements tagged data-flip glide from where they were before a redraw to where they are now
  function flipAfter(before) { inn.querySelectorAll('[data-flip]').forEach(el => { const a = before[el.dataset.flip]; if (!a) return; const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.style.transition = 'none'; el.style.transform = `translate(${dx}px,${dy}px)`; void el.offsetWidth; el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; el.classList.add('flipped-in'); setTimeout(() => el.classList.remove('flipped-in'), 700); }); }
  // a newspaper-style title card when a new campaign week begins
  let lastWk = null;
  function weekCard() { if (fb || st.phase !== 'CAMPAIGN') return; const wk = Math.min(5, Math.ceil(st.turn / (st.T / 5))); if (wk === lastWk) return; const first = lastWk == null; lastWk = wk; if (!prefs.motion) return;
    const old = root.querySelector('.wk-card'); if (old) old.remove();
    const SUB = ['The writs are issued', 'The policy launches', 'The polls tighten', 'Pre-poll opens', 'The final push'], el = document.createElement('div'); el.className = 'wk-card'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="wk-in"><span class="wk-k">The campaign · ${first && wk > 1 ? 'resumed' : 'XYZ News'}</span><b class="wk-n">Week ${wk}</b><span class="wk-of">of five</span><i class="wk-rule"></i><span class="wk-s">${SUB[wk - 1]}</span><span class="wk-pips">${[1, 2, 3, 4, 5].map(k => `<i class="${k < wk ? 'done' : k === wk ? 'now' : ''}"></i>`).join('')}</span></div>`;
    root.appendChild(el); sfx('page'); buzz(12); el.addEventListener('click', () => el.remove()); setTimeout(() => el.classList.add('out'), 1500); setTimeout(() => el.remove(), 2100); }
  // a resource that drops sharply shakes
  let lastRes = null;
  function shakeDrops() { const now = { u: st.unity, pp: st.pp }; if (lastRes && prefs.motion) { const hit = [];
      if (lastRes.u - now.u >= 8) hit.push('[data-tip="unity"]'); if (lastRes.pp - now.pp >= 5 && fb) hit.push('[data-tip="pp"]');
      hit.forEach(sel => { const el = inn.querySelector('.cmp-hud ' + sel); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); buzz([18, 40, 18]); } }); }
    lastRes = now; }
  let lastDust = null;
  function dustTween(el, a, b) { const t0 = performance.now(), d = 700; el.classList.add(b > a ? 'up' : 'down');
    const f = now => { const k = Math.min(1, (now - t0) / d), v = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString(); if (k < 1 && el.isConnected) requestAnimationFrame(f); else el.classList.remove('up', 'down'); }; requestAnimationFrame(f); }
  function countUp(el, d) { const tn = el.firstChild; if (!tn || tn.nodeType !== 3) return; const t = tn.nodeValue, m = /^([^\d]*?)([\d.,]+)(.*)$/.exec(t); if (!m) return;
    const end = parseFloat(m[2].replace(/,/g, '')), dp = (m[2].split('.')[1] || '').length, t0 = performance.now(); d = d || 650; if (!end) return;
    const f = now => { const k = Math.min(1, (now - t0) / d), v = end * (1 - Math.pow(1 - k, 3)); tn.nodeValue = k < 1 ? m[1] + v.toFixed(dp) + m[3] : t; if (k < 1 && tn.isConnected) requestAnimationFrame(f); }; tn.nodeValue = m[1] + (0).toFixed(dp) + m[3]; requestAnimationFrame(f); }
  // a new card, news report or screen eases in; the top bar stays put
  function enter(sameView) { const t = sameView ? inn.querySelector('.cmp-left > :first-child') : inn; if (!t) return; t.classList.remove('enter'); void t.offsetWidth; t.classList.add('enter'); }
  // the doorstop clock: ten seconds, then the walk-away answer
  function clearDoor() { if (doorT) { clearInterval(doorT); doorT = null; } }
  function startDoor() { if (fb || !st || st.cur !== 'DOOR' || !prefs.timers) return; const c = E.cardFor(st); if (!c || !c.door) return; const to = c.opts.find(o => o.timeout); let left = 10, t0 = Date.now();
    const arc = inn.querySelector('.dt-arc'), box = inn.querySelector('.door-timer'); if (arc) { arc.style.transition = 'none'; arc.style.strokeDashoffset = '0'; void arc.getBoundingClientRect(); arc.style.transition = 'stroke-dashoffset 10s linear'; arc.style.strokeDashoffset = '106.8'; }
    let shown = 10; doorT = setInterval(() => { left = 10 - Math.floor((Date.now() - t0) / 1000); const el = $('doorsec'); if (el) el.textContent = Math.max(0, left);
      if (left !== shown) { shown = left; if (box) box.classList.toggle('hot', left <= 3); if (left <= 3 && left > 0) sfx('tick'); } if (left <= 0) { clearDoor(); if (st && st.cur === 'DOOR' && !fb && to) after(E.choose(st, to.i)); } }, 250); }
  // the vote counts up or down to its new value after a turn
  function animVote() { const el = inn.querySelector('.hs.vote .anim'); if (!el || !fb) return; const a = +el.dataset.from, b = +el.dataset.to; if (!prefs.motion || a === b || isNaN(a)) return;
    { const d = b - a, hs = el.closest('.hs'); if (hs && Math.abs(d) >= 0.05) { const t = document.createElement('i'); t.className = 'vt-delta ' + (d > 0 ? 'up' : 'dn'); t.setAttribute('aria-hidden', 'true'); t.textContent = (d > 0 ? '▲ +' : '▼ −') + Math.abs(d).toFixed(1); hs.appendChild(t); setTimeout(() => t.remove(), 2600); } }
    const t0 = performance.now(), d = 700; const f = now => { const k = Math.min(1, (now - t0) / d), v = a + (b - a) * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(1); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  // ---- actions
  const focusTitle = () => { const h = inn.querySelector('.clip-hl, .cmp-card h3, .tour-h, #cmp-title'); if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } };
  function start(id) { closePack(); lastVotes = 0; lastWk = null; lastRes = null; if (window.APP) { APP.govOv = null; APP.negOv = null; APP.nameSaltV = null; APP.cmpParty = null; } E.clear(); st = E.newRun(id, { diff: prefs.mode === 'daily' ? 'std' : prefs.diff, daily: prefs.mode === 'daily', scen: prefs.scen, iron: prefs.mode === 'iron' }); st.nameSalt = Math.random().toString(36).slice(2, 10); codeMsg = ''; negOff = {}; negBack = null; negAsk = 1; tourSel = []; tourHard = false; sfx(); fb = null; achOpen = null; view = 'game'; E.save(st); render(); root.scrollTop = 0; focusTitle(); }
  function creditHonourDust(list) { if (!EC || !list || !list.length) return 0; const res = EC.awardHonourDust(coll(), list.length); if (res.gain > 0) collSave(res.state); return res.gain; }
  function after(entry) { clearDoor(); if (!entry) return; fb = entry; sfx('page'); setTimeout(() => sfx(entry.phase === 'SPILL' && st.phase !== 'SPILL' ? 'gavel' : entry.tone === 'up' ? 'good' : entry.tone === 'dn' ? 'bad' : ''), 260); creditHonourDust(entry.ach); (entry.ach || []).forEach(toast); render(); const c = inn.querySelector('.cmp-clip'); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); focusTitle(); }
  function night() { view = 'night'; render(); const t0 = Date.now(), hold = prefs.motion ? 2300 : 0; nightClock();
    E.election(st, s => { const go = () => { st = s; achOpen = null; closeK = 0; negOff = {}; negBack = null; negAsk = 1; view = 'count'; render(); root.scrollTop = 0; focusTitle(); }; setTimeout(go, Math.max(0, hold - (Date.now() - t0))); }); }
  // the last ten seconds before 6pm, then the bell
  function nightClock() { const box = inn.querySelector('.cmp-front.night'), t = inn.querySelector('.nc-t'); if (!box || !t) return; if (!prefs.motion) { box.classList.add('closed'); t.firstChild.nodeValue = '6:00:00'; return; }
    const t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / 1500), sec = 50 + Math.floor(k * 10); t.firstChild.nodeValue = sec >= 60 ? '6:00:00' : `5:59:${sec}`; box.style.setProperty('--sec', sec);
      if (k < 1 && t.isConnected) requestAnimationFrame(f); else { box.classList.add('closed'); sfx('bell'); } }; requestAnimationFrame(f); }
  function exitRun() { if (window.APP) { APP.govOv = null; APP.negOv = null; APP.nameSaltV = null; APP.cmpParty = null; } E.exit(st); st = null; fb = null; achOpen = null; view = 'select'; document.body.classList.remove('cmp-lock'); bar.hidden = true; if (open) render(); }
  // ---- leaderboards: today’s challenge, Ironman, each difficulty and each leader
  let lbTab = 'daily', lbLdr = null;
  const LBT = [['daily', 'Today’s challenge'], ['iron', 'Ironman'], ['diff:easy', 'Easy'], ['diff:std', 'Standard'], ['diff:hard', 'Hard'], ['ldr', 'By leader']];
  function lbKey() { return lbTab === 'daily' ? 'daily:' + E.today() : lbTab === 'ldr' ? 'ldr:' + (lbLdr || C.leaders[0].id) : lbTab; }
  function vBoard() { const vl = visLeaders(); lbLdr = lbLdr || vl[0].id;
    return toolbar() + mast('Australia 2028 · The campaign', 'Leaderboards', 'Every finished campaign posts your best score on its boards: today’s challenge, Ironman, its difficulty and its leader.')
      + `<section class="lb"><div class="lb-tabs" role="tablist">${LBT.map(([k, n]) => `<button type="button" role="tab" class="lb-tab${lbTab === k ? ' on' : ''}" data-lb="${k}" aria-selected="${lbTab === k}">${n}</button>`).join('')}</div>
        ${lbTab === 'ldr' ? `<label class="lb-pick"><span class="kick">Leader</span><select id="lbldr" class="cs-sel">${vl.map(L => `<option value="${L.id}"${L.id === lbLdr ? ' selected' : ''}>${esc(L.name)} (${esc(C.PARTIES[L.party].n)})</option>`).join('')}</select></label>` : ''}
        <p class="lb-note" id="lbnote" role="status">Loading the board…</p><ol class="lb-list" id="lblist"></ol></section>`
      + profilePanel(); }
  // the CheatMachine phrase: every honour (so every opening unlocks) and every leader-only answer marked as tried
  function unlockAll() { const KA = 'es2028_campaign_achievements_v1', KL = 'es2028_campaign_lo_v1', now = new Date().toISOString();
    try { const got = JSON.parse(localStorage.getItem(KA) || '{}') || {}; A.list.forEach(x => { if (!got[x.id]) got[x.id] = { at: now, by: 'cheat', w: 'Unlocked with CheatMachine' }; }); localStorage.setItem(KA, JSON.stringify(got)); } catch (e) {}
    try { const lo = JSON.parse(localStorage.getItem(KL) || '{}') || {}; (C.LO || []).forEach(o => { if (!lo[o.lo]) lo[o.lo] = Date.now(); }); localStorage.setItem(KL, JSON.stringify(lo)); } catch (e) {}
    const c = coll(); C.leaders.forEach(L => { if (!c.owned[L.id]) c.owned[L.id] = Date.now(); }); c.secrets = { ...(c.secrets || {}), dem: Date.now() }; c.dust = (c.dust || 0) + (EC ? EC.CHEAT_MACHINE_DUST : 5000); collSave(c); }
  // the ResetProfile phrase: clears honours, answers, unlocked cards and the active run; the past campaigns list (Hall of Fame) and daily results are kept
  function resetProfile() {
    ['es2028_campaign_achievements_v1', 'es2028_campaign_lo_v1', CKEY, 'es2028_campaign_run_v2'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    st = null; fb = null; achOpen = null; prefs.scen = 'std'; savePrefs();
    const note = $('frnote'); if (note) note.hidden = true;
  }
  let cheatsOpen = false;
  // the cheats open only after three clicks on the profile tick in quick succession (each within 1.5 seconds of the last)
  let tickClicks = 0, tickAt = 0;
  const CHEATS = [
    ['PackRippers', 'Grants +250 pack tokens immediately (uncapped and repeatable; duplicates convert cleanly into Card Dust).'],
    ['PackAddict', 'Unlocks Series 1, Series 2 and Series 3 packs in the Card Store immediately without completing the prior series first.'],
    ['DustVault', 'Credits +100,000 Card Dust immediately so you can open Vault packs and test Platinum Brushed Chrome and Parliament Prism foils.'],
    ['CheatMachine', 'Unlocks everything: all honours, all leaders (including Vault Legends), +5,000 Card Dust, every opening and every leader-only answer.'],
    ['ResetProfile', 'Clears all honours, leader-only answers, Card Dust, foils, unlocked cards and any saved run back to a fresh start. Your past campaigns and daily results are kept.']
  ];
  function profilePanel() { const h = E.hall().filter(x => !x.ab), d = Object.keys(E.daily()).length, best = h.reduce((m, x) => Math.max(m, x.score || 0), 0), c = coll();
    return `<section class="pf"><div class="cmp-fighead"><strong>Your profile</strong><small>Your honours, Hall of Fame, daily results, Card Dust, foil upgrades and leader-only answers live in this browser. Save them to keep a copy or move to another device.</small></div>
      <div class="pf-card"><div class="pf-side"><span class="pf-h"><button type="button" class="pf-tick" data-a="pftick" aria-expanded="${cheatsOpen ? 'true' : 'false'}" aria-controls="pfcheats" aria-label="Saved">${ICON('check')}</button><b>Save your profile</b></span>
          <div class="pf-stats"><span><b class="num">${achCount()}<small>/${visAch().length}</small></b>honours</span><span><b class="num">${h.length}</b>campaigns</span><span><b class="num">${(c.dust || 0).toLocaleString()}</b>Card Dust</span><span><b class="num">${best.toLocaleString()}</b>best score</span></div>
          <div class="pf-acts"><button type="button" data-a="pfdl">Download profile (.txt)</button><button type="button" class="ghost" data-a="pfcopy">Copy profile code</button></div>
          <p class="cmp-note">The file and the code hold the same thing. Keep either somewhere safe.</p></div>
        <span class="pf-or" aria-hidden="true"></span>
        <div class="pf-side"><span class="pf-h">${ICON('flip')}<b>Load a profile</b></span>
          <textarea id="pfcode" rows="3" spellcheck="false" placeholder="Paste a code starting ES28-PROFILE-1:" aria-label="Profile code"></textarea>
          <div class="pf-acts"><label class="pf-file">Open a .txt file<input type="file" id="pffile" accept=".txt,text/plain"></label><button type="button" data-a="pfload">Load profile</button></div>
          <p class="cmp-note">Loading adds to what this browser already has, so nothing is lost.</p></div></div>
      ${cheatsOpen ? `<div class="pf-cheats" id="pfcheats" role="region" aria-label="Profile cheats">
        <div class="pf-ch-hd"><strong>Profile cheats</strong><button type="button" class="pf-ch-x" data-a="pfcheats" aria-label="Close cheats">&times;</button></div>
        <p class="cmp-note">Paste or tap any code below to fill it into “Load a profile”, then press Load profile.</p>
        <ul class="pf-ch-list">${CHEATS.map(([code, desc]) => `<li><button type="button" class="pf-ch-code" data-cheat="${code}">${code}</button><span>${esc(desc)}</span></li>`).join('')}</ul>
      </div>` : ''}
      <p class="pf-msg" id="pfmsg" role="status"></p></section>`; }
  async function fillBoard() { const note = $('lbnote'), list = $('lblist'), B = window.CampaignBoard; if (!note || !list) return; const key = lbKey();
    if (!B) { note.textContent = 'Leaderboards aren’t available here.'; return; }
    const stt = await B.status(); let rows; try { rows = await B.rows(); } catch (e) { rows = null; }
    if (!$('lblist') || lbKey() !== key) return;
    if (!rows) { note.innerHTML = stt === 'offline' ? 'Online leaderboards are not available in this edition. Your own best runs are saved in the <button type="button" class="cmp-link" data-a="hall">Hall of Fame</button>.' : 'The leaderboard couldn’t be reached just now. Try again in a moment.'; return; }
    const ent = rows.map(r => ({ id: r.id, me: r.me, b: r.boards[key] })).filter(x => x.b).sort((a, b) => b.b.s - a.b.s).slice(0, 50);
    const nm = await B.names(ent.map(x => x.id)); if (!$('lblist') || lbKey() !== key) return;
    note.innerHTML = (ent.length ? `${ent.length} player${ent.length === 1 ? '' : 's'} on this board.` : 'Nobody is on this board yet: finish a campaign to be first.') + (stt === 'readonly' ? ' <em>You can see the boards, but this account can’t post to them.</em>' : stt === 'noid' ? ' <em>Posting scores isn’t switched on for this page yet.</em>' : '');
    list.innerHTML = ent.map((x, i) => { const L = C.leaders.find(l => l.id === x.b.l) || { name: x.b.l, party: x.b.p }; return `<li class="lb-row${x.me ? ' me' : ''}${i < 3 ? ' top t' + i : ''}" style="--pc:${PC(L.party)}"><span class="lb-rk">${i + 1}</span><span class="lb-who"><b>${esc(nm[x.id] || (x.me ? 'You' : 'A player'))}${x.me ? ' <em>you</em>' : ''}</b><small>${esc(L.name)} · ${esc(x.b.t || '')} · ${x.b.seats} seats${lbTab === 'ldr' ? ' · ' + esc((E.DIFF[x.b.d] || {}).n || '') : ''}</small></span><span class="lb-sc num">${x.b.s.toLocaleString()}</span></li>`; }).join(''); }
  root.addEventListener('change', e => { if (e.target.id === 'lbldr') { lbLdr = e.target.value; fillBoard(); } if (e.target.id === 'pffile') { const f = e.target.files && e.target.files[0]; if (!f) return; f.text().then(t => { const ta = $('pfcode'); if (ta) ta.value = t; const m = $('pfmsg'); if (m) m.textContent = 'File read: press “Load profile” to add it.'; }); } });
  function notice(lbl, txt) { const m = /^\+(\d[\d,]*)\s*(.*)$/.exec(txt || '');
    if (lbl === 'Campaign launched') return dealNote({ kind: 'launch', kick: lbl, title: 'The writs are issued', body: txt, col: st ? PC(st.party) : null, ms: 4800 });
    if (lbl === 'Card Dust' && m) return dealNote({ kind: 'dust', kick: 'Card Dust', big: '+' + m[1], body: m[2] ? m[2].replace(/^Dust\s*/i, '').replace(/^./, c => c.toUpperCase()) : '' });
    dealNote({ kind: 'plain', kick: lbl, title: txt, ic: /Reshuffle/.test(lbl) ? 'swap' : /Pack|Vault/.test(lbl) ? 'pack' : /Leader|Studio|Dust/.test(lbl) ? 'star' : 'ok' }); }
  window.addEventListener('cmp:posted', e => { const r = e.detail || {}; if (r.ok && !r.same) notice('Leaderboards', 'New best: score posted'); });
  window.addEventListener('cmp:finished', e => {
    if (!EC) return;
    if (st && st._dustAwarded) return;
    const d = e.detail || {}, wonOrTop = d.k === 0 || (st && st.result && st.result.gov === st.party);
    const rRun = EC.awardRunDust(coll(), wonOrTop);
    let nextState = rRun.state, totalGain = rRun.gain;
    if (st && st.ach && st.ach.length) {
      const rHon = EC.awardHonourDust(nextState, st.ach.length);
      nextState = rHon.state; totalGain += rHon.gain;
    }
    const earnedPostHonourPack = achCount() >= visAch().length && !(st && st.ach && st.ach.length);
    let nextPrestige = Math.max(0, Number(nextState.prestigeRuns) || 0);
    if (earnedPostHonourPack) {
      nextPrestige += 1;
      nextState = {
        ...nextState,
        bonusPacks: Math.max(0, Number(nextState.bonusPacks) || 0) + 1,
        prestigeRuns: nextPrestige
      };
    }
    collSave(nextState);
    if (st) {
      st._dustAwarded = true;
      st.dustEarned = totalGain;
      if (earnedPostHonourPack) { st.packEarned = true; st.prestigeRun = nextPrestige; }
      E.save(st);
    }
    notice('Card Dust', `+${totalGain} Dust earned from this campaign`);
    if (earnedPostHonourPack) notice('Prestige pack token', `+1 pack token earned · Prestige run #${nextPrestige}`);
  });
  // ---- Leader collection and pack rewards
  const CKEY = 'es2028_campaign_cards_v1';
  const starters = () => {
    const std = EC.packEligibleLeaders(C.leaders);
    // one current leader per party (the teals have no leader, so none of theirs), plus Matt Canavan as the Nationals' current leader
    const ids = Object.keys(C.PARTIES).filter(p => p !== 'IND').map(p => std.find(l => l.party === p && l.inc && !l.more && !l.cb && l.sb !== 'Nationals') || std.find(l => l.party === p)).filter(Boolean).map(l => l.id);
    if (std.some(l => l.id === 'matt_canavan') && !ids.includes('matt_canavan')) ids.push('matt_canavan');
    return ids;
  };
  function coll() {
    if (!renderCollection) return readCollection();
    return renderCollection.state ||= readCollection();
  }
  function readCollection() {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(CKEY) || 'null'); } catch (e) {}
    if (EC) {
      const res = EC.ensureCardState(raw, starters(), E.hall(), achCount());
      if (res.changed) collSave(res.state);
      return res.state;
    }
    let ch = false;
    if (!raw || typeof raw !== 'object') { raw = { owned: {}, opened: 0, dust: 0, foil: {}, crafted: {} }; E.hall().forEach(x => { if (x.leader) raw.owned[x.leader] = raw.owned[x.leader] || Date.now(); }); ch = true; }
    raw.owned = raw.owned || {}; starters().forEach(id => { if (!raw.owned[id]) { raw.owned[id] = 1; ch = true; } }); if (ch) collSave(raw); return raw;
  }
  function collSave(c) { try { localStorage.setItem(CKEY, JSON.stringify(c)); if (renderCollection) renderCollection.state = c; } catch (e) {} }
  const owns = id => !!coll().owned[id];
  const rarOfId = id => { const g = ((window.TIERLIST || {}).leaders || []).find(x => x.id === id); return g ? g.grade : 'N'; };
  // a banner and an honour at 25, 50, 75 and 100 per cent of the standard collection
  function collMilestones() { if (!A || !A.checkColl) return; const fresh = A.checkColl(); if (!fresh.length) return; creditHonourDust(fresh);
    const a = fresh[fresh.length - 1], pct = { BINDER_QUARTER: 25, BINDER_HALF: 50, BINDER_THREE_QUARTERS: 75, BINDER_COMPLETE: 100 }[a.id] || Math.round(A.collPct() * 100);
    const old = root.querySelector('.coll-ms'); if (old) old.remove(); const el = document.createElement('div'); el.className = 'coll-ms'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="cms-in"><span class="cms-ring" style="--p:${pct}"><b class="num">${pct}%</b></span><span class="cms-t"><small>Collection milestone</small><b>${esc(a.title)}</b><em>${pct === 100 ? 'Every standard leader collected' : `${pct}% of the standard collection`} · honour earned</em></span></div>`;
    root.appendChild(el); sfx('bell'); buzz([20, 50, 20, 50, 40]); fresh.forEach(toast); setTimeout(() => el.classList.add('out'), 3600); setTimeout(() => el.remove(), 4200); }
  function buyVaultPack(key) { const r = openPack(key); return { ok: false, opened: !r, reason: r && r.reason }; }
  function setFinish(id, f) { if (!EC || !EC.setFinish || !owns(id)) return { ok: false }; collSave(EC.setFinish(coll(), id, f)); sfx('chime'); return { ok: true }; }
  function buySetFrame(id, k) { if (!EC || !EC.buySetFrame) return { ok: false }; const L = C.leaders.find(l => l.id === id); const S = window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.setsStatus ? window.CAMPAIGN_COLL.setsStatus(coll()).find(x => x.k === k) : null; const res = EC.buySetFrame(coll(), id, k, !!(S && S.done));
    if (!res.ok) { notice('Finish Studio', res.reason === 'insufficient' ? `Need ${res.shortfall} more Dust for the set frame` : res.reason === 'set' ? 'Complete the set to unlock this frame' : 'Cannot buy that frame'); return res; }
    collSave(res.state); sfx('chime'); notice('Finish Studio', `${L ? L.name : 'Card'} · set frame applied (−${res.cost} Dust)`); return res; }
  function upgradeFoil(id, tier) {
    if (!EC) return { ok: false, reason: 'unavailable' };
    const L = C.leaders.find(l => l.id === id); if (!L) return { ok: false, reason: 'invalid' };
    const res = EC.applyFoilUpgrade(coll(), id, tier);
    if (!res.ok) { notice('Foil Studio', res.reason === 'insufficient' ? `Need ${res.shortfall} more Dust for ${EC.FOIL_NAME[tier]}` : 'Cannot apply that finish'); return res; }
    collSave(res.state); sfx('chime');
    notice('Foil Studio', `${L.name} · ${EC.FOIL_NAME[tier]} applied (−${res.cost} Dust)`);
    return res;
  }
  const totalPacks = () => 1 + visAch().length;
  const packsEarned = () => {
    const c = coll();
    const base = 1 + achCount();
    const legacyAll = c.allPacks ? Math.max(0, visAch().length - achCount()) : 0;
    return base + legacyAll + Math.max(0, Number(c.bonusPacks) || 0);
  };
  const packsLeft = () => Math.max(0, packsEarned() - (coll().opened || 0));
  let selectedSeries = 1, storeReturn = 'select';
  function packBtn() {
    return `<button type="button" class="pk-btn" data-a="pack">${ICON('star')} Store <b class="pk-n">${packsLeft().toLocaleString()}</b></button>`;
  }
  const PACK_STAR = 'M60 25L67.86 49.18L93.29 49.18L72.71 64.13L80.57 88.32L60 73.37L39.43 88.32L47.29 64.13L26.71 49.18L52.14 49.18Z';
  function renderStore() {
    const state = coll(), tokens = packsLeft();
    const sStat = EC && EC.seriesStatus ? EC.seriesStatus(state, C.leaders) : null;
    const series = [1, 2, 3].map(number => {
      const pool = EC.seriesPool(C.leaders, number);
      const owned = pool.filter(l => state.owned[l.id]).length;
      const stS = sStat && sStat[number] ? sStat[number] : { unlocked: true, done: owned === pool.length, left: pool.length - owned, lockedBy: null };
      const prevSt = stS.lockedBy && sStat ? sStat[stS.lockedBy] : null;
      const featured = [['mark_latham', 'john_barilaro'], ['clare_oneil', 'david_littleproud'], ['anthony_albanese', 'peter_dutton']][number - 1];
      const portraits = featured.map(id => {
        const leader = pool.find(l => l.id === id);
        if (!leader) return '';
        const art = window.CARD_ART?.[leader.name];
        const src = art?.src || APP.phOf(leader.name);
        return src ? `<img alt="" src="${esc(src)}" style="object-position:${esc(art?.pos || '50% 18%')}">` : '';
      }).join('');
      const roster = pool.slice().sort((a, b) => a.name.localeCompare(b.name)).map(l =>
        `<li class="${state.owned[l.id] ? 'owned' : 'missing'}"><span>${esc(l.name)}</span><small>${state.owned[l.id] ? 'Owned' : 'Missing'}</small></li>`
      ).join('');
      const lockBadge = !stS.unlocked
        ? `<span class="store-lock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Complete Series ${stS.lockedBy}</span></span>`
        : '';
      const actions = stS.unlocked
        ? `<button type="button" data-series="${number}" ${tokens ? '' : 'disabled'}>Open Series ${number} · 1 token</button>
        ${tokens > 1 ? `<button type="button" class="ghost" data-bulk-series="${number}">Bulk open Series ${number}…</button>` : ''}`
        : `<button type="button" class="store-locked-btn" disabled>Complete Series ${stS.lockedBy} to unlock${prevSt ? ` (${prevSt.left} left)` : ''}</button>`;
      return `<section class="bd-summary store-pack s-${number}${stS.unlocked ? '' : ' locked'}">
        <div class="store-art" aria-hidden="true"><div class="store-portraits">${portraits}</div><span class="bdv-pk-art store-wrapper s-${number}"><span class="bdv-pk-foil"></span><svg class="sw-star" viewBox="22 19 76 76"><path d="${PACK_STAR}"/></svg><b>2028</b><small>Series #${number}</small></span>${lockBadge}</div>
        <h3>Series ${number}</h3><p class="num">${owned} of ${pool.length} collected</p>
        <span class="bdv-pk-bar store-progress"><i style="width:${100 * owned / pool.length}%"></i></span>
        <details class="store-roster"><summary>Cards in this pack</summary>
          <label><input type="checkbox"> Missing cards only (${pool.length - owned})</label>
          <ul>${roster}</ul>${owned === pool.length ? '<p class="store-complete">Series complete. You own every card.</p>' : ''}</details>
        ${actions}</section>`;
    }).join('');
    const totalHon = visAch().length, allHonDone = achCount() >= totalHon, pRuns = Math.max(0, Number(state.prestigeRuns) || 0);
    const prestigeBanner = allHonDone
      ? `<div class="store-prestige" role="status"><div class="sp-copy"><span class="kick">Post-honours prestige</span><p>All ${totalHon} honours complete. Every finished campaign now awards <b>+1 pack token</b>.</p></div><div class="sp-stats num"><span><b>${pRuns.toLocaleString()}</b><small>Prestige run${pRuns === 1 ? '' : 's'}</small></span><span><b>+${pRuns.toLocaleString()}</b><small>Bonus token${pRuns === 1 ? '' : 's'}</small></span></div></div>`
      : '';
    return toolbar() + mast('Campaign Mode', 'Card Store', 'Each honour earns one pack token. Once all honours are complete, every finished campaign earns +1 pack token. Complete Series 1 to unlock Series 2, and Series 2 to unlock Series 3.')
      + `<div class="store-wallet"><button type="button" class="ghost" data-a="storeback">← Back</button><span>${ICON('star')} <b>${tokens.toLocaleString()}</b> pack token${tokens === 1 ? '' : 's'}</span><span>${ICON('diamond')} <b>${(state.dust || 0).toLocaleString()}</b> Card Dust</span></div>`
      + prestigeBanner
      + `<div class="store-series">${series}</div>`
      + `<section class="store-vault-sec"><div class="store-sec-hd"><h3>Vault Packs</h3><p>1,000 Card Dust buys one unowned legend from the chosen party.</p></div><div class="store-series store-vault">${window.CAMPAIGN_COLL.vaultStore(collCtx())}</div></section>`;
  }
  function collBar() {
    const leaders = visLeaders(), c = coll(), owned = leaders.filter(l => c.owned[l.id]).length;
    return `<span class="coll-bar"><i style="width:${Math.round(owned / leaders.length * 100)}%"></i></span><b>${owned}/${leaders.length}</b> leaders · <b>${(c.dust || 0).toLocaleString()}</b> Card Dust · ${packsLeft().toLocaleString()} pack tokens`;
  }
  // ---- a standard pack draws three cards from the selected series. Duplicates convert into Card Dust.
  const PACKW = { A: 1, B: 2, C: 3, D: 3, E: 3, F: 3, N: 3 };
  let packOpener = null;
  function closePack(keepOpener) { const ov = root.querySelector('.pk-ov'); if (ov) { const torn = ov.classList.contains('torn'); ov.remove(); if (torn && (view === 'select' || view === 'binder' || view === 'store')) { const y = root.scrollTop; render(); root.scrollTop = y; } } document.removeEventListener('keydown', packKey); if (!keepOpener && packOpener && packOpener.isConnected) { try { packOpener.focus({ preventScroll: true }); } catch (e) {} packOpener = null; } }
  function packKey(e) {
    if (e.key === 'Escape') { closePack(); return; }
    if (e.key === 'Tab') {
      const ov = root.querySelector('.pk-ov'); if (!ov) return;
      const focusable = [...ov.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !ov.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !ov.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  }
  // a Vault pack uses the same tear-open animation: one legend, its party’s pack art, 1,000 Dust taken when the pack is torn
  const VPK = { ALP: ['alp', 'Labor'], LIB: ['lnp', 'Liberal'], NAT: ['nat', 'National'], GRN: ['grn', 'Greens'], KAP: ['kap', 'Katter'], DEM: ['dem', 'Democrats'] };
  function openPack(vk) { if (!root.querySelector('.pk-ov')) packOpener = document.activeElement; closePack(true); if (!vk && packsLeft() < 1) return; const c0 = coll(), rarOf = rarOfId, opened = c0.opened || 0;
    if (!vk && EC && EC.isSeriesUnlocked && !EC.isSeriesUnlocked(c0, C.leaders, selectedSeries)) { notice('Card Store', `Complete Series ${selectedSeries - 1} to unlock Series ${selectedSeries}`); return; }
    const vres = vk && EC && EC.applyVaultPack ? EC.applyVaultPack(c0, C.leaders, vk) : null;
    if (vk && (!vres || !vres.ok)) { notice('Vault packs', vres && vres.reason === 'insufficient' ? `Need ${vres.shortfall} more Dust for this pack` : vres && vres.reason === 'locked' ? 'That pack is still sealed' : 'Every legend in that pack is already yours'); return vres; }
    const vst = vk ? EC.vaultPackStatus(c0, C.leaders)[vk] : null;
    const packPool = EC.seriesPool(C.leaders, selectedSeries);
    // three distinct leaders: first pack all-new; after first opened pack, at least 1 duplicate per pack converting to Dust
    const pickFrom = (pool, n) => { const out = [], left = pool.slice(); while (out.length < n && left.length) { const tot = left.reduce((a, id) => a + PACKW[rarOf(id)], 0); let r = Math.random() * tot, k = 0; for (; k < left.length; k++) { r -= PACKW[rarOf(left[k])]; if (r <= 0) break; } out.push(left.splice(Math.min(k, left.length - 1), 1)[0]); } return out; };
    const drawn = vk ? { ids: [vres.id], dupChance: 0 } : EC && EC.drawPackLeaders
      ? EC.drawPackLeaders(packPool, c0.owned, pickFrom, Math.random, 3, opened)
      : (() => { const fresh = packPool.filter(L => !c0.owned[L.id]).map(L => L.id); let ids = pickFrom(fresh, 3); if (ids.length < 3) ids = ids.concat(pickFrom(packPool.map(L => L.id).filter(id => !ids.includes(id)), 3 - ids.length)); return { ids, dupChance: fresh.length ? 0 : 1, guaranteedDup: 0 }; })();
    const ids = drawn.ids;
    const oddsText = drawn.dupChance >= 1
      ? 'Series complete · Dust Pack'
      : opened === 0
        ? 'First pack · all new leaders + Dust'
        : 'Duplicates convert to Card Dust';
    const packDust = vk ? { sealDust: 0, dupDust: 0, totalDust: 0, perCard: [{ id: ids[0], rar: 'V', isDup: false, dust: 0 }] } : EC ? EC.computePackDust(ids, c0.owned, rarOf) : { sealDust: 20, dupDust: 0, totalDust: 20, perCard: ids.map(id => ({ id, rar: rarOf(id), isDup: !!c0.owned[id], dust: 0 })) };
    const isNew = id => !c0.owned[id], RO = 'NABCDEF', best = vk ? 'A' : ids.map(rarOf).sort((a, b) => RO.indexOf(a) - RO.indexOf(b)).find(g => g !== 'N') || 'N';
    const vLogo = vk && VPK[vk][0] ? `<img class="pk-vlogo" src="assets/img/logos/${VPK[vk][0]}.png" alt="">` : vk ? `<b class="pk-vtxt">${esc(vk)}</b>` : '';
    const ov = document.createElement('div'); ov.className = 'pk-ov pk3 r-' + best + (vk ? ' vault v-' + vk : ' s-' + selectedSeries); if (vk) ov.dataset.vk = vk; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', vk ? `Open ${VPK[vk][1]} vault pack` : `Open a Series ${selectedSeries} leader pack`);
    ov.innerHTML = `<div class="pk-stage"><div class="pk-slot"><span class="pk-glow" aria-hidden="true"></span><span class="pk-rays" aria-hidden="true"></span>
      <div class="pk-pack" role="button" tabindex="0" aria-label="Tear open the pack"><span class="pk-light" aria-hidden="true"></span>
        <span class="pk-body"><span class="pk-foil" aria-hidden="true"></span><span class="pk-seam l"></span><span class="pk-seam r"></span><span class="pk-crimp b" aria-hidden="true"></span><span class="pk-perf" aria-hidden="true"></span>
          <span class="pk-brand"><small>Australia</small><b>2028</b><em class="pk-ser">${vk ? 'Vault Edition' : 'Series #' + selectedSeries}</em></span>
          ${vk ? `<span class="pk-emb pk-vemb" aria-hidden="true">${vLogo}</span>` : `<span class="pk-emb" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="e1"/><circle cx="60" cy="60" r="44" class="e2"/><path class="e3" d="${PACK_STAR}"/><rect class="e4" x="43" y="95" width="34" height="17" rx="3"/><text class="e5" x="60" y="103.5" text-anchor="middle" dominant-baseline="central">#${selectedSeries}</text></svg></span>`}
          <span class="pk-title"><b>${vk ? esc(VPK[vk][1]) : 'Leader Pack'}</b><em>${vk ? 'Vault Pack · one legend' : `Series #${selectedSeries} · 3 cards + Dust`}</em></span>
          <span class="pk-odds">${vk ? `${vst.got + 1} of ${vst.total} legends · 1,000 Dust` : `${oddsText}<br>Pack #${opened + 1} · ${packsLeft().toLocaleString()} token${packsLeft() === 1 ? '' : 's'} left`}</span></span>
        <span class="pk-strip" aria-hidden="true"><span class="pk-strip-in"><span class="pk-crimp t"></span><i>Tear here</i></span><span class="pk-peel"><span class="pk-strip-in"><span class="pk-crimp t"></span><i>Tear here</i></span></span><span class="pk-tearline"></span></span></div>
      <div class="pk-row">${ids.map((id, k) => { const item = packDust.perCard[k] || { isDup: !isNew(id), dust: 0 }; return `<div class="pk-card r-${rarOf(id)}" style="--k:${k}" data-k="${k}" role="button" tabindex="0" aria-label="Reveal card ${k + 1} of ${ids.length}">${!item.isDup ? '<span class="pk-new">New!</span>' : `<span class="pk-new dup dup-dust">Duplicate · +${item.dust} Dust</span>`}<div class="pk-flip"><div class="pk-back" aria-hidden="true"><span class="pkb-in"><b>2028</b><small>Australia</small><em class="pkb-ser">${vk ? 'Vault Edition' : 'Series #' + selectedSeries}</em><svg viewBox="22 19 76 76"><path d="${PACK_STAR}"/></svg></span></div><div class="pk-front"></div></div></div>`; }).join('')}</div>
      <span class="pk-sparks" aria-hidden="true">${Array.from({ length: 26 }, (_, k) => `<i style="--a:${Math.round(k * 360 / 26 + Math.random() * 12)}deg;--d:${(110 + Math.random() * 150).toFixed(0)}px;--t:${(Math.random() * .25).toFixed(2)}s"></i>`).join('')}</span></div>
      <p class="pk-msg" role="status">Swipe across the top to tear it open</p>
      <div class="pk-nav" aria-label="Browse pack cards" hidden>
        <button type="button" class="pk-nbtn" data-pkstep="-1" aria-label="Previous card">←</button>
        <div class="pk-dots">${ids.map((_, k) => `<button type="button" class="pk-dot${k === 0 ? ' on' : ''}" data-pkgo="${k}" aria-label="Card ${k + 1} of ${ids.length}">${k + 1}</button>`).join('')}</div>
        <button type="button" class="pk-nbtn" data-pkstep="1" aria-label="Next card">→</button>
        <button type="button" class="pk-revall" data-pkall="1">Reveal all</button>
      </div>
      <button type="button" class="pk-skip" data-a="pkskip">Skip ${ICON('skip')}</button>
      <div class="pk-acts" hidden><button type="button" data-a="pkagain" class="ghost pk-again">${ICON('star')} Open another</button><button type="button" data-a="pkbinder" class="ghost">${ICON('diamond')} Open Binder</button><button type="button" data-a="pkclose" class="ghost">Done</button></div></div>`;
    root.appendChild(ov); document.addEventListener('keydown', packKey); const pack = ov.querySelector('.pk-pack'), strip = ov.querySelector('.pk-strip'), row = ov.querySelector('.pk-row'), nav = ov.querySelector('.pk-nav'); pack.focus({ preventScroll: true });
    ov.addEventListener('click', e => { if (e.target === ov && ov.classList.contains('revealed')) closePack(); });
    ids.forEach((id, k) => { const L = C.leaders.find(x => x.id === id); if (!L) return; const tmp = document.createElement('div'); tmp.innerHTML = buildTCard(L, { forceUnlocked: true }); const card = tmp.firstElementChild; if (!card) return; card.classList.remove('dealt', 'flipped', 'tilting', 'holding', 'chosen', 'locked', 'no-hold'); card.hidden = false; ov.querySelectorAll('.pk-front')[k].appendChild(card); });
    const T = ms => prefs.motion && !ov.classList.contains('instant') ? ms : 0;
    let curCard = 0;
    const pkCards = () => Array.from(ov.querySelectorAll('.pk-card'));
    const syncNav = idx => {
      curCard = Math.max(0, Math.min(ids.length - 1, idx));
      ov.querySelectorAll('.pk-dot').forEach((d, k) => {
        d.classList.toggle('on', k === curCard);
        const pc = pkCards()[k];
        if (pc) d.classList.toggle('rev', pc.classList.contains('shown'));
      });
      const prevB = ov.querySelector('[data-pkstep="-1"]'), nextB = ov.querySelector('[data-pkstep="1"]'), revB = ov.querySelector('[data-pkall]');
      if (prevB) prevB.disabled = curCard <= 0;
      if (nextB) nextB.disabled = curCard >= ids.length - 1;
      if (revB) revB.hidden = ov.querySelectorAll('.pk-card.shown').length >= ids.length;
    };
    const goCard = idx => {
      const targetIdx = Math.max(0, Math.min(ids.length - 1, idx));
      const pc = pkCards()[targetIdx];
      if (!pc || !row) return;
      const left = pc.offsetLeft - (row.clientWidth - pc.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, left), behavior: prefs.motion ? 'smooth' : 'auto' });
      syncNav(targetIdx);
    };
    let scrollRaf = 0;
    if (row) {
      row.addEventListener('scroll', () => {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          const mid = row.scrollLeft + row.clientWidth / 2;
          let bestIdx = curCard, bestDist = Infinity;
          pkCards().forEach((pc, k) => {
            const dist = Math.abs((pc.offsetLeft + pc.offsetWidth / 2) - mid);
            if (dist < bestDist) { bestDist = dist; bestIdx = k; }
          });
          syncNav(bestIdx);
        });
      }, { passive: true });
    }
    if (nav) {
      nav.addEventListener('click', e => {
        const stepB = e.target.closest('[data-pkstep]');
        if (stepB) { e.stopPropagation(); goCard(curCard + (+stepB.dataset.pkstep)); return; }
        const goB = e.target.closest('[data-pkgo]');
        if (goB) { e.stopPropagation(); goCard(+goB.dataset.pkgo); return; }
        if (e.target.closest('[data-pkall]')) {
          e.stopPropagation();
          pkCards().forEach((_, k) => flipOne(k));
        }
      });
    }
    // the pack is used up the moment it is torn, so leaders and Dust are credited even if you close early
    let claimed = false;
    const claim = () => {
      if (claimed) return true;
      const current = coll();
      if (JSON.stringify(current) !== JSON.stringify(c0) || (!vk && packsLeft() < 1)) {
        closePack(); render(); notice('Store', 'Your collection changed. Choose a pack again.');
        return false;
      }
      if (vk) collSave(vres.state);
      else {
        const sBefore = EC && EC.seriesStatus ? EC.seriesStatus(current, C.leaders) : null;
        ids.forEach(id => { if (!current.owned[id]) current.owned[id] = Date.now(); });
        current.dust = (current.dust || 0) + packDust.totalDust;
        current.opened = opened + 1;
        collSave(current);
        if (sBefore) {
          const sAfter = EC.seriesStatus(current, C.leaders);
          [2, 3].forEach(n => {
            if (!sBefore[n].unlocked && sAfter[n].unlocked) setTimeout(() => notice('Card Store', `Series ${n} packs unlocked!`), 900);
          });
        }
      }
      claimed = true;
      return true;
    };
    const flipOne = k => { const pc = ov.querySelectorAll('.pk-card')[k]; if (!pc || pc.classList.contains('shown')) return; pc.classList.add('shown'); pc.removeAttribute('role'); pc.removeAttribute('tabindex'); pc.removeAttribute('aria-label'); sfx(RO.indexOf(rarOf(ids[k])) <= 2 ? 'chime' : 'good');
      buzz(isNew(ids[k]) ? (RO.indexOf(rarOf(ids[k])) <= 2 ? [16, 40, 28] : 14) : 8);
      // a duplicate breaks into Dust that drifts up to your balance
      if (!vk && !isNew(ids[k]) && prefs.motion) setTimeout(() => { const fr = pc.querySelector('.pk-front') || pc, a = fr.getBoundingClientRect(), orr = ov.getBoundingClientRect(), tgt = (document.querySelector('.cmp .ct-dust-chip') || {}).getBoundingClientRect ? document.querySelector('.cmp .ct-dust-chip').getBoundingClientRect() : { left: orr.right - 70, top: orr.top + 20, width: 40, height: 20 };
        const tx = tgt.left + tgt.width / 2 - orr.left, ty = Math.max(16, tgt.top + tgt.height / 2 - orr.top), box = document.createElement('span'); box.className = 'pk-dust'; box.setAttribute('aria-hidden', 'true');
        box.innerHTML = Array.from({ length: 26 }, () => { const sx = a.left - orr.left + Math.random() * a.width, sy = a.top - orr.top + a.height * (0.25 + Math.random() * 0.6); return `<i style="--sx:${sx.toFixed(0)}px;--sy:${sy.toFixed(0)}px;--tx:${(tx - sx).toFixed(0)}px;--ty:${(ty - sy).toFixed(0)}px;--t:${(Math.random() * 0.35).toFixed(2)}s"></i>`; }).join('');
        ov.appendChild(box); pc.classList.add('dusted'); setTimeout(() => box.remove(), 1700); }, 420);
      // a new leader lights up as it turns: a glow on the card and a burst of rays in its rarity colour
      if (!vk && isNew(ids[k])) { pc.classList.add('fresh-pull'); if (prefs.motion) { const RAY = { A: 'rgba(196,155,255,.45)', B: 'rgba(247,217,124,.48)', C: 'rgba(233,237,240,.34)', D: 'rgba(217,154,91,.38)' }; ov.style.setProperty('--ray', RAY[rarOf(ids[k])] || 'rgba(255,255,255,.2)'); ov.style.setProperty('--spk', (RAY[rarOf(ids[k])] || 'rgba(255,255,255,1)').replace(/[\d.]+\)$/, '1)')); ov.classList.remove('burst'); void ov.offsetWidth; ov.classList.add('burst'); clearTimeout(ov._bt); ov._bt = setTimeout(() => { ov.classList.remove('burst'); if (ov.classList.contains('revealed')) { ov.style.removeProperty('--ray'); ov.style.removeProperty('--spk'); } }, 1500); } }
      syncNav(curCard);
      const shown = ov.querySelectorAll('.pk-card.shown').length;
      if (shown === ids.length) done();
      else { const rem = ids.length - shown; ov.querySelector('.pk-msg').textContent = `${shown} of ${ids.length} revealed · tap ${rem === 1 ? 'the last card' : 'each card'} to reveal`; } };
    // the end-of-pack summary (results, Dust, buttons); measure=true fills it in early, before the pack is claimed, only to size the space it needs
    const fillSummary = measure => { const nm = id => (C.leaders.find(L => L.id === id) || {}).name || id, nNew = ids.filter(isNew).length, bal = coll().dust || 0;
      const msg = ov.querySelector('.pk-msg'), acts = ov.querySelector('.pk-acts'), ag = ov.querySelector('.pk-again');
      if (vk) { msg.innerHTML = `<b>Vault Legend unlocked!</b>${ids.map(nm).map(esc).join(' · ')}<span class="pk-dust-sum num"><b>−1,000 Card Dust</b> <em>(balance ${bal.toLocaleString()})</em></span><small>Tap the card to flip it · hold to play</small>`;
        const st2 = EC.vaultPackStatus(coll(), C.leaders)[vk]; if (ag) { if (st2.left && bal >= EC.VAULT_PACK_COST) ag.innerHTML = `${ICON('star')} Open another (${st2.left} left)`; else ag.remove(); }
      } else {
        const dustDetail = packDust.dupDust ? `+${packDust.sealDust} pack seal + ${packDust.dupDust} duplicates` : `+${packDust.sealDust} pack seal bonus`;
        const breakRows = (packDust.perCard || []).map(item => `<li class="${item.isDup ? 'dup' : 'new'}"><span>${esc(nm(item.id))}</span><em class="num">${item.isDup ? `Duplicate · +${item.dust} Dust` : 'New leader'}</em></li>`).join('');
        msg.innerHTML = `<b>${nNew === 3 ? 'Three new leaders!' : nNew ? nNew + ' new leader' + (nNew === 1 ? '' : 's') : 'Dust Pack Converted'}</b><ul class="pk-break">${breakRows}<li class="seal"><span>Pack seal bonus</span><em class="num">+${packDust.sealDust} Dust</em></li></ul><span class="pk-dust-sum num"><b>+${packDust.totalDust} Card Dust</b> <em>(${dustDetail} · balance ${(bal + (measure && !claimed ? packDust.totalDust : 0)).toLocaleString()})</em></span><small>Tap a card to flip it · hold to play · upgrade foils in the Binder</small>`;
        const left = Math.max(0, packsLeft() - (measure && !claimed ? 1 : 0));
        if (ag) { if (left) ag.innerHTML = `${ICON('star')} Open another (${left} left)`; else ag.remove(); }
        if (left >= 2 && acts && !acts.querySelector('[data-a="pkbulk"]')) {
          const bulk = document.createElement('button');
          bulk.type = 'button'; bulk.className = 'ghost'; bulk.dataset.a = 'pkbulk';
          bulk.textContent = `Quick open remaining (${left})`;
          acts.insertBefore(bulk, acts.lastElementChild);
        }
      }
      if (acts) acts.hidden = false; };
    // keep room for the summary under the cards from the start, so when it appears it fills the space below them and nothing moves
    (() => { const stg = ov.querySelector('.pk-stage'), msg = ov.querySelector('.pk-msg'), acts = ov.querySelector('.pk-acts'); if (!stg || !msg || !acts) return;
      const m0 = msg.innerHTML, a0 = acts.innerHTML, h0 = acts.hidden;
      try { fillSummary(true); stg.style.minHeight = stg.offsetHeight + 'px'; stg.style.alignContent = 'start'; } catch (e) {}
      // too tall for the screen: start at the top (centring would push the top of the pack off screen) and scroll down to the summary
      { const cs = getComputedStyle(ov); if (stg.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) > ov.clientHeight) { ov.style.alignItems = 'start'; ov.style.alignContent = 'start'; } }
      msg.innerHTML = m0; acts.innerHTML = a0; acts.hidden = h0; })();
    const done = () => { if (ov.classList.contains('revealed')) return; ov.classList.add('revealed'); setTimeout(collMilestones, 1200); try { if (navigator.vibrate) navigator.vibrate(best === 'A' ? [20, 40, 20, 40, 60] : 20); } catch (e) {}
      // pin the cards where they are in case the summary turns out taller than the space kept for it
      const stg = ov.querySelector('.pk-stage'); if (stg) { const top0 = stg.offsetTop; ov.style.alignItems = 'start'; ov.style.alignContent = 'start'; ov.style.paddingTop = top0 + 'px'; }
      fillSummary(false); const sk = ov.querySelector('.pk-skip'); if (sk) sk.remove(); syncNav(curCard); };
    // bits of foil fly off the strip as it tears
    const shreds = () => { if (!prefs.motion) return; const sr = strip.getBoundingClientRect(), orr = ov.getBoundingClientRect(), box = document.createElement('span'); box.className = 'pk-shreds'; box.setAttribute('aria-hidden', 'true');
      box.style.left = (sr.left - orr.left) + 'px'; box.style.top = (sr.top - orr.top + sr.height / 2) + 'px'; box.style.width = sr.width + 'px';
      box.innerHTML = Array.from({ length: 34 }, (_, k) => `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--dx:${((Math.random() - 0.5) * 260).toFixed(0)}px;--dy:${(-60 - Math.random() * 190).toFixed(0)}px;--r:${((Math.random() - 0.5) * 900).toFixed(0)}deg;--t:${(Math.random() * 0.18).toFixed(2)}s;--w:${(4 + Math.random() * 9).toFixed(1)}px;--h:${(3 + Math.random() * 6).toFixed(1)}px;--c:${['#f7d97c', '#fff1bd', '#c9962e', '#e9edf0', '#ffffff', '#b98cff'][k % 6]}"></i>`).join('');
      ov.appendChild(box); setTimeout(() => box.remove(), 1500); };
    // torn: the strip flies off the way you pulled it, the pack drops away at once and the cards rise out of it
    const open = (dir = 1) => { if (ov.classList.contains('torn')) return; strip.style.setProperty('--fly', dir < 0 ? -1 : 1); strip.classList.remove('tearing', 'springing'); if (!claim()) return; ov.classList.add('torn'); sfx('page'); shreds(); buzz([10, 30, 22]); ov.querySelector('.pk-msg').textContent = 'Pulling your cards…';
      const sk = ov.querySelector('.pk-skip'); if (sk) sk.remove();
      setTimeout(() => { ov.classList.add('out', 'up'); if (nav) nav.hidden = false; syncNav(0); ov.querySelector('.pk-msg').textContent = 'Tap each card to reveal it'; setTimeout(() => { if (pack.isConnected) pack.classList.add('gone'); }, T(440)); }, T(170)); };
    ov._skip = () => { if (!ov.classList.contains('torn')) { if (!claim()) return; ov.classList.add('torn'); } pack.classList.add('gone'); ov.classList.add('instant', 'out', 'up'); if (nav) nav.hidden = false; syncNav(0); const sk = ov.querySelector('.pk-skip'); if (sk) sk.remove(); ov.querySelector('.pk-msg').textContent = 'Tap each card to reveal it'; };
    ov.querySelectorAll('.pk-card').forEach(pc => {
      let sx = 0, sy = 0, moved = false;
      pc.addEventListener('pointerdown', e => {
        sx = e.clientX; sy = e.clientY; moved = false;
        if (ov.classList.contains('up') && !pc.classList.contains('shown')) e.stopPropagation();
      }, true);
      pc.addEventListener('pointermove', e => {
        if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12) moved = true;
      }, { passive: true, capture: true });
      pc.addEventListener('click', e => {
        if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
        if (ov.classList.contains('up') && !pc.classList.contains('shown')) { e.stopPropagation(); flipOne(+pc.dataset.k); }
      }, true);
      pc.addEventListener('keydown', e => { if (ov.classList.contains('up') && !pc.classList.contains('shown') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); flipOne(+pc.dataset.k); } });
    });
    // the tear: the strip peels up behind your finger, in whichever direction you pull; let go early and it springs back
    let drag = null, raf = 0; const w = () => pack.getBoundingClientRect().width;
    const paint = () => { raf = 0; if (!drag) return; strip.style.setProperty('--tear', drag.f.toFixed(3)); ov.style.setProperty('--tv', drag.f.toFixed(3)); };
    pack.addEventListener('pointerdown', e => { if (ov.classList.contains('torn')) return; drag = { x: e.clientX, f: 0, dir: 0, t: performance.now(), vx: 0, lx: e.clientX, lt: performance.now(), tick: 0 }; strip.classList.remove('springing'); try { pack.setPointerCapture(e.pointerId); } catch (x) {} });
    pack.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, now = performance.now();
      if (!drag.dir && Math.abs(dx) > 5) { drag.dir = dx > 0 ? 1 : -1; strip.classList.toggle('dir-l', drag.dir < 0); strip.classList.add('tearing'); }
      if (!drag.dir) return;
      drag.vx = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
      drag.f = Math.max(0, Math.min(1, dx * drag.dir / (w() * 0.78)));
      const tk = Math.floor(drag.f * 4); if (tk > drag.tick) { drag.tick = tk; buzz(4); }
      if (!raf) raf = requestAnimationFrame(paint);
      if (drag.f >= 0.64) { const d = drag.dir; drag = null; strip.style.setProperty('--tear', 1); open(d); } });
    const release = () => { if (!drag) return; const { f, dir, vx } = drag; drag = null;
      if (!dir || f < 0.04) { open(1); return; }
      if (f > 0.3 && vx * dir > 0.6) { strip.style.setProperty('--tear', 1); open(dir); return; }
      strip.classList.add('springing'); strip.style.setProperty('--tear', 0); ov.style.setProperty('--tv', 0); setTimeout(() => { if (!drag) strip.classList.remove('tearing', 'springing', 'dir-l'); }, 380); };
    pack.addEventListener('pointerup', release); pack.addEventListener('pointercancel', release);
    pack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    pack.addEventListener('pointermove', e => { if (drag || !prefs.motion) return; const r2 = pack.getBoundingClientRect(); pack.style.setProperty('--px', ((e.clientX - r2.left) / r2.width * 100).toFixed(1) + '%'); pack.style.setProperty('--ry', (((e.clientX - r2.left) / r2.width - 0.5) * 16).toFixed(1) + 'deg'); pack.style.setProperty('--rx', ((0.5 - (e.clientY - r2.top) / r2.height) * 10).toFixed(1) + 'deg'); });
    pack.addEventListener('pointerleave', () => { pack.style.removeProperty('--ry'); pack.style.removeProperty('--rx'); }); }
  function confirmOpenAllPacks() {
    if (!root.querySelector('.pk-ov')) packOpener = document.activeElement;
    closePack(true);
    const max = packsLeft();
    if (max < 1) return;
    if (EC && EC.isSeriesUnlocked && !EC.isSeriesUnlocked(coll(), C.leaders, selectedSeries)) {
      notice('Card Store', `Complete Series ${selectedSeries - 1} to unlock Series ${selectedSeries}`);
      return;
    }
    const def = max > 10 ? 10 : max;
    const presetNums = [1, 5, 10, 25, 50].filter(n => n < max);
    const presets = presetNums.map(n => ({ n, lbl: String(n) })).concat([{ n: max, lbl: `All (${max.toLocaleString()})` }]);
    const ov = document.createElement('div');
    ov.className = 'pk-ov pk-bulk-ov torn revealed';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Bulk open leader packs');
    ov.innerHTML = `<div class="pk-bulk-modal pk-confirm-modal">
      <div class="pkb-hd"><div><span class="kick">Bulk open · Series ${selectedSeries}</span><h3>Choose How Many Packs to Open</h3></div><button type="button" class="bd-x" data-a="pkclose" aria-label="Cancel">&times;</button></div>
      <div class="pkb-qty">
        <div class="pkb-presets" role="group" aria-label="Pack quantity presets">${presets.map(p => `<button type="button" class="pkb-preset${p.n === def ? ' on' : ''}" data-pkqty="${p.n}" aria-pressed="${p.n === def}">${p.lbl}</button>`).join('')}</div>
        <div class="pkb-slider-row">
          <input type="range" id="pkbulkqty" min="1" max="${max}" value="${def}" aria-label="Number of Series ${selectedSeries} packs to open">
          <output id="pkbulkout" class="num" for="pkbulkqty"><b>${def.toLocaleString()}</b> pack${def === 1 ? '' : 's'} · ${(def * 3).toLocaleString()} cards</output>
        </div>
      </div>
      <p class="pkb-ask">You have <b class="num">${max.toLocaleString()}</b> pack token${max === 1 ? '' : 's'} available. Opening <b id="pkbulkaskn" class="num">${def.toLocaleString()}</b> Series ${selectedSeries} pack${def === 1 ? '' : 's'} unlocks every new leader immediately and converts duplicates into Card Dust.</p>
      <div class="pkb-acts"><button type="button" class="ghost" data-a="pkclose">Cancel</button><button type="button" id="pkbulkgo" data-a="pkbulkgo">Open ${def.toLocaleString()} pack${def === 1 ? '' : 's'}</button></div>
    </div>`;
    const slider = ov.querySelector('#pkbulkqty');
    const out = ov.querySelector('#pkbulkout');
    const askN = ov.querySelector('#pkbulkaskn');
    const goBtn = ov.querySelector('#pkbulkgo');
    const syncQty = val => {
      const n = Math.max(1, Math.min(max, Math.round(Number(val) || 1)));
      if (slider) slider.value = String(n);
      if (out) out.innerHTML = `<b>${n.toLocaleString()}</b> pack${n === 1 ? '' : 's'} · ${(n * 3).toLocaleString()} cards`;
      if (askN) askN.textContent = n.toLocaleString();
      if (goBtn) goBtn.textContent = `Open ${n.toLocaleString()} pack${n === 1 ? '' : 's'}`;
      ov.querySelectorAll('.pkb-preset').forEach(btn => {
        const on = Number(btn.dataset.pkqty) === n;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on);
      });
    };
    if (slider) slider.addEventListener('input', () => syncQty(slider.value));
    ov.addEventListener('click', e => {
      if (e.target === ov) { closePack(); return; }
      const preset = e.target.closest('.pkb-preset');
      if (preset) syncQty(preset.dataset.pkqty);
    });
    root.appendChild(ov);
    document.addEventListener('keydown', packKey);
    const firstCtrl = ov.querySelector('#pkbulkqty, .bd-x'); if (firstCtrl) firstCtrl.focus({ preventScroll: true });
  }
  function openAllPacks(qty) {
    if (!root.querySelector('.pk-ov')) packOpener = document.activeElement;
    closePack(true);
    const avail = packsLeft();
    if (avail < 1) return;
    const count = Math.max(1, Math.min(avail, Math.round(Number(qty) || avail)));
    const c = coll();
    if (EC && EC.isSeriesUnlocked && !EC.isSeriesUnlocked(c, C.leaders, selectedSeries)) {
      notice('Card Store', `Complete Series ${selectedSeries - 1} to unlock Series ${selectedSeries}`);
      return;
    }
    const sBefore = EC && EC.seriesStatus ? EC.seriesStatus(c, C.leaders) : null;
    const rarOf = rarOfId;
    const packPool = EC.seriesPool(C.leaders, selectedSeries);
    const pickFrom = (pool, n) => { const out = [], left = pool.slice(); while (out.length < n && left.length) { const tot = left.reduce((a, id) => a + PACKW[rarOf(id)], 0); let r = Math.random() * tot, k = 0; for (; k < left.length; k++) { r -= PACKW[rarOf(left[k])]; if (r <= 0) break; } out.push(left.splice(Math.min(k, left.length - 1), 1)[0]); } return out; };
    const newIds = [], dupByRar = {}, RN = { A: 'Holo Rare', B: 'Gold', C: 'Silver', D: 'Bronze', E: 'Common', F: 'Common', N: 'Common' };
    let sealTotal = 0, dupDustTotal = 0, dupCount = 0;
    const now = Date.now();
    for (let p = 0; p < count; p++) {
      const opened = c.opened || 0;
      const drawn = EC && EC.drawPackLeaders
        ? EC.drawPackLeaders(packPool, c.owned, pickFrom, Math.random, 3, opened)
        : (() => { const fresh = packPool.filter(L => !c.owned[L.id]).map(L => L.id); let ids = pickFrom(fresh, 3); if (ids.length < 3) ids = ids.concat(pickFrom(packPool.map(L => L.id).filter(id => !ids.includes(id)), 3 - ids.length)); return { ids }; })();
      const pd = EC ? EC.computePackDust(drawn.ids, c.owned, rarOf) : { sealDust: 20, dupDust: 0, totalDust: 20, perCard: drawn.ids.map(id => ({ id, rar: rarOf(id), isDup: !!c.owned[id], dust: 0 })) };
      sealTotal += pd.sealDust || 0;
      dupDustTotal += pd.dupDust || 0;
      (pd.perCard || []).forEach(item => {
        if (item.isDup) {
          dupCount++;
          const rk = RN[item.rar] || 'Common';
          if (!dupByRar[rk]) dupByRar[rk] = { n: 0, dust: 0 };
          dupByRar[rk].n++;
          dupByRar[rk].dust += item.dust || 0;
        } else {
          c.owned[item.id] = now + p;
          newIds.push(item.id);
        }
      });
      c.dust = (c.dust || 0) + (pd.totalDust || 0);
      c.opened = opened + 1;
    }
    collSave(c);
    if (sBefore) {
      const sAfter = EC.seriesStatus(c, C.leaders);
      [2, 3].forEach(n => {
        if (!sBefore[n].unlocked && sAfter[n].unlocked) setTimeout(() => notice('Card Store', `Series ${n} packs unlocked!`), 500);
      });
    }
    sfx('chime');
    buzz([16, 40, 24]);
    setTimeout(collMilestones, 700);
    const totalDust = sealTotal + dupDustTotal, bal = c.dust || 0, rem = packsLeft();
    const newLeaders = newIds.map(leaderById).filter(Boolean);
    const rarOrder = ['Holo Rare', 'Gold', 'Silver', 'Bronze', 'Common'];
    const dupRows = rarOrder.filter(k => dupByRar[k]).map(k => `<li><span>${esc(k)} duplicates <small class="num">×${dupByRar[k].n}</small></span><b class="num">+${dupByRar[k].dust.toLocaleString()} Dust</b></li>`).join('');
    const ov = document.createElement('div');
    ov.className = 'pk-ov pk-bulk-ov torn revealed';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Bulk pack opening summary');
    ov.innerHTML = `<div class="pk-bulk-modal">
      <div class="pkb-hd"><div><span class="kick">Bulk pack summary · Series ${selectedSeries}</span><h3>Opened ${count.toLocaleString()} Leader Pack${count === 1 ? '' : 's'}</h3></div><button type="button" class="bd-x" data-a="pkclose" aria-label="Close summary">&times;</button></div>
      <div class="pkb-kpis num">
        <span><b>${newLeaders.length}</b><small>New leaders</small></span>
        <span><b>${dupCount}</b><small>Duplicates</small></span>
        <span class="dust"><b>+${totalDust.toLocaleString()}</b><small>Card Dust</small></span>
        <span><b>${bal.toLocaleString()}</b><small>New balance</small></span>
      </div>
      <div class="pkb-sec"><span class="kick">Card Dust breakdown</span><ul class="pkb-list">
        <li><span>Pack seal bonuses <small class="num">×${count.toLocaleString()}</small></span><b class="num">+${sealTotal.toLocaleString()} Dust</b></li>
        ${dupRows || '<li><span>Duplicates</span><b class="num">None</b></li>'}
      </ul></div>
      <div class="pkb-sec"><span class="kick">${newLeaders.length ? `Newly unlocked leaders (${newLeaders.length})` : 'All pack-pool leaders already collected'}</span>
        ${newLeaders.length ? `<div class="pkb-newgrid">${newLeaders.map(L => `<div class="pkb-chip" style="--pc:${cardPC(L)}"><i class="pkb-sw" aria-hidden="true"></i><span class="pkb-nm"><b>${esc(L.name)}</b><small>${esc(L.sb === 'Nationals' ? 'Nationals' : PN(L.party))} · ${esc(RN[rarOf(L.id)] || 'Common')}</small></span><button type="button" class="fs-play" data-lead="${L.id}">Play</button></div>`).join('')}</div>` : '<p class="cmp-note">Every pulled card converted straight into Card Dust for Vault packs and foil finishes.</p>'}
      </div>
      <div class="pkb-acts"><button type="button" class="ghost" data-a="pkbinder">${ICON('diamond')} Open Binder</button>${rem > 0 ? `<button type="button" class="ghost" data-a="pkbulkmore">Open more (${rem.toLocaleString()} left)</button>` : ''}<button type="button" data-a="pkclose">Done</button></div>
    </div>`;
    ov.addEventListener('click', e => { if (e.target === ov) closePack(); });
    root.appendChild(ov);
    document.addEventListener('keydown', packKey);
    const xBtn = ov.querySelector('.bd-x'); if (xBtn) xBtn.focus({ preventScroll: true });
  }
  // ---- trading cards: tap a card to flip it; it tilts toward the pointer and the foil catches the light
  function flipCard(c) {
    if (c.classList.contains('vslot')) mountSlot(c);
    if (c._ft) { clearTimeout(c._ft); c._ft = 0; }
    const toBack = !c.classList.contains('flipped');
    const flipWrap = c.querySelector('.tc-flip');
    if (toBack && flipWrap && !flipWrap.querySelector('.tc-back')) {
      const L = leaderById(c.dataset.lead);
      if (L) {
        const hideCmp = !!(c.dataset.nocmp || c.closest('.bd-sheet') || c.closest('.cmp-cmp'));
        flipWrap.insertAdjacentHTML('beforeend', buildTCardBack(L, { inModal: c.classList.contains('no-hold'), hideCompareBtn: hideCmp }));
        const bk = flipWrap.querySelector('.tc-back');
        if (bk && window.SiteBar) SiteBar.infoize(bk);
      }
    }
    if (prefs.motion) {
      c.classList.add('flipping');
      void c.offsetWidth;
    }
    c.classList.toggle('flipped', toBack);
    buzz(8);
    if (prefs.sound) sfx('page');
    if (prefs.motion) {
      c.querySelectorAll('.tc-shine').forEach(x => x.remove());
      const face = c.querySelector(toBack ? '.tc-back' : '.tc-front') || c;
      const sh = document.createElement('i'); sh.className = 'tc-shine'; sh.setAttribute('aria-hidden', 'true');
      face.appendChild(sh); sh.classList.remove('go'); void sh.offsetWidth; sh.classList.add('go');
    }
    const clean = () => {
      c._ft = 0;
      c.classList.remove('flipping');
      if (!c.classList.contains('flipped')) {
        const bk = c.querySelector('.tc-back');
        if (bk) bk.remove();
      }
    };
    if (prefs.motion) c._ft = setTimeout(clean, 520);
    else clean();
  }
  // tap a card to flip it; hold it for a second and a half to play as that leader (Enter or Space work the same way)
  const HOLD = 1500; let hold = null;
  function holdStart(c, x, y) { holdEnd(); if (c.classList.contains('vslot')) mountSlot(c); if (c.classList.contains('no-hold')) { hold = { c, t0: Date.now(), x, y, timer: null }; return; } if (c.classList.contains('locked')) { hold = { c, t0: Date.now(), x, y, timer: setTimeout(() => { if (!hold || hold.c !== c) return; hold = null; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); const L = leaderById(c.dataset.lead); const nm = (L && L.name) || 'this leader'; notice('Collection', `Find ${nm} in ${L && L.craftOnly ? 'Vault' : 'series'} packs in the Store`); }, 500) }; return; } hold = { c, t0: Date.now(), x, y, timer: setTimeout(() => { const h = hold; hold = null; if (!h) return; c.classList.remove('holding'); c.classList.add('chosen'); sfx('chime'); try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {} setTimeout(() => start(c.dataset.lead), prefs.motion ? 420 : 0); }, HOLD) };
    setTimeout(() => { if (hold && hold.c === c) c.classList.add('holding'); }, 160); }
  function holdEnd(tap) { if (!hold) return false; const h = hold; hold = null; if (h.timer) clearTimeout(h.timer); h.c.classList.remove('holding'); const quick = Date.now() - h.t0 < 300; if (tap && quick) flipCard(h.c); return quick; }
  root.addEventListener('pointerdown', e => { const c = e.target.closest('.tcard'); if (!c || e.button > 0 || e.target.closest('button, a, [data-info], .info-b')) return; holdStart(c, e.clientX, e.clientY); });
  root.addEventListener('pointerup', e => { if (hold) holdEnd(true); });
  root.addEventListener('pointercancel', () => holdEnd());
  root.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) holdEnd(); });
  root.addEventListener('contextmenu', e => { if (e.target.closest('.tcard, .pk-card, .pk-pack, .bd-slot, .bdv-card')) e.preventDefault(); });
  // images inside cards are never dragged or selected when a card is held
  root.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.tcard, .pk-card, .bd-slot, .bdv-card')) e.preventDefault(); });
  document.addEventListener('selectstart', e => { const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement; if (t && t.closest && t.closest('.tcard, .pk-card, .pk-pack')) e.preventDefault(); });
  root.addEventListener('keydown', e => { const c = e.target.classList && e.target.classList.contains('tcard') ? e.target : null; if (!c || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); if (!e.repeat && !hold) holdStart(c); });
  root.addEventListener('keyup', e => { if (e.target.classList && e.target.classList.contains('tcard') && (e.key === 'Enter' || e.key === ' ')) holdEnd(true); });
  let tiltEl = null, tiltRaf = 0, tiltEv = null;
  const tiltReset = c => { const t = c && c.querySelector('.tc-3d'); if (t) { t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); t.style.removeProperty('--mx'); t.style.removeProperty('--my'); c.classList.remove('tilting'); } };
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !prefs.motion) return; let c = e.target.closest('.tcard:not(.vslot)'); if (!c && tiltEl && inBox(tiltEl, e)) c = tiltEl; if (c !== tiltEl) { tiltReset(tiltEl); tiltEl = c; } if (!c) return; tiltEv = e;
    if (!tiltRaf) tiltRaf = requestAnimationFrame(() => { tiltRaf = 0; if (!tiltEl || !tiltEv) return; const t = tiltEl.querySelector('.tc-3d'); if (!t) return; const o = tiltEl.getBoundingClientRect(), x = Math.max(0, Math.min(1, (tiltEv.clientX - o.left) / o.width)), y = Math.max(0, Math.min(1, (tiltEv.clientY - o.top - t.offsetTop) / t.offsetHeight));
      tiltEl.classList.add('tilting'); t.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg'); t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%'); }); });
  root.addEventListener('pointerleave', e => { if (e.target === root) { tiltReset(tiltEl); tiltEl = null; } });
  // only let go of a card once the pointer is really outside its resting outline (a tilted corner can briefly slip out from under it)
  const inBox = (c, e) => { const o = c.getBoundingClientRect(); return e.clientX >= o.left - 2 && e.clientX <= o.right + 2 && e.clientY >= o.top - 2 && e.clientY <= o.bottom + 2; };
  root.addEventListener('pointerout', e => { if (tiltEl && !tiltEl.contains(e.relatedTarget) && !inBox(tiltEl, e)) { tiltReset(tiltEl); tiltEl = null; } });
  // cards are dealt in, a few at a time, whenever the shown set changes
  function deal(scope) {
    if (!prefs.motion) return;
    const host = scope || inn;
    const list = [];
    host.querySelectorAll('.tcard:not(.vslot)').forEach(c => {
      c.classList.remove('dealt');
      if (c.offsetParent !== null && list.length < 10) list.push(c);
    });
    if (!list.length) return;
    void host.offsetWidth;
    list.forEach((c, i) => { c.style.setProperty('--di', i); c.classList.add('dealt'); });
  }
  const collApi = {
    rerender: keepY => { const y = root.scrollTop; render(); if (keepY) root.scrollTop = y; },
    setView: v => { view = v; render(); root.scrollTop = 0; focusTitle(); }
  };
  root.addEventListener('input', e => { if (e.target.id === 'ldrq') { ldrQ = e.target.value; applyLF(); return; } if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.handleInput(e.target, inn, collCtx())) return; });
  root.addEventListener('change', e => { if (e.target.matches('[data-seat-pin]')) {
      const seat = (st.spot || []).find(x => x.i === Number(e.target.value));
      if (seat) { st.pinnedSeat = seat.i; E.save(st); const box = e.target.closest('.seat-dispatch'); if (view === 'game') updateDeskRegion('seat', seatDispatch()); else box.outerHTML = seatDispatch(); inn.querySelector('[data-seat-pin]')?.focus({ preventScroll: true }); }
      return;
    } if (e.target.id === 'achl') { achL = e.target.value; render(); const f = $('achl'); if (f) f.focus(); return; } if (e.target.id === 'cmpscen') { prefs.scen = e.target.value; savePrefs(); render(); const f = $('cmpscen'); if (f) f.focus(); return; } if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.handleChange(e.target, collCtx(), collApi)) return; });
  root.addEventListener('click', e => {
    if (e.target && e.target.dataset && e.target.dataset.bdclose === 'bg' && window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.state.bOpen) { window.CAMPAIGN_COLL.state.bOpen = null; collApi.rerender(true); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.handleClick(b, collCtx(), collApi)) return;
    if (b.hasAttribute('data-flip')) { const c = b.closest('.tcard'); if (c) flipCard(c); return; }
    if (b.dataset.lead) { if (window.CAMPAIGN_COLL) window.CAMPAIGN_COLL.state.bOpen = null; const c = b.closest('.tcard'); if (c && prefs.motion) { c.classList.add('chosen'); sfx(); setTimeout(() => start(b.dataset.lead), 380); return; } return start(b.dataset.lead); }
    if (b.dataset.mood) { moodOpen = moodOpen === b.dataset.mood ? null : b.dataset.mood; const rib = b.closest('.mood-rib'); if (rib) { rib.querySelectorAll('.mtok').forEach(x => { const on = x.dataset.mood === moodOpen; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); }); const pop = rib.querySelector('.mr-pop'); pop.hidden = !moodOpen; pop.innerHTML = moodOpen ? moodCard(moodOpen) : ''; } return; }
    if (b.dataset.opt != null) { const k = +b.dataset.opt; if (!prefs.motion) return after(E.choose(st, k)); if (inn.querySelector('.cmp-opts.picking')) return; clearDoor();
      const box = b.closest('.cmp-opts'); if (box) box.classList.add('picking'); b.classList.add('picked'); sfx(); setTimeout(() => { if (st) after(E.choose(st, k)); }, 260); return; }
    if (b.dataset.dec) { const r = E.enact(st, b.dataset.dec); if (r) { decOpen = false; after(r); } return; }
    if (b.dataset.dcat) { setDecCat(b.dataset.dcat); return; }
    if (b.dataset.achv) { const id = b.dataset.achv; achOpen = achOpen === id ? null : id; const y = root.scrollTop; render(); root.scrollTop = y; const d = inn.querySelector('.ach-detail'); if (d) d.scrollIntoView({ block: 'nearest', behavior: prefs.motion ? 'smooth' : 'auto' }); const tile = inn.querySelector(`.medal-tile[data-achv="${id}"]`); if (tile) tile.focus({ preventScroll: true }); return; }
    if (b.dataset.lb) { lbTab = b.dataset.lb; render(); return; }
    if (b.classList.contains('rt-tab')) {
      prefs.rtab = b.dataset.rt;
      savePrefs();
      deskAside.dataset.rt = prefs.rtab;
      deskAside.querySelectorAll('.rt-tab').forEach(tab => {
        tab.classList.toggle('on', tab === b);
        tab.setAttribute('aria-selected', tab === b);
      });
      showDeskTab();
      if (window.SiteBar) SiteBar.infoize(deskAside);
      if (prefs.rtab === 'map') paintMap();
      return;
    }
    if (b.dataset.lp) { prefs.party = b.dataset.lp; savePrefs(); inn.querySelectorAll('[data-lp]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); applyLF(); deal(); return; }
    if (b.dataset.lf) { const FP = { left: 'ALP', right: 'ALP', mod: 'LNP', natright: 'LNP', centre: 'LNP', nationals: 'LNP', vault: 'all' }; if (FP[b.dataset.lf] && ((FP[b.dataset.lf] === 'all' && prefs.party !== 'all') || (C.PARTIES[prefs.party] && prefs.party !== FP[b.dataset.lf]))) { prefs.party = FP[b.dataset.lf]; savePrefs(); inn.querySelectorAll('[data-lp]').forEach(x => { const on = x.dataset.lp === prefs.party; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); }); }
      ldrF = b.dataset.lf; inn.querySelectorAll('[data-lf]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); applyLF(); return; }
    if (b.dataset.af) { achF = b.dataset.af; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('af', achF); return; }
    if (b.dataset.mode) { prefs.mode = b.dataset.mode; savePrefs(); render(); keepFocus('mode', b.dataset.mode); return; }
    if (b.dataset.diff) { prefs.diff = b.dataset.diff; savePrefs(); render(); keepFocus('diff', b.dataset.diff); return; }
    if (b.dataset.scen) { prefs.scen = b.dataset.scen; savePrefs(); render(); const f = inn.querySelector(`[data-scen="${b.dataset.scen}"]`); if (f) f.focus(); return; }
    if (b.dataset.su) { suClick(b); return; }
    if (b.dataset.tour) { const k = b.dataset.tour; tourSel = tourSel.includes(k) ? tourSel.filter(x => x !== k) : tourSel.concat(k).slice(-2); tourUpdate(); return; }
    if (b.dataset.off) { const [k, v] = b.dataset.off.split(':'); negOff[k] = +v; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('off', b.dataset.off); return; }
    if (b.dataset.close != null) { closeK = +b.dataset.close; const y = root.scrollTop; render(); root.scrollTop = y; const wasArw = b.classList.contains('cs-arw'), lab = b.getAttribute('aria-label'); const f = wasArw ? inn.querySelector(`.cs-arw[aria-label="${lab}"]`) : inn.querySelector(`.cs-tab[data-close="${closeK}"]`); if (f) f.focus(); return; }
    if (b.dataset.back) { negBack = b.dataset.back; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('back', negBack); return; }
    if (b.dataset.ask) { negAsk = +b.dataset.ask; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('ask', b.dataset.ask); return; }
    if (b.dataset.pace) { tourHard = b.dataset.pace === '1'; inn.querySelectorAll('[data-pace]').forEach(x => { const on = x.dataset.pace === (tourHard ? '1' : '0'); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); return; }
    if (b.dataset.fav) { toggleFav(b.dataset.fav); return; }
    if (b.dataset.pin) { togglePin(b.dataset.pin); return; }
    if (b.dataset.cheat) { const ta = $('pfcode'), m = $('pfmsg'); if (ta) { ta.value = b.dataset.cheat; ta.focus(); } if (m) m.textContent = `Entered ${b.dataset.cheat}: press “Load profile” to apply it.`; return; }
    const a = b.dataset.a;
    if (a === 'cmpgo') { if (cmpPins.length === 2 && window.CAMPAIGN_COLL && window.CAMPAIGN_COLL.openComparePair) { window.CAMPAIGN_COLL.openComparePair(cmpPins[0], cmpPins[1], collApi); } return; }
    if (a === 'cmpclr') { cmpPins = []; syncQuickUI(); return; }
    if (a === 'randlead') { const own = visLeaders().filter(L => owns(L.id)); const L = own[Math.floor(Math.random() * own.length)]; if (L) start(L.id); return; }
    if (a === 'pack') { storeReturn = view; view = 'store'; render(); root.scrollTop = 0; focusTitle(); return; }
    if (a === 'storeback') { view = storeReturn; render(); focusTitle(); return; }
    if (b.dataset.series || b.dataset.bulkSeries) {
      selectedSeries = Number(b.dataset.series || b.dataset.bulkSeries);
      if (![1, 2, 3].includes(selectedSeries) || !packsLeft()) return;
      if (EC && EC.isSeriesUnlocked && !EC.isSeriesUnlocked(coll(), C.leaders, selectedSeries)) {
        notice('Card Store', `Complete Series ${selectedSeries - 1} to unlock Series ${selectedSeries}`);
        return;
      }
      if (b.dataset.bulkSeries) confirmOpenAllPacks(); else openPack();
      return;
    }
    if (a === 'packall' || a === 'pkbulk') { if (packsLeft() > 0) confirmOpenAllPacks(); return; }
    if (a === 'pkbulkgo') { const qtyEl = $('pkbulkqty'); const qty = qtyEl ? Number(qtyEl.value) : packsLeft(); if (packsLeft() > 0) openAllPacks(qty); return; }
    if (a === 'pkbulkmore') { if (packsLeft() > 0) confirmOpenAllPacks(); else closePack(); return; }
    if (a === 'pkagain') { const ov0 = root.querySelector('.pk-ov'), vk = ov0 && ov0.dataset.vk; closePack(); if (vk) openPack(vk); else if (packsLeft() > 0) openPack(); else render(); return; }
    if (a === 'pkbinder') { closePack(); cheatsOpen = false; if (window.CAMPAIGN_COLL) window.CAMPAIGN_COLL.state.bOpen = null; view = 'binder'; render(); root.scrollTop = 0; focusTitle(); return; }
    if (a === 'pkclose') { closePack(); return; }
    if (a === 'pkskip') { const ov = root.querySelector('.pk-ov'); if (ov && ov._skip) ov._skip(); return; }
    if (a === 'compact') { prefs.compact = !prefs.compact; savePrefs(); const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('a', 'compact'); return; }
    if (a === 'close') hide();
    else if (a === 'sound') { prefs.sound = prefs.sound ? 0 : 1; savePrefs(); render(); if (prefs.sound) sfx(); refocus('sound'); }
    else if (a === 'motion') { prefs.motion = prefs.motion ? 0 : 1; savePrefs(); render(); refocus('motion'); }
    else if (a === 'sandbox') toSandbox();
    else if (a === 'binder') { cheatsOpen = false; if (window.CAMPAIGN_COLL) window.CAMPAIGN_COLL.state.bOpen = null; view = 'binder'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'decs') { setDecs(!decOpen); }
    else if (a === 'ticket' || a === 'tkall' || a === 'tkmine') { if (a === 'ticket') tkOpen = !tkOpen; else tkAll = a === 'tkall'; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('a', a); }
    else if (a === 'rsh') { rshRole = rshRole === b.dataset.r ? null : b.dataset.r; const y = root.scrollTop; render(); root.scrollTop = y; keepFocus('r', b.dataset.r); }
    else if (a === 'rshgo') { const r = E.reshuffle(st, rshRole, b.dataset.n, coll().owned, coll().mates || {}); if (!r) return; rshRole = null; sfx('gavel'); buzz([20, 40, 20]);
      notice('Reshuffle', `${r.in} in, ${r.out} out${r.usual ? ': the party room is unsettled' : ''}`); const y = root.scrollTop; render(); root.scrollTop = y; }
    else if (a === 'tkprev' || a === 'tknext') { const d = inn.querySelector('.tk-deck'); if (d) { const c = d.querySelector('.tk-pol'), w = c ? c.getBoundingClientRect().width + 10 : d.clientWidth; d.scrollBy({ left: a === 'tknext' ? w : -w, behavior: prefs.motion ? 'smooth' : 'auto' }); } }
    else if (a === 'compare') { cheatsOpen = false; if (window.CAMPAIGN_COLL) window.CAMPAIGN_COLL.state.bOpen = null; view = 'compare'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'hall') { cheatsOpen = false; view = 'hall'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'board') { cheatsOpen = false; view = 'board'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'pftick') { const now = Date.now(); tickClicks = now - tickAt < 1500 ? tickClicks + 1 : 1; tickAt = now; if (tickClicks < 3) return; tickClicks = 0; cheatsOpen = !cheatsOpen; const y = root.scrollTop; render(); root.scrollTop = y; const box = $('pfcheats'); if (box) box.scrollIntoView({ block: 'nearest', behavior: prefs.motion ? 'smooth' : 'auto' }); }
    else if (a === 'pfcheats') { cheatsOpen = !cheatsOpen; const y = root.scrollTop; render(); root.scrollTop = y; const box = $('pfcheats'); if (box) box.scrollIntoView({ block: 'nearest', behavior: prefs.motion ? 'smooth' : 'auto' }); }
    else if (a === 'pfdl') { const m = $('pfmsg'); window.CampaignBoard.download().then(() => { if (m) m.textContent = 'Profile file downloaded. Keep it somewhere safe.'; }).catch(e => { if (m) m.textContent = e && e.code === 'declined' ? 'Download cancelled.' : (e && e.message) || 'The download didn’t work: copy the code instead.'; }); }
    else if (a === 'pfcopy') { const c = window.CampaignBoard.code(), m = $('pfmsg'), ta = $('pfcode'); if (ta) { ta.value = c; ta.select(); } (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { if (m) m.textContent = 'Profile code copied. Paste it into “Load a profile” on your other device.'; }).catch(() => { if (m) m.textContent = 'Select the code in the box and copy it.'; }); }
    else if (a === 'pfload' && $('pfcode') && $('pfcode').value.trim() === 'PackRippers') { const c = coll(); const add = EC && EC.CHEAT_PACK_TOKENS ? EC.CHEAT_PACK_TOKENS : 250; c.bonusPacks = Math.max(0, Number(c.bonusPacks) || 0) + add; collSave(c); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = `PackRippers applied: +${add.toLocaleString()} pack tokens added (${packsLeft().toLocaleString()} waiting in the Card Store).`; }
    else if (a === 'pfload' && $('pfcode') && $('pfcode').value.trim() === 'PackAddict') { const c = coll(); c.allSeries = true; collSave(c); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = 'PackAddict applied: Series 1, Series 2 and Series 3 packs are now all unlocked in the Card Store.'; }
    else if (a === 'pfload' && $('pfcode') && $('pfcode').value.trim() === 'DustVault') { const c = coll(); const add = EC ? EC.CHEAT_DUST_VAULT : 100000; c.dust = (c.dust || 0) + add; collSave(c); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = `DustVault applied: +${add.toLocaleString()} Card Dust added (balance: ${c.dust.toLocaleString()} Dust).`; }
    else if (a === 'pfload' && $('pfcode') && $('pfcode').value.trim() === 'CheatMachine') { unlockAll(); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = `Everything unlocked: all ${visAch().length} honours, all ${visLeaders().length} leaders, +5,000 Card Dust, every opening and every leader-only answer.`; }
    else if (a === 'pfload' && $('pfcode') && $('pfcode').value.trim() === 'ResetProfile') { resetProfile(); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = 'Profile reset: all honours, Card Dust, foils, leader-only answers and unlocked cards cleared back to a fresh start. Your past campaigns and daily results are kept.'; }
    else if (a === 'pfload') { const m = $('pfmsg'), ta = $('pfcode'); try { const r = window.CampaignBoard.merge(window.CampaignBoard.parse(ta ? ta.value : '')); render(); const m2 = $('pfmsg'); if (m2) m2.textContent = `Profile loaded: ${r.honours} honours and ${r.runs} runs now on this device.`; } catch (e) { if (m) m.textContent = e.message || 'That code didn’t work.'; } }
    else if (a === 'pfcloud') { const m = $('pfmsg'); window.CampaignBoard.cloudLoad().then(d => { if (!d || !d.code) { if (m) m.textContent = 'No profile is saved to your account yet.'; return; } const r = window.CampaignBoard.merge(window.CampaignBoard.parse(d.code)); if (m) m.textContent = `Restored from your account: ${r.honours} honours, ${r.runs} runs.`; }).catch(() => { if (m) m.textContent = 'Couldn’t reach your account.'; }); }
    else if (a === 'pfsave') { const m = $('pfmsg'); window.CampaignBoard.cloudSave().then(ok => { if (m) m.textContent = ok ? 'Saved to your account.' : 'Couldn’t save to your account from here.'; }); }
    else if (a === 'tourgo') { E.setTour(st, tourSel, tourHard); sfx(); view = 'game'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'skipcount') { if (APP.replay) APP.replay.skip(); stopCount(); view = viewFor(); render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'verdictgo') { view = viewFor(); render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'settle' && !b.dataset.go && prefs.motion && st.neg && st.neg.mode === 'form' && inn.querySelector('.hp-path')) { b.dataset.go = 1; b.disabled = true; const pth = inn.querySelector('.hp-path'); pth.classList.add('putting'); const stt = pth.querySelector('.hp-state'); if (stt) stt.textContent = 'Putting it to the House…'; setTimeout(() => { b.disabled = false; b.click(); }, 1100); return; }
    else if (a === 'settle') { const n = st.neg; if (!n) return; const ch = n.mode === 'form' ? { offers: negOff } : { back: negBack && negBack !== 'none' ? negBack : null, ask: negAsk };
      E.settle(st, ch); (st.ach || []).forEach(toast); sfx(st.result.gov === st.party ? 'good' : 'bad'); view = 'verdict'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'notimer') { prefs.timers = 0; savePrefs(); clearDoor(); const y = root.scrollTop; render(); root.scrollTop = y; }
    else if (a === 'copycode') { codeMsg = 'Making a code…'; E.exportCode(st).then(code => { if (!code) { codeMsg = 'No code for this run.'; render(); return; }
        const done = ok => { codeMsg = ok ? 'Copied. Paste it on the leader screen on any device.' : 'Copy this code: ' + code; const y = root.scrollTop; render(); root.scrollTop = y; };
        try { navigator.clipboard.writeText(code).then(() => done(true), () => done(false)); } catch (err) { done(false); } }); }
    else if (a === 'loadcode') { const t = ($('cmpcode') || {}).value || ''; codeMsg = 'Loading…'; E.importCode(t).then(s2 => { if (!s2) { codeMsg = 'That code did not work. Check it was copied in full.'; render(); return; }
        st = s2; codeMsg = ''; fb = null; view = viewFor(); render(); root.scrollTop = 0; focusTitle(); }); }
    else if (a === 'share' && APP.shareImage && lastLikely()) { const L = E.ldrOf(st);
      // the sandbox’s result card, relabelled for this run (the sandbox still holds this campaign’s count)
      APP.shareImage({ campaign: { leader: L.name, party: C.PARTIES[st.party].n, col: PC(st.party), tier: st.tier.n, tierN: 'OUTCOME', tierV: st.tier.k < 3 ? 'Tier ' + (st.tier.k + 1) : 'Defeat', seats: st.result.seats[st.party], score: st.score || 0, text: shareText() } }); }
    else if (a === 'share') { shareURL = shareCard(); render(); const m = inn.querySelector('.share-modal'); if (m) m.scrollIntoView({ block: 'center' }); }
    else if (a === 'shareclose') { shareURL = null; render(); }
    else if (a === 'copyres') { const t = shareText(); try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } catch (err) { b.textContent = 'Could not copy'; } }
    else if (a === 'ach') { achOpen = null; view = 'ach'; render(); root.scrollTop = 0; focusTitle(); }
    else if (a === 'back') { achOpen = null; view = viewFor(); render(); }
    else if (a === 'resume') { st = E.load(); fb = null; view = viewFor(); if (view === 'night') night(); else render(); }
    else if (a === 'discard') { E.clear(); st = null; render(); }
    else if (a === 'next') { fb = null; if (st.phase === 'FAILED') { view = 'failed'; render(); } else if (st.phase === 'ELECTION') night(); else { view = viewFor(); if (view === 'tour') { tourSel = st.tour.slice(); tourHard = st.tourHard; root.scrollTop = 0; } render(); const c = inn.querySelector('.cmp-card'); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); focusTitle(); } }
    else if (a === 'retry') start(st.leader);
    else if (a === 'new') { if (st && st.phase === 'ENDED') E.exit(st); st = null; E.clear(); fb = null; achOpen = null; view = 'select'; render(); root.scrollTop = 0; }
    else if (a === 'exit') { exitRun(); hide(); }
    else if (a === 'results') { hide(); const t = document.getElementById('h-odds'); if (t) t.scrollIntoView({ behavior: prefs.motion ? 'smooth' : 'auto', block: 'start' }); }
    else if (a === 'abandon') { if (confirmBox()) { E.abandon(st); st = null; fb = null; view = 'select'; render(); } }
  });
  // no browser dialogs: the abandon button asks twice instead
  let armed = 0; function confirmBox() { const b = inn.querySelector('.cmp-quit'); if (Date.now() - armed < 4000) { armed = 0; return true; } armed = Date.now(); if (b) { b.textContent = st && st.iron ? 'Tap again: it counts as a loss' : 'Tap again to abandon'; setTimeout(() => { if (b.isConnected) b.textContent = 'Abandon this campaign'; }, 4000); } return false; }

  // ---- entry points: a button in the site bar and a link in the section nav
  function openCampaign() { const s = st || E.load(); st = s;
    view = st ? viewFor() : 'select'; if (st && st.phase === 'ENDED' && !document.body.classList.contains('cmp-lock')) { st = null; E.clear(); view = 'select'; }
    show(); if (view === 'night') night(); }
  // Escape and the keyboard shortcuts should not fire while typing a run code
  document.addEventListener('keydown', e => { if (open && e.target && e.target.id === 'cmpcode') e.stopPropagation(); }, true);
  const tools = document.querySelector('.mast-tools');
  if (false && tools) { const b = document.createElement('button'); b.type = 'button'; b.id = 'cmpbtn'; b.className = 'cmp-open-btn'; b.innerHTML = ICON('play') + ' Campaign mode'; tools.prepend(b); b.addEventListener('click', openCampaign); }
  const nav = null; if (nav) { const a = document.createElement('a'); a.href = '#campaign'; a.textContent = 'Campaign mode'; a.className = 'cmp-navlink'; nav.insertBefore(a, nav.children[1] || null); a.addEventListener('click', e => { e.preventDefault(); openCampaign(); }); }
  window.CampaignMode = { close: () => { if (open) hide(); }, isOpen: () => open, open: openCampaign, start: id => { openCampaign(); start(id); }, state: () => st, notice, honour: toast };
})();
