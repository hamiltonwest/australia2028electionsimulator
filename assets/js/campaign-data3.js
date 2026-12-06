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
      plus: ['Renters’ Champion', '+3 Political Power a turn; housing and renters choices land 25% harder for you.'], pos: { all: 0.75, tag: { HOUSING: 1.25 } },
      minus: ['Senate Firebrand', 'Setbacks in outer-suburban and provincial seats hit 30% harder. Firebrand-rhetoric backlash: your gains land 25% weaker and setbacks hit 33% harder.'], neg: { all: 1.33, r: { OUT: 1.3, PROV: 1.3 } } },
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
  C.endorsers = [
    { id: 'unions', n: 'The peak union body', base: { ALP: 2, GRN: 1, IND: 0, LNP: -2, ONP: -1 }, st: { spending: [1, -1], tax: [1, -1] }, fx: { r: { OUT: 0.4 } } },
    { id: 'business', n: 'The big-business lobby', base: { LNP: 1, ALP: 0, IND: 0, ONP: -1, GRN: -2 }, st: { tax: [-2, 1], spending: [-1, 1] }, flags: { PASSED_PBO_CLEAN: 2 }, fx: { o: 0.2, pp: 5 } },
    { id: 'farmers', n: 'The farmers’ federation', base: { LNP: 1, ONP: 1, ALP: -1, IND: -1, GRN: -2 }, st: { fossil: [1, -1] }, nats: 60, fx: { r: { RUR: 0.5 } } },
    { id: 'welfare', n: 'The community sector', base: { ALP: 1, GRN: 2, IND: 1, LNP: -1, ONP: -2 }, st: { spending: [1, -1], border: [-1, 1] }, fx: { r: { IN: 0.2 }, o: 0.1 } },
    { id: 'green', n: 'The environment movement', base: { GRN: 3, IND: 2, ALP: 0, LNP: -2, ONP: -3 }, st: { fossil: [-3, 2] }, fx: { r: { IN: 0.5 } } },
    { id: 'papers', n: 'The Sunday papers', base: {}, lead: 2, fx: { o: 0.3, m: 1 } }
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
    RBA: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M13 29h32l-4 17H17z"/><path class="ms" d="M13 29h32l-4 17H17zM20 29l6-10M38 29l-6-10M22 33v9M29 33v9M36 33v9"/><path class="ms a" d="M39 22l11-11M43.5 11H50v6.5"/><circle class="m2" cx="47" cy="42" r="8"/><path class="mw" d="M44 45.5l6-7"/><circle class="mwf" cx="44.3" cy="39.3" r="1.3"/><circle class="mwf" cx="49.7" cy="44.7" r="1.3"/>',
    HOUSING: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M14 34l16-13 16 13v16H14z"/><path class="ms" d="M11 36l19-16 19 16M15 33v17h30V33"/><rect class="m3" x="25.5" y="38" width="9" height="12" rx="1"/><rect class="m2" x="17.5" y="36" width="5" height="5"/><path class="ms" d="M47 9v11M39 9h16M51 9v5"/><path class="ms a" d="M51 14v4.5a2.2 2.2 0 0 1-3.6 1.7"/><path class="m2" d="M37 42h13l3.5 4-3.5 4H37z"/><circle class="mwf" cx="40.5" cy="46" r="1.3"/>',
    GRID: '<circle class="mb" cx="32" cy="32" r="30"/><circle class="m1" cx="17" cy="19" r="6"/><path class="ms" d="M17 9v2M17 27v2M7 19h2M25 19h2"/><path class="ms" d="M22 53l7.5-37h5L42 53M24.5 42h15M26.5 32h11M20 23h24M28.5 16h7M24.5 42l11-10M39.5 42l-11-10"/><path class="m2" d="M48 15l-7 11h6l-4 10 10-13h-6l5-8z"/><path class="ms a" d="M48 15l-7 11h6l-4 10 10-13h-6l5-8z"/>',
    MEDICARE: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="10" y="17" width="44" height="30" rx="4"/><rect class="ms" x="10" y="17" width="44" height="30" rx="4"/><path class="m2" d="M10 23h44v5H10z"/><path class="ms a" d="M14 39h6l2.5-5 3.5 9 2.5-4H34"/><path class="m3" d="M42 33h3.5v-3.5h4V33H53v4h-3.5v3.5h-4V37H42z"/>',
    TAX: '<circle class="mb" cx="32" cy="32" r="30"/><circle class="m1" cx="21" cy="29" r="9"/><circle class="ms" cx="21" cy="29" r="9"/><circle class="m3" cx="21" cy="29" r="3"/><path class="ms" d="M28.5 34l18 13M40 42.5l-3 4.2M44.5 45.8l-3 4.2"/><circle class="m2" cx="46" cy="18" r="8"/><path class="mw" d="M43 21.5l6-7"/><circle class="mwf" cx="43.3" cy="15.3" r="1.3"/><circle class="mwf" cx="48.7" cy="20.7" r="1.3"/>',
    RIGHT: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms" d="M32 53V35M32 35L19 20M32 35V15M32 35l13-15"/><path class="m2" d="M14 15l9 1.5-1.5 9z"/><path class="m3" d="M27 16l5-7 5 7z"/><path class="m2" d="M50 15l-9 1.5 1.5 9z"/><path class="ms a" d="M24 48l4-3-3-3 4-3"/><path class="ms a" d="M40 48l-4-3 3-3-4-3"/>',
    AUKUS: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms a" d="M7 47c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3"/><path class="m3" d="M11 35c0-4 6-7 18-7h13c7 0 11 3 11 7s-4 7-11 7H29c-12 0-18-3-18-7z"/><path class="m3" d="M27 29v-7h10v7z"/><path class="ms" d="M33 22v-8h5"/><circle class="mwf" cx="38" cy="35" r="1.8"/><circle class="mwf" cx="44" cy="35" r="1.8"/><circle class="mwf" cx="32" cy="35" r="1.8"/><path class="m2" d="M50 33l5-3v10l-5-3z"/>',
    CYNIC: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m1" d="M14 15.5a5.5 5.5 0 0 1 10-2.5 4.5 4.5 0 0 1 7 4.5H14z"/><path class="ms" d="M14 17.5h17a4.5 4.5 0 0 0-7-4.5 5.5 5.5 0 0 0-10 2.5"/><path class="ms a" d="M17 22l-1.5 4M23 22l-1.5 4M29 22l-1.5 4"/><path class="m2" d="M17 44h30v-5H17z"/><path class="m3" d="M10 51h44v-7H10z"/><path class="ms" d="M26 39l6-19 6 19M29 39l3-19 3 19"/><path class="m2" d="M32 20h9l-2.5 3 2.5 3h-9z"/>',
    WAVE: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m2" d="M7 47c9 0 11-15 23-15 8 0 13 6 13 11-4-3-11-2-11 4h22v9H7z"/><path class="ms" d="M7 47c9 0 11-15 23-15 8 0 13 6 13 11-4-3-11-2-11 4"/><path class="mw" d="M15 52c4 0 5-2 9-2s5 2 9 2"/><path class="ms a" d="M40 24l11-11M44.5 13H51v6.5"/>',
    POLL: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="17" y="14" width="30" height="39" rx="3"/><rect class="ms" x="17" y="14" width="30" height="39" rx="3"/><rect class="m3" x="25" y="10.5" width="14" height="7" rx="2"/><path class="m2" d="M23 45v-8h5v8zM30 45V31h5v14zM37 45V34h5v11z"/><path class="ms" d="M21.5 47h21"/><path class="ms a" d="M23 27l7-3 6 2 7-4"/>',
    NATS: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms" d="M32 53V20M32 41l-9-13M32 41l9-13"/><ellipse class="m2" cx="32" cy="16" rx="3.4" ry="6"/><ellipse class="m2" cx="21" cy="24" rx="3.4" ry="6" transform="rotate(-35 21 24)"/><ellipse class="m2" cx="43" cy="24" rx="3.4" ry="6" transform="rotate(35 43 24)"/><path class="m3" d="M27 41h10v5H27z"/><path class="ms a" d="M15 50l8-4M49 50l-8-4"/>',
    TERM: '<circle class="mb" cx="32" cy="32" r="30"/><path class="m3" d="M19 10h26v5H19zM19 49h26v5H19z"/><path class="m1" d="M22.5 15h19c0 9-7.5 11.5-7.5 17s7.5 8 7.5 17h-19c0-9 7.5-11.5 7.5-17s-7.5-8-7.5-17z"/><path class="ms" d="M22.5 15h19c0 9-7.5 11.5-7.5 17s7.5 8 7.5 17h-19c0-9 7.5-11.5 7.5-17s-7.5-8-7.5-17z"/><path class="m2" d="M26 21h12c-1 3.5-4 5.5-6 6.5-2-1-5-3-6-6.5zM32 38c3.5 2 6.5 5.5 7.2 11H24.8c.7-5.5 3.7-9 7.2-11z"/><path class="ms a" d="M32 29v9"/>',
    BUDGET: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms" d="M32 15v31M18 22h28"/><circle class="m3" cx="32" cy="14" r="3"/><path class="ms" d="M22 22l-5.5 11M22 22l5.5 11M42 22l-5.5 11M42 22l5.5 11"/><path class="m2" d="M15 33h14a7 7 0 0 1-14 0zM35 33h14a7 7 0 0 1-14 0z"/><path class="m3" d="M24 46h16l3 6H21z"/><circle class="mwf" cx="22" cy="35.5" r="1.4"/><circle class="mwf" cx="42" cy="35.5" r="1.4"/>',
    CHANGE: '<circle class="mb" cx="32" cy="32" r="30"/><path class="ms a" d="M16.5 29A15.5 15.5 0 0 1 43 20"/><path class="m3" d="M46 12v11.5H34.5z"/><path class="ms a" d="M47.5 35A15.5 15.5 0 0 1 21 44"/><path class="m3" d="M18 52V40.5h11.5z"/><circle class="m2" cx="32" cy="32" r="6"/><circle class="mwf" cx="32" cy="32" r="2"/>',
    PLAN: '<circle class="mb" cx="32" cy="32" r="30"/><rect class="m1" x="12" y="12" width="31" height="40" rx="2"/><rect class="ms" x="12" y="12" width="31" height="40" rx="2"/><path class="ms" d="M18 21h19M18 27h19M18 33h12M18 39h9"/><circle class="m2" cx="42" cy="41" r="8.5"/><circle class="ms" cx="42" cy="41" r="8.5"/><path class="ms" d="M48 47l6.5 6.5"/><path class="mw" d="M38.5 41h7M42 37.5v7"/>'
  };
  // the issue each mood belongs to, shown above its name
  C.spiritIssue = { RBA: 'Cost of living', HOUSING: 'Housing', GRID: 'Energy', MEDICARE: 'Health', TAX: 'Tax and aspiration', RIGHT: 'The right', AUKUS: 'Defence', CYNIC: 'Trust in politics', WAVE: 'Your campaign', POLL: 'The polls', NATS: 'The Coalition', TERM: 'The third term', BUDGET: 'The budget', CHANGE: 'Time for a change', PLAN: 'Your plan' };
})();
