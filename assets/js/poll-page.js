(() => {
  const { cutoff, average, firms, polls } = window.NATIONAL_POLLS;
  document.getElementById('poll-summary').textContent =
    'Fieldwork through ' + cutoff + '. The baseline gives equal weight to the latest poll from each of ' +
    firms.length + ' firms within 28 days of the newest poll. Published percentages are normalised to 100%.';
  document.getElementById('poll-average').textContent = average.map((share, index) =>
    ['Labor', 'Coalition', 'Greens', 'One Nation', 'Others'][index] + ' ' + share.toFixed(1) + '%').join(' · ');
  const body = document.getElementById('national-poll-rows');
  for (const poll of polls) {
    const [alp, lib, nat, grn, on, other] = poll.v;
    const row = body.insertRow();
    for (const value of [poll.d, poll.p, poll.n.toLocaleString('en-AU'), alp, lib + (nat || 0), grn, on, other]) {
      row.insertCell().textContent = value;
    }
  }
})();
