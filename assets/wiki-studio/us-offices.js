/* Wikipedia officeholder infoboxes use several alternative sets of numbered fields. */
(function (WS) {
'use strict';
const clean = v => WS.util.text(WS.wt.clean(v || '').replace(/<br>/g,' ')).replace(/\s+/g,' ').trim();
const priorities = [
  /^(?:\d+\w* )?(?:Vice )?President of the United States/i,
  /^(?:Speaker of the (?:U\.?S\.? |United States )?House|(?:House|Senate) (?:Majority|Minority) Leader|(?:U\.?S\.? |United States )?(?:Secretary of State|Attorney General)$|Chief Justice of the United States)/i,
  /^(?:Governor of|(?:United States |U\.?S\.? )?(?:Senator|Secretary of)|(?:United States |U\.?S\.? )?Ambassador to the United Nations)/i,
  /Representative|House of Representatives|Ambassador|Supreme Court|Mayor of|Lieutenant Governor|Senate|Attorney General/i,
  /Assembly|Minister to|Envoy|Council|Commissioner|Delegate|Treasurer|Comptroller/i
];
function term(value, end) {
  const s = clean(value) || String(value || '').replace(/<!--[\s\S]*?-->/g,'');
  const year = Number(s.match(/\b(?:1[6-9]|20)\d\d\b/)?.[0]);
  if (!year) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) return year * 10000 + Number(iso[2])*100 + Number(iso[3]);
  const date = Date.parse(s + ' UTC');
  if (/\d{4}/.test(s) && /[a-z]{3,}|\d{4}-\d\d/i.test(s) && Number.isFinite(date)) {
    const d = new Date(date);
    return year*10000 + (d.getUTCMonth()+1)*100 + d.getUTCDate();
  }
  return year*10000 + (end ? 1231 : 101);
}
function offices(params, year) {
  const p = {}, suffixes = new Set();
  for (const [key,value] of Object.entries(params)) {
    const k = key.toLowerCase().replace(/[ _-]/g,'');
    p[k] = value;
    const m = /^(?:office|order|title|jr\/sr|state|district|statesenate|statehouse|stateassembly|termstart|termend)(\d*)$/.exec(k);
    if (m) suffixes.add(m[1]);
  }
  const day = new Date(Date.UTC(year,10,1)).getUTCDay();
  const election = year*10000 + 1102 + (8-day)%7;
  const rows = [];
  for (const n of suffixes) {
    const get = key => clean(p[key+n]);
    const st = term(p['termstart'+n]), en = term(p['termend'+n],true);
    if (st && st > election || !st && (!en || en > election)) continue;
    const j = get('state') || get('jurisdiction') || get('statesenate') || get('statehouse') || get('stateassembly');
    let t = get('office') || get('title') || get('order');
    if (/^\d+(?:st|nd|rd|th)?$/i.test(t)) t = '';
    if (!t && get('jr/sr')) t = 'U.S. Senator';
    if (!t && get('statesenate')) t = j + ' State Senator';
    if (!t && (get('statehouse') || get('stateassembly'))) t = j + ' State Representative';
    if (!t && j && p['district'+n]) t = 'U.S. Representative';
    if (!t) continue;
    if (!/President of the United States/i.test(t)) t = t.replace(/^\d+(?:st|nd|rd|th)\s+/i,'');
    t = t.replace(/^United States (Senator|Secretary|Attorney|Ambassador|Representative)/i,'U.S. $1')
      .replace(/^Member of the (?:United States|U\.S\.) House of Representatives/i,'U.S. Representative');
    t = t.replace(/^Speaker of the (?:United States|U\.S\.) House of Representatives$/i,'Speaker of the U.S. House');
    if (j && /^(?:U\.S\. )?(?:Senator|Representative)$/i.test(t)) t += ' from ' + j;
    if (j && /^Governor$/i.test(t)) t += ' of ' + j;
    const i = priorities.findIndex(r => r.test(t));
    rows.push({t,j,st:st || 0,en,rank:i < 0 ? 11 : i,former:!!en && en < election});
  }
  // Prefer a serving public office. Among past offices, a major role can
  // outweigh a short subsequent appointment, with a penalty for years elapsed.
  const score = o => o.rank + (o.former ? 4 + Math.min(4,(year-Math.floor(o.en/10000))/6) : 0);
  rows.sort((a,b) => score(a)-score(b) || (b.en || 0)-(a.en || 0) || b.st-a.st);
  for (const best of rows) {
    const pres = /^(?:\d+\w* )?(?:Vice )?President of the United States$/i.test(best.t);
    best.title = pres ? best.t.replace(/ of the United States$/i,'') :
      (best.former && !/^Former /i.test(best.t) ? 'Former ' : '') + best.t;
  }
  return {role:rows[0]?.title || '', rows};
}
WS.usOffices = offices;
})(window.WS);
