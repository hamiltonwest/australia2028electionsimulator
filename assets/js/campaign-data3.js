// Campaign mode content, round 5: two new sides (the Greens and the teal independents), stances for the backflip rule, the promise
// ledger, the leaders' debate exchanges, doorstop interviews, gaffe recovery, the costings attack, candidate disendorsement,
// endorsements, weekly targets, scenario decks and the crossbench blocs for a hung parliament.
// All game content: options describe what the player chooses to do, and nothing is presented as a quote from a real person.
(() => {
  const C = window.CAMPAIGN_DATA; if (!C) return;

  // ---- the new sides. The Greens play as party group 2; the teals as the independents (group 4, with Community Strong counted in)
  C.PARTIES.GRN = { n: 'Greens', ldr: 'Greens', g: [2], c: 'grn', cross: true };
  C.PARTIES.IND = { n: 'Teal Independents', ldr: 'Community Strong', setLdr: false, g: [4], c: 'ind', cross: true };
  C.leaders.push(
    { id: 'david_shoebridge', name: 'David Shoebridge', party: 'GRN', inc: true, mates: ['Steph Hodgins-May'], deb: 1, pp: 3, unity: 74,
      plus: ['Renters’ Champion', '+3 Political Power a turn; housing and renters choices land 25% harder for you.'], pos: { all: 0.8, tag: { HOUSING: 1.25 } },
      minus: ['Senate Firebrand', 'Setbacks in outer-suburban and provincial seats hit 30% harder. Firebrand-rhetoric backlash: your gains land 20% weaker and setbacks hit 25% harder.'], neg: { all: 1.25, r: { OUT: 1.3, PROV: 1.3 } } },
    { id: 'zali_steggall', name: 'Zali Steggall', party: 'IND', inc: true, mates: ['Allegra Spender'], deb: 2, pp: 2, unity: 70,
      plus: ['Warringah Veteran', 'Teal-seat preferences 4 points stronger; +1 on debate checks.'], pos: { all: 0.8 }, pf: { ind: 4 },
      minus: ['No Party Machine', 'Outer-suburban and rural setbacks hit 30% harder. Crossbench isolation: your gains land 20% weaker and setbacks hit 25% harder.'], neg: { all: 1.25, r: { OUT: 1.3, RUR: 1.3 } } },
    { id: 'allegra_spender', name: 'Allegra Spender', party: 'IND', inc: true, mates: ['Monique Ryan'], deb: 1, pp: 4, unity: 72,
      plus: ['Wentworth Economist', '+4 Political Power a turn; +1 on economy and tax checks.'], pos: { all: 0.8 }, debTag: { ECONOMY: 1, TAX: 1 },
      minus: ['Inner-City Ceiling', 'Rural and provincial setbacks hit 35% harder. Donor-dynasty suspicion: your gains land 20% weaker and setbacks hit 25% harder.'], neg: { all: 1.25, r: { RUR: 1.35, PROV: 1.35 } } }
  );
  // win conditions, set against where each side starts: the Greens on no House seats in the baseline projection, the teals on about eight
  C.tiers.GRN = [['Greenslide', r => r.seats.GRN >= 6], ['A Real Bloc', r => r.seats.GRN >= 4], ['Back in the House', r => r.seats.GRN >= 2], ['Clinging On', () => true]];   // 4–5 seats is a good night; 6+ a Greenslide
  C.tiers.IND = [['The Teal Tsunami', r => r.seats.IND >= 7], ['A Record Crossbench', r => r.seats.IND >= 6], ['Holding Ground', r => r.seats.IND >= 4 || (r.hung && r.seats.IND >= 3)], ['The Teal Retreat', () => true]];
  C.TIERNOTE = { GRN: 'Starting from no House seats', IND: 'Success means 6–7+ crossbench seats' };

  const card = (id, party, tag, t, q, opts) => ({ id, party, tag, t, q, opts });
  C.cards.push(
    card('GRN_RENT', 'GRN', 'HOUSING', 'A National Rent Freeze', 'Renters are your base and the property lobby is spending big against you. How hard do you push?', [
      { x: 'Make a two-year rent freeze your price for any deal in a hung parliament.', e: { r: { IN: 1.6, OUT: 0.4 }, u: 3, m: 1 }, h: 'Greens draw a line on rents' },
      { x: 'Pitch a softer cap on rent increases, tied to inflation.', e: { r: { IN: 0.8, OUT: 0.6 } }, h: 'Greens moderate on rents' },
      { x: 'Let the rent fight go quiet and talk about climate instead.', e: { r: { IN: -0.6 }, u: -3 }, h: 'Greens go quiet on rents' }]),
    card('GRN_GAZA', 'GRN', '', 'Foreign Policy in the Inner City', 'A protest movement wants the Greens out front on a war overseas. Some voters love it; others are uneasy.', [
      { x: 'Lead the protest march and call for sanctions.', rng: { k: 'm', min: 1, ok: { r: { IN: 1.4 }, m: 2 }, no: { r: { IN: 0.4, OUT: -1 }, m: -2 } }, h: 'Greens lead the march' },
      { x: 'Back a ceasefire motion in parliament and leave it there.', e: { r: { IN: 0.6 } }, h: 'Greens back ceasefire motion' },
      { x: 'Keep the campaign on rents and bills.', e: { r: { OUT: 0.4, IN: -0.3 } }, h: 'Greens stick to the cost of living' }]),
    card('GRN_LABOR', 'GRN', 'PREFS', 'Labor Wants Your Preferences', 'Labor offers a quiet deal: your preferences in its marginals, its silence in your target seats.', [
      { x: 'Take the deal and preference Labor in every seat.', e: { pf: { grn: 3 }, r: { IN: -0.4 } }, h: 'Greens and Labor do a preference deal' },
      { x: 'Run open tickets and let voters decide.', e: { r: { IN: 0.5 }, u: 2 }, h: 'Greens run open tickets' },
      { x: 'Target Labor’s inner-city ministers hardest of all.', rng: { k: 'm', min: 1, ok: { r: { IN: 1.5 }, m: 2 }, no: { r: { IN: 0.2 }, pf: { grn: -3 }, m: -1 } }, h: 'Greens go after Labor’s ministers' }]),
    card('GRN_COAL', 'GRN', 'ENERGY', 'No New Coal and Gas', 'A new gas project is up for approval. The Greens could make it the issue of the week.', [
      { x: 'Promise to block every new coal and gas project.', e: { r: { IN: 1.2, RUR: -1, PROV: -0.6 }, m: 1 }, st: 'fossil-', h: 'Greens vow to block new coal and gas' },
      { x: 'Focus on a fair deal for coal workers as mines close.', e: { r: { PROV: 0.6, IN: 0.3 } }, h: 'Greens pitch jobs plan for coal towns' },
      { x: 'Chain yourself to the gates for the cameras.', rng: { k: 'm', min: 2, ok: { o: 0.5, m: 3 }, no: { o: -0.5, m: -2 } }, h: 'Greens leader arrested at mine gates' }]),
    card('GRN_DENTAL', 'GRN', 'HEALTH', 'Dental into Medicare', 'Your signature policy is popular but expensive, and the costings will be attacked.', [
      { x: 'Promise dental and mental health in Medicare, funded by a tax on billionaires.', e: { o: 0.5, r: { OUT: 0.6 } }, st: 'tax+', h: 'Greens: billionaires to pay for dental' },
      { x: 'Start with dental for children and pensioners.', e: { o: 0.3 }, h: 'Greens trim dental plan' },
      { x: 'Drop the costings and run on values.', e: { o: -0.2, m: 1 }, h: 'Greens run without costings' }]),
    card('GRN_SEAT', 'GRN', '', 'The Inner-City Target Seats', 'Your volunteers can flood a few seats or spread across many.', [
      { x: 'Flood three inner-city seats in Brisbane and Melbourne with volunteers.', e: { r: { IN: { GRN: 1.6 } }, s: { QLD: { GRN: 0.6 }, VIC: { GRN: 0.6 } } }, h: 'Greens bet on a handful of seats' },
      { x: 'Spread out across every inner-city seat.', e: { r: { IN: { GRN: 0.9 } } }, h: 'Greens run a broad inner-city campaign' },
      { x: 'Focus on the Senate vote instead.', e: { o: 0.2, pp: 10 }, h: 'Greens play for the Senate' }]),
    card('IND_FUNDS', 'IND', '', 'Climate 200 Money', 'A big donor network will fund your candidates, but the major parties say it makes you a party in disguise.', [
      { x: 'Take the money and fund twenty new candidates.', e: { r: { IN: { IND: 1.2 }, OUT: { IND: 0.5 } }, pp: 10, u: -3 }, h: 'Teals take big money for a bigger field' },
      { x: 'Cap donations and publish every dollar.', st: 'integrity+', e: { r: { IN: { IND: 0.7 } }, u: 3 }, h: 'Teals cap donations' },
      { x: 'Refuse the money and run on volunteers.', e: { r: { IN: { IND: 0.3 } }, pp: -5, m: 1 }, h: 'Teals refuse the donor network' }]),
    card('IND_INTEGRITY', 'IND', 'CRISIS', 'Truth in Political Advertising', 'A misleading ad campaign is running against you in five seats.', [
      { x: 'Promise truth-in-advertising laws with real fines.', e: { r: { IN: { IND: 1 } }, m: 1 }, h: 'Teals push truth-in-advertising laws' },
      { x: 'Take the advertisers to the electoral commission.', rng: { k: 'd', min: 1, ok: { r: { IN: { IND: 1.2 } } }, no: { r: { IN: { IND: -0.4 } } } }, h: 'Teals take ad fight to the AEC' },
      { x: 'Ignore it and keep knocking on doors.', e: { r: { IN: { IND: 0.2 } } }, h: 'Teals ignore attack ads' }]),
    card('IND_CLIMATE', 'IND', 'ENERGY', 'A 75% Emissions Target', 'Your voters want a bold climate target; the business pages say it will cost jobs.', [
      { x: 'Promise a 75% emissions cut by 2035 as your price for support.', e: { r: { IN: { IND: 1.3 }, RUR: { IND: -0.5 } } }, st: 'fossil-', h: 'Teals set a 75% climate target' },
      { x: 'Pair the target with a plan for energy prices.', e: { r: { IN: { IND: 0.8 }, OUT: { IND: 0.3 } } }, h: 'Teals pair climate with power prices' },
      { x: 'Back a gas-led transition for now.', e: { r: { IN: { IND: -0.6 }, OUT: { IND: 0.4 } } }, st: 'fossil+', h: 'Teals back gas for now' }]),
    card('IND_REGIONS', 'IND', '', 'Country Independents', 'Independents in the bush want to run under your banner, but your brand is inner-city.', [
      { x: 'Back a slate of country independents with their own local platforms.', e: { r: { RUR: { IND: 1.2 }, IN: { IND: -0.2 } } }, h: 'Teals go bush' },
      { x: 'Offer advice and money, but no branding.', e: { r: { RUR: { IND: 0.6 } } }, h: 'Teals help country independents quietly' },
      { x: 'Stay in the cities.', e: { r: { IN: { IND: 0.4 } } }, h: 'Teals stay in the cities' }]),
    card('IND_BALANCE', 'IND', 'PREFS', 'Who Would You Back?', 'Every interview asks which side you would support in a hung parliament.', [
      { x: 'Refuse to say: you will judge them on integrity and climate.', e: { r: { IN: { IND: 0.6 } }, m: 1 }, h: 'Teals refuse to pick a side' },
      { x: 'Say you would talk to the side with the most seats first.', e: { r: { IN: { IND: 0.3 }, OUT: { IND: 0.3 } } }, h: 'Teals: most seats gets first call' },
      { x: 'Rule out the Coalition while it backs coal.', e: { r: { IN: { IND: 0.9 }, RUR: { IND: -0.6 } } }, h: 'Teals rule out the Coalition' }]),
    card('IND_LOCAL', 'IND', '', 'A Local Fight', 'A sitting teal is in trouble over a local development row.', [
      { x: 'Side with the residents against the developer.', e: { r: { IN: { IND: 0.8 } } }, st: 'supply-', h: 'Teal sides with residents' },
      { x: 'Back the extra homes and take the heat.', rng: { k: 'd', min: 1, ok: { r: { IN: { IND: 0.6 }, OUT: { IND: 0.6 } } }, no: { r: { IN: { IND: -0.8 } } } }, st: 'supply+', h: 'Teal backs more homes' },
      { x: 'Call for an independent planning review.', e: { r: { IN: { IND: 0.3 } } }, h: 'Teal calls for planning review' }])
  );
  C.decisions.push(
    { id: 'DEC_GRN_DOORS', n: 'Inner-City Door-Knock Blitz', party: 'GRN', cost: 20, cd: 3, max: 3, d: 'Thousands of volunteers in your target seats: a lift in the inner city.', e: { r: { IN: { GRN: 1.6 } }, sta: -5 } },
    { id: 'DEC_GRN_YOUTH', n: 'Youth Turnout Drive', party: 'GRN', cost: 25, cd: 4, max: 2, d: 'Enrol and mobilise young voters: national support and momentum.', e: { o: 0.8, m: 1 } },
    { id: 'DEC_IND_LOCAL', n: 'Local Campaign Money', party: 'IND', cost: 20, cd: 3, max: 3, d: 'Corflutes, ads and paid organisers in the teal seats.', e: { r: { IN: { IND: 1.6 } } } },
    { id: 'DEC_IND_TOWNHALL', n: 'Community Town Halls', party: 'IND', cost: 25, cd: 4, max: 2, d: 'Town-hall meetings in every target seat: a lift where you stand and a united team.', e: { r: { IN: { IND: 0.9 }, OUT: { IND: 0.6 } }, u: 4 } }
  );

  // ---- stances: options that take a side on an issue. Taking the other side later in the same campaign is a backflip.
  C.stanceNames = { fossil: 'coal and gas', migration: 'migration', border: 'border protection', tax: 'tax', spending: 'spending', rba: 'the Reserve Bank', supply: 'new housing' };

  // ---- the promise ledger: a spending promise is an answer that funds, builds, subsidises, rebates or cuts a tax, even one paid for by a saving.
  // Phrases that cut, redirect, tie or keep existing money are taken out first; answers that only argue or sign a deal never count.
  // An answer can settle it itself with pr: true or pr: false. Costs are rough, in billions.
  C.promiseRx = /\b(rebates?|subsidi[sz](e|es|ed|ing)|subsid(y|ies)|bonus(es)?|co-?fund(s|ed|ing)?|co-?invest(ment|ing)?|fund(s|ed|ing)?|free|relief|tax cuts?|(cut|abolish|freeze|freezing) [\w’ -]{0,20}(tax(es)?|excise|duty|levy)|grants?|invest(ing|s)? ([\w-]+ )?(in|\$)|underwrite|build|(nation|hospital)-building|public (home )?builder|guarantee[sd]?|(infrastructure|rescue|jobs|business|childcare|trucking|transition|relief|clean-tech|support|stimulus) package)\b|\$\d/i;
  C.promiseStrip = /\b((scrap|scrapping|end|ending|abolish|cut|cutting|trim|axe|phase (out|down)|redirect|restrict|defer|audit|freeze|freezing|tie|moratorium on)\b[\w’ -]{0,30}?\b(subsid(y|ies)|grants?|funding|funds|rebates?|tax credits|bonuses)\b(?! deal)|\b(keep|maintain|stand by|defend|protect|uphold|hold firm on)\b[\w’%:-]*( [\w’%:-]+){0,6}? (guarantee|funding|rebates?|relief|grants)\b|funding sheet|relief effort|\bguarantee (no|retirees)\b|before any build|fund the gap|free (speech|trade|markets?)|(debt|GST)-free|(super|future) funds?\b|fundraiser|before (committing|releasing) (new )?funds|\baudit(ed)?\b)/gi;
  C.promiseVeto = /^(say|remind|argue|sign|issue|grant the|take the money|stay off|order)\b/i;
  C.isPromise = o => o.pr != null ? !!o.pr : !(o.st || '').split(' ').includes('spending-') && !C.promiseVeto.test(o.x) && C.promiseRx.test(o.x.replace(C.promiseStrip, ' '));
  C.special = C.special || {};
  C.special.MONEY = { id: 'MONEY', t: 'Where’s the Money?', k: 'Costings attack', q: 'Your rivals say your promises add up to about ${bn} billion with no way to pay for them. The story is leading every bulletin.', opts: [
    { x: 'Release independent costings, line by line.', cost: 20, e: { o: 0.3, pp: -20, f: ['PASSED_PBO_CLEAN'] }, h: 'Costings released: the numbers add up' },
    { x: 'Cut back the most expensive promise and own it.', e: { o: -0.2, u: -4, ledger: -0.35 }, h: 'Campaign trims its spending' },
    { x: 'Call it a scare campaign and hit back.', rng: { k: 'd', min: 2, ok: { o: 0.2, m: 2 }, no: { o: -0.8, m: -3 } }, h: 'Costings fight turns nasty' }] };

  // ---- the leaders' debate: an opening milestone question followed by three head-to-head exchanges. Attack beats a one-liner, a calm answer beats an attack,
  // and a good one-liner beats a calm answer. The same style on both sides comes down to debate skill.
  C.debate = {
    topics: ['the cost of living', 'housing', 'energy prices', 'the economy', 'trust in government', 'health', 'national security', 'the leadership'],
    styles: { a: 'Go after {rival}’s record on {topic}.', d: 'Lay out your plan on {topic}, calmly and in detail.', z: 'Land a one-liner on {topic} that will run all night.' },
    styleN: { a: 'went on the attack', d: 'played it calm and detailed', z: 'went for the one-liner' },
    tell: { a: 'Word from the other camp: {rival} has been rehearsing attack lines.', d: 'Word from the other camp: {rival} will play it safe and detailed.', z: 'Word from the other camp: {rival} has a zinger ready.' },
    lean: { anthony_albanese: { a: 0.3, d: 0.5, z: 0.2 }, angus_taylor: { a: 0.4, d: 0.45, z: 0.15 }, pauline_hanson: { a: 0.35, d: 0.15, z: 0.5 }, david_shoebridge: { a: 0.55, d: 0.3, z: 0.15 }, zali_steggall: { a: 0.25, d: 0.55, z: 0.2 } }
  };

  // ---- doorstops: a microphone in your face and ten seconds to answer. Silence is the worst answer.
  const dq = (t, q, a, b, c) => ({ t, q, opts: [a, b, c] });
  C.doorstops = [
    dq('The Price of a Loaf of Bread', 'A reporter asks, on camera, what a loaf of bread costs.', { x: 'Name the price, and what it was a year ago.', e: { o: 0.2, m: 1 }, h: '{surname} knows the price of bread' }, { x: 'Say it is too much, and talk about your plan.', e: { o: 0.05 }, h: '{surname} pivots to the plan' }, { x: 'Joke that you buy the fancy sourdough.', rng: { k: 'm', min: 1, ok: { m: 2 }, no: { o: -0.4, m: -2 } }, h: 'Sourdough joke' }),
    dq('Leaks from Your Own Side', 'A leaked memo says your own MPs doubt the strategy. Comment?', { x: 'Back your team and the strategy, in one line.', e: { u: 2 }, h: '{surname} backs the team' }, { x: 'Say you have not read it.', e: { u: -1 }, h: '{surname} has not read the memo' }, { x: 'Promise to find the leaker.', e: { u: -3, m: 1 }, h: 'Leaker hunt begins' }),
    dq('A Bad Poll', 'A new poll has you going backwards. Are you worried?', { x: 'Say the only poll that matters is on election day.', e: { m: 0 }, h: '{surname} shrugs off the poll' }, { x: 'Admit it is tight, and ask for every vote.', e: { o: 0.15, u: 1 }, h: '{surname}: it is tight' }, { x: 'Attack the pollster.', e: { m: -1, o: -0.1 }, h: '{surname} attacks pollster' }),
    dq('Your Rival’s Attack', 'Your rival says you cannot be trusted with the economy. Respond?', { x: 'Point to your costings.', e: { o: 0.2 }, h: '{surname} points to costings' }, { x: 'Hit back at the rival’s record.', e: { o: 0.1, m: 1 }, h: '{surname} hits back' }, { x: 'Say voters are sick of negativity.', e: { o: 0.05 }, h: '{surname} rises above it' }),
    dq('A Candidate Gaffe', 'One of your candidates said something foolish on local radio. Will you sack them?', { x: 'Say it was wrong, and they have apologised.', e: { o: 0.1 }, h: '{surname}: candidate has apologised' }, { x: 'Say you will look into it.', e: { o: -0.05 }, h: '{surname} to look into candidate' }, { x: 'Defend them hard.', e: { o: -0.2, u: 2 }, h: '{surname} defends candidate' }),
    dq('Interest Rates', 'Will rates go up again under you?', { x: 'Say the Reserve Bank decides, and your plan helps.', e: { o: 0.15 }, h: '{surname} respects the RBA' }, { x: 'Promise rates will come down.', rng: { k: 'd', min: 1, ok: { o: 0.3 }, no: { o: -0.5, m: -1 } }, h: '{surname} makes rates promise' }, { x: 'Blame the other side.', e: { m: 1, o: -0.05 }, h: '{surname} blames rivals on rates' }),
    dq('The Preference Deal', 'Have you done a secret preference deal?', { x: 'Say every deal will be public.', e: { o: 0.15 }, h: '{surname}: deals will be public' }, { x: 'Say preferences are for voters.', e: { o: 0.05 }, h: '{surname}: preferences are for voters' }, { x: 'Deny any deal, flatly.', rng: { k: 'm', min: 1, ok: { m: 1 }, no: { o: -0.4, m: -2 } }, h: '{surname} denies deal' }),
    dq('Your Energy Plan', 'Will power bills go down under you, by how much and when?', { x: 'Give a number and a date.', rng: { k: 'd', min: 1, ok: { o: 0.35, m: 1 }, no: { o: -0.5, m: -2 } }, h: '{surname} puts a number on bills' }, { x: 'Say bills will be lower than under the other side.', e: { o: 0.1 }, h: '{surname}: lower than the other side' }, { x: 'Say nobody can promise that.', e: { o: -0.05, u: 1 }, h: '{surname} will not promise lower bills' }),
    dq('A Local Issue', 'Locals want to know about the hospital car park. Will you fund it?', { x: 'Commit to it on the spot.', e: { o: 0.1, ledger: 1 }, h: '{surname} funds car park on the spot' }, { x: 'Say you will meet the community.', e: { o: 0.05 }, h: '{surname} to meet the community' }, { x: 'Say it is a state matter.', e: { o: -0.1 }, h: '{surname}: state matter' }),
    dq('The Leadership', 'Will you serve a full term if you win?', { x: 'Say yes: every day of it.', e: { u: 2, o: 0.05 }, h: '{surname} promises a full term' }, { x: 'Say that is up to the voters.', e: { o: 0 }, h: '{surname} dodges term question' }, { x: 'Laugh it off.', e: { m: 1, u: -1 }, h: '{surname} laughs off term question' })
  ];
  C.doorTimeout = { x: 'Say nothing and walk away from the cameras.', timeout: true, e: { o: -0.45, m: -2 }, h: '{surname} walks away from the cameras' };

  // ---- after a backfire: put it right, double down, or blame the media
  C.special.RECOVER = { id: 'RECOVER', t: 'The Morning After', k: 'Damage control', q: 'Yesterday went badly and the clip is everywhere. The press pack is waiting outside.', opts: [
    { x: 'Apologise, briefly, and move on.', e: { o: 0.25, u: 2 }, h: '{surname} apologises, and the story fades' },
    { x: 'Double down: you meant every word.', rng: { k: 'm', min: 1, ok: { o: 0.45, m: 2 }, no: { o: -0.5, m: -2, u: -2 } }, h: '{surname} doubles down', recover: 'double' },
    { x: 'Blame the media for a beat-up.', e: { m: 1, u: -2, o: -0.1 }, h: '{surname} blames the media' }] };

  // ---- candidate disendorsement: the ballot papers are printed, with your party’s name next to the candidate
  C.cards.push({ id: 'DISENDORSE', tag: 'CRISIS', minTurn: 8, t: 'A Candidate Problem in {seat}', k: 'Ballot papers are printed', q: 'Old posts from your candidate in {seat} have surfaced. The ballot papers are already printed with your party’s name next to theirs.', opts: [
    { x: 'Disendorse them anyway: your party will campaign against its own name on the ballot.', e: { o: 0.2, u: -3, seatSelf: -4, f: ['DISENDORSED'] }, h: 'Party dumps its {seat} candidate after ballots printed' },
    { x: 'Stand by them and call it a beat-up.', e: { o: -0.5, m: -2 }, h: 'Party stands by {seat} candidate' },
    { x: 'Make them apologise in front of the cameras.', rng: { k: 'm', min: 1, ok: { o: 0.1, m: 1 }, no: { o: -0.6, m: -2 } }, h: '{seat} candidate apologises' }] });

  // ---- endorsements, announced after the Press Club (milestone 3) and on election eve (milestone 5). Each group scores your
  // campaign: a base by party, plus the stances you have taken and a few flags. Two points or more and they endorse you.
  // endorsements are judged at the Press Club and on election eve. Each backer needs a score of 2 or more; rivals (the unions and big business,
  // the environment movement and the farmers) never both back the same campaign; and at most two come out on any one day
  C.endorsers = [
    { id: 'unions', rival: 'business', n: 'The peak union body', base: { ALP: 2, GRN: 1, IND: 0, LNP: -2, ONP: -1 }, st: { spending: [1, -1], tax: [1, -1] }, fx: { r: { OUT: 0.4 } } },
    { id: 'business', rival: 'unions', n: 'The big-business lobby', base: { LNP: 1, ALP: 0, IND: 0, ONP: -1, GRN: -2 }, st: { tax: [-2, 1], spending: [-1, 1] }, flags: { PASSED_PBO_CLEAN: 2 }, fx: { o: 0.2, pp: 5 } },
    { id: 'farmers', rival: 'green', n: 'The farmers’ federation', base: { LNP: 1, ONP: 1, ALP: -1, IND: -1, GRN: -2 }, st: { fossil: [1, -1] }, nats: 60, fx: { r: { RUR: 0.5 } } },
    { id: 'welfare', n: 'The community sector', base: { ALP: 1, GRN: 2, IND: 1, LNP: -1, ONP: -2 }, st: { spending: [1, -1], border: [-1, 1] }, fx: { r: { IN: 0.2 }, o: 0.1 } },
    { id: 'green', rival: 'farmers', n: 'The environment movement', base: { GRN: 3, IND: 2, ALP: 0, LNP: -2, ONP: -3 }, st: { fossil: [-3, 2] }, fx: { r: { IN: 0.5 } } },
    { id: 'papers', n: 'The Sunday papers', plural: true, base: {}, lead: 2, fx: { o: 0.3, m: 1 } }
  ];

  // ---- weekly targets: one goal for each campaign week, set on the Monday and judged on the Friday
  C.targets = {
    seats: 'Finish the week on {v} or more seats in the poll average.',
    mom: 'End the week with momentum of +{v} or more.',
    unity: 'Keep caucus unity at {v} or more to the weekend.',
    vote: 'Lift your vote in the polls to {v}%.'
  };

  // ---- scenario decks: each opening deals more of its own kind of card
  const W = { ratehike: { COST_OF_LIVING: 2.5, ECONOMY: 2 }, blackout: { ENERGY: 3 }, hung: { PREFS: 2.5, CRISIS: 1.5 }, siege: { CRISIS: 2 }, surge: { MIGRATION: 2.5, PREFS: 1.5 }, teal: { ENERGY: 1.5, CRISIS: 1.5 },
    security: { NATIONAL_SECURITY: 3 }, housing: { HOUSING: 3, COST_OF_LIVING: 1.5 }, climate: { ENERGY: 2.5 }, migration: { MIGRATION: 3, HOUSING: 1.5 }, drought: { ECONOMY: 1.5, COST_OF_LIVING: 1.5 }, budget: { ECONOMY: 2.5, TAX: 2 }, scandal: { CRISIS: 3 } };
  (C.scenarios || []).forEach(s => { if (W[s.id]) s.w = W[s.id]; });

  // ---- a hung parliament: the crossbench blocs, how far each leans to each side (0 to 1), and what they want
  C.blocs = {
    GRN: { n: 'The Greens', lean: { ALP: 0.85, LNP: 0.03, ONP: 0 }, ask: 'A rent freeze, no new coal or gas, and dental in Medicare.' },
    IND: { n: 'The teals and independents', lean: { ALP: 0.55, LNP: 0.35, ONP: 0.05 }, ask: 'A stronger integrity commission, a 75% emissions cut by 2035, and truth-in-advertising laws.' },
    KAP: { n: 'Katter’s Australian Party', lean: { ALP: 0.2, LNP: 0.6, ONP: 0.6 }, ask: 'Dams in the north, a cap on fuel prices and protection for regional jobs.' },
    XEN: { n: 'Centre Alliance', lean: { ALP: 0.45, LNP: 0.45, ONP: 0.1 }, ask: 'Submarine work for Adelaide and water for the Murray.' },
    ONP: { n: 'One Nation', lean: { ALP: 0.02, LNP: 0.7 }, ask: 'A migration freeze and an end to net zero.' },
    LNP: { n: 'The Coalition', lean: { ALP: 0.1, ONP: 0.65 }, ask: 'The Treasury, the deputy prime ministership and a veto on energy policy.' },
    ALP: { n: 'Labor', lean: { LNP: 0.05, ONP: 0 }, ask: 'Labor would rather sit in opposition than prop up either side.' },
    OTH: { n: 'Other crossbenchers', lean: { ALP: 0.3, LNP: 0.35, ONP: 0.2 }, ask: 'A seat at the table on their local issues.' }
  };
  C.offers = [{ n: 'No Deal', d: 'They decide on their own.' }, { n: 'Modest Offer', d: '+ support, −3 unity', u: -3, b: 0.18 }, { n: 'Full Deal', d: '++ support, −7 unity', u: -7, b: 0.4 }];
})();
// ---- leader-only answers for the new leaders, attached like the others (see campaign-data2.js)
(() => {
  const C = window.CAMPAIGN_DATA; if (!C) return;
  const LO = [
    { mile: 3, only: 'david_shoebridge', x: 'Turn the mid-campaign showcase into a renters’ manifesto: a freeze, a cap and a national renters’ commissioner.', tag: 'HOUSING', e: { r: { IN: { GRN: 1.6 }, OUT: { GRN: 0.5 } }, m: 1 }, h: 'Shoebridge’s renters’ manifesto' },
    { mile: 4, only: 'david_shoebridge', cursed: true, x: 'Open the debate by calling for an end to negative gearing, the tax cuts and private-school funding, all at once.', st: 'tax+', rng: { k: 'd', min: 3, ok: { o: 0.6, m: 2 }, no: { o: -0.8, r: { OUT: -1 }, m: -2 } }, h: 'Shoebridge goes for everything at once' },
    { mile: 1, only: 'zali_steggall', x: 'Launch on Manly beach with every sitting teal: a movement, not a party.', e: { r: { IN: { IND: 1.4 } }, m: 2, u: 3 }, h: 'The teals launch together on Manly beach' },
    { mile: 5, only: 'zali_steggall', cursed: true, x: 'Announce on election eve which side you would back in a hung parliament.', rng: { k: 'm', min: 2, ok: { r: { IN: { IND: 0.8 } }, m: 2 }, no: { r: { IN: { IND: -1.2 } }, m: -3 } }, h: 'Steggall picks a side on election eve' },
    { mile: 2, only: 'allegra_spender', x: 'Release a fully costed tax-reform plan: the economist’s case for change.', e: { o: 0.7, pp: 5, f: ['PASSED_PBO_CLEAN'] }, h: 'Spender’s tax plan adds up' },
    { mile: 3, only: 'allegra_spender', cursed: true, x: 'Back a broader GST as the price of income-tax relief.', tag: 'TAX', rng: { k: 'd', min: 3, ok: { o: 0.5, r: { IN: 0.8 } }, no: { o: -1, r: { OUT: -1 }, m: -2 } }, h: 'Spender backs a broader GST' }
  ];
  LO.forEach(o => { o.lo = o.only + ':m' + o.mile; });
  C.cards.forEach(c => LO.forEach(o => { if (c.mile === o.mile) { const { mile, ...opt } = o; c.opts.push({ tag: 'GENERAL', ...opt }); } }));
  // the full list, gathered from the cards so nothing is missed (Bowen’s Net Zero pivot is defined in campaign-data.js)
  const seen = {}; C.cards.forEach(c => c.opts.forEach(o => { if (o.lo && !seen[o.lo]) seen[o.lo] = o; })); C.LO = Object.values(seen);
})();
// ---- how each national mood sits for each side
(() => {
  const C = window.CAMPAIGN_DATA; if (!C) return;
  // how each mood sits for each side (the spirit's own tier is the government's view): [Labor, Coalition, One Nation, Greens, teals]
  // how each shared mood sits for each side: [Labor, Coalition, One Nation, Greens, teals, Katter’s party, Democrats], from −3 (hurts badly) to +2
  C.spiritSide = {}; Object.entries({
    RBA_RATES_FALLING: [1, -1, -1, 0, 0, 0, 0], RBA_RATE_RELIEF_HORIZON: [-1, 0, 0, 0, 0, 0, 0], RBA_485_SQUEEZE: [-2, 1, 1, 0, 0, 1, 0], RBA_STAGFLATION_CRISIS: [-3, 2, 2, 1, 1, 2, 1],
    HOUSING_ACCORD_TRACTION: [0, -1, 0, 0, 0, 0, 0], HOUSING_SHORTFALL_400K: [-2, -1, 1, 1, 0, 0, 0], HOUSING_REVOLT: [-3, -2, 2, 2, 1, 1, 1],
    ENERGY_PRICE_STABILISATION: [1, -1, 0, 0, 0, 0, 0], GRID_TRANSITION_CROSSROADS: [0, 0, 0, 0, 0, 0, 0], GRID_RELIABILITY_SCARE: [-2, 1, 1, -1, 0, 1, 0],
    FUTURE_MADE_IN_AUSTRALIA_BOOM: [2, -1, -1, 0, 0, -1, 0], ENERGY_ABUNDANCE_RESET: [-1, 2, 2, -1, -1, 1, -1],
    MEDICARE_FORTRESS: [2, -2, -1, 0, 0, -1, 0], MEDICARE_JULY_PACKAGE: [1, -1, -1, 0, 0, 0, 0], MEDICARE_GAP_STRAIN: [0, 1, 0, 0, 0, 0, 0],
    TAX_COMPROMISE_SETTLED: [0, 0, 0, 0, 0, 0, 0], TAX_AND_PROPERTY_FLASHPOINT: [-1, 1, 0, 0, 0, 0, 0], ASPIRATION_BACKLASH: [-2, 2, 0, 0, 0, 0, 0],
    CONSERVATIVE_TRUCE: [0, 0, 0, 0, 0, 0, 0], THREE_WAY_RIGHT_FRACTURE: [1, -2, 2, 0, 0, 1, 0], RIGHT_WING_CIVIL_WAR: [1, -3, 2, 0, 0, 1, 0], NEW_RIGHT_REALIGNMENT: [0, -2, 2, 0, 0, 0, 0],
    DEFENCE_REVIEW_DEBATE: [0, 0, 0, 0, 0, 0, 0], AUKUS_AND_REGIONAL_DETERRENCE: [1, -1, 0, 0, 0, 0, 0], INDO_PACIFIC_FLASHPOINT: [1, -1, 0, -1, 0, 0, 0],
    CAUTIOUS_REENGAGEMENT: [0, 0, 0, 0, -1, 0, -1], ANTI_ESTABLISHMENT_CYNICISM: [-1, -1, 1, 1, 2, 1, 2], THROW_THE_BUMS_OUT: [-3, -1, 2, 1, 2, 2, 2], THREE_CORNERED_CONTESTS: [1, -2, 1, 0, 0, 1, 0]
  }).forEach(([id, t]) => { C.spiritSide[id] = { ALP: t[0], LNP: t[1], ONP: t[2], GRN: t[3], IND: t[4], KAP: t[5], DEM: t[6] }; });
  // illustrated art for each mood's issue (64 × 64). Classes: mb backdrop, m1 paper, m2 the mood's colour, m3 ink, ms ink line, ms a coloured line, mw paper line, mwf paper dot
  C.moodArt = {
    RBA: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M16 33L33 16h15v15L31 48z"/><path class="ms" d="M16 33L33 16h15v15L31 48z"/><circle class="m3" cx="42" cy="22" r="2.3"/><path class="ms a" d="M26 38l9-9M29.5 29H35v5.5"/>',
    HOUSING: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M17 31L32 18.5 47 31v17H17z"/><path class="ms" d="M14 32.5L32 17l18 15.5M18 30v18h28V30"/><path class="m2" d="M28 48V38h8v10z"/><path class="ms" d="M28 48V38h8v10"/><rect class="m3" x="20.5" y="34" width="4.5" height="4.5"/><rect class="m3" x="39" y="34" width="4.5" height="4.5"/>',
    GRID: '<circle class="mb" cx="32" cy="32" r="30"/><circle class="m1" cx="19.5" cy="20" r="4.5"/><circle class="ms" cx="19.5" cy="20" r="4.5"/><path class="ms" d="M24 49l6.5-31h3L40 49M26.5 39h11M28.5 29.5h7M21.5 24h18"/><path class="m2" d="M45 14l-6 9.5h5l-3 8 8.5-11h-5l3-6.5z"/>',
    MEDICARE: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="13" y="20" width="38" height="26" rx="4"/><rect class="ms" x="13" y="20" width="38" height="26" rx="4"/><path class="m2" d="M13 25.5h38v4H13z"/><path class="ms a" d="M17 39h5l2-4 3 7 2-3h4"/><path class="m3" d="M39.5 34h3v-3h3v3h3v3h-3v3h-3v-3h-3z"/>',
    TAX: '<circle class="mb" cx="32" cy="32" r="30"/><circle class="m1" cx="21" cy="29" r="7.5"/><circle class="ms" cx="21" cy="29" r="7.5"/><circle class="m3" cx="21" cy="29" r="2.6"/><path class="ms" d="M27 33.5l16 11.5M37.5 41l-2.5 3.5M41.3 43.8l-2.5 3.5"/><circle class="m2" cx="43" cy="21" r="7"/><path class="mw" d="M40.4 24l5.2-6"/><circle class="mwf" cx="40.7" cy="18.3" r="1.2"/><circle class="mwf" cx="45.3" cy="23.7" r="1.2"/>',
    RIGHT: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m2" d="M30 15l-12 4.5v10c0 9 5 14.5 12 18.5z"/><path class="m3" d="M34 15l12 4.5v10c0 9-5 14.5-12 18.5z"/><path class="mw" d="M32 13l-2.5 8 3.5 5-3 7 3 6-2 10"/>',
    AUKUS: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms a" d="M13 47c3 0 3-2.5 6.2-2.5s3.1 2.5 6.3 2.5 3.1-2.5 6.3-2.5 3.1 2.5 6.3 2.5 3.1-2.5 6.3-2.5 3.1 2.5 6.3 2.5"/><path class="m3" d="M14 35.5c0-3.5 5-6 14-6h10c6 0 10 2.6 10 6s-4 6-10 6H28c-9 0-14-2.5-14-6z"/><path class="m3" d="M26 30v-6.5h9V30z"/><path class="ms" d="M31.5 23.5v-6h4"/><circle class="mwf" cx="31" cy="35.5" r="1.6"/><circle class="mwf" cx="37" cy="35.5" r="1.6"/><circle class="mwf" cx="43" cy="35.5" r="1.6"/>',
    CYNIC: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M16 18h32a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H31l-8 7v-7h-7a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z"/><path class="ms" d="M16 18h32a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H31l-8 7v-7h-7a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z"/><path class="ms a" d="M27.5 26.5a4.5 4.5 0 1 1 6.6 4c-1.4.8-2.1 1.6-2.1 3.3"/><circle class="m2" cx="32" cy="38" r="1.8"/>',
    WAVE: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m2" d="M12 44c6 0 8-11 18-11 7 0 10 5 10 8-3-2-8-1-8 3h18v6H12z"/><path class="ms" d="M12 44c6 0 8-11 18-11 7 0 10 5 10 8-3-2-8-1-8 3"/><path class="ms a" d="M38 26l9-9M41.5 17H47v5.5"/>',
    POLL: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="18" y="15" width="28" height="36" rx="3"/><rect class="ms" x="18" y="15" width="28" height="36" rx="3"/><rect class="m3" x="25.5" y="12" width="13" height="6.5" rx="2"/><path class="m2" d="M24 44v-7h4.5v7zM30 44V31h4.5v13zM36 44V34h4.5v10z"/><path class="ms" d="M22.5 46h19"/><path class="ms a" d="M24 27l6-3 5 2 6-4"/>',
    NATS: '<circle class="mb" cx="32" cy="32" r="30"/><circle class="ms" cx="26" cy="32" r="10"/><circle class="ms a" cx="38" cy="32" r="10"/><path class="m2" d="M32 24.4a10 10 0 0 1 0 15.2a10 10 0 0 1 0-15.2z"/>',
    TERM: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m3" d="M20 12h24v5H20zM20 47h24v5H20z"/><path class="m1" d="M23 17h18c0 8.5-7 11-7 15s7 6.5 7 15H23c0-8.5 7-11 7-15s-7-6.5-7-15z"/><path class="ms" d="M23 17h18c0 8.5-7 11-7 15s7 6.5 7 15H23c0-8.5 7-11 7-15s-7-6.5-7-15z"/><path class="m2" d="M26 22h12c-1 3.2-4 5.2-6 6.2-2-1-5-3-6-6.2zM32 38c3.3 1.9 6.2 5 6.8 9H25.2c.6-4 3.5-7.1 6.8-9z"/>',
    BUDGET: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms" d="M32 16v30M19 22h26M22 22l-5 11M22 22l5 11M42 22l-5 11M42 22l5 11"/><circle class="m3" cx="32" cy="15" r="2.8"/><path class="m2" d="M15.5 33h13a6.5 6.5 0 0 1-13 0zM35.5 33h13a6.5 6.5 0 0 1-13 0z"/><path class="m3" d="M25 45.5h14l2.5 5h-19z"/>',
    CHANGE: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms a" d="M18.5 30a13.5 13.5 0 0 1 24-8.5"/><path class="ms a" d="M36 21.5h6.5V15"/><path class="ms" d="M45.5 34a13.5 13.5 0 0 1-24 8.5"/><path class="ms" d="M28 42.5h-6.5V49"/><circle class="m2" cx="32" cy="32" r="4"/>',
    PLAN: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="15" y="14" width="27" height="34" rx="2"/><rect class="ms" x="15" y="14" width="27" height="34" rx="2"/><path class="ms" d="M20 22h17M20 28h17M20 34h10"/><circle class="m2" cx="40" cy="39" r="7.5"/><circle class="ms" cx="40" cy="39" r="7.5"/><path class="ms" d="M45.5 44.5l4.5 4.5"/><path class="mw" d="M37 39h6M40 36v6"/>'
  };
  // the issue each mood belongs to, shown above its name
  C.spiritIssue = { RBA: 'Cost of living', HOUSING: 'Housing', GRID: 'Energy', MEDICARE: 'Health', TAX: 'Tax and aspiration', RIGHT: 'The right', AUKUS: 'Defence', CYNIC: 'Trust in politics', WAVE: 'Your campaign', POLL: 'The polls', NATS: 'The Coalition', TERM: 'The third term', BUDGET: 'The budget', CHANGE: 'Time for a change', PLAN: 'Your plan' };
})();
