"""Refresh the last validated national House polling snapshot."""
import calendar
import json
import re
import hashlib
from statistics import mean
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

URL = "https://en.wikipedia.org/wiki/Opinion_polling_for_the_next_Australian_federal_election"
OUT = Path("assets/js/national-polls.js")
PREFIX = "window.NATIONAL_POLLS = "
# Polling day once announced (ISO date, e.g. "2028-05-20"). In the final CAMPAIGN_DAYS before it the average follows the latest
# polls more closely: at the 2026 Victorian election the final-week polls caught a late swing to the Coalition that earlier ones missed.
ELECTION_DAY = None
POLL_WINDOW_DAYS = 90
HALF_LIFE = 28
CAMPAIGN_DAYS = 42
CAMPAIGN_HALF_LIFE = 7


def half_life(today, election=ELECTION_DAY):
    if election:
        left = (date.fromisoformat(election) - today).days
        if 0 <= left <= CAMPAIGN_DAYS:
            return CAMPAIGN_HALF_LIFE
    return HALF_LIFE


def shares(poll):
    alp, lib, nat, green, on, other = poll["v"]
    groups = [alp, lib + (nat or 0), green, on, other]
    return [100 * x / sum(groups) for x in groups]


def inputs(polls, today, days):
    selected = {}
    for poll in polls:
        age = (today - datetime.fromtimestamp(poll["ts"], timezone.utc).date()).days
        if 0 <= age <= days:
            selected.setdefault(poll["p"].removesuffix(" (MRP)"), (poll, age))
    return list(selected.values())


def estimate(selected, half):
    weights = [2 ** (-age / half) if half else 1 for _, age in selected]
    total = sum(weights)
    weights = [w / total for w in weights]
    vectors = [shares(p) for p, _ in selected]
    return [round(sum(w * v[i] for w, v in zip(weights, vectors)), 4) for i in range(5)], weights


def benchmark(polls):
    errors = {half: [] for half in [0, 14, 21, 28]}
    for i, poll in enumerate(polls):
        day = datetime.fromtimestamp(poll["ts"], timezone.utc).date()
        prior = [p for p in polls[i+1:] if p["ts"] < poll["ts"]]
        if not prior:
            continue
        cutoff = datetime.fromtimestamp(prior[0]["ts"], timezone.utc).date()
        equal = inputs(prior, cutoff, 28)
        recent = inputs(prior, day, POLL_WINDOW_DAYS)
        if min(len(equal), len(recent)) < 3:
            continue
        observed = shares(poll)
        for half, samples in errors.items():
            prediction, _ = estimate(recent if half else equal, half)
            samples.append(mean(abs(x-y) for x, y in zip(prediction, observed)))
    return {key: round(mean(values), 3) for key, values in errors.items() if values}, len(errors[0])


def possibly_recent(fieldwork, year, day, today):
    if day is not None:
        return 0 <= (today - day).days <= POLL_WINDOW_DAYS
    # For imprecise fieldwork, warn if its last named month (or year) overlaps the window.
    years = re.findall(r"\b(?:19|20)\d{2}\b", fieldwork)
    year = int(years[-1] if years else year)
    months = {name.lower(): i for names in (calendar.month_name, calendar.month_abbr)
              for i, name in enumerate(names) if name}
    matches = [months[w] for w in re.findall(r"[a-z]+", fieldwork.lower()) if w in months]
    first, last = (matches[-1], matches[-1]) if matches else (1, 12)
    return (date(year, first, 1) <= today and
            date(year, last, calendar.monthrange(year, last)[1]) >= today - timedelta(days=POLL_WINDOW_DAYS))


def warn_skipped(message):
    # GitHub workflow commands require escaping external text in the message.
    escaped = message.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    print("::warning title=Skipped national poll::" + escaped)


def collect(html, today=None, warn=None):
    today = today or date.today()
    rejected = []
    soup = BeautifulSoup(html, "html.parser")
    for note in soup.select("sup"):
        link = note.select_one("a[href^='#cite_note']")
        cell = note.find_parent(["td", "th"])
        if link and cell:
            ref = soup.find(id=link["href"][1:])
            external = ref.select_one("a.external[href^='http']") if ref else None
            if external:
                cell["data-source"] = external["href"]
            if ref and "preferenc" in ref.get_text(" ", strip=True).lower():
                cell["data-method"] = ref.get_text(" ", strip=True)[:300]
        note.decompose()
    polls = {}
    for table in soup.select("table.wikitable"):
        rows = table.select("tr")
        header = rows[0].get_text(" ", strip=True)
        if "Polling firm" not in header or "Primary vote" not in header:
            continue
        year = table.find_previous(["h2", "h3", "h4"]).get_text(strip=True)
        if not year.isdigit() or int(year) < 2026:
            continue
        parties = [c.get_text(strip=True) for c in rows[1].find_all("th")]
        if parties[:5] != ["ALP", "L/NP", "Grn", "ONP", "Others"]:
            raise ValueError(f"Review changed national table headers for {year}: {parties}")
        for row in rows:
            cells = row.find_all(["td", "th"], recursive=False)
            if len(cells) < 2 or (len(cells) < 10 and cells[0].name != "td"):
                continue
            if len(cells) == 2 and cells[1].has_attr("colspan"):
                continue  # Election and event notes span the rest of the table.
            values = [c.get_text(" ", strip=True) for c in cells]
            if len(cells) < 10 and not re.search(r"[a-z]", values[0], re.I):
                continue  # Continuation rows contain only preference figures.
            day = None
            def reject(reason):
                rejected.append([values[0], values[1], reason])
                if warn and possibly_recent(values[0], year, day.date() if day else None, today):
                    warn(f"{values[1]} · {values[0]} ({year} table): {reason}")

            end = re.search(r"(\d{1,2}\s+[A-Za-z]{3})(?:\s+(\d{4}))?$", values[0])
            if end:
                try:
                    day = datetime.strptime(end[1] + " " + (end[2] or year), "%d %b %Y").replace(tzinfo=timezone.utc)
                except ValueError:
                    pass
            if not day:
                reject("unrecognised fieldwork date")
                continue
            if day.date() > today:
                continue
            if len(cells) < 10:
                reject("incomplete primary vote")
                continue
            combined = cells[6].get("colspan") == "2"
            shares = values[5:10 if combined else 11]
            if len(shares) != (5 if combined else 6) or not all(re.fullmatch(r"\d+(?:\.\d+)?%", s) for s in shares):
                reject("incomplete primary vote")
                continue
            shares = [float(s[:-1]) for s in shares]
            if abs(sum(shares) - 100) > 2 or max(shares) > 100:
                reject("invalid primary total")
                continue
            firm = values[1]
            if not re.fullmatch(r"[\w .&/’'()-]{1,80}", firm):
                raise ValueError(f"Unexpected pollster name: {firm}")
            sample = values[4].replace(",", "")
            sample = int(sample) if sample.isdigit() else None
            if combined:
                shares.insert(2, None)
            polls[(day, firm)] = dict(p=firm, d=day.strftime("%d %b %Y"), ts=int(day.timestamp()), n=sample, v=shares, fieldwork=values[0] if end[2] else values[0] + " " + year)
            poll = polls[(day, firm)]
            source = cells[1].get("data-source")
            client = cells[2].select_one("a.external[href^='http']")
            poll["source"] = source or (client["href"] if client else URL)
            offset = 10 if combined else 11
            pair = values[offset:offset+2]
            if len(pair) == 2 and all(re.fullmatch(r"\d+(?:\.\d+)?%", x) for x in pair):
                a, b = (float(x[:-1]) for x in pair)
                if a <= 100 and b <= 100 and abs(a+b-100) <= 1:
                    poll["tpp"] = [a, b]
                    poll["method"] = cells[offset].get("data-method", "See source for method")
    if not polls:
        raise ValueError("No valid national polls")
    latest = max(day for day, _ in polls)
    ordered = [polls[key] for key in sorted(polls, reverse=True)]
    selected = inputs(ordered, today, POLL_WINDOW_DAYS)
    if len(selected) < 3:
        raise ValueError("Fewer than three firms in the past 90 days")
    half = half_life(today)
    average, weights = estimate(selected, half)
    sensitivity = [estimate(selected[:i] + selected[i+1:], half)[0] for i in range(len(selected))]
    scores, cases = benchmark(ordered)
    return dict(cutoff=latest.strftime("%d %B %Y").lstrip("0"), checked=today.isoformat(),
                average=average, half=half, firms=[p["p"] for p, _ in selected], weights=weights,
                sensitivity=sensitivity, benchmark=scores, cases=cases, polls=ordered, rejected=rejected)


def record(snapshot, previous):
    old = previous["polls"]
    old_keys = {(p["p"], p["ts"]) for p in old}
    new_keys = {(p["p"], p["ts"]) for p in snapshot["polls"]}
    if old[0]["ts"] > snapshot["polls"][0]["ts"] or len(old_keys - new_keys) > max(2, len(old)//20):
        raise ValueError("Unexpected loss of previously imported national polls")
    history = previous.get("history") or [dict(date="2026-12-02", average=previous["average"], changes=["Previous equal-weight baseline"])]
    digest = hashlib.sha256(json.dumps([snapshot["polls"], snapshot["firms"], snapshot["average"]], sort_keys=True).encode()).hexdigest()
    if digest != history[-1].get("id"):
        changes = []
        old_by_key = {(p["p"], p["ts"]): p for p in old}
        previous_latest = {}
        for poll in old:
            previous_latest.setdefault(poll["p"], poll)
        for p in snapshot["polls"]:
            prior = old_by_key.get((p["p"], p["ts"]))
            if not prior or any(prior.get(k) != p.get(k) for k in ("n", "v")):
                label = ("Corrected " if prior else "Added ") + p["p"] + " · " + p["d"]
                replaced = previous_latest.get(p["p"])
                if not prior and replaced and p["ts"] > replaced["ts"] and p["p"] in snapshot["firms"]:
                    label += " (previous fieldwork ended " + replaced["d"] + ")"
                changes.append(label)
        for firm in set(previous["firms"]) - set(snapshot["firms"]):
            changes.append("Aged out: " + firm)
        for firm, ts in sorted(old_keys-new_keys):
            changes.append("Removed: " + firm + " · " + datetime.fromtimestamp(ts, timezone.utc).date().isoformat())
        history.append(dict(id=digest, date=snapshot["checked"], average=snapshot["average"],
                            contributors=[dict(p=p["p"], d=p["fieldwork"], weight=w, votes=p["v"], source=p["source"]) for (p, _), w in zip(inputs(snapshot["polls"], date.fromisoformat(snapshot["checked"]), POLL_WINDOW_DAYS), snapshot["weights"])], changes=changes or ["Updated polling inputs or weights"]))
    snapshot["history"] = history


if __name__ == "__main__":
    request = Request(URL, headers={"User-Agent": "Australia2028ElectionSimulator/1.0 (https://electionsimulator2028.au)"})
    with urlopen(request, timeout=45) as response:
        snapshot = collect(response.read(), warn=warn_skipped)
    if OUT.exists():
        previous = json.loads(OUT.read_text().removeprefix(PREFIX).rstrip(";\n"))
        record(snapshot, previous)
    OUT.write_text(PREFIX + json.dumps(snapshot, ensure_ascii=True, indent=1) + ";\n")
    print(snapshot["cutoff"], snapshot["firms"], snapshot["average"])
