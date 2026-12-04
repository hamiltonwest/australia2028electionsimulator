"""Refresh the last validated national House polling snapshot."""
import calendar
import json
import time
from email.utils import parsedate_to_datetime
from urllib.error import HTTPError, URLError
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
    return {str(key): round(mean(values), 3) for key, values in errors.items() if values}, len(errors[0])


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
            if len(cells) < 10 and (not re.search(r"[a-z]", values[0], re.I)
                                    or re.fullmatch(r"[—–-]?\s*N/?A", values[0], re.I)):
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


def record(snapshot, previous, warn=None):
    old = previous["polls"]
    old_keys = {(p["p"], p["ts"]) for p in old}
    new_keys = {(p["p"], p["ts"]) for p in snapshot["polls"]}
    today = date.fromisoformat(snapshot["checked"])
    contributors = {(p["p"], p["ts"]) for p, _ in inputs(old, date.fromisoformat(previous["checked"]), POLL_WINDOW_DAYS)}
    for firm, ts in sorted(old_keys - new_keys):
        day = datetime.fromtimestamp(ts, timezone.utc).date()
        if warn and 0 <= (today - day).days <= POLL_WINDOW_DAYS:
            role = "contributed to the previous average" if (firm, ts) in contributors else "outside the previous contributor set"
            warn(f"Missing from source: {firm} · {day.isoformat()} · {role}")
    if old[0]["ts"] > snapshot["polls"][0]["ts"] or len(old_keys - new_keys) > max(2, len(old)//20):
        raise ValueError("Unexpected loss of previously imported national polls")
    history = list(previous.get("history", [])) or [dict(date="2026-12-02", average=previous["average"], changes=["Previous equal-weight baseline"])]
    digest = hashlib.sha256(json.dumps([snapshot["polls"], snapshot["firms"], snapshot["average"]], sort_keys=True).encode()).hexdigest()
    if digest != history[-1].get("id"):
        changes = []
        old_by_key = {(p["p"], p["ts"]): p for p in old}
        previous_latest = {}
        for poll in old:
            previous_latest.setdefault(poll["p"], poll)
        for p in snapshot["polls"]:
            prior = old_by_key.get((p["p"], p["ts"]))
            if not prior or prior != p:
                label = ("Corrected " if prior else "Added ") + p["p"] + " · " + p["d"]
                replaced = previous_latest.get(p["p"])
                if not prior and replaced and p["ts"] > replaced["ts"] and p["p"] in snapshot["firms"]:
                    label += " (previous fieldwork ended " + replaced["d"] + ")"
                changes.append(label)
        for firm in sorted(set(previous["firms"]) - set(snapshot["firms"])):
            changes.append(("Aged out: " if (firm, previous_latest[firm]["ts"]) in new_keys else "No longer contributing: ") + firm)
        for firm, ts in sorted(old_keys-new_keys):
            changes.append("Removed: " + firm + " · " + datetime.fromtimestamp(ts, timezone.utc).date().isoformat())
        history.append(dict(id=digest, date=snapshot["checked"], average=snapshot["average"],
                            contributors=[dict(p=p["p"], d=p["fieldwork"], weight=w, votes=p["v"], source=p["source"]) for (p, _), w in zip(inputs(snapshot["polls"], date.fromisoformat(snapshot["checked"]), POLL_WINDOW_DAYS), snapshot["weights"])], changes=changes or ["Updated polling inputs or weights"]))
    snapshot["history"] = history


def fetch_page(open_url=urlopen, sleep=time.sleep):
    request = Request(URL, headers={"User-Agent": "Australia2028ElectionSimulator/1.0 (https://electionsimulator2028.au)"})
    for attempt in range(3):
        delay = 2 ** (attempt + 1)
        try:
            with open_url(request, timeout=45) as response:
                return response.read()
        except HTTPError as error:
            if error.code not in (408, 429, 500, 502, 503, 504) or attempt == 2:
                raise
            retry = error.headers.get("Retry-After")
            if retry:
                try:
                    delay = int(retry) if retry.isdigit() else (parsedate_to_datetime(retry) - datetime.now(timezone.utc)).total_seconds()
                except (TypeError, ValueError, OverflowError):
                    pass
            if delay > 300:
                raise  # Leave the snapshot in place and defer to the next scheduled run.
        except (URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise
        print(f"Retrying Wikipedia in {max(0, delay):.0f} seconds")
        sleep(max(0, delay))


def published_values(snapshot):
    # Normalised weights can vary at machine precision when all polls age together.
    return {**snapshot, "checked": None, "weights": [round(w, 12) for w in snapshot["weights"]]}


if __name__ == "__main__":
    snapshot = collect(fetch_page(), warn=warn_skipped)
    previous = None
    if OUT.exists():
        previous = json.loads(OUT.read_text().removeprefix(PREFIX).rstrip(";\n"))
        record(snapshot, previous, warn_skipped)
    changed = previous is None or published_values(snapshot) != published_values(previous)
    if changed:
        OUT.write_text(PREFIX + json.dumps(snapshot, ensure_ascii=True, indent=1) + ";\n")
    baseline = snapshot if changed else previous
    marker = {"checked": snapshot["checked"], "baselineDate": baseline["checked"]}
    OUT.with_name("poll-check.json").write_text(json.dumps(marker) + "\n")
    print(f"Checked {snapshot['checked']} · latest fieldwork {snapshot['cutoff']} · "
          f"{len(snapshot['firms'])} firms · {'snapshot updated' if changed else 'snapshot unchanged'}")
